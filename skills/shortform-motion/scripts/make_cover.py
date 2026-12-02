# -*- coding: utf-8 -*-
"""미리보기 표지(1080x1920) 견본 — 상단 팀+시리즈, 가운데 큰 주제명, 아래 훅 그림 카드.

사용법:
    python3 make_cover.py [훅 프레임 jpg] [출력 jpg]

- 훅 프레임: 렌더 영상에서 뽑은 장면 그림. 생략하면 SFM_COVER_BG, 그다음 지금 폴더의
  hook.jpg를 찾고, 없으면 어두운 단색 배경으로 만든다(안내 출력).
- 글꼴: SFM_FONT_SANS·SFM_FONT_MONO(config.env) → 시스템 한글·고정폭 글꼴 순으로 찾는다.
  한글 글꼴을 못 찾으면 기본 글꼴로 그리고 안내를 띄운다.
- 출력: 두 번째 인자, 없으면 SFM_COVER_OUT, 그다음 지금 폴더의 cover.jpg.
- 아래 '표지 문구' 부분을 편에 맞게 고쳐 쓴다.
"""
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
from pathlib import Path
import os, sys

BASE = Path(__file__).resolve().parent.parent   # 이 스킬 폴더(scripts/의 위)
W, H = 1080, 1920
INK, DIM, BLUE, ICE = (238, 240, 242), (170, 178, 188), (90, 169, 255), (159, 216, 255)


def warn(msg):
    print('[안내] ' + msg, file=sys.stderr)


def find_file(cands):
    for c in cands:
        if not c:
            continue
        p = Path(os.path.expanduser(str(c)))
        if p.is_file():
            return p
    return None


SANS = find_file([
    os.environ.get('SFM_FONT_SANS'),
    '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',
    '/usr/share/fonts/opentype/noto/NotoSansCJKkr-Regular.otf',
    '/usr/share/fonts/truetype/noto/NotoSansCJK-Regular.ttc',
    '/usr/share/fonts/truetype/nanum/NanumGothic.ttf',
    '/usr/share/fonts/truetype/unfonts-core/UnDotum.ttf',
    '/System/Library/Fonts/AppleSDGothicNeo.ttc',
    'C:/Windows/Fonts/malgun.ttf',
])
MONO = find_file([
    os.environ.get('SFM_FONT_MONO'),
    '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf',
    '/System/Library/Fonts/Menlo.ttc',
    'C:/Windows/Fonts/consola.ttf',
])
if SANS is None:
    warn('한글 글꼴을 찾지 못했습니다. 한글이 네모로 보이면 fonts-noto-cjk를 설치하거나 '
         'config.env의 SFM_FONT_SANS에 .ttf/.otf 경로를 넣으세요.')


def default_font(sz):
    try:
        return ImageFont.load_default(sz)
    except TypeError:          # Pillow 10.1 미만
        return ImageFont.load_default()


def font(sz, w=900):
    if SANS:
        try:
            f = ImageFont.truetype(str(SANS), sz)
            try:
                f.set_variation_by_axes([w])   # 가변 글꼴에서만 동작(고정 글꼴은 예외 → 무시)
            except Exception:
                pass
            return f
        except Exception:
            pass
    return default_font(sz)


def mono(sz):
    for p in (MONO, SANS):
        if not p:
            continue
        try:
            return ImageFont.truetype(str(p), sz)
        except Exception:
            pass
    return default_font(sz)


def tw(d, t, f):
    b = d.textbbox((0, 0), t, font=f)
    return b[2] - b[0], b


def center(d, y, t, f, fill):
    w, b = tw(d, t, f)
    d.text(((W - w) / 2 - b[0], y - b[1]), t, font=f, fill=fill)


def blank_scene():
    im = Image.new('RGB', (W, 1935))
    d = ImageDraw.Draw(im)
    for y in range(1935):
        t = y / 1934
        d.line([(0, y), (W, y)], fill=(int(22 - 14 * t), int(28 - 18 * t), int(40 - 26 * t)))
    return im


hook = find_file([
    sys.argv[1] if len(sys.argv) > 1 else None,
    os.environ.get('SFM_COVER_BG'),
    Path.cwd() / 'hook.jpg',
])
if hook:
    raw = Image.open(hook).convert('RGB').resize((W, 1935)).crop((0, 0, W, H))
else:
    warn('훅 프레임 그림이 없어 어두운 단색 배경으로 만듭니다. '
         'python3 make_cover.py "<훅 프레임 jpg>" 처럼 넘기거나 config.env의 SFM_COVER_BG를 채우세요.')
    raw = blank_scene()

bg = ImageEnhance.Brightness(raw.filter(ImageFilter.GaussianBlur(36))).enhance(0.55)
ov = Image.new('L', bg.size, 0)
ImageDraw.Draw(ov).rectangle([0, 680, W, 1280], fill=140)
ov = ov.filter(ImageFilter.GaussianBlur(90))
bg = Image.composite(Image.new('RGB', bg.size, (8, 10, 14)), bg, ov)

if hook:                                    # 훅 장면 카드
    pic = raw.crop((0, 760, W, 1460))
    ph = 400
    pw = int(pic.width * ph / pic.height)
    if pw > 900:
        pw = 900
        ph = int(pic.height * pw / pic.width)
    pic = pic.resize((pw, ph), Image.LANCZOS)
    mk = Image.new('L', (pw, ph), 0)
    ImageDraw.Draw(mk).rounded_rectangle([0, 0, pw - 1, ph - 1], radius=28, fill=255)
    px, py = (W - pw) // 2, 1440
    bg.paste(pic, (px, py), mk)
    d = ImageDraw.Draw(bg)
    d.rounded_rectangle([px, py, px + pw - 1, py + ph - 1], radius=28, outline=(43, 49, 58), width=3)
    d.text((px + pw - 250, py + ph + 14), '연출 예시(AI 생성)', font=font(26, 500), fill=DIM)

d = ImageDraw.Draw(bg)
if not hook:                                # 그림이 없을 때 카드 자리 안내
    px, py, pw, ph = 90, 1440, W - 180, 400
    d.rounded_rectangle([px, py, px + pw - 1, py + ph - 1], radius=28, outline=(43, 49, 58), width=3)
    center(d, py + ph // 2 - 30, '훅 프레임을 넣으면 여기에 표시됩니다', font(34, 500), DIM)
    center(d, py + ph // 2 + 30, 'python3 make_cover.py "<훅 프레임 jpg>"', mono(26), DIM)

# ── 표지 문구: 편에 맞게 고쳐 쓴다 ──
center(d, 470, 'OO팀', font(40, 700), INK)
f1, f2 = font(64, 900), mono(70)
a, b = '안전보건 Weekly Topic ', 'No.15'
w1, b1 = tw(d, a, f1)
w2, b2 = tw(d, b, f2)
x = (W - w1 - w2) / 2
d.text((x - b1[0], 560 - b1[1]), a, font=f1, fill=BLUE)
d.text((x + w1 - b2[0], 560 - b2[1] + 4), b, font=f2, fill=INK)
center(d, 760, '혹한기', font(190, 900), INK)
center(d, 990, '안전보건관리', font(150, 900), ICE)
center(d, 1200, '안전장치 세 겹이 무너지는 순서', font(52, 700), DIM)

out = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(os.environ.get('SFM_COVER_OUT') or Path.cwd() / 'cover.jpg')
bg.convert('RGB').save(out, quality=92)
print(out)
