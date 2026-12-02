# 안전사전·Weekly Topic 3D판 숏폼 제작 패키지 (shortform-motion)

세로 숏폼(1080×1920, 30fps) 안전 영상을 **주제 한 줄 → 대본 → 목소리 → 단어 시각표 → 화면 → 소리 → 검사** 순서로 만드는 Claude Code 스킬과 그 스크립트를 한 폴더로 묶었다. 견본은 「안전보건 Weekly Topic No.15 혹한기 3D판」(11/21, 132.8초)이다.

이 폴더는 저장소 `safety-video-skills`의 `skills/shortform-motion/`에 있고, claude.ai에 올리는 `dist/shortform-motion.zip`도 같은 내용(최상위 `shortform-motion/`)을 담는다. VS Code + Claude Code 샌드박스(리눅스 컨테이너)에서 이 폴더를 그대로 열어 쓰도록 Windows 경로를 설정 파일로 바꿨다.

## 폴더 구성

| 경로 | 내용 |
|---|---|
| `SKILL.md` | 스킬 본체(진입점). Claude Code가 이 파일을 보고 스킬을 꺼낸다 |
| `01_대본.md` `02_박자.md` `03_화면.md` `04_소리.md` `05_검사.md` | 단계별 규칙 5개. `SKILL.md`가 이 순서로 먼저 읽으라고 지시한다 |
| `scripts/` | 편 폴더 `work/`에 복사해 쓰는 스크립트(python3·bash) |
| `remotion/` | 화면 코드(Remotion 4.0.484). `src/wt15_3d.tsx`(장면), `src/kit.tsx`(자막·인트로·엔딩 공통 부품), `src/wt15_3d_timing.ts`(시각표), `public/wt15_3d/`(장면 이미지를 넣는 곳, 이미지 자체는 없음) |
| `config.example.env` | 경로·글꼴·API 키 자리. 복사해 `config.env`로 쓴다 |
| `setup.sh` | 리눅스(Debian/Ubuntu) 설치 스크립트 |
| `.devcontainer/devcontainer.json` | VS Code 개발 컨테이너 설정(열면 `setup.sh`까지 실행) |
| `PACKAGE_README.md` | 이 문서 |

패키지에 **넣지 않은 폴더**도 적어 둔다.

- `fonts/` — 글꼴 파일은 넣지 않았다. 표지 스크립트는 시스템에 있는 한글 글꼴을 먼저 찾아 쓰고, 없으면 `config.env`의 `SFM_FONT_SANS` 경로를 쓴다. 자막은 Remotion이 `@remotion/google-fonts`로 Noto Sans KR을 받아 쓴다(`kit.tsx`).
- `episodes/` — 편 폴더를 모아 두는 곳은 패키지에 만들지 않았다. `config.env`의 `SFM_EPISODES_DIR`로 정하고, 처음 한 번 `mkdir -p "$SFM_EPISODES_DIR"`로 만든다.
- `.mcp.json` — 법령 조회 MCP(korean-law)는 넣지 않았다. 아래 '원래 환경과 달라진 점'을 본다.

## 설치(리눅스 컨테이너)

VS Code에서 이 폴더를 열고 "Reopen in Container"를 쓰면 `.devcontainer`가 `setup.sh`까지 돌린다. 직접 할 때:

```bash
bash setup.sh                      # apt(ffmpeg·DejaVu 글꼴·Chrome 라이브러리) + pip + npm + Remotion 브라우저
set -a; . ./config.env; set +a     # 새 터미널마다
cd remotion && npx remotion compositions src/index.tsx   # WeeklyTopic15-3D 가 나오면 정상
```

`setup.sh`는 `config.example.env`를 `config.env`로 복사하면서 `@SKILL_DIR@`를 이 폴더의 절대 경로로 바꾼다. 이미 `config.env`가 있으면 건드리지 않는다.

네트워크가 필요한 곳(샌드박스 허용 목록 확인):

- `deb.debian.org`(apt), `pypi.org`, `registry.npmjs.org`
- Remotion 브라우저(Chrome Headless Shell) 내려받기
- 자막 글꼴: 렌더할 때 `fonts.googleapis.com`·`fonts.gstatic.com`에서 받는다. 막히면 기본 글꼴로 나온다
- faster-whisper `large-v3` 모델(약 3GB, `huggingface.co`) — 처음 받아쓰기 때. CPU int8로 2분 영상에 수 분. `small`은 쓰지 않는다(규칙 02_박자)
- ElevenLabs API(쓸 때만)

## 미리 준비할 것(패키지에 없음)

