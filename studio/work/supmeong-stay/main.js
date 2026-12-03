/* 숲멍 스테이 v4: photo-led mockup. Plain JS, no libraries. */
(function () {
  'use strict';
  var root = document.documentElement;
  var isShot = root.classList.contains('is-shot');
  var rmq = matchMedia('(prefers-reduced-motion: reduce)');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var heroHold = function () {};

  /* header turns solid once the hero has scrolled under it (sentinel, no scroll handler) */
  function initHeader() {
    var top = $('.top'), end = $('.hero__end');
    if (!top || !end || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (es) {
      var e = es[es.length - 1];
      top.classList.toggle('is-solid', !e.isIntersecting && e.boundingClientRect.top < 0);
    }).observe(end);
  }

  /* phone menu: full-screen panel, focus trap, Escape, body scroll lock, rest of page inert */
  function initMenu() {
    var btn = $('.menu-btn'), panel = $('#menu');
    if (!btn || !panel) return;
    var open = false, y = 0, hideT = 0, bs = document.body.style;
    function outside() { return [$('.skip'), $('.top__logo'), $('.top__nav'), $('.pill'), $('#main'), $('.foot'), $('.concept-badge')].filter(Boolean); }
    function set(o, refocus) {
      if (o === open) return;
      open = o;
      btn.setAttribute('aria-expanded', String(o));
      btn.setAttribute('aria-label', o ? '메뉴 닫기' : '메뉴 열기');
      outside().forEach(function (el) { el.inert = o; });
      heroHold('menu', o);
      clearTimeout(hideT);
      if (o) {
        y = window.scrollY;
        bs.position = 'fixed'; bs.top = -y + 'px'; bs.left = '0'; bs.right = '0';
        root.classList.add('menu-open');
        panel.hidden = false;
        requestAnimationFrame(function () { panel.classList.add('is-open'); });
        var f = $('a', panel); if (f) f.focus();
      } else {
        bs.position = bs.top = bs.left = bs.right = '';
        window.scrollTo({ top: y, behavior: 'instant' });
        root.classList.remove('menu-open');
        panel.classList.remove('is-open');
        hideT = setTimeout(function () { panel.hidden = true; }, rmq.matches ? 0 : 260);
        if (refocus) btn.focus();
      }
    }
    btn.addEventListener('click', function () { set(!open, true); });
    panel.addEventListener('click', function (e) { if (e.target.closest('a[href^="#"]')) set(false, false); });
    document.addEventListener('keydown', function (e) {
      if (!open) return;
      if (e.key === 'Escape') { e.preventDefault(); set(false, true); return; }
      if (e.key !== 'Tab') return;
      var items = [btn].concat($$('a', panel)), i = items.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); items[items.length - 1].focus(); }
      else if (!e.shiftKey && (i === items.length - 1 || i < 0)) { e.preventDefault(); items[0].focus(); }
    });
    matchMedia('(min-width: 1000px)').addEventListener('change', function (m) { if (m.matches) set(false, false); });
  }

  /* hero: 6s autoplay, 1.6s crossfade, Ken Burns in CSS, swipe, pause */
  function initHero() {
    var hero = $('.hero');
    if (!hero) return;
    var slides = $$('.hero__slide', hero), n = slides.length, cur = $('.hero__cur', hero), ctrl = $('.hero__ctrl', hero);
    var pauseBtn = $('.hero__pause', hero), i = 0, timer = 0, fadeT = 0, holds = {}, userPaused = false, loaded = false;
    function pad(k) { return (k < 9 ? '0' : '') + (k + 1); }
    function load() {
      if (loaded) return;
      loaded = true;
      slides.forEach(function (s) {
        var im = $('img[data-srcset]', s);
        if (im) { im.srcset = im.getAttribute('data-srcset'); im.removeAttribute('data-srcset'); }
      });
    }
    function playing() { return !userPaused && !Object.keys(holds).some(function (k) { return holds[k]; }); }
    function sched() {
      clearTimeout(timer);
      hero.classList.toggle('is-paused', !playing());
      if (playing()) timer = setTimeout(tick, 6000);
    }
    function show(k) {
      k = (k + n) % n;
      if (k === i) return;
      load();
      slides.forEach(function (s) { s.classList.remove('is-prev'); });
      var prev = slides[i];
      prev.classList.remove('is-on'); prev.classList.add('is-prev');
      slides[k].classList.add('is-on');
      i = k; cur.textContent = pad(k);
      clearTimeout(fadeT);
      fadeT = setTimeout(function () { prev.classList.remove('is-prev'); }, rmq.matches ? 0 : 1600);
    }
    function tick() {
      load();
      var im = $('img', slides[(i + 1) % n]);
      if (!im.complete) { timer = setTimeout(tick, 500); return; }
      show(i + 1); sched();
    }
    function setUser(p) {
      userPaused = p;
      pauseBtn.setAttribute('aria-pressed', String(p));
      pauseBtn.setAttribute('aria-label', p ? '사진 자동 넘김 켜기' : '사진 자동 넘김 멈추기');
      sched();
    }
    heroHold = function (k, v) { holds[k] = v; sched(); };

    $('.hero__prev', hero).addEventListener('click', function () { show(i - 1); sched(); });
    $('.hero__next', hero).addEventListener('click', function () { show(i + 1); sched(); });
    pauseBtn.addEventListener('click', function () { setUser(!userPaused); });
    if (isShot) { setUser(true); return; }

    // swipe: horizontal only, vertical stays with the browser (touch-action: pan-y), no preventDefault
    var sx = 0, sy = 0, sid = null;
    hero.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' || e.target.closest('button')) return;
      sid = e.pointerId; sx = e.clientX; sy = e.clientY;
    });
    hero.addEventListener('pointerup', function (e) {
      if (e.pointerId !== sid) return;
      sid = null;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) >= 48 && Math.abs(dx) > 1.5 * Math.abs(dy)) { show(i + (dx < 0 ? 1 : -1)); sched(); }
    });
    hero.addEventListener('pointercancel', function () { sid = null; });

    // stop while the tab is hidden, the hero is off screen, or the keyboard is in the controls
    document.addEventListener('visibilitychange', function () { heroHold('hidden', document.hidden); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { heroHold('off', !es[es.length - 1].isIntersecting); }).observe(hero);
    ctrl.addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible')) heroHold('focus', true); });
    ctrl.addEventListener('focusout', function (e) { if (!ctrl.contains(e.relatedTarget)) heroHold('focus', false); });

    // slides 2 and 3 load after the first photo, when the page is idle
    var first = $('img', slides[0]);
    var later = function () { setTimeout(function () { (window.requestIdleCallback || function (f) { f(); })(load, { timeout: 1500 }); }, 1200); };
    if (first.complete) later(); else { first.addEventListener('load', later, { once: true }); first.addEventListener('error', later, { once: true }); }

    setUser(rmq.matches);
  }

  /* scroll reveal: once, short, siblings in the same batch 80ms apart */
  function initReveal() {
    // rail photos reveal together when the rail comes in, so a card peeking at the edge is never blank
    var els = $$('.rv, .ph, .rail').filter(function (el) { return el.classList.contains('rail') || !el.closest('.rail'); });
    var show = function (el) { el.classList.add('is-in'); if (el.classList.contains('rail')) $$('.ph', el).forEach(function (p) { p.classList.add('is-in'); }); };
    if (isShot || rmq.matches || !('IntersectionObserver' in window)) { els.forEach(show); return; }
    var io = new IntersectionObserver(function (es) {
      var j = 0;
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.style.setProperty('--rd', Math.min(j++, 3) * 80 + 'ms');
        show(e.target);
        io.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* card rail: native scroll + snap, progress line, buttons, mouse drag on desktop only */
  function initRail() {
    var rail = $('.rail');
    if (!rail) return;
    var bar = $('.rail-ctrl__bar'), prev = $('.rail-prev'), next = $('.rail-next'), raf = 0, drag = null, dragged = false;
    function upd() {
      raf = 0;
      var max = rail.scrollWidth - rail.clientWidth, p = max > 0 ? clamp(rail.scrollLeft / max, 0, 1) : 1, f = document.activeElement;
      bar.style.transform = 'scaleX(' + (0.2 + 0.8 * p).toFixed(4) + ')';
      prev.disabled = rail.scrollLeft <= 2;
      next.disabled = rail.scrollLeft >= max - 2;
      if (f === prev && prev.disabled) next.focus();
      if (f === next && next.disabled) prev.focus();
    }
    function req() { if (!raf) raf = requestAnimationFrame(upd); }
    function step(d) {
      var card = $('.room', rail), gap = parseFloat(getComputedStyle(rail).columnGap) || 0;
      rail.scrollBy({ left: d * (card.offsetWidth + gap), behavior: rmq.matches ? 'auto' : 'smooth' });
    }
    rail.addEventListener('scroll', req, { passive: true });
    addEventListener('resize', req);
    prev.addEventListener('click', function () { step(-1); });
    next.addEventListener('click', function () { step(1); });
    rail.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      e.preventDefault();
      drag = { x: e.clientX, l: rail.scrollLeft, id: e.pointerId, moved: false };
    });
    rail.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 5) { drag.moved = true; rail.classList.add('is-drag'); rail.setPointerCapture(drag.id); }
      if (drag.moved) rail.scrollLeft = drag.l - dx;
    });
    function end() {
      if (!drag) return;
      dragged = drag.moved; drag = null;
      if (!dragged) return;
      var pad = parseFloat(getComputedStyle(rail).scrollPaddingLeft) || 0, rl = rail.getBoundingClientRect().left, best = rail.scrollLeft, bd = 1e9;
      $$('.room', rail).forEach(function (c) {
        var t = rail.scrollLeft + c.getBoundingClientRect().left - rl - pad;
        if (Math.abs(t - rail.scrollLeft) < bd) { bd = Math.abs(t - rail.scrollLeft); best = t; }
      });
      rail.classList.remove('is-drag');
      rail.scrollTo({ left: best, behavior: rmq.matches ? 'auto' : 'smooth' });
      setTimeout(function () { dragged = false; }, 0);
    }
    rail.addEventListener('pointerup', end);
    rail.addEventListener('pointercancel', end);
    rail.addEventListener('click', function (e) { if (dragged) { e.preventDefault(); e.stopPropagation(); } }, true);
    upd();
  }

  /* calendar + fare: ported from the previous version, repainted with the new tokens */
  function initBooking() {
    var cal = $('#cal'), form = $('#booking-form');
    if (!cal || !form) return;
    var DOW = ['일', '월', '화', '수', '목', '금', '토'], DOWL = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
    var BASE = 280000, EXTRA = 30000, MAXN = 14, DAY = 864e5;
    var two = matchMedia('(min-width: 768px)');
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var first = new Date(today.getFullYear(), today.getMonth(), 1);
    var last = new Date(today.getFullYear(), today.getMonth() + 12, 0);
    var st = { view: new Date(first), inD: null, outD: null, hover: null, focus: null, guests: 2 };
    function count() { return two.matches ? 2 : 1; }
    function add(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
    function same(a, b) { return a && b && a.getTime() === b.getTime(); }
    function key(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
    function hash(d) { var n = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); return ((n * 2654435761) >>> 0) % 100; }
    function booked(d) { return hash(d) < 13 || hash(add(d, -1)) < 13; }
    function past(d) { return d < today; }
    function off(d) { return past(d) || booked(d); }
    function label(d) { return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + DOWL[d.getDay()]; }
    function short(d) { return (d.getMonth() + 1) + '월 ' + d.getDate() + '일(' + DOW[d.getDay()] + ')'; }
    function nights() { return st.inD && st.outD ? Math.round((st.outD - st.inD) / DAY) : 0; }
    function price() { return nights() * (BASE + Math.max(0, st.guests - 2) * EXTRA); }
    function won(n) { return n.toLocaleString('ko-KR') + '원'; }
    function clearRun(a, b) { for (var d = new Date(a); d < b; d = add(d, 1)) if (booked(d)) return false; return true; }
    function fromKey(k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
    var chev = function (d) { return '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="' + d + '"/></svg>'; };

    cal.innerHTML =
      '<div class="cal__bar"><p class="cal__hint" id="cal-hint" aria-live="polite">들어오는 날을 눌러 주세요.</p>' +
      '<div class="cal__navs"><button type="button" class="cal__nav" data-dir="-1" aria-label="이전 달 보기">' + chev('M12.5 4 6.5 10l6 6') + '</button>' +
      '<button type="button" class="cal__nav" data-dir="1" aria-label="다음 달 보기">' + chev('M7.5 4l6 6-6 6') + '</button></div></div>' +
      '<div class="cal__months"></div>' +
      '<p class="cal__legend"><span class="cal__lg"><span class="cal__key cal__key--off" aria-hidden="true">17</span>흐린 날짜는 예약이 찬 날입니다<span class="tag-ex">예시</span></span>' +
      '<span class="cal__lg"><span class="cal__key cal__key--today" aria-hidden="true">24</span>동그라미는 오늘</span>' +
      '<span class="cal__lg"><span class="cal__key cal__key--sel" aria-hidden="true">5</span>노란 칸은 고른 날</span></p>';
    var monthsEl = $('.cal__months', cal), hint = $('#cal-hint'), navs = $$('.cal__nav', cal), status = $('#book-status');

    function monthHTML(m, idx) {
      var y = m.getFullYear(), mo = m.getMonth(), days = new Date(y, mo + 1, 0).getDate(), lead = new Date(y, mo, 1).getDay();
      var id = 'cal-m' + idx, h = '<div class="cal__month"><h3 class="cal__title" id="' + id + '">' + y + '년 ' + (mo + 1) + '월</h3>';
      h += '<table role="grid" aria-labelledby="' + id + '"><thead><tr>';
      for (var i = 0; i < 7; i++) h += '<th scope="col"><abbr title="' + DOWL[i] + '">' + DOW[i] + '</abbr></th>';
      h += '</tr></thead><tbody><tr>';
      for (var e = 0; e < lead; e++) h += '<td role="presentation"></td>';
      for (var d = 1; d <= days; d++) {
        var dt = new Date(y, mo, d), col = (lead + d - 1) % 7;
        if (col === 0 && d > 1) h += '</tr><tr>';
        var cls = 'day-btn' + (booked(dt) && !past(dt) ? ' is-booked' : '') + (same(dt, today) ? ' is-today' : '');
        var extra = past(dt) ? ', 지난 날짜' : booked(dt) ? ', 예약 마감' : '';
        h += '<td role="gridcell" aria-selected="false"><button type="button" class="' + cls + '" data-key="' + key(dt) + '" tabindex="-1" aria-label="' + label(dt) + extra + '"' + (off(dt) ? ' aria-disabled="true"' : '') + '>' + d + '</button></td>';
      }
      var trail = (7 - ((lead + days) % 7)) % 7;
      for (var t = 0; t < trail; t++) h += '<td role="presentation"></td>';
      return h + '</tr></tbody></table></div>';
    }
    var btnByKey = {};
    function render() {
      var c = count(), html = '';
      for (var k = 0; k < c; k++) html += monthHTML(new Date(st.view.getFullYear(), st.view.getMonth() + k, 1), k);
      monthsEl.innerHTML = html;
      btnByKey = {};
      $$('.day-btn', monthsEl).forEach(function (b) { btnByKey[b.getAttribute('data-key')] = b; });
      navs[0].disabled = st.view <= first;
      navs[1].disabled = new Date(st.view.getFullYear(), st.view.getMonth() + c - 1, 1) >= new Date(last.getFullYear(), last.getMonth(), 1);
      paint();
    }
    function inView(d) { var a = st.view, b = new Date(a.getFullYear(), a.getMonth() + count(), 0); return d >= a && d <= b; }
    function firstOpen() {
      var a = new Date(Math.max(st.view, today));
      for (var i = 0; i < 62; i++) { var d = add(a, i); if (!off(d) && inView(d)) return d; }
      return a;
    }
    function paint() {
      if (!st.focus || !inView(st.focus)) st.focus = firstOpen();
      var end = st.outD || (st.inD && st.hover && st.hover > st.inD && clearRun(st.inD, st.hover) ? st.hover : null);
      Object.keys(btnByKey).forEach(function (k) {
        var b = btnByKey[k], d = fromKey(k), td = b.parentElement;
        var isIn = same(d, st.inD), isOut = same(d, st.outD) || (!st.outD && same(d, end));
        var inRange = st.inD && end && d > st.inD && d < end;
        b.classList.toggle('is-sel', !!(isIn || isOut));
        td.classList.toggle('is-start', !!isIn);
        td.classList.toggle('has-end', !!(isIn && end));
        td.classList.toggle('is-end', !!isOut);
        td.classList.toggle('is-range', !!inRange);
        td.setAttribute('aria-selected', String(!!(isIn || same(d, st.outD) || (st.outD && inRange))));
        var base = b.getAttribute('aria-label').replace(/, (들어오는 날|나가는 날)$/, '');
        b.setAttribute('aria-label', base + (isIn ? ', 들어오는 날' : same(d, st.outD) ? ', 나가는 날' : ''));
        b.tabIndex = same(d, st.focus) ? 0 : -1;
      });
      summary();
    }
    function summary() {
      var n = nights();
      $('#sum-in').textContent = st.inD ? short(st.inD) : '고르기 전';
      $('#sum-out').textContent = st.outD ? short(st.outD) : '고르기 전';
      $('#sum-nights').textContent = n ? n + '박, ' + st.guests + '명' : st.inD ? '나가는 날을 고르면' : '날짜를 고르면';
      $('#sum-price').textContent = n ? won(price()) : '요금이 바로 나옵니다';
      $('#guests-value').textContent = st.guests + '명';
      $$('.guests__btn').forEach(function (b) {
        var s = +b.getAttribute('data-step');
        b.setAttribute('aria-disabled', String((s < 0 && st.guests <= 1) || (s > 0 && st.guests >= 4)));
      });
    }
    function pick(d) {
      status.textContent = ''; status.className = 'book__status';
      if (off(d)) { hint.textContent = past(d) ? '지난 날짜는 고를 수 없습니다.' : label(d) + '은 이미 다른 팀이 머무는 날입니다.'; return; }
      if (!st.inD || st.outD || d <= st.inD) {
        st.inD = d; st.outD = null;
        hint.textContent = '들어오는 날 ' + short(d) + '. 이제 나가는 날을 눌러 주세요.';
      } else if (!clearRun(st.inD, d)) {
        st.inD = d; st.outD = null;
        hint.textContent = '사이에 예약된 밤이 있어 ' + short(d) + '을 새 들어오는 날로 잡았습니다. 나가는 날을 눌러 주세요.';
      } else if ((d - st.inD) / DAY > MAXN) {
        hint.textContent = '한 번에 최대 ' + MAXN + '박까지 머물 수 있습니다.';
        return;
      } else {
        st.outD = d;
        hint.textContent = short(st.inD) + '부터 ' + short(d) + '까지 ' + nights() + '박, 합계 ' + won(price()) + '입니다.';
      }
      st.focus = d;
      paint();
    }
    monthsEl.addEventListener('click', function (e) {
      var b = e.target.closest('.day-btn');
      if (!b) return;
      var k = b.getAttribute('data-key');
      pick(fromKey(k));
      if (btnByKey[k]) btnByKey[k].focus({ preventScroll: true });
    });
    function hoverAt(b) {
      if (!b || !st.inD || st.outD) return;
      var d = fromKey(b.getAttribute('data-key'));
      if (!same(d, st.hover)) { st.hover = d; paint(); }
    }
    monthsEl.addEventListener('pointerover', function (e) { if (e.pointerType === 'mouse') hoverAt(e.target.closest('.day-btn')); });
    monthsEl.addEventListener('focusin', function (e) { hoverAt(e.target.closest('.day-btn')); });
    monthsEl.addEventListener('keydown', function (e) {
      var b = e.target.closest('.day-btn');
      if (!b) return;
      var d = fromKey(b.getAttribute('data-key')), n = null;
      switch (e.key) {
        case 'ArrowRight': n = add(d, 1); break;
        case 'ArrowLeft': n = add(d, -1); break;
        case 'ArrowDown': n = add(d, 7); break;
        case 'ArrowUp': n = add(d, -7); break;
        case 'Home': n = add(d, -d.getDay()); break;
        case 'End': n = add(d, 6 - d.getDay()); break;
        case 'PageDown': n = new Date(d.getFullYear(), d.getMonth() + 1, Math.min(d.getDate(), 28)); break;
        case 'PageUp': n = new Date(d.getFullYear(), d.getMonth() - 1, Math.min(d.getDate(), 28)); break;
        default: return;
      }
      e.preventDefault();
      if (n < first) n = new Date(first);
      if (n > last) n = new Date(last);
      st.focus = n;
      if (!inView(n)) {
        var nv = n < st.view ? new Date(n.getFullYear(), n.getMonth(), 1) : new Date(n.getFullYear(), n.getMonth() - count() + 1, 1);
        if (nv < first) nv = new Date(first);
        st.view = nv; render();
      } else paint();
      var nb = btnByKey[key(n)]; if (nb) nb.focus();
    });
    navs.forEach(function (nav) {
      nav.addEventListener('click', function () {
        st.view = new Date(st.view.getFullYear(), st.view.getMonth() + +nav.getAttribute('data-dir'), 1);
        st.focus = null; render();
        if (nav.disabled) navs[nav === navs[0] ? 1 : 0].focus();
      });
    });
    $$('.guests__btn').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.getAttribute('aria-disabled') === 'true') return;
        st.guests = clamp(st.guests + +b.getAttribute('data-step'), 1, 4);
        summary();
        if (nights()) hint.textContent = st.guests + '명, ' + nights() + '박 합계 ' + won(price()) + '입니다.';
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!nights()) {
        status.className = 'book__status is-error';
        status.textContent = st.inD ? '나가는 날을 먼저 골라 주세요.' : '들어오는 날과 나가는 날을 먼저 골라 주세요.';
        var fb = btnByKey[key(st.focus || firstOpen())]; if (fb) fb.focus();
        return;
      }
      status.className = 'book__status is-ok';
      status.textContent = short(st.inD) + '부터 ' + nights() + '박, ' + st.guests + '명, ' + won(price()) + '. 요청을 받았습니다. 시안이라 실제로 접수되지는 않습니다.';
    });
    two.addEventListener('change', render);
    render();
  }

  initHeader();
  initMenu();
  initHero();
  initReveal();
  initRail();
  initBooking();
  root.classList.add('is-ready');
})();
