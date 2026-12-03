# PLAN-v4-pastel: 숲멍 스테이를 밝은 파스텔로 다시 칠하기

대상: `work/supmeong-stay/` 한 곳. `PLAN-v4-photo.md` 1장(구조, 문구, 동작)과 3.1(사진 9장의 파일 이름, 비율, 쓰는 곳), 3.3(가공 규격), 6장(확인 화면)은 그대로 두고, **사진의 분위기와 색 토큰, 사진 위 글자 처리만** 이 문서로 바꾼다. 이 문서와 PLAN-v4-photo가 다르면 이 문서가 우선한다.

배경: 지금 시안은 회색 안개, 어두운 전나무 실루엣, 불 켜진 창 하나, 그 위에 검은 스크림과 흰 글자라서 "공포영화 분위기"로 읽혔다. 사진만 바꾸면 안 되고, 스크림과 예약/푸터의 짙은 녹색 면까지 같이 걷어내야 한다.

---

## 1. 아트 디렉션

- **한 줄**: 5월 말 맑은 아침, 햇살이 드는 숲 속 풀밭의 밝은 나무집. 보고 있으면 숨이 편해지는 화면.
- **빛**: 맑은 날 아침의 부드러운 햇살(1, 2, 5, 7, 8, 9번)과 늦은 오후의 옅은 금빛(4번). 그림자는 옅고 열려 있다. 밤, 블루아워, 짙은 안개, 흐린 하늘, 역광 실루엣은 쓰지 않는다. 멀리 능선에 걸린 옅은 아침 안개 정도만 허용.
- **색**: 옅은 세이지와 민트(숲), 크림(하늘, 벽, 리넨), 버터 옐로(햇살, 들꽃), 블러시 핑크(들꽃, 담요), 파우더 블루(하늘, 법랑). 나무는 밝은 편백/자작/소나무 색. 채도는 낮추되 **밝기는 높게**. 검정에 가까운 면이 사진의 10%를 넘지 않게.
- **소품**: 들꽃(개망초, 데이지, 토끼풀), 리넨, 크림색 법랑, 밝은 나무 의자, 유리병에 꽂은 꽃. 검은 무쇠 난로는 크림색 법랑 난로로 바꾼다.
- **집**: 삼각 지붕은 유지하되 **밝은 꿀색 나무 외벽**에 창이 크고, 문 옆에 화분이나 들꽃이 있어 사람 사는 집으로 보이게. 짙은 색 외벽, 외딴 느낌, 창 하나만 빛나는 구도는 금지.
- **여전히 강원도 숲**: 전나무, 잣나무, 자작나무, 낮은 능선이 뒤에 보인다. 열대/지중해/북유럽 호숫가처럼 보이면 다시 생성.
- **서른여섯 사진관과의 구분**: 사진관은 어둡고 따뜻한 필름(검정, 텅스텐, 입자). 숲멍은 밝고 서늘한 쪽으로 살짝 기운 파스텔(크림, 민트, 흰 여백, 입자 없음). 숲멍 페이지에는 어두운 전폭 면이 하나도 없다.

---

## 2. 사진 9장 새 프롬프트

파일 이름, 비율, 쓰는 곳, 표시 크기, 가공(WebP 크기, 썸네일 3등분)은 PLAN-v4-photo 3.1, 3.3과 같다. 원본 PNG는 `<scratchpad>/photo-src/supmeong-stay/`에 같은 이름으로 덮어쓴다(기존 원본은 `photo-src/supmeong-stay-dark/`로 옮겨 둔다).

받자마자 확인(3.0 항목에 더해): 화면이 밝은가(전체 평균 밝기가 중간 회색보다 위) / 글자 얹을 자리(1, 2, 3, 4번의 지정 영역)가 **옅고 고른 색**인가(`#606060`보다 어두운 덩어리가 없을 것) / 세 슬라이드가 한 묶음의 파스텔로 보이는가 / 으스스한 요소(짙은 안개, 검은 나무 실루엣, 빈 어두운 창)가 없는가. 가공 단계에서 어둡게 만들거나 비네트를 넣지 않는다.

