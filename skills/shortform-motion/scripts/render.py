# Remotion 렌더(무음) → audio_mix.wav 합치기. 사용: python render.py <출력이름(확장자 없이)> [draft]
# 원래는 OpenMontage video_compose(atelier)로 렌더했다. 패키지에서는 Remotion CLI를 바로 부른다.
import os, sys, subprocess
from pathlib import Path
D = Path(__file__).resolve().parent; EP = D.parent
R = Path(os.environ['SFM_REMOTION_DIR'])
COMP = os.environ.get('SFM_COMPOSITION', 'WeeklyTopic15-3D')
name = sys.argv[1]; draft = 'draft' in sys.argv[2:]
silent = D / f'{name}_무음.mp4'
out = D / f'{name}_초안.mp4' if draft else EP / f'{name}.mp4'
cmd = ['npx', 'remotion', 'render', 'src/index.tsx', COMP, str(silent), '--concurrency', os.environ.get('SFM_CONCURRENCY', '4'), '--muted']
cmd += ['--scale', '0.5', '--crf', '26'] if draft else ['--crf', '18']
subprocess.run(cmd, cwd=R, check=True, shell=(os.name == 'nt'))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(silent), '-i', str(D / 'audio_mix.wav'), '-map', '0:v', '-map', '1:a',
                '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', str(out)], check=True)
print('ok', out)
