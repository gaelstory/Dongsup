# v3 모바일 검수 (손덜 사이트 전체, 터치 에뮬레이션)

검수일 2026-12-02. 기준 커밋 `f7b41b8` ~ `5aaeba6`(검수 도중 종합 hero와 day-compare만 바뀌었고, 나머지 파일은 그대로다).
코드는 고치지 않았고 커밋도 하지 않았다.

## 0. 이번에 다르게 본 것

앞 검수는 390x844 창에 마우스로 봤다. 이번에는 Playwright 기기 설정으로 터치, `pointer: coarse`, `hover: none`, 기기 배율, 모바일 UA를 켜고 손가락 쓸기(CDP `Input.dispatchTouchEvent`)와 `tap`으로만 조작했다.

| 이름 | 설정 | 화면 |
|---|---|---|
| ip13 | `devices['iPhone 13']` | **390x664** (주소창과 아래 막대를 뺀, 실제로 보이는 높이) |
| SE | `devices['iPhone SE (3rd gen)']` | 375x667 |
| And | `devices['Galaxy S24']` | 360x780 |
| 320 | `devices['Galaxy S9+']` | 320x658 |
| land | `devices['iPhone 13 landscape']` | 750x342 (목업은 844x390) |

가장 큰 차이는 높이다. 앞 검수의 844는 휴대폰 유리 전체 높이고, 실제 브라우저에서 보이는 높이는 664 안팎이다. 아래 문제의 절반은 이 180px 차이에서 나온다.
엔진은 Chromium이다(Safari 실기기가 아니다). 터치 스크롤이 안쪽 상자에 먼저 먹히는 동작은 Safari도 같지만, I-5(슬라이더)는 실기기에서 한 번 더 확인할 것.

근거 자료: `/tmp/claude-0/-home-user-Dongsup/91ec7568-002e-5f27-a892-53c86a0d89d0/scratchpad/v3-mobile/` (아래에서 `V3/`로 줄여 쓴다)
- 스크립트: `V3/audit.js`(전 페이지 스크롤 사진과 측정), `robot.js`(안내 점을 손가락으로 따라가기), `trap2.js`, `pass.js`(데모 위 쓸기), `inter.js`(머리줄, 계산기, 신청서, 스테이지), `lapse.js`(첫 화면 시간 경과), `work.js`(목업 메뉴), `misc.js`
- 화면 단위 사진: `V3/out/<기기>/<페이지>-NN.jpg`, 묶음 `V3/out/sheets/<기기>-<페이지>-N.jpg`
- 데모 끝까지 누른 사진: 전체 화면 `V3/out/full/`, 페이지에 심긴 것 `V3/out/mini/`, 묶음 `V3/out/sheets/full-*`, `mini-*`
- 기록: `V3/out/a-*.log`, `w-*.log`(오류, 넘침), `out/full/*.log`, `out/mini/*.txt`, `out/trap-ip13.txt`, `out/trap-se.txt`, `out/pass-*.txt`, `out/inter-*.txt`, `out/work-*.txt`

콘솔 오류, 페이지 오류, 요청 실패: 32개 페이지 x 기기 5종 전부 0건.
문서 가로 넘침: 손덜 6개 페이지와 데모 9개는 320부터 전부 0. 목업 `ongi-bakery`만 넘친다(I-10).

## 1. 판정 (페이지 x 기기)

| 페이지 | ip13 390x664 | SE 375x667 | And 360x780 | 320x658 | land 750x342 | 한 줄 이유 |
|---|---|---|---|---|---|---|
| 종합 `index.html` | **Fix** | **Fix** | **Fix** | **Fix** | Fix | "직접 눌러 보세요" 데모 위에서 손가락 쓸기가 페이지를 못 움직인다(B-1). 데모 무대 660px이 화면에 안 들어간다(I-1) |
| 홈페이지 `homepage/` | Ship | Ship | Ship | Ship | Ship | 스테이지, 넘기기, 필터, 가격 탭 모두 터치로 된다. 첫 화면에 시안이 133px만 보이는 것(I-4)과 필터 줄(I-9)은 고칠 것 |
| 자동화 `automation/` | **Fix** | **Fix** | **Fix** | **Fix** | Fix | 기본 탭 데모에서 쓸기 6번이 0px(B-1). "주문 넣어 보기" 결과 카드가 화면 위로 잘려 나간다(B-2). 320에서 정산 칸 글자 겹침(I-8) |
| 업무앱 `apps/` | **Fix** | **Fix** | **Fix** | **Fix** | Fix | 재고 조회, 결재 요청 휴대폰 위 쓸기가 안쪽에 먼저 먹힌다(B-1). 첫 화면에 조립이 27%만 보인다(I-4) |
| 진단 신청 `request/` | Ship | Ship | Ship | Ship | Ship | 채우기, 빈 제출, 완성 안내 모두 정상. 글자 16px, 칸 48px. 오류 요약이 머리줄 밑에 가려지는 것만 Polish |
| 데모 모음 `demos/` | Ship | Ship | Ship | Ship | Ship | 카드, 링크 정상. 넘침 없음 |
| order-hub (전체) | Ship | Ship | Ship | Ship | Fix | 세로는 6단계 모두 화면 안. 가로 모드는 버튼이 화면 밖(I-3) |
| statement-scan (전체) | Ship | Ship | Ship | **Fix** | Fix | 320에서 [확인하고 저장]이 오른쪽으로 잘린다(I-7) |
| reminder-flow (전체) | Fix | Fix | Fix | Fix | Fix | 손님 휴대폰이 잘린 채 뜨고 아래 버튼 줄을 덮는다(I-6). 다음 버튼이 머리줄 밑이나 화면 아래(I-2) |
| owner-dashboard (전체) | Ship | Ship | Ship | Ship | Fix | 세로는 10단계 모두 화면 안 |
| day-compare (전체) | 보류 | 보류 | 보류 | 보류 | 보류 | 다시 만드는 중. 짧게만 기록(P-12) |
| field-app (전체) | Fix | Fix | Fix | Fix | Fix | 사무실 표 + 휴대폰이 759px로 쌓여 [작업 시작]이 화면 아래(I-2). 손가락 서명은 된다 |
| stock-app (전체) | Fix | Fix | Fix | Fix | Fix | 814px. 다음 버튼이 위 표(-33px)와 아래 휴대폰(942px)을 오간다(I-2) |
| approval-app (전체) | Ship | Ship | Ship | Ship | Fix | 세로는 14단계 모두 화면 안 |
| followup-board (전체) | Ship | Ship | Ship | Ship | Fix | 세로는 11단계 정상, 버튼으로 옮기기 가능 |
| 목업 17개 `work/*` | Ship 16, Fix 1 | 같음 | (320으로 대신) | Fix 1 | Ship | 첫 화면, 메뉴, 스크롤 모두 됨. `ongi-bakery` 320에서 가로 넘침 30px(I-10). 나머지는 Polish |

