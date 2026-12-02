# PLAN-v3: 종합 hero "정리하기" + "다시 짠 하루" 재설계

대상: B1 (종합 페이지, 셸), B5 (`demos/day-compare/*`), B3 (`automation/`), B4 (`apps/`). B2 (`homepage/`)는 변경 없음.
토큰, 버튼, 세그먼트 규칙은 PLAN-v2 1~3장과 SHELL-CONTRACT 그대로. 새 라이브러리 없음.

사장님 요청 요약
1. 종합 hero: 조각 끌어오기를 없앤다. 첫 화면은 "지금"(흩어진 조각), [정리하기]를 누르면 지금의 "정리한 뒤" 모션이 그대로 나온다.
2. "다시 짠 하루": 세로 휴대폰에서 엉망이고, PC에서도 아래 버튼이 카드에 잘린다. 아래 버튼을 없애든지 제대로 하든지.

증거 폴더(이하 `SHOTS`): `/tmp/claude-0/-home-user-Dongsup/91ec7568-002e-5f27-a892-53c86a0d89d0/scratchpad/v3-plan/shots/`
재현 스크립트: 같은 폴더 상위의 `repro.js`, `repro2.js`, `hero.js`, `proto.js` (서버: `python3 -m http.server 8791 --bind 127.0.0.1`, `studio/`에서). 측정값 원본: `repro.json`.

---

## 1. 지금 무엇이 깨져 있나 (증거)

### 1.1 day-compare mini, PC: 아래 세그먼트가 잘림 (사장님 사진 `images/4.png`과 동일)
- 원인: 슬롯 높이가 420px 고정(`home.css:424,431`, `automation.css:773`, `apps.css:500`)이고 `.dm-day-compare .dk-app__body { overflow: hidden }`. "동작 줄이기"가 켜진 PC(`.is-reduced`)에서는 슬라이더 아래에 세그먼트가 한 줄 더 생겨 내용이 420px를 넘는다. 시간표는 최소 높이 150px까지 눌리고 세그먼트 아래쪽이 카드 모서리에 잘린다.
- 재현: 1440×900, 1280×800 + `reducedMotion: 'reduce'`, 세 임베드 모두. `SHOTS/home-1440-reduced-slot.png`, `automation-1440-reduced-slot.png`, `apps-1440-reduced-slot.png`, `*-1280-reduced-slot.png`. 측정: 시간표 150px, 세그먼트 아래 끝 421px > 슬롯 420px(카드 둥근 모서리와 패딩이 없어 잘려 보임).
- 동작 줄이기가 꺼진 경우(`SHOTS/home-1440-slot.png`)는 12px 여유로 겨우 들어간다. 글꼴이 조금만 달라도(Windows) 넘친다. 고정 높이 + overflow hidden 구조 자체가 문제.
- 같은 일을 하는 조작이 세 개(손잡이, 슬라이더, 세그먼트)다.

### 1.2 day-compare mini, 세로 휴대폰 (390×844 iPhone 13, 360×780 Android, 터치)
`SHOTS/home-390-slot.png`, `home-360-slot.png`, `automation-390-slot.png`, `automation-360-slot.png`, `apps-390-slot.png`, `apps-360-slot.png`, 조작 뒤 `*-slot-after.png`.
- 슬롯 560px(종합, 자동화)/600px(업무앱) 고정 안에서 시간표가 227~267px로 눌린다. 9시간이 227px = 1시간 25px, 한 칸 폭 54~60px. 블록 글자가 거의 다 빠진다: 360에서 "다시 짜면" 블록 10~12개 전부 빈 상자, "지금"도 6~7개 중 2~3개가 빈 상자(`repro.json`의 `labels`, `labelsA`). 무엇을 비교하는지 읽을 수 없다.
- 스크롤에 묶인 `setSplit`이 50%를 지나는 순간 화면이 저절로 통째로 바뀐다(손가락은 스크롤만 했는데 그림이 바뀜). 중간값(예: 61%)에서 멈추면 세그먼트는 "다시 짜면"인데 숫자 색은 "지금" 그대로다(`is-on`은 50%, `is-after`는 70% 기준이라 서로 어긋남).
- 360에서 제목이 "다시 짠 하루 (설계 …"로 잘린다. 힌트 점이 세그먼트 모서리에 겹친다.
- 손잡이는 세로에서 숨겨져 있어 끌 수 없다(세그먼트 탭은 동작함: `segTap ok`). 시간 눈금은 9, 12, 15, 18만 보인다.
- 전체 화면(`SHOTS/full-390-view.png`, `full-360-view.png`)도 같은 세로 표(300~324px)라 같은 문제.

### 1.3 hero
`SHOTS/hero-1440-now.png`, `hero-1280-now.png`, `hero-390-now.png`, `hero-360-now.png`, `*-after.png`.
- 2초 뒤 자동으로 모이고, 조각마다 Draggable, 60px 넘게 끌면 묶음이 날아가고, 상태 글자는 스크램블, 안내문은 "조각을 하나 끌어 보세요". 조작이 세그먼트 + 일시정지 + 끌기 세 가지다.
- 360×780에서 스테이지 아래 끝이 787px로 첫 화면을 7px 넘는다(`hero.js` 측정: stage top 347 + 440).

