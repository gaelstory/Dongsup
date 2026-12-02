/* 종합솔루션 page (PLAN-v2.md 4.1, hero PLAN-v3.md 2). Uses only the Sondeol shell API and GSAP (+ ScrollTrigger is
   loaded for the shell; this file does not use it). The page reads and works without this file: the hero shows its
   finished still frame, the checklist is plain checkboxes, the demo slots show their fallback text. */
(function () {
  'use strict';
  var S = window.Sondeol;
  if (!S) return;
  var G = window.gsap || null;
  var $ = S.$, $$ = S.$$;
  var MOTION = '(prefers-reduced-motion: no-preference)';
  var fmt = function (n) { return Math.round(n).toLocaleString('ko-KR'); };

  /* ================================================================ S1 hero: scattered work becomes one screen
     PLAN-v3 2: the stage opens on "지금" (calm floating scraps). One button, [정리하기] <-> [되돌리기], plays the
     assembly into the living dashboard and back. Nothing assembles by itself; a hint dot points at the button. */
  S.ready(function initHero() {
    var stage = $('[data-hero]');
    if (!stage) return;
    var view = $('[data-hero-view]', stage);
    var board = $('[data-board]', view);
    var cards = $$('.board__card', board);
    var frags = $$('.frag', view);
    var stateEl = $('[data-hero-state]', stage);
    var toggle = $('[data-hero-toggle]', stage);
    var live = $('[data-hero-live]', stage);
    var pauseBtn = $('[data-hero-pause]', stage);
    var orderRows = $('[data-order-rows]', board);
    var alertRows = $('[data-alert-rows]', board);
    var ordersNum = $('[data-orders]', board);
    var shipWait = $('[data-wait]', board);
    var shipDone = $('[data-done]', board);
    var shipBar = $('[data-ship-bar]', board);
    var money = $('[data-money]', board);
    var timeEl = $('[data-board-time]', board);
    var TEXT = { now: '지금: 엑셀 4개, 카톡방 3개, 종이 2장, 메모 3개', after: '정리한 뒤: 화면 하나' };
    var BTN = { now: '정리하기', after: '되돌리기' };
    var LABEL = {
      now: '예시: 주문, 재고, 출고, 미수금, 알림, 할 일이 엑셀 파일 네 개, 메신저 대화 세 개, 종이 두 장, 메모 세 개로 흩어져 있는 모습',
      after: '예시: 흩어져 있던 주문, 재고, 출고, 미수금, 알림, 할 일이 현황 화면 하나로 모인 모습'
    };
    var SAID = { now: '지금: 흩어진 상태로 돌아왔습니다', after: '정리한 뒤: 화면 하나로 모였습니다' };
    var ORDER = ['order', 'stock', 'ship', 'money', 'alert', 'todo'];
    var CAP = { onion: 200, egg: 80, leek: 40, tofu: 300 };
    var UNIT = { onion: 'kg', egg: '판', leek: '단', tofu: '모' };
    var START = { onion: 132, egg: 46, leek: 9, tofu: 210, orders: 38, wait: 12, done: 26, money: 3420000, time: '오전 9:12' };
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
    var state = 'now';        // the scene the visitor asked for; kept across setups (resize, motion setting)
    var mode = null;          // the active setup's handlers { press(), user() }
    var introDone = false;
    var pressed = false;      // the hint dot shows until the first press, then never again
    var hintAt = 0;

    var pauser = S.pauseButton(pauseBtn, function (paused) { if (mode && mode.user) mode.user(paused); });
    toggle.addEventListener('click', function () {
      pressed = true;
      clearTimeout(hintAt);
      if (mode) mode.press();
    });

    // the button changes at once: same element, same place, only its words and fill
    function setButton(s) {
      toggle.textContent = BTN[s];
      toggle.classList.toggle('btn--on-stage', s === 'now');
      toggle.classList.toggle('btn--ghost', s !== 'now');
      view.setAttribute('aria-label', LABEL[s]);
    }
    function setText(s, fade) {
      stateEl.textContent = TEXT[s];
      if (fade && G) G.fromTo(stateEl, { opacity: 0.4 }, { opacity: 1, duration: 0.15, ease: 'none', overwrite: true });
    }
    function say(s) { if (live) live.textContent = SAID[s]; }
    function hint() { if (!pressed) S.hint(toggle); }
    function cardOf(frag, wide) {
      var name = (!wide && frag.getAttribute('data-mto')) || frag.getAttribute('data-to');
      return $('[data-card="' + name + '"]', board);
    }
    function clockOf(s) {      // "09:15" -> "오전 9:15"
      var m = /(\d\d):(\d\d)/.exec(s);
      if (!m) return START.time;
      var h = parseInt(m[1], 10);
      return (h < 12 ? '오전 ' : '오후 ') + (h % 12 || 12) + ':' + m[2];
    }
    function resetLists() {
      orderRows.innerHTML = html0.orders;
      alertRows.innerHTML = html0.alerts;
      ordersNum.textContent = String(START.orders);
      shipWait.textContent = String(START.wait);
      shipDone.textContent = String(START.done);
      money.textContent = fmt(START.money);
      timeEl.textContent = START.time;
      if (G) G.set(shipBar, { clearProps: 'transform' });
      Object.keys(CAP).forEach(function (k) {
        var li = $('[data-stock="' + k + '"]', board);
        li.querySelector('[data-val]').textContent = START[k] + UNIT[k];
        var fill = li.querySelector('.board__bar > i');
        fill.style.setProperty('--v', String(START[k] / CAP[k]));
        if (G) G.set(fill, { clearProps: 'transform' });
      });
    }

    /* ---------- still frame: no GSAP, or reduced motion. The button swaps the two scenes with a 160ms fade. */
    function stillSetup() {
      view.classList.remove('is-live');
      view.classList.add('is-still');
      view.classList.toggle('is-now', state === 'now');
      pauseBtn.hidden = true;
      setButton(state);
      setText(state);
      var t = 0;
      function swap(s) {
        clearTimeout(t);
        state = s;
        setButton(s);
        view.classList.add('is-fading');
        t = setTimeout(function () {
          view.classList.toggle('is-now', s === 'now');
          setText(s);
          view.classList.remove('is-fading');
          say(s);
        }, 160);
      }
      mode = { press: function () { swap(state === 'now' ? 'after' : 'now'); } };
      if (!introDone) { introDone = true; hint(); }
      return function () { clearTimeout(t); view.classList.remove('is-still', 'is-now', 'is-fading'); pauseBtn.hidden = false; mode = null; };
    }

    /* ---------- motion */
    function motionSetup(wide) {
      var active = frags.filter(function (f) { return wide || f.hasAttribute('data-m'); });
      var inners = active.map(function (f) { return f.firstElementChild; });
      var base = wide ? 1 : 0.85;
      var rotOf = function (f) { return parseFloat(f.style.getPropertyValue(wide ? '--r' : '--mr')) || 0; };
      view.classList.remove('is-still', 'is-now');
      view.classList.add('is-live');
      pauseBtn.hidden = false;

      // what runs by itself (floating, the living screen) sits in one master timeline, so it pauses as one.
      // What the button starts runs on its own (`own`) and always finishes, even while paused.
      var master = G.timeline({ smoothChildTiming: true, autoRemoveChildren: true });
      var hold = master.to({}, { duration: 1e5 }).getChildren()[0];
      var place = function (a) { master.add(a, master.time()); return a; };
      var own = [];
      var loose = function (a) { own.push(a); return a; };
      var reasons = new Set();
      var pause = function (r) { var was = reasons.size; reasons.add(r); if (!was) master.pause(); };
      var resume = function (r) { if (!reasons.delete(r)) return; if (!reasons.size) master.resume(); };
      var owner = { el: stage, play: function () { resume('loop'); }, pause: function () { pause('loop'); } };
      pause('loop');
      S.loop.claim(owner);
      if (pauser.paused) pause('user');
      var lit = new Set();        // cards already gathered
      var shown = false;          // the board frame is visible
      var filled = false;         // the board shows numbers that preBoard() would reset
      var intro = null;

      G.set(active, { x: 0, y: 0, rotation: function (i, f) { return rotOf(f); }, scale: base, opacity: 1, transformOrigin: '50% 50%' });
      G.set(board, { opacity: 0, scale: 0.96 });
      G.set(cards, { opacity: 0, scale: 0.96 });

      /* the board before anything lands: the chat's order is not a row yet, the counters are empty */
      function preBoard() {
        resetLists();
        var first = orderRows.firstElementChild;
        if (first) first.remove();
        ordersNum.textContent = String(START.orders - 1);
        shipWait.textContent = '0';
        shipDone.textContent = '0';
        money.textContent = '0';
        G.set(shipBar, { scaleX: 0 });
        G.set($$('.board__bar > i', board), { scaleX: 0 });
        filled = false;
      }
      preBoard();

      function count(el, to, dur, run) {
        var o = { v: parseInt(String(el.textContent).replace(/\D/g, ''), 10) || 0 };
        return run(G.to(o, { v: to, duration: dur, ease: 'out', onUpdate: function () { el.textContent = fmt(o.v); } }));
      }
      /* a card fills as its fragments land: the fragment's text becomes the top row, totals count up */
      function fill(name, run) {
        filled = true;
        var card = $('[data-card="' + name + '"]', board);
        var seen = card && card.getClientRects().length;
        if (name === 'order') {
          var src = $('[data-row]', view);
          var parts = (src ? src.getAttribute('data-row') : '대성식당|양파 20kg').split('|');
          if (seen) insertRow(orderRows, parts[0], parts[1], null, run);
          else orderRows.innerHTML = html0.orders;
          if (seen) count(ordersNum, START.orders, 0.4, run); else ordersNum.textContent = String(START.orders);
        } else if (name === 'stock') {
          Object.keys(CAP).forEach(function (k, i) {
            var fillEl = $('[data-stock="' + k + '"] .board__bar > i', board);
            var v = START[k] / CAP[k];
            if (seen) run(G.to(fillEl, { scaleX: v, duration: 0.6, ease: 'out', delay: i * 0.05 })); else G.set(fillEl, { scaleX: v });
          });
        } else if (name === 'ship') {
          var r = START.done / (START.wait + START.done);
          if (seen) {
            count(shipWait, START.wait, 0.6, run);
            count(shipDone, START.done, 0.6, run);
            run(G.to(shipBar, { scaleX: r, duration: 0.6, ease: 'out' }));
          } else {
            shipWait.textContent = String(START.wait);
            shipDone.textContent = String(START.done);
            G.set(shipBar, { scaleX: r });
          }
        } else if (name === 'money') {
          if (seen) count(money, START.money, 0.6, run); else money.textContent = fmt(START.money);
        }
      }

      /* floating "지금": ±3px up and down, no rotation, four seconds each way, each scrap from its own phase */
      var floats = [];
      var noFloat = false;
      function startFloats() {
        stopFloats(true);
        if (noFloat) return;
        inners.forEach(function (el, i) {
          var tw = G.to(el, { y: i % 2 ? -3 : 3, duration: 4, ease: 'sine.inOut', repeat: -1, yoyo: true });
          tw.progress((i * 0.37) % 1);
          floats.push(place(tw));
        });
      }
      function stopFloats(instant) {
        floats.forEach(function (t) { t.kill(); });
        floats = [];
        if (!instant) G.to(inners, { y: 0, rotation: 0, duration: 0.3, ease: 'out' });
      }
      // phones: if frames drop, the floating stops (six fragments there already)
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

      /* the living screen: every 3.2s an order arrives, stock drops, a message goes out */
      var beat = 0, loopCall = null;
      function rowsMax(ul) { return parseInt(getComputedStyle(ul).getPropertyValue('--rows'), 10) || 2; }
      function insertRow(ul, a, b, cls, run) {
        run = run || place;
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
        run(G.fromTo(old, { y: -h }, { y: 0, duration: 0.3, ease: 'out' }));
        run(G.fromTo(li, { opacity: 0, y: -h * 0.5 }, { opacity: 1, y: 0, duration: 0.3, ease: 'out' }));
        var max = rowsMax(ul);
        run(G.delayedCall(0.32, function () { while (ul.children.length > max) ul.lastElementChild.remove(); }));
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
        place(G.delayedCall(0.8, function () { insertRow(alertRows, b[4], '발송됨'); timeEl.textContent = clockOf(b[4]); }));
      }
      function tick() {
        if (beat >= BEATS.length) {
          beat = 0;
          var dyn = [orderRows, alertRows, ordersNum, shipDone, shipBar, timeEl, $('.board__bars', board)];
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
      // everything the master runs besides its holder: floats, beats, the intro
      function clearMaster() { master.getChildren(false, true, true).forEach(function (c) { if (c !== hold) c.kill(); }); floats = []; loopCall = null; }
      function clearOwn() { own.forEach(function (t) { t.kill(); }); own = []; }

      /* one card's gathering: its fragments fly to it, it appears, it fills. Returns the next start time. */
      function delta(f, card, axis) {
        var fr = f.getBoundingClientRect(), cr = card.getBoundingClientRect();
        var d = axis === 'x' ? (cr.left + cr.width / 2) - (fr.left + fr.width / 2) : (cr.top + cr.height / 2) - (fr.top + fr.height / 2);
        return G.getProperty(f, axis) + d;
      }
      function gatherInto(tl, name, at, run) {
        if (lit.has(name)) return at;
        lit.add(name);
        var card = $('[data-card="' + name + '"]', board);
        if (!card.getClientRects().length) { tl.add(function () { fill(name, run); }, at); return at; }
        var group = active.filter(function (f) { return !f._gone && cardOf(f, wide) === card; });
        group.forEach(function (f, k) {
          var t = at + k * 0.06;
          f._gone = true;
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
        tl.add(function () { fill(name, run); }, at + 0.63);
        return at + 0.18 + Math.max(0, group.length - 1) * 0.06;
      }
      function showBoard(tl) {
        if (shown) return;
        shown = true;
        tl.to(board, { opacity: 1, scale: 1, duration: 0.4, ease: 'out' }, 0);
      }
      // the screen is whole: the state line changes, the living screen starts
      function complete(tl, at) {
        tl.add(function () { setText('after', true); say('after'); }, at);
        tl.add(startLoop, at + 0.6);
      }

      /* [정리하기]: every card gathers in turn. A press mid-way back (되돌리기) reverses from where things are. */
      function toAfter() {
        state = 'after';
        setButton('after');
        clearOwn();
        clearMaster();
        stopFloats();
        if (filled) preBoard();       // pressed again before 되돌리기 had reset the numbers
        var tl = G.timeline();
        showBoard(tl);
        var at = 0.1;
        ORDER.forEach(function (name) { at = gatherInto(tl, name, at, loose); });
        cards.forEach(function (c) { if (c.getClientRects().length) tl.to(c, { opacity: 1, scale: 1, duration: 0.5, ease: 'out' }, at + 0.3); });
        complete(tl, at + 0.5);
        loose(tl);
      }
      /* [되돌리기]: back to the scattered desk (0.8s); floating starts again */
      function toNow() {
        state = 'now';
        setButton('now');
        clearOwn();
        clearMaster();
        lit.clear();
        shown = false;
        active.forEach(function (f) { f._gone = false; f.style.willChange = ''; });
        var tl = G.timeline();
        tl.to(cards, { opacity: 0, scale: 0.96, duration: 0.2, ease: 'out', overwrite: 'auto' }, 0);
        tl.to(board, { opacity: 0, scale: 0.96, duration: 0.3, ease: 'out', overwrite: 'auto' }, 0.1);
        tl.to(active, { x: 0, y: 0, rotation: function (i, f) { return rotOf(f); }, scale: base, opacity: 1, duration: 0.8, ease: 'inOut', stagger: 0.02, overwrite: 'auto' }, 0);
        tl.add(function () { setText('now', true); }, 0.2);
        tl.add(preBoard, 0.45);
        tl.add(function () { startFloats(); say('now'); }, 0.8);
        loose(tl);
      }

      mode = {
        press: function () { if (state === 'now') toAfter(); else toNow(); },
        user: function (paused) { if (paused) pause('user'); else resume('user'); }
      };

      if (!introDone) {
        /* first load: the scraps arrive (≤1.2s) and float; at 1.4s the hint dot appears on [정리하기]. Nothing else. */
        introDone = true;
        state = 'now';
        setButton('now');
        setText('now');
        intro = G.timeline();
        intro.from(active, { opacity: 0, scale: base * 0.9, duration: 0.5, ease: 'out', stagger: 0.04 }, 0);
        intro.add(startFloats, 0.9);
        intro.add(watchFrames, 1);
        place(intro);
        hintAt = setTimeout(hint, 1400);
      } else if (state === 'after') {
        // after a resize or a motion-setting change, land straight on the chosen scene
        resetLists();
        G.set(active, { opacity: 0 });
        active.forEach(function (f) { f._gone = true; });
        cards.forEach(function (c) { lit.add(c.getAttribute('data-card')); });
        shown = true;
        filled = true;
        G.set([board].concat(cards), { opacity: 1, scale: 1 });
        setButton('after');
        setText('after');
        startLoop();
      } else {
        setButton('now');
        setText('now');
        startFloats();
      }

      return function cleanup() {
        S.loop.release(owner);
        clearOwn();
        master.kill();
        G.killTweensOf(active.concat(inners, cards, [board, ordersNum, shipBar, stateEl], $$('.board__bar > i', board)));
        G.set(frags.concat(inners, cards, [board, stateEl]), { clearProps: 'all' });
        frags.forEach(function (f) { f._gone = false; });
        resetLists();
        view.classList.remove('is-live');
        mode = null;
      };
    }

    // the h1 rises once, 12px, 0.6s
    if (G && !S.reduced) G.from($$('.pg-home__line'), { y: 12, opacity: 0, duration: 0.6, stagger: 0.08, ease: 'out', clearProps: 'transform,opacity' });

    if (!G) { stillSetup(); return; }
    // Sondeol.media always runs the function (it adds `all`), so narrow + reduced motion still gets its still frame
    S.media({ motion: MOTION, wide: '(min-width: 768px)' }, function (ctx) {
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
    var current = null;
    S.pauseButton(pauseBtn, function (p) { paused = p; if (current) current.sync(); });
    S.media({ motion: MOTION, wide: '(min-width: 960px)' }, function (ctx) {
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
  });

  /* demo files load only when their slot comes near: nothing of theirs blocks the first screen */
  function demoFiles(slug) {
    return S.demos.load(slug, { js: 'demos/' + slug + '/demo.js', css: 'demos/' + slug + '/demo.css' });
  }

  /* ================================================================ S4 scenario: day-compare, mounted only (PLAN-v3 3.6: no scroll link) */
  S.ready(function initScenario() {
    var slot = $('[data-day-slot]');
    if (!slot) return;
    var started = false;
    function start() {
      if (started) return;
      started = true;
      demoFiles('day-compare').then(function (def) {
        if (!def || S.demos.instance(slot)) return;      // the static fallback stays if the demo is missing
        S.demos.mount('day-compare', slot, { mode: 'mini', scenario: 'food' });
      });
    }
    S.inView(slot, { margin: '600px 0px', once: true, enter: start });
    slot.addEventListener('focusin', start);     // Tab onto the fallback link: mount now, focus moves inside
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
    var wideMq = window.matchMedia('(min-width: 960px)');
    var current = null;
    var started = false;
    var ask = 0;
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
      var mine = ++ask;
      var put = function () {
        if (current) { current.destroy(); current = null; }
        texts(slug);
        demoFiles(slug).then(function (def) {
          if (!def || mine !== ask) return;
          // the field app shows the phone and the office table side by side when there is room
          current = S.demos.mount(slug, slot, { mode: slug === 'field-app' && wideMq.matches ? 'pair' : 'mini' });
          if (animate && G && !S.reduced) G.fromTo(slot, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.25, ease: 'out', clearProps: 'transform' });
        });
      };
      if (animate && G && !S.reduced) G.to(slot, { opacity: 0, y: -8, duration: 0.15, ease: 'out', overwrite: true, onComplete: put });
      else put();
    }
    var first = function () { if (!started) show(seg.value() || 'order-hub', false); };
    S.inView(slot, { margin: '400px 0px', once: true, enter: first });
    slot.addEventListener('focusin', first);
  });
})();