건수: **Blocking 2, Important 10, Polish 14**.

## 2. 문제 목록

### Blocking

**B-1. 페이지에 심긴 데모 위에서 손가락으로 쓸면 페이지가 안 내려간다** / 담당 **B1**(키트) + **B5**, **B6**(데모 CSS) + 높이는 **B1/B3/B4**
- 기기: 다섯 종 전부.
- 무슨 일: v2에서 `overscroll-behavior: contain`은 지웠지만 데모 안에 세로 스크롤 상자가 남아 있다. 손가락이 그 위에 닿으면 안쪽이 먼저 끝까지 굴러가고, 그 쓸기 동안은 페이지가 한 픽셀도 안 움직인다. 휴대폰에서는 데모가 화면을 거의 다 채워서(머리줄 46 + 데모 520~568 + 아래 신청 띠 65) 손가락을 둘 다른 자리가 없다.
- 측정 1, 엄지 자리(가로 가운데, y 520 → 280, 240px)에서 같은 쓸기를 되풀이해 데모를 지나가는 데 든 횟수(`V3/out/pass-*.txt`, `pass.js` 출력). 빈 구간이면 2번이면 된다.

| 데모 | ip13 | SE | And | 320 | 쓸기마다 페이지가 움직인 거리(가장 나쁜 기기) |
|---|---|---|---|---|---|
| 자동화 S2 주문과 재고(기본 탭) | **8** | **8** | **8** | **8** | 0, 0, 0, 0, 0, 0, 225, 225 (손가락 1,440px 동안 0) |
| 종합 S6 주문 화면(기본) | 3 | **8** | 3 | **8** | 270, 0, 0, 0, 0, 0, 0, 225 |
| 종합 S6 접수 앱 | 4 | 4 | 3 | 3 | 0, 0, 225, 225 |
| 종합 S6 사장님 현황 | 3 | 3 | 3 | 3 | 0, 225, 299 |
| 자동화 S2 서류 입력 | 3 | 4 | 4 | 3 | 0, 0, 225, 225 |
| 자동화 S2 고객 안내 | 4 | 3 | 3 | 3 | 0, 0, 225, 225 |
| 자동화 S2 사장님 현황 | 3 | 3 | 3 | 3 | 0, 225, 289 |
| 업무앱 S2 재고 조회 | 3 | 3 | 3 | 3 | 0, 291, 264 |
| 업무앱 S2 결재 요청 | 3 | 3 | 3 | 3 | 0, 225, 225 |
| 업무앱 S2 현장 접수(첫 화면 상태) | 2 | 2 | 2 | 2 | 225, 225 (정상) |

- 측정 2, 데모 면을 15칸으로 나눠 한 칸씩 쓸어 본 것(`V3/out/trap-ip13.txt`, `trap-se.txt`): 한 번에 페이지가 움직인 칸이 종합 사장님 현황 3/15, 자동화 사장님 현황 3/15, 업무앱 재고 조회 3/15, 종합 접수 앱 6/15, 자동화 고객 안내 6/15, 종합 주문 9/15.
  안쪽 상자가 넘치는 양이 4px, 24px, 25px뿐인데도 첫 쓸기가 통째로 먹힌다(접수 앱 `dk-phone__view 314/440`, 접수 뒤 `314/338`, 사장님 현황 `dk-app__body 447/472`).
- 사진: `V3/out/trap/home-order-ip13-t0.jpg`, `V3/out/trap/am-order-ip13-t0.jpg`, `V3/out/trap/home-dash-ip13-t0.jpg`, `V3/out/trap/ap-stock-ip13-t0.jpg`.
- 원인(코드):
  - `assets/shared/demo-kit.css:64` `.dk-app__body, .dk-win__body { overflow: auto; }`, `:128` `.dk-phone__view { overflow-y: auto; }`
  - `demos/order-hub/demo.css:76`(`__box`, 보이는 170~218px / 내용 578px), `demos/reminder-flow/demo.css:52`(`__box` 303/398), `demos/owner-dashboard/demo.css:119, 217`, `demos/stock-app/demo.css:102`(`__sbody` 370/420), `demos/statement-scan/demo.css:95`
  - 슬롯 높이를 고정해 내용이 넘치게 만든 곳: `assets/css/home.css:446`(`.pg-home__demostage { height: 660px }`), `automation/automation.css:730`(`.am-task__slot { height: 520px }`), `apps/apps.css:378`(`560px`)
