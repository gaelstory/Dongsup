/* 무료 진단 신청 (PLAN-v2.md 4.5, 7). v1's form logic (validation, draft, error summary, honeypot, send paths,
   result screens) carried over with the v2 fields, section rules and the "담아 온 내용" band.
   The page needs site.js (Sondeol); without scripts the form shows every field and a note to call or e-mail. */
(function () {
  'use strict';
  var S = window.Sondeol;
  if (!S) return;
  var C = window.STUDIO_CONFIG || {};
  var $ = S.$, $$ = S.$$;

  var SERVICE = { total: '진단부터', homepage: '홈페이지', automation: '자동화 시스템', apps: '업무앱' };
  var PAGE = { total: '종합솔루션 페이지', homepage: '홈페이지 제작 페이지', automation: '자동화 시스템 페이지', apps: '업무앱 페이지' };
  var HP = { basic: '기본형(월 50,000원)', plus: '기능형(월 100,000원)', corp: '기업형(별도 견적)' };
  var DEMO = {
    'order-hub': '주문이 알아서 모이는 화면', 'statement-scan': '거래명세서 사진을 표로', 'reminder-flow': '예약 안내가 알아서 나가는 흐름',
    'owner-dashboard': '사장님 현황 화면', 'day-compare': '다시 짠 하루', 'field-app': '현장 접수 앱', 'stock-app': '재고 조회 앱',
    'approval-app': '결재 요청 앱', 'followup-board': '고객 관리 보드'
  };
  var DRAFT = 'sondeol:request-draft';

  /* ---------------------------------------------------------------- small helpers (from v1) */
  function phoneDigits(raw) {
    var d = String(raw || '').replace(/\D/g, '');
    if (d.indexOf('82') === 0) d = '0' + d.slice(2);
    if (d.indexOf('00') === 0) d = d.slice(1);
    var max = /^1[5-9]/.test(d) ? 8 : d.indexOf('02') === 0 ? 10 : d.indexOf('050') === 0 ? 12 : 11;
    return d.slice(0, max);
  }
  function phoneOk(d) { return /^1[5-9]\d{6}$/.test(d) || /^02\d{7,8}$/.test(d) || /^050\d{8,9}$/.test(d) || /^0[1-9]\d{8,9}$/.test(d); }
  function fmtPhone(d) {
    if (/^1[5-9]/.test(d)) return d.length <= 4 ? d : d.slice(0, 4) + '-' + d.slice(4, 8);
    if (d.indexOf('02') === 0) {
      if (d.length <= 2) return d;
      if (d.length <= 5) return d.slice(0, 2) + '-' + d.slice(2);
      if (d.length <= 9) return d.slice(0, 2) + '-' + d.slice(2, 5) + '-' + d.slice(5);
      return d.slice(0, 2) + '-' + d.slice(2, 6) + '-' + d.slice(6, 10);
    }
    if (d.indexOf('050') === 0) {
      if (d.length <= 4) return d;
      if (d.length <= 7) return d.slice(0, 4) + '-' + d.slice(4);
      if (d.length <= 11) return d.slice(0, 4) + '-' + d.slice(4, 7) + '-' + d.slice(7);
      return d.slice(0, 4) + '-' + d.slice(4, 8) + '-' + d.slice(8, 12);
    }
    if (d.length <= 3) return d;
    if (d.length <= 6) return d.slice(0, 3) + '-' + d.slice(3);
    if (d.length <= 10) return d.slice(0, 3) + '-' + d.slice(3, 6) + '-' + d.slice(6);
    return d.slice(0, 3) + '-' + d.slice(3, 7) + '-' + d.slice(7);
  }
  // long mailto/sms links break in some apps: keep the encoded text under max
  function fitEncoded(text, max, tail) {
    if (encodeURIComponent(text).length <= max) return text;
    var budget = max - encodeURIComponent(tail).length;
    var lo = 0, hi = text.length;
    while (lo < hi) {
      var mid = (lo + hi + 1) >> 1;
      var cut = text.slice(0, mid);
      var c = cut.charCodeAt(cut.length - 1);
      if (c >= 0xD800 && c <= 0xDBFF) cut = cut.slice(0, -1);
      if (encodeURIComponent(cut).length <= budget) lo = mid; else hi = mid - 1;
    }
    var out = text.slice(0, lo);
    var last = out.charCodeAt(out.length - 1);
    if (last >= 0xD800 && last <= 0xDBFF) out = out.slice(0, -1);
    return out + tail;
  }
  function hasJong(word) {
    var w = String(word).replace(/\s+$/, '');
    if (/\)$/.test(w)) w = w.replace(/\([^()]*\)$/, '');
    var ch = w.charCodeAt(w.length - 1);
    if (ch >= 0xAC00 && ch <= 0xD7A3) return (ch - 0xAC00) % 28;
    return /[136780lmnr]$/i.test(w) ? 1 : 0;
  }
  function withRo(word) {
    var j = hasJong(word);
    return word + (j === 0 || j === 8 ? '로' : '으로');
  }
  function trim1(n) { var s = (Math.round(n * 10) / 10).toFixed(1); return s.slice(-2) === '.0' ? s.slice(0, -2) : s; }
  function hoursText(h) { h = Number(h) || 0; return h < 1 ? Math.max(1, Math.round(h * 60)) + '분' : (h >= 100 ? Math.round(h) : trim1(h)) + '시간'; }
  function comma(n) { return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function calcShort(c) { return '사람 ' + c.people + '명, 하루 ' + trim1(c.hours) + '시간, 비율 ' + c.ratio + '%, 한 달 ' + hoursText(c.savedHours); }
  function calcLong(c) {
    return '사람 ' + c.people + '명, 하루 ' + trim1(c.hours) + '시간, 근무일 ' + c.days + '일, 비율 ' + c.ratio + '%, 한 시간 인건비 ' + comma(c.wage) + '원' +
      ' → 한 달 ' + hoursText(c.savedHours) + ', ' + comma(c.savedMoney) + '원 (가정에 따른 예상치)';
  }
  function stamp(iso) {
    var d = new Date(iso);
    var p = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  S.ready(function initRequest() {
    var form = $('[data-form]');
    if (!form) return;
    var E = form.elements;
    var surface = $('[data-surface]');
    var result = $('[data-result]');
    var summary = $('[data-summary]');
    var sendAlert = $('[data-send-alert]');
    var submitBtn = $('[data-submit]');
    var note = $('[data-form-note]');
    var emailReq = $('[data-email-req]');
    var msg = E.message;
    var msgCount = $('[data-msg-count]');
    var liked = $('[data-liked]');
    var likedCount = $('[data-liked-count]');
    var secHome = $('[data-section="homepage"]', form);
    var secSys = $('[data-section="system"]', form);
    var staff = $('[data-staff]', form);
    var program = $('[data-program]', form);
    var carried = $('[data-carried]', form);
    var carriedText = $('[data-carried-text]', form);
    var carriedList = $('[data-carried-list]', form);
    var reduced = function () { return S.reduced; };
    var behavior = function () { return reduced() ? 'auto' : 'smooth'; };
    var endpoint = function () { return String(C.FORM_ENDPOINT || '').trim(); };
    var SUBMIT_LABEL = endpoint() ? '신청서 보내기' : '신청서 완성하기';
    submitBtn.textContent = SUBMIT_LABEL;
    note.textContent = endpoint() ? '보내신 내용은 상담 목적으로만 사용합니다.' : '완성된 신청서를 메일이나 문자로 보내 주시는 방식입니다. 보내신 내용은 상담 목적으로만 사용합니다.';

    var radio = function (n) { var r = form.querySelector('input[name="' + n + '"]:checked'); return r ? r.value : ''; };
    var checked = function (n) { return $$('input[name="' + n + '"]:checked', form).map(function (i) { return i.value; }); };
    var replyBy = function () { return radio('replyBy') || '전화'; };
    var LABELS = { services: '어떤 도움이 필요하세요', name: '성함 또는 상호', phone: '연락처', email: '이메일', consent: '개인정보 수집·이용 동의' };
    var ORDER = ['services', 'name', 'phone', 'email', 'consent'];
    var dirty = {}, consentAt = null, sending = false, summaryKeys = [];
    var carry = { from: '', calc: null, demo: '' };   // shown in the band and written into the request text

    /* ---------- validation (v1) */
    var rules = {
      services: function () { return checked('services').length ? '' : '어떤 도움이 필요하신지 하나 이상 골라 주세요.'; },
      name: function () { var n = E.name.value.replace(/\s/g, '').length; return n >= 2 && n <= 40 ? '' : '성함이나 상호를 두 글자 이상 적어 주세요.'; },
      phone: function () { return phoneOk(phoneDigits(E.phone.value)) ? '' : '연락 가능한 전화번호를 적어 주세요.'; },
      email: function () {
        var v = E.email.value.trim();
        if (!v) return replyBy() === '이메일' ? '이메일로 답변을 원하시면 주소를 적어 주세요.' : '';
        return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(v) ? '' : '이메일 주소 형식을 확인해 주세요.';
      },
      consent: function () { return E.consent.checked ? '' : '상담을 위해 개인정보 수집·이용 동의가 필요합니다.'; }
    };
    function control(k) { return k === 'services' ? form.querySelector('input[name="services"]') : E[k]; }
    function setError(k, message) {
      var field = form.querySelector('[data-field="' + k + '"]');
      var c = control(k);
      var err = document.getElementById('f-' + k + '-err');
      if (message) {
        field.classList.add('is-invalid');
        if (k !== 'services') c.setAttribute('aria-invalid', 'true');
        err.textContent = message;
        err.hidden = false;
        if (k !== 'services') c.setAttribute('aria-describedby', err.id + (k === 'message' ? ' f-message-count' : ''));
      } else {
        field.classList.remove('is-invalid');
        c.removeAttribute('aria-invalid');
        if (k !== 'services') c.removeAttribute('aria-describedby');
        err.textContent = '';
        err.hidden = true;
        var at = summaryKeys.indexOf(k);
        if (at >= 0) { summaryKeys.splice(at, 1); renderSummary(false); }
      }
    }
    var isShowing = function (k) { return form.querySelector('[data-field="' + k + '"]').classList.contains('is-invalid'); };
    function check(k) { var m = rules[k](); setError(k, m); return m; }
    function recheckIfShowing(k) {
      if (!isShowing(k)) return;
      var m = rules[k]();
      if (!m) setError(k, '');
      else if (document.getElementById('f-' + k + '-err').textContent !== m) setError(k, m);
    }
    ['name', 'phone', 'email'].forEach(function (k) {
      E[k].addEventListener('input', function () { dirty[k] = true; recheckIfShowing(k); });
      E[k].addEventListener('blur', function () { if (dirty[k]) check(k); });
    });
    E.consent.addEventListener('change', function () { consentAt = E.consent.checked ? new Date() : null; check('consent'); });
    function syncEmailRequired() {
      var need = replyBy() === '이메일';
      emailReq.hidden = !need;
      if (need) E.email.setAttribute('aria-required', 'true'); else E.email.removeAttribute('aria-required');
    }
    $$('input[name="replyBy"]', form).forEach(function (r) {
      r.addEventListener('change', function () { syncEmailRequired(); if (isShowing('email') || dirty.email) check('email'); });
    });

    // phone: digits only, hyphens added as they type, caret kept in place (v1)
    var lastDigits = phoneDigits(E.phone.value);
    E.phone.addEventListener('input', function (e) {
      var inp = E.phone;
      if (/^\s*\+\d{0,2}\s*$/.test(inp.value)) { recheckIfShowing('phone'); return; }
      var pos = inp.selectionStart == null ? inp.value.length : inp.selectionStart;
      var d = phoneDigits(inp.value);
      var before = phoneDigits(inp.value.slice(0, pos)).length;
      if (e.inputType === 'deleteContentBackward' && d === lastDigits && before > 0) { d = d.slice(0, before - 1) + d.slice(before); before -= 1; }
      var f = fmtPhone(d);
      inp.value = f;
      lastDigits = d;
      var count = 0, p = 0;
      while (p < f.length && count < before) { if (/\d/.test(f.charAt(p))) count++; p++; }
      try { inp.setSelectionRange(p, p); } catch (err) { /* some inputs refuse */ }
      recheckIfShowing('phone');
    });
    E.users.addEventListener('input', function () { E.users.value = E.users.value.replace(/\D/g, '').slice(0, 4); });

    function autosize() { msg.style.height = 'auto'; msg.style.height = Math.max(140, msg.scrollHeight + 2) + 'px'; }
    msg.addEventListener('input', function () { msgCount.textContent = String(msg.value.length); autosize(); });
    var likedBoxes = $$('input[name="likedWorks"]', form);
    function updLiked() { var n = likedBoxes.filter(function (b) { return b.checked; }).length; likedCount.textContent = n ? n + '개 선택' : ''; }
    likedBoxes.forEach(function (b) { b.addEventListener('change', updLiked); });

    /* ---------- sections follow the services (7.1) */
    function syncSections() {
      var sv = checked('services');
      secHome.hidden = sv.indexOf('homepage') < 0;
      secSys.hidden = !sv.some(function (v) { return v === 'automation' || v === 'apps' || v === 'total'; });
      staff.hidden = sv.length > 0 && sv.every(function (v) { return v === 'homepage'; });
      program.hidden = !form.querySelector('[data-program-toggle]').checked;
      // the small-scale price follows the services: app alone 300,000원부터, a system 500,000원부터
      var appsOnly = sv.indexOf('apps') >= 0 && sv.indexOf('automation') < 0;
      var small = form.querySelector('input[name="scale"][data-key="small"]');
      if (small) {
        var smallText = '소규모로 시작(' + (appsOnly ? '300,000원부터' : '500,000원부터') + ')';
        small.value = smallText;
        var lab = small.parentNode.querySelector('.rq__label');
        if (lab) lab.textContent = smallText;
      }
    }
    $$('input[name="services"]', form).forEach(function (i) {
      i.addEventListener('change', function () { syncSections(); if (isShowing('services')) check('services'); });
    });
    form.querySelector('[data-program-toggle]').addEventListener('change', syncSections);

    /* ---------- draft kept for a reload, cleared once the request is received (v1) */
    var TEXT = ['name', 'phone', 'email', 'industry', 'staff', 'reference', 'painsEtc', 'program', 'users', 'timeline', 'message'];
    var RADIOS = ['replyBy', 'hpPlan', 'materials', 'scale'];
    var BOXES = ['services', 'likedWorks', 'features', 'pains', 'tools'];
    function save() {
      try {
        var d = { v: {}, r: {}, c: {}, carry: carry };
        TEXT.forEach(function (n) { d.v[n] = E[n].value; });
        RADIOS.forEach(function (n) { d.r[n] = radio(n); });
        BOXES.forEach(function (n) { d.c[n] = checked(n); });
        window.sessionStorage.setItem(DRAFT, JSON.stringify(d));
      } catch (err) { /* storage can be unavailable */ }
    }
    function clearDraft() { try { window.sessionStorage.removeItem(DRAFT); } catch (err) { /* ignore */ } }
    function restore() {
      var d;
      try { d = JSON.parse(window.sessionStorage.getItem(DRAFT) || 'null'); } catch (err) { d = null; }
      if (!d) return;
      TEXT.forEach(function (n) {
        var v = d.v && d.v[n];
        if (typeof v !== 'string') return;
        if (E[n].tagName === 'SELECT') { if ($$('option', E[n]).some(function (o) { return o.value === v; })) E[n].value = v; } else E[n].value = v;
      });
      Object.keys(d.r || {}).forEach(function (n) { $$('input[name="' + n + '"]', form).forEach(function (i) { if (i.value === d.r[n]) i.checked = true; }); });
      Object.keys(d.c || {}).forEach(function (n) { var vals = d.c[n] || []; $$('input[name="' + n + '"]', form).forEach(function (i) { i.checked = vals.indexOf(i.value) >= 0; }); });
      if (d.carry) carry = d.carry;
      lastDigits = phoneDigits(E.phone.value);
    }
    var saveTimer = 0;
    var queueSave = function () { clearTimeout(saveTimer); saveTimer = setTimeout(save, 300); };
    form.addEventListener('input', queueSave);
    form.addEventListener('change', queueSave);

    /* ---------- what the visitor carried in (7.2, 7.3) */
    var prefilled = [];   // inputs this page checked from the carried choices, undone by [지우기]
    function tick(input) { if (input && !input.checked) { input.checked = true; prefilled.push(input); } }
    function applyIntent(it) {
      (it.services || []).forEach(function (s) { tick(form.querySelector('input[name="services"][value="' + s + '"]')); });
      if (it.hpPlan) {
        var hp = form.querySelector('input[name="hpPlan"][data-key="' + it.hpPlan + '"]');
        if (hp && !hp.checked) { hp.checked = true; prefilled.push(hp); tick(form.querySelector('input[name="services"][value="homepage"]')); }
      }
      if (it.scale) {
        var sc = form.querySelector('input[name="scale"][data-key="' + it.scale + '"]');
        if (sc && !sc.checked) { sc.checked = true; prefilled.push(sc); }
      }
      (it.likedWorks || []).forEach(function (slug) {
        var b = form.querySelector('input[name="likedWorks"][data-slug="' + slug + '"]');
        if (b) { tick(b); liked.open = true; tick(form.querySelector('input[name="services"][value="homepage"]')); }
      });
      (it.pains || []).forEach(function (p) { tick(form.querySelector('input[name="pains"][value="' + p + '"]')); });
      if (it.from) carry.from = String(it.from);
      if (it.calc && typeof it.calc === 'object') carry.calc = it.calc;
      if (it.demo) carry.demo = String(it.demo);
    }
    function bandText(it) {
      var parts = [];
      var page = (carry.from || '').split('#')[0];
      if (page === 'demo') parts.push('체험 데모를 보고 오셨습니다.');
      else if (PAGE[page] && page !== 'request') parts.push(PAGE[page] + '에서 오셨습니다.');
      var picks = [];
      var sv = (it.services || []).filter(function (s) { return SERVICE[s]; });
      var named = sv.filter(function (s) { return s !== 'total'; });
      if (it.hpPlan && HP[it.hpPlan]) picks.push(HP[it.hpPlan]);
      if (it.scale) {
        var apps = sv.indexOf('apps') >= 0 && sv.indexOf('automation') < 0;
        picks.push(it.scale === 'large' ? (apps ? '대형 업무앱(별도 상담)' : '대형 관리 시스템(별도 상담)') : (apps ? '업무앱만 따로(300,000원부터)' : '소규모 시스템(500,000원부터)'));
      }
      if (!picks.length && named.length) picks.push(named.map(function (s) { return SERVICE[s]; }).join(', '));
      var works = (it.likedWorks || []).map(function (slug) { var b = form.querySelector('input[name="likedWorks"][data-slug="' + slug + '"]'); return b ? b.value : ''; }).filter(Boolean);
      if (works.length) picks.push('마음에 든 시안 ' + works.length + '개(' + works.join(', ') + ')');
      if ((it.pains || []).length) picks.push('줄이고 싶은 일 ' + it.pains.length + '가지');
      var extras = [];
      if (carry.calc) extras.push('계산 결과(' + calcShort(carry.calc) + ')');
      if (carry.demo && DEMO[carry.demo]) extras.push('보신 데모(' + DEMO[carry.demo] + ')');
      var items = picks.concat(extras);
      if (!items.length && sv.indexOf('total') >= 0) items.push('진단부터 받기');
      if (items.length) parts.push(extras.length ? '고르신 내용을 담았고, 신청서와 함께 보냅니다.' : '고르신 내용을 미리 담아 두었습니다.');
      return { text: parts.join(' '), items: items };
    }
    // the receipt: one line, then each carried item ticks on 120ms apart (CSS transition only)
    function showBand(it) {
      var b = bandText(it);
      carried.hidden = !b.text;
      carriedText.textContent = b.text;
      carriedList.textContent = '';
      carriedList.classList.remove('is-on');
      carriedList.hidden = !b.items.length;
      b.items.forEach(function (t, i) {
        var li = document.createElement('li');
        li.textContent = t;
        li.style.transitionDelay = (reduced() ? 0 : 120 * (i + 1)) + 'ms';
        carriedList.appendChild(li);
      });
      if (!carried.hidden) requestAnimationFrame(function () { requestAnimationFrame(function () { carriedList.classList.add('is-on'); }); });
    }
    $('[data-carried-clear]', form).addEventListener('click', function () {
      prefilled.forEach(function (i) {
        if (i.type === 'radio') {
          var def = form.querySelector('input[name="' + i.name + '"][data-key="unsure"]');
          if (def) def.checked = true; else i.checked = false;
        } else i.checked = false;
      });
      prefilled = [];
      carry = { from: '', calc: null, demo: '' };
      S.intent.clear();
      try { history.replaceState(null, '', location.pathname); } catch (err) { /* file:// or a sandbox */ }
      carried.hidden = true;
      syncSections();
      updLiked();
      save();
      form.querySelector('input[name="services"]').focus();
    });

    /* ---------- boot order: draft, then whatever was carried in */
    restore();
    var it = S.intent.get();
    if (!Object.keys(it).length) it = S.intent.fromUrl();
    if (Object.keys(it).length) applyIntent(it);
    var hasCarry = Object.keys(it).length || carry.calc || carry.demo;
    if (hasCarry) showBand(Object.keys(it).length ? it : { services: checked('services') });
    syncSections();
    syncEmailRequired();
    updLiked();
    msgCount.textContent = String(msg.value.length);
    if (msg.value) autosize();
    if ($$('input[name="likedWorks"]:checked', form).length) liked.open = true;
    $$('.seg', form).forEach(function (s) { var a = S.seg(s); if (a) a.refresh(); });

    /* ---------- summary of what to fix (v1) */
    function focusField(k) {
      var c = control(k);
      var field = c.closest('.rq__field, .rq__fs');
      field.scrollIntoView({ behavior: behavior(), block: 'center' });
      c.focus({ preventScroll: true });
    }
    function renderSummary(announce) {
      summary.textContent = '';
      if (!summaryKeys.length) { summary.hidden = true; return; }
      if (announce) summary.setAttribute('role', 'alert'); else summary.removeAttribute('role');
      var p = el('p', 'rq__summary-title', '확인이 필요한 항목이 ' + summaryKeys.length + '개 있습니다.');
      var ul = el('ul');
      summaryKeys.forEach(function (k) {
        var li = el('li');
        var a = el('a', null, LABELS[k]);
        a.href = '#' + control(k).id;
        if (k === 'services') a.href = '#form';
        a.addEventListener('click', function (ev) { ev.preventDefault(); focusField(k); });
        li.appendChild(a);
        ul.appendChild(li);
      });
      summary.hidden = false;
      summary.append(p, ul);
    }

    /* ---------- collect and compose (7.4, 7.5) */
    function collect() {
      var v = function (n) { return String(E[n] && E[n].value || '').trim(); };
      var now = new Date();
      var sv = checked('services');
      var home = !secHome.hidden, sys = !secSys.hidden;
      var tools = sys ? checked('tools').map(function (t) { return t === '쓰는 프로그램이 있어요' && v('program') ? '쓰는 프로그램: ' + v('program') : t; }) : [];
      return {
        name: v('name'),
        phone: fmtPhone(phoneDigits(v('phone'))),
        email: v('email'),
        replyBy: replyBy(),
        services: sv.map(function (s) { return SERVICE[s]; }),
        industry: v('industry'),
        staff: staff.hidden ? '' : v('staff'),
        hpPlan: home ? radio('hpPlan') : '',
        likedWorks: home ? checked('likedWorks') : [],
        reference: home ? v('reference') : '',
        features: home ? checked('features') : [],
        materials: home ? radio('materials') : '',
        pains: sys ? $$('input[name="pains"]:checked', form).map(function (i) { return i.closest('label').textContent.trim(); }) : [],
        painsEtc: sys ? v('painsEtc') : '',
        tools: tools,
        scale: sys ? radio('scale') : '',
        users: sys && v('users') ? v('users') + '명' : '',
        calc: carry.calc ? calcLong(carry.calc) : '',
        demo: carry.demo && DEMO[carry.demo] ? DEMO[carry.demo] : '',
        timeline: v('timeline'),
        message: v('message'),
        from: carry.from || '',
        consent: true,
        consentAt: (consentAt || now).toISOString(),
        submittedAt: now.toISOString(),
        page: window.location.href
      };
    }
    // compact drops unanswered lines, for mail and text bodies with a length limit
    function compose(d, compact) {
      var name = (C.name || '손덜');
      var lines = ['[' + name + ' 진단 신청] ' + (d.services.join(', ') || '(미선택)') + ' / ' + (d.name || '(미입력)')];
      var line = function (label, x, always) {
        var s = Array.isArray(x) ? x.join(', ') : x;
        if (s) lines.push(label + ': ' + s); else if (always && !compact) lines.push(label + ': (미입력)');
      };
      line('성함/상호', d.name, true);
      line('연락처', d.phone, true);
      line('이메일', d.email, true);
      line('답변 방법', d.replyBy, true);
      line('도움이 필요한 것', d.services, true);
      line('업종', d.industry, true);
      line('직원 수', d.staff);
      line('홈페이지 구성', d.hpPlan);
      line('마음에 든 시안', d.likedWorks);
      line('참고 사이트', d.reference);
      line('필요한 기능', d.features);
      line('준비된 자료', d.materials);
      line('줄이고 싶은 일', d.pains);
      line('그 밖의 일', d.painsEtc);
      line('지금 쓰는 도구', d.tools);
      line('규모', d.scale);
      line('함께 쓸 사람 수', d.users);
      line('계산 결과', d.calc);
      line('본 데모', d.demo);
      line('희망 시기', d.timeline, true);
      if (d.message) { lines.push('하고 싶은 이야기:'); lines.push(d.message); } else if (!compact) lines.push('하고 싶은 이야기: (미입력)');
      line('들어온 곳', d.from);
      lines.push('개인정보 수집·이용 동의: 동의함 (' + stamp(d.consentAt) + ')');
      return lines.join('\n');
    }

    /* ---------- copy helpers (v1) */
    function selectNode(node) { var r = document.createRange(); r.selectNodeContents(node); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); }
    function copyText(text, node) {
      var viaExec = function () {
        try { selectNode(node); if (document.execCommand && document.execCommand('copy')) { window.getSelection().removeAllRanges(); return true; } } catch (err) { /* manual */ }
        selectNode(node);
        return false;
      };
      if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(function () { return true; }, viaExec);
      return Promise.resolve(viaExec());
    }
    function flash(btn, label) {
      var orig = btn.getAttribute('data-label') || btn.textContent;
      btn.setAttribute('data-label', orig);
      btn.textContent = label;
      clearTimeout(btn._t);
      btn._t = setTimeout(function () { btn.textContent = orig; }, 1600);
    }

    /* ---------- result screens (v1, 7.4) */
    function swap(show, hide, after) {
      var h0 = surface.offsetHeight;
      hide.hidden = true;
      show.hidden = false;
      var h1 = surface.offsetHeight;
      if (!reduced() && surface.animate) {
        surface.style.overflow = 'hidden';
        var a = surface.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 300, easing: 'cubic-bezier(.23, 1, .32, 1)' });
        var done = function () { surface.style.overflow = ''; };
        a.finished.then(done, done);
        show.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 80, easing: 'ease-out', fill: 'backwards' });
      }
      if (after) after();
    }
    function showResult(type, data, text, failed) {
      var email = String(C.email || 'hello@example.com').trim();
      var kakao = S.kakaoUrl();
      var where = kakao ? '이메일이나 카카오톡으로' : '이메일로';
      var promise = C.replyPromise || '영업일 기준 24시간 안에';
      result.textContent = '';
      var title = el('h2', 'rq__rtitle', type === 'A' ? '신청서를 잘 받았습니다' : (failed ? '신청서를 직접 보내 주세요' : '신청서가 완성되었습니다. 이제 보내 주세요'));
      title.tabIndex = -1;
      var body = el('p', 'rq__rbody', type === 'A'
        ? promise + ' ' + withRo(data.replyBy) + ' 연락드리겠습니다. 급하시면 아래 연락처로 바로 말씀해 주세요.'
        : '아직 저희에게 전달되지 않았습니다. 아래 버튼으로 메일 앱을 열고 보내기까지 누르시면 끝납니다. 받는 대로 확인하고 ' + promise + ' 연락드립니다.');
      var pre = el('pre', 'rq__text', text);
      var copyBtn = el('button', type === 'A' ? 'btn btn--ghost' : 'btn btn--ghost', '복사하기');
      copyBtn.type = 'button';
      var hint = el('p', 'rq__copyhint', '신청서가 선택되었습니다. 길게 눌러 복사해 주세요');
      hint.hidden = true;
      copyBtn.addEventListener('click', function () {
        copyText(text, pre).then(function (ok) { if (ok) { hint.hidden = true; flash(copyBtn, '복사했습니다'); } else hint.hidden = false; });
      });
      result.append(title, body);
      if (type === 'B') {
        var send = el('div', 'rq__send');
        var steps = el('ol', 'rq__steps');
        steps.append(el('li', null, '[메일 앱으로 보내기]를 누르면 신청서가 담긴 메일이 열립니다.'), el('li', null, '메일 앱에서 보내기를 누르면 신청이 끝납니다.'));
        var row = el('p', 'rq__addr');
        var addr = el('span', null, email);
        var addrBtn = el('button', 'btn btn--quiet btn--sm', '주소 복사');
        addrBtn.type = 'button';
        addrBtn.addEventListener('click', function () { copyText(email, addr).then(function (ok) { flash(addrBtn, ok ? '복사했습니다' : '주소를 길게 눌러 복사해 주세요'); }); });
        row.append(addr, addrBtn);
        var short = compose(data, true);
        var actions = el('div', 'btn-row');
        var mail = el('a', 'btn btn--primary btn--lg rq__mail', '메일 앱으로 보내기');
        mail.href = 'mailto:' + email + '?subject=' + encodeURIComponent('무료 진단 신청 (' + (data.name || '') + ')') + '&body=' +
          encodeURIComponent(fitEncoded(short.replace(/\n/g, '\r\n'), 1800, '\r\n\r\n(길어서 일부만 담겼습니다. 화면의 신청서를 복사해 붙여 넣어 주세요.)'));
        actions.appendChild(mail);
        var phoneNum = String(C.phone || '').replace(/[^\d+]/g, '');
        if (phoneNum && window.matchMedia('(pointer: coarse)').matches) {
          var sms = el('a', 'btn btn--ghost', '문자로 보내기');
          sms.href = 'sms:' + phoneNum + '?&body=' + encodeURIComponent(fitEncoded(short, 1500, '\n(이하 생략)'));
          actions.appendChild(sms);
        }
        actions.appendChild(copyBtn);
        var how = el('p', 'rq__how', '앱이 열리지 않으면 [복사하기]로 신청서를 복사해 ' + where + ' 보내 주세요.');
        row.prepend(el('span', 'rq__addr-k', '보낼 곳'));
        send.append(steps, actions, hint, row, how);
        if (kakao) {
          var k = el('a', 'btn btn--ghost', '카카오톡으로 상담하기');
          k.href = kakao;
          send.appendChild(k);
        }
        result.append(send, pre);
        var edit = el('button', 'btn btn--quiet', '내용 고치기');
        edit.type = 'button';
        edit.addEventListener('click', function () { backToForm(); });
        result.appendChild(edit);
      } else {
        result.appendChild(pre);
        var actionsA = el('div', 'btn-row');
        actionsA.append(copyBtn, hint);
        result.appendChild(actionsA);
        var contact = el('p', 'rq__contactline');
        var em = el('span', null, email);
        var ph = el('a', 'link', C.phone || '010-0000-0000');
        ph.href = 'tel:' + String(C.phone || '').replace(/[^\d+]/g, '');
        contact.append('이메일 ', em, ', 전화 ', ph);
        result.appendChild(contact);
      }
      swap(result, form, function () {
        title.focus({ preventScroll: true });
        surface.scrollIntoView({ behavior: behavior(), block: 'start' });
      });
      if (type === 'A') { clearDraft(); S.intent.clear(); }
    }
    function backToForm() {
      sendAlert.hidden = true;
      swap(form, result, function () { surface.scrollIntoView({ behavior: behavior(), block: 'start' }); E.name.focus({ preventScroll: true }); });
    }
    function setSending(on) {
      sending = on;
      submitBtn.disabled = on;
      submitBtn.setAttribute('aria-busy', String(on));
      submitBtn.textContent = on ? '보내는 중…' : SUBMIT_LABEL;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (sending) return;
      sendAlert.hidden = true;
      var errs = ORDER.filter(function (k) { return check(k); });
      if (errs.length) {
        // P-1: the summary comes into view below the header first; focus then goes to the first field without a jump
        summaryKeys = errs.slice();
        renderSummary(true);
        summary.scrollIntoView({ behavior: behavior(), block: 'start' });
        control(errs[0]).focus({ preventScroll: true });
        return;
      }
      summaryKeys = [];
      renderSummary(false);
      var data = collect();
      var text = compose(data);
      if (E.company_site.value) { showResult('A', data, text); return; }   // honeypot filled: look done, send nothing
      var url = endpoint();
      if (!url) { showResult('B', data, text); return; }
      setSending(true);
      var ctrl = 'AbortController' in window ? new AbortController() : null;
      var t = setTimeout(function () { if (ctrl) ctrl.abort(); }, 10000);
      var asForm = String(C.FORM_ENDPOINT_FORMAT || 'json').toLowerCase() === 'form';
      var headers = { Accept: 'application/json' };
      var payload;
      if (asForm) {
        payload = new URLSearchParams();
        Object.keys(data).forEach(function (k) { payload.append(k, Array.isArray(data[k]) ? data[k].join(', ') : String(data[k])); });
      } else {
        headers['Content-Type'] = 'application/json';
        payload = JSON.stringify(data);
      }
      fetch(url, { method: 'POST', headers: headers, body: payload, signal: ctrl ? ctrl.signal : undefined }).then(function (res) {
        clearTimeout(t);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        setSending(false);
        showResult('A', data, text);
      }).catch(function () {
        clearTimeout(t);
        setSending(false);
        sendAlert.textContent = '전송에 실패했습니다. 아래 버튼으로 메일 앱을 열거나, 신청서를 복사해 ' + (S.kakaoUrl() ? '이메일이나 카카오톡으로' : '이메일로') + ' 보내 주시면 바로 확인하겠습니다.';
        sendAlert.hidden = false;
        showResult('B', data, text, true);
      });
    });
    S.requestForm = { collect: collect, compose: compose };
  });
})();
