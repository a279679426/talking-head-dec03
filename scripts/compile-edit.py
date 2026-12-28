from pathlib import Path
import json
import re

ROOT = Path(__file__).resolve().parents[1]
FPS = 30

def encode_stamp(frames):
    ms = round(frames * 1000 / FPS)
    hour, rest = divmod(ms, 3600000)
    minute, rest = divmod(rest, 60000)
    second, millis = divmod(rest, 1000)
    return f"{hour:02d}:{minute:02d}:{second:02d},{millis:03d}"

output = []
for edit in json.loads((ROOT / "edit/plan.json").read_text()):
    ranges = [(round(a*FPS), round(b*FPS)) for a,b in edit["ranges"]]
    assert all(a<b for a,b in ranges)
    assert all(b<=c for (_,b),(c,_) in zip(ranges,ranges[1:]))
    lengths = [b-a for a,b in ranges]
    edit_points = [sum(lengths[:i]) for i in range(len(lengths))]
    frames = sum(lengths)
    def map_frame(time):
        frame = round(time * FPS)
        for base, (a,b) in zip(edit_points, ranges):
            if a <= frame <= b:
                return base + frame-a
        raise ValueError(f"{edit['id']} 时点 {time} 在保留区间之外")
    captions = []
    for cue in (ROOT/"edit"/f"{edit['id']}.tsv").read_text().splitlines():
        begin, end, text = cue.split(maxsplit=2)
        start, stop = map_frame(float(begin)), map_frame(float(end))
        assert 0 <= start < stop <= frames, cue
        assert not captions or captions[-1]["to"] <= start, cue
        assert len(re.sub(r"\s+","",text)) <= 24, cue
        captions.append(dict(startMs=round(start*1000/FPS),endMs=round(stop*1000/FPS),text=text,at=start,to=stop))
    chapters = [dict(at=map_frame(t), label=label) for t,label in edit["chapters"]]
    assert chapters[0]["at"] == 0
    events = []
    for event in edit["events"]:
        converted = {**event,"at":map_frame(event["at"]),"until":map_frame(event["until"])}
        if "items" in event:
            converted["items"] = [[map_frame(t), *item] for t,*item in event["items"]]
        events.append(converted)
    public = ROOT / "public/data"
    (public/f"{edit['id']}.captions.json").write_text(json.dumps(captions,ensure_ascii=False,indent=2)+"\n")
    (public/f"{edit['id']}.srt").write_text("".join(
        f"{i}\n{encode_stamp(cue['at'])} --> {encode_stamp(cue['to'])}\n{cue['text']}\n\n"
        for i,cue in enumerate(captions,1)))
    wide = [[map_frame(a), map_frame(b)] for a,b in edit.get("wide", [])]
    restyle = [[map_frame(a), map_frame(b), title] for a,b,title in edit.get("restyle", [])]
    output.append({**edit,"frames":frames,"cuts":edit_points,"chapters":chapters,"events":events,
                   "wide":wide,"restyle":restyle,"captions":captions})
    print(edit["id"],f"{frames/FPS:.2f} 秒", len(captions),"条字幕")
(public/"episodes.json").write_text(json.dumps(output,ensure_ascii=False,indent=2)+"\n")
