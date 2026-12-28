#!/bin/zsh
set -euo pipefail
cd -- "${0:A:h}/.."
episode=$1
stage=$2
filename=$(node -p "require('./edit/plan.json').find(item=>item.id===process.argv[1]).file" "$episode")
fps_duration=$(node -p "(require('./public/data/episodes.json').find(item=>item.id===process.argv[1]).frames/30).toFixed(6)" "$episode")
mkdir -p '../制作记录/渲染日志' ../重剪成片 ../审看片/重剪
if [[ "$stage" == "pilot" ]]; then
  out="../审看片/重剪/$episode-镜头样片.mp4"
  case "$episode" in
    first) span=175-811 ;;
    sales) span=290-1010 ;;
    claims) span=1310-2040 ;;
  esac
  render_options=(--scale=0.5 --frames="$span" --crf=21)
else
  out="../重剪成片/$filename"
  render_options=(--muted --crf=17)
fi
pending="${out%.mp4}.rendering.mp4"
npm run render -- "$episode-recut" "$pending" "${render_options[@]}" --concurrency=4 \
  --image-format=jpeg --jpeg-quality=95 --log=warn > "../制作记录/渲染日志/recut-$stage-$episode.log" 2>&1
if [[ "$stage" == "pilot" ]]; then
  mv "$pending" "$out"
else
  ffmpeg -nostdin -v error -y -i "$pending" -i "public/media/$episode.mp4" -map 0:v:0 -map 1:a:0 -c copy \
    -t "$fps_duration" -movflags +faststart "${out%.mp4}.muxed.mp4"
  mv "${out%.mp4}.muxed.mp4" "$out"
  video_staging=$(mktemp -d /tmp/1203-recut-video.XXXXXXXX)
  mv "$pending" "$video_staging/$episode-video.mp4"
fi
print -r -- "$out"
