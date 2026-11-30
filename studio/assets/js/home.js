/* 종합솔루션 page (PLAN-v2.md 4.1). Uses only the Sondeol shell API, GSAP and its plugins.
   The page reads and works without this file: the hero shows its finished still frame, the checklist is plain
   checkboxes, the demo slots show their fallback text. */
(function () {
  'use strict';
  var S = window.Sondeol;
  if (!S) return;
  var G = window.gsap || null;
  var $ = S.$, $$ = S.$$;

  /* ================================================================ S1 hero: scattered work becomes one screen */
  S.ready(function initHero() {
    var stage = $('[data-hero]');
    if (!stage) return;
    var view = $('[data-hero-view]', stage);
    var board = $('[data-board]', view);
    var cards = $$('.board__card', board);
    var frags = $$('.frag', view);
    var stateEl = $('[data-hero-state]', stage);
    var pauseBtn = $('[data-hero-pause]', stage);
    var orderRows = $('[data-order-rows]', board);
    var alertRows = $('[data-alert-rows]', board);
    var ordersNum = $('[data-orders]', board);
    var shipDone = $('[data-done]', board);
    var shipBar = $('[data-ship-bar]', board);
    var TEXT = { now: '지금: 엑셀 4개, 카톡방 3개, 종이 2장, 메모 3개', after: '정리한 뒤: 화면 하나' };
    var ORDER = ['order', 'stock', 'ship', 'money', 'alert', 'todo'];
    var CAP = { onion: 200, egg: 80, leek: 40, tofu: 300 };
    var UNIT = { onion: 'kg', egg: '판', leek: '단', tofu: '모' };
    var START = { onion: 132, egg: 46, leek: 9, tofu: 210, orders: 38, wait: 12, done: 26 };
    // ten beats of the living screen, then back to the first values
    var BEATS = [
      ['가람상회', '양파 10kg', 'onion', 10, '배송 출발 안내 09:15'],
      ['누리유통', '계란 6판', 'egg', 6, '주문 확인 안내 09:18'],
      ['다온식품', '두부 20모', 'tofu', 20, '배송 출발 안내 09:21'],
      ['대성식당', '양파 15kg', 'onion', 15, '입금 안내 09:24'],
      ['한솔분식', '계란 4판', 'egg', 4, '배송 출발 안내 09:27'],
      ['미래급식', '두부 30모', 'tofu', 30, '주문 확인 안내 09:30'],
      ['온누리반점', '양파 12kg', 'onion', 12, '배송 출발 안내 09:33'],
      ['가람상회', '계란 5판', 'egg', 5, '입금 안내 09:36'],
      ['누리유통', '두부 25모', 'tofu', 25, '배송 출발 안내 09:39'],
      ['다온식품', '양파 8kg', 'onion', 8, '주문 확인 안내 09:42']
    ];
    var html0 = { orders: orderRows.innerHTML, alerts: alertRows.innerHTML };
    var auto = true;          // until the visitor touches the segment or a fragment
    var state = 'now';
    var mode = null;          // the active setup's handlers { now(), after() }
    var introDone = false;

    var seg = S.seg($('[data-hero-seg]', stage), function (v) {
      auto = false;
      if (mode && mode[v]) mode[v]();
    });
    var pauser = S.pauseButton(pauseBtn, function (paused) { if (mode && mode.user) mode.user(paused); });

    function scramble(text) {
      if (!G || !window.ScrambleTextPlugin || S.reduced) { stateEl.textContent = text; return; }
      G.to(stateEl, { duration: 0.4, ease: 'none', scrambleText: { text: text, chars: '주문재고출고정산엑셀카톡종이메모화면하나지금정리', speed: 0.6 } });
    }
    function cardOf(frag, wide) {
      var name = (!wide && frag.getAttribute('data-mto')) || frag.getAttribute('data-to');
      return $('[data-card="' + name + '"]', board);
    }
    function resetLists() {
      orderRows.innerHTML = html0.orders;
      alertRows.innerHTML = html0.alerts;
      ordersNum.textContent = String(START.orders);
      shipDone.textContent = String(START.done);
      if (G) G.set(shipBar, { clearProps: 'transform' });
      Object.keys(CAP).forEach(function (k) {
        var li = $('[data-stock="' + k + '"]', board);
        li.querySelector('[data-val]').textContent = START[k] + UNIT[k];
        var fill = li.querySelector('.board__bar > i');
        fill.style.setProperty('--v', String(START[k] / CAP[k]));
        if (G) G.set(fill, { clearProps: 'transform' });
      });
    }

    /* ---------- still frame: no GSAP, or reduced motion. The segment swaps two scenes with a 150ms fade. */
    function stillSetup() {
      view.classList.remove('is-live', 'is-now');
      view.classList.add('is-still');
      pauseBtn.hidden = true;
      state = 'after';
      seg.set('after', true);
      stateEl.textContent = TEXT.after;
      var t = 0;
      function swap(s) {
        clearTimeout(t);
        view.classList.add('is-fading');
        t = setTimeout(function () {
          state = s;
          view.classList.toggle('is-now', s === 'now');
          stateEl.textContent = TEXT[s];
          view.classList.remove('is-fading');
        }, 160);
      }
      mode = { now: function () { swap('now'); }, after: function () { swap('after'); } };
      return function () { clearTimeout(t); view.classList.remove('is-still', 'is-now', 'is-fading'); pauseBtn.hidden = false; mode = null; };
    }

    /* ---------- motion */
    function motionSetup(wide) {
      var active = frags.filter(function (f) { return wide || f.hasAttribute('data-m'); });
      var inners = active.map(function (f) { return f.firstElementChild; });
      var base = wide ? 1 : 0.72;
      var rotOf = function (f) { return parseFloat(f.style.getPropertyValue(wide ? '--r' : '--mr')) || 0; };
      view.classList.remove('is-still', 'is-now');
      view.classList.add('is-live');
      pauseBtn.hidden = false;

      // every timer and tween of the stage runs inside one master timeline, so it pauses as one
      var master = G.timeline({ smoothChildTiming: true, autoRemoveChildren: true });
      master.to({}, { duration: 1e5 });
      var place = function (a) { master.add(a, master.time()); return a; };
      var reasons = new Set();
      var pause = function (r) { var was = reasons.size; reasons.add(r); if (!was) master.pause(); };
      var resume = function (r) { if (!reasons.delete(r)) return; if (!reasons.size) master.resume(); };
      var owner = { el: stage, play: function () { resume('loop'); }, pause: function () { pause('loop'); } };
      pause('loop');
      S.loop.claim(owner);
      if (pauser.paused) pause('user');

      G.set(active, { x: 0, y: 0, rotation: function (i, f) { return rotOf(f); }, scale: base, opacity: 1, transformOrigin: '50% 50%' });
      G.set(board, { opacity: 0, scale: 0.96 });
      G.set(cards, { opacity: 0, scale: 0.96 });

      /* floating: 2-4px and half a degree, six seconds there and back, each from its own phase */
      var floats = [];
      var noFloat = false;
      function startFloats() {
        stopFloats(true);
        if (noFloat) return;
        inners.forEach(function (el, i) {
          var tw = G.to(el, { y: (i % 2 ? -1 : 1) * (2 + (i % 3)), rotation: i % 2 ? 0.5 : -0.5, duration: 3, ease: 'sine.inOut', repeat: -1, yoyo: true });
          tw.progress((i * 0.37) % 1);
          floats.push(place(tw));
        });
      }
      function stopFloats(instant) {
        floats.forEach(function (t) { t.kill(); });
        floats = [];
        if (!instant) place(G.to(inners, { y: 0, rotation: 0, duration: 0.3, ease: 'out' }));
      }
      // phones: if frames drop, the floating stops (the fragment count is already 8)
      function watchFrames() {
        if (wide) return;
        var n = 0, t0 = performance.now();
        var tick = function () { n++; };
        G.ticker.add(tick);
        setTimeout(function () {
          G.ticker.remove(tick);
          var fps = n / ((performance.now() - t0) / 1000);
          if (fps < 40 && !reasons.size) { noFloat = true; stopFloats(); }
        }, 1500);
      }

      /* throwing: Draggable + inertia, only while the scene is "지금" */
      var drags = [];
      if (window.Draggable) {
        drags = window.Draggable.create(active, {
          type: 'x,y',
          bounds: view,
          inertia: !!window.InertiaPlugin,
          edgeResistance: 0.75,
          minimumMovement: 8,
          dragClickables: false,
          allowNativeTouchScrolling: true,
          onPress: function () {
            auto = false;
            var f = this.target;
            f.classList.add('is-held');
            G.to(f.firstElementChild, { scale: 1.04, duration: 0.18, ease: 'out', overwrite: 'auto' });
          },
          onRelease: function () { if (!this.tween || !this.tween.isActive()) settle(this.target); },
          onThrowComplete: function () { settle(this.target); }
        });
        drags.forEach(function (d) { d.target.style.touchAction = 'pan-y'; });
      }
      function settle(f) {
        f.classList.remove('is-held');
        G.to(f.firstElementChild, { scale: 1, duration: 0.25, ease: 'out', overwrite: 'auto' });
      }
      var setDrag = function (on) { drags.forEach(function (d) { if (on) d.enable(); else d.disable(); d.target.style.touchAction = 'pan-y'; }); };

      /* the living screen: every 3.2s an order arrives, stock drops, a message goes out */
      var beat = 0, loopCall = null;
      function rowsMax(ul) { return parseInt(getComputedStyle(ul).getPropertyValue('--rows'), 10) || 2; }
      function insertRow(ul, a, b, cls) {
        var li = document.createElement('li');
        if (cls) li.className = cls;
        var s1 = document.createElement('span');
        if (ul === alertRows) {
          var dot = document.createElement('i');
          dot.className = 'board__dot';
          var cut = a.lastIndexOf(' ');
          var time = document.createElement('span');
          time.className = 'board__time';
          time.textContent = a.slice(cut);
          s1.append(dot, a.slice(0, cut), time);
        } else {
          s1.appendChild(document.createTextNode(a));
        }
        var s2 = document.createElement('span');
        s2.textContent = b;
        li.append(s1, s2);
        var old = $$('li', ul);
        var h = old[0] ? old[0].offsetHeight : 22;
        ul.insertBefore(li, ul.firstChild);
        place(G.fromTo(old, { y: -h }, { y: 0, duration: 0.3, ease: 'out' }));
        place(G.fromTo(li, { opacity: 0, y: -h * 0.5 }, { opacity: 1, y: 0, duration: 0.3, ease: 'out' }));
        var max = rowsMax(ul);
        place(G.delayedCall(0.32, function () { while (ul.children.length > max) ul.lastElementChild.remove(); }));
      }
      function doBeat(i) {
        var b = BEATS[i];
        insertRow(orderRows, b[0], b[1]);
        ordersNum.textContent = String(START.orders + i + 1);
        place(G.fromTo(ordersNum, { y: 8, opacity: 0.3 }, { y: 0, opacity: 1, duration: 0.3, ease: 'out' }));
        // one more order waiting, one more shipped: 대기 + 완료 stays equal to 오늘 주문
        var done = START.done + i + 1;
        shipDone.textContent = String(done);
        place(G.to(shipBar, { scaleX: done / (START.wait + done), duration: 0.4, ease: 'out' }));
        place(G.delayedCall(0.4, function () {
          var li = $('[data-stock="' + b[2] + '"]', board);
          var val = li.querySelector('[data-val]');
          var now = parseInt(val.textContent, 10) - b[3];
          val.textContent = now + UNIT[b[2]];
          place(G.to(li.querySelector('.board__bar > i'), { scaleX: now / CAP[b[2]], duration: 0.4, ease: 'out' }));
        }));
        place(G.delayedCall(0.8, function () { insertRow(alertRows, b[4], '발송됨'); }));
      }
      function tick() {
        if (beat >= BEATS.length) {
          beat = 0;
          var dyn = [orderRows, alertRows, ordersNum, shipDone, shipBar, $('.board__bars', board)];
          place(G.to(dyn, { opacity: 0, duration: 0.25, ease: 'out', onComplete: function () {
            resetLists();
            place(G.to(dyn, { opacity: 1, duration: 0.3, ease: 'out' }));
          } }));
        } else {
          doBeat(beat++);
        }
        loopCall = place(G.delayedCall(3.2, tick));
      }
      function startLoop() { stopLoop(); beat = 0; loopCall = place(G.delayedCall(3.2, tick)); }
      function stopLoop() { if (loopCall) loopCall.kill(); loopCall = null; }

      /* 정리: each fragment flies to its card, grouped by card; the card appears as they land */
      var flight = null;
      function delta(f, card, axis) {
        var fr = f.getBoundingClientRect(), cr = card.getBoundingClientRect();
        var d = axis === 'x' ? (cr.left + cr.width / 2) - (fr.left + fr.width / 2) : (cr.top + cr.height / 2) - (fr.top + fr.height / 2);
        return G.getProperty(f, axis) + d;
      }
      function toAfter() {
        state = 'after';
        if (flight) flight.kill();
        seg.set('after', true);
        setDrag(false);
        stopFloats();
        stopLoop();
        var tl = G.timeline();
        tl.to(board, { opacity: 1, scale: 1, duration: 0.4, ease: 'out' }, 0);
        var at = 0.1;
        ORDER.forEach(function (name) {
          var card = $('[data-card="' + name + '"]', board);
          var group = active.filter(function (f) { return cardOf(f, wide) === card; });
          if (!group.length || !card.getClientRects().length) return;
          group.forEach(function (f, k) {
            var t = at + k * 0.06;
            tl.add(function () { f.style.willChange = 'transform'; }, t);
            tl.to(f, {
              x: function () { return delta(f, card, 'x'); },
              y: function () { return delta(f, card, 'y'); },
              rotation: 0, scale: base * 0.6, duration: 0.9, ease: 'inOut', overwrite: 'auto',
              onComplete: function () { f.style.willChange = ''; }
            }, t);
            tl.to(f, { opacity: 0, duration: 0.27, ease: 'none' }, t + 0.63);
          });
          tl.to(card, { opacity: 1, scale: 1, duration: 0.5, ease: 'out' }, at + 0.45);
          tl.fromTo(card.querySelector('.board__flash'), { opacity: 1 }, { opacity: 0, duration: 0.3, ease: 'out' }, at + 0.8);
          at += 0.18 + (group.length - 1) * 0.06;
        });
        $$('.board__card', board).forEach(function (c) { if (c.getClientRects().length) tl.to(c, { opacity: 1, scale: 1, duration: 0.5, ease: 'out' }, at + 0.3); });
        tl.add(function () { scramble(TEXT.after); }, at + 0.9);
        tl.add(startLoop, at + 1.2);
        flight = place(tl);
      }
      /* 지금: back to the scattered desk (0.8s); throwing works again */
      function toNow() {
        state = 'now';
        if (flight) flight.kill();
        stopLoop();
        seg.set('now', true);
        var tl = G.timeline();
        tl.to(cards, { opacity: 0, scale: 0.96, duration: 0.2, ease: 'out' }, 0);
        tl.to(board, { opacity: 0, scale: 0.96, duration: 0.3, ease: 'out' }, 0.1);
        tl.to(active, { x: 0, y: 0, rotation: function (i, f) { return rotOf(f); }, scale: base, opacity: 1, duration: 0.8, ease: 'inOut', stagger: 0.02, overwrite: 'auto' }, 0);
        tl.add(function () { scramble(TEXT.now); }, 0.2);
        tl.add(function () { setDrag(true); startFloats(); }, 0.8);
        flight = place(tl);
      }

      mode = {
        now: toNow,
        after: toAfter,
        user: function (paused) { if (paused) pause('user'); else resume('user'); }
      };

      /* first load: fragments land (≤1.2s), float, and at 2.4s gather into the screen */
      if (!introDone || auto) {
        introDone = true;
        state = 'now';
        seg.set('now', true);
        stateEl.textContent = TEXT.now;
        setDrag(true);
        var intro = G.timeline();
        intro.from(active, { opacity: 0, scale: base * 0.9, duration: 0.5, ease: 'out', stagger: 0.04 }, 0);
        intro.add(startFloats, 0.9);
        intro.add(watchFrames, 1);
        intro.add(function () { if (auto) toAfter(); }, 2.4);
        place(intro);
      } else if (state === 'after') {
        // after a resize or a motion-setting change, land straight on the chosen scene
        setDrag(false);
        G.set(active, { opacity: 0 });
        G.set([board].concat(cards), { opacity: 1, scale: 1 });
        stateEl.textContent = TEXT.after;
        seg.set('after', true);
        startLoop();
      } else {
        seg.set('now', true);
        stateEl.textContent = TEXT.now;
        setDrag(true);
        startFloats();
      }

      return function cleanup() {
        S.loop.release(owner);
        master.kill();
        if (flight) flight.kill();
        drags.forEach(function (d) { d.kill(); });
        G.killTweensOf(active.concat(inners, cards, [board, ordersNum]));
        G.set(frags.concat(inners, cards, [board]), { clearProps: 'all' });
        frags.forEach(function (f) { f.classList.remove('is-held'); });
        resetLists();
        view.classList.remove('is-live');
        mode = null;
      };
    }

    // the h1's two lines rise once, 12px, 0.6s, 0.08s apart
    if (G && !S.reduced) G.from($$('.pg-home__line'), { y: 12, opacity: 0, duration: 0.6, stagger: 0.08, ease: 'out', clearProps: 'transform,opacity' });

    if (!G) { stillSetup(); return; }
    S.mm.add({ motion: '(prefers-reduced-motion: no-preference)', wide: '(min-width: 768px)' }, function (ctx) {
      return ctx.conditions.motion ? motionSetup(ctx.conditions.wide) : stillSetup();
    });
  });

  /* ================================================================ S2 checklist */
  S.ready(function initCheck() {
    var box = $('[data-pains]');
    if (!box) return;
    var result = $('[data-check-result]');
    var btn = $('[data-check-btn]');
    var inputs = $$('input[name="pain"]', box);
    var zero = result.innerHTML;
    function update() {
      var picked = inputs.filter(function (i) { return i.checked; }).map(function (i) { return i.value; });
      var n = picked.length;
      if (!n) result.innerHTML = zero;
      else if (n <= 2) result.textContent = '고르신 ' + n + '가지는 대개 작은 자동화 하나로 묶을 수 있는 일입니다.';
      else result.textContent = '고르신 ' + n + '가지는 서로 이어진 일일 가능성이 큽니다. 한 번에 보는 편이 낫습니다.';
      btn.classList.toggle('btn--primary', n > 0);
      btn.classList.toggle('btn--ghost', n === 0);
      btn.setAttribute('data-intent', JSON.stringify(n ? { services: ['total'], pains: picked } : { services: ['total'] }));
      S.intent.decorate(btn);
    }
    inputs.forEach(function (i) { i.addEventListener('change', update); });
    update();
  });

  /* ================================================================ S3 cross-section: hover lights a region, a dot travels the line */
  S.ready(function initServices() {
    var svc = $('[data-svc]');
    if (!svc) return;
    var map = $('.svc', svc);
    var set = function (r) { if (r) map.setAttribute('data-active', r); else map.removeAttribute('data-active'); };
    $$('.svc__col', map).forEach(function (col) {
      var r = col.getAttribute('data-region');
      col.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') set(r); });
      col.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') set(null); });
      col.addEventListener('focusin', function () { set(r); });
      col.addEventListener('focusout', function (e) { if (!col.contains(e.relatedTarget)) set(null); });
    });
    if (!G) return;
    var pauseBtn = $('[data-svc-pause]', map);
    var rail = $('.svc__rail', map);
    var dot = $('[data-svc-dot]', map);
    var paused = false;
    var ctl = S.pauseButton(pauseBtn, function (p) { paused = p; if (current) current.sync(); });
    var current = null;
    S.mm.add({ motion: '(prefers-reduced-motion: no-preference)', wide: '(min-width: 960px)' }, function (ctx) {
      if (!ctx.conditions.motion) return;
      var wide = ctx.conditions.wide;
      pauseBtn.hidden = false;
      var tl = G.timeline({ repeat: -1, repeatDelay: 3.6, paused: true });
      tl.set(dot, { x: 0, y: 0, opacity: 0 })
        .to(dot, { opacity: 1, duration: 0.2, ease: 'out' }, 0)
        .to(dot, wide ? { x: function () { return rail.clientWidth; }, duration: 2.4, ease: 'inOut' } : { y: function () { return rail.clientHeight; }, duration: 2.4, ease: 'inOut' }, 0)
        .to(dot, { opacity: 0, duration: 0.2, ease: 'out' }, 2.3);
      var holder = false;
      current = { sync: function () { if (holder && !paused) tl.play(); else tl.pause(); } };
      var owner = { el: map, play: function () { holder = true; current.sync(); }, pause: function () { holder = false; current.sync(); } };
      S.loop.claim(owner);
      return function () { S.loop.release(owner); tl.kill(); G.set(dot, { clearProps: 'all' }); pauseBtn.hidden = true; current = null; };
    });
    void ctl;
  });

  /* ================================================================ S4 scenario: day-compare, its handle tied to scroll */
  S.ready(function initScenario() {
    var slot = $('[data-day-slot]');
    if (!slot) return;
    S.inView(slot, { margin: '300px 0px', once: true, enter: function () {
      if (!S.demos.get('day-compare')) return;      // the static fallback stays until the demo exists
      var link = null;
      var h = S.demos.mount('day-compare', slot, {
        mode: 'mini',
        scenario: 'food',
        onEvent: function (e) { if (e && e.type === 'grab' && link) { link.scrollTrigger.kill(); link.kill(); link = null; } }
      });
      var api = h && h.api;
      if (!api || typeof api.setSplit !== 'function' || !G || !window.ScrollTrigger || S.reduced) return;
      var proxy = { p: 0 };
      api.setSplit(0);
      link = G.to(proxy, {
        p: 1,
        ease: 'none',
        onUpdate: function () { api.setSplit(proxy.p); },
        scrollTrigger: { trigger: slot.parentNode, start: 'top 70%', end: 'bottom 45%', scrub: 0.6 }
      });
    } });
  });

  /* ================================================================ S6 demos: one stage, three minis */
  S.ready(function initDemos() {
    var segEl = $('[data-demo-seg]');
    var slot = $('[data-demo-slot]');
    if (!segEl || !slot) return;
    var INFO = {
      'order-hub': { title: '주문이 알아서 모이는 화면', learn: '여러 곳에서 들어온 주문이 한 표에 모이고, 재고와 발주까지 이어지는 모습.' },
      'field-app': { title: '현장 접수 앱', learn: '사진을 찍어 접수하면 사무실에 바로 올라가고, 끝나면 고객 안내까지 이어지는 모습.' },
      'owner-dashboard': { title: '사장님 현황 화면', learn: '매출, 비용, 남은 돈, 받을 돈을 한 화면에서 보고 월말 보고서가 한 번에 만들어지는 모습.' }
    };
    var current = null;
    var started = false;
    var seg = S.seg(segEl, function (slug) { show(slug, true); });
    function texts(slug) {
      var i = INFO[slug];
      var href = 'demos/' + slug + '/index.html';
      $('[data-demo-title]').textContent = i.title;
      $('[data-demo-learn]').textContent = i.learn;
      $('[data-demo-full]').setAttribute('href', href);
      $('[data-fb-title]', slot).textContent = i.title;
      $('[data-fb-learn]', slot).textContent = i.learn;
      $('[data-fb-link]', slot).setAttribute('href', href);
      slot.setAttribute('data-demo', slug);
    }
    function show(slug, animate) {
      if (!INFO[slug]) return;
      started = true;
      var put = function () {
        if (current) { current.destroy(); current = null; }
        texts(slug);
        if (S.demos.get(slug)) current = S.demos.mount(slug, slot, { mode: 'mini' });
        if (animate && G && !S.reduced) G.fromTo(slot, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.25, ease: 'out', clearProps: 'transform' });
      };
      if (animate && G && !S.reduced) G.to(slot, { opacity: 0, y: -8, duration: 0.15, ease: 'out', overwrite: true, onComplete: put });
      else put();
    }
    S.inView(slot, { margin: '200px 0px', once: true, enter: function () { if (!started) show(seg.value() || 'order-hub', false); } });
  });
})();
