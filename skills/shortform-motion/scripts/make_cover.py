# WT15 3D판 미리보기 표지(1080x1920) — _표지_20261119\work\make_covers.py 규칙(상단 팀+시리즈, 가운데 큰 주제명 y656~1264 안, 아래 훅 그림 카드)
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
from pathlib import Path
import os
D = Path(__file__).resolve().parent.parent
FONT = os.environ['SFM_FONT_SANS']; MONO = os.environ['SFM_FONT_MONO']  # config.env 참고(Noto Sans KR 가변 폰트, 고정폭 영문 폰트)
INK, DIM, BLUE, ICE = (238, 240, 242), (170, 178, 188), (90, 169, 255), (159, 216, 255)
def font(sz, w=900):
    f = ImageFont.truetype(FONT, sz); f.set_variation_by_axes([w]); return f
def tw(d, t, f):
    b = d.textbbox((0, 0), t, font=f); return b[2] - b[0], b
def center(d, y, t, f, fill):
    w, b = tw(d, t, f); d.text(((1080 - w) / 2 - b[0], y - b[1]), t, font=f, fill=fill)
raw = Image.open(D / 'img/gen/hook.jpg').convert('RGB').resize((1080, 1935)).crop((0, 0, 1080, 1920))
bg = ImageEnhance.Brightness(raw.filter(ImageFilter.GaussianBlur(36))).enhance(0.55)
ov = Image.new('L', bg.size, 0); ImageDraw.Draw(ov).rectangle([0, 680, 1080, 1280], fill=140); ov = ov.filter(ImageFilter.GaussianBlur(90))
bg = Image.composite(Image.new('RGB', bg.size, (8, 10, 14)), bg, ov)
pic = raw.crop((0, 760, 1080, 1460)); ph = 400; pw = int(pic.width * ph / pic.height)
if pw > 900: pw = 900; ph = int(pic.height * pw / pic.width)
pic = pic.resize((pw, ph), Image.LANCZOS)
mk = Image.new('L', (pw, ph), 0); ImageDraw.Draw(mk).rounded_rectangle([0, 0, pw - 1, ph - 1], radius=28, fill=255)
px, py = (1080 - pw) // 2, 1440
bg.paste(pic, (px, py), mk)
d = ImageDraw.Draw(bg)
d.rounded_rectangle([px, py, px + pw - 1, py + ph - 1], radius=28, outline=(43, 49, 58), width=3)
center(d, 470, 'OO팀', font(40, 700), INK)
f1, f2 = font(64, 900), ImageFont.truetype(MONO, 70)
a, b = '안전보건 Weekly Topic ', 'No.15'
w1, b1 = tw(d, a, f1); w2, b2 = tw(d, b, f2); x = (1080 - w1 - w2) / 2
d.text((x - b1[0], 560 - b1[1]), a, font=f1, fill=BLUE); d.text((x + w1 - b2[0], 560 - b2[1] + 4), b, font=f2, fill=INK)
center(d, 760, '혹한기', font(190, 900), INK)
center(d, 990, '안전보건관리', font(150, 900), ICE)
center(d, 1200, '안전장치 세 겹이 무너지는 순서', font(52, 700), DIM)
d.text((px + pw - 250, py + ph + 14), '연출 예시(AI 생성)', font=font(26, 500), fill=DIM)
out = D / 'WeeklyTopic15_혹한기안전보건관리_3D판_표지.jpg'
bg.save(out, quality=92); print(out)
