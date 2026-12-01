#!/usr/bin/env bash
# 사용: bash make_video.sh <폴더> <출력.mp4>
# <폴더>/frames/f00000.png… (render_frames.js 결과), <폴더>/bgm.mp3, ding.mp3(X), wow.mp3(O)
# 효과음 시각은 scene.html의 T 값과 맞춘다(아래 기본값은 견본: X=6.2초, O=10.0·12.8·15.6초).
set -e
D="$1"; OUT="$2"; X=${X:-6.2}; O1=${O1:-10.0}; O2=${O2:-12.8}; O3=${O3:-15.6}; END=${END:-31.6}
ms(){ python3 -c "print(int(float('$1')*1000))"; }
ffmpeg -y -loglevel error -framerate 30 -i "$D/frames/f%05d.png" \
  -i "$D/bgm.mp3" -i "$D/ding.mp3" -i "$D/wow.mp3" -i "$D/wow.mp3" -i "$D/wow.mp3" \
  -filter_complex "[1]volume=0.55,afade=t=out:st=$(python3 -c "print($END-1.5)"):d=1.5[m];\
[2]adelay=$(ms $X)|$(ms $X),volume=1.4[a];[3]adelay=$(ms $O1)|$(ms $O1)[b];[4]adelay=$(ms $O2)|$(ms $O2)[c];[5]adelay=$(ms $O3)|$(ms $O3)[d];\
[m][a][b][c][d]amix=inputs=5:normalize=0:duration=first,atrim=0:$END,loudnorm=I=-16:TP=-1.5[aout]" \
  -map 0:v -map "[aout]" -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -t $END -movflags +faststart "$OUT"
echo "완료: $OUT"
