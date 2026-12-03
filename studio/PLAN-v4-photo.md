# PLAN-v4-photo: 숲멍 스테이, 서른여섯 사진관을 사진 중심 시안으로 다시 만들기

대상: `work/supmeong-stay/`, `work/film36/` 두 폴더만. 다른 시안, 셸, `homepage/`, `tools/`는 건드리지 않는다(썸네일 재촬영과 9장의 후속 조치는 오케스트레이터 몫).
규칙은 `BUILD-CONTRACT.md` 그대로이고, 이 문서가 다르게 정한 곳(0.2)만 이 문서가 이긴다.

사장님 요청(원문)
- "숲멍스테이 홈페이지 chatgpt cli이용해서 아래 홈페이지처럼 만들어줘. 전부다 똑같이할필요는없고 샘플개념으로."
- "서른여섯사진관도 동일하게. 빈티지한 필름느낌의 메인사진."

참고 사이트 캡처: `/tmp/claude-0/-home-user-Dongsup/91ec7568-002e-5f27-a892-53c86a0d89d0/scratchpad/ref-havesol/` (`desk-first.png`, `desk-04.png`, `full-0.png`, `phone-first.png`, `phone-01.png`, `phone-03.png`). 빌더는 시작 전에 한 번 본다.

---

## 0. 원칙

### 0.1 참고 사이트에서 가져오는 것과 가져오지 않는 것
가져온다(레이아웃 언어와 분위기만): 화면을 꽉 채운 사진이 천천히 바뀌는 첫 화면, 가운데 두 줄짜리 가는 세리프 워드마크, 사진 위 한 줄 메뉴와 테두리만 있는 예약 알약 버튼, 아래쪽 장수 표시와 가는 세로선, 따뜻한 회베이지 바탕, 세로 사진 + 옅은 패널(손글씨 영문 제목, 밑줄, 작은 회색 글, 정사각 썸네일 3장), 세로로 눕힌 작은 라벨, 잎 그림자가 깔린 2단 프롤로그 띠와 실선, 가운데 손글씨 제목 아래 가로로 넘기는 카드와 가는 진행선, 테두리 버튼, 조용한 푸터.

가져오지 않는다: 문구, 이름, 로고, 사진, 수치(간격, 크기)의 픽셀 단위 복제. 저장소가 공개이므로 참고 사이트의 주소나 이름을 코드, 주석, 커밋에 쓰지 않는다. 참고 캡처를 저장소에 넣지 않는다.

참고 사이트에서 고쳐서 가는 점(캡처에서 보이는 약점): 휴대폰에서 고정 헤더가 본문 글자와 겹침(`phone-03.png`), 휴대폰 카드가 130px 폭으로 너무 작음, 소개 블록 위아래의 빈 화면이 김, 장수 표시 외에 멈춤 수단이 없음. 우리는 헤더가 스크롤 뒤 불투명 바탕을 갖고, 카드는 화면 폭의 78%, 섹션 간격은 휴대폰 72px로 제한, 슬라이드에 멈춤 버튼을 둔다.

### 0.2 BUILD-CONTRACT와 다른 점 (이 두 시안에 한함)
1. **래스터 사진 허용.** "모든 이미지는 코드로 그린다"는 규칙 대신 `work/<slug>/img/`의 로컬 WebP 사진을 쓴다. 외부 이미지 요청은 여전히 0건.
2. **GSAP, Lenis, Three.js를 쓰지 않는다.** 움직임은 CSS 전환 + 작은 바닐라 JS(IntersectionObserver, `matchMedia('(prefers-reduced-motion: reduce)')`). `gsap.matchMedia()` 규칙은 같은 뜻의 CSS `@media`와 JS 분기로 대신한다. 벤더 스크립트를 로드하지 않는다.
3. 페이지 코드 용량 목표: 시안당 HTML+CSS+JS 합계 90KB 이하(지금 199KB, 163KB).
4. 파일은 지금처럼 `index.html`, `style.css`, `main.js` 세 개 + `img/`.

### 0.3 지금 시안에서 그대로 지키는 것
- `<title>`: `숲멍 스테이 | 컨셉 시안 · 손덜`, `서른여섯 사진관 | 컨셉 시안 · 손덜`. `<meta name="robots" content="noindex">`, `lang="ko"`, viewport(`viewport-fit=cover`), description(아래 각 장), 파비콘 data URI(지금 것 그대로 복사), `theme-color`(숲멍 `#E7E3DC`, 사진관 `#0E0B09`로 변경).
- `<head>`의 인라인 스크립트: `document.documentElement.classList.add('js'); if (/[?&]shot=1/.test(location.search)) document.documentElement.classList.add('is-shot');`
- `</body>` 앞 `<script src="../../assets/shared/concept-badge.js" defer></script>`. 배지는 왼쪽 아래 16px에 놓이고(휴대폰 높이 44px, 2.5초 뒤 44px 정사각으로 접힘) 손덜 포트폴리오(`../../homepage/index.html#work`)로 돌아가는 유일한 링크다. 시안 안에 스튜디오로 가는 링크를 따로 만들지 않는다. **왼쪽 아래 160×60px 영역에는 고정 UI와 첫 화면 조작부를 두지 않는다.**
- 건너뛰기 링크(`본문 바로가기`), 푸터 고지 문장 "이 사이트는 손덜이 만든 가상의 브랜드 컨셉 시안입니다. 실제 업체, 가격, 후기가 아닙니다." 뒤에 한 문장 추가: "사진은 AI로 만든 이미지입니다."
- 브랜드 사실(주소, 전화 `033-000-0000` / `02-000-0000`, 메일 `stay@supmeong.example`, 요금, 시간, 이름)은 아래 각 장에 적힌 그대로.
- 숲멍 스테이는 홈페이지 가격표에서 **기능형 견본**으로 걸려 있다(`homepage/index.html` 575행). 그래서 **날짜 달력과 요금 계산은 유지**한다(1.9).

### 0.4 버리는 것
- 숲멍: SVG 하루 장면(`.scene` 전체, 시계, 스크롤 연동 팔레트), 단면 그림과 핫스팟, 휴대폰 하단 고정 예약 바(`.book-bar`: 배지와 자리가 겹치고 헤더 알약이 대신함).
- 사진관: SVG 필터로 그린 사진 12장("지난 롤"), 현상 연출, 36칸 밀착 인화지 셀렉 놀이와 루페, 확대 대화상자. "찍힌 분들께 허락을 받은 열두 장" 문장은 삭제(사진이 생성 이미지이므로 사실이 아닌 말이 된다). 예약 폼의 "고른 컷 번호 함께 보내기"도 삭제.
- 후기, 수상, 언론, 누적 수치는 지금도 없고 새로 만들지 않는다.

---

## 1. 숲멍 스테이 (`work/supmeong-stay/`)

description: `강원 홍천 숲 한가운데, 하루 한 팀만 머무는 독채 스테이. 숲동과 별동 두 채를 한 팀이 씁니다.`

### 1.1 토큰
```css
:root{
  color-scheme: light;
  --greige:#E7E3DC;   /* 페이지 바탕 */
  --panel:#DCD7CE;    /* 소개 패널, 프롤로그 띠 */
  --paper:#F5F2ED;    /* 카드, 폼 바탕 */
  --ink:#262A27;      /* 본문 */
  --ink-2:#585C55;    /* 보조 글 (greige 위 5:1 이상, 빌더가 실측) */
  --fir:#1B3A32;      /* 기존 브랜드 녹색: 버튼 글자/테두리, 푸터 바탕 */
  --fir-ink:#DDE5E0;  /* fir 위 글자 */
  --sage:#66755A;     /* 손글씨 제목, 세로 라벨 (큰 글자 전용) */
  --lamp:#F3C46B;     /* 기존 등불색: 포커스 링(어두운 바탕), 달력 선택일 점 */
  --line:rgba(38,42,39,.18);
  --line-strong:rgba(38,42,39,.55);
  --on-photo:#FBFAF7;
  --gx:max(16px, env(safe-area-inset-left,0px)); --gx-r:max(16px, env(safe-area-inset-right,0px));
  --wrap:1240px;
  --ease:cubic-bezier(.22,1,.36,1);
  --en:'Cormorant Garamond','Nanum Myeongjo',serif;
  --ko-serif:'Nanum Myeongjo','Apple SD Gothic Neo',serif;
  --ko:'Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',system-ui,sans-serif;
  --script:'Mrs Saint Delafield','Cormorant Garamond',cursive;
}
@media (min-width:768px){ :root{ --gx:clamp(24px,4vw,64px); --gx-r:clamp(24px,4vw,64px); } }
```
폰트 링크(한 줄): `Cormorant+Garamond:ital,wght@0,300;0,400;1,400` + `Nanum+Myeongjo:wght@400;700` + `Noto+Sans+KR:wght@300;400;500` + `Mrs+Saint+Delafield`, `&display=swap`, preconnect 2개.

글자 크기(px, 휴대폰 → 1440):
| 용도 | 폰트 | 휴대폰 | 데스크톱 |
|---|---|---|---|
| 첫 화면 워드마크 | `--en` 300, 대문자, 자간 .22em, 행간 1.12 | `clamp(34px, 11.5vw, 52px)` | `clamp(56px, 6.2vw, 96px)` |
| 손글씨 제목 | `--script` 400, 자간 0 | 44px | 68px (가운데 제목은 84px) |
| h2 한글 | `--ko-serif` 400, 자간 -.01em, 행간 1.4 | 24px | 34px |
| 카드 이름 | `--ko-serif` 400 | 21px | 26px |
| 본문 | `--ko` 300(데스크톱)/400(휴대폰), 행간 1.9 | 15px | 15px |
| 작은 글, 캡션, 메뉴 | `--ko` 400 | 13px (이보다 작게 금지) | 14px |
| 영문 라벨 | `--en` 400, 대문자, 자간 .2em | 13px | 13px |
| 장수 표시 | `--en` 이탤릭 400 | 16px | 17px |

