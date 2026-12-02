/* 손덜 demo kit (PLAN-v2.md 5.1). Load after site.js. Gives Sondeol.dk:
   - stateless helpers and part builders (dk.el, dk.won, dk.app, dk.phone, dk.table, dk.bars, ...);
   - dk.scope(root, opts): the per-demo kit that site.js hands to every mount() as opts.dk. Its timers
     (dk.wait), tweens (dk.to, dk.tl) and counters (dk.count) pause by themselves when the demo is off
     screen, the tab is hidden, the visitor pressed the pause button, or another loop holds the screen;
   - dk.auto(sequence): the first self-running lap, with loop ownership, a pause button and takeover;
   - dk.page(): the full-screen demo page behaviour (back link, other demos).
   The contract is studio/SHELL-CONTRACT.md. */
(function () {
  'use strict';
  var S = window.Sondeol;
  if (!S) { console.error('[손덜] demo-kit.js는 site.js 다음에 불러와야 합니다.'); return; }
  var doc = document;
  var G = window.gsap || null;
  var SVGNS = 'http://www.w3.org/2000/svg';
  var dk = S.dk = {};

  /* ---------------------------------------------------------------- catalog (5장 표) */
  dk.catalog = [
    { slug: 'order-hub', title: '주문이 알아서 모이는 화면', services: ['automation'] },
    { slug: 'statement-scan', title: '거래명세서 사진을 표로', services: ['automation'] },
    { slug: 'reminder-flow', title: '예약 안내가 알아서 나가는 흐름', services: ['automation'] },
    { slug: 'owner-dashboard', title: '사장님 현황 화면', services: ['automation'] },
    { slug: 'day-compare', title: '다시 짠 하루', services: ['total'] },
    { slug: 'field-app', title: '현장 접수 앱', services: ['apps'] },
    { slug: 'stock-app', title: '재고 조회 앱', services: ['apps'] },
    { slug: 'approval-app', title: '결재 요청 앱', services: ['apps'] },
    { slug: 'followup-board', title: '고객 관리 보드', services: ['apps'] }
  ];
  // shared fictional names (5.1): use only these
  dk.people = ['김서윤', '이도현', '박지호', '최하린', '정민재', '강예은', '조우진', '윤소율', '장태오', '임나은'];
  dk.partners = ['대성식당', '한솔분식', '미래급식', '온누리반점', '가람상회', '누리유통', '다온식품', '새길설비'];

  /* ---------------------------------------------------------------- small helpers */
  dk.esc = S.esc;
  Object.defineProperty(dk, 'reduced', { get: function () { return S.reduced; }, enumerable: true, configurable: true });
  dk.dur = function (s) { return this.reduced ? 0 : s; };
  dk.num = function (n) {
    var v = Math.round(Number(n) || 0);
    return (v < 0 ? '-' : '') + String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  };
  dk.won = function (n) { return dk.num(n) + '원'; };
  // dk.el('button', { class: 'dk-btn', text: '승인', on: { click: fn }, 'aria-label': '...' }, [children])
  dk.el = function (tag, props, children) {
    var svg = /^(svg|rect|circle|path|line|polyline|polygon|g|text)$/.test(tag);
    var n = svg ? doc.createElementNS(SVGNS, tag) : doc.createElement(tag);
    Object.keys(props || {}).forEach(function (k) {
      var v = props[k];
      if (v == null || v === false) return;
      if (k === 'class') n.setAttribute('class', v);
      else if (k === 'text') n.textContent = v;
      else if (k === 'html') n.innerHTML = v;
      else if (k === 'style' && typeof v === 'object') Object.keys(v).forEach(function (s) { n.style.setProperty(s, v[s]); });
      else if (k === 'on') Object.keys(v).forEach(function (t) { n.addEventListener(t, v[t]); });
      else if (k === 'dataset') Object.keys(v).forEach(function (d) { n.dataset[d] = v[d]; });
      else n.setAttribute(k, v === true ? '' : v);
    });
    [].concat(children == null ? [] : children).forEach(function (c) {
      if (c == null || c === false) return;
      n.appendChild(typeof c === 'string' || typeof c === 'number' ? doc.createTextNode(String(c)) : c);
    });
    return n;
  };
  // dk.html('<div class="x">…</div>') -> the element (or a fragment for several). Only for your own strings.
  dk.html = function (str) {
    var t = doc.createElement('template');
    t.innerHTML = String(str).trim();
    return t.content.childElementCount === 1 && t.content.childNodes.length === 1 ? t.content.firstElementChild : t.content;
  };
  dk.wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  dk.chip = function (text, tone) { return dk.el('span', { class: 'dk-chip' + (tone ? ' dk-chip--' + tone : ''), text: text }); };

  /* ---------------------------------------------------------------- parts */
  // .dk-app: white app surface with its bar (name + "예시 데이터")
  dk.app = function (root, o) {
    o = o || {};
    var tools = dk.el('div', { class: 'dk-app__tools' });
    var bar = dk.el('div', { class: 'dk-app__bar' }, [
      dk.el('p', { class: 'dk-app__title', text: o.title || '' }), tools,
      o.tag === false ? null : dk.el('span', { class: 'tag-ex', text: o.tagText || '예시 데이터' })
    ]);
    var body = dk.el('div', { class: 'dk-app__body' });
    var app = dk.el('div', { class: 'dk-app' + (o.class ? ' ' + o.class : '') }, [bar, body]);
    if (root) root.appendChild(app);
    return { app: app, bar: bar, tools: tools, body: body };
  };
  // .dk-win: an office computer window (screen name in the bar, no traffic-light dots)
  dk.win = function (root, o) {
    o = o || {};
    var tools = dk.el('div', { class: 'dk-win__tools' });
    var bar = dk.el('div', { class: 'dk-win__bar' }, [
      dk.el('p', { class: 'dk-win__title', text: o.title || '' }), tools,
      o.tag === false ? null : dk.el('span', { class: 'tag-ex', text: o.tagText || '예시 데이터' })
    ]);
    var body = dk.el('div', { class: 'dk-win__body' });
    var win = dk.el('div', { class: 'dk-win' + (o.class ? ' ' + o.class : '') }, [bar, body]);
    if (root) root.appendChild(win);
    return { win: win, bar: bar, tools: tools, body: body };
  };
  // .dk-phone: frame + screen. frame:false -> root itself becomes the screen (B4 mounts into its own phone).
  dk.phone = function (root, o) {
    o = o || {};
    if (o.frame === false) {
      root.classList.add('dk-phone__screen--bare');
      return { phone: null, screen: root };
    }
    var screen = dk.el('div', { class: 'dk-phone__screen' }, [
      dk.el('span', { class: 'dk-phone__island', 'aria-hidden': 'true' }),
      o.tag === false ? null : dk.el('span', { class: 'tag-ex dk-phone__tag', text: '예시' }),
      dk.el('span', { class: 'dk-phone__tools' })
    ]);
    var phone = dk.el('div', { class: 'dk-phone' + (o.fit === false ? '' : ' dk-phone--fit') + (o.class ? ' ' + o.class : '') }, [screen]);
    if (o.width) phone.style.setProperty('--dk-screen-w', typeof o.width === 'number' ? o.width + 'px' : o.width);
    if (root) root.appendChild(phone);
    return { phone: phone, screen: screen };
  };
  // dk.table(['시각', {label:'금액', num:true}], rows) -> { wrap, table, tbody, add(cells, {top, fresh}) }
  dk.table = function (cols, rows, o) {
    o = o || {};
    var spec = cols.map(function (c) { return typeof c === 'string' ? { label: c } : c; });
    var cell = function (tag, v, i) {
      var c = dk.el(tag, { class: spec[i] && spec[i].num ? 'num' : null });
      if (v != null && typeof v === 'object' && v.nodeType) c.appendChild(v); else c.textContent = v == null ? '' : String(v);
      return c;
    };
    var thead = dk.el('thead', null, [dk.el('tr', null, spec.map(function (c, i) { var th = cell('th', c.label, i); th.setAttribute('scope', 'col'); return th; }))]);
    var tbody = dk.el('tbody');
    var table = dk.el('table', { class: 'dk-table' + (o.class ? ' ' + o.class : '') }, [o.caption ? dk.el('caption', { class: 'visually-hidden', text: o.caption }) : null, thead, tbody]);
    var wrap = dk.el('div', { class: 'dk-table-wrap' }, [table]);
    function add(cells, a) {
      a = a || {};
      var tr = dk.el('tr', null, cells.map(function (v, i) { return cell('td', v, i); }));
      if (a.top && tbody.firstChild) tbody.insertBefore(tr, tbody.firstChild); else tbody.appendChild(tr);
      if (a.fresh && !S.reduced) {
        tr.classList.add('dk-row--new');
        setTimeout(function () { tr.classList.remove('dk-row--new'); }, 1300);
      }
      return tr;
    }
    (rows || []).forEach(function (r) { add(r); });
    return { wrap: wrap, table: table, tbody: tbody, add: add };
  };

  function svgEl(tag, attrs, kids) { return dk.el(tag, attrs, kids); }
  function tween(self, target, vars) {
    if (!G) return null;
    return self && self.to && self !== dk ? self.to(target, vars) : G.to(target, vars);
  }
  // dk.bars(el, [150, 178, ...] | [{value, tone:'warn'}], { max, gap, grow, label }) -> { svg, rects, update(data) }
  dk.bars = function (el, data, o) {
    o = o || {};
    var self = this;
    var gap = o.gap != null ? o.gap : 0.28;
    var svg = svgEl('svg', { class: 'dk-bars', width: '100%', height: '100%', 'aria-hidden': 'true', focusable: 'false', preserveAspectRatio: 'none' });
    var rects = [];
    function geo(vals, max, i) {
      var n = vals.length, slot = 100 / n, w = slot * (1 - gap), h = Math.max(0, Math.min(1, vals[i] / max)) * 100;
      return { x: i * slot + (slot - w) / 2, y: 100 - h, w: w, h: h };
    }
    function vals(d) { return d.map(function (x) { return typeof x === 'number' ? x : Number(x.value) || 0; }); }
    function draw(d) {
      var v = vals(d), max = o.max || Math.max.apply(null, v.concat([1]));
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      rects = v.map(function (_, i) {
        var g = geo(v, max, i);
        var tone = typeof d[i] === 'object' && d[i].tone ? 'is-' + d[i].tone : '';
        var r = svgEl('rect', { x: g.x + '%', y: g.y + '%', width: g.w + '%', height: g.h + '%', rx: 2, class: tone || null });
        svg.appendChild(r);
        return r;
      });
    }
    draw(data);
    if (el) el.appendChild(svg);
    if (o.label) { svg.setAttribute('role', 'img'); svg.removeAttribute('aria-hidden'); svg.setAttribute('aria-label', o.label); }
    if (o.grow && G && !S.reduced) {
      G.set(rects, { scaleY: 0, transformOrigin: '50% 100%' });
      tween(self, rects, { scaleY: 1, duration: 0.6, ease: 'out', stagger: Math.min(0.03, 0.6 / rects.length) });
    }
    return {
      svg: svg,
      get rects() { return rects; },
      update: function (d, u) {
        u = u || {};
        var v = vals(d), max = o.max || Math.max.apply(null, v.concat([1]));
        if (v.length !== rects.length || !G || S.reduced || u.animate === false) { draw(d); return; }
        rects.forEach(function (r, i) {
          var g = geo(v, max, i);
          var tone = typeof d[i] === 'object' && d[i].tone ? 'is-' + d[i].tone : '';
          r.setAttribute('class', tone);
          tween(self, r, { attr: { y: g.y + '%', height: g.h + '%' }, duration: 0.4, ease: 'out' });
        });
      }
    };
  };
  // dk.hbars(el, [{label:'매입', value: 24100000, tone}], { max, format }) -> { rows, update(data) }
  dk.hbars = function (el, data, o) {
    o = o || {};
    var self = this;
    var fmt = o.format || dk.won;
    var box = dk.el('div', { class: 'dk-hbars' });
    var rows = [];
    function max(d) { return o.max || Math.max.apply(null, d.map(function (x) { return x.value; }).concat([1])); }
    var m = max(data);
    data.forEach(function (x) {
      var fill = svgEl('rect', { class: 'dk-hbar__fill' + (x.tone ? ' is-' + x.tone : ''), x: 0, y: 0, height: '100%', width: (x.value / m * 100) + '%', rx: 0 });
      var svg = svgEl('svg', { width: '100%', height: '100%', 'aria-hidden': 'true', focusable: 'false', preserveAspectRatio: 'none' }, [fill]);
      var val = dk.el('span', { class: 'dk-hbar__value', text: fmt(x.value) });
      var row = dk.el('div', { class: 'dk-hbar' }, [dk.el('span', { class: 'dk-hbar__label', text: x.label }), dk.el('span', { class: 'dk-hbar__track' }, [svg]), val]);
      box.appendChild(row);
      rows.push({ row: row, fill: fill, value: val });
    });
    if (el) el.appendChild(box);
    return {
      el: box,
      rows: rows,
      update: function (d) {
        var mm = max(d);
        d.forEach(function (x, i) {
          if (!rows[i]) return;
          rows[i].value.textContent = fmt(x.value);
          var w = (x.value / mm * 100) + '%';
          if (G && !S.reduced) tween(self, rows[i].fill, { attr: { width: w }, duration: 0.4, ease: 'out' }); else rows[i].fill.setAttribute('width', w);
        });
      }
    };
  };
  // dk.spark(el, [..numbers..], { area: true, min, max }) -> { svg, update(data) }
  dk.spark = function (el, data, o) {
    o = o || {};
    var svg = svgEl('svg', { class: 'dk-spark', viewBox: '0 0 100 100', preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false' });
    var area = o.area ? svgEl('path', {}) : null;
    var line = svgEl('polyline', {});
    if (area) svg.appendChild(area);
    svg.appendChild(line);
    function draw(d) {
      var lo = o.min != null ? o.min : Math.min.apply(null, d), hi = o.max != null ? o.max : Math.max.apply(null, d);
      var span = hi - lo || 1;
      var pts = d.map(function (v, i) { return [(d.length < 2 ? 0 : i / (d.length - 1) * 100), 96 - (v - lo) / span * 92]; });
      line.setAttribute('points', pts.map(function (p) { return p[0].toFixed(2) + ',' + p[1].toFixed(2); }).join(' '));
      if (area) area.setAttribute('d', 'M0,100 L' + pts.map(function (p) { return p[0].toFixed(2) + ',' + p[1].toFixed(2); }).join(' L') + ' L100,100 Z');
    }
    draw(data);
    if (el) el.appendChild(svg);
    return { svg: svg, update: draw };
  };

  /* ---------------------------------------------------------------- toast and hint (also scoped below) */
  function toastIn(root) {
    var t = root.querySelector(':scope > .dk-toast');
    if (!t) {
      t = dk.el('div', { class: 'dk-toast', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' });
      root.appendChild(t);
    }
    return t;
  }
  // dk.toast(root, text) or, from a scoped kit, dk.toast(text)
  dk.toast = function (a, b, c) {
    var root = typeof a === 'string' ? this && this.root : a;
    var text = typeof a === 'string' ? a : b;
    var o = (typeof a === 'string' ? b : c) || {};
    if (o.host) root = o.host;
    if (!root) return;
    var t = toastIn(root);
    t.classList.toggle('dk-toast--top', !!o.top);
    t.style.bottom = '';
    var bar = !o.top && root.querySelector('.dk-tabbar');
    if (bar && bar.getClientRects().length) {
      var rr = root.getBoundingClientRect(), br = bar.getBoundingClientRect();
      if (br.top > rr.top) t.style.bottom = Math.round(rr.bottom - br.top + 12) + 'px';
    }
    clearTimeout(t._t);
    clearTimeout(t._c);
    t.textContent = text || '';
    requestAnimationFrame(function () { t.classList.add('is-on'); });
    t._t = setTimeout(function () {
      t.classList.remove('is-on');
      t._c = setTimeout(function () { t.textContent = ''; }, 300);
    }, 2400);
  };
  // dk.hint(el): the "press here next" dot; one per demo, gone once the element is pressed. dk.hint(null) clears it.
  dk.hint = function (target, o) {
    var root = this && this.root ? this.root : (target && target.closest && target.closest('.demo-root')) || doc.body;
    $$within(root, '.dk-hint').forEach(function (h) { if (h.parentNode) h.parentNode.classList.remove('dk-hinted'); h.remove(); });
    if (!target) return null;
    var host = /^(INPUT|SELECT|TEXTAREA|IMG)$/.test(target.tagName) ? target.parentNode : target;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    // small targets ("닫기", "발주 승인"): the dot sits on the outer corner, clear of the text
    var dot = dk.el('span', { class: 'dk-hint' + (host.offsetWidth < 160 || host.offsetHeight < 40 ? ' dk-hint--corner' : ''), 'aria-hidden': 'true' });
    host.classList.add('dk-hinted');
    host.appendChild(dot);
    var off = function () { dot.remove(); host.classList.remove('dk-hinted'); target.removeEventListener('click', off); };
    target.addEventListener('click', off);
    if (o && o.reveal) dk.reveal(host);
    follow(host);
    return dot;
  };
  // I-2: on a full-screen demo page (never in a mini on a page), bring the hinted control into view unless the
  // visitor scrolled by hand in the last 600ms. scroll-margin (demo-kit.css) keeps it clear of the top bar.
  var handAt = 0, current = null, tries = 0, settle = 0;
  var coarse = window.matchMedia ? window.matchMedia('(pointer: coarse)') : { matches: false };
  // a hand scroll away from a hint the visitor has already seen ends the care for it: they moved on purpose
  ['wheel', 'touchmove', 'keydown'].forEach(function (t) {
    window.addEventListener(t, function () { handAt = Date.now(); if (current && current._dkSeen) tries = 3; }, { passive: true, capture: true });
  });
  function outOfView(el) {
    var r = el.getBoundingClientRect(), vh = window.innerHeight || doc.documentElement.clientHeight;
    var bar = doc.querySelector('.dk-top');
    var top = bar && getComputedStyle(bar).position !== 'static' ? Math.max(0, bar.getBoundingClientRect().bottom) + 8 : 8;
    return r.top < top || r.bottom > vh - 16;
  }
  function slotInView(el) {
    var s = el.closest('.demo-slot'), r = s ? s.getBoundingClientRect() : null, vh = window.innerHeight || doc.documentElement.clientHeight;
    return !!r && r.bottom > 0 && r.top < vh;
  }
  function bring(el, now) {
    // 'instant', not 'auto': the page's CSS scroll-behavior would turn 'auto' into a glide
    try { el.scrollIntoView({ block: 'center', behavior: now || S.reduced ? 'instant' : 'smooth' }); } catch (err) { el.scrollIntoView(); }
    el._dkSeen = true;
  }
  function alive(el) { return current === el && el.isConnected && el.classList.contains('dk-hinted'); }
  // the hint appeared while a finger was scrolling: once the hand rests (and the demo is still on screen), show it
  function afterRest(el, t0) {
    if (!alive(el) || el._dkSeen || Date.now() - t0 > 15000) return;
    if (Date.now() - handAt < 800) { setTimeout(function () { afterRest(el, t0); }, 150); return; }
    if (!outOfView(el)) { el._dkSeen = true; return; }
    if (slotInView(el)) bring(el, true);
  }
  function decide(el) {
    if (!alive(el)) return;
    if (Date.now() - handAt < 600) { afterRest(el, Date.now()); return; }
    if (outOfView(el)) bring(el, true); else el._dkSeen = true;
  }
  function follow(el) {
    if (!doc.body.classList.contains('dk-page') || !el.closest('.demo-slot[data-mode="full"]')) return;
    current = el;
    tries = 0;
    el._dkSeen = false;
    // already drawn and off screen: go there at once (like a focus jump), then correct below once it stops moving
    var r0 = el.getBoundingClientRect();
    if ((r0.width || r0.height) && Date.now() - handAt >= 600 && outOfView(el)) bring(el, true);
    // wait until the control stops moving (a drawer or a sheet may still be carrying it), then decide
    var t0 = Date.now(), last = null;
    (function poll() {
      if (!alive(el)) return;
      var rr = el.getBoundingClientRect();
      if (!rr.width && !rr.height) { if (Date.now() - t0 < 4000) setTimeout(poll, 120); return; }   // not shown yet (a later step reveals it)
      var top = Math.round(rr.top);
      if ((last !== null && Math.abs(top - last) <= 1) || Date.now() - t0 >= 2000) { decide(el); return; }
      last = top;
      setTimeout(poll, 60);
    })();
  }
  // touch screens: when a scroll that no hand made (a script, scroll restoration, a layout change) leaves the hinted
  // control off screen, it comes back once the page settles. At most three times per hint.
  window.addEventListener('scroll', function () {
    if (!current || !coarse.matches) return;
    clearTimeout(settle);
    settle = setTimeout(function () {
      if (!current || !current.isConnected || !current.classList.contains('dk-hinted')) { current = null; return; }
      if (Date.now() - handAt < 600 || tries >= 3) return;
      if (outOfView(current) && slotInView(current)) { tries++; bring(current, true); }
    }, 150);
  }, { passive: true });
  function $$within(root, sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }
  // dk.reveal(el): bring el into view inside the nearest inner scroll box only; the page itself never scrolls
  dk.reveal = function (el) {
    var sc = el && el.parentElement;
    while (sc && sc !== doc.body) {
      var oy = getComputedStyle(sc).overflowY;
      if ((oy === 'auto' || oy === 'scroll') && sc.scrollHeight > sc.clientHeight) {
        var r = el.getBoundingClientRect(), b = sc.getBoundingClientRect();
        if (r.top < b.top) sc.scrollTop -= b.top - r.top + 8;
        else if (r.bottom > b.bottom) sc.scrollTop += r.bottom - b.bottom + 8;
        return;
      }
      sc = sc.parentElement;
    }
  };
  // dk.focus(el): focus without scrolling the page, then reveal it inside its scroll box
  dk.focus = function (el) {
    if (!el) return;
    try { el.focus({ preventScroll: true }); } catch (err) { el.focus(); }
    dk.reveal(el);
  };

  // dk.count(el, to, { from, dur, steps, format }): rolls a number, writing the text only `steps` times
  function counter(self, el, to, o) {
    o = o || {};
    var fmt = o.format || dk.num;
    var from = o.from != null ? o.from : Number(String(el.textContent).replace(/[^\d.-]/g, '')) || 0;
    if (!G || S.reduced || (self && self.reduced) || o.dur === 0) { el.textContent = fmt(to); return null; }
    var steps = o.steps || 8;
    var obj = { v: from };
    var last = -1;
    return tween(self, obj, {
      v: to,
      duration: o.dur != null ? o.dur : 0.4,
      ease: o.ease || 'out',
      onUpdate: function () {
        var s = Math.round(this.progress() * steps);
        if (s === last) return;
        last = s;
        el.textContent = fmt(s >= steps ? to : obj.v);
      },
      onComplete: function () { el.textContent = fmt(to); }
    });
  }
  dk.count = function (el, to, o) { return counter(this, el, to, o); };

  /* ---------------------------------------------------------------- the per-demo scope */
  dk.scope = function (root, opts, onState) {
    opts = opts || {};
    var k = Object.create(dk);
    var reasons = new Set();
    var dead = false;
    var offs = [];
    var owners = [];
    var master = null;
    if (G) {
      master = G.timeline({ smoothChildTiming: true, autoRemoveChildren: true });
      master.to({}, { duration: 1e5 });
    }
    function place(a) { if (master && a && !dead) master.add(a, master.time()); return a; }

    k.root = root;
    k.mode = opts.mode || 'mini';
    k.scenario = opts.scenario;
    k.opts = opts;
    Object.defineProperty(k, 'reduced', { get: function () { return !!opts.reduced; } });
    Object.defineProperty(k, 'paused', { get: function () { return reasons.size > 0; } });
    Object.defineProperty(k, 'alive', { get: function () { return !dead; } });

    k.pause = function (r) {
      var was = reasons.size;
      reasons.add(r || 'manual');
      if (!was && !dead) { if (master) master.pause(); if (onState) onState(true); }
    };
    k.resume = function (r) {
      if (!reasons.delete(r || 'manual')) return;
      if (!reasons.size && !dead) { if (master) master.resume(); if (onState) onState(false); }
    };
    // pause-aware animation: these freeze with the demo
    k.tl = function (vars) { return G ? place(G.timeline(vars)) : null; };
    k.to = function (t, v) { return G ? place(G.to(t, v)) : null; };
    k.from = function (t, v) { return G ? place(G.from(t, v)) : null; };
    k.fromTo = function (t, a, b) { return G ? place(G.fromTo(t, a, b)) : null; };
    k.set = function (t, v) { return G ? G.set(t, v) : null; };
    // a timer that stops while paused and never fires after the demo is destroyed (no errors, the sequence just ends)
    k.wait = function (ms) {
      return new Promise(function (res) {
        if (dead) return;
        if (master) master.call(function () { if (!dead) res(); }, null, master.time() + Math.max(0, ms || 0) / 1000);
        else setTimeout(function () { if (!dead) res(); }, ms);
      });
    };
    k.run = function (fn) {
      return Promise.resolve().then(fn).catch(function (err) { console.error('[손덜] 데모 진행 오류', err); });
    };
    k.on = function (target, type, fn, o) {
      target.addEventListener(type, fn, o);
      offs.push(function () { target.removeEventListener(type, fn, o); });
      return fn;
    };
    k.count = function (el, to, o) { return counter(k, el, to, o); };
    k.toast = function (a, b, c) { return typeof a === 'string' ? dk.toast.call(k, a, b) : dk.toast.call(k, b, c); };
    k.hint = function (el) { return dk.hint.call(k, el); };
    k.phone = function (r, o) { o = o || {}; if (o.frame == null) o.frame = opts.frame !== false; return dk.phone(r, o); };
    k.emit = function (type, detail) { if (opts.onEvent) { try { opts.onEvent({ type: type, detail: detail, slug: opts.slug }); } catch (e) { /* page handler */ } } };
    k.restart = function () { if (opts.restart) opts.restart(); };

    // auto(sequence, { controls, onStop(reason) }): the first lap runs by itself.
    //   reason: 'done' (lap finished), 'takeover' (visitor pressed something), 'reduced' (no auto run), 'error'
    k.auto = function (seq, o) {
      o = o || {};
      var ctl = { stopped: false, reason: null };
      var owner = null, btn = null, local = [];
      function stop(reason) {
        if (ctl.stopped) return;
        ctl.stopped = true;
        ctl.reason = reason;
        if (owner) { S.loop.release(owner); owners.splice(owners.indexOf(owner), 1); owner = null; }
        local.forEach(function (f) { f(); });
        if (btn) {
          var had = doc.activeElement === btn;
          btn.classList.add('is-spent');
          btn.setAttribute('aria-hidden', 'true');
          btn.tabIndex = -1;
          if (btn.classList.contains('dk-pause--float') && btn.parentNode) btn.parentNode.removeChild(btn);   // floats take no room
          if (had) dk.focus(root.querySelector('[data-dk-primary], .dk-btn--primary') || root);
        }
        k.resume('loop');
        k.resume('user');
        if (o.onStop) { try { o.onStop(reason); } catch (err) { console.error('[손덜] 데모 onStop', err); } }
      }
      ctl.stop = function () { stop('manual'); };
      if (k.reduced || !G || dead) { Promise.resolve().then(function () { stop('reduced'); }); return ctl; }

      if (o.pause !== false && opts.pause !== false) {
        btn = dk.el('button', { class: 'dk-btn dk-btn--icon dk-pause', type: 'button' });
        var host = o.controls || root.querySelector('.dk-app__tools, .dk-win__tools, .dk-phone__tools');
        if (host) host.appendChild(btn); else { btn.classList.add('dk-pause--float'); root.appendChild(btn); }
        S.pauseButton(btn, function (p) { if (p) k.pause('user'); else k.resume('user'); });
      }

      var take = function (e) {
        if (ctl.stopped || (btn && btn.contains(e.target))) return;
        if (e.type === 'keydown' && !/^(Enter| |Spacebar|ArrowLeft|ArrowRight|ArrowUp|ArrowDown|Escape)$/.test(e.key)) return;
        if (e.type === 'pointerdown' && e.pointerType === 'touch') return;   // a finger may only be scrolling the page
        stop('takeover');
      };
      ['pointerdown', 'click', 'keydown', 'input'].forEach(function (t) {
        root.addEventListener(t, take, true);
        local.push(function () { root.removeEventListener(t, take, true); });
      });
      k.pause('loop');
      owner = { el: root, play: function () { k.resume('loop'); }, pause: function () { k.pause('loop'); } };
      owners.push(owner);
      S.loop.claim(owner);
      var step = {
        wait: function (ms) { return k.wait(ms).then(function () { return ctl.stopped ? new Promise(function () {}) : undefined; }); },
        get stopped() { return ctl.stopped; }
      };
      Promise.resolve().then(function () { return seq(step); }).then(function () { stop('done'); }, function (err) {
        console.error('[손덜] 데모 자동 진행 오류', err);
        stop('error');
      });
      return ctl;
    };

    k.destroy = function () {
      if (dead) return;
      dead = true;
      if (master) master.kill();
      offs.forEach(function (f) { f(); });
      owners.slice().forEach(function (ow) { S.loop.release(ow); });
      owners.length = 0;
    };
    toastIn(root);   // the live region exists before the first message
    return k;
  };

  /* ---------------------------------------------------------------- full-screen demo page (5.1) */
  dk.page = function () {
    var notice = doc.querySelector('.dk-notice');
    if (notice && !notice.querySelector('.dk-notice__more')) {
      var txt = notice.textContent, cut = txt.indexOf('. ');
      if (cut > 0) {
        notice.textContent = txt.slice(0, cut + 1);
        notice.appendChild(dk.el('span', { class: 'dk-notice__more', text: txt.slice(cut + 1) }));
      }
    }
    var back = doc.querySelector('[data-dk-back]');
    if (back && !back._dk) {
      back._dk = true;
      back.addEventListener('click', function (e) {
        try {
          var ref = doc.referrer ? new URL(doc.referrer) : null;
          if (ref && ref.origin === location.origin && ref.href !== location.href && history.length > 1) { e.preventDefault(); history.back(); }
        } catch (err) { /* follow the link */ }
      });
    }
    var more = doc.querySelector('[data-dk-more]');
    var slot = doc.querySelector('.demo-slot[data-demo]');
    // --dk-chrome: everything above the demo plus the stage's bottom padding, so --dk-full-h fits the first screen
    var stage = slot && slot.closest('.dk-stage');
    if (stage && !doc.body._dkChrome) {
      doc.body._dkChrome = true;
      var measure = function () {
        var pb = parseFloat(getComputedStyle(stage).paddingBottom) || 0;
        var top = slot.getBoundingClientRect().top + (window.scrollY || 0);
        doc.body.style.setProperty('--dk-chrome', Math.round(top + pb + 8) + 'px');
      };
      measure();
      var tm;
      window.addEventListener('resize', function () { clearTimeout(tm); tm = setTimeout(measure, 150); });
      if (S.fonts && S.fonts.then) S.fonts.then(measure);
    }
    if (more && slot && !more.querySelector('a')) {
      var slug = slot.getAttribute('data-demo');
      var at = dk.catalog.map(function (c) { return c.slug; }).indexOf(slug);
      var list = more.querySelector('ul') || more.appendChild(dk.el('ul'));
      for (var i = 1; i <= 3; i++) {
        var c = dk.catalog[(Math.max(0, at) + i) % dk.catalog.length];
        list.appendChild(dk.el('li', null, [dk.el('a', { href: '../' + c.slug + '/index.html' }, [dk.el('span', { text: c.title }), dk.el('span', { text: '열어 보기' })])]));
      }
    }
  };
  S.ready(function () { if (doc.body.classList.contains('dk-page')) dk.page(); });
})();