아래 프롬프트는 공통 문장까지 다 써 넣은 최종본이다. 그대로 붙여 쓴다.

**1. `hero-01`** (첫 화면 1번, 가로, 3:2)
```
Wide landscape photograph, 3:2 aspect ratio. A small, friendly A-frame cabin built of light honey-coloured pine timber with large clean windows and a pale wooden door, standing in a sunny meadow clearing dotted with white daisies and small yellow and blush-pink wildflowers, in the mountains of Gangwon, South Korea. Clear bright morning in late May, gentle warm sunlight from the upper left, soft open shadows. Behind the clearing, fresh light-green fir, Korean pine and a few white birch trees, then low rounded forested ridges fading into pale haze. The cabin sits small in the lower third, horizontally centred, with a potted plant and a simple wooden bench by the door. The upper half of the frame is a calm, even, very pale powder-blue and cream sky with only soft sunlit treetops at its lower edge, no dark shapes and no busy detail, leaving clean bright space for overlaid text in the centre. 35mm lens at f/5.6, airy high-key exposure, soft pastel palette of pale sage and mint greens, cream, butter yellow and powder blue, low contrast, clean and luminous. No fog, no gloom, no dark silhouettes. No people. Photorealistic photograph, natural imperfect detail, no illustration or CGI look. No text, no letters, no numbers, no signage, no logos, no brand marks, no watermark, no borders or frames.
```

**2. `hero-01-tall`** (첫 화면 1번, 세로 휴대폰, 2:3)
```
Vertical portrait photograph, 2:3 aspect ratio. The same scene idea as a tall frame: a small, friendly A-frame cabin of light honey-coloured pine timber with large clean windows and a pale wooden door, in a sunny meadow clearing with white daisies and small yellow and blush-pink wildflowers, in the mountains of Gangwon, South Korea, on a clear bright morning in late May. The cabin is small and sits in the bottom third, horizontally centred, with a potted plant by the door. A narrow sandy footpath leads from the bottom edge through the flowers toward the cabin. Behind it, fresh light-green fir, Korean pine and white birch trees and a low rounded ridge in pale haze. The upper two thirds of the frame are open, very pale powder-blue and cream sky, with only soft sunlit treetops framing the left and right edges, calm and even in tone with no dark shapes, so text can sit in the middle of the frame. 35mm lens at f/5.6, gentle warm morning sunlight, airy high-key exposure, soft pastel palette of pale sage and mint greens, cream, butter yellow and powder blue, low contrast, clean and luminous. No fog, no gloom, no dark silhouettes. No people. Photorealistic photograph, natural imperfect detail, no illustration or CGI look. No text, no letters, no numbers, no signage, no logos, no brand marks, no watermark, no borders or frames.
```

**3. `hero-02`** (첫 화면 2번, 3:2)
```
Wide interior photograph, 3:2 aspect ratio. The bright, airy living room of a small timber forest cabin in Korea: pale birch and pine wood walls and sloping ceiling, a light oak floor, a low cream linen sofa with a blush-pink wool throw and a pale sage cushion at the right, a small cream-enamel wood stove on a pale stone slab at the left with a tidy stack of light birch firewood, a glass jar of meadow wildflowers on a low wooden table. In the centre, a wide floor-to-ceiling window fills the wall, looking out onto a sunlit meadow and fresh light-green fir and birch trees under a pale sky; sheer white linen curtains are pulled to the sides. Soft morning sunlight pours in and falls across the floor, no lamps on. The centre of the frame is the bright, simple, softly out-of-focus window view with very little detail so overlaid text stays readable over it. 24mm lens at f/4, natural light, high-key exposure, pastel palette of cream, pale wood, sage, blush and butter yellow, low contrast, gentle and cosy. No dark corners. No people. Photorealistic photograph, natural imperfect detail, no illustration or CGI look. No text, no letters, no numbers, no signage, no logos, no brand marks, no watermark, no borders or frames.
```

