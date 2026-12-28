#!/bin/zsh
set -euo pipefail
cd -- "${0:A:h}/.."
episode=$1
stage=$2
filename=$(node -p "require('./edit/plan.json').find(item=>item.id===process.argv[1]).file" "$episode")
duration=$(node -p "(require('./public/data/episodes.json').find(item=>item.id===process.argv[1]).frames/30).toFixed(6)" "$episode")
mkdir -p '../制作记录/渲染日志' ../衔接修订成片 ../审看片/衔接修订
if [[ "$stage" == "pilot" ]]; then
  out="../审看片/衔接修订/$episode-测试.mp4"
  case "$episode" in
    first) span=275-585 ;;
    sales) span=311-603 ;;
    claims) span=1371-1855 ;;
  esac
  render_options=(--scale=0.5 --frames="$span" --crf=21)
elif [[ "$stage" == "final" ]]; then
  out="../衔接修订成片/$filename"
  render_options=(--muted --crf=17)
else
  print -u2 "Expected a stage of pilot or final"
  exit 1
fi
staging=$(mktemp -d /tmp/1203-continuity.XXXXXXXX)
trap 'rm -rf "$staging"' EXIT
npm run render -- "$episode-continuity" "$staging/video.mp4" "${render_options[@]}" --concurrency=4   --image-format=jpeg --jpeg-quality=95 --log=warn > "../制作记录/渲染日志/continuity-$stage-$episode.log" 2>&1
if [[ "$stage" == "pilot" ]]; then
  mv "$staging/video.mp4" "$out"
else
  ffmpeg -nostdin -v error -y -i "$staging/video.mp4" -i "public/media/$episode.mp4" -map 0:v:0 -map 1:a:0 -c copy     -t "$duration" -movflags +faststart "$staging/muxed.mp4"
  mv "$staging/muxed.mp4" "$out"
fi
print -r -- "$out"
