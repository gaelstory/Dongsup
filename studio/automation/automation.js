/* 손덜 자동화 시스템 page script (PLAN-v2.md 4.3, builder B3).
   1. S1 "살아 있는 업무 지도": order parcels ride 주문 → 재고 → 출고 (사람 승인) → 고객 안내 / 정산 on SVG legs
      (MotionPathPlugin), each station's numbers roll, a [손으로 할 때] / [이어 놓았을 때] switch and "주문 넣어 보기".
      Everything that moves after the intro lives on one timeline (world): the pause button, Sondeol.loop and
      off-screen pausing stop all of it at once, and a mode switch or a layout change clears it and starts over.
      Reduced motion or no GSAP: the HTML still frame (one order through all five stations) + "한 단계씩 보기".
   2. S2 업무별 체험: a roving-tabindex tablist, one demo mini mounted at a time (fallback text until B5's demos land).
   3. S3 예시 시나리오: day-compare is mounted and plays once by itself (PLAN-v3 3.6: no scroll link).
   On phones the visitor's own order is followed: [넣기] brings the stage into view, each station the parcel heads for is
   scrolled into view, and the receipt is a bottom sheet above the dock, until the visitor scrolls by hand. */
(function () {
  'use strict';
  var S = window.Sondeol;
  if (!S) return;
  var doc = document;
  var G = window.gsap || null;
  var $ = S.$, $$ = S.$$;
  var SVGNS = 'http://www.w3.org/2000/svg';
  var mqDesk = window.matchMedia('(min-width: 960px)');

  function run(name, fn) { try { fn(); } catch (err) { console.error('[손덜] automation ' + name, err); } }
  S.ready(function () {
    run('flow', initFlow);
    run('tasks', initTasks);
    run('scenario', initScenario);
  });

  /* ================================================================== S1 data (all 예시) */
  var ITEMS = {
    apple: { name: '사과즙', unit: '박스', price: 29000, cap: 160, josa: '가' },
    pear: { name: '배즙', unit: '박스', price: 32000, cap: 80, josa: '가' },
    bell: { name: '도라지청', unit: '병', price: 18000, cap: 40, josa: '이' }
  };
  var LOW = 20;                                            // 발주 기준
  var STATIONS = ['order', 'stock', 'ship', 'notice', 'settle'];   // reading order 1..5
  var SAMPLE = [                                           // id, item, qty, channel (A 쇼핑몰 A, B 오픈마켓 B, C 전화와 메신저)
    ['#1042', 'apple', 2, 'A'], ['#1043', 'pear', 1, 'B'], ['#1044', 'bell', 3, 'C'], ['#1045', 'apple', 5, 'A'],
    ['#1046', 'pear', 2, 'C'], ['#1047', 'bell', 1, 'B'], ['#1048', 'apple', 1, 'A'], ['#1049', 'pear', 4, 'C']
  ];
  var INIT = {
    orders: 41, ch: { A: 18, B: 14, C: 9 },
    stock: { apple: 132, pear: 58, bell: 14 }, draft: false,
    waiting: 0, invoice: '5512-0937-10',
    sales: 2184000, salesCh: { A: 1032000, B: 694000, C: 458000 }
  };
  var FIRST_BUBBLE = ['주문하신 배즙 1박스가 출발했습니다.', '5512-0937-10'];
  var FIRST_DONE = { id: '#1041', item: 'pear', qty: 1, amount: 32000 };
  var DONE_MSG = '방금 넣은 주문이 재고, 출고, 고객 안내, 정산까지 지나갔습니다.';
  var T = { leg: 0.7, dwell: 0.35, approve: 1.2, hand: 1.1, every: 3.4, gap: 1.6 };

  function num(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function sample(i) {
    var r = SAMPLE[i], it = ITEMS[r[1]];
    return { id: r[0], item: r[1], qty: r[2], ch: r[3], amount: it.price * r[2], inv: '5512-0937-' + (11 + i), mine: false };
  }
  function what(o) { var it = ITEMS[o.item]; return it.name + ' ' + o.qty + it.unit; }

  /* ================================================================== S1 the living process map */
  function initFlow() {
    var stage = $('[data-flow]');
    if (!stage) return;
    var map = $('.am-map', stage);
    var svg = $('.am-lines', stage);
    var layer = $('.am-layer', stage);
    var seg = $('.am-flow__seg', stage);
    var tryBtn = $('.am-try', stage);
    var stepBtn = $('.am-stepper', stage);
    var pauseBtn = $('.am-pause', stage);
    var approveBtn = $('.am-approve', stage);
    var composer = $('#am-composer');
    var bubbles = $('[data-bubbles]', map);
    var doneList = $('[data-done]', map);
    var queueEl = $('[data-queue]', map);
    var chip = $('[data-v="stock-chip"]', map);
    var receipt = $('.am-receipt', map);
    var coach = $('.am-coach', map);
    var approveText = $('.am-approve__t', approveBtn);
    var approveOk = $('.am-approve__ok path', approveBtn);
    var prog = {};
    $$('[data-prog]', stage).forEach(function (el) { prog[el.getAttribute('data-prog')] = el; });

    /* keep the visitor's own order on screen: the band between the header and the dock */
    var following = false;
    function viewBox() {
      var hh = parseFloat(getComputedStyle(doc.documentElement).getPropertyValue('--header-h')) || 68;
      var dock = $('[data-dock]');
      var dh = !mqDesk.matches && dock ? dock.offsetHeight : 0;
      return { top: hh + 8, bottom: window.innerHeight - dh - 8 };
    }
    function bring(el, start) {
      if (!el) return;
      var v = viewBox(), r = el.getBoundingClientRect(), dy = 0;
      if (start || r.top < v.top) dy = r.top - v.top;
      else if (r.bottom > v.bottom) dy = Math.min(r.bottom - v.bottom, r.top - v.top);
      if (Math.abs(dy) < 2) return;
      ownScrollUntil = Date.now() + 1000;
      window.scrollTo({ top: window.scrollY + dy, behavior: S.reduced ? 'auto' : 'smooth' });
    }
    function follow(k) { if (following) bring(panel[k], false); }
    function startFollow() {
      following = true;
      var v = viewBox();
      bring(stage, stage.getBoundingClientRect().height > v.bottom - v.top);   // the whole stage if it fits, else its top
    }
    // the visitor scrolling by any means (finger, wheel, keys, scrollbar) takes over: no more following
    var ownScrollUntil = 0;
    ['wheel', 'touchmove'].forEach(function (t) { window.addEventListener(t, function () { following = false; }, { passive: true }); });
    window.addEventListener('scroll', function () { if (following && Date.now() > ownScrollUntil) following = false; }, { passive: true });

    var station = {}, panel = {}, ring = {}, tag = {};
    STATIONS.forEach(function (k) {
      station[k] = $('[data-st="' + k + '"]', map);
      panel[k] = $('.am-panel', station[k]);
      ring[k] = $('.am-panel__ring', panel[k]);
      tag[k] = $('[data-tag="' + k + '"]', panel[k]);
    });
    var V = {}, B = {}, R = {};
    $$('[data-v]', map).forEach(function (el) { V[el.getAttribute('data-v')] = el; });
    $$('[data-bar]', map).forEach(function (el) { B[el.getAttribute('data-bar')] = el; });
    $$('[data-row]', map).forEach(function (el) { R[el.getAttribute('data-row')] = el; });
    var stillBubbles = bubbles.innerHTML;
    var stillDone = doneList.innerHTML;

    var checked = $('input:checked', seg);
    var mode = checked ? checked.value : 'auto';
    stage.setAttribute('data-mode', mode);

    // state: the still frame is INIT after #1042 went through every station (what the HTML shows)
    function stillState() {
      var s = clone(INIT), o = sample(0);
      s.orders++; s.ch[o.ch]++; s.stock[o.item] -= o.qty; s.invoice = o.inv; s.sales += o.amount; s.salesCh[o.ch] += o.amount;
      return s;
    }
    var st = stillState();

    var live = false;            // the animated map is running (GSAP and no reduced motion)
    var world = null;            // the one timeline everything after the intro is added to
    var intro = null;
    var holder = false, userPaused = false, onScreen = true, forced = 0;
    var pauseCtl = null, stopView = null;
    var geo = null, sig = '';
    var parcels = [], approvals = [], pile = [];
    var manualBusy = false, inFlight = 0, cursor = 0, lapDone = false, lastSpawn = -99, tickCall = null;
    var userPending = [], userLive = [], userSeq = 0, hands = 0, hinted = false;
    var rollTw = {};
    var owner = {
      el: stage,
      play: function () { holder = true; sync(); },
      pause: function () { holder = false; sync(); }
    };

    /* ---------------------------------------------------------------- world clock */
    function newWorld() {
      world = G.timeline({ paused: true, autoRemoveChildren: true });
      world.to({}, { duration: 86400 }, 0);     // keeps the clock alive between parcels
      sync();
    }
    function killWorld() {
      if (world) { world.clear(); world.kill(); world = null; }
      rollTw = {};
      if (tickCall) tickCall = null;
    }
    function now() { return world ? world.time() : 0; }
    function put(t) { if (world) world.add(t, world.time()); return t; }
    function later(sec, fn) { return put(G.delayedCall(sec, fn)); }
    function tw(target, vars) { return put(G.to(target, vars)); }
    function sync() {
      if (!world) return;
      var play = live && !userPaused && !doc.hidden && (holder || (forced > 0 && onScreen));
      if (play) world.play(); else world.pause();
    }
    doc.addEventListener('visibilitychange', sync);
    // the visitor acting on the map always gets it moving again
    function takeover() { if (pauseCtl && pauseCtl.paused) pauseCtl.set(false); else sync(); }

    /* ---------------------------------------------------------------- values */
    function setV(key, text) { if (V[key]) V[key].textContent = text; }
    function setBar(key, ratio) { if (B[key]) B[key].style.setProperty('--v', Math.max(0, Math.min(1, ratio)).toFixed(3)); }
    function bar(key, ratio) {
      if (!B[key]) return;
      ratio = Math.max(0, Math.min(1, ratio));
      if (live && world) tw(B[key], { '--v': ratio, duration: 0.4, ease: 'out' }); else setBar(key, ratio);
    }
    // numbers roll in 8 steps over 0.4s (not every frame)
    function roll(key, from, to, fmt) {
      var el = V[key];
      if (!el) return;
      fmt = fmt || num;
      if (rollTw[key]) { rollTw[key].kill(); delete rollTw[key]; }
      if (!live || !world) { el.textContent = fmt(to); return; }
      var o = { n: from }, last = null;
      rollTw[key] = tw(o, {
        n: to, duration: 0.4, ease: 'steps(8)',
        onUpdate: function () { var s = fmt(o.n); if (s !== last) { last = s; el.textContent = s; } },
        onComplete: function () { el.textContent = fmt(to); delete rollTw[key]; }
      });
    }
    function mark(el) {
      if (!el) return;
      el.classList.add('is-mark');
      var off = function () { el.classList.remove('is-mark'); };
      if (live && world) later(0.6, off); else setTimeout(off, 600);
    }
    function renderLow() {
      var low = false;
      Object.keys(ITEMS).forEach(function (k) {
        var isLow = st.stock[k] < LOW;
        if (isLow) low = true;
        if (R['stock-' + k]) R['stock-' + k].classList.toggle('is-low', isLow);
      });
      if (!chip) return;
      chip.hidden = !low;
      chip.textContent = st.draft ? '발주서 초안' : '발주 필요';
      chip.classList.toggle('am-chip--warn', !st.draft);
      chip.classList.toggle('am-chip--info', st.draft);
    }
    function salesBars(instant) {
      var max = Math.max(st.salesCh.A, st.salesCh.B, st.salesCh.C) || 1;
      ['A', 'B', 'C'].forEach(function (c) { if (instant) setBar('sales-' + c, st.salesCh[c] / max); else bar('sales-' + c, st.salesCh[c] / max); });
    }
    function renderAll() {
      Object.keys(rollTw).forEach(function (k) { rollTw[k].kill(); });
      rollTw = {};
      setV('orders', num(st.orders));
      ['A', 'B', 'C'].forEach(function (c) { setV('ch-' + c, num(st.ch[c])); });
      Object.keys(ITEMS).forEach(function (k) { setV('stock-' + k, num(st.stock[k])); setBar('stock-' + k, st.stock[k] / ITEMS[k].cap); });
      renderLow();
      setV('waiting', num(st.waiting));
      setV('inv-a', st.invoice.slice(0, -2));
      setV('inv-b', st.invoice.slice(-2));
      setV('sales', num(st.sales));
      salesBars(true);
      $$('.is-mark', map).forEach(function (el) { el.classList.remove('is-mark'); });
    }
    function bubbleEl(text, inv, mine) {
      var b = doc.createElement('div');
      b.className = 'am-bubble on-light' + (mine ? ' is-mark' : '');
      var p = doc.createElement('p');
      p.textContent = text + ' 송장 ';
      var n = doc.createElement('span');
      n.className = 'am-nb';
      n.textContent = inv;
      p.appendChild(n);
      b.appendChild(p);
      return b;
    }
    function doneEl(o) {
      var li = doc.createElement('li');
      if (o.mine) li.className = 'is-mine';
      var a = doc.createElement('span');
      a.textContent = (o.mine ? '#내 주문' : o.id) + ' ' + what(o);
      var b = doc.createElement('b');
      b.textContent = num(o.amount) + '원';
      li.appendChild(a);
      li.appendChild(b);
      return li;
    }
    function resetSide(still) {
      if (still) { bubbles.innerHTML = stillBubbles; doneList.innerHTML = stillDone; return; }
      bubbles.innerHTML = '';
      bubbles.appendChild(bubbleEl(FIRST_BUBBLE[0], FIRST_BUBBLE[1]));
      doneList.innerHTML = '';
      doneList.appendChild(doneEl(FIRST_DONE));
    }
    function setHands(n) { hands = n; setV('hands', String(n)); }
    function setQueue() {
      var n = pile.length;
      queueEl.hidden = !(live && mode === 'manual' && n > 0);
      setV('queue', String(n));
    }

    /* ---------------------------------------------------------------- station effects */
    function hit(k) {
      if (!live || !world || !ring[k]) return;
      put(G.fromTo(ring[k], { opacity: 1 }, { opacity: 0, duration: 0.5, ease: 'out' }));
      var dot = prog[k];
      if (dot) {
        dot.classList.add('is-on');
        later(0.6, function () { dot.classList.toggle('is-on', false); });
      }
    }
    function flashRow(key) {
      var row = R[key];
      if (!row) return;
      row.classList.add('is-flash');
      var off = function () { row.classList.remove('is-flash'); };
      if (live && world) later(0.45, off); else setTimeout(off, 450);
    }
    function stOrder(o) {
      var po = st.orders, pc = st.ch[o.ch];
      st.orders += 1;
      st.ch[o.ch] += 1;
      roll('orders', po, st.orders);
      roll('ch-' + o.ch, pc, st.ch[o.ch]);
      if (o.mine) { mark(V.orders); mark(V['ch-' + o.ch]); }
    }
    function stStock(o) {
      var prev = st.stock[o.item];
      var next = Math.max(0, prev - o.qty);
      st.stock[o.item] = next;
      if (next < LOW && mode === 'auto') st.draft = true;
      if (o.mine) o.r = { from: prev, to: next };
      roll('stock-' + o.item, prev, next);
      bar('stock-' + o.item, next / ITEMS[o.item].cap);
      renderLow();
      if (o.mine) mark(V['stock-' + o.item]);
    }
    function stShip(o) {
      st.invoice = o.inv;
      setV('inv-a', o.inv.slice(0, -2));
      if (live && world && window.ScrambleTextPlugin) tw(V['inv-b'], { duration: 0.45, scrambleText: { text: o.inv.slice(-2), chars: '0123456789', speed: 0.6 } });
      else setV('inv-b', o.inv.slice(-2));
      if (o.mine) { mark(V['inv-a']); mark(V['inv-b']); }
    }
    function stNotice(o) {
      var it = ITEMS[o.item];
      var b = bubbleEl('주문하신 ' + it.name + ' ' + o.qty + it.unit + it.josa + ' 출발했습니다.', o.inv, o.mine);
      bubbles.appendChild(b);
      while (bubbles.children.length > 3) bubbles.removeChild(bubbles.firstElementChild);
      if (live && world) put(G.fromTo(b, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'out' }));
      if (o.mine) { var off = function () { b.classList.remove('is-mark'); }; if (live && world) later(0.6, off); else setTimeout(off, 600); }
    }
    function stSettle(o) {
      var prev = st.sales;
      st.sales += o.amount;
      st.salesCh[o.ch] += o.amount;
      roll('sales', prev, st.sales);
      salesBars(false);
      if (o.mine) mark(V.sales);
    }
    function addDone(o) {
      var li = doneEl(o);
      doneList.insertBefore(li, doneList.firstChild);
      while (doneList.children.length > 3) doneList.removeChild(doneList.lastElementChild);
      if (live && world) put(G.fromTo(li, { autoAlpha: 0, y: -6 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'out' }));
    }

    /* ---------------------------------------------------------------- the approve button (사람 확인) */
    var approveTimer = null;
    function setApprove(flash) {
      var ready = live && mode === 'auto' && approvals.length > 0;
      approveBtn.setAttribute('aria-disabled', ready ? 'false' : 'true');
      if (ready) approveBtn.removeAttribute('aria-describedby'); else approveBtn.setAttribute('aria-describedby', 'am-approve-hint');
      approveBtn.classList.toggle('is-ready', ready);
      if (flash) {
        approveText.textContent = '승인됨';
        approveBtn.classList.add('is-done');
        if (G && approveOk && window.DrawSVGPlugin && live) G.fromTo(approveOk, { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: 0.3, ease: 'out' });
        clearTimeout(approveTimer);
        approveTimer = setTimeout(function () { approveText.textContent = '출고 승인'; approveBtn.classList.toggle('is-done', false); setApprove(); }, 900);
      } else if (!approveBtn.classList.contains('is-done')) {
        approveText.textContent = '출고 승인';
      }
    }
    // the first order: the one place a person presses becomes the moment (other stations step back, one line points at it)
    var moment = null;
    function momentStart() {
      if (!live || !world) return;
      var r = station.ship.getBoundingClientRect();
      if (r.top < 0 || r.bottom > (window.innerHeight || doc.documentElement.clientHeight)) return;   // only when 출고 is in view
      var others = STATIONS.filter(function (k) { return k !== 'ship'; }).map(function (k) { return station[k]; });
      moment = { others: others };
      put(G.to(others, { opacity: 0.6, duration: 0.25, ease: 'out' }));
      if (coach) put(G.fromTo(coach, { autoAlpha: 0, y: 4 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: 'out' }));
    }
    function momentEnd(byHand) {
      if (!moment) return;
      var m = moment;
      moment = null;
      if (byHand) put(G.fromTo(approveBtn, { scale: 0.97 }, { scale: 1, duration: 0.2, ease: 'out', clearProps: 'transform' }));
      put(G.to(m.others, { opacity: 1, duration: 0.3, ease: 'out', clearProps: 'opacity' }));
      if (coach) later(2.2, function () { tw(coach, { autoAlpha: 0, duration: 0.2, ease: 'out' }); });
    }
    function waitApproval(o, wait, done) {
      var a = { o: o, done: done, timer: null };
      approvals.push(a);
      st.waiting += 1;
      roll('waiting', st.waiting - 1, st.waiting);
      setApprove();
      if (o.first) momentStart();
      a.timer = later(wait, function () { approve(a, false); });
    }
    function approve(a, byHand) {
      var i = approvals.indexOf(a);
      if (i < 0) return;
      approvals.splice(i, 1);
      if (a.timer) a.timer.kill();
      st.waiting = Math.max(0, st.waiting - 1);
      roll('waiting', st.waiting + 1, st.waiting);
      setApprove(true);
      momentEnd(byHand);
      a.done();
    }
    approveBtn.addEventListener('click', function () {
      if (approveBtn.getAttribute('aria-disabled') === 'true' || !live || !approvals.length) return;
      takeover();
      approve(approvals[0], true);
    });

    /* ---------------------------------------------------------------- geometry: docks on the panels' top edges */
    function offsetIn(el) {
      var x = 0, y = 0, n = el;
      while (n && n !== map) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
      return { l: x, t: y, w: el.offsetWidth, h: el.offsetHeight, r: x + el.offsetWidth, b: y + el.offsetHeight };
    }
    function path(pts, radius) {
      radius = radius == null ? 10 : radius;
      var f = function (v) { return Math.round(v * 10) / 10; };
      var clean = pts.filter(function (p, i) { return i === 0 || Math.abs(p.x - pts[i - 1].x) + Math.abs(p.y - pts[i - 1].y) > 0.5; });
      var d = 'M' + f(clean[0].x) + ' ' + f(clean[0].y);
      for (var i = 1; i < clean.length - 1; i++) {
        var a = clean[i - 1], c = clean[i], b = clean[i + 1];
        var la = Math.hypot(c.x - a.x, c.y - a.y), lb = Math.hypot(b.x - c.x, b.y - c.y);
        var r = Math.min(radius, la / 2, lb / 2);
        var p1 = { x: c.x + (a.x - c.x) * r / la, y: c.y + (a.y - c.y) * r / la };
        var p2 = { x: c.x + (b.x - c.x) * r / lb, y: c.y + (b.y - c.y) * r / lb };
        d += ' L' + f(p1.x) + ' ' + f(p1.y) + ' Q' + f(c.x) + ' ' + f(c.y) + ' ' + f(p2.x) + ' ' + f(p2.y);
      }
      var z = clean[clean.length - 1];
      return d + ' L' + f(z.x) + ' ' + f(z.y);
    }
    function measure() {
      var P = {}, D = {};
      STATIONS.forEach(function (k) { P[k] = offsetIn(panel[k]); D[k] = { x: P[k].l + P[k].w / 2, y: P[k].t }; });
      var desk = mqDesk.matches;
      var wide = desk && Math.abs(P.notice.t - P.ship.t) < 4;
      var legs = { l12: path([D.order, D.stock]) };
      if (wide) {
        // wide: one row; 고객 안내 is the next stop on the rail and the main line bridges over it to 정산
        var by = D.ship.y - 24;
        legs.l23 = path([D.stock, D.ship]);
        legs.l34 = path([D.ship, D.notice]);
        legs.l35 = path([D.ship, { x: D.ship.x, y: by }, { x: D.settle.x, y: by }, D.settle], 10);
      } else if (desk) {
        // one straight rail along the top edges; the branch drops down the gap between 출고 and 정산
        var gx = (P.ship.r + P.settle.l) / 2;
        legs.l23 = path([D.stock, D.ship]);
        legs.l35 = path([D.ship, D.settle]);
        legs.l34 = path([D.ship, { x: gx, y: D.ship.y }, { x: gx, y: D.notice.y }, D.notice]);
      } else {
        // phone (rows 1 2 / 3 4 / 5): down the right edge from 재고 into 출고 from above; the branch leaves 출고 to the
        // right (고객 안내), the main line to the left and down the left edge to 정산. No leg runs back over another.
        var pad = parseFloat(getComputedStyle(stage).paddingRight) || 16;
        var ex = map.offsetWidth + pad / 2, lx = -pad / 2;
        var g1 = (Math.max(P.order.b, P.stock.b) + D.ship.y) / 2;
        var g2 = (Math.max(P.ship.b, P.notice.b) + D.settle.y) / 2;
        legs.l23 = path([D.stock, { x: ex, y: D.stock.y }, { x: ex, y: g1 }, { x: D.ship.x, y: g1 }, D.ship]);
        legs.l34 = path([D.ship, D.notice]);
        legs.l35 = path([D.ship, { x: lx, y: D.ship.y }, { x: lx, y: g2 }, { x: D.settle.x, y: g2 }, D.settle]);
      }
      var rows = {};
      ['A', 'B', 'C'].forEach(function (c) { var r = offsetIn(R['ch-' + c]); rows[c] = { x: r.l + r.w / 2, y: r.t + r.h / 2 }; });
      return { desk: desk, wide: wide, D: D, legs: legs, rows: rows, w: map.offsetWidth, h: map.offsetHeight };
    }
    function drawLines() {
      var W = geo.w, H = geo.h;
      svg.setAttribute('width', W);
      svg.setAttribute('height', H);
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      var html = ['l12', 'l23', 'l35', 'l34'].map(function (k) { return '<path class="am-rail" data-leg="' + k + '" d="' + geo.legs[k] + '"/>'; }).join('');
      html += '<g class="am-nodes">' + STATIONS.map(function (k) { return '<circle class="am-node" cx="' + geo.D[k].x + '" cy="' + geo.D[k].y + '" r="4"/>'; }).join('') + '</g>';
      html += '<g class="am-trails"></g>';
      svg.innerHTML = html;
      stage.classList.add('has-lines');
    }
    function relayout(force) {
      if (!map.offsetWidth) return;
      var g = measure();
      var s = [g.desk, g.wide, Math.round(g.w), Math.round(g.h)].concat(STATIONS.map(function (k) { return Math.round(g.D[k].x) + ',' + Math.round(g.D[k].y); })).join('|');
      if (!force && s === sig) return;
      // only a different layout starts the scene over; a small shift just redraws the rails (the next leg uses them)
      var moved = !geo || geo.desk !== g.desk || geo.wide !== g.wide;
      geo = g;
      sig = s;
      drawLines();
      if (live && world && moved && (parcels.length || pile.length)) restart();
    }
    var relayoutQueued = false;
    function queueRelayout() {
      if (relayoutQueued) return;
      relayoutQueued = true;
      requestAnimationFrame(function () { relayoutQueued = false; run('relayout', function () { relayout(false); }); });
    }
    if ('ResizeObserver' in window) {
      var ro = new ResizeObserver(queueRelayout);
      ro.observe(map);
      STATIONS.forEach(function (k) { ro.observe(panel[k]); });
    } else {
      window.addEventListener('resize', queueRelayout);
    }
    S.fonts.then(queueRelayout);

    /* ---------------------------------------------------------------- parcels */
    function label(o, short) {
      if (o.mine) return short ? '내 주문' : '#내 주문 ' + what(o);
      return short ? o.id : o.id + ' ' + what(o);
    }
    function makeParcel(o, copy) {
      var el = doc.createElement('span');
      el.className = 'am-parcel on-light' + (o.mine ? ' am-parcel--mine' : '') + (copy ? ' am-parcel--copy' : '');
      el.textContent = label(o, copy || !geo.desk);
      if (copy) layer.insertBefore(el, layer.firstChild); else layer.appendChild(el);
      G.set(el, { xPercent: -50, yPercent: -50, x: 0, y: 0 });
      var p = { el: el, o: o };
      parcels.push(p);
      return p;
    }
    function dropParcel(p) {
      var i = parcels.indexOf(p);
      if (i >= 0) parcels.splice(i, 1);
      tw(p.el, { autoAlpha: 0, scale: 0.96, duration: 0.15, ease: 'out', onComplete: function () { p.el.remove(); } });
    }
    function trail(d, dur) {
      var g = $('.am-trails', svg);
      if (!g || !window.DrawSVGPlugin) return;
      var line = doc.createElementNS(SVGNS, 'path');
      line.setAttribute('class', 'am-trail');
      line.setAttribute('d', d);
      g.appendChild(line);
      var t = G.timeline({ onComplete: function () { line.remove(); } });
      t.fromTo(line, { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: dur, ease: 'inOut' })
        .to(line, { drawSVG: '100% 100%', duration: 0.45, ease: 'out' });
      put(t);
    }
    function travel(p, leg, done, lit, peel) {
      var d = geo.legs[leg];
      if (lit) trail(d, T.leg);
      tw(p.el, { duration: T.leg, ease: 'inOut', motionPath: { path: d }, onComplete: done });
      if (peel) put(G.fromTo(p.el, { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.25, ease: 'out' }));
    }
    function birth(p, done) {
      var at = geo.rows[p.o.ch], dock = geo.D.order;
      G.set(p.el, { x: at.x, y: at.y, scale: 0.9, autoAlpha: 0 });
      flashRow('ch-' + p.o.ch);
      var t = G.timeline({ onComplete: done });
      t.to(p.el, { autoAlpha: 1, scale: 1, duration: 0.18, ease: 'out' })
        .to(p.el, { x: dock.x, y: dock.y, duration: 0.28, ease: 'inOut' }, '+=0.04');
      put(t);
    }

    /* ---------------------------------------------------------------- 이어 놓았을 때: one touch, at 출고 */
    function journeyAuto(o) {
      inFlight += 1;
      if (o.mine) userLive.push(o);
      var p = makeParcel(o);
      stOrder(o);
      var fol = function (k) { if (o.mine) follow(k); };
      birth(p, function () {
        hit('order');
        later(0.1, function () {
          fol('stock');
          travel(p, 'l12', function () {
            hit('stock');
            stStock(o);
            later(o.first ? 0.25 : T.dwell, function () {
              fol('ship');
              travel(p, 'l23', function () {
                hit('ship');
                waitApproval(o, o.first ? 0.5 : T.approve, function () {
                  stShip(o);
                  var c = makeParcel(o, true);
                  G.set(c.el, { x: geo.D.ship.x, y: geo.D.ship.y, autoAlpha: 0 });
                  var left = 2;
                  var joined = function () { left -= 1; if (!left) finish(); };
                  later(0.1, function () {
                    fol('settle');
                    travel(c, 'l34', function () { hit('notice'); stNotice(o); dropParcel(c); joined(); }, true, true);
                    travel(p, 'l35', function () {
                      hit('settle');
                      stSettle(o);
                      if (o.first && !hinted) hint();
                      if (o.mine) showReceipt(o, p);
                      joined();
                    }, true);
                  });
                });
              }, true);
            });
          }, true);
        });
      });
      function finish() {
        later(0.35, function () {
          dropParcel(p);
          addDone(o);
          inFlight -= 1;
          if (o.mine) userDone(o);
        });
      }
    }

    /* ---------------------------------------------------------------- 손으로 할 때: a hand at every station, a pile at 주문 */
    function showTag(k) {
      var t = tag[k];
      if (!t) return;
      put(G.fromTo(t, { autoAlpha: 0, scale: 0.96, y: -4 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.2, ease: 'out' }));
      var hand = $('.am-hand', t);
      if (hand) put(G.fromTo(hand, { y: -2 }, { y: 1, duration: 0.18, ease: 'inOut', repeat: 3, yoyo: true }));
    }
    function hideTag(k) { if (tag[k]) tw(tag[k], { autoAlpha: 0, duration: 0.15, ease: 'out' }); }
    function handStep(k, apply, done) {
      setHands(k === 'order' ? 1 : hands + 1);
      hit(k);
      showTag(k);
      later(T.hand, function () { hideTag(k); apply(); later(0.25, done); });
    }
    function layoutPile() {
      var d = geo.D.order;
      pile.forEach(function (e, i) {
        tw(e.p.el, {
          x: d.x - 10 - i * 9, y: d.y - 5 - i * 4, rotation: i % 2 ? 4 : -3,
          autoAlpha: i < 2 ? 1 : 0, duration: 0.3, ease: 'out'
        });
      });
      setQueue();
    }
    function spawnManual(o, front) {
      if (o.mine) userLive.push(o);
      var e = { o: o, p: makeParcel(o) };
      var at = geo.rows[o.ch];
      G.set(e.p.el, { x: at.x, y: at.y, scale: 0.9, autoAlpha: 0 });
      flashRow('ch-' + o.ch);
      put(G.to(e.p.el, { scale: 1, autoAlpha: 1, duration: 0.22, ease: 'out' }));
      if (front) pile.unshift(e); else pile.push(e);
      later(0.25, function () {
        if (!manualBusy) nextManual(); else layoutPile();
      });
      layoutPile();
    }
    function nextManual() {
      if (!pile.length) { manualBusy = false; return; }
      manualBusy = true;
      var e = pile.shift(), p = e.p, o = e.o;
      layoutPile();
      inFlight += 1;
      tw(p.el, { x: geo.D.order.x, y: geo.D.order.y, rotation: 0, autoAlpha: 1, duration: 0.3, ease: 'inOut' });
      var fol = function (k) { if (o.mine) follow(k); };
      later(0.3, function () {
        fol('order');
        handStep('order', function () { stOrder(o); }, function () {
          fol('stock');
          travel(p, 'l12', function () {
            handStep('stock', function () { stStock(o); }, function () {
              fol('ship');
              travel(p, 'l23', function () {
                handStep('ship', function () { stShip(o); }, function () {
                  var c = makeParcel(o, true);
                  G.set(c.el, { x: geo.D.ship.x, y: geo.D.ship.y });
                  travel(c, 'l34', function () {
                    handStep('notice', function () { stNotice(o); }, function () {
                      dropParcel(c);
                      fol('settle');
                      travel(p, 'l35', function () {
                        handStep('settle', function () { stSettle(o); if (o.mine) showReceipt(o, p); }, function () {
                          dropParcel(p);
                          addDone(o);
                          inFlight -= 1;
                          if (o.mine) userDone(o);
                          later(0.2, nextManual);
                        });
                      });
                    });
                  });
                });
              });
            });
          });
        });
      });
    }

    /* ---------------------------------------------------------------- the spawner */
    var firstOut = false;
    function nextSample() {
      var o = sample(cursor);
      if (firstOut) { o.first = true; firstOut = false; }
      cursor = (cursor + 1) % SAMPLE.length;
      if (cursor === 0) lapDone = true;
      return o;
    }
    function schedule(sec) { tickCall = later(sec, tick); }
    function tick() {
      tickCall = null;
      if (!live || !world) return;
      if (mode === 'manual') {
        if (pile.length < 6) spawnManual(nextSample());
        lapDone = false;
        schedule(T.every);
        return;
      }
      if (userPending.length) {
        if (inFlight < 3) { journeyAuto(userPending.shift()); lastSpawn = now(); }
        schedule(userPending.length ? T.gap : 0.5);
        return;
      }
      if (userLive.length || inFlight >= 3) { schedule(0.5); return; }
      if (lapDone) {
        // after the eight 예시 orders the numbers quietly return to the morning's values
        if (inFlight) { schedule(0.4); return; }
        lapDone = false;
        quietReset();
        schedule(0.6);
        return;
      }
      var since = now() - lastSpawn;
      if (since < T.every - 0.05) { schedule(T.every - since); return; }
      journeyAuto(nextSample());
      lastSpawn = now();
      schedule(T.every);
    }
    function kick() {
      if (!world) return;
      if (tickCall) tickCall.kill();
      schedule(Math.max(0.05, lastSpawn + T.gap - now()));
    }
    function quietReset() {
      st = clone(INIT);
      renderAll();
      resetSide(false);
      put(G.fromTo($$('[data-v], [data-bar], [data-bubbles], [data-done]', map), { opacity: 0.35 }, { opacity: 1, duration: 0.5, ease: 'out', clearProps: 'opacity' }));
    }

    /* ---------------------------------------------------------------- the visitor's order */
    function userDone(o) {
      var i = userLive.indexOf(o);
      if (i >= 0) userLive.splice(i, 1);
      if (!userLive.length && !userPending.length && !pile.some(function (e) { return e.o.mine; })) following = false;
      forced = Math.max(0, forced - 1);
      S.toast(DONE_MSG);
      sync();
    }
    /* the visitor's parcel unfolds at 정산 into the four things it changed */
    function showReceipt(o, p) {
      if (!receipt) return;
      var it = ITEMS[o.item];
      var r = o.r || { from: 0, to: 0 };
      var set = function (k, v) { var el = $('[data-r="' + k + '"]', receipt); if (el) el.textContent = v; };
      set('what', what(o));
      set('stock', it.name + ' ' + num(r.from) + ' → ' + num(r.to) + it.unit);
      set('inv', o.inv);
      set('msg', '문자 1통');
      set('sales', '+' + num(o.amount) + '원');
      set('hands', mode === 'manual' ? '5' : '1');
      set('why', mode === 'manual' ? ' (옮겨 적기부터 매출표까지)' : ' (출고 승인)');
      receipt.style.bottom = '';
      receipt.hidden = false;
      var sheet = getComputedStyle(receipt).position === 'fixed';
      if (sheet) {
        var dock = $('[data-dock]');
        receipt.style.bottom = ((dock ? dock.offsetHeight : 0) + 12) + 'px';
        if (following) bring(panel.settle, true);
        p = null;                                 // no flight into a sheet; the parcel just fades at 정산
        // the sheet leaves once the visitor scrolls on (after the page has settled under it)
        sheetAt = null;
        clearTimeout(sheetTimer);
        sheetTimer = setTimeout(function () { sheetAt = window.scrollY; }, 900);
      }
      if (G && live) {
        var rows = $$('.am-receipt__list > div, .am-receipt__foot', receipt);
        G.killTweensOf([receipt].concat(rows));
        // the parcel flies from the 정산 dock into the card, which unfolds as it lands
        if (p) {
          var to = offsetIn(receipt);
          G.killTweensOf(p.el);
          // on the world clock, so [일시정지] holds this flight too
          tw(p.el, { x: to.l + 72, y: to.t + 20, scale: 0.9, duration: 0.35, ease: 'inOut' });
          tw(p.el, { autoAlpha: 0, duration: 0.15, delay: 0.25, ease: 'out' });
        }
        G.fromTo(receipt, { autoAlpha: 0, y: 12, scale: 0.98 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.25, delay: 0.2, ease: 'out', clearProps: 'transform' });
        G.fromTo(rows, { autoAlpha: 0, y: 4 }, { autoAlpha: 1, y: 0, duration: 0.2, delay: 0.3, ease: 'out', stagger: 0.08, clearProps: 'transform' });
      }
    }
    function hideReceipt(focusBack) {
      if (!receipt || receipt.hidden) return;
      var had = receipt.contains(doc.activeElement);
      var rows = $$('.am-receipt__list > div, .am-receipt__foot', receipt);
      if (G) G.killTweensOf([receipt].concat(rows));
      receipt.hidden = true;
      if (G) G.set([receipt].concat(rows), { clearProps: 'opacity,visibility,transform' });
      if ((focusBack || had) && !tryBtn.hidden) tryBtn.focus({ preventScroll: true });
    }
    var sheetAt = null, sheetTimer = 0;
    window.addEventListener('scroll', function () {
      if (sheetAt == null || receipt.hidden) return;
      if (Math.abs(window.scrollY - sheetAt) > 120) { sheetAt = null; hideReceipt(false); }
    }, { passive: true });
    if (receipt) {
      S.inView(stage, { leave: function () { if (getComputedStyle(receipt).position === 'fixed') hideReceipt(false); } });
      $('.am-receipt__close', receipt).addEventListener('click', function () { hideReceipt(true); });
      receipt.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); hideReceipt(true); } });
    }
    function submitUser(item, qty) {
      var it = ITEMS[item];
      userSeq += 1;
      var o = { id: '#내 주문', item: item, qty: qty, ch: 'A', amount: it.price * qty, inv: '5512-0938-' + (userSeq < 10 ? '0' : '') + userSeq, mine: true };
      hideReceipt(false);
      if (!live) {
        stOrder(o); stStock(o); stShip(o); stNotice(o); stSettle(o); addDone(o);
        flashRow('ch-A');
        following = true;
        showReceipt(o, null);
        following = false;
        S.toast(DONE_MSG);
        return;
      }
      startFollow();
      forced += 1;
      takeover();
      if (mode === 'manual') spawnManual(o, true);
      else { userPending.push(o); kick(); }
    }
    function hint() {
      hinted = true;
      if (!tryBtn || $('.dk-hint', tryBtn) || tryBtn.getAttribute('aria-expanded') === 'true') return;
      var dot = doc.createElement('span');
      dot.className = 'dk-hint';
      dot.setAttribute('aria-hidden', 'true');
      tryBtn.appendChild(dot);
    }

    /* ---------------------------------------------------------------- start over (mode switch, layout change) */
    function clearStage() {
      killWorld();
      // every parcel node, including ones that were halfway through fading out when the clock stopped
      $$('.am-parcel', layer).forEach(function (n) {
        G.killTweensOf(n);
        G.to(n, { autoAlpha: 0, duration: 0.15, ease: 'out', onComplete: function () { if (n.parentNode) n.parentNode.removeChild(n); } });
      });
      parcels = [];
      moment = null;
      G.set(STATIONS.map(function (k) { return station[k]; }), { clearProps: 'opacity' });
      if (coach) G.set(coach, { autoAlpha: 0 });
      hideReceipt(false);
      Object.keys(prog).forEach(function (k) { prog[k].classList.toggle('is-on', false); });
      pile = [];
      approvals = [];
      $$('.am-trail', svg).forEach(function (n) { n.remove(); });
      STATIONS.forEach(function (k) { if (tag[k]) G.set(tag[k], { autoAlpha: 0 }); if (ring[k]) G.set(ring[k], { opacity: 0 }); });
      manualBusy = false;
      inFlight = 0;
      lastSpawn = -99;
      lapDone = false;
      clearTimeout(approveTimer);
      approveBtn.classList.remove('is-done');
    }
    function restart() {
      // the visitor's unfinished orders run again, first
      var keep = userLive.concat(userPending).filter(function (o, i, a) { return a.indexOf(o) === i; });
      clearStage();
      userLive = [];
      userPending = [];
      st = clone(INIT);
      cursor = 0;
      renderAll();
      resetSide(false);
      setHands(0);
      setQueue();
      setApprove();
      newWorld();
      forced = keep.length;
      if (mode === 'manual') later(0.3, function () { keep.forEach(function (o) { spawnManual(o, false); }); });
      else userPending = keep;
      schedule(0.4);
      sync();
    }
    function setMode(value) {
      if (value === mode) return;
      mode = value;
      stage.setAttribute('data-mode', mode);
      if (live) { takeover(); restart(); }
      else setApprove();
    }
    S.seg(seg, setMode);

    /* ---------------------------------------------------------------- live and still */
    function startLive() {
      live = true;
      stage.classList.add('is-live');
      stage.classList.remove('is-still');
      tryBtn.hidden = false;
      pauseBtn.hidden = false;
      stepBtn.hidden = true;
      approveBtn.hidden = false;
      stepTo(0);
      if (!pauseCtl) pauseCtl = S.pauseButton(pauseBtn, function (p) { userPaused = p; sync(); });
      st = clone(INIT);
      renderAll();
      resetSide(false);
      setHands(0);
      relayout(true);
      var panels = STATIONS.map(function (k) { return panel[k]; });
      var tags = STATIONS.map(function (k) { return tag[k]; }).filter(Boolean);
      G.set(tags, { autoAlpha: 0 });
      // entrance: panels light up one by one while the rail draws left to right (done in about 0.8s)
      intro = G.timeline({ onComplete: function () { G.set($$('.am-rail', svg), { clearProps: 'strokeDasharray,strokeDashoffset' }); } });
      intro.fromTo(panels, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'out', stagger: 0.08, clearProps: 'transform,opacity,visibility' }, 0);
      if (window.DrawSVGPlugin) {
        var legs = ['l12', 'l23', 'l35', 'l34'];
        var at = { l12: 0, l23: 0.22, l35: 0.44, l34: 0.4 };
        legs.forEach(function (k) {
          var el = $('[data-leg="' + k + '"]', svg);
          if (el) intro.fromTo(el, { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: 0.36, ease: 'inOut' }, at[k]);
        });
      }
      intro.from($$('.am-node', svg), { opacity: 0, duration: 0.3, ease: 'out', stagger: 0.08 }, 0.1);
      newWorld();
      setApprove();
      setQueue();
      firstOut = true;
      schedule(0.2);                          // the first order is born while the panels light up
      S.loop.claim(owner);
      stopView = S.inView(stage, { enter: function () { onScreen = true; sync(); }, leave: function () { onScreen = false; sync(); } });
    }
    function stopLive() {
      live = false;
      S.loop.release(owner);
      holder = false;
      if (stopView) { stopView(); stopView = null; }
      if (intro) { intro.progress(1).kill(); intro = null; }
      clearStage();
      userLive = [];
      userPending = [];
      forced = 0;
      stage.classList.remove('is-live');
      pauseBtn.hidden = true;
      approveBtn.hidden = true;
      closeComposer(false);
      hideReceipt(false);
      $$('.dk-hint', tryBtn).forEach(function (n) { n.parentNode.removeChild(n); });
    }
    function startStill() {
      live = false;
      stage.classList.add('is-still');
      stage.classList.remove('is-live');
      tryBtn.hidden = false;
      stepBtn.hidden = false;
      pauseBtn.hidden = true;
      approveBtn.hidden = true;
      st = stillState();
      renderAll();
      resetSide(true);
      setQueue();
      hideReceipt(false);
      relayout(true);
    }
    function stopStill() { stage.classList.remove('is-still'); stepTo(0); }

    // reduced motion: "한 단계씩 보기" brings one station forward at a time (opacity only)
    var stepK = 0;
    function stepTo(k) {
      stepK = k;
      STATIONS.forEach(function (s, i) { station[s].classList.toggle('is-dim', k > 0 && i !== k - 1); });
      stepBtn.textContent = k > 0 ? '한 단계씩 보기 (' + k + '/' + STATIONS.length + ')' : '한 단계씩 보기';
    }
    stepBtn.addEventListener('click', function () { stepTo((stepK + 1) % (STATIONS.length + 1)); });

    /* ---------------------------------------------------------------- "주문 넣어 보기" */
    var items = $$('input[name="am-item"]', composer);
    var qty = $('#am-qty', composer);
    var unit = $('[data-unit]', composer);
    var itemSeg = $('.am-composer__items', composer);
    var open = false;
    function itemVal() { var c = items.filter(function (i) { return i.checked; })[0]; return c ? c.value : 'pear'; }
    function clampQty(v) { var n = parseInt(String(v).replace(/[^\d]/g, ''), 10); if (!isFinite(n)) n = 1; return Math.min(9, Math.max(1, n)); }
    function syncUnit() { unit.textContent = ITEMS[itemVal()].unit; }
    items.forEach(function (i) { i.addEventListener('change', syncUnit); });
    $$('[data-qty]', composer).forEach(function (b) {
      b.addEventListener('click', function () { qty.value = String(clampQty(clampQty(qty.value) + Number(b.getAttribute('data-qty')))); });
    });
    qty.addEventListener('input', function () { var d = qty.value.replace(/[^\d]/g, '').slice(-1); qty.value = d === '0' ? '1' : d; });
    qty.addEventListener('blur', function () { qty.value = String(clampQty(qty.value)); });
    function openComposer() {
      open = true;
      composer.hidden = false;
      tryBtn.setAttribute('aria-expanded', 'true');
      $$('.dk-hint', tryBtn).forEach(function (n) { n.remove(); });
      syncUnit();
      var segApi = itemSeg && S.seg(itemSeg);
      if (segApi) segApi.refresh();
      if (G) {
        // opacity, not visibility: focus has to land inside at once
        G.killTweensOf(composer);
        if (live) G.fromTo(composer, { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.25, ease: 'out', clearProps: 'opacity,transform' });
        else G.fromTo(composer, { opacity: 0 }, { opacity: 1, duration: 0.15, clearProps: 'opacity' });
      }
      var first = items.filter(function (i) { return i.checked; })[0] || items[0];
      if (first) first.focus({ preventScroll: true });
    }
    function closeComposer(focusBack) {
      if (!open) return;
      open = false;
      tryBtn.setAttribute('aria-expanded', 'false');
      var done = function () { if (open) return; composer.hidden = true; if (G) G.set(composer, { clearProps: 'opacity,transform' }); };
      if (G) G.killTweensOf(composer);
      if (G && live) G.to(composer, { opacity: 0, y: -6, duration: 0.15, ease: 'out', onComplete: done });
      else done();
      if (focusBack) tryBtn.focus({ preventScroll: true });
    }
    tryBtn.addEventListener('click', function () { if (open) closeComposer(true); else openComposer(); });
    $('.am-composer__close', composer).addEventListener('click', function () { closeComposer(true); });
    composer.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); closeComposer(true); } });
    composer.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = clampQty(qty.value);
      qty.value = String(n);
      closeComposer(true);
      submitUser(itemVal(), n);
    });

    /* ---------------------------------------------------------------- go */
    if (G && G.matchMedia && window.MotionPathPlugin) {
      S.mm.add({ live: '(prefers-reduced-motion: no-preference)', still: '(prefers-reduced-motion: reduce)' }, function (ctx) {
        if (ctx.conditions.live) { startLive(); return stopLive; }
        startStill();
        return stopStill;
      });
    } else {
      startStill();
    }
  }

  /* ================================================================== S2 업무별 체험 (tabs) */
  function initTasks() {
    var box = $('[data-tasks]');
    if (!box) return;
    var list = $('[data-tablist]', box);
    var tabs = $$('.am-tab', list);
    var panels = tabs.map(function (t) { return doc.getElementById(t.getAttribute('data-tab-for')); });
    if (!tabs.length || panels.some(function (p) { return !p; })) return;
    // the selected tab's bar is the list's ::after, moved through --ind (the list holds only tabs)
    list.setAttribute('role', 'tablist');
    list.setAttribute('aria-label', '업무');
    tabs.forEach(function (t, i) {
      t.setAttribute('role', 'tab');
      t.id = 'tab-' + panels[i].id;
      t.setAttribute('aria-controls', panels[i].id);
      t.removeAttribute('href');
      panels[i].setAttribute('role', 'tabpanel');
      panels[i].setAttribute('aria-labelledby', t.id);
    });
    box.classList.add('is-tabs');
    var cur = -1, handle = null, armed = false;

    function orient() { list.setAttribute('aria-orientation', mqDesk.matches ? 'vertical' : 'horizontal'); place(); }
    function place() {
      var t = tabs[cur];
      if (!t) return;
      if (mqDesk.matches) list.style.setProperty('--ind', 'translateY(' + t.offsetTop + 'px) scaleY(' + t.offsetHeight + ')');
    }
    function mount() {
      if (handle) { try { handle.destroy(); } catch (e) { /* ignore */ } handle = null; }
      if (!armed) return;
      var slot = $('.demo-slot', panels[cur]);
      var slug = slot && slot.getAttribute('data-demo');
      if (slug && S.demos.get(slug)) handle = S.demos.mount(slug, slot, { mode: 'mini' });
    }
    function select(i, focus) {
      if (i === cur) { if (focus) tabs[i].focus(); return; }
      cur = i;
      tabs.forEach(function (t, j) {
        var on = j === i;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        panels[j].hidden = !on;
      });
      if (focus) tabs[i].focus();
      place();
      if (G && !S.reduced) G.fromTo(panels[i], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, ease: 'out', clearProps: 'opacity,visibility' });
      mount();
      var sc = list.scrollWidth > list.clientWidth + 1 ? list : null;
      if (sc) sc.scrollTo({ left: Math.max(0, tabs[i].offsetLeft - (sc.clientWidth - tabs[i].offsetWidth) / 2), behavior: S.reduced ? 'auto' : 'smooth' });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function (e) { e.preventDefault(); select(i, true); });
    });
    list.addEventListener('keydown', function (e) {
      var i = tabs.indexOf(doc.activeElement);
      if (i < 0) return;
      var n = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = (i + 1) % tabs.length;
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') n = 0;
      else if (e.key === 'End') n = tabs.length - 1;
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(i, true); return; }
      if (n == null) return;
      e.preventDefault();
      select(n, true);
    });
    select(0, false);
    orient();
    if (mqDesk.addEventListener) mqDesk.addEventListener('change', orient);
    if ('ResizeObserver' in window) new ResizeObserver(place).observe(list);
    S.fonts.then(place);
    // fallback links are only for visitors without scripts; a registered demo replaces them
    panels.forEach(function (pn) {
      var slot = $('.demo-slot', pn);
      if (slot && S.demos.get(slot.getAttribute('data-demo'))) $$('.demo-slot__fallback a', slot).forEach(function (a) { a.tabIndex = -1; });
    });
    // the first demo mounts 200px before the stage comes into view, or as soon as keyboard focus enters the section
    var arm = function () { if (armed) return; armed = true; mount(); };
    S.inView(box, { margin: '200px 0px', once: true, enter: arm });
    box.addEventListener('focusin', arm);
  }

  /* ================================================================== S3 예시 시나리오: day-compare, mounted only */
  // The demo plays its one 지금 → 다시 짜면 change by itself when it comes into view (PLAN-v3 3.4). No scroll link.
  function initScenario() {
    var slot = $('.am-day__slot');
    if (!slot) return;
    if (S.demos.get('day-compare')) $$('.demo-slot__fallback a', slot).forEach(function (a) { a.tabIndex = -1; });
    var done = false;
    var start = function () {
      if (done || !S.demos.get('day-compare')) return;   // fallback text until the demo files exist
      done = true;
      S.demos.mount('day-compare', slot, { mode: 'mini', scenario: 'online' });
    };
    S.inView(slot, { margin: '200px 0px', once: true, enter: start });
    var sec = slot.closest('section');
    if (sec) sec.addEventListener('focusin', start);
  }
})();