**4. `hero-03`** (첫 화면 3번, 3:2)
```
Wide landscape photograph, 3:2 aspect ratio. A light pine timber deck beside a forest cabin in soft golden late-afternoon light in early summer, Gangwon mountains, South Korea, the sun still well above the ridge. In the lower centre, two simple pale wooden chairs with cream cushions and a folded blush-pink blanket, seen from behind, empty, facing the view; between them a small low table with a cream enamel kettle, two cups and a jar of wildflowers, and in front a low round fire bowl holding neatly stacked unlit birch logs. Beyond the deck, a sunlit meadow, then soft light-green fir and birch trees and low rounded ridges in warm haze. The upper half of the frame is a plain, very pale sky that goes from butter yellow and soft peach near the ridge to pale powder blue above, even in tone with no dark clouds, for overlaid text. 35mm lens at f/4, warm gentle sunlight, long soft shadows, airy high-key exposure, pastel palette, low contrast. Not dusk, not night, no dark tree line. No people. Photorealistic photograph, natural imperfect detail, no illustration or CGI look. No text, no letters, no numbers, no signage, no logos, no brand marks, no watermark, no borders or frames.
```

**5. `intro-tall`** (소개 세로 사진, 2:3)
```
Vertical portrait photograph, 2:3 aspect ratio. View from the light pine deck of a forest cabin on a clear, sunny late-spring morning in the Korean mountains: in the foreground the pale wooden deck rail with a cream enamel mug of barley tea gently steaming on it and a small glass jar of white and yellow wildflowers beside it; beyond, a sunlit meadow and layers of fresh green fir and birch trees stepping back toward a low ridge, each layer paler than the last in soft sunlit haze, under a pale powder-blue sky. Quiet, fresh and warm. 50mm lens at f/4, gentle morning sunlight from the side, airy high-key exposure, pastel palette of mint and sage greens, cream, butter yellow and powder blue, pale honey wood in the foreground, low contrast. No fog, no gloom. No people. Photorealistic photograph, natural imperfect detail, no illustration or CGI look. No text, no letters, no numbers, no signage, no logos, no brand marks, no watermark, no borders or frames.
```

**6. `thumbs-strip`** (가로로 3등분해 정사각 3장, 3:2)
```
Wide still-life photograph, 3:2 aspect ratio, shot straight on at table height against a plain, evenly lit pale cream plaster wall, on a light birch wooden bench. Three separate objects placed far apart with clear empty space between them, one in the left third, one in the middle third, one in the right third, each centred in its own third and none crossing into another third: left, a small pale woven basket holding a round rustic loaf, two brown eggs and an apple, with a pale sage linen cloth and a few daisies tucked in; middle, a neat bundle of split light birch firewood tied with natural twine; right, a matte cream enamel kettle beside a small pale-blue ceramic cup of barley tea. Soft bright window light from the left, very gentle shadows, 50mm lens at f/5.6, high-key exposure, pastel palette of cream, butter yellow, pale sage and powder blue. No people. Photorealistic photograph, natural imperfect detail, no illustration or CGI look. No text, no letters, no numbers, no signage, no logos, no brand marks, no watermark, no borders or frames.
```