`body{ word-break:keep-all; overflow-wrap:anywhere; overflow-x:clip; background:var(--greige); color:var(--ink) }`.
가로 세로가 짧은 화면: `@media (max-height:430px) and (orientation:landscape)`에서 워드마크 34px, 헤더 52px.

### 1.2 헤더
- 구조: `header.top` (fixed, z 50) > 로고 `a.top__logo`(영문 "SUPMEONG" `--en` 400 18px 자간 .2em; 접근성 이름 "숲멍 스테이 처음으로") / `nav.top__nav` / `a.pill`("예약하기" → `#reserve`) / `button.menu-btn`.
- 데스크톱(≥1000px): 높이 80px, 로고 왼쪽, 메뉴 가운데 한 줄(간격 56px, 14px), 알약 오른쪽(높이 34px, 테두리 1px, radius 999px, 패딩 0 20px; 클릭 영역은 `::after`로 44px).
- 휴대폰(<1000px): 높이 60px. 왼쪽 로고, 오른쪽에 알약(글자 "예약", 보이는 높이 34px, 클릭 44px) + 메뉴 버튼(44×44, 가는 두 줄 아이콘, `aria-label="메뉴 열기"`, `aria-expanded`, `aria-controls`). 320px에서 로고 15px로 줄여 한 줄 유지.
- 상태 2가지: `.top`(사진 위: 투명, 글자 `--on-photo`, 위에서 아래로 `rgba(0,0,0,.28)→0` 그라데이션 120px) / `.top.is-solid`(첫 화면 높이 - 헤더 높이를 지나면: 바탕 `rgba(231,227,220,.94)` + `backdrop-filter:blur(10px)`, 글자 `--ink`, 아래 실선 `--line`). 전환 `background-color, color .3s`. 판정은 첫 화면 끝에 둔 sentinel + IntersectionObserver(스크롤 핸들러 금지).
- 메뉴 항목: `소개 #about` · `머무는 곳 #rooms` · `하루 #day` · `이용 안내 #guide` · `오시는 길 #way`.
- 휴대폰 메뉴 패널: 전체 화면 `--greige`, 항목 `--ko-serif` 22px, 줄 높이 56px, 아래에 "문의 033-000-0000"(`tel:` 링크 + 글자 그대로). 열림/닫힘 opacity .25s. 열린 동안 페이지 고정(`body{position:fixed; top:-scrollY}` 방식, 닫을 때 복원), Escape와 항목 탭으로 닫힘, 닫히면 버튼으로 포커스 복귀, 패널 밖은 `inert`. 1000px 이상으로 넓어지면 자동으로 닫힘.

### 1.3 첫 화면 (hero)
- `section.hero`: `min-height:100svh`(데스크톱 최소 620px), `overflow:clip`, 바탕 `#2A302B`(사진 로딩 전).
- 슬라이드 3장 `div.hero__slide`(absolute, inset 0) 안에 `<picture><img>` `object-fit:cover`. 1번만 HTML에 `src/srcset`, `loading="eager" fetchpriority="high" decoding="async"`; 2, 3번은 `data-srcset`으로 두고 1번 `load` 뒤 1.2초(또는 `requestIdleCallback`)에 채운다. JS가 없으면 1번만 보인다.
- `object-position`: 1번 `50% 55%`, 2번 `50% 50%`, 3번 `50% 40%`(빌더가 실제 사진을 보고 390×664에서 주제가 가운데 오게 조정).
- 1번은 세로 전용 사진을 따로 쓴다: `<source media="(max-width:767px) and (orientation:portrait)" srcset="img/hero-01-tall-640.webp 640w, img/hero-01-tall-1024.webp 1024w" sizes="100vw">`. 2, 3번은 가로 사진을 세로 화면에서 잘라 쓰므로 `sizes="(max-width:767px) and (orientation:portrait) 260vw, 100vw"`로 큰 파일(1536w)이 선택되게 한다.
- 스크림(`.hero__scrim`, 사진 위 한 겹): `linear-gradient(180deg, rgba(10,16,13,.36) 0%, rgba(10,16,13,0) 26%, rgba(10,16,13,0) 58%, rgba(10,16,13,.44) 100%), radial-gradient(60% 42% at 50% 46%, rgba(10,16,13,.26), rgba(10,16,13,0))`.
- 가운데 블록(세로 중앙에서 4% 위):
  - `<h1 class="hero__mark"><span lang="en">Supmeong<br>Stay</span><span class="visually-hidden">숲멍 스테이</span></h1>` (가운데 정렬, `text-indent:.22em`으로 자간 쏠림 보정, `text-shadow:0 1px 24px rgba(0,0,0,.25)`).
  - 아래 18px: `<p class="hero__ko">아무것도 하지 않는 하루</p>` `--ko-serif` 휴대폰 16px/데스크톱 19px, 자간 .12em.
  - 아래 10px: `<p class="hero__sub">홍천 숲 한가운데, 하루 한 팀만 머무는 독채 스테이</p>` `--ko` 13px/14px.
- 아래쪽 조작부 `div.hero__ctrl`:
  - 데스크톱: 가운데 아래 28px. 위에서부터 이탤릭 `scroll`(13px) → 세로선(1px × 44px, `--on-photo` 60%) 좌우로 `01`과 `03`(이탤릭 17px, 선과 간격 14px). 숫자 양옆에 이전/다음 버튼(44×44, 가는 꺾쇠 SVG, `aria-label="이전 사진"`, `"다음 사진"`), 맨 오른쪽에 멈춤 버튼(44×44, `aria-pressed`, 이름 `"사진 자동 넘김 멈추기"` ↔ `"사진 자동 넘김 켜기"`).
  - 휴대폰: **오른쪽 아래**(right `--gx-r`, bottom `calc(16px + env(safe-area-inset-bottom))`), 한 줄: `01 | 03` + 멈춤 버튼. `scroll` 글자와 이전/다음 버튼은 숨김(스와이프로 넘김). 왼쪽 아래는 배지 자리라 비운다. 가운데 아래에는 장식 세로선(1px × 36px)만.
  - 현재 장수는 `aria-live="off"`; 슬라이드 묶음은 `role="group" aria-roledescription="슬라이드" aria-label="숲멍 스테이 사진 3장"`, 각 사진 `alt`는 3.1 표의 한글 설명.
- 동작(2.1 공통 규격): 6초마다 다음 장, 1.6초 교차 페이드, 켄 번즈 1.00 → 1.06.

휴대폰 첫 화면 목표 구도(390×664): 위 60px 헤더(로고, 예약 알약, 메뉴), 워드마크 두 줄이 화면 높이 38~52% 구간, 그 아래 한글 두 줄, 오른쪽 아래 장수 표시. 사진은 세로 전용 컷(오두막이 아래 1/3, 위 2/3는 안개 낀 전나무와 하늘이라 글자가 얹힘). 375×548에서도 워드마크와 한글 두 줄이 헤더, 조작부와 겹치지 않을 것(겹치면 `--hero-shift`로 블록을 위로).

### 1.4 소개 (`#about`)
- 위 여백 데스크톱 140px / 휴대폰 72px. 맨 위 가운데 영문 라벨 `SUPMEONG STAY`(13px, `--ink-2`).
- 데스크톱(≥900px): `--wrap` 안 2단 그리드 `5fr 7fr`, 간격 0. 왼쪽 세로 사진 `intro-tall`(2:3, 폭 약 480px, 높이 720px). 오른쪽 `--panel` 패널(사진보다 위아래 40px 작게, 세로 가운데 정렬, 패딩 72px 64px):
  - 손글씨 제목 `a day in the woods` (`--script`, `--sage`, 68px) + 아래 1px 실선(폭 240px, `--line-strong`).
  - h2(시각적으로 작게, `--ko-serif` 22px): `거실 벽에 시계 하나가 전부입니다`
  - 본문(15px, `--ink-2`, 최대 폭 420px):
    `전나무 숲 쪽으로 지붕이 땅까지 내려온 집 두 채를 하루 한 팀이 씁니다. 숲동에서 먹고 씻고 쉬다가, 밤에는 스무 걸음 떨어진 별동으로 건너가 잠듭니다.`
    `머무는 동안에는 해가 어디쯤 있는지로 시간을 어림하게 됩니다.`
  - 정사각 썸네일 3장(각 148px, 간격 12px) + 캡션(13px): `아침 바구니` / `장작 한 묶음` / `보리차 주전자`.
- 세로 라벨(≥1200px만, `writing-mode:vertical-rl`, 13px `--sage`, 화면 좌우 28px, 섹션 세로 가운데): 왼쪽 `HONGCHEON, GANGWON`, 오른쪽 `ONE TEAM A DAY`. `aria-hidden="true"`.
- 휴대폰: 한 단. 사진(4:5로 잘라 보이게 `aspect-ratio:4/5; object-fit:cover`, 좌우 여백 16px) → 패널(사진 아래 붙음, 패딩 32px 20px 36px): 손글씨 제목 44px, 실선 160px, h2 20px, 본문 15px, 썸네일 3장 한 줄(`grid-template-columns:repeat(3,1fr)`, 간격 8px, 320px에서 약 80px), 캡션 13px 한 줄(넘치면 두 줄 허용).