- 고칠 값(미니 모드에서는 "데모 안에서 세로로 굴러가는 상자"를 없앤다):
  1. 키트: `.demo-slot[data-mode="mini"] .dk-app__body, .demo-slot[data-mode="mini"] .dk-win__body { overflow: visible; }` 그리고 창 틀(`.dk-app`, `.dk-win`)은 `height: auto`. 휴대폰 그림(`.dk-phone__view`)은 그림 높이가 고정이라 못 늘리므로, 미니에서는 화면 하나에 들어가는 내용만 싣는다(접수 양식은 칸 4개까지, 재고 상세는 "최근 출고" 접기). 내용이 꼭 넘쳐야 하는 화면은 `touch-action: pan-x`를 주지 말고, 넘침이 40px 아래면 `overflow: hidden`으로 바꾼다(4px, 24px짜리 스크롤은 쓸모가 없고 쓸기만 먹는다).
  2. order-hub, reminder-flow 미니: 목록 상자를 `overflow: visible; max-height: none`으로 풀고 줄 수를 제한한다(미니는 최근 4줄, 새 주문이 들어오면 맨 아래 줄을 뺀다). owner-dashboard 미니는 v2 P1대로 비용 블록을 접어 472px 내용을 447px 안으로.
  3. 페이지: 슬롯에 고정 `height` 대신 `min-height`를 쓰고 내용 높이를 따르게 한다(`home.css:446`, `automation.css:730`, `apps.css:378`).
- 고친 뒤 확인: `node pass.js ip13`(그리고 se, and360, w320)에서 모든 줄이 "needed 2 (ideal 2)", `trap2.js` 출력이 모두 `FREE 15/15`.

**B-2. 자동화 첫 화면 "주문 넣어 보기": 누른 결과가 화면 밖에서 일어나고, 영수증이 머리줄에 잘린다** / 담당 **B3**
- 기기: ip13, SE, And, 320(세로 전부. 스테이지가 화면보다 길다).
- 무슨 일: 스테이지 높이 696px, 화면에서 쓸 수 있는 높이는 664 - 46 - 65 = 553px(And 780에서도 669px로 모자란다). [주문 넣어 보기]는 스테이지 맨 아래에 있어서 누르는 순간 화면에는 3 출고, 4 고객 안내, 5 정산만 보인다. 방금 넣은 주문은 맨 위 1 주문 칸에서 출발하는데 그 칸은 화면 위에 있다. 끝나고 나오는 "내 주문 영수증"은 스테이지 맨 위(`top: 16px`)에 뜬다.
- 측정(`V3/out/inter-automation-ip13.txt`, `-se.txt`): 영수증 `y = -184`, 높이 274px(ip13), `y = -149`(SE). 화면에는 아래쪽 90px, 곧 "이 흐름을 우리 회사 일로 만들기" 버튼만 머리줄 바로 밑에 걸려 보이고 제목과 네 줄 변화는 안 보인다.
- 사진: `V3/out/sheets/inter-automation-ip13-a.jpg`(넣기 전후), `V3/out/sheets/inter-automation-ip13-b.jpg` 첫 칸과 둘째 칸(영수증이 머리줄 밑으로 잘린 모습), 원본 `V3/out/inter/automation-ip13-04-approved.jpg`, `-05-receipt.jpg`.
- 앞 검수가 놓친 이유: 844 높이에서는 쓸 수 있는 높이가 796px이라 696px 스테이지가 한 화면에 들어온다.
- 원인: `automation/automation.css:542` `.am-receipt { position: absolute; top: var(--sp-4); }`(959px 이하), 조작 버튼이 스테이지 끝에 있는 배치.
- 고칠 값(959px 이하):
  1. [넣기]를 누르면 `stage.scrollIntoView({ block: 'start' })`(줄인 모션이면 `behavior: 'auto'`)로 스테이지 머리를 머리줄 밑에 맞춘다. `scroll-margin-top: calc(var(--header-h) + 8px)`.
  2. 주문 꾸러미가 다음 칸으로 넘어갈 때 그 칸이 화면 밖이면 `scrollIntoView({ block: 'nearest' })`로 따라간다(사용자가 손으로 스크롤하면 그 뒤로는 따라가지 않는다).
  3. 영수증은 `position: fixed; left: 16px; right: 16px; bottom: calc(var(--dock-offset) + 12px)`의 아래 시트로 띄우거나, 뜬 직후 `receipt.scrollIntoView({ block: 'center' })`.
  4. [주문 넣어 보기]와 멈춤 버튼을 스테이지 맨 위(모드 세그먼트 아래)로 올리면 1, 2가 한 번에 풀린다.
- 확인: ip13에서 [넣기] 뒤 5초 동안 `#1042` 꾸러미가 있는 칸이 늘 46~599px 안, 영수증 `top >= 46`이고 `bottom <= 599`.

### Important

