# SHELL-CONTRACT: the shared shell every page and demo builds on

Written by B1 from the real code (PLAN-v2.md 8.2). If this page and the code disagree, the code wins: tell B1.
Changes since Phase 0 (all backward compatible): demo handles carry `api` (section 6); `.seg` no longer copies hidden
items into its label overlay (a hidden option, e.g. 카카오톡 without a channel URL, misaligned the labels). The 종합 page's
S4 mounts `day-compare` with no scroll link (PLAN-v3 3.6; `assets/js/home.js`, initScenario).
Files (B1 owns them, everyone else reads only): `assets/css/site.css`, `assets/js/site.js`, `assets/js/config.js`,
`assets/js/calc.js`, `assets/shared/demo-kit.css`, `assets/shared/demo-kit.js`, `partials/header.html`,
`partials/footer.html`, `tools/sync-shell.mjs`. Need a token, class or helper that is missing? Ask B1; never add a
stand-in to your own file.

## 1. Page skeleton (copy, then replace the `…`)
`{{ROOT}}`: `""` at studio root, `../` one folder down (`automation/index.html`), `../../` for `demos/<slug>/index.html`.
```html
<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>손덜 자동화 시스템</title>
  <meta name="description" content="…PLAN-v2.md 3.1…">
  <meta name="theme-color" content="#F4F6F8">
  <meta property="og:type" content="website"><meta property="og:locale" content="ko_KR"><meta property="og:site_name" content="손덜">
  <meta property="og:title" content="손덜 자동화 시스템"><meta property="og:description" content="…same as description…">
  <!-- ★ 배포 주소가 정해지면 주석을 풀고 채우세요.
  <meta property="og:url" content="https://[배포 주소]/automation/index.html">
  <meta property="og:image" content="https://[배포 주소]/[미리보기 이미지].jpg"> -->
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 28 28'%3E%3Crect x='1' y='3' width='24' height='24' rx='6' fill='%230C1420'/%3E%3Crect x='6' y='13' width='14' height='4' rx='2' fill='%23FFFFFF'/%3E%3Ccircle cx='23' cy='5' r='4' fill='%23F4E84A' stroke='%23FFFFFF' stroke-width='1.5'/%3E%3C/svg%3E">
  <link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gothic+A1:wght@700;800&family=IBM+Plex+Sans+KR:wght@400;500;600&display=swap">
  <link rel="stylesheet" href="{{ROOT}}assets/css/site.css">
  <link rel="stylesheet" href="{{ROOT}}assets/shared/demo-kit.css">      <!-- only if the page mounts demos -->
  <link rel="stylesheet" href="{{ROOT}}demos/order-hub/demo.css">         <!-- one per demo used -->
  <link rel="stylesheet" href="automation.css">                           <!-- your page CSS -->
  <script>document.documentElement.classList.add('js');</script>
  <script src="{{ROOT}}assets/js/config.js" defer></script>
  <script src="{{ROOT}}assets/vendor/gsap/gsap.min.js" defer></script>
  <script src="{{ROOT}}assets/vendor/gsap/ScrollTrigger.min.js" defer></script>   <!-- only the plugins you use, before site.js -->
  <script src="{{ROOT}}assets/js/site.js" defer></script>
  <script src="{{ROOT}}assets/js/calc.js" defer></script>                  <!-- only with [data-calc] -->
  <script src="{{ROOT}}assets/shared/demo-kit.js" defer></script>           <!-- only with demos -->
  <script src="{{ROOT}}demos/order-hub/demo.js" defer></script>
  <script src="automation.js" defer></script>                             <!-- your page script, last -->
</head>
<body data-page="automation">            <!-- total | homepage | automation | apps | request | demo -->
  <!-- shell:header:start -->
  <!-- shell:header:end -->
  <main id="main" tabindex="-1" class="pg-automation"> … sections … cta-band … </main>
  <!-- shell:footer:start -->
  <!-- shell:footer:end -->
</body>
</html>
```
Then run `node studio/tools/sync-shell.mjs automation/index.html` (your own files only; other builders edit theirs at the
same time). It fills the markers from `partials/`, sets `{{ROOT}}`, `aria-current="page"` on your tab, the header and
dock CTA `data-intent` from `data-page`, the footer price link (`#pricing`, `#prices` on total), and the calculator's
static copy. Re-run after any partial change; `--check` lists stale pages and exits 1. Never hand-edit between markers.
All scripts are `defer`. Internal links name the file (`../apps/index.html`, never `../apps/`). No iframes, no fetch.

