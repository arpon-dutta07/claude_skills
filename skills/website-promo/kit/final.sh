#!/bin/sh
# Final render: parallel slices at 30 fps with motion blur, joined without re-encoding. Run it with run_in_background.
#   sh scripts/final.sh                 all slices (N=10 by default, 12 cores)
#   sh scripts/final.sh 22.5,30 ...     only these slices, then re-join
# A slice killed halfway leaves a broken clip, so every clip's frame count is checked before the join.
cd "$(dirname "$0")/.." || exit 1
FPS=30
SLICES=$(node -e "const d=require('./timeline.json').duration,n=+(process.env.N||10),s=d/n,f=(x)=>+x.toFixed(3);console.log(Array.from({length:n},(_,i)=>f(i*s)+','+f((i+1)*s)).join(' '))")
TODO="${*:-$SLICES}"
mkdir -p review/final renders
for r in $TODO; do
  rm -f "renders/clip_9x16_$(echo "$r" | tr ',' '-').mp4"
  node scripts/render.mjs --fps "$FPS" --maxsub 8 --range "$r" > "review/final/slice_$r.log" 2>&1 &
done
wait
: > renders/concat.txt
BAD=""
for r in $SLICES; do
  f="clip_9x16_$(echo "$r" | tr ',' '-').mp4"
  want=$(node -p "Math.round((${r#*,}-${r%,*})*$FPS)")
  got=$(ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets -of csv=p=0 "renders/$f" 2>/dev/null | tr -d '\r ,')
  [ "$got" = "$want" ] || BAD="$BAD $r"
  echo "file '$f'" >> renders/concat.txt
done
[ -z "$BAD" ] || { echo "NOT JOINED, re-run:$BAD"; exit 1; }
ffmpeg -v error -y -f concat -safe 0 -i renders/concat.txt -c copy -movflags +faststart renders/9x16.mp4
ffprobe -v error -count_frames -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,pix_fmt,nb_read_frames -show_entries format=duration -of compact renders/9x16.mp4
