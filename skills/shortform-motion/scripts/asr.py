# 내레이션 테이크 받아쓰기(faster_whisper large-v3, 단어 시각 포함) → asr.json
import sys, io, subprocess, json, numpy as np
from pathlib import Path
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
from faster_whisper import WhisperModel
D = Path(__file__).resolve().parent
files = sys.argv[1:] or sorted(str(p) for p in (D / 'narr_raw').glob('*.mp3'))
m = WhisperModel('large-v3', device='cpu', compute_type='int8')
out = json.load(open(D / 'asr.json', encoding='utf-8')) if (D / 'asr.json').exists() else {}
for f in files:
    f = Path(f)
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-f', 's16le', '-ac', '1', '-ar', '16000', '-'], capture_output=True).stdout, np.int16).astype(np.float32) / 32768
    segs, _ = m.transcribe(a, language='ko', word_timestamps=True, condition_on_previous_text=False)
    words = [[w.word.strip(), round(w.start, 3), round(w.end, 3)] for s in segs for w in s.words]
    out[f.stem] = {'dur': round(len(a) / 16000, 3), 'text': ' '.join(w[0] for w in words), 'words': words}
    print(f.stem, out[f.stem]['dur'], out[f.stem]['text'], flush=True)
json.dump(out, open(D / 'asr.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
