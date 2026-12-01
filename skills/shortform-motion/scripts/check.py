# 검사: 멈춘 화면 · 잘린 글자/금지 영역 · 단어-그림 시각 차 · 최종 받아쓰기 · 디코딩 · LUFS → check_<o>.json
# 사용: python check.py v <영상>
import sys, io, json, re, subprocess, difflib, numpy as np
from pathlib import Path
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
D = Path(__file__).resolve().parent; o, src = sys.argv[1], sys.argv[2]
tl = json.load(open(D.parent / 'timing.json', encoding='utf-8')); S = tl['sentences']
R = {}
def run(cmd, **k): return subprocess.run(cmd, capture_output=True, **k)
# 1) 멈춘 화면: 이웃 프레임 평균 차이(0~255, 저해상도 회색) < 0.05 인 쌍
w, h = (270, 480) if o == 'v' else (480, 270)
raw = run(['ffmpeg', '-v', 'error', '-i', src, '-vf', f'scale={w}:{h},format=gray', '-f', 'rawvideo', '-']).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.float32)
d = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2))
frozen = np.where(d < 0.02)[0]   # 0~255 평균 차이 0.02 미만 = 사실상 같은 화면
R['frames'] = int(len(fr)); R['pairs'] = int(len(d)); R['frozen_pairs'] = int(len(frozen)); R['frozen_at_s'] = [round(i / 30, 2) for i in frozen[:20]]
R['min_diff'] = round(float(d.min()), 4)
# 2) 잘린 글자·금지 영역: 그래픽 장면(S03~S14, 영상 배경 없음) 0.25초 간격, 밝은 픽셀(>140) 수
W_, H_ = (1080, 1920) if o == 'v' else (1920, 1080)
t0, t1 = 0.0, tl['total'] - 0.05
ts = np.arange(t0, t1, 0.25)
bad = []
for t in ts:
    img = np.frombuffer(run(['ffmpeg', '-v', 'error', '-ss', f'{t:.2f}', '-i', src, '-frames:v', '1', '-vf', 'format=gray', '-f', 'rawvideo', '-']).stdout, np.uint8).reshape(H_, W_)
    # 3D판: 배경 그림이 화면 전체라 글자 띠(머리 0~420, 자막 1280~1574)에서만 가장자리 8px 검사. 위 금지 = 최소 여백 56px(사용자 승인 B안), 아래 금지 = 18%
    band = np.r_[0:420, 1280:int(H_ * 0.82)]
    edge = int((img[band][:, :8] > 140).sum() + (img[band][:, -8:] > 140).sum())
    zone = int((img[:56] > 140).sum() + (img[int(H_ * 0.82):] > 140).sum())
    if edge or zone: bad.append([round(float(t), 2), edge, zone])
R['text_check_frames'] = int(len(ts)); R['text_edge_or_zone_hits'] = bad[:20]; R['text_hits_count'] = len(bad)
# 3)·4) 최종 소리 받아쓰기(large-v3) → 대본 일치율 + 단어 시각 vs timing.json(그림이 뜨는 기준) 차이
from faster_whisper import WhisperModel
a = np.frombuffer(run(['ffmpeg', '-v', 'error', '-i', src, '-f', 's16le', '-ac', '1', '-ar', '16000', '-']).stdout, np.int16).astype(np.float32) / 32768
m = WhisperModel('large-v3', device='cpu', compute_type='int8')
segs, _ = m.transcribe(a, language='ko', word_timestamps=True, condition_on_previous_text=False)
aw = [[x.word.strip(), x.start] for sg in segs for x in sg.words]
norm = lambda s: re.sub(r'[^가-힣0-9a-zA-Z]', '', s)
ref = [[w[0], w[1]] for s in S for w in s['words']]
R['transcript'] = ' '.join(x[0] for x in aw)
R['script_similarity'] = round(difflib.SequenceMatcher(None, norm(''.join(x[0] for x in aw)), norm(''.join(x[0] for x in ref))).ratio(), 4)
sm = difflib.SequenceMatcher(None, [norm(x[0]) for x in ref], [norm(x[0]) for x in aw], autojunk=False)
diffs = []
for blk in sm.get_matching_blocks():
    for k in range(blk.size): diffs.append((ref[blk.a + k][0], abs(ref[blk.a + k][1] - aw[blk.b + k][1])))
dd = np.array([x[1] for x in diffs])
R['sync_words_matched'] = f'{len(diffs)}/{len(ref)}'; R['sync_mean_s'] = round(float(dd.mean()), 3); R['sync_max_s'] = round(float(dd.max()), 3)
R['sync_over_0.15'] = [[w, round(float(x), 3)] for w, x in diffs if x > 0.15]
# 4-1) 장면 전환(문장 시작) vs 실제 말소리 시작(최종 소리 RMS, -38dB 기준)
hop = 160; e = np.array([np.sqrt(np.mean(a[i:i + hop] ** 2)) for i in range(0, len(a) - hop, hop)]); db = 20 * np.log10(e + 1e-9)
on = []
for s in S:
    i0 = int((s['start'] - 0.2) * 100); seg = db[i0:i0 + 60]; thr = db.max() - 30
    k = next((j for j, v in enumerate(seg) if v > thr), None)
    on.append(round((i0 + k) / 100 - s['start'], 3) if k is not None else None)
R['scene_to_voice_onset_s'] = on
# 5) 디코딩 오류 6) 음량
R['decode_errors'] = run(['ffmpeg', '-v', 'error', '-i', src, '-f', 'null', '-'], text=True, encoding='utf-8', errors='replace').stderr.strip()[:300]
lu = run(['ffmpeg', '-hide_banner', '-i', src, '-af', 'ebur128=peak=true', '-f', 'null', '-'], text=True, encoding='utf-8', errors='replace').stderr
R['lufs'] = re.findall(r'I:\s+(-?[\d.]+) LUFS', lu)[-1]; R['true_peak'] = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', lu)[-1]
json.dump(R, open(D / f'check_{o}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(json.dumps({k: v for k, v in R.items() if k != 'transcript'}, ensure_ascii=False))
