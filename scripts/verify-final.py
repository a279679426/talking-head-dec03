"""Compare final frame count, codecs, and the exported audio against the edited original track."""
from pathlib import Path
import argparse
import json
import subprocess
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
QC = ROOT.parent / "制作记录" / "终版检查"
FPS = 30
SAMPLE = 16000

def ffprobe(path):
    return json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-count_frames", "-show_format",
                                              "-show_streams", "-of", "json", str(path)]))

def audio(path):
    raw = subprocess.check_output(["ffmpeg","-nostdin","-v","error","-i",str(path),
                                   "-map","0:a:0","-ac","1","-ar",str(SAMPLE),"-f","s16le","-"])
    return np.frombuffer(raw, dtype="<i2").astype(np.float32)

def align_at(reference, exported, second):
    size = SAMPLE * 2
    pad = SAMPLE // 10
    anchor = int(second * SAMPLE)
    sample = reference[anchor:anchor+size].copy()
    window = exported[anchor-pad:anchor+size+pad]
    if len(sample) != size or len(window) != size+2*pad:
        raise ValueError(f"audio check runs past decoded stream at {second:g}s")
    sample -= np.mean(sample)
    match = np.correlate(window, sample, "valid")
    index = int(np.argmax(match))
    aligned = window[index:index+size].copy()
    aligned -= np.mean(aligned)
    score = float(match[index] / (np.linalg.norm(aligned) * np.linalg.norm(sample)))
    return {"at_seconds":round(second,3),"offset_ms":round((index-pad)/SAMPLE*1000,3),"correlation":round(score,4)}

def verify(plan, directory, reports):
    path = directory / plan["file"]
    reference = ROOT / "public/media" / f"{plan['id']}.mp4"
    metadata = ffprobe(path)
    video = next(s for s in metadata["streams"] if s["codec_type"] == "video")
    sound = next(s for s in metadata["streams"] if s["codec_type"] == "audio")
    assert (video["width"], video["height"], video["codec_name"], video["r_frame_rate"]) == (1080,1920,"h264","30/1")
    assert int(video["nb_read_frames"]) == plan["frames"]
    assert sound["codec_name"] == "aac"
    check = subprocess.run(["ffmpeg","-nostdin","-xerror","-hide_banner","-i",str(path),"-vf",
                            "blackdetect=d=0.1:pix_th=0.10:pic_th=0.98","-f","null","-"],
                           stderr=subprocess.PIPE, text=True, check=True)
    assert "black_start:" not in check.stderr
    seconds = plan["frames"] / FPS
    ref, out = audio(reference), audio(path)
    assert abs(len(ref)-len(out)) < SAMPLE * 0.12
    audio_pts = [.45, seconds * 0.32, seconds * .56, seconds - 3.0]
    tests = [align_at(ref,out,t) for t in audio_pts]
    assert min(t["correlation"] for t in tests) > .92
    assert max(abs(t["offset_ms"]) for t in tests) <= 1
    result = {"file":str(path),"frames":plan["frames"],"duration_seconds":round(seconds,3),
              "size":[1080,1920],"fps":30,"video_codec":"h264","audio_codec":"aac","decode_scan":"passed",
              "black_screen_scan":"passed","audio_alignment":tests,"captions":len(plan["captions"])}
    (reports / f"{plan['id']}.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
    print(json.dumps(result,ensure_ascii=False), flush=True)

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("ids", nargs="*")
    parser.add_argument("--directory", type=Path, default=ROOT.parent/"成片")
    parser.add_argument("--reports", type=Path, default=QC)
    args = parser.parse_args()
    args.reports.mkdir(parents=True, exist_ok=True)
    for plan in json.loads((ROOT/"public/data/episodes.json").read_text()):
        if not args.ids or plan["id"] in args.ids:
            verify(plan, args.directory.resolve(), args.reports)
