<img src="docs/img/banner.png" alt="Safety × Claude" width="100%">

# 안전보건 영상 제작 스킬 모음 (safety-video-skills)

현장 안전보건팀에서 Claude로 안전 교육 영상을 만들며 쌓은 방법을 **Claude 스킬**로 정리한 저장소입니다. 스킬은 "이런 일을 할 때는 이 순서와 규칙대로 하라"는 설명서(`SKILL.md`)이고, Claude가 일에 맞는 스킬을 알아서 꺼내 씁니다.

## 들어 있는 스킬
| 스킬 | 언제 쓰나 | 견본 |
|---|---|---|
| [shortform-motion](skills/shortform-motion/) | 안전사전·Weekly Topic 3D판 세로 숏폼을 대본부터 검사까지 만들 때 | WT15 혹한기 3D판(132초) |
| [weekly-topic-shortform](skills/weekly-topic-shortform/) | 주간 안전 자료 한 편을 숏폼으로 만들고 공유 폴더에 올리기까지 | WT16 넘어짐 v2(63초) |
| [meme-parody-edu](skills/meme-parody-edu/) | 유행하는 밈 형식으로 30초 교육 숏폼 (X 딩~ / O 와우~ → 수칙 카드 → 로고) | 산타 캐릭터 한랭질환 직캠 밈 |
| [care-story-video](skills/care-story-video/) | 마음 돌봄처럼 감정을 다루는 내레이션 영상 (익명·안전한 표현) | 혼자라고 느끼지 마요(2분 30초) |
| [multilingual-shortform](skills/multilingual-shortform/) | 외국인 근로자용 영어·네덜란드어 등 번역판 | 현장 기본수칙 EN·NL |
| [share-export](skills/share-export/) | 카톡 공유용 내보내기(표지 0.5초, 썸네일, 30MB 이하) | - |

`templates/my-first-skill/`은 새 스킬을 직접 만들 때 복사해 쓰는 빈 견본입니다. 자세한 설명은 [docs/가이드.md](docs/가이드.md)를 보세요.

## 설치
### claude.ai (웹·데스크톱 앱)
1. `dist/` 폴더에서 원하는 스킬 zip을 받습니다(가입 필요 없음). 전부 받으려면 **Code → Download ZIP**.
2. claude.ai **설정 → 기능(Capabilities) → 스킬(Skills)**에서 **스킬 업로드**를 누르고 `dist/<스킬이름>.zip`을 올립니다.
3. 같은 **기능(Capabilities)** 화면에서 **코드 실행(Code execution)**을 켭니다. 숏폼 제작 스킬은 ffmpeg·Node(Remotion) 같은 프로그램을 실제로 돌려 영상을 렌더하므로, 코드 실행이 꺼져 있으면 대본·구성까지는 되어도 영상 파일이 나오지 않습니다.
4. 대화에서 "위클리토픽 16편 넘어짐 주제로 숏폼 만들어 줘"처럼 말하면 Claude가 해당 스킬을 씁니다.

### Claude Code
```bash
# 방법 1: 플러그인으로 한 번에
/plugin marketplace add park8803/safety-video-skills
/plugin install safety-video@safety-video-skills

# 방법 2: 원하는 스킬만 복사
git clone https://github.com/park8803/safety-video-skills.git
cp -r safety-video-skills/skills/meme-parody-edu ~/.claude/skills/
```

## 쓰기 전에 채울 것
스킬 안의 `{팀명}`, `{소속표기}`, `{공유_폴더}`, `{로고_파일}`, `{비상연락처}` 같은 자리표시자는 쓰는 분의 값으로 바꾸거나, 처음 쓸 때 Claude가 물어보면 답하면 됩니다. 회사 로고·사내 지침 원문·현장 사진·목소리·음악 파일, API 키는 저장소에 넣지 않았습니다.

## 필요한 도구 (영상 렌더까지 하려면)
- Claude Code(코드 실행 가능 환경) 또는 claude.ai의 **코드 실행(Code execution)을 켠** 상태
- ffmpeg, Python 3, Node.js(Remotion·Playwright)
- (선택) ElevenLabs(목소리), 이미지·영상 생성 도구(장면)