**I-1. 페이지에 심긴 데모가 머리줄과 아래 신청 띠 사이에 안 들어간다** / **B1**(종합, 셸), **B3**, **B4**
- 기기: ip13, SE, 320(높이 658~667). And(780)는 들어간다.
- 측정: 쓸 수 있는 높이 = 화면 - 머리줄 - 신청 띠. 머리줄이 접혔을 때 46px, 위로 조금만 쓸면 98px로 다시 펴진다(`V3/out/inter-shell-ip13.txt`: "after 1 swipe up headerBottom 98"). 신청 띠 65px.
  - ip13: 553px(접힘) / 501px(펴짐). SE: 556 / 504.
  - 종합 S6: 무대 660px, 슬롯 568px. 자동화 S2: 슬롯 520px(무대는 더 큼). 업무앱 S2: 슬롯 560px(`V3/out/inter-apps-ip13.txt` "slotH 560, avail 553").
- 결과: 데모 위쪽 조작부와 아래쪽 버튼이 한 화면에 같이 안 보인다. 종합 사장님 현황에서 [닫기]가 y 560~604로 신청 띠(599) 밑에 걸리고(`V3/out/mini/home-dash-ip13.txt` 1번 줄), [석 달]은 y -103, [처음부터 다시]는 y 803. 자동화 고객 안내의 [시간 넘기기]는 y 60~104로 펴진 머리줄(98) 밑이다(`V3/out/mini/am-remind-ip13.txt` 2, 6번 줄).
- 사진: `V3/out/sheets/mini-home-dash-ip13-0.jpg`, `V3/out/sheets/mini-am-remind-ip13-0.jpg`.
- 고칠 값: (가) 767px 이하에서 미니 슬롯 높이를 `min(지금 값, calc(100svh - 46px - 65px - 24px))`로(B-1의 3번과 같이 고친다). (나) 데모나 스테이지에 손이 닿아 있는 동안에는 머리줄을 다시 펴지 않는다: `site.js:521~525`에서 `document.activeElement`나 마지막 `pointerdown`이 `.demo-slot, .stage` 안이면 `is-collapsed`를 유지. (다) 데모가 화면 가운데 있을 때 신청 띠를 내린다(`.dock.is-on` 해제 조건에 "보이는 `.demo-slot`이 화면의 60% 이상" 추가).

**I-2. 전체 화면 데모: 다음에 누를 곳이 화면 밖으로 오간다** / **B6**(field-app, stock-app), **B5**(reminder-flow, statement-scan), 공통 처리는 **B1** 키트
- 기기: ip13, SE, And, 320.
- 측정(`V3/out/full/*.log`): 데모 높이가 화면을 넘는다. stock-app 814px, field-app 759px, reminder-flow 1,003~1,024px, statement-scan 963px(나머지 다섯은 480px).
  - stock-app ip13: [요청 보내기](아래 휴대폰) → [준비 시작], [출고 처리](위 사무실 표, y = -33으로 화면 위) → [내 요청](y = 942로 화면 아래).
  - field-app ip13, SE: [작업 시작] y 684~732(화면 664).
  - reminder-flow SE, 320: [시간 넘기기] y 60~104가 머리줄(90px) 밑, [확인했어요] y 641~689.
- 안내 점은 화면 밖에서 깜빡이고 페이지는 따라가지 않는다. 사용자는 위아래로 찾아다녀야 한다(v2 P2가 그대로 남았다).
- 사진: `V3/out/sheets/full-stock-app-ip13-0.jpg`, `full-field-app-ip13-0.jpg`, `full-reminder-flow-ip13-0.jpg`.
- 원인: `assets/shared/demo-kit.css:487~492`의 높이 제한이 "길어도 되는 데모"(`.dk-free`, 쌓인 배치)에는 안 걸린다. `demo-kit.js:280~291` `dk.hint()`는 점만 붙인다.
- 고칠 값: `dk.hint(el)` 끝에 "전체 화면(`.dk-page`)이고 대상이 화면 밖이면" `el.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' })`. 머리줄에 안 가리게 `.dk-page .dk-hinted { scroll-margin: 110px 0 24px; }`. 사용자가 방금 손으로 스크롤했으면(600ms 안) 건너뛴다. 미니에서는 하지 않는다(페이지를 끌고 가면 안 된다).
  stock-app과 field-app은 767px 이하에서 사무실 표를 휴대폰 위의 낮은 띠(2줄, 120px)로 줄이면 한 화면에 둘이 들어온다(업무앱 페이지의 한 쌍 배치가 이미 그렇게 한다).

**I-3. 가로 모드에서 데모를 쓸 수 없다** / **B1**
- 기기: land 750x342(전체 화면 데모 9개, 페이지에 심긴 데모 전부).
- 측정: 전체 화면 데모 높이는 최소 480px로 고정(`demo-kit.css:487` `max(480px, 100svh - 190px)`)인데 머리줄(90px)을 빼면 보이는 높이가 252px. approval-app 14단계 중 13단계, owner-dashboard 10단계 중 6단계에서 다음 버튼이 화면 밖(`V3/out/full/approval-app-land.log`, `owner-dashboard-land.log`). 서비스 페이지는 머리줄 46~98 + 신청 띠 65로 342px의 33~48%가 고정 막대다.
- 사진: `V3/out/sheets/full-approval-app-land-0.jpg`, `V3/out/sheets/land-mix1.jpg`.
- 고칠 값: `@media (orientation: landscape) and (max-height: 480px)`에서 (가) `.dock { display: none; }`(머리줄 신청 버튼이 남는다), (나) `.site-header`와 `.dk-top`을 `position: static`으로, (다) `.dk-page { --dk-full-h: max(300px, calc(100svh - 24px)); }`, (라) 데모 안내문("체험용 화면입니다" 59px)을 한 줄로.