## 2. Rules for page CSS (and demo CSS)
- Every selector starts with `.pg-<page>` (`.pg-home`, `.pg-homepage`, `.pg-automation`, `.pg-apps`) on `<main>`;
  demo CSS with `.dm-<slug>`. Never restyle a shared class globally; scope it (`.pg-apps .stage { height: 680px }`).
- No new colours, font sizes, line heights, radii, shadows, border widths or easings: use the tokens below. Layout values
  (grid columns, a stage height or a width the plan gives) are fine. Spacing comes from `--sp-*`.
- Text colour is a solid token; never white/black at lower opacity. Under 18px, weight 400 or more. Paragraph `max-width: var(--measure)`.
- Hover only inside `@media (hover: hover) and (pointer: fine)`. Animate `transform`/`opacity`; no `transition: all`; no `ease-in`.
- Hidden start states only from script after `html.js` (GSAP `from`/`set`), never in plain CSS. Content reads with JS off.
- No scroll-reveal on headings/paragraphs. One signature effect + at most one scroll-read scene per page (PLAN 2.7).

## 3. Tokens (`:root` in site.css)
Colour: `--bg --surface --surface-2 --ink --ink-2 --ink-3 --line --line-strong --brand --brand-deep --brand-tint --on-brand
--marker` (예시 only) `--ok --warn --danger --ok-tint --warn-tint --danger-tint --stage --stage-2 --stage-line --stage-line-strong
--stage-glow --stage-edge --on-stage --on-stage-2 --on-stage-3 --brand-on-stage --ok-on-stage --warn-on-stage --danger-on-stage
--focus --focus-on-stage --header-glass --scrim`. Drawings only: `--v-sheet --v-sheet-bg --v-chat --v-chat-ink --v-paper --v-postit --v-stamp --v-memo`.
Type: `--f-display --f-body`; sizes `--fs-display --fs-h2 --fs-h3 --fs-lead --fs-body --fs-ui --fs-small --fs-figure`; line heights
`--lh-display --lh-h2 --lh-h3 --lh-lead --lh-body --lh-ui --lh-small --lh-figure`; `--measure` (34em) `--measure-narrow` (28em).
Space: `--sp-1`…`--sp-13` (4 8 12 16 20 24 32 40 48 64 80 96 128), `--section`, `--head-gap` (32/48), `--gutter`, `--w-wrap` 1240, `--w-wide` 1360.
Radius: `--r-xs 4 --r-sm 8 --r-md 12 --r-lg 20 --r-xl 28 --r-pill`. Borders: `--bw` 1px, `--bw-control` 1.5px, `--bw-focus` 2px.
Shadow: `--sh-sm --sh-md --sh-lg --sh-on-stage` (one per element). Motion: `--ease-out --ease-in-out --ease-drawer`,
`--t-press 120ms --t-fast 180ms --t-menu 250ms --t-panel 400ms --t-exit 150ms`. Shell: `--header-h` (98 phone / 68 desktop),
`--dock-offset` (live height of the phone dock; put fixed bottom UI at `bottom: calc(… + var(--dock-offset))`), `--z-header 50 --z-dock 60 --z-toast 70`.
Kit only (demo-kit.css): `--r-phone 40px --dk-bezel 10px --dk-screen-w 280px --dk-row 44px`.
**Surface context.** Components read `--c-text --c-text-2 --c-text-3 --c-line --c-line-strong --c-control --c-raised --c-hover
--c-link --c-focus`. `.stage`, `.cta-band`, `.site-footer` and `.on-stage` switch them to the dark set (focus ring turns
yellow); `.stage--light`, `.on-light`, `.dk-app`, `.dk-win`, `.dk-phone__screen` switch back. Use these in page CSS for
text that may sit on either surface. Breakpoints: phone < 768, tablet 768-959, desktop >= 960.