**7. `room-forest-living`** (카드 1, 3:2)
```
Interior photograph, 3:2 aspect ratio. Close, calm view of a small cream-enamel wood stove with a gentle fire visible behind its glass door, on a pale stone slab in the sunny corner of a timber forest cabin; beside it a pale woven basket of split birch firewood and a low light-wood stool with a folded blush-pink wool blanket and a small jar of wildflowers. Pale birch and pine sloping wall behind, light oak floor. Soft morning sunlight from a window at the left edge, through which a sliver of fresh green trees is visible. 35mm lens at f/2.8, bright and airy, pastel palette of cream, pale wood, blush and soft sage, low contrast, cosy and clean. No dark corners. No people. Photorealistic photograph, natural imperfect detail, no illustration or CGI look. No text, no letters, no numbers, no signage, no logos, no brand marks, no watermark, no borders or frames.
```

**8. `room-forest-bath`** (카드 2, 3:2)
```
Interior photograph, 3:2 aspect ratio. A deep rectangular hinoki cypress wooden bathtub filled with clear, lightly steaming water under a low sloping pale timber roof, set beside a wide low window that looks onto sunlit fresh green fir and birch trees. Pale honey wood walls, a folded white linen towel and a sprig of greenery on a small wooden stool, a light wooden bucket, a glass jar of white wildflowers on the window sill. Bright soft morning sunlight streaming through the window, a little light steam. 28mm lens at f/4, airy high-key exposure, pastel palette of pale honey wood, cream, mint and sage greens, low contrast, clean and soothing. No fog outside, no dark shadows. No people. Photorealistic photograph, natural imperfect detail, no illustration or CGI look. No text, no letters, no numbers, no signage, no logos, no brand marks, no watermark, no borders or frames.
```

**9. `room-star-bed`** (카드 3, 3:2. 이름은 그대로, 장면은 밝은 아침)
```
Interior photograph, 3:2 aspect ratio. A small single-storey timber bedroom on a bright morning: a low light-wood platform bed with soft white linen, a thick duvet, one pale sage and one blush-pink pillow, directly under a large skylight cut into the sloping pale pine roof, through which a pale powder-blue morning sky with a few thin white clouds and sunlit green fir tops is visible. A soft patch of sunlight falls across the bed. A low light-wood bookshelf along the wall with book spines turned away or blurred so no titles can be read, a small jar of wildflowers and a cream ceramic cup on it. 24mm lens at f/4, natural daylight only, airy high-key exposure, pastel palette of cream, pale wood, sage, blush and powder blue, low contrast, restful. Not dusk, not night, no lamps on. No people. Photorealistic photograph, natural imperfect detail, no illustration or CGI look. No text, no letters, no numbers, no signage, no logos, no brand marks, no watermark, no borders or frames.
```

alt 바뀌는 곳(나머지는 3.1 표 그대로):

| 파일 | 새 alt |
|---|---|
| `hero-01`, `hero-01-tall` | 햇살이 드는 숲 속 풀밭에 선 밝은 나무색 삼각 지붕 독채 |
| `hero-02` | 큰 창으로 아침 햇살이 드는 숲동 거실 |
| `hero-03` | 늦은 오후 햇살이 드는 데크와 의자 두 개 |
| `intro-tall` | 아침 햇살 속 데크에서 본 전나무 숲 |
| `room-star-bed` | 아침 하늘이 보이는 천창 아래 낮은 평상 침대 |

본문 문구(프롤로그의 "안개가 걷히는 걸 봅니다", "별을 셉니다" 등)는 바꾸지 않는다.

---

## 3. `style.css` 토큰과 면 처리

### 3.1 새 토큰 (기존 `:root` 색 줄을 이것으로 교체)

기존 변수 이름은 유지하고 값만 바꾼다(코드 전체에서 이름을 쓰고 있으므로). 새 이름 4개 추가.

