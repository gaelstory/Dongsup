/* 손덜 calculator (PLAN-v2.md 6.2). One template, two uses:
   - in the browser, Sondeol.calc.mount(el) renders it into [data-calc] and wires the inputs
     (site.js mounts every [data-calc] automatically);
   - tools/sync-shell.mjs renders the same template with the default values between
     <!-- shell:calc:start --> and <!-- shell:calc:end --> so the page reads without scripts.
   <div class="calc" data-calc data-variant="full|compact" [data-service="automation|apps"]> */
(function (factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined' && window.document) {
    var S = window.Sondeol = window.Sondeol || {};
    S.calc = S.calc || {};
    S.calc.mount = api.mount;
    S.calc.compute = api.compute;
    S.calc.render = api.render;
    S.calc.DEFAULTS = api.DEFAULTS;
  }
})(function () {
  'use strict';

  var FIELDS = {
    people: { label: '반복 업무를 하는 사람', unit: '명', min: 1, max: 50, step: 1, value: 5, by: '1명' },
    hours: { label: '한 사람이 하루에 반복 업무에 쓰는 시간', unit: '시간', min: 0.5, max: 8, step: 0.5, value: 3, by: '30분' },
    days: { label: '한 달 근무일', unit: '일', min: 1, max: 31, step: 1, value: 22, by: '하루' },
    ratio: { label: '줄일 수 있다고 가정하는 비율', unit: '%', min: 10, max: 80, step: 10, value: 50, by: '10%',
      picks: [[30, '조심스럽게 30%'], [50, '보통 50%'], [70, '넉넉하게 70%']] },
    wage: { label: '한 시간 인건비(직접 정하세요)', unit: '원', min: 5000, max: 100000, step: 1000, value: 15000, by: '1,000원', comma: true },
    cost: { label: '제작비', unit: '원', min: 0, max: 50000000, step: 50000, value: 500000, by: '50,000원', comma: true, noRange: true },
    monthly: { label: '운영 월 요금', unit: '원', min: 0, max: 5000000, step: 10000, value: 50000, by: '10,000원', comma: true, noRange: true }
  };
  var VARIANTS = {
    full: { inputs: ['people', 'hours', 'days', 'ratio', 'wage'], figs: ['saved', 'persons', 'money'], assume: [0, 1, 2, 3], formula: [0, 1, 2, 3], cost: true },
    compact: { inputs: ['people', 'hours', 'ratio'], figs: ['saved', 'money'], assume: [0, 1], formula: [0, 1, 3], cost: false }
  };
  var ASSUME = [
    '예상치이며 실제 결과는 업무에 따라 다릅니다.',
    '"줄일 수 있다고 가정하는 비율"은 직접 고르신 값이고, 저희가 약속하는 수치가 아닙니다.',
    '사람이 확인하는 시간, 새 방식에 익숙해지는 시간은 넣지 않았습니다.',
    '실제로 얼마나 줄일 수 있는지는 무료 진단에서 지금 하시는 일을 보고 말씀드립니다.'
  ];
  var DEFAULTS = {};
  Object.keys(FIELDS).forEach(function (k) { DEFAULTS[k] = FIELDS[k].value; });

  /* ---------------------------------------------------------------- numbers */
  function comma(n) {
    var s = String(Math.round(Math.abs(n)));
    return (n < 0 ? '-' : '') + s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function trim1(n) { var s = (Math.round(n * 10) / 10).toFixed(1); return s.slice(-2) === '.0' ? s.slice(0, -2) : s; }
  function plain(k, v) { var f = FIELDS[k]; return f.comma ? comma(v) : trim1(v); }
  function compute(v) {
    var monthHours = v.people * v.hours * v.days;
    var savedHours = monthHours * v.ratio / 100;
    var persons = savedHours / (8 * v.days);
    var savedMoney = Math.round(savedHours * v.wage);
    var net = savedMoney - v.monthly;
    return {
      monthHours: monthHours,
      savedHours: savedHours,
      persons: persons,
      savedMoney: savedMoney,
      months: net > 0 ? Math.max(1, Math.ceil(v.cost / net)) : null
    };
  }
  // 1시간 미만은 분으로 (0.05시간은 "3분")
  function hoursParts(h) {
    if (h < 1) { var m = Math.max(1, Math.round(h * 60)); return { num: String(m), unit: '분', text: m + '분' }; }
    var n = h >= 100 ? comma(h) : trim1(h);
    return { num: n, unit: '시간', text: n + '시간' };
  }
  function personParts(p) {
    if (p < 0.1) return { pre: '', num: '0.1', unit: '명 미만', text: '0.1명 미만' };
    var n = trim1(p);
    return { pre: '약', num: n, unit: '명', text: '약 ' + n + '명' };
  }
  function figures(v, r) {
    var h = hoursParts(r.savedHours);
    var p = personParts(r.persons);
    return {
      saved: { pre: '한 달', num: h.num, unit: h.unit, text: '한 달 ' + h.text, value: r.savedHours, cap: '다른 일에 쓸 수 있게 되는 시간' },
      persons: { pre: p.pre, num: p.num, unit: p.unit, text: p.text, value: r.persons, cap: '한 사람이 한 달 내내 일하는 시간으로 치면' },
      money: { pre: '', num: comma(r.savedMoney), unit: '원', text: comma(r.savedMoney) + '원', value: r.savedMoney, cap: '그 시간의 인건비(한 달)' }
    };
  }
  function formulaLines(v, r) {
    var mh = hoursParts(r.monthHours).text, sh = hoursParts(r.savedHours).text;
    return [
      ['지금 반복 업무에 쓰는 시간 = 사람 × 하루 시간 × 근무일', v.people + '명 × ' + trim1(v.hours) + '시간 × ' + v.days + '일 = <b>' + mh + '</b>'],
      ['줄어드는 시간 = 위 시간 × 비율', mh + ' × ' + v.ratio + '% = <b>' + sh + '</b>'],
      ['사람으로 치면 = 줄어드는 시간 ÷ (8시간 × 근무일)', sh + ' ÷ (8시간 × ' + v.days + '일) = <b>' + personParts(r.persons).text + '</b>이 한 달 내내 일하는 시간'],
      ['돈으로 치면 = 줄어드는 시간 × 한 시간 인건비', sh + ' × ' + comma(v.wage) + '원 = <b>' + comma(r.savedMoney) + '원</b>']
    ];
  }
  function verdict(r) {
    return r.months
      ? '입력하신 가정대로라면 약 <b>' + r.months + '개월</b> 뒤에 줄어든 시간의 값이 들인 비용을 넘습니다.'
      : '이 가정에서는 줄어드는 시간의 값이 운영 비용보다 작습니다. 이런 경우에는 만들지 않는 편이 낫다고 말씀드립니다.';
  }
  function summary(variant, f) {
    return variant === 'full'
      ? '다른 일에 쓸 수 있게 되는 시간은 ' + f.saved.text + ', 사람으로 치면 ' + f.persons.text + ', 그 시간의 인건비는 ' + f.money.text + '입니다.'
      : '다른 일에 쓸 수 있게 되는 시간은 ' + f.saved.text + ', 그 시간의 인건비는 ' + f.money.text + '입니다.';
  }

  /* ---------------------------------------------------------------- template */
  var MINUS = '<svg viewBox="0 0 18 18" aria-hidden="true" focusable="false"><path d="M4 9h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var PLUS = '<svg viewBox="0 0 18 18" aria-hidden="true" focusable="false"><path d="M4 9h10M9 4v10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var CHEVRON = '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><path d="M5 7.5l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function attr(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/</g, '&lt;'); }
  function field(k, v, id) {
    var f = FIELDS[k];
    var val = v[k];
    var html = '<div class="calc__field" data-field="' + k + '">' +
      '<label class="calc__label" for="' + id + k + '">' + f.label + '</label>' +
      '<div class="calc__control">' +
      '<button class="calc__step" type="button" data-step="-1" aria-label="' + attr(f.label + ' ' + f.by + ' 줄이기') + '"' + (val <= f.min ? ' disabled' : '') + '>' + MINUS + '</button>' +
      '<span class="calc__box"><input class="calc__input" id="' + id + k + '" type="text" inputmode="' + (f.step % 1 ? 'decimal' : 'numeric') + '" autocomplete="off" value="' + plain(k, val) + '" data-in="' + k + '"><span class="calc__unit" aria-hidden="true">' + f.unit + '</span></span>' +
      '<button class="calc__step" type="button" data-step="1" aria-label="' + attr(f.label + ' ' + f.by + ' 늘리기') + '"' + (val >= f.max ? ' disabled' : '') + '>' + PLUS + '</button>' +
      '</div>';
    if (!f.noRange) {
      html += '<input class="calc__range" type="range" min="' + f.min + '" max="' + f.max + '" step="' + f.step + '" value="' + val + '" data-range="' + k + '" aria-label="' + attr(f.label + ' (밀어서 고르기)') + '" aria-valuetext="' + plain(k, val) + f.unit + '">' +
        '<div class="calc__ends" aria-hidden="true"><span>' + plain(k, f.min) + f.unit + '</span><span>' + plain(k, f.max) + f.unit + '</span></div>';
    }
    if (f.picks) {
      html += '<div class="calc__picks" role="group" aria-label="빠른 선택">' + f.picks.map(function (p) {
        return '<button class="calc__pick" type="button" data-pick="' + p[0] + '" aria-pressed="' + (p[0] === val) + '">' + p[1] + '</button>';
      }).join('') + '</div>';
    }
    return html + '</div>';
  }
  function fig(name, f) {
    var x = f[name];
    return '<div class="calc__fig" data-fig="' + name + '">' +
      '<p class="calc__val">' + (x.pre ? '<span class="calc__affix" data-part="pre">' + x.pre + '</span>' : '<span class="calc__affix" data-part="pre" hidden></span>') +
      '<span class="calc__num" data-part="num">' + x.num + '</span><span class="calc__affix" data-part="unit">' + x.unit + '</span></p>' +
      '<p class="calc__cap">' + x.cap + '</p></div>';
  }
  function intentJSON(variant, service, v, r) {
    return JSON.stringify({
      services: [service || 'total'],
      calc: { people: v.people, hours: v.hours, days: v.days, ratio: v.ratio, wage: v.wage,
        monthHours: Math.round(r.monthHours * 100) / 100, savedHours: Math.round(r.savedHours * 100) / 100, savedMoney: r.savedMoney }
    });
  }
  // render(variant, { service, root, id, values }) -> HTML string
  function render(variant, o) {
    o = o || {};
    variant = VARIANTS[variant] ? variant : 'full';
    var V = VARIANTS[variant];
    var v = {};
    Object.keys(DEFAULTS).forEach(function (k) { v[k] = o.values && o.values[k] != null ? o.values[k] : DEFAULTS[k]; });
    var r = compute(v);
    var f = figures(v, r);
    var id = o.id || 'calc0-';
    var rootPath = o.root || '';
    var lines = formulaLines(v, r);
    var formulaBlock = '<div class="calc__block"><h3 class="calc__block-title">계산식</h3><ol class="calc__lines" data-calc-formula>' +
      V.formula.map(function (i) { return '<li>' + lines[i][0] + '<br><span>' + lines[i][1] + '</span></li>'; }).join('') + '</ol></div>';
    var form = '<form class="calc__inputs" data-calc-form novalidate aria-label="계산에 넣을 숫자">' +
      V.inputs.map(function (k) { return field(k, v, id); }).join('') + '</form>';
    // compact: the formula sits under its three inputs, so the two columns stay even
    var html = (variant === 'compact' ? '<div class="calc__side">' + form + formulaBlock + '</div>' : form) +
      '<div class="calc__out">' +
      '<div class="calc__result" data-calc-result>' +
      '<p class="calc__head"><span class="tag-ex">예시</span><span>넣으신 숫자와 가정으로 계산한 값입니다</span></p>' +
      '<div class="calc__figs">' + V.figs.map(function (n) { return fig(n, f); }).join('') + '</div>' +
      '<p class="visually-hidden" aria-live="polite" data-calc-live></p>' +
      '<p class="calc__theme"><strong>손이 덜 가면, 더 많은 일을 할 수 있습니다.</strong> 이 시간에 무엇을 하실지는 사장님이 정합니다.</p>' +
      '<a class="btn btn--on-stage btn--lg" href="' + rootPath + 'request/index.html" data-calc-cta data-intent=\'' + attr(intentJSON(variant, o.service, v, r)) + '\'><span class="calc__long">계산 </span>결과 담아 <span class="calc__long">무료 </span>진단 신청</a>' +
      '</div>' +
      (variant === 'compact' ? '' : formulaBlock) +
      '<div class="calc__block"><h3 class="calc__block-title">이 계산이 가정한 것</h3><ol class="calc__lines">' +
      V.assume.map(function (i) { return '<li>' + ASSUME[i] + '</li>'; }).join('') + '</ol></div>';
    if (V.cost) {
      html += '<details class="calc__cost"><summary>비용과 견주어 보기' + CHEVRON + '</summary><div class="calc__cost-body">' +
        '<div class="calc__cost-inputs">' + field('cost', v, id) + field('monthly', v, id) + '</div>' +
        '<p class="calc__rule">달수 = 올림(제작비 ÷ (돈으로 친 값 − 운영 월 요금))</p>' +
        '<p class="calc__verdict" data-calc-verdict>' + verdict(r) + '</p>' +
        '<p class="note">제작비와 운영 요금은 범위에 따라 달라지며, 정확한 금액은 견적서에 적습니다. 금액은 부가세 별도입니다.</p>' +
        '</div></details>';
    } else {
      html += '<a class="btn btn--quiet calc__more" href="' + rootPath + 'index.html#calc">자세히 계산하기</a>';
    }
    html += '</div>';
    if (variant === 'full') {
      html += '<button class="calc__dock" type="button" data-calc-dock hidden><span data-calc-dock-text>' + f.saved.text + ', ' + f.money.text + '</span><span>결과 보기</span></button>';
    }
    return html;
  }

  /* ---------------------------------------------------------------- browser */
  function mount(el) {
    if (!el || typeof document === 'undefined') return null;
    if (el._calc) return el._calc;
    var S = window.Sondeol || {};
    var variant = VARIANTS[el.getAttribute('data-variant')] ? el.getAttribute('data-variant') : 'full';
    var service = el.getAttribute('data-service') || 'total';
    var all = Array.prototype.slice.call(document.querySelectorAll('[data-calc]'));
    var id = 'calc' + Math.max(0, all.indexOf(el)) + '-';
    var logo = document.querySelector('.site-header .logo[href]');
    var rootPath = logo ? logo.getAttribute('href').replace(/index\.html$/, '') : (S.url ? S.url('') : '');
    var v = {};
    Object.keys(DEFAULTS).forEach(function (k) { v[k] = DEFAULTS[k]; });
    el.innerHTML = render(variant, { service: service, root: rootPath, id: id, values: v });
    el.classList.add('calc', 'calc--' + variant);

    var q = function (s) { return el.querySelector(s); };
    var qa = function (s) { return Array.prototype.slice.call(el.querySelectorAll(s)); };
    var reduced = function () { return !!S.reduced; };
    var live = q('[data-calc-live]');
    var cta = q('[data-calc-cta]');
    var formula = q('[data-calc-formula]');
    var verdictEl = q('[data-calc-verdict]');
    var dock = q('[data-calc-dock]');
    var dockText = q('[data-calc-dock-text]');
    var result = q('[data-calc-result]');
    var V = VARIANTS[variant];
    var shown = {};
    var liveTimer = 0;

    function roll(node, from, to, fmt) {
      if (node._roll) cancelAnimationFrame(node._roll);
      if (reduced() || from === to || !isFinite(from) || !window.requestAnimationFrame) { node.textContent = fmt(to); return; }
      var t0 = performance.now();
      var step = function (now) {
        var p = Math.min(1, (now - t0) / 300);
        var e = 1 - Math.pow(1 - p, 3);
        node.textContent = fmt(from + (to - from) * e);
        node._roll = p < 1 ? requestAnimationFrame(step) : 0;
      };
      node._roll = requestAnimationFrame(step);
    }
    function paint(fromInput) {
      var r = compute(v);
      var f = figures(v, r);
      V.figs.forEach(function (name) {
        var box = q('[data-fig="' + name + '"]');
        var x = f[name];
        var pre = box.querySelector('[data-part="pre"]');
        var unit = box.querySelector('[data-part="unit"]');
        var num = box.querySelector('[data-part="num"]');
        pre.textContent = x.pre;
        pre.hidden = !x.pre;
        var sameUnit = unit.textContent === x.unit;
        unit.textContent = x.unit;
        var prev = shown[name];
        shown[name] = x.value;
        if (!sameUnit || prev == null || name === 'persons' && x.unit !== '명') { num.textContent = x.num; return; }
        var fmt = name === 'money' ? comma : name === 'persons' ? trim1 : function (n) { return hoursParts(n).num; };
        roll(num, prev, x.value, function (n) { return n === x.value ? x.num : fmt(n); });
      });
      var lines = formulaLines(v, r);
      formula.innerHTML = V.formula.map(function (i) { return '<li>' + lines[i][0] + '<br><span>' + lines[i][1] + '</span></li>'; }).join('');
      if (verdictEl) verdictEl.innerHTML = verdict(r);
      cta.setAttribute('data-intent', intentJSON(variant, service, v, r));
      if (S.intent && S.intent.decorate) S.intent.decorate(cta);
      if (dockText) dockText.textContent = f.saved.text + ', ' + f.money.text;
      if (fromInput) {
        clearTimeout(liveTimer);
        liveTimer = setTimeout(function () { live.textContent = summary(variant, f); }, 700);
      }
    }
    function sync(k) {
      var f = FIELDS[k];
      var box = q('[data-in="' + k + '"]');
      if (box && document.activeElement !== box) box.value = plain(k, v[k]);
      var range = q('[data-range="' + k + '"]');
      if (range) { range.value = v[k]; range.setAttribute('aria-valuetext', plain(k, v[k]) + f.unit); }
      var steps = qa('[data-field="' + k + '"] [data-step]');
      if (steps.length) { steps[0].disabled = v[k] <= f.min; steps[1].disabled = v[k] >= f.max; }
      qa('[data-field="' + k + '"] [data-pick]').forEach(function (b) { b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-pick')) === v[k])); });
    }
    function clamp(k, n) {
      var f = FIELDS[k];
      n = Math.min(f.max, Math.max(f.min, n));
      return Math.round(n / f.step) * f.step;
    }
    function set(k, n, fromBox) {
      if (!isFinite(n)) return;
      var c = clamp(k, n);
      if (c === v[k] && !fromBox) { sync(k); return; }
      v[k] = c;
      sync(k);
      paint(true);
      touched();
    }
    var parse = function (s) { return parseFloat(String(s).replace(/[^\d.]/g, '')); };

    qa('[data-in]').forEach(function (box) {
      var k = box.getAttribute('data-in');
      box.addEventListener('input', function () {
        var n = parse(box.value);
        if (!isFinite(n)) return;
        var c = clamp(k, n);
        if (c !== v[k]) { v[k] = c; var keep = box.value; sync(k); box.value = keep; paint(true); touched(); }
      });
      box.addEventListener('change', function () { var n = parse(box.value); if (isFinite(n)) set(k, n, true); box.value = plain(k, v[k]); });
      box.addEventListener('blur', function () { box.value = plain(k, v[k]); });
      box.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
        e.preventDefault();
        set(k, v[k] + (e.key === 'ArrowUp' ? 1 : -1) * FIELDS[k].step);
        box.value = plain(k, v[k]);
      });
    });
    qa('[data-step]').forEach(function (b) {
      var k = b.closest('[data-field]').getAttribute('data-field');
      b.addEventListener('click', function () { set(k, v[k] + Number(b.getAttribute('data-step')) * FIELDS[k].step); });
    });
    qa('[data-range]').forEach(function (rg) {
      var k = rg.getAttribute('data-range');
      rg.addEventListener('input', function () { set(k, Number(rg.value)); });
      rg.addEventListener('pointerdown', function () { rg._v0 = rg.value; });
      rg.addEventListener('pointerup', function () { rg._v0 = null; });
      rg.addEventListener('pointercancel', function () {
        if (rg._v0 == null) return;
        rg.value = rg._v0;
        rg._v0 = null;
        rg.dispatchEvent(new Event('input', { bubbles: true }));
      });
    });
    qa('[data-pick]').forEach(function (b) {
      b.addEventListener('click', function () { set('ratio', Number(b.getAttribute('data-pick'))); });
    });
    var form = q('[data-calc-form]');
    form.addEventListener('submit', function (e) { e.preventDefault(); });

    /* phone: while numbers change and the result is off screen, a summary rides at the bottom */
    var lastChange = 0, resultSeen = true, hideTimer = 0, idleTimer = 0;
    var mqDesk = window.matchMedia('(min-width: 960px)');
    function dockUpdate() {
      if (!dock) return;
      var active = form.contains(document.activeElement) || Date.now() - lastChange < 4000;
      var on = !mqDesk.matches && active && !resultSeen;
      clearTimeout(hideTimer);
      if (on) {
        dock.hidden = false;
        requestAnimationFrame(function () { dock.classList.add('is-on'); });
      } else if (!dock.hidden) {
        dock.classList.remove('is-on');
        hideTimer = setTimeout(function () { dock.hidden = true; }, 160);
      }
    }
    function touched() {
      lastChange = Date.now();
      dockUpdate();
      clearTimeout(idleTimer);
      idleTimer = setTimeout(dockUpdate, 4100);
    }
    if (dock) {
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (en) { resultSeen = en[0].isIntersecting; dockUpdate(); }, { threshold: 0.2 }).observe(result);
      }
      form.addEventListener('focusin', dockUpdate);
      form.addEventListener('focusout', function () { setTimeout(dockUpdate, 0); });
      dock.addEventListener('click', function () {
        result.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'center' });
        dock.classList.remove('is-on');
        dock.hidden = true;
      });
    }

    V.figs.forEach(function (name) { shown[name] = figures(v, compute(v))[name].value; });
    paint(false);
    var handle = {
      el: el,
      values: function () { var o = {}; Object.keys(v).forEach(function (k) { o[k] = v[k]; }); return o; },
      result: function () { return compute(v); },
      set: function (k, n) { if (FIELDS[k]) set(k, n); }
    };
    el._calc = handle;
    return handle;
  }

  return { mount: mount, render: render, compute: compute, DEFAULTS: DEFAULTS, FIELDS: FIELDS, format: { comma: comma, hours: hoursParts, persons: personParts } };
});