---

## 2. hero 스펙 (B1)

### 2.1 결정
- 조작은 버튼 하나: **[정리하기] ↔ [되돌리기]**. 세그먼트는 없앤다. 이유: 상태가 둘뿐이고 사장님이 원한 것은 "누르면 정리된다"는 한 동작이라, 두 칸짜리 선택보다 동사 버튼 하나가 더 분명하다.
- 자동 재생 없음. 방문자가 누르기 전까지 "지금"에 머문다. 버튼에 힌트 점(`Sondeol.hint`)만 붙인다.
- 정리 모션은 지금의 `toAfter(true)`를 **상수 하나 바꾸지 않고** 그대로 쓴다. 되돌리기는 지금의 `toNow()` 그대로.
- 일시정지 버튼은 남긴다("지금"의 떠 있는 움직임과 "정리한 뒤"의 살아 있는 화면이 5초 넘게 이어지므로 필요).
- h1의 "2명이" 형광펜은 장면과 분리한다: 항상 그려진 상태. `setMark`, `.is-pending` 사용을 지운다(누르지 않는 방문자에게 제목이 미완성으로 보이면 안 됨).

### 2.2 마크업 (`index.html` 69~80, 180행)
```html
<div class="stage__bar">
  <p class="stage__label"><span class="tag-ex">예시</span><span data-hero-state>정리한 뒤: 화면 하나</span></p>
  <div class="stage__tools pg-home__heroctl">
    <button class="btn btn--on-stage btn--sm pg-home__tidy" type="button" data-hero-toggle>정리하기</button>
    <button class="btn btn--ghost btn--sm btn--icon" type="button" data-hero-pause></button>
  </div>
  <span class="visually-hidden" role="status" data-hero-live></span>
</div>
```
- `[data-hero-seg]` 블록 삭제. `[data-hero-tip]` span 삭제(안내문은 "가상의 유통회사 화면으로 만든 예시입니다." 한 문장만).
- `<head>`에서 `Draggable.min.js`, `InertiaPlugin.min.js`, `ScrambleTextPlugin.min.js` 세 줄 삭제. 확인함: 이 페이지에서 쓰는 곳은 `home.js` S1뿐이고, `site.js:138`은 있으면 등록만 하며, `calc.js`, `demo-kit.js`, `demos/*/demo.js`는 쓰지 않는다. `ScrollTrigger`는 다른 섹션에서 쓰므로 그대로.
- 스크립트가 꺼진 화면: 지금과 같다(완성된 현황 화면 + 작은 "이전" 더미, 버튼 묶음은 `html:not(.js)`에서 숨김, 글자 "정리한 뒤: 화면 하나").

### 2.3 상태와 글자
| 상태 | 상태 글자 `[data-hero-state]` | 버튼 | `[data-hero-view]` aria-label |
|---|---|---|---|
| now (처음) | `지금: 엑셀 4개, 카톡방 3개, 종이 2장, 메모 3개` | `정리하기` (`btn--on-stage`, 채움) | `예시: 주문, 재고, 출고, 미수금, 알림, 할 일이 엑셀 파일 네 개, 메신저 대화 세 개, 종이 두 장, 메모 세 개로 흩어져 있는 모습` |
| after | `정리한 뒤: 화면 하나` | `되돌리기` (`btn--ghost`) | `예시: 흩어져 있던 주문, 재고, 출고, 미수금, 알림, 할 일이 현황 화면 하나로 모인 모습` |
- 버튼은 같은 요소, 같은 자리. 글자와 클래스(`btn--on-stage` ↔ `btn--ghost`)만 바꾼다. `aria-pressed`는 쓰지 않는다(이름이 바뀌는 버튼).
- 버튼 글자와 클래스는 **누른 즉시** 바뀐다. 상태 글자는 지금처럼: after는 모션의 `complete` 시점, now는 0.2s 시점. 스크램블 없이 `textContent` 교체 + 150ms 불투명도 0.4→1(`ease: 'none'`).
- `[data-hero-live]`: 방문자가 눌러서 생긴 변화만 알린다. after 완료 시 `정리한 뒤: 화면 하나로 모였습니다`, now 완료 시 `지금: 흩어진 상태로 돌아왔습니다`. 처음 로드 때는 비워 둔다.
- 스테이지 안의 채움 버튼은 이것 하나. (밝은 면의 `무료 진단 신청`과 다른 면이므로 "면마다 채움 하나" 규칙 안. 검수에서 지적하지 않는다.)

### 2.4 모션 (reduced motion이 아닐 때, `motionSetup`)
처음 로드
1. 0s: 조각 등장. 지금 그대로 `opacity 0→1, scale base*0.9→base, 0.5s, ease 'out', stagger 0.04`. PC 14개, 휴대폰(<768) `data-m` 6개.
2. 0.9s: 떠 있기 시작. **지금보다 차분하게**: 안쪽 `.frag__in`만 `y: ±3px`(짝수 +3, 홀수 −3), 회전 없음, `duration 4, ease 'sine.inOut', repeat -1, yoyo`, 위상 `(i*0.37)%1`. (현재: ±2~4px + 0.5도 회전, 3s.) 휴대폰 프레임 감시(`watchFrames`, 40fps 미만이면 멈춤)는 유지.
3. 1.4s: `Sondeol.hint(toggleBtn)`. 처음 누르면 점이 사라지고 다시 붙이지 않는다.
4. 그 뒤 아무 일도 일어나지 않는다. `intro.add(... toAfter(false) ..., 2.0)` 삭제.