### 1.5 프롤로그 / 하루 (`#day`)
- 전폭 띠, 바탕 `--panel`, 위아래 패딩 데스크톱 120px / 휴대폰 64px, `overflow:clip`.
- 잎 그림자: 인라인 SVG 한 장(전나무 가지 3~4개를 `path`로 직접 그림, `fill:#3B4A40`), 띠의 오른쪽 위에 `position:absolute; width:min(70vw,900px); opacity:.10; filter:blur(14px); transform:rotate(-8deg)`, `aria-hidden`. 움직이지 않는다(정지).
- 데스크톱 2단: 왼쪽(3칸) 영문 3줄 `HONGCHEON,` / `SUPMEONG STAY` / `PROLOGUE` (`--en` 15px 자간 .16em 행간 1.9). 오른쪽(6칸):
  - h2 `여기서의 하루는 이렇게 흐릅니다`
  - 시간 목록(`<ol>` 4행, 행마다 위 실선 `--line`, 패딩 20px 0; 왼쪽 시간 `--en` 이탤릭 22px 폭 84px, 오른쪽 제목 `--ko-serif` 18px + 설명 14px `--ink-2`):
    1. `06:00` **안개가 걷히는 걸 봅니다** 데크에 앉아 보리차를 한 잔 마시는 동안, 건너편 전나무 숲이 한 겹씩 드러납니다.
    2. `12:00` **계곡에 발을 담급니다** 숙소 뒤 오솔길로 칠 분을 걸으면 무릎 높이의 계곡이 나옵니다.
    3. `18:30` **장작에 불을 붙입니다** 해가 서쪽 능선에 걸리면 화로에 장작을 올릴 시간입니다.
    4. `22:00` **별을 셉니다** 마당 조명은 밤 열 시에 저절로 꺼집니다. 가장 가까운 가로등이 4킬로미터 밖입니다.
- 띠 맨 아래 `--wrap` 폭 실선 1px.
- 휴대폰: 영문 3줄(13px) → h2 → 목록(시간 폭 64px, 19px). 한 단.

### 1.6 머무는 곳 (`#rooms`)
- 바탕 `--greige`, 위 패딩 120px/72px. 가운데 정렬: 손글씨 제목 `two houses, one team`(84px/46px, `--sage`) → h2 `숲동과 별동` → 본문 한 문단(14px, 최대 520px): `두 채를 한 팀이 씁니다. 먹고 쉬는 집과 잠만 자는 집을 나눠 두었습니다.`
- 카드 레일 `div.rail`(`role="region" aria-label="머무는 곳 사진" tabindex="0"`): `display:flex; gap:48px(휴대폰 16px); overflow-x:auto; scroll-snap-type:x mandatory; scroll-padding-left:var(--gx); padding:8px var(--gx) 24px; scrollbar-width:none; overscroll-behavior-x:contain`. `touch-action`은 건드리지 않는다(브라우저 기본: 세로 스크롤은 페이지, 가로 스크롤은 레일).
- 카드 3장 `article.room`(`scroll-snap-align:start`, 바탕 `--paper`, `box-shadow:0 12px 30px -18px rgba(38,42,39,.35)`):
  - 데스크톱: 폭 520px, 패딩 40px 56px 44px 40px. 사진 3:2(440×293), 아래 28px 이름, 12px 영문 한 줄(`--en` 이탤릭 15px `--ink-2`), 16px 설명 2줄(14px), 스펙 한 줄(13px `--ink-2`). 카드 오른쪽 여백 안에 세로 라벨(`--en` 13px `--sage`, vertical-rl). 2번째 카드만 `margin-top:56px`(엇갈림).
  - 휴대폰: 폭 `min(78vw, 320px)`, 패딩 14px 14px 24px, 사진 4:3, 세로 라벨 숨김(이름 위에 영문 라벨로 내려씀), 엇갈림 없음.
  - 내용:
    | # | 사진 | 세로 라벨 | 이름 | 영문 한 줄 | 설명 | 스펙 |
    |---|---|---|---|---|---|---|
    | 1 | `room-forest-living` | Forest House | 숲동 거실 | a stove, a window, a long afternoon | 주물 난로 하나로 거실과 다락이 함께 데워집니다. 자기 전에 장작 두 개면 아침까지 따뜻합니다. | 숲동 49㎡ · 거실, 부엌, 욕실, 다락 |
    | 2 | `room-forest-bath` | Forest House | 편백 욕조 | hinoki bath under the low roof | 낮은 지붕 아래 둔 편백 욕조입니다. 물을 받는 동안 창밖 전나무를 보게 됩니다. | 숲동 1층 · 바닥 난방 |
    | 3 | `room-star-bed` | Star House | 별동 침실 | sleep under the skylight | 지붕 한쪽을 통째로 유리로 냈습니다. 불을 끄고 누우면 천장이 곧 밤하늘입니다. | 별동 23㎡ · 퀸 침대 하나 |
- 레일 아래: 진행선(`--wrap` 폭, 높이 1px `--line`, 그 위 2px `--ink` 막대가 `transform:scaleX()`로 `scrollLeft / (scrollWidth - clientWidth)`를 따라감, 최소 .2) + 오른쪽에 이전/다음 버튼(44×44, 테두리 원). 데스크톱에서 마우스로 끌어 넘기기(`pointerType==='mouse'`일 때만 직접 `scrollLeft` 조작, 5px 넘게 끌었으면 클릭 무시). 터치는 네이티브 스크롤만.
- 레일 아래 가운데 테두리 버튼 `머물 날짜 고르기` → `#reserve` (높이 48px, 패딩 0 36px, 1px `--fir`, 글자 `--fir`, radius 999px; hover 시 바탕 `--fir` 글자 `--fir-ink`).

### 1.7 이용 안내 (`#guide`)
- `--wrap`, 위 패딩 120px/72px. 데스크톱 2단(간격 80px), 휴대폰 한 단.
- 왼쪽: 영문 라벨 `INCLUDED` → h2 `그냥 오시면 됩니다` → `필요한 건 저희가 먼저 챙겨 둡니다. 가방에는 갈아입을 옷과 읽다 만 책 한 권이면 충분합니다.` → 목록 3행(실선 구분):
  - **아침 바구니** 아침 8시에 현관 앞에 놓아 둡니다. 홍천 잡곡으로 구운 빵, 마을 농가의 달걀, 제철 과일과 볶은 보리 한 봉지.
  - **장작 한 묶음** 마른 참나무 장작과 불쏘시개입니다. 화로 한 번, 난로 한 번 피우기에 넉넉합니다.
  - **숲 산책 지도** 주인이 직접 그린 지도입니다. 계곡까지 7분, 전망 바위까지 25분.
- 오른쪽: 영문 라벨 `GOOD TO KNOW` → h3 `미리 알아 두시면 좋은 것` → `<dl>` 4행:
  - 입실과 퇴실 / 오후 3시에 들어오시고 오전 11시에 나가십니다.
  - 와이파이 / 일부러 두지 않았습니다. 휴대폰은 숲동 거실에서만 잘 터집니다.
  - 반려동물 / 숲에 사는 고라니와 너구리 때문에 함께 오기 어렵습니다.
  - 가까운 가게 / 차로 12분 거리에 마을 슈퍼가 있고 밤 9시에 닫습니다.

### 1.8 오시는 길 (`#way`) — 예약 뒤가 아니라 이용 안내 바로 뒤, 얇은 띠
- 바탕 `--panel`, 패딩 80px/56px. h2 `마지막 십 분은 흙길입니다`, 본문 `서울에서 차로 1시간 40분. 마을 끝 다리를 건너면 포장길이 끝나고, 숲길로 십 분을 더 들어옵니다.`
- 3단계(데스크톱 가로 3칸, 휴대폰 세로): `01 홍천 나들목에서 25분` / `02 가상리 마을회관 지나 다리 건너기` / `03 나무 표지판에서 흙길로 10분`.
- 아래 한 줄: `주소 강원 홍천군 가상면 숲멍길 12` · `전화 033-000-0000` · `버스로 오시면 하루 전에 알려 주세요. 홍천 터미널로 마중 갑니다.` 지도 그림은 넣지 않는다.

### 1.9 예약 (`#reserve`) — 기능 유지
- 바탕 `--fir`, 글자 `--fir-ink`, 패딩 120px/72px. 가운데 손글씨 `stay a night`(`#C9D6C4`) → h2 `머물 날짜`.
- 안내문: `달력에서 들어오는 날과 나가는 날을 차례로 누르세요. 두 채 모두 쓰는 요금이 2명 기준 1박 280,000원입니다.` 요금 숫자 바로 뒤에 **`예시` 태그**. 달력 범례 줄: `흐린 날짜는 예약이 찬 날입니다` + **`예시` 태그**(예약 현황이 지어낸 값이므로 필수).
  - 예시 태그: `<span class="tag-ex">예시</span>` 13px, 높이 22px, 패딩 0 8px, 테두리 1px 현재 글자색 60%, radius 4px, 줄바꿈 없이 숫자 옆.
- 달력과 요금 계산은 지금 `main.js`의 `initBooking()`(442행부터)과 `index.html` 438~470행의 마크업을 **옮겨 와서 새 토큰으로 다시 칠한다**: 요금 `BASE 280000`, 추가 `EXTRA 30000`(3명부터 1인 1박), 최대 4명, 최대 14박, 예약 찬 날 판정 `hash(d) < 13`, 접근성 문구("지난 날짜", "예약 마감"), `role="status"` 결과 문구를 그대로 유지. 장면(`.scene`)이나 하단 바(`updateBar`)에 대한 의존은 끊는다.
  - 데스크톱: 왼쪽 달력 2개월, 오른쪽 요약(인원 스테퍼, 들어오는 날, 나가는 날, 합계, 버튼 `이 날짜로 예약하기`).
  - 휴대폰: 달력 1개월씩(이전/다음 달 버튼 44px), 날짜 칸 최소 44×44(320px에서는 `(320-32)/7 = 41px` 폭이 되므로 칸 높이를 46px로 해 누를 면적을 확보하고 칸 사이 간격 0), 요약은 달력 아래.
  - 합계 옆에도 `예시` 태그. 제출 시 `preventDefault()` 후 폼 안에 `요청을 받았습니다. 시안이라 실제로 접수되지는 않습니다.` 표시.
  - JS가 없을 때 문구(기존): `달력은 스크립트가 켜져 있어야 보입니다. 전화 033-000-0000으로도 예약할 수 있습니다.`

