# 공유용(30MB 이하) 만들기 + 검사 + 장면 시트. 사용: bash finish.sh <편 폴더 경로> <파일 이름(확장자 없이)>
E="$(cd "$1" && pwd)"; N="$2"; PY="${PYTHON:-python3}"
cd "$E/work"
ffmpeg -v error -y -i "$E/$N.mp4" -c:v libx264 -crf 30 -preset slow -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$E/${N}_공유용.mp4"
PYTHONIOENCODING=utf-8 "$PY" check.py v "$E/$N.mp4" > check_run.log 2>&1
mkdir -p "$E/_확인"; PYTHONIOENCODING=utf-8 "$PY" sheet.py "$E/$N.mp4" "$E/_확인/sheet.jpg" 6 > /dev/null
ffmpeg -v error -i "$E/${N}_공유용.mp4" -f null - 2> decode_share.txt
ls -l "$E"/*.mp4; tail -1 check_run.log | cut -c1-900
