# Lays the two captured screens into the layout and fades the end card in. Silent H.264, 1080x1920, TV range, BT.709.
#   sh scripts/compose.sh [stills]      "stills" composes storyboard/shots from assets/stills instead
set -e
read DX DY DW DH PX PY PW PH <<EOF
$(node -e "const r=require('./film-layers/rects.json');console.log([...r.desk,...r.phone].join(' '))")
EOF
FPS=$(node -e "console.log(require('./reel.json').fps||30)")
SCR="[1]scale=$DW:$DH:flags=lanczos,format=rgba[d0];[4]format=gray[dm];[d0][dm]alphamerge[d];[2]scale=$PW:$PH:flags=lanczos,format=rgba[p0];[5]format=gray[pm];[p0][pm]alphamerge[p];[0]format=rgba[b];[b][d]overlay=$DX:$DY[a];[a][p]overlay=$PX:$PY"
if [ "$1" = "stills" ]; then
  mkdir -p storyboard/shots; i=0
  for f in $(ls assets/stills/desk-*.jpg | sort -V); do
    t=${f#assets/stills/desk-}; t=${t%.jpg}; i=$((i+1)); n=$(printf %02d $i)
    ffmpeg -v error -y -i film-layers/base.png -i "$f" -i "assets/stills/phone-$t.jpg" -i film-layers/end.png -i film-layers/mask-desk.png -i film-layers/mask-phone.png \
      -filter_complex "$SCR" -frames:v 1 -q:v 3 "storyboard/shots/$n.jpg"
  done
  ffmpeg -v error -y -i film-layers/base.png -i "$f" -i "assets/stills/phone-$t.jpg" -i film-layers/end.png -i film-layers/mask-desk.png -i film-layers/mask-phone.png \
    -filter_complex "$SCR[c];[c][3]overlay" -frames:v 1 -q:v 3 "storyboard/shots/end.jpg"
  echo "storyboard/shots: $i shots + end"; exit 0
fi
N=$(ls assets/clips/desk | wc -l); P=$(ls assets/clips/phone | wc -l)
[ "$N" = "$P" ] || { echo "frame counts differ: desk $N, phone $P"; exit 1; }
E0=$(node -e "const c=require('./reel.json');console.log(($N/$FPS-(c.endCardSeconds??3.3)).toFixed(3))")
echo "$N frames, end card from $E0 s"
mkdir -p renders
ffmpeg -v error -stats -y -loop 1 -framerate $FPS -i film-layers/base.png -framerate $FPS -i assets/clips/desk/%05d.jpg -framerate $FPS -i assets/clips/phone/%05d.jpg \
  -loop 1 -framerate $FPS -i film-layers/end.png -i film-layers/mask-desk.png -i film-layers/mask-phone.png -filter_complex \
  "$SCR[c];[3]format=rgba,fade=in:st=$E0:d=0.7:alpha=1[e];[c][e]overlay=format=auto,scale=out_range=tv:out_color_matrix=bt709,format=yuv420p[v]" \
  -map "[v]" -frames:v $N -r $FPS -c:v libx264 -preset slow -crf 15 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart renders/9x16.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,pix_fmt,color_range:format=duration -of compact renders/9x16.mp4