**I-4. 실제 휴대폰 높이에서는 첫 화면에 대표 효과가 거의 안 보인다(9.4)** / **B4**, **B2**, **B3**
- 기기: ip13(664), SE(667). And(780)는 조금 낫다.
- 측정(`lapse.js`): 스테이지 시작 y와 첫 화면에 보이는 양.
  - 업무앱: y = 481, 스테이지 684px 중 **183px(27%)**. 세그먼트 줄과 종이 윗부분만 보이고 조립은 접힌 아래(`V3/out/lapse/apps-ip13-a5000.jpg`).
  - 홈페이지: y = 531, 373px 중 **133px(36%)**. 주소 줄과 시안 윗단만(`V3/out/lapse/homepage-ip13-a5000.jpg`).
  - 자동화: y = 417, 696px 중 **247px(35%)**. 1 주문, 2 재고 칸의 위쪽만(`V3/out/lapse/automation-ip13-a5000.jpg`).
  - 종합: y = 320, 432px 중 344px(80%). 통과.
- v2 R4 B-3 "390에서 조립이 첫 화면 안"은 844 높이에서만 참이다.
- 스크롤해서 들어가면 조립은 정상으로 돈다(`V3/out/sheets/lapse-apps-ip13-b.jpg`).
- 고칠 값(767px 이하): 제목을 두 줄로(`font-size: min(var(--fs-display), 9.2vw)`, 지금 세 줄 126px), 가격 각주(`.note`)를 스테이지 아래로, 설명 문단을 두 줄로 줄이거나 스테이지 아래로 내린다. 업무앱은 "앱 직접 눌러 보기" 링크를 버튼 줄에서 빼고 세그먼트가 그 역할을 하게 한다. 목표: 스테이지 시작 y <= 360(664 화면에서 300px 넘게 보임).

**I-5. 계산기 슬라이더: 세로로 스크롤하려고 지나가다 값이 바뀐다** / **B1**
- 기기: ip13, SE(Chromium 터치). 실기기에서 다시 확인할 것.
- 측정(`V3/out/inter-calc-ip13.txt`): 슬라이더 줄(358x44px, 화면 폭 전체) 위에서 시작해 위로 150px 쓸었더니 페이지는 171px 내려가고 "반복 업무를 하는 사람" 값이 **25 → 41**로 바뀌었다. 가로로 끄는 조작(+120px → 7에서 25)과 [+] 두 번(5 → 7)은 정상.
- 계산기 한 화면에 44px짜리 폭 전체 슬라이더가 4~5줄이라 엄지가 지나갈 때마다 숫자가 튄다. 방금 넣은 값이 조용히 바뀌는 것이 문제다.
- 원인: `assets/css/site.css:1247~1248` `.calc__range`(터치에서 높이 44px), `assets/js/calc.js:311` 범위 입력 처리에 스크롤 취소가 없다.
- 고칠 값: `calc.js`에서 `pointerdown` 때 값을 적어 두고 `pointercancel`(브라우저가 세로 스크롤로 가져간 경우)에 되돌린다.
  ```js
  rg.addEventListener('pointerdown', function () { rg._v0 = rg.value; });
  rg.addEventListener('pointercancel', function () { if (rg._v0 != null) { rg.value = rg._v0; rg.dispatchEvent(new Event('input', { bubbles: true })); } });
  ```
  CSS에는 `.calc__range { touch-action: pan-y; }`를 명시한다.

**I-6. reminder-flow: 손님 휴대폰이 잘린 채로 뜨고 아래 버튼 줄을 덮는다** / **B5**
- 기기: 전체 화면 ip13, SE, 320 + 자동화 S2 "고객 안내" 탭.
- 무슨 일: 예약표 위로 올라오는 손님 휴대폰이 틀 없이 가운데 토막만 보이고(위아래가 잘린 회색 판), [확인했어요 / 변경할게요] 줄이 [예약 한 줄 더하기] 버튼 줄 위에 겹친다. 자동화 페이지에서는 [확인했어요]가 y = 891로 스테이지 아래 끝(903)에 걸려 `CLIPPED_BY stage am-task__stage`(`V3/out/mini/am-remind-ip13.txt` 3번 줄).
- 사진: `V3/out/sheets/full-reminder-flow-ip13-1.jpg` 둘째 칸(버튼 줄 겹침)과 셋째 칸(틀 없는 토막), `V3/out/sheets/mini-am-remind-ip13-1.jpg` 첫 칸.
- 원인: `demos/reminder-flow/demo.css:113~132` `.dm-reminder-flow__phone`과 `:132` `.dk-phone--fit { height: calc(100% + 120px); }`("끝을 넘겨 달리게" 한 값).
- 고칠 값: 560px 아래 컨테이너에서는 휴대폰 그림을 쓰지 말고 말풍선 2개 + 버튼 줄만 있는 아래 시트로 바꾼다(높이 `auto`, `max-height: 70%`, `bottom`은 버튼 줄 높이 68px 위). 버튼 줄을 덮지 않는다.

