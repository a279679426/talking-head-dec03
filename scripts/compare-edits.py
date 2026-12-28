"""Build a same-audio comparison with the previous cut on the left."""
from pathlib import Path
import argparse
import json
import subprocess
import tempfile
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parents[1]
job = root.parent
plans = json.loads((root / "public/data/episodes.json").read_text())
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--continuity", action="store_true", help="Compare the visual continuity revision with the previous recut")
args = parser.parse_args()
if args.continuity:
    clips = [
        ("first", 9.3, 6.0, "五年的时间"),
        ("sales", 10.4, 6.0, "两个人，八个部门"),
        ("claims", 46.0, 6.0, "拆开收益截图"),
        ("claims", 56.4, 5.0, "从看收入到验证流程"),
    ]
    previous, revised = "重剪成片", "衔接修订成片"
    out = job / "审看片" / "衔接修订" / "23秒同句对照.mp4"
else:
    clips = [
        ("first", 9.8, 5.2, "五年的时间"),
        ("sales", 31.9, 4.2, "从原型到成交"),
        ("claims", 50.8, 6.6, "拆开收益截图"),
    ]
    previous, revised = "成片", "重剪成片"
    out = job / "审看片" / "重剪" / "16秒同句对照.mp4"
plans_by_id = {plan["id"]:plan for plan in plans}
font_path = "/System/Library/Fonts/STHeiti Medium.ttc"


def header(path, topic):
    canvas = Image.new("RGB", (832, 104), "#17181d")
    draw = ImageDraw.Draw(canvas)
    large = ImageFont.truetype(font_path, 34)
    small = ImageFont.truetype(font_path, 20)
    draw.text((204, 34), "上一版", font=large, fill="#e7e3da", anchor="mm")
    draw.text((628, 34), "衔接修订" if args.continuity else "重剪", font=large, fill="#ff7558", anchor="mm")
    draw.text((416, 78), topic, font=small, fill="#d1cabf", anchor="mm")
    draw.line((18, 98, 395, 98), fill="#6f6b68", width=2)
    draw.line((437, 98, 814, 98), fill="#ff7657", width=2)
    canvas.save(path)


with tempfile.TemporaryDirectory(prefix="1203-compare-") as staging:
    directory = Path(staging)
    pieces = []
    for index, (episode, start, duration, topic) in enumerate(clips, 1):
        plan = plans_by_id[episode]
        old = job / previous / plan["file"]
        new = job / revised / plan["file"]
        title = directory / f"{index}-{episode}.png"
        part = directory / f"{index}-{episode}.mp4"
        header(title, topic)
        video = ("[0:v]scale=404:720,setsar=1,pad=416:720:0:0:color=0x17181d[a];"
                 "[1:v]scale=404:720,setsar=1,pad=416:720:12:0:color=0x17181d[b];"
                 "[a][b]hstack=inputs=2[panels];"
                 "[2:v]loop=loop=-1:size=1:start=0,setpts=N/(30*TB)[header];"
                 "[header][panels]vstack=inputs=2:shortest=1,setsar=1[v]")
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y",
                        "-ss", str(start), "-i", str(old), "-ss", str(start), "-i", str(new),
                        "-i", str(title), "-t", str(duration), "-filter_complex", video,
                        "-map", "[v]", "-map", "1:a:0", "-c:v", "libx264", "-crf", "18",
                        "-pix_fmt", "yuv420p", "-r", "30", "-c:a", "aac", "-b:a", "160k", str(part)], check=True)
        pieces.append(part)
    listing = directory / "list.txt"
    listing.write_text("".join(f"file '{part.name}'\n" for part in pieces))
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "concat", "-safe", "0",
                    "-i", str(listing), "-c", "copy", "-movflags", "+faststart", str(out)], check=True)
