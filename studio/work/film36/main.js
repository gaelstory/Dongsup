// 서른여섯 사진관: header, menu, hero slider, reveal, film-strip rail, booking form.
(() => {
  'use strict';
  const root = document.documentElement;
  const isShot = root.classList.contains('is-shot');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const hero = { hold() {} };

  // Header turns solid once the hero (minus the bar) has scrolled away. Sentinel + IO, no scroll handler.
  function initHeader() {
    const top = $('.top'), end = $('.hero__end');
    if (isShot || !end || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(([en]) => {
      top.classList.toggle('is-solid', !en.isIntersecting && en.boundingClientRect.top < 0);
    }).observe(end);
  }

  // Phone menu: full-screen panel, page locked, everything else inert, Esc closes.
  function initMenu() {
    const top = $('.top'), btn = $('.menu-btn'), nav = $('#site-nav');
    const wide = matchMedia('(min-width: 1000px)');
    const body = document.body;
    let open = false, y = 0;
    const others = () => Array.from(body.children).filter((el) => el !== top && el.tagName !== 'SCRIPT');
    function set(v, focusBtn) {
      if (v === open) return;
      open = v;
      btn.setAttribute('aria-expanded', String(v));
      btn.setAttribute('aria-label', v ? '메뉴 닫기' : '메뉴 열기');
      top.classList.toggle('is-open', v);
      others().forEach((el) => { el.inert = v; });
      hero.hold('menu', v);
      if (v) {
        y = window.scrollY;
        body.style.cssText = 'position:fixed;top:' + -y + 'px;left:0;right:0';
        const first = $('a', nav);
        if (first) first.focus({ preventScroll: true });
      } else {
        body.style.cssText = '';
        window.scrollTo({ top: y, behavior: 'instant' });
        if (focusBtn) btn.focus();
      }
    }
    btn.addEventListener('click', () => set(!open, true));
    nav.addEventListener('click', (e) => { if (open && e.target.closest('a')) set(false, false); });
    document.addEventListener('keydown', (e) => {
      if (open && e.key === 'Escape') { e.preventDefault(); set(false, true); }
    });
    wide.addEventListener('change', () => { if (wide.matches) set(false, false); });
  }

  // Hero: 3 frames, 6s apart, 1.8s crossfade (incoming frame fades in on top), Ken Burns in CSS.
  function initHero() {
    const sec = $('.hero');
    if (!sec) return;
    const slides = $$('.hero__slide', sec);
    const now = $('.hero__now', sec), edgeN = $('.edge__n', sec), leak = $('.fx--leak', sec);
    const pauseBtn = $('.hero__pause', sec), ctrl = $('.hero__ctrl', sec);
    const holds = new Set();
    let i = 0, timer = 0, prevTimer = 0, filled = false;
    let userPaused = reduced || isShot;

    function fill() {
      if (filled || isShot) return;
      filled = true;
      slides.forEach((s) => {
        const im = $('img', s);
        if (im && im.dataset.srcset) { im.srcset = im.dataset.srcset; delete im.dataset.srcset; }
      });
    }
    if (!isShot) {
      const first = $('img', slides[0]);
      const later = () => setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(fill, { timeout: 2000 }) : fill()), 1200);
      if (first.complete) later();
      else { first.addEventListener('load', later, { once: true }); first.addEventListener('error', later, { once: true }); }
    }

    function label() {
      pauseBtn.setAttribute('aria-label', userPaused ? '사진 자동 넘김 켜기' : '사진 자동 넘김 멈추기');
      sec.classList.toggle('is-paused', userPaused);
    }
    function schedule() {
      clearTimeout(timer);
      sec.classList.toggle('is-held', holds.size > 0);
      if (!userPaused && !holds.size) timer = setTimeout(() => { go(i + 1); schedule(); }, 6000);
    }
    function go(n) {
      n = (n + slides.length) % slides.length;
      if (n === i) return;
      fill();
      const from = slides[i], to = slides[n];
      slides.forEach((s) => { if (s !== from) s.classList.remove('is-prev'); });
      from.classList.remove('is-on');
      from.classList.add('is-prev');
      from.setAttribute('aria-hidden', 'true');
      to.classList.add('is-on');
      to.removeAttribute('aria-hidden');
      clearTimeout(prevTimer);
      prevTimer = setTimeout(() => from.classList.remove('is-prev'), reduced ? 0 : 1850);
      i = n;
      now.textContent = String(n + 1).padStart(2, '0');
      edgeN.textContent = n + 1 + 'A';
      sec.dataset.slide = String(n + 1);
      if (!reduced) { leak.classList.remove('is-flash'); void leak.offsetWidth; leak.classList.add('is-flash'); }
    }

    $('.hero__prev', sec).addEventListener('click', () => { go(i - 1); schedule(); });
    $('.hero__next', sec).addEventListener('click', () => { go(i + 1); schedule(); });
    pauseBtn.addEventListener('click', () => { userPaused = !userPaused; label(); schedule(); });

    // Swipe: only a clearly horizontal stroke changes the frame; vertical strokes stay with the browser.
    let sx = null, sy = 0;
    sec.addEventListener('pointerdown', (e) => {
      sx = e.pointerType === 'mouse' || e.target.closest('button, a') ? null : e.clientX;
      sy = e.clientY;
    });
    sec.addEventListener('pointerup', (e) => {
      if (sx === null) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      sx = null;
      if (Math.abs(dx) >= 48 && Math.abs(dx) > 1.5 * Math.abs(dy)) { go(i + (dx < 0 ? 1 : -1)); schedule(); }
    });
    sec.addEventListener('pointercancel', () => { sx = null; });

    hero.hold = (k, on) => { if (on) holds.add(k); else holds.delete(k); schedule(); };
    document.addEventListener('visibilitychange', () => hero.hold('hidden', document.hidden));
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([en]) => hero.hold('off', !en.isIntersecting)).observe(sec);
    }
    const keyFocus = () => { try { return !!ctrl.querySelector(':focus-visible'); } catch (err) { return false; } };
    ctrl.addEventListener('focusin', () => hero.hold('focus', keyFocus()));
    ctrl.addEventListener('focusout', (e) => { if (!ctrl.contains(e.relatedTarget)) hero.hold('focus', false); });
    label();
    schedule();
  }

  // Scroll reveal, once, small stagger among siblings.
  function initReveal() {
    const els = $$('.rv');
    if (isShot || reduced || !('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('is-in')); return; }
    els.forEach((el) => {
      const sibs = Array.from(el.parentElement.children).filter((c) => c.classList.contains('rv'));
      const k = Math.min(sibs.indexOf(el), 3);
      if (k > 0) el.style.transitionDelay = k * 80 + 'ms';
    });
    const io = new IntersectionObserver((ens) => ens.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    }), { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    els.forEach((el) => io.observe(el));
  }

  // Film-strip rail: native scroll + snap, progress line, buttons, mouse drag (touch stays native).
  function initRail() {
    const rail = $('.rail');
    if (!rail) return;
    const bar = $('.rail-nav__bar'), prev = $('.rail-prev'), next = $('.rail-next');
    let raf = 0;
    function update() {
      raf = 0;
      const max = rail.scrollWidth - rail.clientWidth;
      const p = max > 0 ? rail.scrollLeft / max : 1;
      bar.style.transform = 'scaleX(' + Math.max(0.2, Math.min(1, p)).toFixed(4) + ')';
      prev.disabled = rail.scrollLeft <= 2;
      next.disabled = rail.scrollLeft >= max - 2;
    }
    const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
    rail.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    function step(d) {
      const cards = $$('.cut', rail);
      const w = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : rail.clientWidth;
      rail.scrollBy({ left: d * w, behavior: reduced ? 'auto' : 'smooth' });
    }
    prev.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));

    let down = false, moved = false, startX = 0, startL = 0;
    rail.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false; startX = e.clientX; startL = rail.scrollLeft;
    });
    window.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 5) { moved = true; rail.classList.add('is-drag'); }
      if (moved) rail.scrollLeft = startL - dx;
    });
    window.addEventListener('pointerup', () => {
      if (!down) return;
      down = false;
      if (moved) {
        // let snap pick the nearest frame from where the drag ended
        const l = rail.scrollLeft;
        rail.classList.remove('is-drag');
        rail.scrollLeft = l;
      }
    });
    rail.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    rail.addEventListener('dragstart', (e) => e.preventDefault());
    update();
  }

  // Booking form: validate in place, show an in-page result.
  function initForm() {
    const form = $('.form'), done = $('.form__done');
    if (!form) return;
    const name = $('#f-name'), tel = $('#f-tel'), plan = $('#f-plan'), date = $('#f-date');
    const t = new Date();
    date.min = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
    function check(el, ok, msg) {
      const err = document.getElementById(el.getAttribute('aria-describedby'));
      el.setAttribute('aria-invalid', String(!ok));
      if (msg) err.textContent = msg;
      err.hidden = ok;
      return ok;
    }
    function validate(el) {
      if (el === name) return check(name, name.value.trim().length > 0);
      if (el === tel) return check(tel, tel.value.replace(/\D/g, '').length >= 9);
      if (!date.value) return check(date, false, '촬영하고 싶은 날을 골라 주세요.');
      if (date.value < date.min) return check(date, false, '지난 날짜는 고를 수 없어요.');
      const p = date.value.split('-');
      if (new Date(+p[0], +p[1] - 1, +p[2]).getDay() === 1) return check(date, false, '월요일은 쉬는 날이에요. 다른 날을 골라 주세요.');
      return check(date, true);
    }
    [name, tel, date].forEach((el) => {
      const again = () => { if (el.getAttribute('aria-invalid') === 'true') validate(el); };
      el.addEventListener('input', again);
      el.addEventListener('change', again);
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const bad = [name, tel, date].filter((el) => !validate(el));
      if (bad.length) { bad[0].focus(); return; }
      const d = date.value.split('-');
      const msg = document.createElement('p');
      msg.className = 'form__msg';
      msg.textContent = '요청을 받았어요. 시안이라 실제로 접수되지는 않습니다.';
      const sum = document.createElement('p');
      sum.className = 'form__sum';
      sum.textContent = name.value.trim() + '님 · ' + +d[1] + '월 ' + +d[2] + '일 · ' + plan.options[plan.selectedIndex].text.split(',')[0];
      done.replaceChildren(msg, sum);
      form.hidden = true;
      done.focus();
    });
  }

  [initHeader, initMenu, initHero, initReveal, initRail, initForm].forEach((fn) => {
    try { fn(); } catch (err) { /* keep the rest of the page working */ }
  });
  root.classList.add('is-ready');
})();
