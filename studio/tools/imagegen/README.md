# 시안 사진 만들기 (ChatGPT 구독, API 키 없이)

숲멍 스테이(`work/supmeong-stay/img/`)와 서른여섯 사진관(`work/film36/img/`)의 사진은 Codex CLI의 이미지 생성 기능으로 만들었습니다.
API 키가 아니라 ChatGPT 구독 로그인을 씁니다.

## 준비
1. Node.js 설치 뒤 `npm install -g @openai/codex`
2. ChatGPT 웹 → 설정 → 보안에서 **Codex 기기 코드 로그인**을 켭니다.
3. `codex login --device-auth` → 나오는 주소에 코드를 넣어 로그인합니다.
4. Python과 Pillow (`pip install pillow`). 윈도우는 Git Bash나 WSL에서 `.sh`를 실행합니다.

## 쓰는 법
- 프롬프트: `prompts/<시안>__<이름>.txt` (예: `film36__hero-01.txt`). 원본 사진은 `photo-src/<시안>/<이름>.png`.
- 없는 사진만 한꺼번에 만들기: `./run-all.sh` 또는 `./run-all.sh 'film36__*'`
- 하나만 다시 만들기: 그 `photo-src/.../<이름>.png`를 지우고 `./run-all.sh 'film36__hero-01'`
- 원본을 사이트용 WebP로 바꾸기:
  - `python3 process.py photo-src/film36 ../../work/film36/img 90`
  - `python3 process.py photo-src/supmeong-stay ../../work/supmeong-stay/img 86`
  - 필름 사진은 품질 90 미만이면 필름 입자가 뭉개집니다.
- 한눈에 보기: `python3 sheet.py film36 sheet.jpg`

## 규칙
- 사진 안에 글자, 로고, 얼굴이 또렷한 사람, 실제 랜드마크(남산타워 등)가 나오면 다시 만듭니다.
- 사진을 쓴 시안의 푸터에는 "사진은 AI로 만든 이미지입니다."를 둡니다.
- 원본 PNG(`photo-src/`)와 `out/`, `logs/`, `work/`는 크기가 커서 저장소에 올리지 않습니다(`.gitignore`). 원본은 따로 받은 `photo-originals.zip`을 이 폴더에 풀면 됩니다.
