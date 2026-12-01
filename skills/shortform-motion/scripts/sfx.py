# 인트로 효과음(직접 합성 — 저작권 없음): 0초 책장 넘김(잡음 휙) + 0.27초 맑은 '딩'(타이틀 찍힘) → sfx_intro.wav
import numpy as np, wave
from pathlib import Path
SR = 48000; D = Path(__file__).resolve().parent
t = np.arange(int(SR * 1.3)) / SR; out = np.zeros_like(t)
rng = np.random.default_rng(7); n = rng.standard_normal(len(t))
# 휙: 잡음을 0.28초 동안 저역→고역으로 거르며 크게→작게
w = (t < 0.28); env = np.sin(np.pi * np.clip(t / 0.28, 0, 1)) ** 2 * w
lp = np.zeros_like(n); a = 0.0
for i in range(len(n)):
    c = 0.04 + 0.5 * min(t[i] / 0.28, 1)        # 차단 주파수가 올라감
    a += c * (n[i] - a); lp[i] = a
hp = lp - np.convolve(lp, np.ones(24) / 24, 'same')
out += 0.55 * hp * env
# 딩: 1318.5Hz(E6) + 1975.5Hz(B6), 짧은 어택·1초 감쇠
s = t - 0.27; on = s >= 0
ding = (np.sin(2 * np.pi * 1318.5 * s) + 0.45 * np.sin(2 * np.pi * 1975.5 * s) + 0.2 * np.sin(2 * np.pi * 2637 * s)) * np.exp(-np.clip(s, 0, None) * 4.2) * np.clip(s / 0.004, 0, 1)
out += 0.16 * ding * on
out *= 0.9 / np.abs(out).max()
pcm = (np.stack([out, out], 1) * 32767).astype(np.int16)
with wave.open(str(D / 'sfx_intro.wav'), 'wb') as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(pcm.tobytes())
print('ok', len(t) / SR)
