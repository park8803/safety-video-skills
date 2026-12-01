# 표지 0.5초(15프레임) 앞붙이기 + mp4 표지(attached_pic) + 공유용. 사용: bash encode_cover.sh <렌더 mp4> <표지 jpg> <출력 폴더> <기본이름>
# 원래는 구글 드라이브 폴더에서 읽고 썼다. 패키지에서는 로컬 경로만 쓴다(업로드 안 함).
SRC="$1"; CV="$2"; O="$3"; B="$4"; mkdir -p "$O"
OUT="$O/${B}_1080x1920.mp4"; SH="$O/${B}_1080x1920_공유용.mp4"
ffmpeg -v error -y -i "$SRC" -loop 1 -framerate 30 -t 0.5 -i "$CV" -i "$CV" -filter_complex \
"[1:v]scale=1080:1920,setsar=1,format=yuvj420p,trim=end_frame=15,setpts=PTS-STARTPTS[c];[0:v]setsar=1,format=yuvj420p[m];[c][m]concat=n=2:v=1:a=0[v];anullsrc=r=48000:cl=stereo,atrim=duration=0.5[s];[0:a]aresample=48000[a0];[s][a0]concat=n=2:v=0:a=1[a]" \
 -map "[v]" -map "[a]" -map 2:v -c:v:0 libx264 -preset medium -crf 17 -profile:v:0 high -r 30 -c:v:1 mjpeg -disposition:v:1 attached_pic \
 -c:a aac -b:a 192k -movflags +faststart "$OUT" || { echo "FAIL $B main"; exit 1; }
ffmpeg -v error -y -i "$OUT" -i "$CV" -map 0:v:0 -map 0:a -map 1:v -c:v:0 libx264 -crf 30 -preset slow -pix_fmt yuv420p -c:v:1 mjpeg -disposition:v:1 attached_pic \
 -c:a aac -b:a 128k -movflags +faststart "$SH" || { echo "FAIL $B share"; exit 1; }
echo "OK $B"