### 1.10 푸터
- 바탕 `--fir`보다 한 단계 어두운 `#152F28`, 패딩 72px/56px, 아래 패딩은 배지 높이만큼 더(휴대폰 `calc(56px + 60px)`).
- 가운데: 닫는 문장 `오늘 밤에도 창에 불을 켜 두겠습니다.`(`--ko-serif` 20px) → 워드마크 `SUPMEONG STAY`(`--en` 300 28px 자간 .22em) → `강원 홍천군 가상면 숲멍길 12` · `전화 033-000-0000` · `메일 stay@supmeong.example` · `문의 시간 오전 10시부터 오후 6시` → 고지 2문장(0.3).

---

## 2. 공통 동작 규격 (두 시안 모두)

### 2.1 첫 화면 슬라이더
- 상태: `index`, `playing`. 6000ms마다 다음 장. 현재 장 `.is-on{opacity:1}`, 나머지 `opacity:0`; `transition:opacity 1600ms ease-in-out`. 들어오는 장을 위에 올려 페이드 인(뒤 장은 페이드가 끝날 때까지 그대로 보임: 깜빡임 방지).
- 켄 번즈: `.is-on img{ animation:kb 8000ms linear both }`, `@keyframes kb{from{transform:scale(1)}to{transform:scale(1.06)}}`. 장마다 `transform-origin`만 다르게(1번 `50% 60%`, 2번 `30% 50%`, 3번 `70% 40%`). 이미지에 `will-change:transform`, 텍스트에는 어떤 상시 애니메이션도 걸지 않는다(글자 떨림 방지). `translate` 흔들림, 소수점 위치의 반복 애니메이션 금지.
- 멈춤: 멈춤 버튼, `document.hidden`, 첫 화면이 화면 밖(IntersectionObserver), 휴대폰 메뉴 열림, 포커스가 조작부 안에 있을 때. 이전/다음을 누르면 타이머를 다시 6초로.
- 스와이프: `.hero{touch-action:pan-y}`. `pointerdown`~`pointerup`에서 `|dx| ≥ 48px` 그리고 `|dx| > 1.5 × |dy|`일 때만 넘김. 세로 스크롤은 브라우저가 그대로 처리. `preventDefault` 호출 금지.
- 키보드: 조작부 버튼으로만. 장수 글자는 `01`, `02`처럼 두 자리.
- `prefers-reduced-motion: reduce`: 자동 넘김 꺼짐(멈춤 버튼이 "켜기" 상태로 시작하되 켜도 페이드 없이 즉시 교체), 켄 번즈 없음.
- `html.is-shot`: 1번 사진만, 자동 넘김과 켄 번즈 없음(`transform:scale(1.02)` 고정), 헤더는 투명 상태, 모든 reveal이 처음부터 보임, 2, 3번 사진은 로드하지 않음. 로드 후 3.5초 시점의 1440×900 화면이 썸네일이 된다.

### 2.2 스크롤 등장
- JS가 `html.js`일 때만 `.rv{opacity:0; transform:translateY(16px)}`. IntersectionObserver(`threshold:.15, rootMargin:'0px 0px -8% 0px'`)가 `.is-in`을 붙이면 `opacity:1; transform:none; transition:opacity .8s var(--ease), transform .8s var(--ease)`. 한 번만. 같은 블록 안의 형제는 `transition-delay` 80ms씩, 최대 4개.
- 사진은 이동 없이 `opacity 0→1` + `scale(1.03→1)` 1.1s.
- 첫 화면 글자는 로드 후 `opacity 0→1` .9s, 지연 .15s(워드마크) / .35s(한글) — 1.2초 안에 끝.
- 안전장치: 2.5초 안에 스크립트가 `html.is-ready`를 못 붙이면 CSS가 `.rv`를 보이게 한다(`html.js:not(.is-ready) .rv`에 지연 애니메이션으로 opacity 1). reduced-motion과 `is-shot`에서는 `.rv` 숨김 상태 자체를 적용하지 않는다.
- hover 효과는 `@media (hover:hover) and (pointer:fine)` 안에서만: 카드 사진 `scale(1.03)` .6s, 버튼 색 반전 .2s. 누름은 즉시 `:active{transform:scale(.98)}`.

### 2.3 레일(가로 카드)
- 네이티브 가로 스크롤 + scroll-snap. 진행선은 `scroll` 이벤트를 `requestAnimationFrame`으로 묶어 갱신. 버튼은 카드 한 장 폭만큼 `scrollBy({behavior:'smooth'})`(reduced-motion이면 `auto`), 끝에서는 `disabled`.
- 레일이 화면보다 넓어 생기는 가로 넘침은 레일 자체의 `overflow-x:auto`로 가둔다. 페이지(`documentElement.scrollWidth`)는 넘치지 않아야 한다.

### 2.4 포커스, 대비
- `:focus-visible{outline:2px solid currentColor; outline-offset:3px}`(밝은 바탕), 어두운 바탕과 사진 위는 숲멍 `--lamp`, 사진관 `--tungsten`.
- 사진 위 글자는 스크림 포함 4.5:1 이상(빌더가 세 장 모두에서 워드마크 뒤 가장 밝은 지점을 찍어 확인; 모자라면 radial 스크림을 .26 → .36까지).

---

## 3. 사진: 생성과 가공

### 3.0 생성 방법
- Codex CLI의 내장 이미지 생성으로 만든다(예: `codex exec "<아래 프롬프트>. Save the result as PNG to <경로>."`; 정확한 옵션은 실행하는 쪽이 확인). 크기 파라미터가 없으므로 비율은 프롬프트에 적혀 있다. 나오는 크기는 보통 3:2 = 1536×1024, 2:3 = 1024×1536.
- 원본 PNG는 저장소 밖(`<scratchpad>/photo-src/<slug>/<name>.png`)에 둔다. 저장소에는 가공한 WebP만 넣는다.
- 한 번에 안 나오면 같은 프롬프트로 다시(최대 3회). **받자마자 확인할 것**: 글자, 간판, 로고, 워터마크가 없는가(카메라 몸통, 필름통, 책등, 창문 스티커 포함) / 사람 얼굴이 식별되지 않는가 / 손가락, 가구 다리, 창틀이 어색하지 않은가 / 글자 얹을 자리가 비어 있는가 / 세 슬라이드의 색감이 한 묶음으로 보이는가. 하나라도 걸리면 다시 생성한다.
- 모든 프롬프트 끝에 붙는 공통 문장(아래 표에서는 `[COMMON]`으로 줄여 씀):
  `Photorealistic photograph, natural imperfect detail, no illustration or CGI look. No text, no letters, no numbers, no signage, no logos, no brand marks, no watermark, no borders or frames.`

### 3.1 숲멍 스테이 사진 9장 (`work/supmeong-stay/img/`)
색 방향: 안개 낀 침엽수 녹색, 따뜻한 나무, 회베이지. 채도 낮고 부드러운 대비, 늦봄에서 초여름. 한국 강원도 산골로 보이게(전나무, 잣나무, 낮은 능선).

| # | 파일(원본 이름) | 쓰는 곳 | 비율 | 표시 크기(CSS px) | alt |
|---|---|---|---|---|---|
| 1 | `hero-01` | 첫 화면 1번(가로 화면) | 3:2 | 1440×900 cover | 안개 낀 전나무 숲 속, 창에 불이 켜진 삼각 지붕 독채 |
| 2 | `hero-01-tall` | 첫 화면 1번(세로 휴대폰) | 2:3 | 390×664 cover | 위와 같음 |
| 3 | `hero-02` | 첫 화면 2번 | 3:2 | 1440×900 / 휴대폰 cover | 화목난로가 있는 숲동 거실과 숲이 보이는 큰 창 |
| 4 | `hero-03` | 첫 화면 3번 | 3:2 | 1440×900 / 휴대폰 cover | 해 질 녘 데크의 화로와 의자 두 개 |
| 5 | `intro-tall` | 소개 세로 사진 | 2:3 | 480×720 / 휴대폰 358×448 | 아침 안개 속 데크에서 본 전나무 숲 |
| 6 | `thumbs-strip` | 소개 썸네일 3장으로 잘라 씀 | 3:2 | 각 148×148 / 휴대폰 약 100×100 | 아침 바구니 / 장작 한 묶음 / 보리차 주전자 |
| 7 | `room-forest-living` | 카드 1 | 3:2 | 440×293 / 휴대폰 276×207 | 숲동 거실의 화목난로 |
| 8 | `room-forest-bath` | 카드 2 | 3:2 | 같음 | 창가의 편백 욕조 |
| 9 | `room-star-bed` | 카드 3 | 3:2 | 같음 | 천창 아래 낮은 평상 침대 |

프롬프트:

1. `hero-01`
`Wide landscape photograph, 3:2 aspect ratio. A small dark-timber A-frame cabin whose steep roof reaches almost to the ground, standing in a clearing of a misty fir and Korean pine forest in the mountains of Gangwon, South Korea. Early morning in late spring, soft fog drifting between the tree trunks, low forested ridges fading into pale haze behind. One window glows warm amber. The cabin sits small in the lower third, centered; the upper half of the frame is calm, even, misty treetops and pale sky with no busy detail, leaving clean space for overlaid white text in the center. Shot on a 35mm lens at f/5.6, diffused overcast light, muted desaturated greens, warm wood tones, soft greige highlights, gentle contrast, fine natural grain. No people. [COMMON]`

