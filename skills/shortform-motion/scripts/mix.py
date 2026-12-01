# 오디오 믹스: 문장 wav 배치 + 음악(Easy Lemon, Kevin MacLeod, CC BY 4.0) 목소리 아래 덕킹 → audio_mix.wav, -16 LUFS / TP -1.5
import json, subprocess
from pathlib import Path
D = Path(__file__).resolve().parent
tl = json.load(open(D.parent / 'timing.json', encoding='utf-8')); T = tl['total']
inp = ['-i', str(D / 'music' / 'Easy Lemon.mp3')]; fc = []
for k, s in enumerate(tl['sentences']):
    inp += ['-i', str(D / 'narr' / s['file'])]; d = int(s['start'] * 1000)
    fc.append(f"[{k + 1}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={d}|{d}[n{k}]")
n = len(tl['sentences'])
fc.append(''.join(f'[n{k}]' for k in range(n)) + f"amix=inputs={n}:normalize=0,apad=whole_dur={T}[nar]")
# 인트로 효과음(sfx.py) — 덕킹 신호(내레이션)에는 넣지 않음
sfx = tl.get('intro') and D / 'sfx_intro.wav'
if sfx:
    inp += ['-i', str(sfx)]; d = int(tl['intro']['at'] * 1000)
    fc.append(f"[{n + 1}:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.45,adelay={d}|{d},apad=whole_dur={T}[sfx]")
fc.append(f"[0:a]atrim=0:{T},asetpts=PTS-STARTPTS,aformat=channel_layouts=stereo:sample_rates=48000,afade=t=out:st={T - 1.8}:d=1.8,volume=0.5[mus]")
fc.append("[nar]asplit[nar1][sc]")
fc.append("[mus][sc]sidechaincompress=threshold=0.02:ratio=8:attack=30:release=400[duck]")
fc.append(f"[nar1][duck]{'[sfx]' if sfx else ''}amix=inputs={3 if sfx else 2}:normalize=0,atrim=0:{T},loudnorm=I=-16:TP=-1.5:LRA=11,volume=0.6dB,alimiter=limit=0.84:level=false,aresample=48000[out]")
subprocess.run(['ffmpeg', '-v', 'error', '-y', *inp, '-filter_complex', ';'.join(fc), '-map', '[out]', '-c:a', 'pcm_s16le', str(D / 'audio_mix.wav')], check=True)
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(D / 'audio_mix.wav'), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf-8', errors='replace').stderr
print('ok', T); print('\n'.join(l for l in r.splitlines()[-12:] if 'I:' in l or 'Peak:' in l))
