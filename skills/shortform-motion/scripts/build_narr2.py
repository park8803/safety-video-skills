# 시운전 묶음 공통 내레이션 조립: work/script.json(대본) + work/asr.json(테이크 받아쓰기, large-v3)
# 1) 테이크 받아쓰기를 대본 문장에 글자 단위로 정렬(문장부호가 빠져도 경계를 찾음)
# 2) 문장마다 대본 일치율이 가장 높은 테이크를 고름(같으면 a) — 고른 결과는 work/pick.json, 강제 지정은 work/force.json {"S05":"A_b"}
# 3) 문장 사이 가장 긴 무음에서 잘라 1.2배속 → narr/Sxx.wav, timing_nointro.json(단어 시각) → 조립본 large-v3로 단어 시각 실측
# 사용: python build_narr2.py <편 폴더>
import sys, io, json, re, subprocess, difflib, numpy as np
from pathlib import Path
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
EPD = Path(sys.argv[1]); D = EPD / 'work'; RAW = D / 'narr_raw'; OUT = D / 'narr'; OUT.mkdir(exist_ok=True)
SR, TEMPO = 48000, 1.20
GAP, GAP_SECTION = 0.22, 0.35
TAIL, END = 0.4, 1.8
SC = json.load(open(D / 'script.json', encoding='utf-8'))
A = json.load(open(D / 'asr.json', encoding='utf-8'))
FORCE = json.load(open(D / 'force.json', encoding='utf-8')) if (D / 'force.json').exists() else {}
SECTION = set(json.load(open(D / 'section.json', encoding='utf-8'))) if (D / 'section.json').exists() else set()
norm = lambda s: re.sub(r'[^가-힣0-9a-zA-Z]', '', s)
NUM = {'이천이십육': '2026', '이천십오': '2015', '이천십삼': '2013', '이천이십일': '2021', '이천이십사': '2024'}


def ref_text(x):  # 받아쓰기는 숫자를 아라비아 숫자로 쓰므로 자막(숫자) 기준. WT15 3D판: 카드 번호·세 번·세 겹·다섯 가지는 받아쓰기 숫자로 맞춤
    t = x['sub'].replace('|', ' ')
    for a, b in [('하나 ', '1 '), ('둘 ', '2 '), ('셋 ', '3 '), ('넷 ', '4 '), ('다섯 난방', '5 난방'), ('세 번', '3번'), ('세 겹', '3겹'), ('다섯 가지', '5가지')]:
        t = t.replace(a, b) if (a[0] != '세' and a != '다섯 가지') and t.startswith(a) else (t.replace(a, b) if a[0] == '세' or a == '다섯 가지' else t)
    return t


def align(take, rows):
    """테이크 단어 → 대본 문장 번호. 대본(자막)과 받아쓰기를 글자 단위로 맞춰 각 단어의 글자 다수결로 문장을 정함"""
    w = A[take]['words']; sc = ''.join(norm(ref_text(x)) for x in rows); own = sum([[k] * len(norm(ref_text(x))) for k, x in enumerate(rows)], [])
    wc, wown = '', []
    for i, x in enumerate(w):
        t = norm(x[0]); wc += t; wown += [i] * len(t)
    sm = difflib.SequenceMatcher(None, sc, wc, autojunk=False)
    vote = [dict() for _ in w]
    for b in sm.get_matching_blocks():
        for k in range(b.size): d = vote[wown[b.b + k]]; s = own[b.a + k]; d[s] = d.get(s, 0) + 1
    lab = [max(v, key=v.get) if v else None for v in vote]
    for i in range(len(lab)):                 # 빈 표 채우기: 앞 단어 문장
        if lab[i] is None: lab[i] = lab[i - 1] if i else 0
    for i in range(1, len(lab)):              # 단조 증가 보장
        lab[i] = max(lab[i], lab[i - 1])
    groups = [[x for x, l in zip(w, lab) if l == k] for k in range(len(rows))]
    sims = [round(difflib.SequenceMatcher(None, norm(ref_text(x)), norm(''.join(y[0] for y in g))).ratio(), 3) if g else 0 for x, g in zip(rows, groups)]
    return groups, sims


def load(f):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.int16).astype(np.float32) / 32768


batches = sorted({x['batch'] for x in SC}); pick = {}; G = {}
for b in batches:
    rows = [x for x in SC if x['batch'] == b]
    takes = sorted(t for t in A if t.split('_')[0] == b)
    res = {t: align(t, rows) for t in takes}
    for k, x in enumerate(rows):
        best = FORCE.get(x['id']) or max(takes, key=lambda t: (res[t][1][k], -takes.index(t)))
        pick[x['id']] = {'take': best, 'k': k, 'sims': {t: res[t][1][k] for t in takes}}
        G[x['id']] = (best, res[best][0], k)