2. `hero-01-tall`
`Vertical portrait photograph, 2:3 aspect ratio. The same scene idea as a tall frame: a small dark-timber A-frame cabin with a steep roof reaching almost to the ground, in a clearing of a misty fir and Korean pine forest in the mountains of Gangwon, South Korea, early morning in late spring. The cabin is small and sits in the bottom third, horizontally centered, one window glowing warm amber. The upper two thirds are tall fir trunks dissolving into soft fog and pale sky, calm and even in tone so white text can sit in the middle of the frame. A narrow dirt path leads from the bottom edge toward the cabin. 35mm lens, f/5.6, diffused overcast light, muted desaturated greens, warm wood, greige highlights, gentle contrast, fine natural grain. No people. [COMMON]`

3. `hero-02`
`Wide interior photograph, 3:2 aspect ratio. The living room of a small timber forest cabin in Korea: a black cast-iron wood stove on a stone slab at the left, a low linen sofa and a wool throw, a wide floor-to-ceiling window in the center looking out onto misty fir trees. Pale ash wood floor, sloping timber ceiling, a single wall clock with a blank face turned mostly out of view, a small stack of firewood. Soft morning window light, no lamps on. The center of the frame is the bright, simple window view with little detail so white text stays readable over it. 24mm lens at f/4, natural light, warm wood and muted green palette, low saturation, soft contrast. No people. [COMMON]`

4. `hero-03`
`Wide landscape photograph, 3:2 aspect ratio. A timber deck beside a forest cabin at blue-hour dusk in early summer, Gangwon mountains, South Korea. A low round steel fire bowl with a small steady fire in the lower center, two simple wooden chairs facing it, seen from behind, empty. Beyond the deck, a dark line of fir trees and a fading sky that goes from warm peach at the ridge to dusty blue above. The upper center of the frame is plain evening sky for overlaid text. 35mm lens at f/2.8, warm firelight against cool ambient light, muted colors, gentle contrast, fine grain. No people. [COMMON]`

5. `intro-tall`
`Vertical portrait photograph, 2:3 aspect ratio. View from the wooden deck of a forest cabin on a foggy late-spring morning in the Korean mountains: in the foreground the edge of the deck with an enamel mug of barley tea steaming on the rail, beyond it layers of fir trees stepping back into mist, each layer paler than the last. Quiet, still, a little damp. 50mm lens at f/4, soft diffused light, muted sage and fir greens, warm wood in the foreground, greige fog, low contrast, fine natural grain. No people. [COMMON]`

6. `thumbs-strip` (가로로 3등분해 정사각 3장으로 자른다)
`Wide still-life photograph, 3:2 aspect ratio, shot straight on at table height against a plain warm greige plaster wall on a pale wooden bench. Three separate objects placed far apart with clear empty space between them, one in the left third, one in the middle third, one in the right third, each centered in its own third and none crossing into another third: left, a small woven basket holding a round rustic loaf, two brown eggs and an apple under a linen cloth; middle, a neat bundle of split oak firewood tied with twine; right, a matte cream enamel kettle beside a small ceramic cup of barley tea. Soft window light from the left, 50mm lens at f/5.6, warm muted tones, gentle shadows. No people. [COMMON]`

7. `room-forest-living`
`Interior photograph, 3:2 aspect ratio. Close, calm view of a black cast-iron wood stove with a small fire visible behind its glass door, on a stone slab in the corner of a timber forest cabin; beside it a basket of split firewood and a low wooden stool with a folded wool blanket. Sloping timber wall behind, pale ash floor. Late afternoon light from a window out of frame. 35mm lens at f/2.8, warm wood and soft amber tones with muted green seen through a sliver of window, low saturation. No people. [COMMON]`

8. `room-forest-bath`
`Interior photograph, 3:2 aspect ratio. A deep rectangular hinoki cypress wooden bathtub filled with steaming water under a low sloping timber roof, set beside a wide low window that looks onto fir trees in soft mist. Pale wood walls, a folded white linen towel on a small wooden stool, a wooden bucket. Soft diffused morning light, light steam. 28mm lens at f/4, pale honey wood, muted greens, greige shadows, gentle contrast. No people. [COMMON]`

9. `room-star-bed`
`Interior photograph, 3:2 aspect ratio. A small single-storey timber bedroom at dusk: a low platform bed with white linen and a thick duvet directly under a large skylight cut into the sloping roof, through which a deep blue evening sky with the first few stars and dark fir tops is visible. A low bookshelf along the wall with book spines turned away or blurred so no titles can be read, one small warm lantern on the floor. 24mm lens at f/2.8, warm lantern glow against cool blue skylight, quiet and dim, fine grain. No people. [COMMON]`

### 3.2 서른여섯 사진관 사진 9장 (`work/film36/img/`)
색 방향: 빈티지 컬러 네거티브. 따뜻하게 바랜 색, 살짝 뜬 검정(녹색기 도는 그림자), 크림색 하이라이트, 텅스텐 조명, 밝은 부분 가장자리의 붉은 번짐(할레이션). 입자는 이미지에 "가볍게"만 넣고, 굵은 입자, 빛샘, 필름 테두리와 가장자리 글자는 CSS로 얹는다(4.3). 이유: 프롬프트가 글자를 금지하므로 테두리 글자는 CSS가 정확하고, 굵은 입자는 압축 용량을 크게 늘린다.
사람은 뒷모습, 손, 역광 실루엣만.

| # | 파일 | 쓰는 곳 | 비율 | 표시 크기 | alt |
|---|---|---|---|---|---|
| 1 | `hero-01` | 첫 화면 1번(가로) | 3:2 | 1440×900 cover | 오후 햇빛이 드는 창가에 나란히 선 두 사람의 뒷모습 |
| 2 | `hero-01-tall` | 첫 화면 1번(세로 휴대폰) | 2:3 | 390×664 cover | 위와 같음 |
| 3 | `hero-02` | 첫 화면 2번 | 3:2 | cover | 삼각대 위 필름 카메라와 빈 의자가 놓인 촬영실 |
| 4 | `hero-03` | 첫 화면 3번 | 3:2 | cover | 붉은 안전등 아래 필름이 걸려 마르는 암실 |
| 5 | `intro-tall` | 소개 세로 사진 | 2:3 | 480×720 / 휴대폰 4:5 | 지하 계단 끝, 문 위에 붉은 등이 켜진 사진관 입구 |
| 6 | `thumbs-strip` | 소개 썸네일 3장 | 3:2 | 각 148 / 약 100 | 필름 카메라 / 필름통 세 개 / 네거티브 위의 루페 |
| 7 | `menu-couple` | 상품 카드 1 | 3:2 | 440×293 / 276×207 | 맞잡은 두 손 |
| 8 | `menu-family` | 상품 카드 2 | 3:2 | 같음 | 긴 의자에 나란히 앉은 세 식구의 뒷모습 |
| 9 | `menu-profile` | 상품 카드 3 | 3:2 | 같음 | 창을 등지고 선 사람의 옆모습 실루엣 |

프롬프트(모두 끝에 추가: `Looks like a scan of 1980s color negative film: warm faded colors, slightly lifted milky blacks with a faint green tint in the shadows, creamy highlights, soft red-orange halation glow around bright edges, fine visible film grain, slightly soft focus. Do not draw a film border, sprocket holes or edge markings.`)

1. `hero-01`
`Wide photograph, 3:2 aspect ratio. Inside a small old photo studio in Seoul, a young couple stands side by side at a tall window with thin sheer curtains, seen from behind, backlit by low late-afternoon sun so they are near-silhouettes; faces not visible. Dust in the light, worn wooden floor, a plain wall. The couple is in the lower center and fairly small in the frame; the upper center is glowing window light and plain wall, calm enough for overlaid white text. A soft warm light leak in orange and magenta bleeds in from the left edge. 40mm lens at f/2.8, tungsten-warm tones. [COMMON]`

2. `hero-01-tall`
`Vertical portrait photograph, 2:3 aspect ratio. Inside a small old photo studio in Seoul, a young couple stands side by side at a tall window with thin sheer curtains, seen from behind, backlit by low late-afternoon sun, near-silhouettes, faces not visible. They occupy the bottom third, centered. The upper two thirds are the tall glowing window and plain wall with drifting dust, calm for overlaid white text in the middle of the frame. Worn wooden floor at the bottom. A soft orange and magenta light leak bleeds in from the left edge. 40mm lens at f/2.8, tungsten-warm tones. [COMMON]`

3. `hero-02`
`Wide photograph, 3:2 aspect ratio. A quiet portrait shooting room: on the right, a vintage medium-format film camera on a wooden tripod with all name plates and engravings blank; on the left, an empty bentwood chair on a hand-painted mottled olive-brown canvas backdrop that curves onto the floor. One warm tungsten fresnel lamp glows softly from the upper left. The center of the frame is the plain backdrop, open for overlaid text. 35mm lens at f/2.8, warm tungsten light, deep soft shadows. No people. [COMMON]`

4. `hero-03`
`Wide photograph, 3:2 aspect ratio. A small basement darkroom lit only by a deep red safelight: strips of developed 35mm negative film hang from a line with wooden clips across the upper third, an enlarger with blank surfaces stands at the right, three shallow developing trays on a wet counter at the bottom. The middle of the frame is dark, plain wall in red gloom, open for overlaid text. 28mm lens at f/2, strong red monochrome light with black shadows. No people. [COMMON]`

5. `intro-tall`
`Vertical portrait photograph, 2:3 aspect ratio. Looking down a narrow concrete stairwell to a basement door in an old Seoul building at dusk: a single small red lamp glows above a dark green wooden door with a brass bell push beside it. Worn steps, a metal handrail, scuffed plaster walls with no posters or writing. Warm tungsten spill from under the door, cool dusk light from above. 35mm lens at f/2.8. No people. [COMMON]`

