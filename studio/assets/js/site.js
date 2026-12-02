/* 손덜 site shell (PLAN-v2.md 8.2). Builds window.Sondeol and does the shared, automatic work:
   config text, header states, phone dock, data-intent links, FAQ, privacy dialog, testimonials,
   segments, stacked tables, demo slots, calculators and the GSAP eases.
   Every page reads and works without this file; it only enhances. Hidden start states are created by
   page scripts after html.js is set, never in plain CSS. The contract is studio/SHELL-CONTRACT.md. */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var C = window.STUDIO_CONFIG || {};
  var G = window.gsap || null;
  var DEFAULT_NAME = '손덜';
  var SCRIPT = doc.currentScript;
  var ROOT_URL = (function () {
    try { return new URL('../../', SCRIPT && SCRIPT.src ? SCRIPT.src : location.href).href; } catch (e) { return ''; }
  })();

  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var mqDesk = window.matchMedia('(min-width: 960px)');
  var onMq = function (mq, fn) { if (mq.addEventListener) mq.addEventListener('change', fn); else mq.addListener(fn); };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var raf = window.requestAnimationFrame ? window.requestAnimationFrame.bind(window) : function (f) { return setTimeout(f, 16); };

  function run(name, fn) {
    try { fn(); } catch (err) { console.error('[손덜] ' + name + ' 초기화 실패', err); }
  }

  var S = window.Sondeol = window.Sondeol || {};
  S.version = '2.0.0';
  S.$ = $;
  S.$$ = $$;
  S.esc = esc;
  S.wait = wait;
  S.hasGsap = !!G;
  Object.defineProperty(S, 'reduced', { get: function () { return mqReduce.matches; }, enumerable: true });
  S.root = ROOT_URL;
  // absolute URL of a path under studio/ ("request/index.html"), resolved from this script's own location
  S.url = function (path) { try { return new URL(path || '', ROOT_URL || location.href).href; } catch (e) { return path; } };
  S.fonts = Promise.race([doc.fonts && doc.fonts.ready ? doc.fonts.ready.then(function () {}) : Promise.resolve(), wait(1500)]);

  /* ------------------------------------------------------------------ config */
  function cfg(path) {
    if (!path) return C;
    return String(path).split('.').reduce(function (o, k) { return o != null ? o[k] : undefined; }, C);
  }
  S.cfg = cfg;

  function isPlaceholder(v) {
    v = String(v == null ? '' : v).trim();
    return !v || /^\[.*\]$/.test(v) || /example\.(com|org|net)/i.test(v) || /^0\d{1,2}-0{3,4}-0{4}$/.test(v);
  }
  function kakaoUrl() {
    return typeof C.kakaoUrl === 'string' && /^https?:\/\//i.test(C.kakaoUrl.trim()) ? C.kakaoUrl.trim() : '';
  }
  S.kakaoUrl = kakaoUrl;
  S.isPlaceholder = isPlaceholder;

  function applyConfig(scope) {
    scope = scope || doc;
    $$('[data-cfg]', scope).forEach(function (el) {
      var v = cfg(el.getAttribute('data-cfg'));
      if ((typeof v === 'string' && v.trim()) || typeof v === 'number') el.textContent = String(v).trim();
    });
    $$('[data-cfg-num]', scope).forEach(function (el) {
      var v = Number(cfg(el.getAttribute('data-cfg-num')));
      if (isFinite(v) && v > 0) el.textContent = String(v);
    });
    var tel = String(C.phone || '').replace(/[^\d+]/g, '');
    if (tel) $$('[data-cfg-tel]', scope).forEach(function (a) { a.setAttribute('href', 'tel:' + tel); });
    var mail = String(C.email || '').trim();
    if (mail) $$('[data-cfg-mail]', scope).forEach(function (a) { a.setAttribute('href', 'mailto:' + mail); });
    var kakao = kakaoUrl();
    $$('[data-cfg-kakao]', scope).forEach(function (el) {
      el.hidden = !kakao;
      if (kakao && el.tagName === 'A') el.setAttribute('href', kakao);
    });
    root.classList.toggle('has-kakao', !!kakao);
    var b = C.business || {};
    $$('[data-cfg-mailorder]', scope).forEach(function (el) { el.hidden = !String(b.mailOrderNo || '').trim(); });
    $$('[data-cfg-processor]', scope).forEach(function (el) { el.hidden = !String(C.FORM_PROCESSOR || '').trim(); });
    var owner = typeof b.owner === 'string' ? b.owner.trim() : '';
    $$('[data-cfg-onemaker]', scope).forEach(function (el) { el.hidden = !(C.oneMaker === true && owner && !isPlaceholder(owner)); });
    var name = String(C.name || '').trim();
    if (scope === doc && name && name !== DEFAULT_NAME) {
      doc.title = doc.title.split(DEFAULT_NAME).join(name);
      $$('[aria-label*="' + DEFAULT_NAME + '"]').forEach(function (el) {
        el.setAttribute('aria-label', el.getAttribute('aria-label').split(DEFAULT_NAME).join(name));
      });
    }
  }
  S.applyConfig = applyConfig;

  function infoPlaceholders() {
    var left = [];
    if (isPlaceholder(C.email)) left.push('email');
    if (isPlaceholder(C.phone)) left.push('phone');
    if (!kakaoUrl()) left.push('kakaoUrl');
    ['owner', 'regNo', 'address'].forEach(function (k) { if (!C.business || isPlaceholder(C.business[k])) left.push('business.' + k); });
    if (!String(C.FORM_ENDPOINT || '').trim()) left.push('FORM_ENDPOINT (비어 있으면 신청서를 메일, 문자로 보내는 방식)');
    if (left.length) console.info('[손덜] config.js 자리표시자: ' + left.join(', '));
  }

  /* ------------------------------------------------------------------ GSAP: plugins and eases */
  // the same curves as the CSS tokens, registered as "out", "inOut" and "drawer" (no CustomEase needed)
  function bezier(x1, y1, x2, y2) {
    var cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    var cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    var X = function (t) { return ((ax * t + bx) * t + cx) * t; };
    var Y = function (t) { return ((ay * t + by) * t + cy) * t; };
    var dX = function (t) { return (3 * ax * t + 2 * bx) * t + cx; };
    return function (x) {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      var t = x, i, d;
      for (i = 0; i < 8; i++) {
        var e = X(t) - x;
        if (Math.abs(e) < 1e-6) return Y(t);
        d = dX(t);
        if (Math.abs(d) < 1e-6) break;
        t -= e / d;
      }
      var lo = 0, hi = 1;
      t = x;
      for (i = 0; i < 40; i++) {
        var v = X(t);
        if (Math.abs(v - x) < 1e-6) break;
        if (v < x) lo = t; else hi = t;
        t = (lo + hi) / 2;
      }
      return Y(t);
    };
  }
  S.bezier = bezier;
  var PLUGINS = ['ScrollTrigger', 'SplitText', 'ScrambleTextPlugin', 'Flip', 'DrawSVGPlugin', 'MotionPathPlugin', 'Draggable',
    'InertiaPlugin', 'CustomEase', 'Observer', 'ScrollToPlugin', 'TextPlugin', 'MorphSVGPlugin'];
  function registerGsap() {
    if (!G) return;
    var list = PLUGINS.map(function (n) { return window[n]; }).filter(Boolean);
    if (list.length) G.registerPlugin.apply(G, list);
    if (!registerGsap.eased) {
      registerGsap.eased = true;
      G.registerEase('out', bezier(0.23, 1, 0.32, 1));
      G.registerEase('inOut', bezier(0.77, 0, 0.175, 1));
      G.registerEase('drawer', bezier(0.32, 0.72, 0, 1));
    }
  }
  run('gsap', registerGsap);
  // one shared gsap.matchMedia(); a no-op stand-in when GSAP failed to load, so pages never throw
  S.mm = G && G.matchMedia ? G.matchMedia() : { add: function () { return this; }, revert: function () {}, kill: function () {} };
  // Sondeol.media(conditions, fn): like S.mm.add, but fn ALWAYS runs. (gsap.matchMedia skips fn when no condition
  // in the object matches, e.g. a phone with reduced motion and a "min-width" key.) ctx.conditions holds each key.
  S.media = function (conditions, fn) {
    if (typeof conditions === 'string') conditions = { match: conditions };
    var c = { all: 'all' };
    Object.keys(conditions || {}).forEach(function (k) { c[k] = conditions[k]; });
    if (G && G.matchMedia) return S.mm.add(c, fn);
    var ctx = { conditions: {} };
    Object.keys(c).forEach(function (k) { ctx.conditions[k] = window.matchMedia(c[k]).matches; });
    try { fn(ctx); } catch (err) { console.error('[손덜] media', err); }
    return null;
  };

  /* ------------------------------------------------------------------ ready queue */
  var booted = false;
  var queue = [];
  S.ready = function (fn) {
    if (typeof fn !== 'function') return;
    if (booted) run('ready', fn); else queue.push(fn);
  };

  /* ------------------------------------------------------------------ in view */
  S.inView = function (el, o) {
    o = o || {};
    if (!el || !('IntersectionObserver' in window)) { if (el && o.enter) o.enter({ target: el, isIntersecting: true }); return function () {}; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          if (o.enter) o.enter(e);
          if (o.once) io.disconnect();
        } else if (o.leave) {
          o.leave(e);
        }
      });
    }, { rootMargin: o.margin || '0px', threshold: o.threshold || 0 });
    io.observe(el);
    return function () { io.disconnect(); };
  };

  /* ------------------------------------------------------------------ one loop at a time (2.7, 5.1) */
  // owner = { el, play(), pause() }. The visible owner nearest the middle of the screen holds the loop.
  S.loop = (function () {
    var owners = [];
    var holder = null;
    var queued = 0;
    var last = 0;
    function dist(o) {
      if (!o.el || !o.el.isConnected) return Infinity;
      var r = o.el.getBoundingClientRect();
      var vh = window.innerHeight || root.clientHeight;
      if (r.width === 0 || r.bottom <= 0 || r.top >= vh) return Infinity;
      return Math.abs(r.top + r.height / 2 - vh / 2);
    }
    function call(o, m) { if (o && typeof o[m] === 'function') { try { o[m](); } catch (err) { console.error('[손덜] loop', err); } } }
    function pick() {
      queued = 0;
      last = Date.now();
      var best = null, bd = Infinity;
      if (!doc.hidden) owners.forEach(function (o) { var d = dist(o); if (d < bd) { bd = d; best = o; } });
      if (best === holder) return;
      var prev = holder;
      holder = best;
      call(prev, 'pause');
      call(best, 'play');
    }
    function schedule() {
      if (queued) return;
      var gap = Date.now() - last;
      queued = gap > 120 ? raf(pick) : setTimeout(function () { raf(pick); }, 120 - gap);
    }
    window.addEventListener('scroll', function () { if (owners.length) schedule(); }, { passive: true });
    window.addEventListener('resize', function () { if (owners.length) schedule(); });
    doc.addEventListener('visibilitychange', schedule);
    return {
      claim: function (owner) {
        if (owner && owners.indexOf(owner) < 0) owners.push(owner);
        schedule();
        return owner;
      },
      release: function (owner) {
        var i = owners.indexOf(owner);
        if (i >= 0) owners.splice(i, 1);
        if (holder === owner) { holder = null; }
        schedule();
      },
      holder: function () { return holder; },
      isHolder: function (owner) { return holder === owner; },
      refresh: schedule
    };
  })();

  /* ------------------------------------------------------------------ intent (3.6) */
  S.intent = (function () {
    var KEY = 'sondeol:intent';
    var mem = null;
    function read() {
      try { var v = window.sessionStorage.getItem(KEY); if (v) return JSON.parse(v) || {}; } catch (e) { /* storage blocked */ }
      return mem ? JSON.parse(JSON.stringify(mem)) : {};
    }
    function write(obj) {
      mem = obj;
      try { window.sessionStorage.setItem(KEY, JSON.stringify(obj)); } catch (e) { /* memory only */ }
    }
    function union(a, b) {
      var out = Array.isArray(a) ? a.slice() : [];
      (b || []).forEach(function (x) { if (out.indexOf(x) < 0) out.push(x); });
      return out;
    }
    function fromParams(p) {
      var o = {};
      if (!p) return o;
      var s = p.get('s');
      if (s) o.services = s.split(',').map(function (x) { return x.trim(); }).filter(Boolean);
      var plan = p.get('p');
      if (plan) {
        if (/^(basic|plus|corp)$/.test(plan)) o.hpPlan = plan;
        else if (/^(small|large)$/.test(plan)) o.scale = plan;
      }
      var d = p.get('d');
      if (d) o.demo = d;
      var w = p.get('w');
      if (w) o.likedWorks = w.split(',').filter(Boolean);
      return o;
    }
    return {
      get: read,
      merge: function (obj) {
        var cur = read();
        Object.keys(obj || {}).forEach(function (k) {
          var v = obj[k];
          if (v == null) return;
          cur[k] = Array.isArray(v) ? union(cur[k], v) : v;
        });
        write(cur);
        return cur;
      },
      clear: function () {
        mem = null;
        try { window.sessionStorage.removeItem(KEY); } catch (e) { /* ignore */ }
      },
      // what the address carries: ?s=automation&p=small, or #s=automation where the query is stripped
      fromUrl: function (loc) {
        loc = loc || location;
        var q = {}, h = {};
        try { q = fromParams(new URLSearchParams(loc.search)); } catch (e) { /* old browser */ }
        try { if (/^#s=|[#&]s=/.test(loc.hash)) h = fromParams(new URLSearchParams(loc.hash.slice(1))); } catch (e) { /* ignore */ }
        return Object.keys(q).length ? q : h;
      },
      query: function (obj) {
        var parts = [];
        if (obj.services && obj.services.length) parts.push('s=' + encodeURIComponent(obj.services.join(',')));
        var p = obj.hpPlan || obj.scale;
        if (p) parts.push('p=' + encodeURIComponent(p));
        if (obj.demo) parts.push('d=' + encodeURIComponent(obj.demo));
        if (obj.likedWorks && obj.likedWorks.length) parts.push('w=' + encodeURIComponent(obj.likedWorks.join(',')));
        return parts.join('&');
      }
    };
  })();

  function linkIntent(a) {
    var raw = a.getAttribute('data-intent');
    if (!raw) return null;
    try { return JSON.parse(raw) || {}; } catch (e) { console.info('[손덜] data-intent JSON을 읽지 못했습니다: ' + raw); return null; }
  }
  // the link's own choices ride in the address too, so a copied link or a new tab still carries them
  function decorate(a) {
    var obj = linkIntent(a);
    if (!obj) return;
    var base = a.getAttribute('data-href') || a.getAttribute('href') || '';
    if (!a.hasAttribute('data-href')) a.setAttribute('data-href', base);
    var q = S.intent.query(obj);
    if (!q) return;
    var hashAt = base.indexOf('#');
    var path = hashAt >= 0 ? base.slice(0, hashAt) : base;
    var hash = hashAt >= 0 ? base.slice(hashAt) : '';
    path = path.replace(/\?[^#]*$/, '');
    a.setAttribute('href', path + '?' + q + (hash || '#' + q));
  }
  function fromOf(a) {
    var page = doc.body.getAttribute('data-page') || '';
    var where = a.closest('[data-header]') ? 'header' : a.closest('[data-dock]') ? 'dock' : '';
    if (!where) { var sec = a.closest('section[id], [data-from]'); if (sec) where = sec.getAttribute('data-from') || sec.id; }
    return page + (where ? '#' + where : '');
  }
  function initIntentLinks() {
    $$('a[data-intent]').forEach(decorate);
    var onActivate = function (e) {
      var a = e.target.closest && e.target.closest('a[data-intent]');
      if (!a) return;
      var obj = linkIntent(a);
      if (!obj) return;
      if (!obj.from) obj.from = fromOf(a);
      S.intent.merge(obj);
      decorate(a);
    };
    doc.addEventListener('click', onActivate, true);
    doc.addEventListener('auxclick', onActivate, true);
  }
  S.intent.decorate = decorate;

  /* ------------------------------------------------------------------ toast */
  var toastEl = null, toastTimer = 0, toastClear = 0;
  S.toast = function (text, ms) {
    if (!toastEl) {
      toastEl = doc.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      toastEl.setAttribute('aria-atomic', 'true');
      doc.body.appendChild(toastEl);
    }
    clearTimeout(toastTimer);
    clearTimeout(toastClear);
    toastEl.textContent = String(text || '');
    raf(function () { toastEl.classList.add('is-on'); });
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-on');
      toastClear = setTimeout(function () { toastEl.textContent = ''; }, 300);
    }, ms || 3000);
  };

  /* ------------------------------------------------------------------ segments (2.8) */
  // A white thumb carries the shadow, and an ink copy of the labels is clipped to it, so a label never
  // shows dark text on the dark track (or light text on the white thumb) while the thumb travels.
  S.seg = function (el, onChange) {
    if (!el) return null;
    if (el._seg) { if (onChange) el._seg.listeners.push(onChange); return el._seg.api; }
    var inputs = $$('input[type="radio"]', el);
    var state = { listeners: onChange ? [onChange] : [], api: null };
    el._seg = state;
    var thumb = null, glider = null;
    var canClip = window.CSS && CSS.supports && CSS.supports('clip-path', 'inset(0 0 0 0 round 4px)');
    if (canClip && inputs.length) {
      thumb = doc.createElement('span');
      thumb.className = 'seg__thumb';
      thumb.setAttribute('aria-hidden', 'true');
      glider = doc.createElement('span');
      glider.className = 'seg__glider';
      glider.setAttribute('aria-hidden', 'true');
      $$('.seg__item', el).forEach(function (item) {
        var s = doc.createElement('span');
        s.className = item.className;
        if (item.hidden) s.hidden = true;     // e.g. the 카카오톡 option when no channel URL is set
        var label = item.cloneNode(true);
        $$('input', label).forEach(function (i) { i.remove(); });
        while (label.firstChild) s.appendChild(label.firstChild);
        glider.appendChild(s);
      });
      el.appendChild(thumb);     // after the items, so :nth-child on .seg__item still counts only items
      el.appendChild(glider);
      el.classList.add('is-ready', 'no-anim');
    }
    function checked() { return inputs.filter(function (i) { return i.checked; })[0] || null; }
    function place() {
      if (!thumb) return;
      var c = checked();
      if (!c) { thumb.style.width = '0px'; glider.style.clipPath = 'inset(50%)'; return; }
      var item = c.closest('.seg__item');
      var W = el.clientWidth, H = el.clientHeight;
      if (!W || !H) return;
      var l = item.offsetLeft, t = item.offsetTop, w = item.offsetWidth, h = item.offsetHeight;
      thumb.style.transform = 'translateX(' + l + 'px)';
      thumb.style.width = w + 'px';
      glider.style.clipPath = 'inset(' + t + 'px ' + (W - l - w) + 'px ' + (H - t - h) + 'px ' + l + 'px round 4px)';
    }
    function quiet() {
      el.classList.add('no-anim');
      place();
      raf(function () { raf(function () { el.classList.remove('no-anim'); }); });
    }
    function reveal(item) {
      var sc = el.closest('.seg-scroll');
      if (!sc || sc.scrollWidth <= sc.clientWidth + 1) return;
      var x = item.offsetLeft - (sc.clientWidth - item.offsetWidth) / 2;
      sc.scrollTo({ left: Math.max(0, x), behavior: S.reduced ? 'auto' : 'smooth' });
    }
    inputs.forEach(function (i) {
      i.addEventListener('change', function () {
        if (!i.checked) return;
        place();
        reveal(i.closest('.seg__item'));
        state.listeners.forEach(function (fn) { try { fn(i.value, i); } catch (err) { console.error('[손덜] seg', err); } });
      });
    });
    var sc = el.closest('.seg-scroll');
    if (sc) {
      var edges = function () {
        var max = sc.scrollWidth - sc.clientWidth;
        sc.classList.toggle('fade-r', max > 1 && sc.scrollLeft < max - 1);
        sc.classList.toggle('fade-l', max > 1 && sc.scrollLeft > 1);
      };
      sc.addEventListener('scroll', edges, { passive: true });
      if ('ResizeObserver' in window) new ResizeObserver(edges).observe(sc);
      edges();
    }
    if ('ResizeObserver' in window) new ResizeObserver(quiet).observe(el);
    S.fonts.then(quiet);
    quiet();
    state.api = {
      el: el,
      value: function () { var c = checked(); return c ? c.value : null; },
      // set(value, true) moves the selection without calling the change listeners
      set: function (value, silent) {
        var target = inputs.filter(function (i) { return i.value === String(value); })[0];
        if (!target || target.checked) return;
        target.checked = true;
        place();
        if (!silent) target.dispatchEvent(new Event('change', { bubbles: true }));
      },
      refresh: quiet
    };
    return state.api;
  };

  /* ------------------------------------------------------------------ pause / play button (WCAG 2.2.2) */
  var ICON_PAUSE = '<svg data-icon="pause" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><rect x="5" y="4" width="3.2" height="12" rx="1" fill="currentColor"/><rect x="11.8" y="4" width="3.2" height="12" rx="1" fill="currentColor"/></svg>';
  var ICON_PLAY = '<svg data-icon="play" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M6.5 4.2v11.6a.8.8 0 0 0 1.2.7l9-5.8a.8.8 0 0 0 0-1.4l-9-5.8a.8.8 0 0 0-1.2.7z" fill="currentColor"/></svg>';
  S.icons = { pause: ICON_PAUSE, play: ICON_PLAY };
  S.pauseButton = function (btn, onToggle, o) {
    if (!btn) return null;
    o = o || {};
    var labels = { pause: o.pauseLabel || '자동 재생 멈춤', play: o.playLabel || '자동 재생 시작' };
    if (!btn.querySelector('[data-icon]')) btn.insertAdjacentHTML('beforeend', ICON_PAUSE + ICON_PLAY);
    if (btn.tagName === 'BUTTON' && !btn.getAttribute('type')) btn.setAttribute('type', 'button');
    var paused = false;
    function render() {
      btn.setAttribute('data-paused', String(paused));
      btn.setAttribute('aria-label', paused ? labels.play : labels.pause);
    }
    btn.addEventListener('click', function () {
      paused = !paused;
      render();
      if (onToggle) onToggle(paused);
    });
    render();
    return {
      get paused() { return paused; },
      set: function (p, silent) { paused = !!p; render(); if (!silent && onToggle) onToggle(paused); }
    };
  };

  /* ------------------------------------------------------------------ header (3.2) */
  // dark surfaces wide enough to sit under the header: it turns dark over them instead of a pale glass bar
  var DARK = '.stage:not(.stage--light), .cta-band, .site-footer, .on-stage, .calc__result, [data-header-dark]';
  function initHeader() {
    var header = $('[data-header]');
    if (!header) return;
    var lastY = window.scrollY || 0;
    var ticking = false;
    var DEMO = '.demo-slot, .stage', downIn = false, downAt = 0;
    doc.addEventListener('pointerdown', function (e) { downIn = !!(e.target.closest && e.target.closest(DEMO)); downAt = Date.now(); }, { passive: true, capture: true });
    function inDemo() {
      var a = doc.activeElement;
      if (a && a !== doc.body && a.closest && a.closest(DEMO)) return true;
      return downIn && Date.now() - downAt < 4000;
    }
    var darks = [];
    function collect() { darks = $$(DARK).filter(function (el) { return !el.closest('[data-header]'); }); }
    function overDark() {
      var hr = header.getBoundingClientRect();
      var mid = (Math.max(0, hr.top) + hr.bottom) / 2;
      var vw = root.clientWidth || window.innerWidth;
      for (var i = 0; i < darks.length; i++) {
        var r = darks[i].getBoundingClientRect();
        if (r.top <= mid && r.bottom >= mid && r.width >= vw * 0.6) return true;
      }
      return false;
    }
    function update() {
      ticking = false;
      var y = window.scrollY || root.scrollTop || 0;
      header.classList.toggle('is-scrolled', y >= 8);
      if (mqDesk.matches || y < 60) {
        header.classList.remove('is-collapsed');
      } else if (y > lastY + 6) {
        if (!header.contains(doc.activeElement) || doc.activeElement.closest('.tabs')) header.classList.add('is-collapsed');
      } else if (y < lastY - 6) {
        if (!inDemo()) header.classList.remove('is-collapsed');
      }
      if (Math.abs(y - lastY) > 6 || y < 60) lastY = y;
      header.classList.toggle('is-dark', overDark());
    }
    var queue = function () { if (!ticking) { ticking = true; raf(update); } };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    header.addEventListener('transitionend', function (e) { if (e.propertyName === 'transform') queue(); });
    onMq(mqDesk, update);
    header.addEventListener('focusin', function (e) { if (!e.target.closest('.tabs')) header.classList.remove('is-collapsed'); });
    collect();
    S.ready(function () { collect(); queue(); });   // page scripts may add dark sections
    update();
    S.headerRefresh = function () { collect(); queue(); };
  }

  // One filled primary per view (RUI-FIX-POLICY 4): while a section's filled button is visible below the header,
  // the header and dock CTAs turn into outline buttons ([data-cta="quiet"]). Every button in <main> is watched and
  // its class is read live, so a button that turns primary later (4.1 S2) counts at once.
  function initQuietCta() {
    var header = $('[data-header]');
    var dock = $('[data-dock]');
    if ((!header && !dock) || !('IntersectionObserver' in window)) return;
    var seen = new Set();
    var watched = [];
    var io = null;
    var SEL = 'main .btn, [data-cta-watch]';
    var filled = function (b) { return b.classList.contains('btn--primary') || b.classList.contains('btn--on-stage') || b.hasAttribute('data-cta-watch'); };
    function apply() {
      var quiet = false;
      seen.forEach(function (b) { if (b.isConnected && filled(b) && b.getClientRects().length) quiet = true; });
      if (header) { if (quiet) header.setAttribute('data-cta', 'quiet'); else header.removeAttribute('data-cta'); }
      if (dock) { if (quiet) dock.setAttribute('data-cta', 'quiet'); else dock.removeAttribute('data-cta'); }
    }
    function make() {
      if (io) io.disconnect();
      seen.clear();
      var top = header ? header.offsetHeight : 0;
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) seen.add(en.target); else seen.delete(en.target); });
        apply();
      }, { threshold: 0, rootMargin: '-' + top + 'px 0px 0px 0px' });
      watched.forEach(function (b) { io.observe(b); });
    }
    function scan() {
      $$(SEL).forEach(function (b) {
        if (watched.indexOf(b) >= 0 || b.closest('[data-header], [data-dock]')) return;
        watched.push(b);
        io.observe(b);
      });
      apply();
    }
    // one synchronous pass, so the first frame (or a jump to #pricing) never shows two filled buttons
    function now() {
      var top = header ? header.offsetHeight : 0, vh = window.innerHeight || root.clientHeight;
      watched.forEach(function (b) {
        var r = b.getBoundingClientRect();
        if (r.width && r.bottom > top && r.top < vh) seen.add(b); else seen.delete(b);
      });
      apply();
    }
    make();
    scan();
    now();
    window.addEventListener('hashchange', now);
    window.addEventListener('load', now);
    onMq(mqDesk, function () { make(); });
    var pending = 0, applying = 0;
    if ('MutationObserver' in window) {
      new MutationObserver(function (list) {
        var added = list.some(function (m) { return m.type === 'childList'; });
        if (!applying) applying = raf(function () { applying = 0; apply(); });
        if (added && !pending) pending = setTimeout(function () { pending = 0; scan(); }, 300);
      }).observe(doc.querySelector('main') || doc.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
    }
    S.ctaRefresh = scan;
  }

  /* ------------------------------------------------------------------ phone dock (3.2) */
  function initDock() {
    var dock = $('[data-dock]');
    var page = doc.body.getAttribute('data-page');
    if (!dock || page === 'request' || !('IntersectionObserver' in window)) return;
    dock.hidden = false;
    var after = $('[data-dock-after]') || $('main .stage') || $('main h1');
    var band = $('main .cta-band') || $('[data-footer]');
    var past = !after, atEnd = false, typing = false, onDemo = false;
    function update() {
      var on = !mqDesk.matches && past && !atEnd && !typing && !onDemo;
      dock.classList.toggle('is-on', on);
      root.classList.toggle('dock-on', on);   // the header CTA steps back while the dock carries it
      root.style.setProperty('--dock-offset', on ? dock.offsetHeight + 'px' : '0px');
    }
    if (after) {
      new IntersectionObserver(function (en) {
        var e = en[0];
        past = !e.isIntersecting && e.boundingClientRect.top < 0;
        update();
      }).observe(after);
    }
    if (band) {
      new IntersectionObserver(function (en) {
        var e = en[0];
        atEnd = e.isIntersecting || e.boundingClientRect.top < 0;
        update();
      }).observe(band);
    }
    var fields = 'input:not([type="radio"]):not([type="checkbox"]):not([type="range"]), select, textarea';
    doc.addEventListener('focusin', function (e) { if (e.target.matches && e.target.matches(fields)) { typing = true; update(); } });
    doc.addEventListener('focusout', function () {
      setTimeout(function () { var a = doc.activeElement; typing = !!(a && a.matches && a.matches(fields)); update(); }, 0);
    });
    var slots = $$('.demo-slot'), qd = 0;
    function demoCheck() {
      qd = 0;
      var vh = window.innerHeight || root.clientHeight, big = false;
      for (var i = 0; i < slots.length && !big; i++) {
        var r = slots[i].getBoundingClientRect();
        if (r.width && Math.min(r.bottom, vh) - Math.max(r.top, 0) >= vh * 0.6) big = true;
      }
      if (big !== onDemo) { onDemo = big; update(); }
    }
    if (slots.length) {
      window.addEventListener('scroll', function () { if (!qd) qd = raf(demoCheck); }, { passive: true });
      window.addEventListener('resize', function () { if (!qd) qd = raf(demoCheck); });
    }
    onMq(mqDesk, update);
    update();
  }

  /* ------------------------------------------------------------------ FAQ height (grid-template-rows) */
  function wireDetails(d) {
    if (d._faq) return;
    d._faq = true;
    var sum = $(':scope > summary', d);
    if (!sum) return;
    var timer = 0;
    d.classList.add('is-wired');
    if (d.open) d.classList.add('is-open');
    sum.addEventListener('click', function (e) {
      e.preventDefault();
      clearTimeout(timer);
      if (!d.classList.contains('is-open')) {
        d.open = true;
        void d.offsetHeight;
        d.classList.add('is-open');
      } else {
        d.classList.remove('is-open');
        timer = setTimeout(function () { d.open = false; }, S.reduced ? 0 : 260);
      }
    });
    // opened another way (find in page, a #hash link): keep the class in step
    d.addEventListener('toggle', function () {
      if (d.open && !d.classList.contains('is-open')) d.classList.add('is-open');
      if (!d.open) d.classList.remove('is-open');
    });
  }
  S.faq = function (scope) { $$('details.faq__item', scope).forEach(wireDetails); };

  /* ------------------------------------------------------------------ stacked tables: labels from the head */
  S.tables = function (scope) {
    $$('table.table--stack', scope).forEach(function (t) {
      var heads = $$('thead th', t).map(function (th) { return th.textContent.replace(/\s+/g, ' ').trim(); });
      $$('tbody tr', t).forEach(function (tr) {
        Array.prototype.forEach.call(tr.children, function (cell, i) {
          if (!cell.hasAttribute('data-label') && heads[i]) cell.setAttribute('data-label', heads[i]);
        });
      });
    });
  };

  /* ------------------------------------------------------------------ privacy dialog */
  function initDialog() {
    var dlg = $('[data-privacy]');
    if (!dlg || typeof dlg.showModal !== 'function') return;
    var last = null;
    $$('[data-privacy-open]').forEach(function (a) {
      if (a.tagName === 'A') a.setAttribute('role', 'button');
      a.setAttribute('aria-haspopup', 'dialog');
      var open = function (e) { e.preventDefault(); last = a; dlg.showModal(); };
      a.addEventListener('click', open);
      a.addEventListener('keydown', function (e) { if (e.key === ' ') open(e); });
    });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () { if (last) last.focus(); });
  }

  /* ------------------------------------------------------------------ testimonials (6.5) */
  function renderTestimonials() {
    var spots = $$('[data-testimonials]');
    if (!spots.length) return;
    var list = Array.isArray(C.testimonials) ? C.testimonials : [];
    var txt = function (v) { return typeof v === 'string' ? v.trim() : ''; };
    var ok = list.filter(function (t) {
      if (!t || t.published !== true) return false;
      if (!txt(t.consent) || !txt(t.company) || !txt(t.quote) || !txt(t.compensation)) return false;
      if (JSON.stringify(t).indexOf('(견본)') >= 0) { console.info('[손덜] "(견본)" 글자가 남은 후기는 보이지 않습니다.'); return false; }
      return true;
    });
    spots.forEach(function (sec) {
      var svc = sec.getAttribute('data-service') || 'total';
      var items = ok.filter(function (t) { return svc === 'total' || (Array.isArray(t.services) && t.services.indexOf(svc) >= 0); });
      if (!items.length) { sec.hidden = true; return; }
      var holder = $('.testimonials__list', sec);
      if (!holder) {
        holder = doc.createElement('div');
        holder.className = 'testimonials__list';
        ($('.wrap', sec) || sec).appendChild(holder);
      }
      holder.classList.toggle('testimonials__list--one', items.length === 1);
      holder.classList.toggle('testimonials__list--scroll', items.length > 3);
      holder.innerHTML = items.map(function (t) {
        var comp = txt(t.compensation);
        var m = t.measure && t.measure.what ? t.measure : null;
        return '<figure class="testimonial">' +
          (comp && comp !== '없음' ? '<p class="testimonial__comp">' + esc(comp) + '</p>' : '') +
          '<blockquote class="testimonial__quote"><p>' + esc(t.quote) + '</p></blockquote>' +
          '<figcaption class="testimonial__who"><b>' + esc(t.company) + '</b>' + (t.size ? ', ' + esc(t.size) : '') +
          (t.person ? '<br>' + esc(t.person) + (t.role && String(t.person).indexOf(t.role) < 0 ? ', ' + esc(t.role) : '') : '') + '</figcaption>' +
          (m ? '<p class="testimonial__measure">' + esc(m.what) + ': ' + esc(m.before) + ' → ' + esc(m.after) + (m.people ? ', ' + esc(m.people) : '') +
            (m.period || m.method ? '<small>' + esc([m.period, m.method].filter(Boolean).join(', ')) + '</small>' : '') + '</p>' : '') +
          (t.date ? '<p class="testimonial__date">' + esc(t.date) + '</p>' : '') +
          '</figure>';
      }).join('');
      sec.hidden = false;
    });
  }
  S.renderTestimonials = renderTestimonials;

  /* ------------------------------------------------------------------ demos (5.1): registry and slot lifecycle */
  S.demos = (function () {
    var defs = {};
    var instances = [];
    var lifeIO = null;

    // without demo-kit the scope is a small stand-in that only tracks pause reasons
    function bareScope(onState) {
      var reasons = new Set();
      return {
        pause: function (r) { var was = reasons.size; reasons.add(r || 'manual'); if (!was) onState(true); },
        resume: function (r) { if (!reasons.delete(r || 'manual')) return; if (!reasons.size) onState(false); },
        get paused() { return reasons.size > 0; },
        destroy: function () {}
      };
    }
    function find(el) { for (var i = 0; i < instances.length; i++) if (instances[i].el === el) return instances[i]; return null; }
    function life() {
      if (lifeIO || !('IntersectionObserver' in window)) return lifeIO;
      lifeIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          var inst = find(e.target);
          if (!inst) return;
          if (e.isIntersecting) inst.dk.resume('offscreen'); else inst.dk.pause('offscreen');
        });
      });
      doc.addEventListener('visibilitychange', function () {
        instances.forEach(function (i) { if (doc.hidden) i.dk.pause('hidden'); else i.dk.resume('hidden'); });
      });
      return lifeIO;
    }
    function destroy(inst) {
      var i = instances.indexOf(inst);
      if (i >= 0) instances.splice(i, 1);
      if (lifeIO) lifeIO.unobserve(inst.el);
      try { if (inst.handle && inst.handle.destroy) inst.handle.destroy(); } catch (err) { console.error('[손덜] demo destroy ' + inst.slug, err); }
      try { inst.dk.destroy(); } catch (err) { /* ignore */ }
      if (inst.root.parentNode) inst.root.parentNode.removeChild(inst.root);
      inst.el.classList.remove('is-mounted');
      inst.el.removeAttribute('data-mounted');
    }
    function api(inst) {
      return {
        slug: inst.slug,
        el: inst.el,
        root: inst.root,
        api: inst.handle,          // the object the demo's mount() returned (its own extra methods live here)
        pause: function () { inst.dk.pause('manual'); },
        resume: function () { inst.dk.resume('manual'); },
        reset: function () { reset(inst); },
        destroy: function () { destroy(inst); }
      };
    }
    function reset(inst) {
      var had = inst.root.contains(doc.activeElement);
      if (inst.handle && typeof inst.handle.reset === 'function') { try { inst.handle.reset(); } catch (err) { console.error('[손덜] demo reset ' + inst.slug, err); } return; }
      var h = mount(inst.slug, inst.el, inst.opts0);
      if (had && h) focusInto(h.root, true);
    }
    function mount(slug, el, extra) {
      var def = defs[slug];
      if (!el) return null;
      if (el._mounting) { var cur = find(el); return cur ? api(cur) : null; }   // a focus move inside def.mount() must not mount twice
      var old = find(el);
      if (old) destroy(old);
      if (!def) { console.info('[손덜] 등록되지 않은 데모: ' + slug); return null; }
      var opts = {
        mode: el.getAttribute('data-mode') || 'mini',
        scenario: el.getAttribute('data-scenario') || undefined,
        frame: el.getAttribute('data-frame') !== 'false',
        reduced: S.reduced,
        onEvent: function () {}
      };
      Object.keys(extra || {}).forEach(function (k) { opts[k] = extra[k]; });
      var hadFocus = el.contains(doc.activeElement) && doc.activeElement !== el;
      var host = doc.createElement('div');
      host.className = 'demo-root';
      host.setAttribute('data-mode', opts.mode);     // mini contract v3 (demo-kit.css) keys on this
      el.appendChild(host);
      var inst = { slug: slug, el: el, root: host, opts0: extra || {}, handle: null, dk: null };
      var onState = function (paused) {
        var h = inst.handle;
        if (!h) return;
        try { if (paused && h.pause) h.pause(); if (!paused && h.resume) h.resume(); } catch (err) { console.error('[손덜] demo ' + slug, err); }
      };
      inst.dk = S.dk && S.dk.scope ? S.dk.scope(host, opts, onState) : bareScope(onState);
      opts.dk = inst.dk;
      opts.restart = function () { reset(inst); };
      instances.push(inst);          // registered first: focusin handlers that run during def.mount() find it
      el._mounting = true;
      try {
        inst.handle = def.mount(host, opts) || {};
      } catch (err) {
        console.error('[손덜] 데모를 그리지 못했습니다: ' + slug, err);
        instances.splice(instances.indexOf(inst), 1);
        try { inst.dk.destroy(); } catch (e) { /* ignore */ }
        host.remove();
        return null;
      } finally {
        el._mounting = false;
      }
      el.classList.add('is-mounted');
      el.setAttribute('data-mounted', slug);
      var io = life();
      if (io) io.observe(el);
      if (doc.hidden) inst.dk.pause('hidden');
      if (hadFocus) focusInto(host);
      return api(inst);
    }
    // keyboard users keep their place: focus goes to the demo's first control, without scrolling the page
    function focusInto(host, primary) {
      var f = (primary && host.querySelector('[data-dk-primary]:not([disabled]), .dk-btn--primary:not([disabled])')) ||
        host.querySelector('button:not([disabled]), a[href], input:not([disabled]):not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])');
      if (!f) { host.setAttribute('tabindex', '-1'); f = host; }
      try { f.focus({ preventScroll: true }); } catch (err) { f.focus(); }
    }
    // lazy demo files: <div class="demo-slot" data-demo="x" data-demo-src="../demos/x/demo.js" data-demo-css="../demos/x/demo.css">
    // or Sondeol.demos.load(slug, { js, css }) -> Promise(def or null). Each file is added once.
    var loading = {};
    function addCss(href) {
      if (!href) return Promise.resolve();
      var have = doc.querySelector('link[data-demo-css="' + href + '"]');
      if (have) return have._ready || Promise.resolve();
      var l = doc.createElement('link');
      l.rel = 'stylesheet';
      l.href = href;
      l.setAttribute('data-demo-css', href);
      l._ready = new Promise(function (res) { l.onload = res; l.onerror = res; setTimeout(res, 3000); });
      doc.head.appendChild(l);
      return l._ready;
    }
    function load(slug, src) {
      src = src || {};
      var css = addCss(src.css);
      if (defs[slug]) return css.then(function () { return defs[slug]; });
      if (loading[slug]) return loading[slug];
      if (!src.js) return css.then(function () { return defs[slug] || null; });
      var js = new Promise(function (resolve) {
        var sc = doc.createElement('script');
        sc.src = src.js;
        sc.async = false;
        sc.onload = function () { resolve(); };
        sc.onerror = function () { delete loading[slug]; resolve(); };
        doc.head.appendChild(sc);
      });
      loading[slug] = Promise.all([css, js]).then(function () { return defs[slug] || null; });
      return loading[slug];
    }
    function srcOf(el) { return { js: el.getAttribute('data-demo-src'), css: el.getAttribute('data-demo-css') }; }
    function poster(slug, el, extra) {
      var def = defs[slug];
      if (!def || !el || typeof def.poster !== 'function') return null;
      var host = doc.createElement('div');
      host.className = 'demo-root demo-root--poster';
      el.appendChild(host);
      try {
        var o = { mode: 'poster', reduced: true, dk: S.dk || null };
        Object.keys(extra || {}).forEach(function (k) { o[k] = extra[k]; });
        def.poster(host, o);
      } catch (err) {
        console.error('[손덜] 데모 포스터를 그리지 못했습니다: ' + slug, err);
        host.remove();
        return null;
      }
      el.classList.add('is-mounted');
      return host;
    }
    function auto() {
      $$('.demo-slot[data-demo]').forEach(function (el) {
        if (el.hasAttribute('data-manual') || el._auto) return;
        el._auto = true;
        var slug = el.getAttribute('data-demo');
        if (el.getAttribute('data-mode') === 'poster') {
          S.inView(el, { margin: '400px 0px', once: true, enter: function () { poster(slug, el); } });
          return;
        }
        var go = function () {
          if (find(el)) return;
          if (defs[slug]) { mount(slug, el); return; }
          var src = srcOf(el);
          if (src.js) load(slug, src).then(function (d) { if (d && !find(el)) mount(slug, el); });
        };
        S.inView(el, { margin: '200px 0px', once: true, enter: go });
        el.addEventListener('focusin', go);   // Tab onto the fallback link mounts (or loads) now; mount() then moves focus inside
      });
    }
    return {
      register: function (slug, def) {
        if (!slug || !def || typeof def.mount !== 'function') { console.error('[손덜] 데모 등록 형식이 맞지 않습니다: ' + slug); return; }
        def.slug = slug;
        defs[slug] = def;
        if (booted) auto();
      },
      get: function (slug) { return defs[slug] || null; },
      list: function () { return Object.keys(defs); },
      mount: mount,
      poster: poster,
      instance: function (el) { var i = find(el); return i ? api(i) : null; },
      load: load,
      auto: auto
    };
  })();

  /* ------------------------------------------------------------------ "press here next" (pages; demos use dk.hint) */
  S.hint = function (target) {
    $$('.hint-dot').forEach(function (h) { h.remove(); });
    if (!target) return null;
    var host = /^(INPUT|SELECT|TEXTAREA|IMG)$/.test(target.tagName) ? target.parentNode : target;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    var dot = doc.createElement('span');
    dot.className = 'hint-dot' + (host.offsetWidth < 160 || host.offsetHeight < 40 ? ' hint-dot--corner' : '');
    dot.setAttribute('aria-hidden', 'true');
    host.appendChild(dot);
    target.addEventListener('click', function () { dot.remove(); }, { once: true });
    return dot;
  };

  /* ------------------------------------------------------------------ calculator hook (calc.js fills it) */
  S.calc = S.calc || {
    mount: function () { console.info('[손덜] calc.js가 없어 계산기를 그리지 않았습니다.'); return null; }
  };

  /* ------------------------------------------------------------------ boot */
  function boot() {
    if (booted) return;
    run('gsap', registerGsap);
    run('config', function () { applyConfig(doc); infoPlaceholders(); });
    run('header', initHeader);
    run('dock', initDock);
    run('seg', function () { $$('.seg').forEach(function (el) { S.seg(el); }); });
    run('faq', function () { S.faq(doc); });
    run('tables', function () { S.tables(doc); });
    run('dialog', initDialog);
    run('testimonials', renderTestimonials);
    run('intent', initIntentLinks);
    run('calc', function () { $$('[data-calc]').forEach(function (el) { if (!el._calc) S.calc.mount(el); }); });
    booted = true;
    var q = queue.slice();
    queue.length = 0;
    q.forEach(function (fn) { run('ready', fn); });
    var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 1); };
    idle(function () { run('demos', S.demos.auto); }, { timeout: 400 });
    run('cta', initQuietCta);
    root.classList.add('is-booted');
    if (G && window.ScrollTrigger) S.fonts.then(function () { window.ScrollTrigger.refresh(); });
  }
  // deferred scripts (calc.js, demo-kit.js, demos, the page script) all run before DOMContentLoaded
  (function onReady() {
    var done = false;
    var go = function () { if (done) return; done = true; boot(); };
    if (doc.readyState === 'complete') setTimeout(go, 0);
    else { doc.addEventListener('DOMContentLoaded', go); window.addEventListener('load', go); }
  })();
})();
