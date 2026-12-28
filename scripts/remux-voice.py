"""Attach the already edited voice track without adding another AAC encoder delay."""
import json
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
plan = json.loads((ROOT / "public/data/episodes.json").read_text())
ids = set(sys.argv[1:])

for episode in plan:
    if ids and episode["id"] not in ids:
        continue
    result = ROOT.parent / "成片" / episode["file"]
    source = ROOT / "public" / "media" / (episode["id"] + ".mp4")
    staged = result.with_suffix(".voice.partial.mp4")
    seconds = episode["frames"] / 30
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(result), "-i", str(source),
                    "-map", "0:v:0", "-map", "1:a:0", "-c", "copy", "-t", f"{seconds:.6f}",
                    "-movflags", "+faststart", str(staged)], check=True)
    staged.replace(result)
    print(result.name, "attached synchronized voice", flush=True)