6. `thumbs-strip` (가로 3등분해 정사각 3장)
`Wide still-life photograph, 3:2 aspect ratio, shot from directly above on a worn dark wooden table. Three separate objects placed far apart with clear empty space between them, one centered in the left third, one in the middle third, one in the right third, none crossing into another third: left, a vintage 35mm rangefinder film camera with a plain black body and blank top plate; middle, three unlabeled plain metal film canisters standing and lying together; right, a small black loupe resting on a short strip of developed negative film. Warm tungsten light from one side, 50mm lens at f/5.6. No people. [COMMON]`

7. `menu-couple`
`Photograph, 3:2 aspect ratio. Close view of two people's hands loosely holding each other, resting on a knee, soft knit sleeve and cotton shirt cuff visible, no faces in frame. Warm window light from the side, blurred painted backdrop behind. 85mm lens at f/2. [COMMON]`

8. `menu-family`
`Photograph, 3:2 aspect ratio. A family of three seen entirely from behind, sitting close together on a long wooden bench in a photo studio: two adults and a small child between them leaning on one shoulder, facing a mottled painted canvas backdrop. Soft warm tungsten light from the front left, worn wooden floor. Faces not visible. 50mm lens at f/2.8. [COMMON]`

9. `menu-profile`
`Photograph, 3:2 aspect ratio. A single person standing in profile in front of a bright window with sheer curtains, strongly backlit so the face is a dark soft silhouette with no recognizable features, hair and shoulder edged with a warm halation glow. Plain studio wall, generous empty space on the right of the frame. 85mm lens at f/2. [COMMON]`

장수가 부담되면 빼는 순서: 사진관 `hero-03`(슬라이드 2장으로) → 숲멍 `hero-03`. 반대로 휴대폰에서 2, 3번 슬라이드의 세로 자르기가 어색하면 그 장의 `-tall` 버전을 같은 프롬프트의 세로 구도로 추가 생성한다.

### 3.3 가공 규격
도구: Pillow(WebP 지원 확인됨). `sharp`는 없다. 스크립트는 스크래치패드에 두고 저장소에 넣지 않는다.

| 원본 | 자르기 | 출력 파일 | 품질 | 장당 상한 |
|---|---|---|---|---|
| `hero-0N`(3:2) | 정확히 3:2로 가운데 자르기 | `hero-0N-1536.webp`, `hero-0N-800.webp` | 숲멍 q78, 사진관 q80 | 320KB / 110KB |
| `hero-01-tall`(2:3) | 2:3 | `hero-01-tall-1024.webp`, `hero-01-tall-640.webp` | 같음 | 260KB / 110KB |
| `intro-tall`(2:3) | 2:3 | `intro-tall-1024.webp`, `intro-tall-640.webp` | q78 | 240KB / 100KB |
| `room-*`, `menu-*`(3:2) | 3:2 | `<name>-960.webp`, `<name>-560.webp` | q78 | 130KB / 55KB |
| `thumbs-strip`(3:2) | 가로 3등분 후 각 조각을 가운데 기준 정사각으로 | `thumb-1-400.webp`, `thumb-2-400.webp`, `thumb-3-400.webp` | q78 | 35KB |

- 리샘플 LANCZOS, `method=6`. **확대 금지**: 원본 폭이 표의 큰 폭보다 작으면 원본 폭으로 저장하고 파일 이름과 `srcset`의 `w` 값을 실제 폭에 맞춘다. EXIF 등 메타데이터 제거.
- `thumbs-strip`의 물체가 3등분 경계에 걸쳐 있으면 다시 생성하거나, 물체별로 따로 1:1 사진 3장을 생성한다(프롬프트에서 해당 물체 문장만 사용).
- 모든 `<img>`에 실제 픽셀 `width`/`height`, `decoding="async"`, 첫 화면 1번만 `eager`, 나머지 `loading="lazy"`. `sizes`: 소개 사진 `(min-width:900px) 480px, 100vw`, 카드 `(min-width:768px) 440px, 78vw`, 썸네일 `(min-width:900px) 148px, 30vw`.
- `<head>`에 1번 사진 preload: `<link rel="preload" as="image" imagesrcset="img/hero-01-800.webp 800w, img/hero-01-1536.webp 1536w" imagesizes="100vw" media="(min-width:768px), (orientation:landscape)">`와 세로 휴대폰용 한 줄(`media="(max-width:767px) and (orientation:portrait)"`).
- 용량 목표(데스크톱 1440에서 실제 내려받는 이미지 합계): 시안당 2.2MB 이하(상한 3.5MB). `img/` 폴더 전체는 시안당 3MB 이하.
- 사진관 입자 타일: Pillow로 256×256 회색 가우시안 노이즈 PNG(`img/grain.png`, 20KB 이하)를 하나 만든다.

---

## 4. 서른여섯 사진관 (`work/film36/`)

description: `필름 한 롤 서른여섯 장으로 찍는 예약제 사진관. 커플, 가족, 프로필 촬영을 지하 암실에서 직접 현상하고 손으로 인화합니다.`

숲멍과 구조는 같은 계열이지만 **색, 글꼴, 첫 화면 틀, 소개 좌우, 카드 모양**을 다르게 해 같은 틀에 색만 바꾼 것으로 보이지 않게 한다.

### 4.1 토큰
```css
:root{
  color-scheme: dark;
  --dark:#0E0B09;      /* 페이지 바탕: 따뜻한 검정 */
  --room:#191310;      /* 띠, 카드 바탕 */
  --kraft:#2A2019;     /* 소개 패널 */
  --paper:#F1EEE6;     /* 기존: 주 글자 */
  --paper-2:#CFC8BC;   /* 보조 글자 (dark 위 7:1 이상, 실측) */
  --sheet:#EBE3D3;     /* 밝은 구간(과정) 바탕: 인화지색 */
  --ink:#2E2A26;       /* sheet 위 글자 */
  --ink-2:#5E574E;
  --safe:#C81E28;      /* 기존 안전등 빨강: 점, 선택 표시, 버튼 누름에만 */
  --base:#D98A2B;      /* 기존 필름 베이스 주황: 가장자리 글자 */
  --tungsten:#E9B872;  /* 손글씨 제목, 포커스 링 */
  --line:rgba(241,238,230,.16); --line-strong:rgba(241,238,230,.45);
  --en:'Bodoni Moda','Gowun Batang',serif;
  --ko:'Gowun Batang','Apple SD Gothic Neo',serif;
  --mono:'IBM Plex Mono',ui-monospace,Menlo,monospace;
  --script:'Homemade Apple','Gowun Batang',cursive;
}
```
폰트: `Bodoni+Moda:ital,wght@0,400;1,500` + `Gowun+Batang:wght@400;700` + `IBM+Plex+Mono:wght@400` + `Homemade+Apple`.

| 용도 | 폰트 | 휴대폰 | 데스크톱 |
|---|---|---|---|
| 워드마크 | `--en` 400, 대문자, 자간 .2em, 행간 1.15 | `clamp(28px, 9.2vw, 44px)` | `clamp(52px, 5.6vw, 88px)` |
| 손글씨 제목 | `--script`(줄 높이 1.6, 이 글꼴은 위아래가 큼) | 24px | 38px |
| h2 | `--ko` 400 | 24px | 34px |
| 본문 | `--ko` 400, 행간 1.85 | 15px | 16px |
| 작은 글 | `--ko` | 13px | 14px |
| 가장자리 글자, 장수 | `--mono` 400, 자간 .08em | 13px | 13px |

### 4.2 헤더
숲멍 1.2와 같은 구조와 동작. 다른 점: 로고 `Studio 36`(`--en` 이탤릭 500 19px, 접근성 이름 "서른여섯 사진관 처음으로"), solid 상태 바탕 `rgba(14,11,9,.92)` 글자 `--paper`, 알약 `촬영 예약`(휴대폰 `예약`) → `#book`. 메뉴: `사진관 #about` · `촬영 상품 #menu` · `과정 #process` · `예약 #book` · `오시는 길 #way`. 휴대폰 메뉴 패널 바탕 `--dark`, 아래 "전화 02-000-0000".
헤더는 첫 화면에서 위쪽 필름 띠(4.3) 바로 아래에 놓인다(`top: var(--rebate)`), solid 상태가 되면 `top:0`.

### 4.3 첫 화면: 필름 한 컷
- `section.hero` `min-height:100svh`, 바탕 `--dark`. `--rebate`: 데스크톱 30px, 휴대폰 22px, 가로로 짧은 화면 16px.
- 층(아래에서 위로):
  1. 슬라이드 3장(2.1 규격. 켄 번즈 1.00 → 1.05, 교차 페이드 1.8초).
  2. 색 보정 한 겹: `background:linear-gradient(180deg, rgba(60,30,10,.18), rgba(20,12,6,.34)); mix-blend-mode:multiply`.
  3. 빛샘 `.leak`: `background:radial-gradient(60% 90% at 0% 40%, rgba(255,120,40,.55), rgba(255,60,80,.22) 38%, rgba(0,0,0,0) 70%); mix-blend-mode:screen; opacity:.5`. 휴대폰에서는 폭이 좁으므로 `45% 70% at 0% 30%`. 정지 상태. 슬라이드가 바뀔 때만 `opacity .5 → .7 → .5`를 1.8초에 한 번(reduced-motion, shot에서는 없음).
  4. 입자 `.grain`: `background:url(img/grain.png) 0 0/256px; mix-blend-mode:overlay; opacity:.22`. **움직이지 않는다**(입자 흔들기 금지).
  5. 비네트: `radial-gradient(120% 90% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,.5) 100%)`.
  6. 필름 띠 `.rebate--top`, `.rebate--bottom`: 높이 `--rebate`, 바탕 `#0A0807`. 퍼포레이션은 CSS 반복 그라데이션(둥근 사각 구멍: 폭 14px 높이 `calc(var(--rebate) - 12px)`, 간격 12px, 색 `--dark`보다 밝은 `#2A2420`; 휴대폰은 구멍 폭 10px 간격 9px). 아래 띠는 구멍 줄 위에 한 줄 가장자리 글자(`--mono` 13px `--base`): 왼쪽 `STUDIO 36` … 가운데 `▸ 1A`(현재 장에 따라 `1A`, `2A`, `3A`) … 오른쪽 `SAFETY FILM`. 휴대폰에서는 아래 띠 높이를 44px로 키워 글자 한 줄 + 구멍 한 줄, 가운데 `▸ 1A`만 남긴다. 가장자리 글자는 `aria-hidden`. 실제 필름 브랜드 이름은 쓰지 않는다.
  7. 사진 영역 안쪽 모서리 6px 둥글림(띠와 만나는 네 귀퉁이에 `--dark` 모서리 마스크).
