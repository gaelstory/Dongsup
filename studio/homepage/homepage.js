/* 손덜 홈페이지 페이지 (PLAN-v2.md 4.2).
   Moved from the v1 studio script (git aab4124): the blind stage (initStage, paint, the poster fallback), the portfolio filter and "더 보기",
   the sample previews in the price table and the process scroll progress. New: the filmstrip under the stage.
   The HTML reads and works without this file. Hidden start states are only ever created here, after html.js. */
(function () {
  'use strict';

  var S = window.Sondeol;
  if (!S) return;                       // shell missing: the static page still reads
  var G = window.gsap || null;
  var doc = document;
  var $ = S.$, $$ = S.$$, esc = S.esc;
  var mq = function (q) { return window.matchMedia(q); };
  var mqReduce = mq('(prefers-reduced-motion: reduce)');
  var mqTablet = mq('(min-width: 768px)');
  var mqDesk = mq('(min-width: 960px)');
  var mqFine = mq('(hover: hover) and (pointer: fine)');
  var onMq = function (m, fn) { if (m.addEventListener) m.addEventListener('change', fn); else m.addListener(fn); };
  var has = function (name) { return !!(G && window[name]); };
  var reduced = function () { return mqReduce.matches; };
  var wait = S.wait;
  var SHOT = /[?&]shot=1(?:&|$)/.test(location.search);   // still frame for screenshots: no autoplay, no entrance
  var THUMBS = '../assets/thumbs/';
  var STAGE_SIZES = '(min-width: 960px) 1000px, 92vw';
  var CYCLE = 4.5;                      // seconds per mockup (PLAN 4.2)
  var FIRST = 2.2;                      // the first turn comes early, inside the first five seconds

  function refresh() { if (has('ScrollTrigger')) window.ScrollTrigger.refresh(); }

  /* ---------------------------------------------------------------- thumbnails */
  // Until a screenshot arrives (or if it fails) the plain poster underneath shows the mockup's name.
  function watchImg(img, onBroken, onOk) {
    if (!img) return;
    var broken = function () { img.hidden = true; if (onBroken) onBroken(); };
    if (img.complete) {
      if (img.naturalWidth === 0) broken(); else if (onOk) onOk();
      return;
    }
    img.addEventListener('error', broken, { once: true });
    if (onOk) img.addEventListener('load', onOk, { once: true });
  }

  function paint(holder, s) {
    var p = holder.querySelector('.hp-poster');
    if (!p) {
      p = doc.createElement('span');
      p.className = 'hp-poster';
      p.setAttribute('aria-hidden', 'true');
      holder.insertBefore(p, holder.firstChild);
    }
    var ok = s.status === 'ok';
    p.classList.toggle('has-img', ok);
    p.style.backgroundImage = ok ? 'url("' + s.url + '")' : '';
    if (p._slug !== s.slug) { p.innerHTML = '<span class="hp-poster__name">' + esc(s.name) + '</span>'; p._slug = s.slug; }
  }

  /* ---------------------------------------------------------------- S1 blind stage */
  function initStage() {
    var unit = $('[data-stage-unit]');
    if (!unit) return;
    var stage = $('[data-stage]', unit);
    var area = $('[data-stage-area]', unit);
    var win = $('[data-win]', unit);
    var view = $('[data-stage-link]', unit);
    var base = $('[data-stage-base]', unit);
    var urlEl = $('[data-stage-url]', unit);
    var hl = $('[data-stage-hl]', unit);
    var cap = $('[data-stage-caption]', unit);
    var nav = $('[data-stage-nav]', unit);
    var toggle = $('[data-stage-toggle]', unit);
    var floor = $('[data-floor]', unit);
    var strip = $('[data-strip]');
    var title = $('[data-hero-title]');

    var slides = $$('.hp-card').map(function (c) {
      var slug = c.getAttribute('data-slug');
      return { slug: slug, name: c.getAttribute('data-name'), kind: c.getAttribute('data-kind'), href: '../work/' + slug + '/index.html', v: {}, btn: null };
    });
    var L = slides.length;
    if (!L || !stage || !view) return;

    // one record per image size: phones take the 720px file, wider screens let srcset choose and paint currentSrc
    var variant = function () { return mqTablet.matches ? 'wide' : 'phone'; };
    var rec = function (s) { var k = variant(); return s.v[k] || (s.v[k] = { status: 'unknown', src: '' }); };
    var look = function (s) { var r = rec(s); return { slug: s.slug, name: s.name, status: r.status, url: r.src }; };
    var cur = 0;
    var built = null;
    var baseImg = $('[data-stage-img]', base);
    watchImg(baseImg, function () { rec(slides[0]).status = 'broken'; }, function () {
      var r = rec(slides[0]);
      r.status = 'ok';
      r.src = baseImg.currentSrc || baseImg.src;
      if (built && cur === 0) built.fronts.forEach(function (f) { paint(f, look(slides[0])); });
    });
    nav.hidden = false;

    // Resolves with the image status, or 'timeout' after ms. A late screenshot still replaces the poster if its slide is up.
    function ensure(s, ms) {
      var r = rec(s);
      if (r.status === 'ok' || r.status === 'broken') return Promise.resolve(r.status);
      if (!r.ready) {
        r.ready = new Promise(function (res) {
          var img = new Image();
          img.onload = function () {
            (img.decode ? img.decode() : Promise.resolve()).catch(function () {}).then(function () {
              r.status = 'ok';
              r.src = img.currentSrc || img.src;
              res('ok');
              arrived(s);
            });
          };
          img.onerror = function () { r.status = 'broken'; res('broken'); };
          img.decoding = 'async';
          var small = THUMBS + s.slug + '-720.jpg', full = THUMBS + s.slug + '.jpg';
          if (variant() === 'phone') {
            img.src = small;
          } else {
            img.sizes = STAGE_SIZES;
            img.srcset = small + ' 720w, ' + full + ' 1440w';
            img.src = full;
          }
        });
      }
      return Promise.race([r.ready, wait(ms || 1500).then(function () { return 'timeout'; })]);
    }
    function arrived(s) {
      if (slides[cur] !== s || tl) return;
      if (built) built.fronts.forEach(function (f) { paint(f, look(s)); });
      else showOnBase(s, false);
    }

    /* filmstrip (new in v2): every first screen in a row, the one on stage outlined */
    function buildStrip() {
      if (!strip) return;
      var list = doc.createElement('ul');
      list.className = 'hp-strip__list';
      var tag = doc.createElement('li');
      tag.className = 'hp-strip__tag';
      tag.innerHTML = '<span class="tag-ex">예시</span>';
      list.appendChild(tag);
      slides.forEach(function (s, i) {
        var li = doc.createElement('li');
        var b = doc.createElement('button');
        b.type = 'button';
        b.className = 'hp-strip__btn';
        b.setAttribute('aria-label', s.name + ' 시안 보기');
        var img = doc.createElement('img');
        img.alt = '';
        img.width = 96;
        img.height = 60;
        img.loading = 'lazy';
        img.decoding = 'async';
        img.addEventListener('error', function () { img.hidden = true; });
        img.src = THUMBS + s.slug + '-720.jpg';
        b.appendChild(img);
        b.addEventListener('click', function () { request(i, true); });
        li.appendChild(b);
        list.appendChild(li);
        s.btn = b;
      });
      strip.appendChild(list);
      strip.hidden = false;
      // one tab stop for the whole strip; arrow keys, Home and End move between thumbnails (roving tabindex)
      strip.addEventListener('keydown', function (e) {
        var i = slides.findIndex(function (s) { return s.btn === doc.activeElement; });
        if (i < 0) return;
        var to = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? L - 1 : null;
        if (to == null) return;
        e.preventDefault();
        to = Math.max(0, Math.min(L - 1, to));
        rove(to);
        slides[to].btn.focus();
      });
      markStrip(cur, false);
    }
    function rove(i) { slides.forEach(function (s, k) { if (s.btn) s.btn.tabIndex = k === i ? 0 : -1; }); }
    // the strip never moves by itself: it only scrolls to the chosen thumbnail when the visitor chose it (PLAN 4.2)
    function markStrip(i, scroll) {
      slides.forEach(function (s, k) {
        if (!s.btn) return;
        if (k === i) s.btn.setAttribute('aria-current', 'true'); else s.btn.removeAttribute('aria-current');
      });
      if (!strip) return;
      if (!strip.contains(doc.activeElement)) rove(i);
      var b = slides[i].btn;
      if (!scroll || !b || strip.scrollWidth <= strip.clientWidth + 1) return;
      var left = b.offsetLeft, w = b.offsetWidth, sl = strip.scrollLeft, sw = strip.clientWidth;
      if (left >= sl && left + w <= sl + sw) return;
      strip.scrollTo({ left: Math.max(0, left - (sw - w) / 2), behavior: reduced() ? 'auto' : 'smooth' });
    }

    /* caption, link, address: they answer at once, the picture follows */
    function setMeta(s, i, user) {
      view.setAttribute('href', s.href);
      view.setAttribute('aria-label', s.name + ' 컨셉 시안 열어 보기');
      cap.innerHTML = '시안 <span class="num">' + String(i + 1).padStart(2, '0') + '</span> / ' + L + ', <strong>' + esc(s.name) + '</strong>, ' + esc(s.kind);
      var text = s.slug + '.kr';
      if (has('ScrambleTextPlugin') && !reduced()) {
        G.to(urlEl, { duration: 0.5, ease: 'none', overwrite: true, scrambleText: { text: text, chars: 'abcdefghijklmnopqrstuvwxyz-', speed: 0.9 } });
      } else {
        urlEl.textContent = text;
      }
      markStrip(i, !!user);
    }

    /* slats, and the floor lines under the window */
    function setSize() { stage.style.setProperty('--sh', view.clientHeight + 'px'); }
    if ('ResizeObserver' in window) new ResizeObserver(setSize).observe(view);
    setSize();

    function build(n) {
      var wrap = doc.createElement('span');
      wrap.className = 'hp-slats';
      wrap.setAttribute('aria-hidden', 'true');
      stage.style.setProperty('--n', n);
      var B = { wrap: wrap, n: n, lifts: [], flips: [], fronts: [], backs: [], fShades: [], bShades: [], gloss: [], bGloss: [], floor: [] };
      for (var i = 0; i < n; i++) {
        var slat = doc.createElement('span');
        slat.className = 'hp-slat';
        slat.style.setProperty('--i', i);
        var lift = doc.createElement('span');
        lift.className = 'hp-slat__lift';
        var flip = doc.createElement('span');
        flip.className = 'hp-slat__flip';
        var front = doc.createElement('span');
        front.className = 'hp-face';
        front.innerHTML = '<span class="hp-face__gloss"></span><span class="hp-face__shade"></span>';
        var back = doc.createElement('span');
        back.className = 'hp-face hp-face--back';
        back.innerHTML = '<span class="hp-face__gloss"></span><span class="hp-face__shade"></span>';
        flip.append(front, back);
        lift.appendChild(flip);
        slat.appendChild(lift);
        wrap.appendChild(slat);
        B.lifts.push(lift); B.flips.push(flip); B.fronts.push(front); B.backs.push(back);
        B.fShades.push($('.hp-face__shade', front)); B.bShades.push($('.hp-face__shade', back));
        B.gloss.push($('.hp-face__gloss', front)); B.bGloss.push($('.hp-face__gloss', back));
        paint(front, look(slides[cur]));
        if (floor) {
          var line = doc.createElement('span');
          line.style.transform = 'scaleX(' + (0.94 + i * 0.06 / n).toFixed(3) + ')';   // nearer lines a little wider
          floor.appendChild(line);
          B.floor.push(line);
        }
      }
      view.appendChild(wrap);
      stage.classList.add('is-built');
      return B;
    }
    function teardown() {
      if (!built) return;
      built.wrap.remove();
      if (floor) floor.textContent = '';
      built = null;
      stage.classList.remove('is-built');
      showOnBase(slides[cur], false);
    }

    // reduced motion, no GSAP: a 150ms opacity cross-fade on the base layer
    function showOnBase(s, fade) {
      var layer = doc.createElement('span');
      layer.className = 'hp-fade';
      paint(layer, look(s));
      base.appendChild(layer);
      var cleanup = function () { $$(':scope > :not(:last-child)', base).forEach(function (n) { n.remove(); }); };
      if (fade && layer.animate) layer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'linear' }).finished.then(cleanup, cleanup);
      else cleanup();
    }

    /* the flip. One wanted target: rapid clicks add up, and a running flip hurries (timeScale) instead of jumping. */
    var tl = null, want = null, wantDir = 1, waiting = false, lastY = null, liftPaused = false;
    function pointerIndex(n) {
      if (lastY == null) return 0;
      var h = view.clientHeight / n;
      return Math.max(0, Math.min(n - 1, Math.floor(lastY / h)));
    }
    function go(dir, user) {
      var from = want != null ? want : cur;
      request((from + dir + L) % L, user, dir);
    }
    function request(target, user, dir) {
      if (user) {
        cap.setAttribute('aria-live', 'polite');
        if (firstPending) { firstPending = false; settleMark(); }
      }
      if (target === cur && want == null && !tl && !waiting) { if (user) startTimer(); return; }
      want = target;
      wantDir = dir || (target > cur ? 1 : -1);
      killTimer();
      setMeta(slides[target], target, user);
      pump(user);
    }
    function pump(user) {
      if (tl) { tl.timeScale(3); return; }
      if (waiting) return;
      if (want == null || want === cur) { want = null; after(); return; }
      var target = want, dir = wantDir;
      waiting = true;
      // a click answers quickly; autoplay can wait up to 2s more for the real screenshot
      ensure(slides[target], user ? 1200 : 3500).then(function () {
        waiting = false;
        if (!alive) return;
        if (want !== target) { pump(true); return; }
        flipTo(target, dir);
      });
    }
    function flipTo(target, dir) {
      var s = slides[target];
      if (!built || !G) {
        showOnBase(s, true);
        cur = target;
        pump(false);
        return;
      }
      var B = built;
      B.backs.forEach(function (b) { paint(b, look(s)); });
      var st = { each: 0.045, from: pointerIndex(B.n) };
      liftPaused = true;
      resetLift(true);
      G.to(hl, { scaleX: 0, duration: 0.3, ease: 'out', overwrite: true });
      tl = G.timeline({
        onComplete: function () {
          B.fronts.forEach(function (f) { paint(f, look(s)); });
          G.set(B.flips, { rotationX: 0 });
          G.set(B.fShades.concat(B.bShades, B.bGloss, B.floor), { opacity: 0 });
          cur = target;
          tl = null;
          liftPaused = false;
          pump(false);
        }
      });
      tl.to(B.flips, { rotationX: dir > 0 ? -180 : 180, duration: 0.7, ease: 'inOut', stagger: st }, 0)
        .to(B.fShades, { opacity: 0.55, duration: 0.35, ease: 'none', stagger: st }, 0)
        .fromTo(B.bShades, { opacity: 0.55 }, { opacity: 0, duration: 0.35, ease: 'none', stagger: st, immediateRender: false }, 0.35)
        // light catches each slat once as its new face comes up
        .to(B.bGloss, { opacity: 0.25, duration: 0.175, ease: 'out', stagger: st }, 0.35)
        .to(B.bGloss, { opacity: 0, duration: 0.175, ease: 'none', stagger: st }, 0.525);
      if (B.floor.length) {
        // each slat's shadow crosses the floor under the window in the same order
        tl.to(B.floor, { opacity: 0.6, duration: 0.3, ease: 'out', stagger: st }, 0.1)
          .to(B.floor, { opacity: 0, duration: 0.35, ease: 'none', stagger: st }, 0.4);
      }
    }
    function after() {
      startTimer();
      ensure(slides[(cur + 1) % L]);
    }

    /* autoplay: the address line fills while each mockup is up; it stops for any reason in `reasons`.
       The first turn (2.2s, PLAN 4.2) also runs under a resting mouse: hover only holds it from the second turn on. */
    var reasons = new Set();
    var timer = null, first = true, firstPending = true, alive = true;
    function holding() {
      var h = false;
      reasons.forEach(function (r) { if (!(r === 'hover' && firstPending)) h = true; });
      return h;
    }
    function setHl(v) { if (hl) { if (G) G.to(hl, { scaleX: v, duration: 0.3, ease: 'out', overwrite: true }); else hl.style.transform = 'scaleX(' + v + ')'; } }
    function settleMark() { if (title && G) G.to(title, { '--mk': 1, duration: 0.3, ease: 'out', overwrite: 'auto' }); }
    function blocked() { return !G || reasons.has('reduce') || reasons.has('user') || reasons.has('shot'); }
    function killTimer() { if (timer) { timer.kill(); timer = null; } }
    function startTimer() {
      killTimer();
      if (blocked()) {
        setHl(1);
        if (first) { first = false; firstPending = false; settleMark(); }
        syncLive();
        return;
      }
      var d = first ? FIRST : CYCLE;
      var isFirst = first;
      first = false;
      timer = G.timeline({ onComplete: function () { timer = null; firstPending = false; go(1, false); } });
      timer.fromTo(hl, { scaleX: 0 }, { scaleX: 1, duration: d, ease: 'none' }, 0);
      // idea 1 of the review: a brand line runs under "월 5만 원" and hands straight into the first flip
      if (isFirst && title) timer.fromTo(title, { '--mk': 0 }, { '--mk': 1, duration: 0.4, ease: 'out' }, d - 0.4);
      if (holding()) timer.pause();
      syncLive();
    }
    function syncLive() { cap.setAttribute('aria-live', timer && !holding() ? 'off' : 'polite'); }
    function pause(r) { reasons.add(r); if (timer && holding()) timer.pause(); syncLive(); }
    function resume(r) {
      reasons.delete(r);
      if (timer && !holding()) timer.resume();
      syncLive();
    }

    // one loop at a time on the site: the stage plays only while it holds Sondeol.loop (on screen, tab visible)
    var owner = { el: stage, play: function () { resume('loop'); }, pause: function () { pause('loop'); } };
    reasons.add('loop');

    var pb = S.pauseButton(toggle, function (paused) {
      if (paused) {
        reasons.add('user');
        killTimer();
        setHl(1);
        if (firstPending) { firstPending = false; settleMark(); }
        S.loop.release(owner);
      } else {
        reasons.delete('user');
        reasons.add('loop');
        S.loop.claim(owner);
        if (!tl && !waiting) startTimer();
      }
      syncLive();
    }, { pauseLabel: '자동 넘김 멈춤', playLabel: '자동 넘김 시작' });

    $('[data-stage-prev]', unit).addEventListener('click', function () { go(-1, true); });
    $('[data-stage-next]', unit).addEventListener('click', function () { go(1, true); });

    // hover holds autoplay only over the window itself, not the whole stage band
    win.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') pause('hover'); });
    win.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') resume('hover'); });
    unit.addEventListener('focusin', function (e) {
      var fv = false;
      try { fv = e.target.matches(':focus-visible'); } catch (err) { fv = true; }
      if (fv) pause('focus');
    });
    unit.addEventListener('focusout', function (e) { if (!unit.contains(e.relatedTarget)) resume('focus'); });

    /* pointer: the window leans up to 3 degrees toward the pointer (measured on the window), slats near it part like a blind */
    var liftTo = [], glossTo = [], tiltX = null, tiltY = null, liftRaf = 0, px = 0, py = 0, liftOn = false;
    function resetLift(fast) {
      liftTo.forEach(function (f) { f(0); });
      glossTo.forEach(function (f) { f(0); });
      if (fast && built) G.set(built.gloss, { opacity: 0 });
    }
    var clamp1 = function (v) { return Math.max(-1, Math.min(1, v)); };
    function liftFrame() {
      liftRaf = 0;
      if (!liftOn) return;
      if (tiltX) {
        var a = area.getBoundingClientRect();
        var wl = a.left + win.offsetLeft, wt = a.top + win.offsetTop;
        tiltX(clamp1(((px - wl) / win.offsetWidth) * 2 - 1) * 3);
        tiltY(clamp1(((py - wt) / win.offsetHeight) * 2 - 1) * -3);
      }
      if (!built || liftPaused) return;
      var rect = view.getBoundingClientRect();
      var n = built.n, h = rect.height / n, y = py - rect.top;
      for (var i = 0; i < n; i++) {
        var d = (y - (i + 0.5) * h) / h;
        var w = Math.exp(-(d * d) / 1.6);
        liftTo[i](-9 * w);
        glossTo[i](w * 0.3);
      }
    }
    function onMove(e) {
      if (e.pointerType !== 'mouse') return;
      px = e.clientX;
      py = e.clientY;
      lastY = e.clientY - view.getBoundingClientRect().top;
      if (!liftRaf) liftRaf = requestAnimationFrame(liftFrame);
    }
    function onLeave() {
      resetLift();
      if (tiltX) { tiltX(0); tiltY(0); }
    }
    view.addEventListener('pointerdown', function (e) { lastY = e.clientY - view.getBoundingClientRect().top; }, { passive: true });

    /* touch: swipe sideways for the previous or next mockup, a tap opens it */
    var swipedAt = 0, swiped = false;
    view.addEventListener('click', function (e) { if (Date.now() - swipedAt < 600) e.preventDefault(); });

    /* motion modes */
    function setup() {
      var c = { reduce: reduced(), desk: mqTablet.matches, fine: mqFine.matches };
      var observer = null;
      alive = true;
      if (SHOT) reasons.add('shot');
      if (c.reduce || !G) {
        reasons.add('reduce');
        toggle.hidden = true;
        killTimer();
        S.loop.release(owner);
        if (hl) hl.style.transform = 'scaleX(1)';
        if (title && G) G.set(title, { '--mk': 1 });
        firstPending = false;
        return function () { reasons.delete('reduce'); };
      }
      toggle.hidden = !!SHOT;
      built = build(c.desk ? 9 : 6);
      if (c.fine) {
        liftTo = built.lifts.map(function (s) { return G.quickTo(s, 'rotationX', { duration: 0.35, ease: 'out' }); });
        glossTo = built.gloss.map(function (g) { return G.quickTo(g, 'opacity', { duration: 0.35, ease: 'out' }); });
        tiltX = G.quickTo(win, 'rotationY', { duration: 0.5, ease: 'out' });
        tiltY = G.quickTo(win, 'rotationX', { duration: 0.5, ease: 'out' });
        liftOn = true;
        area.addEventListener('pointermove', onMove, { passive: true });
        area.addEventListener('pointerleave', onLeave);
      }
      if (!c.fine && has('Observer')) {
        observer = window.Observer.create({
          target: view,
          type: 'touch,pointer',
          lockAxis: true,
          tolerance: 40,
          onPress: function () { swiped = false; },
          onLeft: function () { if (!swiped) { swiped = true; swipedAt = Date.now(); go(1, true); } },
          onRight: function () { if (!swiped) { swiped = true; swipedAt = Date.now(); go(-1, true); } }
        });
      }
      if (!pb || !pb.paused) S.loop.claim(owner);
      startTimer();
      return function () {
        alive = false;
        if (tl) { var t = tl; tl = null; t.progress(1); }
        want = null;
        waiting = false;
        killTimer();
        if (observer) observer.kill();
        area.removeEventListener('pointermove', onMove);
        area.removeEventListener('pointerleave', onLeave);
        liftOn = false;
        liftTo = []; glossTo = [];
        if (tiltX) { G.set(win, { clearProps: 'transform' }); tiltX = tiltY = null; }
        teardown();
      };
    }
    buildStrip();
    var cleanup = setup();
    var rebuild = function () { cleanup(); cleanup = setup(); };
    [mqReduce, mqTablet, mqFine].forEach(function (m) { onMq(m, rebuild); });
    ensure(slides[1]);
  }

  /* ---------------------------------------------------------------- S1 headline: lines rise 12px once, on load */
  function initHero() {
    var title = $('[data-hero-title]');
    if (!title || !G || SHOT) return;
    S.mm.add('(prefers-reduced-motion: no-preference)', function () {
      var split = null, alive = true, shown = false, rise = null;
      G.set(title, { autoAlpha: 0 });
      var reveal = function () { if (!shown) { shown = true; G.set(title, { autoAlpha: 1 }); } };
      var safety = setTimeout(reveal, 1500);
      Promise.race([S.fonts, wait(700)]).then(function () {
        if (!alive) return;
        try {
          // From 960px the headline is one line (its <br> is hidden in CSS). SplitText would still break at the <br>
          // and show two lines until revert(), shifting the stage (review F-I2), so the whole title rises instead.
          if (mqDesk.matches || !has('SplitText')) {
            reveal();
            rise = G.from(title, { y: 12, autoAlpha: 0, duration: 0.6, ease: 'out', clearProps: 'transform' });
          } else {
            split = window.SplitText.create(title, { type: 'lines', linesClass: 'hp-line' });
            reveal();
            G.from(split.lines, {
              y: 12, autoAlpha: 0, duration: 0.6, stagger: 0.08, ease: 'out',
              onComplete: function () { if (split) { split.revert(); split = null; } }
            });
          }
        } catch (err) { reveal(); }
        clearTimeout(safety);
      });
      return function () {
        alive = false;
        clearTimeout(safety);
        if (rise) { rise.progress(1); rise = null; }
        if (split) { split.revert(); split = null; }
        reveal();
      };
    });
  }

  /* ---------------------------------------------------------------- S2 portfolio: filter, "더 보기" */
  function initPortfolio() {
    var grid = $('[data-grid]');
    if (!grid) return;
    var cards = $$('.hp-card', grid);
    cards.forEach(function (c) { watchImg($('.hp-img', c)); });

    var current = 'all', expanded = false;
    var moreWrap = $('[data-more]'), moreBtn = $('[data-more-btn]');
    var endBlock = $('[data-work-end]', grid);
    var shown = function (c) { return c.getClientRects().length > 0; };
    var matches = function (c, v) { return v === 'all' || c.getAttribute('data-category') === v; };

    // phones show six cards first; the rest wait behind one button (v1)
    function applyCollapse() {
      var collapse = !mqTablet.matches && current === 'all' && !expanded;
      grid.classList.toggle('is-collapsed', collapse);
      moreWrap.hidden = !collapse;
    }
    applyCollapse();
    onMq(mqTablet, function () { applyCollapse(); refresh(); });

    moreBtn.addEventListener('click', function () {
      var before = cards.filter(shown);
      expanded = true;
      applyCollapse();
      var added = cards.filter(function (c) { return shown(c) && before.indexOf(c) < 0; });
      if (added[0]) $('.hp-card__thumb', added[0]).focus({ preventScroll: true });
      if (G && !reduced()) G.from(added, { autoAlpha: 0, y: 12, duration: 0.4, ease: 'out', stagger: 0.03, clearProps: 'opacity,visibility,transform' });
      refresh();
    });

    var phase1 = null, flipTl = null;
    function layout(v) {
      cards.forEach(function (c) { c.hidden = !matches(c, v); });
      grid.classList.toggle('is-stagger', v === 'all');
      applyCollapse();
    }
    function setFilter(v) {
      if (v === current) return;
      if (phase1) phase1.progress(1);
      if (flipTl) flipTl.progress(1);
      current = v;
      if (!has('Flip') || reduced()) { layout(v); refresh(); return; }
      var leaving = cards.filter(function (c) { return shown(c) && !matches(c, v); });
      var nextUp = cards.filter(function (c) { return matches(c, v); });
      var targets = endBlock ? nextUp.concat(endBlock) : nextUp;
      var doLayout = function () {
        phase1 = null;
        var state = window.Flip.getState(targets);
        layout(v);
        G.set(leaving, { clearProps: 'opacity,transform' });
        flipTl = window.Flip.from(state, {
          duration: 0.5,
          ease: 'inOut',
          onEnter: function (els) { return G.fromTo(els, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.25, delay: 0.12, ease: 'out' }); },
          onComplete: function () { flipTl = null; G.set(targets, { clearProps: 'opacity,transform' }); refresh(); }
        });
      };
      if (leaving.length) phase1 = G.to(leaving, { opacity: 0, scale: 0.96, duration: 0.15, ease: 'out', onComplete: doLayout });
      else doLayout();
    }
    var seg = $('[data-filter]');
    if (seg) S.seg(seg, function (v) { setFilter(v); });
  }

  /* ---------------------------------------------------------------- S4 process: numbers light up as the steps pass */
  function initProcess() {
    var frame = $('[data-pframe]');
    var steps = $$('[data-step]');
    if (!frame || !steps.length || !has('ScrollTrigger')) return;
    S.mm.add({ desk: '(min-width: 960px)', reduce: '(prefers-reduced-motion: reduce)' }, function (ctx) {
      if (ctx.conditions.reduce) return;   // reduced motion: the finished still frame (all steps lit, drawing open), as in the HTML
      var draw = ctx.conditions.desk && has('DrawSVGPlugin');
      var strokes = function (n) {
        return $$('[data-layer="' + n + '"]', frame).reduce(function (a, g) { return a.concat($$('line, rect, path, circle', g)); }, []);
      };
      var fills = function (n) { return $$('[data-layer="' + n + '"] .pf-occ', frame); };
      var drawn = {};
      steps.forEach(function (s) { s.classList.remove('is-done'); });
      if (draw) {
        frame.classList.remove('is-open');
        for (var n = 1; n <= 5; n++) {
          G.set(strokes(n), { drawSVG: '0% 0%' });
          if (fills(n).length) G.set(fills(n), { fillOpacity: 0 });
        }
      }
      function reach(i) {
        steps.forEach(function (s, k) { s.classList.toggle('is-done', k < i); });
        if (!draw) return;
        var delay = 0;
        for (var n = 1; n <= Math.min(i, 5); n++) {
          if (drawn[n]) continue;
          drawn[n] = true;
          G.to(strokes(n), { drawSVG: '0% 100%', duration: 0.6, ease: 'out', stagger: 0.04, delay: delay });
          if (fills(n).length) G.to(fills(n), { fillOpacity: 1, duration: 0.4, ease: 'out', delay: delay });
          delay += 0.15;
        }
        frame.classList.toggle('is-open', i >= 6);
      }
      var triggers = steps.map(function (s, k) {
        return window.ScrollTrigger.create({
          trigger: s,
          start: 'top 60%',
          end: 'bottom 60%',
          onEnter: function () { reach(k + 1); },
          onEnterBack: function () { reach(k + 1); },
          onLeaveBack: function () { if (k === 0) reach(0); }
        });
      });
      // landing below the section (a #pricing link, a reload): everything above is already read
      var last = triggers[triggers.length - 1];
      if (last && last.progress > 0) reach(steps.length);
      return function () {
        frame.classList.add('is-open');
        steps.forEach(function (s) { s.classList.add('is-done'); });
      };
    });
  }

  /* ---------------------------------------------------------------- S5 pricing: one column at a time below 960px */
  function initPricing() {
    var wrap = $('[data-pkg-wrap]');
    var table = $('[data-pkg-table]');
    var tabs = $('[data-pkg-tabs]');
    if (!wrap || !table || !tabs) return;
    var cells = $$('[data-col]', table);
    var active = 'basic';
    var apply = function () { cells.forEach(function (c) { c.classList.toggle('is-off', c.getAttribute('data-col') !== active); }); };
    function setMode() {
      var mobile = !mqDesk.matches;
      tabs.hidden = !mobile;
      wrap.classList.toggle('is-tabbed', mobile);
      if (mobile) apply(); else cells.forEach(function (c) { c.classList.remove('is-off'); });
      var api = S.seg($('.seg', tabs));
      if (api && mobile) api.refresh();
      refresh();
    }
    S.seg($('.seg', tabs), function (v) {
      active = v;
      var h0 = wrap.offsetHeight;
      apply();
      var h1 = wrap.offsetHeight;
      if (!reduced() && wrap.animate) {
        wrap.style.overflow = 'hidden';
        wrap.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 250, easing: getComputedStyle(doc.documentElement).getPropertyValue('--ease-out').trim() || 'ease-out' }).finished
          .then(function () { wrap.style.overflow = ''; }, function () { wrap.style.overflow = ''; });
        table.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'linear' });
      }
      refresh();
    });
    setMode();
    onMq(mqDesk, setMode);
    initSamples(wrap, table);
  }

  // Each sample name shows its mockup underneath, at every width (a hover preview covered the row above; this works on touch too).
  function initSamples(wrap, table) {
    var slugOf = function (a) { var m = /work\/([^/]+)\//.exec(a.getAttribute('href') || ''); return m ? m[1] : ''; };
    $$('.hp-pkg__samples td', table).forEach(function (td) {
      var row = doc.createElement('span');
      row.className = 'hp-samples';
      row.setAttribute('aria-hidden', 'true');
      $$('a', td).forEach(function (a) {
        var slug = slugOf(a);
        if (!slug) return;
        var t = doc.createElement('a');
        t.className = 'hp-sample';
        t.href = a.getAttribute('href');
        t.tabIndex = -1;
        t.insertAdjacentHTML('afterbegin', '<span class="tag-ex">예시</span>');
        paint(t, { slug: slug, name: a.textContent, status: 'unknown' });
        var img = doc.createElement('img');
        img.className = 'hp-img';
        img.alt = '';
        img.decoding = 'async';
        img.loading = 'lazy';
        img.addEventListener('error', function () { img.hidden = true; });
        img.src = THUMBS + slug + '-720.jpg';
        t.appendChild(img);
        row.appendChild(t);
      });
      td.appendChild(row);
    });
    refresh();
  }

  /* ---------------------------------------------------------------- copy that only makes sense with a KakaoTalk channel */
  function initCopy() {
    if (!S.kakaoUrl || !S.kakaoUrl()) return;
    $$('[data-hp-kakao-swap]').forEach(function (e) { e.textContent = e.getAttribute('data-hp-kakao-swap'); });
  }

  S.ready(initCopy);
  S.ready(initPortfolio);
  S.ready(initStage);
  S.ready(initHero);
  S.ready(initProcess);
  S.ready(initPricing);
  window.addEventListener('load', refresh);
})();
