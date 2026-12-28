#!/bin/zsh
set -euo pipefail
round=$1
id=$2
case "$round" in
  v1) composition="$id-v1"; target="../审看片/${id}-V1.mp4"; flags=(--scale=0.5 --crf=22 --concurrency=3) ;;
  v2) composition="$id"; target="../审看片/${id}-V2.mp4"; flags=(--scale=0.5 --crf=21 --concurrency=3) ;;
  final)
    composition="$id"
    filename=$(node -p "require('./edit/plan.json').find(item=>item.id===process.argv[1]).file" "$id")
    target="../成片/$filename"
    flags=(--crf=17 --concurrency=4)
    ;;
  *) exit 2 ;;
esac
mkdir -p "../制作记录/渲染日志"
unfinished="${target%.mp4}.partial.mp4"
npm run render -- "$composition" "$unfinished" "${flags[@]}" --image-format=jpeg --jpeg-quality=94 \
  --log=warn > "../制作记录/渲染日志/$round-$id.log" 2>&1
mv "$unfinished" "$target"
if [[ "$round" == "final" ]]; then
  python3 scripts/remux-voice.py "$id"
fi
print -r -- "$target"