**I-7. statement-scan 320: [확인하고 저장]이 오른쪽으로 잘린다** / **B5**
- 기기: 320(전체 화면과 자동화 S2 "서류 입력" 미니 둘 다).
- 측정(`V3/out/full/statement-scan-w320.log`): 버튼 112x44가 x = 207에서 시작, 틀 안쪽 끝은 x = 288. `CLIPPED_BY dk-app ... ovY=clip` 3번. 화면에는 "확인하고 저", "저장했습니"까지만 보인다. 미니에서도 `clip 1`(`V3/out/mini/am-scan-w320.txt`).
- 사진: `V3/out/sheets/full-statement-scan-w320-0.jpg`(다섯 칸 모두 아래 오른쪽).
- 원인: `demos/statement-scan/demo.css:140` `.dm-statement-scan__foot { display: flex; justify-content: space-between; }`에 줄바꿈이 없다(합계 + 되돌리기 + 저장 = 300px 넘음).
- 고칠 값: `.dm-statement-scan__foot { flex-wrap: wrap; }`, 저장 버튼에 `flex: 1 1 100%`(360px 아래 컨테이너), 합계와 되돌리기는 첫 줄.

**I-8. 자동화 첫 화면 320: 정산 칸 글자가 겹치고 숫자와 말풍선이 넘친다** / **B3**
- 기기: 320.
- 측정(`V3/out/w320/automation.json`): `.am-st--settle .am-fig--won` "2,242,000원" 내용 117px / 칸 98px(오른쪽 칸 "사람 손이 간 횟수"에 닿음). 고객 안내 말풍선 내용 95px / 82px이고 `.am-screen`에 위아래 10px씩 잘림("주문하신" 윗줄과 "5512-0937-11" 끝). "5 정산" 이름표와 "오늘 매출"이 한 자리에 겹쳐 "정산오늘 매출"로 읽힌다.
- 사진: `V3/out/sheets/w320-automation-0.jpg` 둘째 칸.
- 원인: `automation/automation.css:491` `.am-st--settle .am-kicker { position: absolute; top: var(--sp-5); right: var(--sp-3); }`가 좁은 칸에서 제목과 겹친다. 숫자 글자 크기 고정.
- 고칠 값(359px 이하): `.am-kicker`를 `position: static`으로 제목 아래 줄에, `.am-fig--won { font-size: var(--fs-h3); }`, 말풍선은 `-webkit-line-clamp: 4` 또는 송장 번호를 다음 줄로.

**I-9. 가로로 미는 선택 줄에서 뒤쪽 선택지가 안 보인다** / **B1**(종합), **B3**, **B2**
- 기기: ip13, SE, And, 320.
- 측정:
  - 종합 S6 데모 고르기: 셋째 "사장님 현황 화면"이 x = 392에서 시작(화면 390 밖), 둘째는 x 220~392로 오른쪽이 잘림(`V3/out/mini/home-dash-ip13.txt` prep 줄). 줄 폭 358 / 내용 520.
  - 자동화 S2 탭: 넷째 "사장님 현황"이 x 321~428로 반쯤 잘림. 이 줄에는 흐림 표시도 없다(`automation.css:745`, `.fade-r` 없음). 344 / 428.
  - 홈페이지 시안 필터: 6개 중 3개(전문직, 브랜드, 쇼핑)가 화면 밖(x 366, 527, 688). 358 / 800.
- 사진: `V3/out/sheets/ip13-home-3.jpg` 둘째 칸, `V3/out/sheets/ip13-automation-0.jpg` 셋째 칸, `V3/out/sheets/inter-homepage-ip13-a.jpg` 넷째 칸.
- 고칠 값: 종합 S6은 이름을 줄여 세 칸을 한 줄에 넣는다("주문 화면", "접수 앱", "사장님 현황": 각 110px). 자동화 탭은 네 개를 2x2 격자로(탭 제목만 14px, 칸 48px) 하거나 `.seg-scroll.fade-r`을 쓴다. 홈페이지 필터는 두 줄로 감싼다(`flex-wrap: wrap`, 칩 모양).

**I-10. 목업 `ongi-bakery`: 320에서 가로로 30px 넘친다** / **B7**
- 기기: 320(문서 폭 350 / 320). 390에서도 1px(391).
- 측정(`ov.js` 출력): `figure.recipe` right = 344(폭 369), `.stamp__intro`와 그 안 `h2`, `p` right = 330(폭 310), `.coupon` right = 338(폭 326). 390에서는 `figure.recipe` right = 409(기울인 그림이 문서 폭을 1px 늘림).
- 원인: `work/ongi-bakery/style.css:434`(`.recipe`), `:467`(`.stamp__intro`), `:470`(`.coupon`), `:584`(`.recipe { transform: rotate(-1.2deg); margin: 0 var(--sp-2); }`).
- 고칠 값: 그 섹션 감싸는 요소에 `overflow-x: clip`, `.stamp__intro, .coupon { max-width: 100%; min-width: 0; }`, `.recipe { width: auto; max-width: calc(100% - 2 * var(--sp-2)); }`.

### Polish

