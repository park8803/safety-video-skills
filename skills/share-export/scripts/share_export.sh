#!/usr/bin/env bash
# 사용: bash share_export.sh <원본.mp4> <표지.jpg> <출력폴더> <기본이름>
# 환경변수: MAXMB(기본 30), SCALE(예: 720 → 가로 720으로 축소, 기본은 원본 크기)
set -e
IN="$1"; COVER="$2"; OUT="$3"; NAME="$4"; MAXMB=${MAXMB:-30}; mkdir -p "$OUT"
W=$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of csv=p=0 "$IN")
H=$(ffprobe -v error -select_streams v:0 -show_entries stream=height -of csv=p=0 "$IN")
FPS=$(ffprobe -v error -select_streams v:0 -show_entries stream=r_frame_rate -of csv=p=0 "$IN")
VF="scale=${W}:${H}"; [ -n "$SCALE" ] && VF="scale=${SCALE}:-2"
# 1) 표지 0.5초 + 본편 이어 붙이기
ffmpeg -y -loglevel error -loop 1 -t 0.5 -framerate "$FPS" -i "$COVER" -f lavfi -t 0.5 -i anullsrc=r=48000:cl=stereo -i "$IN" \
 -filter_complex "[0:v]scale=${W}:${H},setsar=1,format=yuv420p[c];[2:v]setsar=1,format=yuv420p[m];[2:a]aresample=48000[ma];[c][1:a][m][ma]concat=n=2:v=1:a=1[v][a];[v]${VF}[vo]" \
 -map "[vo]" -map "[a]" -c:v libx264 -crf 20 -preset medium -c:a aac -b:a 160k -movflags +faststart "$OUT/_tmp.mp4"
# 2) 파일 썸네일(attached_pic)
ffmpeg -y -loglevel error -i "$OUT/_tmp.mp4" -i "$COVER" -map 0 -map 1 -c copy -c:v:1 mjpeg -disposition:v:1 attached_pic "$OUT/$NAME.mp4"
cp "$COVER" "$OUT/${NAME}_썸네일.jpg"
# 3) 30MB 넘으면 비트레이트 계산해서 다시
SIZE=$(stat -c%s "$OUT/$NAME.mp4"); DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/$NAME.mp4")
if python3 -c "import sys; sys.exit(0 if $SIZE > $MAXMB*1e6 else 1)"; then
  VB=$(python3 -c "print(max(300,int(($MAXMB*8*1000*0.92/$DUR)-160)))")
  ffmpeg -y -loglevel error -i "$OUT/_tmp.mp4" -c:v libx264 -b:v ${VB}k -maxrate:v ${VB}k -bufsize:v $((VB*2))k -c:a aac -b:a 160k -movflags +faststart "$OUT/_tmp2.mp4"
  ffmpeg -y -loglevel error -i "$OUT/_tmp2.mp4" -i "$COVER" -map 0 -map 1 -c copy -c:v:1 mjpeg -disposition:v:1 attached_pic "$OUT/${NAME}_공유용.mp4"; rm -f "$OUT/_tmp2.mp4"
else cp "$OUT/$NAME.mp4" "$OUT/${NAME}_공유용.mp4"; fi
rm -f "$OUT/_tmp.mp4"; ls -la "$OUT" | grep "$NAME"