```css
:root{
  color-scheme: light;
  --greige:#FBF7EF;   /* 페이지 바탕: 크림 */
  --panel:#E6F0E4;    /* 소개 패널, 프롤로그 띠: 옅은 민트 세이지 */
  --paper:#FFFDF9;    /* 카드, 폼, 달력 바탕 */
  --butter:#FBEFC9;   /* (새) 예약 구간 바탕, 달력 범위 */
  --blush:#F7E1DA;    /* (새) 예시 태그 바탕, 작은 강조 면 */
  --sky:#DFEBF3;      /* (새) 오시는 길 띠 바탕 */
  --foot:#D5E5D6;     /* (새) 푸터 바탕: 한 단계 진한 세이지 */
  --ink:#33413A;      /* 본문 */
  --ink-2:#586459;    /* 보조 글 */
  --fir:#3E6B54;      /* 버튼 채움, 링크, 선택일. 흰 글자 6.1:1 */
  --fir-ink:#FFFDF9;  /* --fir 위 글자 */
  --fir-mute:#586459; /* 이제 밝은 바탕 위 보조 글 = --ink-2 */
  --leaf-deep:#2E4F40;/* 사진 위 글자, 워드마크, 포커스 링 */
  --sage:#5F8A6C;     /* 손글씨 제목, 세로 라벨 (24px 이상 전용) */
  --sage-ink:#3E6B54; /* 13px 세로 라벨 등 작은 녹색 글자 */
  --lamp:#F3D27A;     /* 장식 전용(달력 선택일 점 등). 포커스 링에는 더 이상 쓰지 않음 */
  --line:rgba(51,65,58,.14);
  --line-strong:rgba(51,65,58,.5);
  --line-dark:rgba(51,65,58,.14); /* 어두운 면이 없어졌으므로 --line과 같게 */
  --on-photo:#2E4F40; /* 사진 위 글자는 이제 짙은 세이지 */
  --veil:251 247 239; /* 사진 위 밝은 베일(크림) rgb */
}
```

실측 대비(계산값, 빌더가 다시 확인):

| 글자 \ 바탕 | cream | panel | paper | butter | blush | sky | foot |
|---|---|---|---|---|---|---|---|
| `--ink` | 10.0 | 9.2 | 10.6 | 9.3 | 8.6 | 8.8 | 8.2 |
| `--ink-2` | 5.8 | 5.3 | 6.1 | 5.4 | 5.0 | 5.1 | 4.7 |
| `--fir`(글자로) | 5.7 | 5.2 | 6.0 | 5.3 | 4.9 | 5.0 | 4.7 |
| `--leaf-deep` | 8.5 | 7.8 | 9.0 | 7.9 | 7.3 | 7.5 | 6.9 |
| `--sage`(큰 글자만) | 3.7 | 3.4 | 3.9 | 3.4 | 3.1 | 3.2 | 3.0 |

`--sage`는 푸터에서 쓰지 않는다(3.0 턱걸이). 오류 문구색은 `#A8432D`(butter 위 5.2).

글꼴은 그대로 둔다(Cormorant, 나눔명조, Noto Sans KR, 손글씨). 다만 밝은 바탕에서 가는 글자가 흐려 보이므로 **워드마크 굵기 300 → 400**, 데스크톱 본문 굵기 300 → 400으로 올린다(폰트 링크에서 `Noto+Sans+KR` 300, `Cormorant` 300은 빼도 된다).

모서리: 사진과 카드에 `border-radius:14px`, 썸네일 `10px`, 달력 날짜 선택 표시는 원형 유지. 그림자는 `0 14px 34px -20px rgba(62,107,84,.28)`(녹색 기운, 검정 그림자 금지). 알약 버튼은 그대로 999px.

### 3.2 첫 화면: 사진 위 글자

원칙: **흰 글자 + 어두운 스크림을 버리고, 짙은 세이지 글자(`--leaf-deep`) + 크림색 베일**로 바꾼다. 세 슬라이드 모두 같은 방식이라 헤더 색이 슬라이드마다 바뀌지 않는다. `--leaf-deep`이 4.5:1이 되려면 글자 뒤가 `#B7B7B7`(상대 휘도 0.47)보다 밝아야 한다. 이것이 측정 기준.