| # | 무엇 (기기, 측정, 사진) | 원인과 고칠 값 | 담당 |
|---|---|---|---|
| P-1 | 신청서를 비운 채 제출하면 오류 요약 상자가 머리줄 밑에 가려진다. ip13: 요약 `y = -54`, 머리줄 아래 끝 98, 초점은 첫 칸(y = 273). 요약의 마지막 줄만 보인다(`V3/out/sheets/inter-request-ip13-a.jpg` 셋째 칸) | 요약 상자에 `scroll-margin-top: calc(var(--header-h) + 16px)`를 주고 제출 실패 때 요약으로 `scrollIntoView({ block: 'start' })` 한 뒤 초점 | B1 |
| P-2 | 전체 화면 데모 첫 화면에서 주 버튼이 화면 끝에 걸린다. 슬롯 시작 y = 198(머리줄 90 + 안내문 59 + 여백), 높이 480 → 아래 끝 678 > 664. order-hub [주문 1건 들어오게 하기] y 622~666 | `demo-kit.css:487`의 최소 높이 480px이 664 화면의 남는 높이(664 - 222 = 442px)보다 크다. 767px 이하에서 안내문을 한 줄로(약 32px) 줄이고 `.dk-page` 위쪽 여백 `--sp-7` → `--sp-4`, 최소값을 `max(420px, …)`로 | B1 |
| P-3 | 휴대폰 그림 왼쪽 16~20px 띠(`__edge`, `touch-action: none`)에서는 쓸기 8번에도 아무것도 안 움직인다(`V3/out/trap-ip13.txt` "DEAD ... dm-field-app__edge", stock, approval 동일) | 뒤로 밀기 손잡이를 `touch-action: pan-y`로 바꾸고 가로 이동이 12px 넘을 때만 잡는다(`field-app/demo.css:18`, `stock-app/demo.css:19`, `approval-app/demo.css:25`) | B6 |
| P-4 | 제목과 문단 끝의 어색한 줄바꿈. 390: 종합 S3 제목 "따로 맡기셔도, 한 / 번에 맡기셔도 됩니다"(`V3/out/sheets/ip13-home-0.jpg` 넷째 칸). 375: 종합 설명 끝 "일을 할 / 수 있습니다."(`V3/out/sheets/se-first-4s.jpg`). 320: 가정 표 칸 끝 한두 글자 줄 8곳, "계산 결과 담아 무료 진단 / 신청" 버튼 두 줄 | `index.html:224` 제목을 `따로 맡기셔도, <span class="nb">한 번에</span> 맡기셔도 됩니다`(`.nb { white-space: nowrap }`). 가정 표는 359px 아래에서 "지금" 칸을 `min-width: 4.5em`. 긴 버튼 글자는 320에서 "결과 담아 진단 신청" | B1 |
| P-5 | 종합 S3: 멈춤 버튼이 혼자 떠 있고 위아래로 150~180px 빈 구간이 생긴다(`V3/out/sheets/ip13-home-1.jpg` 둘째 칸). 체크 목록 아래도 170px 빔(`ip13-home-0.jpg` 넷째 칸). 업무앱 "고객 관리 보드 눌러 보기" 아래 180px 빔(`ip13-apps-1.jpg` 셋째 칸) | `home.css:399` `.svc__pause { order: 4 }`를 그림 줄 옆(제목 줄 오른쪽)으로. 767px 이하에서 `--section` 간격이 겹치는 곳은 `section--flush-top` | B1, B4 |
| P-6 | 목업의 "컨셉 시안 · 손덜" 표지(140x44, 왼쪽 아래 고정)가 첫 화면의 주 버튼을 가린다. 이음 건축 주황 버튼, 밑줄 학원 "테스트 신청", 헤비클럽 본문 한 줄(`V3/out/sheets/work-first-1.jpg` 첫 칸과 셋째 칸, `work-scroll-0.jpg`) | `assets/shared/concept-badge.js:15`: 600px 아래에서는 글자를 접고 44x44 표시만(누르면 펼침), 또는 스크롤이 시작되면 접기 | B1 |
| P-7 | 목업 메뉴가 열린 채로 뒤 페이지가 스크롤된다(쓸기 한 번에 251~328px): ddak-saas, haeon-systems, ieum-architects, kkoribyeol, salon-miru, sawol-flower, sem-tax, seorijae(`V3/out/work-ip13.txt` "pageScrollBehindMenu") | 메뉴가 열릴 때 `document.documentElement.style.overflow = 'hidden'`(닫을 때 복구). 나머지 9개는 이미 0 | B7 |
| P-8 | `kkoribyeol`: 첫 화면 가운데의 공(48px, `touch-action: none`)이 엄지 자리(y 524)에 있어 거기서 시작한 쓸기가 0px. SE에서는 첫 두 번이 0(`work2.js` 출력 "0,0,385,770") | 공에 `touch-action: pan-y`를 주고 가로로 12px 넘게 끌 때만 잡기 | B7 |
| P-9 | 목업의 작은 글자와 좁은 누름 영역. ddak-saas: 12px 127곳, 13px 96곳, 높이 37~40px짜리 줄 45개. sem-tax: 12px 89곳. seorijae: 12px 51곳(탭 이름 포함). padosori-fest: 13px 46곳. teum-perfume "향 고르기" 102x40(`V3/out/ip13/work_*.json`의 `small`, `tap`) | 표 숫자와 탭 이름은 13px 이상, 누르는 줄은 44px 이상. ddak-saas 거래 줄 `min-height: 44px` | B7 |
| P-10 | 푸터 링크 폭이 44px 아래: "가격" 25x44, "업무앱" 37x44. 로고 72x28. 본문 링크 "전체 화면으로 열기" 107x22(자동화), "자동화 시스템 가격 보기" 154x27(업무앱) | 푸터 `li > a { min-width: 44px; }`, 혼자 서는 링크(`.link`가 문단의 유일한 내용일 때)에 `display: inline-block; padding-block: 11px` | B1, B3, B4 |
| P-11 | 종합 hero(새 [정리하기] 버튼, 다시 만드는 중이라 짧게): 버튼 128x48, 누르면 현황판으로 바뀌고 스테이지 위 쓸기는 정상(167px). 다만 664 높이에서 현황판 아랫줄(미수금, 알림)이 접힌 아래, "배송 출발…"과 320의 "대…"가 말줄임, 상태 글자 "정리한 뒤: 화면 하나로 …"가 잘림(`V3/out/sheets/misc-hero.jpg`) | 현황판 카드를 좁은 폭에서 1열로, 상태 글자는 두 줄 허용 | B1 |
| P-12 | day-compare(다시 만드는 중이라 짧게): 전체 화면 높이 1,714~1,989px, 안내 점이 y 838, 1,225, -822로 화면 밖을 오간다. 가로 모드에서 손잡이 누름 영역 36x36, 같은 손잡이에서 8번 맴돎(`V3/out/full/day-compare-*.log`). 페이지에 심긴 "다시 짠 하루" 슬롯의 쓸기는 이번에 재지 않았다 | 새 설계에서 I-2의 `scrollIntoView`와 44px 손잡이를 지킬 것 | B5 |
| P-13 | 자동화 [손으로 할 때]: 노란 딱지가 값과 버튼에 걸친다("재고표 열어서 빼기"가 도라지청 14병 줄, "송장 번호 복사해 붙이기"가 [출고 승인] 아래 끝)(`V3/out/sheets/inter-automation-ip13-b.jpg` 셋째, 넷째 칸) | 딱지를 칸 바깥 아래로 8px 더 내리거나 칸 `padding-bottom`을 딱지 높이만큼 | B3 |
| P-14 | 320에서 데모 창 제목이 말줄임: "통합 주…", "다시 짠 하루 (…"(`V3/out/sheets/w320-automation-0.jpg` 셋째, 다섯째 칸). statement-scan 종이 그림 안 글자 9~13px 35곳(그림이라 본문은 아니지만 "확인 필요" 칸 숫자는 읽혀야 한다) | 제목 줄에서 멈춤 버튼과 `예시 데이터` 표지를 둘째 줄로 내리거나 표지를 `예시`로 줄인다. 확대된 칸 숫자는 14px 이상 | B5 |