[정리하기] 누름 → `toAfter(true)` 그대로
- 0s 버튼이 `되돌리기`로, 떠 있기 정지(0.3s로 제자리), 보드 `opacity 0→1, scale .96→1, 0.4s 'out'`.
- 카드 순서 `order, stock, ship, money, alert, todo`, 카드 사이 0.18s(+같은 카드의 조각마다 0.06s). 조각: 카드 중심으로 `x, y, rotation 0, scale base*0.6, 0.9s 'inOut'`, 마지막 0.27s에 `opacity→0`. 카드: +0.45s에 `opacity 1, scale 1, 0.5s 'out'`, +0.8s 반짝(0.3s), +0.63s에 내용 채움(숫자 0.4~0.6s 카운트, 막대 0.6s).
- PC 기준 마지막 조각 도착 약 2.4s, `complete` 약 2.2s(상태 글자 교체), +0.6s에 살아 있는 화면(3.2s마다 주문 한 건) 시작. 휴대폰은 조각 6개라 약 2.0s.
- 끝 상태: 현황 화면. 조각은 `opacity 0`.

[되돌리기] 누름 → `toNow()` 그대로
- 카드 0.2s, 보드 0.3s로 사라지고 조각이 0.8s `'inOut'`, stagger 0.02로 제자리. 0.2s에 상태 글자, 0.8s에 떠 있기 재개.

중간에 다시 누름: 언제든 받는다(버튼을 잠그지 않는다). 진행 중인 방문자 타임라인(`own`)을 죽이고 현재 위치에서 반대 방향으로 출발한다(`overwrite: 'auto'`). 지금 `toNow`/`toAfter`가 이미 그렇게 동작한다.

일시정지: `S.pauseButton` 그대로. 떠 있기와 살아 있는 화면(마스터 타임라인)만 멈춘다. 버튼으로 시작한 정리/되돌리기 모션은 일시정지 중에도 끝까지 간다(지금과 같음).

창 크기 변경(768 경계), 동작 설정 변경: 지금처럼 `S.media`가 다시 세팅하고, 고른 장면에 바로 선다. 버튼 글자도 그 상태에 맞춘다.

### 2.5 reduced motion, GSAP 없음 (`stillSetup`)
- **처음 상태를 now로 바꾼다**(현재는 after). `view`에 `is-still is-now`, 상태 글자 now, 버튼 `정리하기`. 일시정지 버튼 숨김. 떠 있기 없음. 힌트 점은 붙인다(정지 고리).
- 버튼: 지금의 `swap()` 그대로(160ms 불투명도 전환 뒤 장면 교체). 이동 없음.
- 첫 페인트가 깜빡이지 않도록 CSS 추가: `@media (prefers-reduced-motion: reduce) { html.js .pg-home__view:not(.is-still) … }`에 `.pg-home__view.is-now`와 같은 선언(조각 펼침, 보드와 더미 라벨 `opacity: 0`, 휴대폰은 `data-m`만)을 준다.

### 2.6 레이아웃
- PC(≥768): 바 오른쪽에 `[정리하기 40px][일시정지 40px]`, 간격 `--sp-2`. 버튼 `min-width: 6.5em`(글자가 바뀌어도 폭이 변하지 않게), 오른쪽 정렬.
- 휴대폰(<768): 바는 두 줄. 1줄 라벨, 2줄 `[정리하기][일시정지]` 왼쪽 정렬, 높이 48px(`pointer: coarse`의 `btn--sm`). 버튼 `min-width: 8em`.
- 스테이지 높이 식은 그대로. 단 `<768`의 `min-height: 440px` → `432px`(세그먼트 56px → 버튼 48px로 바가 8px 줄어든 만큼). 뷰 영역 높이는 지금 이상.
- `.frag { pointer-events: none; }` 추가, `touch-action: pan-y` 삭제: 조각 위에서 손가락이 페이지를 그대로 스크롤한다. `user-select: none`은 유지.

### 2.7 지울 것 (`home.js` S1)
`auto` 변수와 쓰임, `seg`/`nowInput`/`again`, `tip`, `scramble()`, `setMark()`와 `mark`, `gatherOne`, `allLit`, `makeDrags`/`drags`/`dragOn`/`made`/`idle`/`ric`/`cic`/`settle`/`setDrag`와 모든 호출, `f.style.pointerEvents` 조작, `toAfter(fromUser)`의 자동 분기(`place` 경로: 인자를 없애고 항상 `loose` + `own.push`), `complete()`의 `segToo`, cleanup의 Draggable 정리와 `is-held`. 파일 머리 주석과 S1 주석을 새 동작으로 고친다.
`home.css`: `.frag.is-held …`, `.frag__paper`의 `transition: box-shadow`, `.frag`의 `touch-action`, `.pg-home__mark.is-pending::after`, 271행 주석의 "지금 segment" 문구. 추가: `.pg-home__tidy` 폭, 2.5의 reduced 규칙, 2.6의 `min-height`.
남길 것: `preBoard`, `fill`, `count`, `insertRow`, `doBeat`/`tick`/`startLoop`/`stopLoop`, `gatherInto`, `showBoard`, `toNow`, `startFloats`/`stopFloats`/`watchFrames`, 마스터 타임라인과 `S.loop` 소유, h1 등장.