- 가운데 블록:
  - `<h1 class="hero__mark"><span lang="en">Studio<br>Thirty Six</span><span class="visually-hidden">서른여섯 사진관</span></h1>`
  - 아래 16px: `서른여섯 사진관`(`--ko` 15px/18px, 자간 .3em)
  - 아래 12px: `기다린 만큼 선명해지는 사진`(`--ko` 14px/16px `--paper-2` 대신 사진 위이므로 `--paper` 90%)
- 조작부: 숲멍 1.3과 같은 위치 규칙(데스크톱 가운데 아래, 휴대폰 오른쪽 아래)이되 아래 띠 위쪽에 놓인다(bottom = 띠 높이 + 16px). 장수 표기는 `--mono`로 `01 / 03`. 가운데 세로선 대신 빨간 점 6px(`--safe`, 정지).
- 휴대폰에서 배지(왼쪽 아래 16px, 높이 44px)가 아래 띠 위에 겹쳐 놓인다: 그 구간(왼쪽 160px)에는 가장자리 글자를 두지 않는다.
- `is-shot`: 1번 컷, 띠와 빛샘, 입자가 모두 보이는 정지 화면. 이것이 "빈티지 필름 느낌의 메인 사진" 요구의 기준 화면이다.

### 4.4 소개 (`#about`) — 숲멍과 좌우 반대
- 위 여백 140px/72px, 가운데 위 영문 라벨 `STUDIO THIRTY SIX`(`--mono` 13px `--paper-2`).
- 데스크톱 2단 `7fr 5fr`: **왼쪽 패널**(`--kraft`, 패딩 72px 64px), **오른쪽 세로 사진** `intro-tall`. 사진에는 얇은 인화지 여백(`padding:10px; background:var(--paper)`)을 둘러 인화한 사진처럼.
  - 손글씨 `one roll, thirty-six frames`(`--tungsten`, -2deg 기울임) + 실선.
  - h2 `한 롤 서른여섯 장, 한 장씩 천천히 찍습니다`
  - 본문: `필름 한 롤로 촬영을 끝냅니다. 다시 찍기가 없어서 셔터를 누르기 전에 오래 봅니다.` / `찍은 필름은 지하 암실에서 직접 현상하고, 고르신 컷만 손으로 인화해 드립니다. 하루에 세 팀만 찍습니다.`
  - 썸네일 3장 + 캡션: `필름 카메라` / `한 롤, 서른여섯 장` / `루페와 네거티브`. 썸네일에도 4px 인화지 여백.
- 세로 라벨(≥1200px): 왼쪽 `BASEMENT DARKROOM`, 오른쪽 `BY APPOINTMENT`(`--mono` 13px `--base`).
- 휴대폰: 사진(4:5) → 패널. 숲멍 1.4와 같은 규칙.

### 4.5 과정 (`#process`) — 밝은 인화지 구간(숲멍의 프롤로그 띠 자리)
- 전폭, 바탕 `--sheet`, 글자 `--ink`, 패딩 120px/64px. 그림자 대신 **창살 그림자**: 인라인 SVG(기울어진 평행사변형 창 4칸), `fill:#5A4630; opacity:.10; filter:blur(18px)`, 오른쪽 위, 정지.
- 데스크톱 2단: 왼쪽 3줄 `SEOUL,` / `STUDIO 36` / `FROM SHUTTER TO PRINT`(`--mono` 13px). 오른쪽: h2 `찍고 나서 받기까지` + `<ol>` 5행(행 위 실선 `rgba(46,42,38,.2)`; 번호 `--en` 이탤릭 24px, 제목 `--ko` 700 17px, 설명 14px `--ink-2`):
  1. **예약** 원하는 날을 고르시면 하루 안에 전화로 촬영 분위기와 옷차림을 함께 정해요.
  2. **촬영** 필름 한 롤, 서른여섯 번의 셔터. 다시 찍기가 없어서 한 장씩 천천히 맞춥니다.
  3. **현상** 사흘 동안 지하 암실에서 직접 현상하고 밀착 인화지를 뽑아요.
  4. **셀렉** 밀착 인화지를 받아 마음에 드는 컷에 빨간 동그라미를 쳐 주세요.
  5. **인화** 고른 컷을 바리타 인화지에 손으로 뽑아 일주일 뒤에 건네 드려요.
- 맨 아래 실선. 휴대폰 한 단.

### 4.6 촬영 상품 (`#menu`) — 필름 스트립 레일
- 바탕 `--dark`, 가운데: 손글씨 `three ways to use a roll`(`--tungsten`) → h2 `촬영 상품` → `모든 촬영은 필름 한 롤, 서른여섯 장으로 끝납니다. 고르는 장수만큼 손으로 인화해 드려요.`
- 레일(2.3 규격)이지만 카드가 **이어 붙은 필름 컷**처럼 보이게: 레일 전체 위아래에 퍼포레이션 띠(4.3의 그라데이션 재사용, 높이 20px, 레일과 함께 스크롤되도록 레일 안쪽 래퍼의 `::before/::after`), 카드 사이 간격 20px(휴대폰 12px), 카드 바탕 `--room`, 그림자 없음, 엇갈림 없음.
- 카드 `article.cut`: 데스크톱 폭 500px 패딩 28px, 사진 3:2(444×296), 사진 왼쪽 위 밖에 컷 번호 `▸ 1A`(`--mono` 13px `--base`), 이름(`--ko` 26px), 영문 한 줄(`--en` 이탤릭 15px `--paper-2`), 설명 14px, 가격 줄. 세로 라벨 `Roll`(`--mono`, 데스크톱만).
  | # | 사진 | 이름 | 영문 한 줄 | 설명 | 가격 줄 |
  |---|---|---|---|---|---|
  | 1A | `menu-couple` | 커플 필름 | two people, one hour | 두 사람, 한 시간 촬영. 서른여섯 장 중 열 장을 골라 인화해요. | 180,000원 `예시` |
  | 2A | `menu-family` | 가족 | up to five, ninety minutes | 다섯 명까지, 한 시간 반 촬영. 열다섯 장 인화와 큰 액자 한 점. | 220,000원 `예시` |
  | 3A | `menu-profile` | 프로필 | one person, forty minutes | 한 사람, 사십 분 촬영. 여섯 장 인화와 보정한 디지털 파일 두 장. | 120,000원 `예시` |
  가격은 `--en` 400 22px + `원` 14px, 바로 옆 `예시` 태그(1.9와 같은 모양, 색은 `--paper-2`).
- 진행선(1px `--line` 위 2px `--paper`) + 이전/다음 버튼. 아래 테두리 버튼 `촬영 예약하기` → `#book`(1px `--paper`, hover 시 바탕 `--paper` 글자 `--dark`).

### 4.7 예약 (`#book`)
- 바탕 `--room`, 패딩 120px/72px, 폭 640px 가운데. h2 `원하는 날을 알려 주세요`, 본문 `하루에 세 팀만 찍어요. 요청을 남기시면 하루 안에 전화로 시간을 확정해 드립니다.`
- 폼(지금 것의 필드와 검증 문구 유지, 마크업은 새로): `이름`("이름을 적어 주세요."), `연락처`(`inputmode="tel"`, "전화번호를 숫자로 적어 주세요."), `촬영 상품`(select: `커플 필름, 180,000원` / `가족, 220,000원` / `프로필, 120,000원`; select 아래 `가격은 예시입니다` 13px), `희망 날짜`(`type="date"`, `min`=오늘, "촬영하고 싶은 날을 골라 주세요."), `남길 말 (선택)`(textarea). 입력 높이 52px, 글자 16px(iOS 확대 방지), 라벨 14px, 밑줄형 입력(아래 1px `--line-strong`).
- 버튼 `촬영 예약하기`(전폭, 높이 52px, 바탕 `--paper` 글자 `--dark`). 제출: `preventDefault()`, 검증 실패 시 첫 오류로 포커스 + `aria-invalid`, 성공 시 폼 자리에 `요청을 받았어요. 시안이라 실제로 접수되지는 않습니다.`(`role="status"`).

### 4.8 오시는 길 (`#way`)
- 바탕 `--dark`, 위 실선. 2단(데스크톱): 왼쪽 h2 `빨간 불이 켜진 지하 1층` + `계단을 내려오면 문 위에 빨간 등이 있어요. 불이 켜져 있으면 현상 중이라 문 옆 벨을 눌러 주세요.` 오른쪽 `<dl>`: `주소 서울 OO구 가상로 36, 지하 1층` / `운영 화요일부터 일요일, 10:00부터 19:00까지. 예약한 분만 촬영해요.` / `쉬는 날 매주 월요일` / `전화 02-000-0000`.
- h2 앞에 빨간 점 8px(`--safe`, `box-shadow:0 0 18px rgba(200,30,40,.6)`, 정지. 깜빡이지 않음).