## 3. 담당별 목록

| 담당 | 문제 번호 |
|---|---|
| **B1** 셸, 종합, 신청, 키트 | B-1(키트 `demo-kit.css:64, 128`과 종합 `home.css:446`), I-1(종합 무대 높이, 머리줄 다시 펴짐, 신청 띠), I-2(`dk.hint` 따라가기), I-3, I-5, I-9(종합 S6 선택 줄), P-1, P-2, P-4, P-5(종합), P-6, P-10(푸터), P-11 |
| **B2** 홈페이지 | I-4(첫 화면 시안 133px), I-9(시안 필터) |
| **B3** 자동화 | B-1(`automation.css:730` 슬롯 높이), B-2, I-1, I-4, I-8, I-9(S2 탭), P-10(본문 링크), P-13 |
| **B4** 업무앱 | B-1(`apps.css:378` 슬롯 높이), I-1, I-4, P-5(빈 구간), P-10(본문 링크) |
| **B5** order-hub, statement-scan, reminder-flow, owner-dashboard, day-compare | B-1(order-hub `demo.css:76`, reminder-flow `:52`, owner-dashboard `:119, 217`, statement-scan `:95`), I-2(reminder-flow, statement-scan), I-6, I-7, P-12, P-14 |
| **B6** field-app, stock-app, approval-app, followup-board | B-1(stock-app `demo.css:102`, 휴대폰 화면 내용 줄이기), I-2(field-app, stock-app), P-3 |
| **B7** 목업 `work/*` | I-10(ongi-bakery), P-7, P-8(kkoribyeol), P-9(ddak-saas, sem-tax, seorijae, padosori-fest, teum-perfume) |

## 4. 통과한 것 (다시 볼 필요 없음)

- 문서 가로 스크롤: 손덜 6개 페이지와 데모 9개, 320~390과 가로 모드 모두 0.
- 본문 글자 크기: 손덜 페이지 전부 14px 이상(14, 16, 17, 18px). 입력 칸 16px(iOS 확대 없음).
- 터치로 되는 것: 머리줄 탭 4개(46px), 신청 띠(전화 48x48, 신청 302x48), FAQ(줄 64~83px), 개인정보 창(ip13 599px / 664, SE 619 / 667, 닫기 버튼 보임), 홈페이지 스테이지 이전, 다음, 멈춤(48x48), 연타 4번, 가로 쓸기, 시안 눌러 열기, 더 보기, 가격 탭 3개, 자동화 주문 넣기 시트(칸 48px), 계산기 [+], 가로 끌기, 직접 입력, 신청서 전체.
- 데모 9개 모두 손가락만으로 끝(처음부터 다시)까지 간다. field-app 손가락 서명 정상(268x120 칸, 한 획에 "서명 받음", 건너뛰기 버튼 119x48).
- 스테이지 위 쓸기: 종합 hero, 홈페이지, 자동화 hero, 업무앱 한 쌍은 15/15 칸 통과. 업무앱 hero는 10/15(휴대폰 화면 `dk-phone__view 246/440` 위 5칸이 쓸기 2~3번, B-1과 같은 원인이니 같이 고칠 것).
- 목업 17개: 콘솔 오류 0, 메뉴 열고 닫기 정상(haeon, ieum 포함 다시 확인), 메뉴 줄 44px 이상(supmeong-stay 한 줄만 16px).
