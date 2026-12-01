# timing.json → Remotion 모듈(remotion/src/wt15_3d_timing.ts). 새 편이면 TS_NAME을 바꾼다
import json, os
from pathlib import Path
D = Path(__file__).resolve().parent
TS_NAME = os.environ.get('SFM_TIMING_TS', 'wt15_3d_timing.ts')
j = json.load(open(D.parent / 'timing.json', encoding='utf-8'))
out = Path(os.environ['SFM_REMOTION_DIR']) / 'src' / TS_NAME
out.write_text('// timing.json(내레이션 실측, build_narr2.py)에서 생성 — 직접 고치지 말 것\nconst tl = ' + json.dumps(j, ensure_ascii=False, indent=1) + ';\nexport default tl;\n', encoding='utf-8')
print('ok', out)