- `.hero` 바탕(로딩 전) `#2A302B` → `var(--panel)`, `color: var(--on-photo)`.
- `.hero__slide::after`(슬라이드별 스크림): 구조는 유지, 색을 `--c: var(--veil)`로 통일하고 알파만 슬라이드별로.
  - 기본값(세 장 공통 시작점): `--a0:.50; --a1:.42; --a2:.22; --a3:0; --ar:.30`(위에서 36%까지 크림 베일, 60%에서 옅어지고 84% 아래는 사진 그대로 → 오두막, 의자, 꽃은 베일 없이 선명).
  - 1번(하늘): 사진이 프롬프트대로 나오면 `--a1:.30; --ar:.20`까지 낮춘다(하늘이 이미 밝으므로 덜 씻기게).
  - 2번(실내 창): `--a1:.50; --a2:.34; --ar:.38`(창밖 초록이 글자 뒤에 올 수 있음).
  - 3번(오후 하늘): 기본값.
  - 모자라면 `--ar`를 .55까지, `--a1`을 .62까지만 올린다. 그래도 안 되면 사진을 다시 생성한다(베일을 더 올리면 사진이 뿌옇게 죽는다).
- `.hero__scrim`(전체 한 겹): 검은 그라디언트 삭제. `linear-gradient(180deg, rgb(var(--veil) / .55) 0%, rgb(var(--veil) / 0) 20%, rgb(var(--veil) / 0) 74%, rgb(var(--veil) / .72) 100%)`. 위는 헤더 글자용, 아래는 조작부용.
- 글자 그림자: 검은 `text-shadow` 전부 삭제 → `text-shadow: 0 0 22px rgb(var(--veil) / .85), 0 0 4px rgb(var(--veil) / .6)`(워드마크, 한글 두 줄, 장수 표시). 버튼 아이콘의 `drop-shadow`도 같은 크림색으로.
- 워드마크 `--leaf-deep`, 굵기 400. 한글 첫 줄 `--leaf-deep`, 둘째 줄(13/14px)은 `--ink`(작은 글자라 더 진하게), 굵기 500.
- 헤더(투명 상태): 글자와 로고 `--leaf-deep`, 메뉴 버튼 선 `--leaf-deep`. 헤더 위 검은 그라디언트(`.top::before`류, 98행) → `linear-gradient(180deg, rgb(var(--veil) / .6), rgb(var(--veil) / 0))`. 예약 알약은 **채움형**으로: 바탕 `--fir`, 글자 `--fir-ink`, 테두리 없음(밝은 사진 위에서 테두리만 있는 알약은 약하다). solid 상태 헤더 바탕 `rgba(251,247,239,.94)`.
- 조작부:
  - 데스크톱: `scroll`, 숫자, 꺾쇠, 멈춤 모두 `--leaf-deep`. 세로선 `rgba(46,79,64,.55)`. 버튼 hover 바탕 `rgb(var(--veil) / .6)`. 아래 베일(.72) 위에서 4.5:1 실측, 모자라면 조작부 전체를 `background: rgb(var(--veil) / .82); border-radius:999px; padding:4px 14px` 캡슐에 넣는다.
  - 휴대폰: 오른쪽 아래 `01 | 03 + 멈춤`은 **처음부터 캡슐**(바탕 `rgb(var(--veil) / .86)`, radius 999px, 높이 44px, 글자 `--leaf-deep`). 풀밭과 꽃 위라 베일만으로는 불안정하다. 가운데 아래 장식 세로선은 `rgba(46,79,64,.45)`.