---

## 3. "다시 짠 하루" 스펙 (B5 + 슬롯 CSS는 B1, B3, B4)

### 3.1 결정
- **조작은 모든 너비에서 세그먼트 하나: `[지금 | 다시 짜면]`.** 손잡이, 슬라이더, 아래쪽 세그먼트, 양쪽 깃발("다시 짜면"/"지금")을 모두 지운다. 세그먼트는 **시간표 바로 위**에 둔다(아래 버튼 없음). 이유: 손잡이 끌기는 세로 화면에서 스크롤과 싸우고, 한 조작이면 PC, 휴대폰, 키보드, 동작 줄이기가 전부 같은 코드로 끝난다. hero의 [정리하기]와 같은 문법이다.
- 비교는 가르기(clip)가 아니라 **두 상태 사이의 변형 모션**으로 보여 준다.
- **스크롤 연동을 없앤다.** 세 페이지의 ScrollTrigger 연결 삭제. `setSplit`은 호환용으로만 남긴다(3.6).
- **슬롯은 높이를 갖지 않는다.** mini는 내용 높이만큼 자란다. 고정 높이, `overflow: hidden`, `flex: 1` 눌림을 모두 없앤다. 그래서 어떤 크기에서도 잘릴 수 없다.
- 560px(컨테이너 폭) 미만은 세로 시간표(시간이 아래로, 사람이 옆으로)를 유지하되 **1시간 = 44px로 키운다**. 프로토타입 확인: `SHOTS/proto-home-360-now.png`, `proto-automation-360-after.png`, `proto-home-1440-after.png`(기존 코드에 CSS만 덮어 본 것. `proto.js`).
- 숫자, 시나리오 데이터(`SC`), `stats()`, 예시 표기는 한 글자도 바꾸지 않는다.

### 3.2 구조 (mini, 위에서 아래)
1. 바: 제목 **`다시 짠 하루`**(`(설계 예시)` 삭제: 360에서 잘림. 노란 `예시 데이터` 태그는 그대로, 일시정지 버튼 없음).
2. 머리줄 `__head`: 숫자 두 개(`반복 업무를 맡은 사람 5명 → 2명`, `하루 반복 업무 14시간 30분 → 1시간 40분`) + 세그먼트.
   - 가로(≥560): 숫자 왼쪽, 세그먼트 오른쪽 끝 아래 맞춤(`.seg`, 자동 폭, 항목 높이 44px).
   - 세로(<560): 숫자 두 줄, 그 아래 세그먼트 `seg--block` 전체 폭, 항목 높이 48px.
3. 시간표 `__bhost` (`role="img"`).
4. 범례 한 줄(시간표 아래, 한 벌만. 복제본 `__legend--below` 구조 삭제).
전체 화면에서는 2 위에 예시 고르기 + 조건문, 3.5 참조.

DOM 순서 = 보이는 순서 = 탭 순서. CSS `order`로 뒤섞지 않는다(전체 화면 세로의 `order` 규칙 삭제).

### 3.3 시간표
가로(컨테이너 ≥560)
- 이름 열 104px + 트랙. 눈금 띠 24px, **줄 높이 고정 36px**(mini), 44px(전체 화면). 시간표 높이 = 24 + 5×36 = 204px(mini). 9~18 모든 시 표시.
- 블록 글자는 지금의 `fit()`(실측) 유지: 긴 이름 → 짧은 이름 → (전체 화면만 ①②) → 비움.

세로(컨테이너 <560)
- 시간 눈금 열 26px + 사람 5칸. 머리 32px(짧은 이름). **1시간 = 44px, 트랙 396px, 시간표 428px.** 9~18 모든 시 표시(지금의 `3n+1`만 보이기 규칙 삭제).
- 블록 글자: 여러 줄 허용(`word-break: keep-all`, 가운데 정렬, 위 2px). "다른 일 할 시간" 블록은 세로에서 `다른 일 할 시간` → `다른 일` → 비움 순으로 시도한다(다섯 줄짜리 긴 문구 `다른 일을 할 수 있는 시간`은 세로에서 쓰지 않는다. 프로토타입에서 360 폭의 75~90분 블록이 비었으므로 두 번째 후보가 필요).
- 세그먼트 위 끝에서 시간표 아래 끝까지 ≤ 500px: 한 화면에서 누르고 결과를 본다.

공통
- 두 면(`__plane--now`, `__plane--after`)은 같은 자리에 겹쳐 있고, 보이지 않는 면은 `opacity: 0; pointer-events: none`(`display: none` 금지: `fit()`이 재야 함). `clip-path: inset(... var(--v))`, `--v`, `.no-l/.no-r/.is-hid`, 손잡이 관련 CSS와 JS 삭제.
- 숫자 색: now 상태는 앞 숫자 `--ink`, 뒤 숫자 `--ink-3`. after 상태(`.is-after`)는 앞 `--ink-3`, 뒤 `--brand`. 클래스 하나(`is-after`)로만 판단한다(`is-on` 삭제).

