# 이어서 할 일 (2026-12-09, 클라우드 세션에서 로컬로 옮길 때)

## 지금 상태
- **사이트 내용:** v4 작업과 업무앱 단독 가격 변경까지 끝났습니다. 아래 "최근 바뀐 것"을 보세요.
- **이 폴더:** 그대로 git 저장소입니다(`main`, 커밋 1개). 아직 GitHub에는 올라가지 않았습니다.
  1. github.com/new 에서 이름 `Robolab`, **Private**으로 빈 저장소를 만듭니다.
  2. 이 폴더에서 아래를 실행합니다.
     ```
     git remote add origin https://github.com/gaelstory/Robolab.git
     git push -u origin main
     ```
- **Cloudflare:** 사장님이 진행하던 단계입니다.
  1. `robolab.co.kr`을 Cloudflare에 추가하고, 도메인을 산 곳에서 네임서버를 Cloudflare가 준 2개로 바꿉니다.
  2. Workers & Pages → Pages → 파일 끌어다 놓기로 `robolab` 프로젝트를 만들고 `robolab-site.zip`을 올립니다.
  3. 프로젝트의 Custom domains에 `robolab.co.kr`, `www.robolab.co.kr`을 추가합니다.
- **자동 배포로 바꾸려면:** 저장소를 GitHub에 올린 뒤 Pages 프로젝트를 Git 연결 방식으로 **새로** 만듭니다.
  - 파일 업로드로 만든 프로젝트는 나중에 Git 연결로 바꿀 수 없습니다. 새 프로젝트로 도메인을 옮기고 옛 프로젝트는 지웁니다.
  - 설정값: Production branch `main`, Framework preset None, Build command `node tools/build-site.mjs dist`, Build output directory `dist`
  - 이렇게 하면 `main`에 올릴 때마다 1~2분 안에 자동으로 배포됩니다.

## 공개 전에 채울 것 (사장님 정보 대기)
1. **`assets/js/config.js`의 ★ 값:** 이메일, 전화, 카카오톡 채널 주소, 대표자명, 사업자등록번호, 주소. 지금은 `010-0000-0000`, `hello@example.com` 같은 자리표시자입니다.
   - 스크립트를 끈 방문자용 기본 글자도 바꾸려면 `partials/`를 고친 뒤 `node tools/sync-shell.mjs`를 실행합니다.
2. **`FORM_ENDPOINT`(신청서 접수):** Formspree나 구글 시트 가운데 하나로 연결합니다. 비어 있으면 신청서가 자동으로 접수되지 않습니다.
3. **브랜드 이름:** 사이트는 "손덜", 도메인은 robolab입니다. 이름을 Robolab으로 바꿀지 사장님 결정을 기다리는 중입니다.
   - 바꾸면 `config.js`의 `name`, HTML 기본 글자, 공유 미리보기 이미지(`assets/og/`)를 함께 고칩니다.
4. **실제 기기 확인:** 아이폰 사파리와 안드로이드 크롬에서 확인합니다. 지금까지 점검은 헤드리스 크롬으로만 했습니다.

## 알려진 작은 문제 (급하지 않음)
- **숲멍 스테이**
  - 1366, 1920 폭에서 사진 넘김 버튼이 오두막 데크를 살짝 가립니다.
  - 휴대폰에서 두 번째 사진이 조금 뿌옇게 보입니다.
- **서른여섯 사진관**
  - PC에서 왼쪽 벽이 조금 갈색입니다.
  - 375×548에서 커플의 신발 끝이 살짝 잘립니다.
  - 1번 사진 위 워드마크는 대비가 큰 글 기준(3.0)을 겨우 넘깁니다(3.00~3.05).

## 최근 바뀐 것 (v4)
- 종합솔루션 첫 화면의 메모가 떨리던 움직임을 없앴습니다. 이제 기울어진 채로 멈춰 있습니다.
- 자동화 시스템의 "시작 범위를 넘으면" 추가 단가표를 지웠습니다. 추가 금액은 견적서로 안내합니다.
- 숲멍 스테이와 서른여섯 사진관을 사진 중심으로 다시 만들었습니다. 사진은 ChatGPT 구독으로 생성했습니다.
  - 숲멍은 "공포영화 같다"는 의견을 받아 파스텔톤으로 다시 했습니다.
  - 사진관은 빈티지 필름 느낌입니다.
- 업무앱 단독 가격을 300,000원부터 + 운영 월 30,000원으로 바꿨습니다(전에는 500,000원부터).
- robolab.co.kr 공개를 준비했습니다: 공유 미리보기 주소와 이미지, 404 페이지, robots.txt, sitemap.xml, `tools/build-site.mjs`.
- Fable 재검수를 통과했습니다(`gaelstory/Dongsup`의 `studio/reviews/v4-recheck.md`).

## 받은 파일
| 파일 | 내용 | 둘 곳 |
|---|---|---|
| `robolab-project.zip` | 이 저장소 전체(git 기록 포함) | 원하는 곳에 풀기 (예: `문서\Robolab`) |
| `photo-originals.zip` | 숲멍 스테이와 서른여섯 사진관의 사진 원본 PNG | 이 저장소의 `tools/imagegen/`에 풀기 (`photo-src/`가 생김) |
| `robolab-site.zip` | Cloudflare에 바로 올릴 완성본 | Pages에 끌어다 놓기 |

## 로컬에서 시작하기
1. `robolab-project.zip`을 풉니다.
2. 그 폴더에서 Claude Code를 엽니다. `CLAUDE.md`를 자동으로 읽습니다.
3. 미리보기: `python -m http.server 8000`을 실행하고 http://localhost:8000 을 엽니다.
4. 점검 도구를 쓰려면 Node.js 22를 설치하고 `npm install playwright`, `npx playwright install chromium`을 실행합니다.
