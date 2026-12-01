# (선택) ElevenLabs API로 work/tts_A.txt → work/narr_raw/A_a.mp3, A_b.mp3 (테이크 2개)
# 원래 WT15 3D판은 ElevenLabs 웹 화면에서 만들었다(Adam / Eleven v4 / 안정성 50·유사성 75). API로 할 때는 값이 같은지 직접 확인할 것.
# 필요: ELEVENLABS_API_KEY, ELEVENLABS_VOICE_ID, ELEVENLABS_MODEL_ID (config.env). 크레딧이 나가므로 편당 1회 원칙.
import os, json, urllib.request
from pathlib import Path
D = Path(__file__).resolve().parent; RAW = D / 'narr_raw'; RAW.mkdir(exist_ok=True)
key, voice, model = os.environ['ELEVENLABS_API_KEY'], os.environ['ELEVENLABS_VOICE_ID'], os.environ['ELEVENLABS_MODEL_ID']
text = (D / 'tts_A.txt').read_text(encoding='utf-8').strip()
for take in ['a', 'b']:
    body = json.dumps({'text': text, 'model_id': model, 'voice_settings': {'stability': 0.5, 'similarity_boost': 0.75}}).encode()
    req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_128', data=body,
                                 headers={'xi-api-key': key, 'Content-Type': 'application/json'})
    (RAW / f'A_{take}.mp3').write_bytes(urllib.request.urlopen(req).read()); print('ok', take)