### 3.4 조작과 모션
세그먼트: `S.seg`, `role="radiogroup"`, `aria-label="지금과 다시 짜면"`, 라디오 값 `now`/`after`. 한쪽은 항상 선택돼 있다.

`show(state, { animate, user })` 하나로 모든 변경을 처리한다.

지금 → 다시 짜면 (전체 0.7s, `dk.tl`)
| 시각 | 대상 | 변화 |
|---|---|---|
| 0 ~ 0.3s | now 블록 | 시작 쪽 모서리로 닦여 사라짐: `clip-path: inset(0 100% 0 0)`(세로는 `inset(0 0 100% 0)`)까지, 각 0.3s `'inOut'`, 시작 시각 순 stagger 0.04(합계 ≤0.2s) |
| 0.15s ~ | free 블록(점선) | `opacity 0→1`, 0.3s `'out'`, stagger 0.03 |
| 0.3s ~ | chk 블록(확인) | `opacity 0→1, scale .8→1`(원점: 시작 쪽 모서리), 0.25s `'out'`, stagger 0.03 |
| 0.3s | 루트 | `is-after` 추가(숫자 색 150ms CSS 전환) |
다시 짜면 → 지금 (전체 0.45s): after 블록 `opacity→0` 0.15s `'out'` → now 블록이 시작 쪽에서 닦여 들어옴 0.3s `'inOut'`, stagger 0.03. 0.15s에 `is-after` 제거.
- 진행 중에 다시 누르면 타임라인을 죽이고 현재 값에서 반대로 출발(모든 트윈 `to` + `overwrite: true`). 버튼을 잠그지 않는다.
- 끝나면 인라인 스타일을 정리해 CSS 상태(면 단위 `opacity`)만 남긴다.
- 움직이는 속성은 `clip-path`, `opacity`, `transform`뿐. 레이아웃 속성 금지.

처음 한 번 자동 보여 주기(`AUTO_ONCE = true`, mini와 전체 화면)
- 시작 상태 now. `__bhost`가 화면에 50% 이상 들어온 뒤 900ms에 `show('after', { animate: true })` 한 번, 끝. 반복 없음, 일시정지 버튼 없음(전체 2초 미만).
- 그 전에 방문자가 세그먼트를 건드리면(포인터, 키) 자동 실행은 취소. 탭이 숨겨졌거나 `dk.paused`면 기다린다(`dk.wait` 사용).
- `dk.auto`는 쓰지 않는다(일시정지 버튼과 loop 소유가 필요 없음).

힌트 점
- mini: 붙이지 않는다(자동 한 번이 끝 상태를 보여 주고, reduced motion은 처음부터 끝 상태라 충분).
- 전체 화면: after를 본 뒤 아직 안 본 예시 항목 → 다 봤으면 `우리 회사 숫자로 계산해 보기`. (지금의 `pick()`에서 손잡이, 세그먼트 분기만 뺀 것.)

reduced motion (`dk.reduced`)
- 시작 상태 **after**(자동 실행 없이도 결론이 보이게), 세그먼트도 `다시 짜면` 선택.
- 전환: 이동 없음. 시간표 `opacity .4→1` 150ms `'none'`만.

키보드와 스크린리더
- 탭 순서(mini): 세그먼트(라디오 묶음 1정지, 좌우 화살표로 전환). 그 밖에 포커스 받는 것 없음. 전체 화면: 예시 고르기 → 세그먼트 → 계산기 링크.
- `__bhost`의 `aria-label`은 지금 문장 그대로(두 상태를 모두 설명). 블록, 눈금, 이름은 `aria-hidden`.
- 숨은 `role="status"` 하나: 방문자가 바꿨을 때만 알린다. now: `지금: 5명이 하루 14시간 30분 반복 업무를 합니다.` after: `다시 짜면: 2명이 하루 1시간 40분 확인하고, 나머지는 다른 일을 할 수 있는 시간입니다.`(숫자는 `stats()`에서). 자동 실행은 알리지 않는다.
- 슬롯에 포커스가 있는 채 마운트되면 세그먼트의 선택된 라디오로 포커스(킷의 hand-off). 세그먼트 컨테이너에 `data-dk-primary`.

### 3.5 모드별 레이아웃

mini (슬롯 세 곳 공통, 시나리오만 다름)
| 뷰포트 | 컨테이너 폭 | 방향 | 예상 높이 |
|---|---|---|---|
| 1440×900 | 1240 | 가로 | 약 390px |
| 1280×800 | 1184 | 가로 | 약 390px |
| 390×844 | 358 | 세로 | 약 760px |
| 360×780 | 328 | 세로 | 약 760~790px |
높이는 결과이지 목표가 아니다. CSS에 이 숫자를 쓰지 않는다.
- `.dm-day-compare, .dm-day-compare .dk-app { height: auto }`, `.dk-app__body { overflow: visible }`, `__body { flex: none }`, `__bhost { flex: none; height: <3.3의 고정값> }`.
- 본문 패딩: 가로 `--sp-3 --sp-5 --sp-4`, 세로 `--sp-3 --sp-4 --sp-4`. 요소 간격 `--sp-3`.