## 4. Classes
Layout: `.wrap` (1240 + gutters), `.wrap--wide` (1360), `.section` (padding `--section`), `.section--flush-top`,
`.section__head` (an `<h2>` + `<p>` group; h2 gets `.h2` style automatically, gap to content `--head-gap`),
`.grid-12` + `.col-3 .col-4 .col-5 .col-6 .col-7 .col-8 .col-12` (12 columns from 960px, one column below).
Type: `.h-display` (page h1), `.h2`, `.h3`, `.lead`, `.small`, `.note` (small, `--c-text-3`), `.measure`, `.measure--narrow`,
`.figure` (big tabular number), `.num`/`.tabular`, `.link` (brand underline), `.visually-hidden`, `.skip-link`.
Buttons: `.btn` + `.btn--primary` (one filled per view) / `.btn--ghost` / `.btn--quiet` (underlined text) / `.btn--on-stage`
(the filled primary on dark: white) + sizes `.btn--lg` 56 / default 48 / `.btn--sm` 40 (48 on touch) + `.btn--icon` (square)
`.btn--block`; `.btn-row` lays out a button group. Disabled via `disabled`/`aria-disabled="true"`.
Pause toggle: `<button class="btn btn--ghost btn--icon btn--sm" type="button"></button>` + `Sondeol.pauseButton(btn, fn)`.
Tags: `.tag-ex` ("예시" / "예시 데이터", must sit inside every block that shows invented data), `.tag-ex--tab` (corner tab,
parent needs `position: relative`); `.chip .chip--ok .chip--warn .chip--danger .chip--info` (status text + colour).
Stage (2.6):
```html
<div class="stage">                                  <!-- .stage--light for the homepage; set height in page CSS -->
  <div class="stage__bar">
    <p class="stage__label"><span class="tag-ex">예시</span><span>지금: …</span></p>
    <div class="stage__tools"> ….seg.seg--sm, buttons, pause… </div>
  </div>
  <div class="stage__view"> …your scene or a .demo-slot… </div>
</div>
<p class="stage-note">…small line under the stage…</p>
```
Segment (radio group; arrow keys native; thumb slides 250ms; on dark it recolours itself):
```html
<div class="seg seg--sm" role="radiogroup" aria-label="장면">
  <label class="seg__item"><input type="radio" name="scene" value="now" checked><span>지금</span></label>
  <label class="seg__item"><input type="radio" name="scene" value="after"><span>정리한 뒤</span></label>
</div>
```
`.seg--block` (full width, equal items), `.seg--sm` (32px items; 44px on touch, every `.seg__item` is 44px on touch). Phone overflow: wrap it in `<div class="seg-scroll">`.
Lists and tables: `.rows` (`<ul>` with 1px lines; `.rows__title`, `.rows__text`); `.table` (`<table>`, `caption` = title,
`th/td.num` right-aligned, `tr.table__total`), `.table--stack` (under 768px each row becomes a block; labels come from
`<thead>` automatically), `.table-wrap` (horizontal scroll container).
Pricing: `<article class="price">` (white + `--sh-md`) / `.price--outline` (border only) / `.price--on-stage`; children
`.price__name` `<p class="price__amount"><span class="price__num">500,000원</span><span class="price__from">부터</span><span class="price__vat">부가세 별도</span></p>`
(`.price__num--sm` for "별도 상담"), `.price__sub`, `.price__desc`, a `.table`, a `.btn`.
`.scope` > `.scope__col.scope__col--in|--out` > `h3.scope__title` + `ul.scope__list` (check / dash icons).
Steps: `ol.steps` > `li.steps__item` > `span.steps__num[aria-hidden]` + `h3.steps__title` + `p.steps__do` + `dl.steps__meta` (div > dt + dd).
FAQ: `<div class="faq"><details class="faq__item"><summary class="faq__q"><span>질문</span><span class="faq__icon" aria-hidden="true"></span></summary><div class="faq__a"><div class="faq__a-in"><p>답</p></div></div></details>…</div>`.
CTA band (last thing in `<main>`):
```html
<p class="wrap cta-band__pre">무엇부터 해야 할지 모르겠다면 <a class="link" href="../index.html">종합솔루션</a>에서 전체를 먼저 보세요.</p>  <!-- service pages only -->
<section class="cta-band" id="contact"><div class="wrap cta-band__in">
  <h2 class="cta-band__title">…</h2>
  <p class="cta-band__text"><span data-cfg-num="diagnosisMinutes">30</span>분 무료 진단 뒤에 …</p>
  <a class="btn btn--on-stage btn--lg" href="../request/index.html" data-intent='{"services":["automation"]}'>무료 진단 신청</a>
  <ul class="cta-band__contact">
    <li>전화 <a href="tel:01000000000" data-cfg-tel><span data-cfg="phone">010-0000-0000</span></a></li>
    <li>이메일 <a href="mailto:hello@example.com" data-cfg-mail><span data-cfg="email">hello@example.com</span></a></li>
    <li>상담 시간 <span data-cfg="hours">평일 10:00~19:00</span></li>
    <li data-cfg-kakao hidden><a href="../request/index.html" data-cfg-kakao>카카오톡으로 상담하기</a></li>
  </ul>
</div></section>
```
Testimonials (6.5): `<section class="section testimonials" data-testimonials data-service="automation" hidden><div class="wrap"><h2 class="h2">직접 써 보신 분들의 이야기</h2><div class="testimonials__list"></div></div></section>` (site.js fills it only from valid config entries).
Calculator: `<div class="calc" data-calc data-variant="compact" data-service="automation"><!-- shell:calc:start --><!-- shell:calc:end --></div>`
(`full` on total only). site.js + calc.js render it; sync-shell writes the no-script copy. Put `id="calc"` on its `<section>`.
Demo slot: see 6. Toast, dialog, dock, header, footer: never write them; the shell has them.