json.dump(pick, open(D / 'pick.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for sid, p in pick.items(): print(sid, p['take'], p['sims'])

_cache = {}


def cut(take, groups, k):
    if take not in _cache: _cache[take] = load(RAW / f'{take}.mp3')
    a = _cache[take]; ws = groups[k]
    hop = SR // 100; db = 20 * np.log10(np.array([np.sqrt(np.mean(a[i:i + hop] ** 2)) for i in range(0, len(a) - hop, hop)]) + 1e-9)
    loud = db > db.max() - 38

    def gap(t0, t1):
        i0, i1 = max(0, int(t0 * 100)), min(len(loud), int(t1 * 100)); best, run = (i0, i0), None
        for i in range(i0, i1):
            if not loud[i]: run = (run[0], i + 1) if run else (i, i + 1)
            else: run = None
            if run and run[1] - run[0] > best[1] - best[0]: best = run
        return best[0] / 100, best[1] / 100
    on = np.where(loud)[0]
    prev = next((groups[j] for j in range(k - 1, -1, -1) if groups[j]), None); nxt = next((groups[j] for j in range(k + 1, len(groups)) if groups[j]), None)
    st = gap(prev[-1][1], ws[0][2])[1] - 0.03 if prev else on[0] / 100 - 0.03
    en = gap(ws[-1][1], nxt[0][2])[0] + 0.07 if nxt else on[-1] / 100 + 0.08
    st = max(0.0, st)
    return a[int(st * SR):int(en * SR)], [[x[0], max(0.0, x[1] - st), max(0.0, x[2] - st)] for x in ws]


t, tl = 0.0, []
SCU = [x for x in SC if not x.get('drop')]
for i, x in enumerate(SCU):
    take, groups, k = G[x['id']]
    seg, words = cut(take, groups, k)
    f = OUT / f"{x['id']}.wav"
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af',
                    f'atempo={TEMPO},afade=t=in:d=0.015,areverse,afade=t=in:d=0.06,areverse', str(f)], input=seg.astype(np.float32).tobytes())
    dur = len(load(f)) / SR
    if i > 0: t += GAP_SECTION if x['id'] in SECTION else GAP
    tl.append({'id': x['id'], 'key': x['key'], 'sub': x['sub'], 'start': round(t, 3), 'end': round(t + dur, 3), 'file': f.name, 'take': take,
               'words': [[w, round(t + a / TEMPO, 3), round(t + b / TEMPO, 3)] for w, a, b in words]})
    t += dur
logo_at = t + TAIL; total = logo_at + END
mix = D / 'narr_all.wav'
inp = sum([['-i', str(OUT / s['file'])] for s in tl], [])
fc = ''.join(f"[{k}:a]adelay={int(s['start'] * 1000)}|{int(s['start'] * 1000)}[d{k}];" for k, s in enumerate(tl)) + ''.join(f'[d{k}]' for k in range(len(tl))) + f'amix=inputs={len(tl)}:normalize=0[o]'
subprocess.run(['ffmpeg', '-v', 'error', '-y', *inp, '-filter_complex', fc, '-map', '[o]', '-ar', '16000', '-ac', '1', str(mix)], check=True)
from faster_whisper import WhisperModel
a16 = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(mix), '-f', 's16le', '-ac', '1', '-ar', '16000', '-'], capture_output=True).stdout, np.int16).astype(np.float32) / 32768
segs, _ = WhisperModel('large-v3', device='cpu', compute_type='int8').transcribe(a16, language='ko', word_timestamps=True, condition_on_previous_text=False)
aw = [[x.word.strip(), x.start] for sg in segs for x in sg.words]
ref = [(i, j) for i, s in enumerate(tl) for j in range(len(s['words']))]
sm = difflib.SequenceMatcher(None, [norm(tl[i]['words'][j][0]) for i, j in ref], [norm(x[0]) for x in aw], autojunk=False)
hit = 0
for blk in sm.get_matching_blocks():
    for k in range(blk.size):
        i, j = ref[blk.a + k]; tt = aw[blk.b + k][1]
        if tl[i]['start'] <= tt <= tl[i]['end']: tl[i]['words'][j][1] = round(tt, 3); hit += 1
for s in tl: s['words'][0][1] = round(s['start'] + 0.03, 3)
json.dump({'fps': 30, 'tempo': TEMPO, 'total': round(total, 3), 'logo_at': round(logo_at, 3), 'words_measured': f'{hit}/{len(ref)} (조립 내레이션 large-v3)', 'sentences': tl},
          open(D / 'timing_nointro.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for s in tl: print(s['id'], s['take'], s['start'], round(s['end'] - s['start'], 2), ' '.join(w[0] for w in s['words']))
print('total', round(total, 2), 'words measured', hit, '/', len(ref))