- 포커스 링: 사진 위 포함 전 구간 `outline-color: var(--leaf-deep)`. `.skip:focus`와 `.reserve :focus-visible`의 `--lamp` 지정은 삭제.
- 화면별:
  - 1440×900: 워드마크는 지금 자리(세로 중앙에서 4% 위). 글자 뒤는 하늘과 옅은 능선.
  - 390×664 / 375×548(세로 전용 컷): `object-position:50% 100%`로 바꿔 **아래를 고정**(오두막과 길이 항상 보이고 위 하늘이 잘림; 지금은 `50% 0%`). 워드마크 38~52% 구간은 하늘. 375×548에서 한글 둘째 줄이 지붕과 겹치면 `--hero-shift`를 7% → 9%.
  - 2, 3번을 세로 화면에서 잘라 쓸 때 `object-position`은 새 사진을 보고 다시 정한다(2번은 창이 가운데, 3번은 의자 두 개가 가운데). 세로에서는 `--a1`을 +.08.
  - 750×342(가로): 글자와 사진 주제가 겹칠 수밖에 없으므로 `--ry:52%; --ar:.55; --a2:.45`.
  - 320×568, 360×680: 390과 같은 규칙, 캡슐이 배지와 겹치지 않는지 확인.

### 3.3 페이지 나머지 면

| 구간 | 지금 | 바꿈 |
|---|---|---|
| 페이지 바탕 | 회베이지 `#E7E3DC` | 크림 `--greige` |
| 소개 패널 | `--panel` 회베이지 | 옅은 민트 `--panel`, radius 14px. 세로 사진도 radius 14px. 썸네일 캡션 `--ink-2` |
| 프롤로그/하루 띠 | 회베이지 + 짙은 가지 그림자(`#3B4A40`, 10%) | 바탕 `--panel`에서 `--greige`로 내려가는 세로 그라디언트(`linear-gradient(180deg,var(--panel),var(--greige))`). 가지 그림자는 `fill:#8FB59A; opacity:.22; blur 14px`로 밝게, 그리고 왼쪽 아래에 버터색 햇살 얼룩 하나 추가: `radial-gradient(40% 50% at 12% 85%, rgba(251,239,201,.9), rgba(251,239,201,0))`(정지, `aria-hidden`). 시간 숫자 `--fir`, 행 구분선 `--line` |
| 머무는 곳 레일 카드 | `--paper` + 검은 그림자 | `--paper`, radius 14px(사진은 위쪽 10px), 녹색 기운 그림자. 카드 이름 `--ink`, 설명 `--ink-2`. 진행선: 바탕 `--line`, 채움 `--fir`. 레일 버튼 테두리 `--line-strong`, hover 바탕 `--panel` |
| 이용 안내 | 바탕 그대로 | 크림 바탕, 단계 번호 `--sage`(큰 글자), 구분선 `--line` |
| 오시는 길 띠 | 얇은 띠 | 바탕 `--sky`, 글자 `--ink`. 페이지에 파란 기운을 한 번만 넣는 자리 |
| 예약 | 짙은 녹색 `--fir` 전면 + 밝은 글자 | **밝은 면으로 뒤집는다.** 구간 바탕 `--butter`, 글자 `--ink`, 손글씨 `--sage`(`.reserve .script`의 `#C9D6C4` 삭제). 달력과 요약은 각각 `--paper` 카드(radius 14px, 패딩 20/28px, 녹색 그림자). 날짜 글자 `--ink`; 선택일(들어오는 날, 나가는 날) 채움 `--fir` + 글자 `--fir-ink`; 범위 바탕 `rgba(243,210,122,.34)`(버터); 오늘 테두리 `--line-strong`; 예약 찬 날/지난 날 글자 `#8C968E` + 사선 `rgba(51,65,58,.4)`(비활성이라 대비 예외지만 범례 문구는 `--ink-2`로); 이전/다음 달, 인원 버튼 테두리 `--line-strong`, hover 테두리 `--fir`. 제출 버튼 바탕 `--fir`, 글자 `--fir-ink`, hover `--leaf-deep`. `.sbtn:hover{background:#fff}` 삭제. 결과 문구 `.is-ok` 바탕 `--panel` + 왼쪽 선 `--fir`; `.is-error` `#A8432D`. `예시` 태그: 바탕 `--blush`, 글자 `--ink`, 테두리 없음 |
| 푸터 | 가장 어두운 녹색 `#152F28` | 바탕 `--foot`, 글자 `--ink`, 보조 글 `--ink-2`, 워드마크 `--leaf-deep`, 구분선 `--line`. 손글씨/`--sage` 글자는 쓰지 않음 |
| 모바일 메뉴 패널 | 밝음 | 바탕 `--greige`, 항목 `--ink`, 구분선 `--line` |
| 건너뛰기 링크 | `--fir` + lamp 링 | 바탕 `--fir`, 글자 `--fir-ink`, 링 `--leaf-deep` |
| `<meta name="theme-color">`(있으면) | 어두운 값 | `#FBF7EF` |