## 5. JavaScript: `window.Sondeol` (site.js)
```js
Sondeol.ready(fn)                 // after DOMContentLoaded, config, header, segs, FAQ, calcs; before demo slots mount. Errors are logged, others still run.
Sondeol.cfg('business.owner')     // config value (undefined if missing)
Sondeol.reduced                   // live boolean (prefers-reduced-motion)
Sondeol.mm                        // one shared gsap.matchMedia(); a no-op object if GSAP failed. Put every timeline in Sondeol.media(...)
Sondeol.media({ motion: '(prefers-reduced-motion: no-preference)', wide: '(min-width: 768px)' }, (ctx) => { … return cleanup; })
                                  // = mm.add with `all: 'all'` added, so fn ALWAYS runs (ctx.conditions.* may all be false). See 7.
Sondeol.fonts                     // Promise: fonts ready (or 1.5s). Await before SplitText or measuring text.
Sondeol.inView(el, { enter(e), leave(e), margin: '200px 0px', threshold: 0, once: false }) -> stop()   // leave() may fire once at start
Sondeol.loop.claim({ el, play(), pause() }) / .release(owner) / .holder() / .isHolder(owner)
                                  // anything that runs by itself registers; only the visible owner nearest the screen middle gets play().
                                  // Start paused and wait for play(). Release when the visitor takes over or the loop ends.
Sondeol.toast('글', ms = 3000)    // one at a time, bottom centre, role=status
Sondeol.seg(el, (value, input) => {}) -> { value(), set(value, silent), refresh() }   // all .seg are enhanced at boot; call to listen
Sondeol.pauseButton(btn, (paused) => {}, { pauseLabel, playLabel }) -> { paused, set(p, silent) }   // labels 자동 재생 멈춤/시작
Sondeol.intent.get() / .merge(obj) / .clear() / .fromUrl() / .query(obj) / .decorate(a)   // 3.6; arrays (services…) are unioned
Sondeol.demos.register(slug, def) / .mount(slug, el, opts) -> handle / .poster(slug, el) / .get(slug) / .instance(el) / .list()
Sondeol.demos.load(slug, { js, css }) -> Promise(def | null)   // adds the demo's files once (css awaited), for lazy demos
Sondeol.hint(el) -> dot           // the page-level "press here" dot (.hint-dot), gone on the first click
Sondeol.headerRefresh() / Sondeol.ctaRefresh()                  // re-check the dark header / the one-filled-button rule after DOM changes
Sondeol.calc.mount(el) -> { values(), result(), set(key, n) }     // [data-calc] is mounted automatically
Sondeol.url('request/index.html') // absolute URL under studio/, from site.js's own location
Sondeol.$(sel, root) Sondeol.$$(sel, root) Sondeol.esc(s) Sondeol.wait(ms) Sondeol.icons.pause/.play Sondeol.bezier(x1,y1,x2,y2)
```
GSAP eases registered by site.js (no CustomEase needed): `ease: 'out'` (= --ease-out), `'inOut'`, `'drawer'`. Plugins loaded
before site.js are registered for you.
**Automatic, by attribute.** `data-cfg="path"` (text from config: name, tagline, phone, email, hours, replyPromise,
business.*), `data-cfg-num="diagnosisMinutes|warrantyDays"`, `data-cfg-tel` / `data-cfg-mail` (href), `data-cfg-kakao`
(hidden unless a channel URL; sets href on `<a>`), `data-cfg-onemaker` (shown only if oneMaker and a real owner name),
`data-cfg-mailorder`, `data-cfg-processor`. `<a data-intent='{"services":["apps"],"scale":"small"}'>` gets `?s=&p=` (+ `#s=`)
on its href and merges into `sessionStorage["sondeol:intent"]` on click, with `from = "<data-page>#<section id>"`.
`data-dock-after` (element after which the phone dock appears; default first `main .stage`), `data-cta-watch` (count a
custom element as an on-screen primary), `data-fade`/`.fade` (keeps a 150ms opacity transition under reduced motion).
Header: transparent at top (solid `--bg` with scripts off), glass after 8px, dark glass (`.is-dark`) while its middle is over a
dark surface at least 60% of the screen wide (`.stage:not(.stage--light)`, `.cta-band`, `.site-footer`, `.on-stage`,
`.calc__result`, or anything with `data-header-dark`), phone row 1 folds away on scroll down; header and dock CTA turn outline while
any `main .btn--primary` / `.btn--on-stage` is half visible (RUI one-primary rule).

