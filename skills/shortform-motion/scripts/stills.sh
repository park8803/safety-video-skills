# 미리보기 스틸(프레임 지정). 사용: bash stills.sh <출력폴더> <프레임...>
# 필요: SFM_REMOTION_DIR, (선택) SFM_COMPOSITION
set -e
COMP="${SFM_COMPOSITION:-WeeklyTopic15-3D}"; O="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"; shift; mkdir -p "$O"
cd "$SFM_REMOTION_DIR"
npx remotion bundle src/index.tsx --out-dir="$O/_bundle" > /dev/null
for fr in "$@"; do npx remotion still "$O/_bundle" "$COMP" "$O/f$(printf %05d $fr).png" --frame=$fr --scale=0.5 > /dev/null || echo "fail $fr"; done
ls "$O" | grep -c png