### 4.9 푸터
- `한 롤에 서른여섯 장, 서두르지 않고 찍습니다.`(`--ko` 18px) → 워드마크 `STUDIO THIRTY SIX`(`--en` 400 24px 자간 .2em) → `서울 OO구 가상로 36, 지하 1층 / 전화 02-000-0000` → `© 2026 서른여섯 사진관` → 고지 2문장(0.3). 아래 패딩에 배지 높이 60px 추가.

---

## 5. 파일 배치
```
work/supmeong-stay/
  index.html  style.css  main.js
  img/hero-01-1536.webp  hero-01-800.webp  hero-01-tall-1024.webp  hero-01-tall-640.webp
      hero-02-1536.webp  hero-02-800.webp  hero-03-1536.webp  hero-03-800.webp
      intro-tall-1024.webp  intro-tall-640.webp
      thumb-1-400.webp  thumb-2-400.webp  thumb-3-400.webp
      room-forest-living-960.webp  room-forest-living-560.webp
      room-forest-bath-960.webp    room-forest-bath-560.webp
      room-star-bed-960.webp       room-star-bed-560.webp
work/film36/
  index.html  style.css  main.js
  img/hero-0{1,2,3}-{1536,800}.webp  hero-01-tall-{1024,640}.webp  intro-tall-{1024,640}.webp
      thumb-{1,2,3}-400.webp  menu-{couple,family,profile}-{960,560}.webp  grain.png
```
- 두 시안은 코드를 공유하지 않는다(공용 파일 새로 만들지 않음). `main.js`의 슬라이더, reveal, 레일, 메뉴 코드는 각 폴더에 따로 둔다.
- `main.js` 구성(각 150줄 안팎 목표, 숲멍은 달력 포함): `isShot`, `reduced` 판정 → `initHeader()` → `initMenu()` → `initHero()` → `initReveal()` → `initRail()` → (숲멍) `initBooking()` / (사진관) `initForm()`. 맨 끝에 `document.documentElement.classList.add('is-ready')`.

작업 순서 제안: (1) 사진 생성과 검수, 가공 → (2) 숲멍 빌드 → (3) 사진관 빌드 → (4) 각자 점검(6장) → (5) 썸네일 재촬영(7장). 사진이 늦으면 같은 비율의 단색 자리표시 WebP로 먼저 짜도 되지만, 첫 화면 자르기와 스크림 값은 실제 사진으로 다시 맞춘다.

---

## 6. 확인 항목

실행: `cd /home/user/Dongsup && node studio/tools/shoot.mjs --out studio/.shots/v4-<slug> work/<slug>/index.html` (데스크톱 1440×900, 휴대폰 390×844, reduced-motion, `report.json`). 이 도구의 휴대폰 높이는 844이므로 아래 표의 실제 화면 높이는 Playwright로 따로 찍는다(스크립트는 스크래치패드에).

| 화면 | 확인할 것 |
|---|---|
| 1440×900 | 첫 화면: 워드마크 두 줄이 가운데, 메뉴 한 줄, 알약, 장수 표시가 겹치지 않음. 스크롤 후 헤더 solid 전환. 소개 2단에서 패널과 사진 높이 관계. 레일이 화면 밖으로 이어져 보이고 진행선이 움직임. 사진관: 위아래 필름 띠, 빛샘, 입자가 보임. |
| 390×664 (iPhone 13 실제 높이) | 첫 화면에 헤더(로고, 예약 알약, 메뉴 버튼) + 워드마크 + 한글 두 줄 + 오른쪽 아래 장수 표시가 모두 들어오고 서로, 그리고 배지와 겹치지 않음. 세로 전용 사진의 주제가 잘리지 않음. |
| 375×548 (iPhone SE 실제 높이) | 위와 같음. 워드마크와 조작부 사이 최소 24px. |
| 360×680, 320×568 | 가로 넘침 0, 워드마크가 좌우 여백 안, 헤더 한 줄, 썸네일 3장과 캡션, 달력 칸(숲멍) 누를 수 있음, 카드 폭 78vw. |
| 750×342 (가로) | 첫 화면이 한 화면에 들어오고 워드마크가 헤더, 조작부와 안 겹침. 메뉴 패널이 스크롤 가능. |
| 768×1024 | 깨지는 곳 없음(메뉴는 버튼 상태). |

체크리스트
- [ ] `report.json`: 콘솔 오류 0, 페이지 오류 0, 실패한 요청 0, 데스크톱과 휴대폰 가로 넘침 없음. 외부 요청은 Google Fonts뿐.
- [ ] 위 여섯 화면 모두 `document.documentElement.scrollWidth === innerWidth`.
- [ ] 터치 대상 44×44 이상: 메뉴 버튼, 알약(클릭 영역), 슬라이드 버튼, 레일 버튼, 달력 칸, 폼 입력, 메뉴 항목. 휴대폰 본문 글자 13px 미만 없음(계산된 `font-size` 전수 확인).
- [ ] 레일과 첫 화면 위에서 세로로 쓸면 페이지가 스크롤된다(터치 에뮬레이션으로 레일 한가운데에서 세로 드래그 → `scrollY` 증가). 가로로 쓸면 레일만 움직이고, 첫 화면에서는 가로 48px 이상일 때만 장이 넘어간다.
- [ ] 슬라이더: 6초 간격, 멈춤 버튼 동작, 탭 숨김과 화면 밖에서 정지, 3장 모두에서 워드마크 대비 4.5:1 이상.
- [ ] 가만히 둔 상태에서 글자가 움직이지 않는다(첫 화면 5초 간격 두 장을 찍어 글자 영역 픽셀 비교). 입자, 빛샘, 그림자 장식도 정지.
- [ ] `prefers-reduced-motion`: 자동 넘김과 켄 번즈 없음, 모든 내용이 처음부터 보임.
- [ ] `?shot=1`: 로드 3.5초 뒤 1번 사진이 다 뜬 정지 화면, 배지 숨김, 두 번 찍어 같은 그림.
- [ ] JS를 끈 상태: 1번 사진과 모든 글, 폼이 보인다(숲멍 달력은 대체 문구).
- [ ] 이미지: 전부 `width`/`height` 있음(CLS 0에 가깝게), 첫 화면 밖은 lazy, 데스크톱 전송 합계 3.5MB 이하(목표 2.2MB), 코드 합계 90KB 이하.
- [ ] 접근성: h1 하나, 제목 순서, `header/nav/main/footer`, 메뉴 버튼 `aria-expanded` + Escape, 슬라이드와 레일의 이름, 사진 `alt`(3.1, 3.2 표), 장식 SVG `aria-hidden`, 포커스 링이 사진 위와 어두운 바탕에서 보임.
- [ ] 문구: 이 문서의 한글 그대로, 긴 줄표 없음, 후기와 수상과 수치 없음. 가격 4곳(숲멍 요금, 합계 / 사진관 카드 3장, select 안내)과 숲멍 예약 현황에 `예시` 태그가 보임. 실제 브랜드, 플랫폼, 필름 이름 없음. 사진 안에 글자와 로고 없음, 얼굴 식별 불가.
- [ ] 참고 사이트의 이름, 주소, 문구가 코드와 주석 어디에도 없음(`grep -ri` 로 확인).
- [ ] 두 시안을 나란히 놓았을 때 색, 글꼴, 첫 화면 틀이 분명히 다르다.

---

## 7. 썸네일 다시 찍기 (오케스트레이터, 빌드와 검수가 끝난 뒤)
홈페이지 갤러리는 `assets/thumbs/<slug>.jpg`(1440×900)와 `<slug>-720.jpg`를 쓴다(`homepage/index.html` 265, 289행 카드). 이 파일들은 `tools/shoot.mjs --thumbs`가 `?shot=1` 화면을 로드 3.5초 뒤 JPEG q80으로 찍고, 720 버전은 README의 ffmpeg 명령으로 줄여 만든 것이다(커밋 `ea517c2`, `3d38f69`).
```bash
cd /home/user/Dongsup
node studio/tools/shoot.mjs --thumbs work/supmeong-stay/index.html work/film36/index.html
cd studio/assets/thumbs && for s in supmeong-stay film36; do \
  ffmpeg -v error -y -i "$s.jpg" -vf scale=720:-2 -q:v 4 "$s-720.jpg"; done
```
찍은 두 장을 열어 본다: 사진이 다 로드됐는가(회색 바탕이면 3.5초 안에 WebP가 안 뜬 것: preload 확인), 워드마크가 읽히는가, 배지가 없는가.

## 8. 빌드 밖에서 챙길 것 (오케스트레이터에게)
- `homepage/index.html`에서 숲멍 스테이는 "기능형 견본"으로 소개된다. 달력을 유지하므로 문구 변경은 필요 없다. 두 카드의 `alt`("컨셉 시안 첫 화면")도 그대로 맞다.
- `reviews/supmeong-stay.md`, `reviews/film36.md`, `reviews/rui-*.md`는 옛 시안에 대한 기록이다. 다시 만든 뒤에는 맞지 않으므로 새 검수를 붙이거나 맨 위에 "v4에서 다시 만듦"을 적는다.
- `tools/make-artifact.mjs`로 아티팩트 묶음을 만들 때 `img/*.webp`가 포함되는지, 묶음 용량이 한도 안인지 한 번 확인한다.
- `BUILD-CONTRACT.md`의 "이미지는 코드로" 규칙에 이 두 시안의 예외(0.2)를 한 줄 적어 두면 다음 빌더가 헷갈리지 않는다.
- README의 "시안 17개" 설명은 그대로 맞다(개수 변화 없음).