## 6. Demos (PLAN 5.1) — B5, B6, and pages that embed them
Files: `demos/<slug>/index.html` (full page, template below), `demo.js`, `demo.css` (all selectors `.dm-<slug>`, 60KB max with js).
```js
Sondeol.demos.register('order-hub', {
  title: '주문이 알아서 모이는 화면',
  learn: '여러 곳에서 들어온 주문이 한 표에 모이고, 재고와 발주까지 이어지는 모습',
  poster(root, opts) { const dk = opts.dk; /* one still frame, no timers; must work without mount() */ },
  mount(root, opts) {   // opts: { mode: 'mini'|'full'|'pair', scenario, reduced, frame, onEvent, dk, restart }
    const dk = opts.dk;  // the scoped kit: use it for every timer and tween
    const el = dk.el('div', { class: 'dm-order-hub' }); root.appendChild(el);
    // build with kit parts, then the first lap:
    dk.auto(async (step) => { await step.wait(800); /* …8-12s… */ }, { onStop(reason) { dk.hint(nextButton); } });
    return { destroy() { /* anything the kit does not track */ } };   // pause/resume/reset optional
  }
});
```
Page side: `<div class="demo-slot" data-demo="order-hub" data-mode="mini" [data-scenario="food"] [data-frame="false"] [data-manual]>`
+ no-script content `<div class="demo-slot__fallback"><strong>…이름…</strong><p>…learn…</p><a class="link" href="../demos/order-hub/index.html">전체 화면으로 열기</a></div>`.
The slot needs a height from page CSS (minis: 520-560). Exception: `day-compare` has no height; it grows to its content,
and the page gives only a placeholder before mount (`.slot:not(.is-mounted) { min-height: 380px }`, 640px under 768px). site.js mounts it 200px before view, pauses it off screen and in
hidden tabs; `data-manual` slots are yours: `const h = Sondeol.demos.mount(slug, el, { mode: 'mini' })` (mounting again
destroys the previous demo; `h.pause() .resume() .reset() .destroy()`, and `h.api` is the object your `mount()`
returned, for demo-specific methods; `Sondeol.demos.instance(el)` gives the same handle for auto-mounted slots). `data-mode="poster"` draws `poster()` only.
B4: build a phone with `Sondeol.dk.phone(container)` → `{ phone, screen }`, clear your assembly parts out of `screen`, then
`Sondeol.demos.mount('field-app', screen, { frame: false })`; demos call `dk.phone(root)` and it honours `frame:false`.
**Scoped kit (`opts.dk`)**: `dk.wait(ms)` (pauses with the demo; never resolves after destroy, so sequences just stop),
`dk.tl(vars) dk.to() dk.from() dk.fromTo() dk.set()` (GSAP, paused with the demo), `dk.count(el, to, {from, dur=.4, steps=8, format})`,
`dk.on(target, type, fn)` (removed on destroy), `dk.run(asyncFn)`, `dk.auto(seq, {controls, onStop})` (claims the loop,
adds the pause button, stops on the visitor's first click/key; `reason` = done | takeover | reduced | error; under reduced
motion it does not run and calls onStop('reduced') at once), `dk.hint(el)` / `dk.hint(null)`, `dk.toast(text)` (2.4s),
`dk.restart()` (clean remount: wire your [처음부터 다시] to it), `dk.emit(type, detail)` (→ page's `onEvent`), `dk.reduced`,
`dk.dur(s)` (0 when reduced), `dk.paused`, `dk.alive`, `dk.root`, `dk.mode`, `dk.scenario`.
**Stateless helpers** (also `Sondeol.dk`): `dk.el(tag, {class, text, html, style:{}, on:{}, dataset:{}, ...attrs}, children)`,
`dk.html(str)`, `dk.esc`, `dk.num(n)` "1,284,000", `dk.won(n)` "1,284,000원", `dk.chip(text, 'ok|warn|danger|info|idle')`,
`dk.app(root, {title, tagText})` → `{app, bar, tools, body}`, `dk.win(root, {title})` → `{win, bar, tools, body}`,
`dk.phone(root, {fit=true, width, tag=true, frame})` → `{phone, screen}`, `dk.table(cols, rows, {caption})` → `{wrap, table, tbody, add(cells, {top, fresh})}`
(col = '이름' or `{label, num: true}`; a cell may be a Node), `dk.bars(el, data, {max, gap, grow, label})` → `{svg, rects, update(data)}`
(data numbers or `{value, tone: 'warn'|'danger'|'ok'|'muted'|'hi'}`), `dk.hbars(el, [{label, value, tone}], {max, format})`,
`dk.spark(el, data, {area, min, max})`, `dk.catalog`, `dk.people` (the 10 names), `dk.partners` (the 8 거래처).
**Kit classes**: `.dk-app` `.dk-app__bar .dk-app__title .dk-app__tools .dk-app__body`, `.dk-win` (+ `__bar __title __tools __body`),
`.dk-phone .dk-phone--fit .dk-phone__screen .dk-phone__screen--bare .dk-phone__island .dk-phone__tag .dk-phone__head .dk-phone__view`,
`.dk-tabbar .dk-tabbar__item` (`aria-current="page"` = active), `.dk-table` (`.num`, `tr.is-selected`, `tr[data-clickable]`, `.dk-row--new`),
`.dk-chip--ok|warn|danger|info|idle`, `.dk-btn .dk-btn--primary .dk-btn--icon .dk-btn--block` (44px, 48 in phones), `.dk-figure .dk-figure--lg`,
`.dk-label .dk-muted`, `.dk-field .dk-input .dk-select .dk-textarea .dk-error` (`aria-invalid`), `.dk-check` ("확인 필요" cell: warn, never marker yellow),
`.dk-list .dk-list__item .dk-list__main .dk-list__title .dk-list__sub`, `.dk-card .dk-panel`, `.dk-thread .dk-sms .dk-sms--out .dk-sms__meta`,
`.dk-drawer` / `.dk-slide` (+ `.is-open`: 400ms drawer ease in, 250ms out), `.dk-toast`, `.dk-hint`, `.dk-axis`.
Mini layouts switch with `@container dk (min-width: 560px) { .dm-<slug> … }` (the `.demo-root` is the container); no viewport media queries.
Every `.dk-app`/`.dk-win` bar shows "예시 데이터", every phone shows "예시": keep them (`tag: false` only when the host already shows one).
**Full-screen page** (`demos/<slug>/index.html`): skeleton of section 1 without header/footer markers and without the page
script, `<meta name="robots" content="noindex">`, `<meta name="theme-color" content="#0B1220">`, then:
```html
<body data-page="demo" class="dk-page">
  <header class="dk-top">
    <a class="dk-top__back" href="../index.html" data-dk-back><svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span><span data-cfg="name">손덜</span>로 돌아가기</span></a>
    <h1 class="dk-top__name">주문이 알아서 모이는 화면</h1>
    <a class="btn btn--on-stage dk-top__cta" href="../../request/index.html" data-intent='{"demo":"order-hub","services":["automation"]}'>이런 화면 만들기 상담</a>
  </header>
  <p class="dk-notice">예시 데이터로 만든 체험용 화면입니다. 실제 회사나 고객의 정보가 아닙니다.</p>
  <main id="main" tabindex="-1" class="dk-main">
    <div class="stage dk-stage"><div class="demo-slot" data-demo="order-hub" data-mode="full"><div class="demo-slot__fallback">…</div></div></div>
    <div class="dk-about">
      <section><h2>이 화면에서 볼 것</h2><ul><li>…</li><li>…</li><li>…</li></ul></section>
      <section><h2>실제로 만들 때 달라지는 것</h2><ul><li>…plan's 달라지는 것…</li></ul></section>
    </div>
    <nav class="dk-more" aria-labelledby="more-title" data-dk-more><h2 id="more-title">다른 데모</h2><ul>
      <li><a href="../statement-scan/index.html"><span>거래명세서 사진을 표로</span><span>열어 보기</span></a></li> …3…
    </ul></nav>
  </main>
</body>
```
The back link goes back in history when the visitor came from this site, else to `../index.html`. If `[data-dk-more]` has
no links, the kit fills the next three from `dk.catalog`.

**`day-compare` extra (PLAN-v3 3.6; pages 종합 S4, 자동화 S3, 업무앱 S5 only mount it, no scroll link):** its `mount()`
returns `{ destroy(), show(state), setSplit(p) }`. `show('now'|'after')` switches with its motion (at once under reduced
motion). `setSplit(p)` is for compatibility only: `p >= 0.5` means `show('after')`, otherwise `show('now')`; same state, no-op.
New code does not call it. The demo calls `dk.emit('grab')` once, the first time the visitor uses its segment (safe if old
page code still listens), and keeps `dk.emit('scenario', …)`. Pages mount it and nothing more: no ScrollTrigger link.

## 6b. Added in the v2 fix round (all backward compatible)
- **Tokens**: `--fs-display-1l` (one-line h1 at >=768, clamp 40-80px), `--section` now 88-128px (was up to 160),
  `--ring` / `--ring-on-stage` / `--ring-warn` (box-shadow rings: `box-shadow: var(--ring)`), `--sh-sheet` (shadow for
  bottom sheets/drawers that shows the top edge), `--header-glass-dark`.
- **Classes**: `.chip` on dark surfaces (inside `.stage`, `.cta-band`, `.on-stage`) and `.chip--dark` become outline chips in
  on-stage colours; `.hint-dot` (+ `Sondeol.hint(el)`) is the page-level "press here" dot (two quick rings, then one every
  6s; a still ring under reduced motion); `.no-stroke` opts a light drawing inside `.stage` out of the 1x text-stroke;
  `.calc__side` (compact calculator: inputs and formula share the left column).
- **Lazy demos**: `<div class="demo-slot" data-demo="x" data-demo-src="../demos/x/demo.js" data-demo-css="../demos/x/demo.css">`
  loads the files when the slot comes near (or gets focus), then mounts. For `data-manual` slots: `Sondeol.demos.load(slug,
  {js, css}).then((def) => def && Sondeol.demos.mount(slug, el, opts))`. Remove the demo's `<link>`/`<script>` from `<head>`.
- **Focus hand-off**: when a slot mounts while focus is inside it (Tab onto the fallback link), focus moves to the demo's
  first control with `preventScroll`. After `dk.restart()` / `h.reset()` focus goes to `[data-dk-primary]` (or the first
  `.dk-btn--primary`). Mark a demo's main action with `data-dk-primary` when it is not a `.dk-btn--primary`.
- **Kit options**: `opts.pause: false` in `Sondeol.demos.mount(slug, el, { frame: false, pause: false })` (or
  `dk.auto(seq, { pause: false })`) = no pause button inside the demo; the host's own pause calls `h.pause()`/`h.resume()`.
  The pause button now stays in place, hidden (`.dk-pause.is-spent`), when the auto run stops, so nothing shifts under a
  pressing finger. `dk.phone()` adds `.dk-phone__tools` (top right of the status row) and the kit puts the pause button there.
  `dk.toast(text, { top: true, host })`: `top` shows it under the phone's status row; inside a phone with a `.dk-tabbar` the
  toast sits above the tab bar automatically. `dk.focus(el)` focuses without scrolling the page and reveals el inside its own
  scroll box; `dk.reveal(el)` does only the reveal; `dk.hint(el, { reveal: true })` does the same for the hint.
  `.dk-hinted` no longer overrides the focus ring. `.dk-drawer` uses `--sh-sheet`.
- **Full-screen demo pages**: the demo element (the first child of `.demo-root`) gets `max-height: var(--dk-full-h)` =
  `min(800px, max(480px, 100svh - --dk-chrome))`; `--dk-chrome` is measured by `dk.page()` (top bar + notice + paddings),
  so the main action is on the first screen. A demo that must be long adds `.dk-free` to its own element (day-compare,
  statement-scan, reminder-flow and the stacked phone + window layouts are exempt in demo-kit.css until they carry it).
  With scripts off `.dk-stage` loses its 560px minimum, and on every page a `.stage` holding a `.demo-slot` (and the slot's
  parent and the slot) drop their fixed heights, so the fallback panel (now a solid `--c-raised` panel) is all you see.
- **Hint dot on small targets**: on a target narrower than 160px or lower than 40px, `dk.hint()` and `Sondeol.hint()` put the
  dot on the outer top-right corner (`.dk-hint--corner`, `.hint-dot--corner`) so it never touches the label.
- **Mount re-entrancy**: an instance is registered before `def.mount()` runs, so a demo that moves focus inside its own
  `mount()` (or a restart with focus inside) cannot trigger a second mount; `mount()` during a mount of the same slot
  returns the one in progress.
- **Touch**: `.seg__item` 44px, `.calc__range` 44px, `.cta-band__contact a` and `.demo-slot__fallback a` 48px on phones.
- **Removed**: `overscroll-behavior: contain` on kit scroll boxes (it trapped page scrolling on phones).

## 6c. Mini contract v3 (mobile audit v3-mobile.md B-1, I-2, I-3)
1. `data-mode="mini"`: no vertical inner scroller. `.demo-root` carries `data-mode` (the mode actually mounted, so a
   mini slot mounted as `pair` is not mini). The kit gives `.dk-app`/`.dk-win` `height: auto` and their bodies
   `overflow: visible`; `.dk-phone__view` keeps the phone's height and uses `overflow: hidden`. Demo owners make the
   content fit.
2. At <= 767px a mini renders <= 520px tall (553px usable on a 390x664 phone between the collapsed header and the dock).
3. Page slots: a pre-mount `min-height`, never a fixed `height`; the slot follows its content.
4. Full-screen (`.dk-page`) only: `dk.hint(el)` scrolls the hinted control into view (`block: 'center'`,
   `scroll-margin: 110px 0 24px`), skipped within 600ms of a hand scroll (wheel, touch, keys). Never in a mini.
5. A swipe over any mini moves the page every time.
Also: on phones `.dk-main` starts at `--sp-4`, `--dk-full-h` has a 420px floor and the notice shows its first sentence
only (`dk.page()` wraps the rest in `.dk-notice__more`). Sideways phones (`orientation: landscape` and height <= 480px):
`.dk-top` and `.site-header` are static, the dock is hidden, `--dk-full-h: max(300px, 100svh - 24px)`.
Shell (I-1, I-5): the phone header does not reopen on an upward scroll while focus is in, or a finger went down within 4s
on, a `.demo-slot` or `.stage`; the dock steps aside while a `.demo-slot` fills 60% of the screen. Calculator sliders
are `touch-action: pan-y` and go back to their value when the browser takes the touch for a scroll (`pointercancel`).

## 7. Things that bite
- **gsap.matchMedia skips your function when no condition matches.** `mm.add({ motion: '…no-preference', wide: '…768' }, fn)`
  never runs fn on a narrow screen with reduced motion, so the still frame is never set up. Use `Sondeol.media(conditions, fn)`
  (adds `all: 'all'`), or add `all: 'all'` yourself to every object you pass to `Sondeol.mm.add`. A single query string is fine.
- Focus a control inside a demo or a scroll box with `el.focus({ preventScroll: true })` (or `dk.focus(el)`); a bare
  `focus()` scrolls the whole page.
- `.seg` gets a thumb and a label copy appended after its items: select items with `.seg__item`, not bare `:nth-child`.
- Anything moving for more than 5s needs a pause control (`Sondeol.pauseButton` or `dk.auto`) and a `Sondeol.loop` claim.
- Under reduced motion: no autoplay, final still frames, opacity changes only (`mm.add('(prefers-reduced-motion: reduce)', …)`).
- The phone dock is absent on `request`; header CTA is hidden there. The footer reserves room for the dock on phones.
- Root `index.html` is wrapped by the artifact host: rely on `html.js` and `body[data-page]` only.
- 1x screens: site.css and demo-kit.css end with the legibility block (thin strokes on dark text). New dark surfaces in a
  page: add `.on-stage` to them so they get the dark context and the 1x treatment.