슬롯 CSS (페이지 쪽)
- 마운트 뒤: 높이 지정 없음(`height: auto`). 마운트 전(대체 문구 상태)만 자리 표시: `:not(.is-mounted) { min-height: 380px }`, `<768`은 `640px`. 마운트는 화면 300~600px 밖에서 일어나므로 높이 변화는 보이지 않는다.
- 종합: `.pg-home__day { height: auto }`(560/420 삭제), `.pg-home__dayslot { height: auto }` + 위 min-height. 카드 배경과 그림자는 그대로.
- 자동화: `.am-day__slot`의 `height: 420px`와 `<768`의 `560px` 삭제 + 위 min-height.
- 업무앱: `.pg-apps-scn__slot.is-mounted { height: 420px/600px }` 두 줄 삭제 + 위 min-height.
- `html:not(.js)` 규칙(site.css 1189)은 그대로 동작(높이 auto).

전체 화면 (`demos/day-compare/index.html`, `.is-full.dk-free`)
- 순서(모든 너비 같음): 예시 고르기 세그먼트 → 조건문 → `예시` 문장(2.9 문장, 노란 태그) → 머리줄(숫자 + `예시` 태그 + 세그먼트) → 시간표 → 범례 → (가로만) ①② 풀이 줄 → 가정 표 + 문단 + 계산기 버튼.
- 가로: 줄 높이 44px(시간표 244px), 본문 패딩과 간격 `--sp-5`. 1440×900, 1280×800에서 세그먼트와 시간표 아래 끝이 첫 화면 안.
- 세로: 3.3의 세로 시간표 그대로(428px). 예시 고르기는 `seg-scroll`. 가정 표는 `__tbox`의 가로 스크롤 유지.
- 예시를 바꾸면: 현재 상태(now/after)를 유지한 채 새 표를 그리고 `opacity 0→1` 0.25s. 자동 실행은 다시 하지 않는다.
- `index.html`의 "이 화면에서 볼 것" 첫 항목을 `[지금]과 [다시 짜면]을 누르면 같은 시간표 위에서 하루가 바뀝니다.`로.
- `--dk-full-h` 예외(`.dk-free`)는 유지.

poster (`demos/index.html`)
- 정지 한 장, 타이머 없음. **after 상태만** 그린다(확인 블록 + 점선 블록). 손잡이, 깃발 없음. 항상 가로, 이름 열 88px, 시간표 150px, 눈금 9, 12, 15, 18. 숫자줄과 세그먼트 없음. 바의 `예시 데이터` 태그 유지.
- `demos/index.html`, `demos.css`는 바꾸지 않는다.

### 3.6 API (SHELL-CONTRACT 6장 day-compare 문단을 B1이 고침)
- `mount()` 반환: `{ destroy(), show(state), setSplit(p) }`.
  - `show('now'|'after')`: 모션과 함께 전환(reduced면 즉시).
  - `setSplit(p)`: **호환용**. `p >= 0.5`면 `show('after')`, 아니면 `show('now')`. 같은 상태면 아무 일도 안 함. 새 코드는 쓰지 않는다.
- `dk.emit('grab')`: 방문자가 세그먼트를 처음 쓸 때 한 번(기존 페이지 코드가 남아 있어도 안전). `dk.emit('scenario', …)` 유지.
- 페이지는 이제 마운트만 한다. 스크롤 연동 금지.

### 3.7 크기
- 현재 `demo.js` 26.7KB + `demo.css` 16.7KB = 43.4KB. 상한 60KB, **목표 40KB 이하**(손잡이, 슬라이더, 깃발, 눈금 가리기, 복제 범례, `order` 규칙이 빠지므로 줄어야 정상).
- 선택자는 전부 `.dm-day-compare…`. 뷰포트 미디어쿼리 금지(방향은 지금처럼 `ResizeObserver`로 `is-vert` 클래스, 기준 560px).

---

## 4. 검수 항목 (검수자가 그대로 실행)

크기 네 가지: A 1440×900, B 1280×800(둘 다 마우스), C 390×844 `devices['iPhone 13']`, D 360×780 Android(터치, `hasTouch`). 모든 항목은 콘솔 오류 0, `documentElement.scrollWidth <= innerWidth`.

