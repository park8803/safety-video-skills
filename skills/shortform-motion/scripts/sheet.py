# 장면별 1장 시트: 첫 프레임 + 문장마다 끝나기 0.3초 전 + 로고. 사용: python sheet.py <영상> <출력jpg> <열수>
import sys, json, subprocess
from pathlib import Path
D = Path(__file__).resolve().parent
src, out, cols = sys.argv[1], sys.argv[2], int(sys.argv[3])
tl = json.load(open(D.parent / 'timing.json', encoding='utf-8'))
ts = [0.0] + [max(s['start'] + 0.2, s['end'] - 0.3) for s in tl['sentences']] + [tl['total'] - 0.5]
tmp = D / '_sheet'; tmp.mkdir(exist_ok=True)
for i, t in enumerate(ts):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.2f}', '-i', src, '-frames:v', '1', '-vf', 'scale=360:-2', str(tmp / f'{i:02d}.png')], check=True)
n = len(ts); rows = (n + cols - 1) // cols
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '1', '-i', str(tmp / '%02d.png'), '-vf', f'tile={cols}x{rows}:padding=4:color=white', '-frames:v', '1', '-q:v', '3', out], check=True)
print(n, 'frames', [round(t, 2) for t in ts])
