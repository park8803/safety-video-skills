# 시리즈 인트로(콜드오픈): 첫 문장(훅) 뒤에 INTRO초 타이틀을 끼우고 이후 문장 시각을 그만큼 민다.
# 원본은 timing_nointro.json(build_narr.py 결과 복사본). build_narr.py를 다시 돌리면 그 결과를 timing_nointro.json으로 복사한 뒤 이 파일 실행.
import json
from pathlib import Path
D = Path(__file__).resolve().parent
AFTER, INTRO, LEAD = 'S01', 1.50, 0.05      # 훅 문장 끝 + LEAD초에 인트로 시작
j = json.load(open(D / 'timing_nointro.json', encoding='utf-8'))
k = [s['id'] for s in j['sentences']].index(AFTER)
at = j['sentences'][k]['end'] + LEAD
for s in j['sentences'][k + 1:]:
    s['start'] = round(s['start'] + INTRO, 3); s['end'] = round(s['end'] + INTRO, 3)
    for w in s['words']: w[1] = round(w[1] + INTRO, 3); w[2] = round(w[2] + INTRO, 3)
j['logo_at'] = round(j['logo_at'] + INTRO, 3); j['total'] = round(j['total'] + INTRO, 3)
j['intro'] = {'at': round(at, 3), 'end': j['sentences'][k + 1]['start']}
json.dump(j, open(D.parent / 'timing.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(j['intro'], 'total', j['total'])