### hero
| # | 확인 | 크기 |
|---|---|---|
| H1 | 로드 후 6초 동안 아무것도 누르지 않으면: 상태 글자 `지금: …`, `[data-board]` 불투명도 0, 조각 보임(A,B 14개 / C,D 6개), 버튼 글자 `정리하기`. 자동으로 모이지 않는다. | A B C D |
| H2 | `[data-hero-toggle]` 탭 → 3.2초 안에 상태 글자 `정리한 뒤: 화면 하나`, 보이는 카드 전부 불투명도 1, 조각 전부 불투명도 0, 버튼 `되돌리기`. | A B C D |
| H3 | `되돌리기` 탭 → 1.2초 안에 H1 상태. 다시 `정리하기` → H2. 3회 반복해도 같다. | A B C D |
| H4 | 정리 모션 시작 0.5초 뒤 다시 탭 → 조각이 제자리로 돌아오고 끝 상태가 H1과 같다(어긋난 조각, 남은 카드 없음). | A C |
| H5 | 조각 위에서 세로로 쓸면 페이지가 스크롤된다. 조각은 끌리지 않는다(`.frag`의 `pointer-events: none`). 마우스로 끌어도 움직이지 않는다. | A C D |
| H6 | 버튼 높이 ≥44px(C,D는 48px), 폭 변화: `정리하기`↔`되돌리기` 전환 때 버튼 왼쪽/오른쪽 끝 이동 0px. | A B C D |
| H7 | 스테이지 아래 끝 ≤ 뷰포트 높이(A ≤900, B ≤800, C ≤844, D ≤780). 버튼은 스크롤 없이 보인다. | A B C D |
| H8 | `reducedMotion: 'reduce'`: 처음 `지금` 정지 화면, 일시정지 버튼 숨김, 탭하면 400ms 안에 정리한 뒤 화면(이동 트윈 없음), 다시 탭하면 지금. | A C |
| H9 | JS 끔: 현황 화면 정지 그림, 버튼 묶음 없음, 글자 `정리한 뒤: 화면 하나`. | A C |
| H10 | 키보드: Tab으로 `정리하기`에 닿고 Enter/Space로 동작, 포커스는 같은 버튼에 남는다. `[data-hero-live]`에 완료 문구가 들어온다. | A |
| H11 | `index.html`에 `Draggable`, `InertiaPlugin`, `ScrambleTextPlugin` 스크립트 없음. `home.js`에 `Draggable`, `scrambleText`, `data-hero-seg`, `data-hero-tip` 문자열 없음. `window.Draggable === undefined`. | - |
| H12 | h1 형광펜이 로드 직후부터 그려져 있다. | A C |

### day-compare
슬롯 세 곳(종합 `[data-day-slot]`, 자동화 `.am-day__slot`, 업무앱 `[data-scenario-slot]`) + 전체 화면 + 포스터.
| # | 확인 | 크기 |
|---|---|---|
| D1 | 잘림 없음: 슬롯 안 모든 요소의 `getBoundingClientRect().bottom` ≤ 슬롯 bottom, `.dk-app__body`의 `scrollHeight === clientHeight`, 슬롯과 조상에 고정 `height` 없음. 동작 줄이기 켬/끔 둘 다. 글꼴 크기 120%(`html{font-size:120%}`)에서도 통과. | A B C D × 슬롯 3 |
| D2 | 슬롯 안에 `input[type=range]`, `__handle`, `__knob`, `__rwrap` 없음. `[role=radiogroup]`은 mini에 정확히 1개, 시간표보다 위. 시간표 아래에는 범례뿐. | A C × 슬롯 3 |
| D3 | 세그먼트 탭/클릭: `다시 짜면` → 1초 안에 now 면 불투명도 0, after 면 1, 루트 `is-after`, 뒤 숫자 색 `--brand`. `지금` → 반대. 터치 탭으로 5회 왕복 모두 성공. | A C D × 슬롯 3 |
| D4 | 스크롤만으로는 상태가 바뀌지 않는다: 자동 한 번(D5) 뒤 슬롯을 지나 위아래로 스크롤해도 상태 그대로. | A C |
| D5 | 자동 한 번: 시간표가 화면에 들어오고 2.5초 안에 after 상태, 그 뒤 10초간 변화 없음. 들어오기 전에 세그먼트를 누르면 자동 실행 없음. | A C |
| D6 | 세로(C, D): 시간 눈금 9~18 열 개 모두 보임, 1시간 간격 44px(±1), 시간표 높이 ≥ 420px, 세그먼트 위 끝~시간표 아래 끝 ≤ 500px. | C D × 슬롯 3 + 전체 |
| D7 | 글자: now 상태에서 빈 블록 0개(세 시나리오, C와 D). after 상태에서 60분 이상인 점선 블록은 모두 글자 있음(세로는 `다른 일`까지 허용). 어떤 블록도 글자가 상자 밖으로 넘치지 않음(`scrollWidth <= clientWidth+1`, 글자 높이 ≤ 블록 높이+1). | A C D × 시나리오 3 |
| D8 | 숫자: 식자재 `5명 → 2명`, `14시간 30분 → 1시간 40분` / 온라인 `5명 → 2명`, `15시간 → 2시간 25분` / 설비 `5명 → 2명`, `13시간 → 1시간 15분`. 바에 노란 `예시 데이터` 보임, 제목 `다시 짠 하루`가 잘리지 않음(D 포함). | A D |
| D9 | 터치 대상: 세그먼트 항목 높이 ≥44px(C, D는 48px). | A C D |
| D10 | 키보드: Tab 한 번에 세그먼트, 좌우 화살표로 전환, 포커스 링 보임. `role=status` 문구가 전환마다 바뀜(자동 실행 때는 비어 있음). | A |
| D11 | `reducedMotion: 'reduce'`: 처음 after 상태, 세그먼트 `다시 짜면` 선택, 전환 때 `clip-path`/`transform` 트윈 없음. | A C |
| D12 | 전체 화면: A, B에서 세그먼트와 시간표 아래 끝이 첫 화면 안. C, D에서 가로 넘침 없음, 예시 세 개 전환 시 현재 상태(now/after) 유지, 표와 숫자가 시나리오와 일치. | A B C D |
| D13 | 포스터: after 블록만, 손잡이 없음, 카드 밖으로 넘침 없음. | A C |
| D14 | 크기: `wc -c demos/day-compare/demo.js demos/day-compare/demo.css` 합 ≤ 61440. | - |
| D15 | 세 페이지 스크립트에 day-compare용 `scrollTrigger` 연결 없음(`setSplit` 호출 0건). | - |
| D16 | JS 끔: 세 슬롯 모두 대체 문구와 `전체 화면으로 열기` 링크만, 빈 공간 없음. | A C |

