#!/usr/bin/env bash
# 리눅스(Debian/Ubuntu) 컨테이너 설치: bash setup.sh
set -e
cd "$(dirname "$0")"
SUDO=$(command -v sudo >/dev/null && [ "$(id -u)" != 0 ] && echo sudo || true)
$SUDO apt-get update
$SUDO apt-get install -y --no-install-recommends ffmpeg fonts-dejavu-core \
  libnss3 libdbus-1-3 libatk1.0-0 libgbm-dev libasound2 libxrandr2 libxkbcommon-dev libxfixes3 \
  libxcomposite1 libxdamage1 libatk-bridge2.0-0 libpango-1.0-0 libcairo2 libcups2 \
  || $SUDO apt-get install -y --no-install-recommends ffmpeg fonts-dejavu-core libnss3 libgbm-dev libasound2t64
python3 -m pip install -r scripts/requirements.txt
(cd remotion && npm install && npx remotion browser ensure)
[ -f config.env ] || { cp config.example.env config.env; sed -i "s#@SKILL_DIR@#$(pwd)#g" config.env; mkdir -p episodes; }
echo "설치 끝. 다음: set -a; . ./config.env; set +a && (cd remotion && npx remotion compositions src/index.tsx)"
echo "새 편 폴더는 \$SFM_EPISODES_DIR(= 이 폴더의 episodes/) 아래에 만든다. 만드는 순서는 PACKAGE_README.md 참고."
