from pathlib import Path
import argparse
import json
import subprocess

ROOT = Path(__file__).resolve().parents[1]
FPS = 30


def build(episode):
    episode_id = episode["id"]
    source = ROOT.parent / episode["source"]
    ranges = [(round(a * FPS), round(b * FPS)) for a, b in episode["ranges"]]
    count = len(ranges)
    graph = [f"[0:v]fps={FPS},setsar=1,crop={episode['crop']},split={count}" +
             "".join(f"[v{i}]" for i in range(count)),
             f"[0:a]aresample=48000:async=1:first_pts=0,apad,asplit={count}" +
             "".join(f"[a{i}]" for i in range(count))]
    video_start_overrides = episode.get("videoStart", {})
    for i, (a, b) in enumerate(ranges):
        video_start = round(video_start_overrides.get(str(i), a / FPS) * FPS)
        if not a <= video_start < b:
            raise ValueError(f"video start exceeds kept interval: {episode_id} #{i}")
        replace_head = f",tpad=start={video_start-a}:start_mode=clone" if video_start > a else ""
        graph += [
            f"[v{i}]trim=start_frame={video_start}:end_frame={b},setpts=PTS-STARTPTS{replace_head}[p{i}]",
            f"[a{i}]atrim=start_sample={a*1600}:end_sample={b*1600},asetpts=PTS-STARTPTS[q{i}]",
        ]
    graph += ["".join(f"[p{i}][q{i}]" for i in range(count)) +
              f"concat=n={count}:v=1:a=1[v][audio]",
              "[audio]highpass=f=67,loudnorm=I=-16:TP=-1.5:LRA=10,aresample=48000[a]"]
    target = ROOT / "public" / "media" / f"{episode_id}.mp4"
    temporary = target.with_suffix(".partial.mp4")
    cmd = ["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(source), "-filter_complex", ";".join(graph),
           "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "veryfast", "-crf", "16",
           "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(temporary)]
    subprocess.run(cmd, check=True)
    probe = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries",
        "stream=codec_type,nb_frames,duration", "-of", "json", str(temporary)]))
    planned = sum(b-a for a, b in ranges)
    actual = int(next(s["nb_frames"] for s in probe["streams"] if s["codec_type"] == "video"))
    if planned != actual:
        raise ValueError(f"frame count differs: {episode_id} planned={planned} actual={actual}")
    temporary.replace(target)
    print(episode_id, planned, "frames", target.name, flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("ids", nargs="*")
    args = parser.parse_args()
    for episode in json.loads((ROOT / "edit/plan.json").read_text()):
        if not args.ids or episode["id"] in args.ids:
            build(episode)