---

## 5. 파일별 변경 목록

### B1
- `index.html`: 2.2(hero 바 마크업, 팁 삭제, 스크립트 태그 3개 삭제). S4 마크업은 그대로.
- `assets/js/home.js`: 2.3~2.5, 2.7. `initScenario`(575~606행)는 스크롤 연결을 지우고 마운트만: `S.demos.mount('day-compare', slot, { mode: 'mini', scenario: 'food' })`. 머리 주석 갱신.
- `assets/css/home.css`: 2.5, 2.6, 2.7. S4: `.pg-home__day { height: auto }`(424행 `height: 560px`, 431행 삭제), `.pg-home__dayslot { height: auto }`, `.pg-home__dayslot:not(.is-mounted) { min-height: 640px }` + `@media (min-width: 768px)` 380px.
- `SHELL-CONTRACT.md`: 머리말 6행("scroll-link pattern")과 6장 `day-compare extra` 문단을 3.6으로 교체. 6장 "The slot needs a height from page CSS (minis: 520-560)"에 "day-compare는 예외: 높이 없음, 마운트 전 min-height만" 추가. 6b `.dk-free` 설명은 그대로.
- `assets/shared/demo-kit.*`, `assets/js/site.js`, `assets/css/site.css`: 변경 없음(필요해지면 B5가 B1에 요청).

### B5
- `demos/day-compare/demo.js`: 3장 전체. 지울 것: `knob`/`handle`/`side` 생성, `range`/`rwrap`/`ends`, 아래 `vseg`와 `vsegSync`, `wireDrag`/`fromX`/`dragging`/`grab`, `apply()`의 `--v`와 눈금 가리기, `dk.auto` lap, `lastFocus`, 복제 범례, poster의 `--v: 55`. 새로: `__head`(숫자 + 세그먼트), `show()`, 자동 한 번, `role=status`, 세로에서 free 블록 짧은 문구. `fit()`, `stats()`, `numbered()`, `SC`, `figs`의 숫자 부분, 전체 화면의 예시 고르기/표/문단/계산기 링크는 유지.
- `demos/day-compare/demo.css`: 3.2~3.5. 지울 것: `--v` clip, `__handle`/`__knob`/`__side`, `__ctrl`/`__rwrap`/`__rbox`/`__ends`/`__range*`/`__vseg`, `.is-on`, `.is-hid`, `.no-l/.no-r`, `.is-full.is-vert`의 `order` 규칙과 `100svh` 높이 식, `__legend--below`, `height: 100%`/`overflow: hidden`/`flex: 1 1 auto`/`min-height: 150px`. 새로: 자연 높이, 고정 줄 높이(36/44px), 세로 44px/시간.
- `demos/day-compare/index.html`: "이 화면에서 볼 것" 첫 항목 문구(3.5).

### B3 (`automation/`)
- `automation/automation.css` 773~775행: `.am-day__slot`의 `height: 420px`와 `<768` `560px` 삭제, `:not(.is-mounted) { min-height: 380px }` / `<768` `640px`. 배경, 그림자, 모서리는 유지.
- `automation/automation.js` `initScenario`(1048행~): `link`/`drop`/이벤트 4종 리스너/`S.mm.add` 블록 삭제, 마운트만. 8행 머리 주석 갱신.

### B4 (`apps/`)
- `apps/apps.css` 500, 506행: `.pg-apps-scn__slot.is-mounted { height: … }` 두 줄 삭제, `.pg-apps-scn__slot:not(.is-mounted) { min-height: 380px }` / 좁은 화면 `640px`.
- `apps/apps.js` `initScenario`(1009행~): `st`/`drop`/ScrollTrigger 삭제, 마운트만.

### B2 (`homepage/`)
- 변경 없음.

### 작업 순서
1. B5가 day-compare를 먼저 끝낸다(`setSplit` 호환 유지라 페이지가 옛 코드여도 깨지지 않는다).
2. B1, B3, B4가 슬롯 CSS와 스크롤 연결 삭제. B1은 동시에 hero.
3. 검수: 4장 표 전체. 스크린샷은 `node tools/shoot.mjs --out .shots/v3 index.html automation/index.html apps/index.html demos/day-compare/index.html demos/index.html` + 360×780 터치 스크립트.