| 항목 | 이유 | 준비 방법 |
|---|---|---|
| 3D 장면 이미지(편당 약 18장) | 원래 Google Flow(Nano Banana) 웹 화면에서 만들었다. 샌드박스에서는 못 만든다 | 미리 만들어 `remotion/public/<편>/`에 넣는다. 이름은 tsx의 `<Bg src>` 값과 같게. 참고 현장 사진은 얼굴 없는 것만 |
| 내레이션 테이크 | ElevenLabs(유료 계정, 상업용) | 웹에서 만들어 `work/narr_raw/A_a.mp3`, `A_b.mp3`로 넣거나, 키를 `config.env`에 넣고 `python3 tts_elevenlabs.py`(크레딧 차감, 편당 1회). edge-tts는 쓰지 않는다 |
| 배경 음악 | 출처 표기 가능한 것만 | WT15는 Kevin MacLeod 「Easy Lemon」(CC BY 4.0, incompetech.com). `work/music/Easy Lemon.mp3`에 두거나 `mix.py`의 파일 이름을 바꾼다 |
| 표지 배경 그림(훅 프레임) | 표지는 렌더 영상의 훅 장면을 흐리게 깔아 만든다 | 렌더한 mp4에서 훅 프레임을 jpg로 뽑아 `make_cover.py` 첫 인자로 넘긴다(아래 10단계). 없으면 어두운 단색 배경으로 만들고 안내를 띄운다 |
| 표지용 한글 글꼴 | 글꼴 파일은 패키지에 없다 | 시스템 글꼴(Noto Sans CJK 등)을 자동으로 찾는다. 없으면 `config.env`의 `SFM_FONT_SANS`에 ttf/otf 경로를 넣는다(Noto Sans KR OFL 권장) |
| 엔딩 로고 | 회사 CI는 넣지 않았다 | `remotion/public/logo_ci.png`('LOGO' 자리 그림)를 쓸 수 있는 로고·채널 그림으로 바꾼다 |
| 근거 원문 | 사내 지침·법령 원문은 넣지 않았다 | 대본 숫자·조문은 원문을 확인해 `대본.md` 근거표에 적는다 |

## 한 편 만드는 순서(WT15 3D판 기준)

새 편은 직전 편을 복사해 쓰는 것이 원칙이다(새로 짜지 않는다).

```bash
export SFM_EPISODES_DIR="${SFM_EPISODES_DIR:-$PWD/episodes}"; mkdir -p "$SFM_EPISODES_DIR"
EP="$SFM_EPISODES_DIR/20261201_주제"; mkdir -p "$EP/work"; cp scripts/* "$EP/work/"; cd "$EP/work"
```

| 단계 | 명령 | 결과 |
|---|---|---|
| 1. 대본 | `make_script.py`의 ROWS(문장 id, 자막, TTS 입력, 장면 키, 근거) 수정 → `python3 make_script.py` | `script.json`, `tts_A.txt` |
| 2. 목소리 | 웹에서 만들거나 `python3 tts_elevenlabs.py` | `narr_raw/A_a.mp3`, `A_b.mp3` |
| 3. 받아쓰기 | `python3 asr.py` | `asr.json`(large-v3, 단어 시각) |
| 4. 내레이션 조립 | `python3 build_narr2.py "$EP"` | `narr/Sxx.wav`(문장별 좋은 테이크, 1.2배속), `timing_nointro.json` |
| 5. 인트로 | `python3 add_intro.py && python3 sfx.py` | `../timing.json`, `sfx_intro.wav` |
| 6. 소리 | `python3 mix.py` | `audio_mix.wav`(-16 LUFS, TP -1.5) |
| 7. 화면 | `python3 make_timing_ts.py` → `remotion/src/` 장면·카드 수정, 필요하면 `bash stills.sh ../_stills 0 300 600` | `remotion/src/<편>_timing.ts` |
| 8. 렌더 | `python3 render.py <이름> draft`로 확인 → `python3 render.py <이름>` | `<이름>.mp4` |
| 9. 검사 | `bash finish.sh "$EP" <이름>` | 공유용 mp4(30MB 이하), `check_v.json`, `_확인/sheet.jpg` → `out/check.md`에 규칙별 통과/고침 기록 |
| 10. 표지 | `make_cover.py` 문구 수정 후 `python3 make_cover.py "<훅 프레임 jpg>" "<표지 jpg>"` → `bash encode_cover.sh <렌더 mp4> <표지 jpg> <출력 폴더> <기본이름>` | 표지 0.5초 붙은 최종본 + 공유용 |

새 편 이름을 쓸 때: `remotion/src/`에 tsx·timing.ts를 복사해 이름을 바꾸고, `src/index.tsx`에 `<Composition>` 한 줄을 넣고, `config.env`의 `SFM_COMPOSITION`·`SFM_TIMING_TS`를 바꾼다.

## 원래 환경과 달라진 점

- 렌더: 원래는 OpenMontage `video_compose`(atelier)로 렌더했다. `render.py`는 Remotion CLI를 바로 부르고 ffmpeg로 소리를 합친다(장면 코드·컴포지션은 같음). `src/index.tsx`에는 WT15 3D판만 남겼다. 원래 PC의 같은 의존성으로 `remotion compositions` 통과를 확인했다(WeeklyTopic15-3D, 3,968프레임).
- Windows 전용 `py` → `python3`, `C:\…` 경로 → `config.env` 값, Consolas → DejaVuSansMono.
- 표지 스크립트는 원래 개인 PC의 작업 폴더에 있던 `make_covers.py`·`encode.sh`를 `scripts/make_cover.py`·`scripts/encode_cover.sh`로 옮긴 것이다. 원래 PC에만 있던 고정 경로(작업 폴더·장면 이미지 폴더)는 인자와 `config.env` 값으로 바꿨다.
- 구글 드라이브 업로드, Gemini(agy)·Codex 교차검토, 법령 조회 MCP(korean-law)는 빠져 있다. 저장소에 `.mcp.json`은 없다. 없으면 `out/check.md`에 '미실시'로 적고, 조문은 국가법령정보센터 원문으로 확인한다.
- 공개 범위·채널 게시는 여전히 매번 담당자에게 묻는다(스킬 규칙).

## 넣지 않은 것

사내 지침·법령 원문, 현장 사진, AI 생성 장면 이미지, 회사 로고, 글꼴 파일, 내레이션·음악·영상 파일, whisper 모델, 개인정보, API 키. 다른 편(안전사전 1~13편, ep01~ep10 tsx)과 백업(.bak) 파일도 넣지 않았다.