검정이나 `rgba(0,0,0,…)`, `rgba(10,16,13,…)`, `#152F28`, `#1B3A32`, `#2A302B`가 CSS에 남아 있으면 안 된다(`grep`으로 확인). 컨셉 배지는 스튜디오 공통 부품이므로 손대지 않는다.

---

## 4. 통과 기준 (빌더가 확인하고 숫자를 보고할 것)

PLAN-v4-photo 6장의 체크리스트 전부에 더해:

1. **대비, 실제 새 사진 위에서 측정.** 화면 7종(1440×900, 390×664, 375×548, 360×680, 320×568, 750×342, 768×1024) × 슬라이드 3장 = 21장을 켄 번즈 끝 상태(scale 1.06)와 시작 상태로 찍어, 워드마크·한글 두 줄·헤더 로고와 메뉴·장수 표시 각각의 글자 상자 안에서 **가장 어두운 배경 픽셀**(베일 합성 뒤, 글자 숨기고 찍은 스크린샷 기준)과 글자색의 대비를 계산한다. 13~19px 글자 4.5:1 이상, 워드마크와 24px 이상 3:1 이상(목표는 모두 4.5). 최솟값 표를 보고에 첨부.
2. 달력의 선택일, 범위 안 날짜, 오늘, 버튼 글자, `예시` 태그, 결과/오류 문구, 푸터 보조 글 대비 4.5:1 이상. 포커스 링이 사진 위·버터·민트·푸터 바탕 모두에서 3:1 이상으로 보인다.
3. **첫 화면 인상.** 1440×900과 390×664 첫 화면 스크린샷의 평균 밝기(sRGB 0~255 회색 평균)가 170 이상, `#404040`보다 어두운 픽셀이 5% 이하(지금 화면은 평균 약 80대). 오두막, 들꽃, 햇살이 베일에 씻기지 않고 보인다. 눈으로 봤을 때 "밝고 들어가 보고 싶은 집"이어야 하고, 회색 안개·검은 실루엣·밤이 없어야 한다.
4. 페이지 전체를 내려 찍은 긴 스크린샷에서 어두운 전폭 면이 없다(예약, 푸터 포함). 구간 바탕이 크림 → 민트 → 크림 → 하늘색 → 버터 → 세이지 순으로 부드럽게 바뀌고 서로 부딪치지 않는다.
5. 사진 9장: 글자·로고 없음, 사람 없음, 세 슬라이드와 카드 3장의 색감이 한 묶음, 썸네일 3장이 각 칸 가운데에 물체 하나씩(이웃 칸으로 넘어가지 않음), 한국 산골로 보임. 가공 후 전송 합계 3.5MB 이하 유지(밝은 사진은 WebP 용량이 조금 늘 수 있음, 넘으면 품질 한 단계 낮춤).
6. 서른여섯 사진관과 나란히 놓았을 때: 사진관은 어둡고 따뜻함, 숲멍은 밝은 파스텔. 한눈에 다른 집.
7. 썸네일(PLAN-v4-photo 7장)은 새 첫 화면으로 다시 찍는다.
