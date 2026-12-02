/* owner-dashboard: 사장님 현황 화면 (PLAN-v2.md 5.5). Built only from the demo kit (SHELL-CONTRACT.md 6).
   One business (식자재 유통, the same one as order-hub). Every figure is derived from the tables below, so the
   daily bars sum to the month's sales, the cost rows sum to the costs, and sales minus costs is what is left.
   Chart rules (dataviz skill): one series in the brand colour, no legend, a baseline, two hairline gridlines,
   a readout instead of a number on every bar, and a keyboard slider for the day readout. */
(function () {
  'use strict';
  var S = window.Sondeol;
  if (!S || !S.demos) return;

  var MAN = 10000;
  // 11월 2026 starts on a Sunday: restaurants order least on Mon/Tue and most for Fri/Sat (sum 4,820 = 48,200,000원)
  var DAILY = [150, 102, 93, 159, 164, 201, 185, 158, 97, 110, 162, 167, 213, 188, 166, 101, 119, 169, 172, 227, 192, 176, 105, 116, 178, 179, 220, 188, 181, 182];
  var WD = ['일', '월', '화', '수', '목', '금', '토'];
  function day(d) { return '11월 ' + d + '일 (' + WD[(d - 1) % 7] + ')'; }
  var COSTS = ['매입', '인건비', '임차료', '배송비', '기타'];
  var P = {
    week: { label: '이번 주', name: '11월 24일부터 30일', bars: DAILY.slice(23), ticks: [[0, '24일'], [1, '25일'], [2, '26일'], [3, '27일'], [4, '28일'], [5, '29일'], [6, '30일']], key: function (i) { return day(24 + i); },
      costs: [5820000, 2290000, 510000, 470000, 380000],
      detail: [[['누리유통 식자재', 2900000], ['다온식품', 1700000], ['가람상회 채소와 양념', 1220000]], [['정직원 급여 (1주 몫)', 1680000], ['아르바이트', 610000]], [['매장과 창고 월세 (1주 몫)', 510000]], [['택배', 320000], ['퀵 배송', 90000], ['화물', 60000]], [['카드 수수료', 180000], ['전기와 수도', 100000], ['소모품', 100000]]] },
    month: { label: '이번 달', name: '11월', bars: DAILY, ticks: [[0, '1일'], [9, '10일'], [19, '20일'], [29, '30일']], key: function (i) { return day(i + 1); },
      costs: [24100000, 9800000, 2200000, 1950000, 1600000],
      detail: [[['누리유통 식자재', 9800000], ['다온식품', 6400000], ['가람상회 채소와 양념', 4300000], ['포장재', 2150000], ['그 밖의 매입', 1450000]],
        [['정직원 3명 급여', 7200000], ['아르바이트 2명', 1640000], ['4대 보험 회사 부담', 640000], ['야근 수당', 200000], ['식대', 120000]],
        [['매장 월세', 1600000], ['창고 월세', 450000], ['관리비', 150000]],
        [['택배', 1320000], ['퀵 배송', 380000], ['화물', 250000]],
        [['카드 수수료', 720000], ['전기와 수도', 410000], ['소모품', 210000], ['통신비', 130000], ['세무 기장료', 130000]]] },
    q: { label: '석 달', name: '9월부터 11월', bars: [4460, 4690, 4820], ticks: [[0, '9월'], [1, '10월'], [2, '11월']], key: function (i) { return ['9월', '10월', '11월'][i]; },
      costs: [70800000, 29400000, 6600000, 5600000, 3950000],
      detail: [[['9월', 23200000], ['10월', 23500000], ['11월', 24100000]], [['9월', 9800000], ['10월', 9800000], ['11월', 9800000]], [['9월', 2200000], ['10월', 2200000], ['11월', 2200000]], [['9월', 1750000], ['10월', 1900000], ['11월', 1950000]], [['9월', 950000], ['10월', 1400000], ['11월', 1600000]]] }
  };
  function sales(p) { return p.bars.reduce(function (s, v) { return s + v; }, 0) * MAN; }
  function costs(p) { return p.costs.reduce(function (s, v) { return s + v; }, 0); }
  // receivables (as of 11월 30일): days past due, or the due date
  var RECV = [
    { who: '대성식당', won: 680000, late: 0, due: '12월 8일' },
    { who: '미래급식', won: 880000, late: 3, due: '11월 27일' },
    { who: '온누리반점', won: 620000, late: 0, due: '12월 5일' },
    { who: '한솔분식', won: 1240000, late: 12, due: '11월 18일' }
  ];
  var TODO = ['한솔분식 대금 1,240,000원이 12일 지났습니다. 입금 안내 문구를 확인합니다', '도라지청 재고 18병, 기준 20병 아래. 발주서 초안을 승인합니다', '미래급식 배즙 10박스를 오늘 출고합니다'];
  var nUid = 0;

  function icon(paths) {
    return '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">' + paths + '</svg>';
  }
  function scaleMax(p) { var m = Math.max.apply(null, p.bars); return m > 1000 ? 5000 : 250; }
  function step(p) { return scaleMax(p) > 1000 ? 2000 : 100; }
  function manWon(v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '만원'; }
  function dun(r) {
    return '[예시 유통] ' + r.who + ' 사장님, ' + r.due + '까지 보내 주시기로 한 거래 대금 ' + S.dk.won(r.won) + '이 아직 들어오지 않았습니다. 확인 부탁드립니다.';
  }

  // the money equation: 매출 - 비용 = 남은 돈 (남은 돈 is the hero figure)
  function figures(dk, p, label) {
    var a = dk.el('span', { class: 'dk-figure' }), b = dk.el('span', { class: 'dk-figure' }), c = dk.el('span', { class: 'dk-figure dk-figure--lg' });
    var la = dk.el('span', { class: 'dk-label', text: label + ' 매출' });
    var el = dk.el('div', { class: 'dm-owner-dashboard__fig' }, [
      dk.el('p', { class: 'dm-owner-dashboard__fa' }, [la, a]),
      dk.el('span', { class: 'dm-owner-dashboard__op dm-owner-dashboard__op1', 'aria-hidden': 'true', text: '−' }),
      dk.el('p', { class: 'dm-owner-dashboard__fb' }, [dk.el('span', { class: 'dk-label', text: '비용' }), b]),
      dk.el('span', { class: 'dm-owner-dashboard__op dm-owner-dashboard__op2', 'aria-hidden': 'true', text: '=' }),
      dk.el('p', { class: 'dm-owner-dashboard__fc' }, [dk.el('span', { class: 'dk-label dm-owner-dashboard__herolab', text: '남은 돈' }), c])
    ]);
    return { el: el, a: a, b: b, c: c, la: la, ops: el.querySelectorAll('.dm-owner-dashboard__op') };
  }
  function setFigures(f, p, label) {
    f.la.textContent = label + ' 매출';
    f.a.textContent = S.dk.won(sales(p));
    f.b.textContent = S.dk.won(costs(p));
    f.c.textContent = S.dk.won(sales(p) - costs(p));
  }

  S.demos.register('owner-dashboard', {
    title: '사장님 현황 화면',
    learn: '매출, 비용, 남은 돈, 받을 돈을 한 화면에서 보고 월말 보고서가 한 번에 만들어지는 모습',

    poster: function (root, opts) {
      var dk = (opts && opts.dk) || S.dk;
      var p = P.month;
      var wrap = dk.el('div', { class: 'dm-owner-dashboard dm-owner-dashboard--poster' });
      root.appendChild(wrap);
      var a = dk.app(wrap, { title: '사장님 현황' });
      var f = figures(dk, p, '이번 달');
      setFigures(f, p, '이번 달');
      var plot = dk.el('div', { class: 'dm-owner-dashboard__plot' });
      dk.bars(plot, p.bars, { max: scaleMax(p), gap: 0.3 });
      a.body.appendChild(dk.el('div', { class: 'dm-owner-dashboard__pbody' }, [f.el, plot]));
    },

    mount: function (root, opts) {
      var dk = opts.dk;
      var full = opts.mode === 'full';
      var G = window.gsap;
      var uid = ++nUid;
      var per = 'month';
      var sel = -1;               // highlighted bar (-1: none, the readout shows the busiest day)
      var closed = false, dunned = {}, done = {};
      var recv = RECV.map(function (r) { return Object.assign({}, r); });
      var sorted = false;
      var introDone = false;
      var seenQ = false;

      var el = dk.el('div', { class: 'dm-owner-dashboard' + (full ? ' is-full' : ' is-mini') });   // mini: the equation, the chart and three rows of 받을 돈 (P1)
      root.appendChild(el);
      var a = dk.app(el, { title: '사장님 현황' });
      a.bar.querySelector('.tag-ex').innerHTML = '예시<span class="dm-owner-dashboard__tagw">&nbsp;데이터</span>';   // 예시 alone on narrow bars (P-14)
      var nm = 'dm-od-p' + uid;
      var seg = dk.html('<div class="seg seg--sm" role="radiogroup" aria-label="기간">' + [['week', '이번 주'], ['month', '이번 달'], ['q', '석 달']].map(function (x) {
        return '<label class="seg__item"><input type="radio" name="' + nm + '" value="' + x[0] + '"' + (x[0] === per ? ' checked' : '') + '><span>' + x[1] + '</span></label>';
      }).join('') + '</div>');
      var closeBtn = dk.el('button', { class: 'dk-btn dk-btn--primary', type: 'button', text: '월말 마감' });
      a.tools.appendChild(seg);
      a.tools.appendChild(closeBtn);
      var pauseSlot = dk.el('span', { class: 'dm-owner-dashboard__pause' });   // keeps its place when the lap's pause button leaves (B-2)
      a.bar.insertBefore(pauseSlot, a.tools);

      // ---- figures
      var f = figures(dk, P[per], P[per].label);

      // ---- chart
      var cTitle = dk.el('span', { class: 'dm-owner-dashboard__h' });
      var cSum = dk.el('b', { class: 'dm-owner-dashboard__tot' });
      var kSum = dk.el('b', { class: 'dm-owner-dashboard__tot' });
      var readout = dk.el('span', { class: 'dm-owner-dashboard__read' });
      var plot = dk.el('div', { class: 'dm-owner-dashboard__plot', tabindex: '0', role: 'slider', 'aria-valuemin': '1' });
      var grid1 = dk.el('span', { class: 'dm-owner-dashboard__gl' }), grid2 = dk.el('span', { class: 'dm-owner-dashboard__gl' });
      var axis = dk.el('div', { class: 'dk-axis dm-owner-dashboard__axis', 'aria-hidden': 'true' });
      var chart = dk.el('section', { class: 'dm-owner-dashboard__card dm-owner-dashboard__chart', 'aria-label': '매출 막대' }, [
        dk.el('p', { class: 'dm-owner-dashboard__head' }, [dk.el('span', { class: 'dm-owner-dashboard__ht' }, [cTitle, cSum]), readout]),
        dk.el('div', { class: 'dm-owner-dashboard__plotwrap' }, [grid1, grid2, plot]),
        axis
      ]);
      var bars = null;

      // ---- costs
      var costRows = [];
      var costList = dk.el('div', { class: 'dk-hbars' });
      COSTS.forEach(function (name, i) {
        var fill = dk.el('span', { class: 'dm-owner-dashboard__fill' });
        var val = dk.el('span', { class: 'dk-hbar__value' });
        var row = dk.el('button', { class: 'dk-hbar dm-owner-dashboard__cost', type: 'button', 'aria-haspopup': 'true' }, [
          dk.el('span', { class: 'dk-hbar__label', text: name }), dk.el('span', { class: 'dk-hbar__track' }, [fill]), val,
          dk.html(icon('<path d="M8 5.5 12.5 10 8 14.5"/>'))
        ]);
        dk.on(row, 'click', function () { openDetail(i); });
        costRows.push({ row: row, fill: fill, val: val });
        costList.appendChild(row);
      });
      var dTitle = dk.el('p', { class: 'dm-owner-dashboard__h' });
      var dList = dk.el('ul', { class: 'dm-owner-dashboard__dlist' });
      var dBack = dk.el('button', { class: 'dk-btn', type: 'button', text: '비용 전체 보기' });
      var detail = dk.el('div', { class: 'dk-slide dm-owner-dashboard__detail', role: 'region', 'aria-label': '비용 내역' }, [dTitle, dList, dBack]);
      var costTitle = dk.el('span', { class: 'dm-owner-dashboard__h' });
      var cost = dk.el('section', { class: 'dm-owner-dashboard__card dm-owner-dashboard__costs', 'aria-label': '비용이 나간 곳' }, [
        dk.el('p', { class: 'dm-owner-dashboard__head' }, [dk.el('span', { class: 'dm-owner-dashboard__ht' }, [costTitle, kSum])]), costList, detail
      ]);

      // ---- receivables
      var recvList = dk.el('ul', { class: 'dm-owner-dashboard__recv' });
      var recvSum = dk.el('p', { class: 'dm-owner-dashboard__rsum' });
      var draftText = dk.el('textarea', { class: 'dk-textarea', rows: '4', readonly: true, 'aria-label': '입금 안내 문구 초안' });
      var dEdit = dk.el('button', { class: 'dk-btn', type: 'button', text: '고치기' });
      var dSend = dk.el('button', { class: 'dk-btn dk-btn--primary', type: 'button', text: '보내기 승인' });
      var dClose = dk.el('button', { class: 'dk-btn dk-btn--icon dm-owner-dashboard__x', type: 'button', 'aria-label': '초안 닫기' }, [dk.html(icon('<path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/>'))]);
      var dWho = dk.el('p', { class: 'dm-owner-dashboard__h' });
      var draft = dk.el('div', { class: 'dk-drawer dm-owner-dashboard__draft', role: 'region', 'aria-label': '입금 안내 문구 초안' }, [
        dk.el('div', { class: 'dm-owner-dashboard__dhead' }, [dWho, dClose]), draftText,
        dk.el('div', { class: 'dm-owner-dashboard__dact' }, [dEdit, dSend])
      ]);
      var recvSec = dk.el('section', { class: 'dm-owner-dashboard__card dm-owner-dashboard__recvs', 'aria-label': '받을 돈' }, [
        dk.el('p', { class: 'dm-owner-dashboard__head' }, [dk.el('span', { class: 'dm-owner-dashboard__h', text: '받을 돈' }), dk.el('span', { class: 'dm-owner-dashboard__read', text: '11월 30일 기준' })]), recvList, recvSum
      ]);

      // ---- today
      var todoList = dk.el('ul', { class: 'dm-owner-dashboard__todo' });
      var todoBtns = TODO.map(function (t, i) {
        var b = dk.el('button', { class: 'dm-owner-dashboard__tbtn', type: 'button', 'aria-pressed': 'false' }, [
          dk.el('span', { class: 'dm-owner-dashboard__box', 'aria-hidden': 'true' }, [dk.html(icon('<path d="M5 10.5 8.5 14 15 6.5"/>'))]),
          dk.el('span', { class: 'dm-owner-dashboard__ttx', text: t })
        ]);
        dk.on(b, 'click', function () { done[i] = !done[i]; b.setAttribute('aria-pressed', done[i] ? 'true' : 'false'); hint(); });
        todoList.appendChild(dk.el('li', null, [b]));
        return b;
      });
      var todo = dk.el('section', { class: 'dm-owner-dashboard__card dm-owner-dashboard__today', 'aria-label': '오늘 챙길 일' }, [
        dk.el('p', { class: 'dm-owner-dashboard__head' }, [dk.el('span', { class: 'dm-owner-dashboard__h', text: '오늘 챙길 일' }), dk.el('span', { class: 'dm-owner-dashboard__read', text: '3줄' })]), todoList
      ]);

      var gridEl = dk.el('div', { class: 'dm-owner-dashboard__grid' }, [f.el, chart, cost, recvSec, todo]);
      a.body.appendChild(gridEl);
      a.app.appendChild(draft);

      // ---- month-end report (11월)
      var rep = report();
      a.app.appendChild(rep.layer);

      // ------------------------------------------------------------ rendering
      function drawChart(grow) {
        var p = P[per];
        plot.textContent = '';
        bars = dk.bars(plot, p.bars, { max: scaleMax(p), gap: p.bars.length > 10 ? 0.3 : 0.62 });
        var mx = scaleMax(p), st = step(p);
        grid1.style.bottom = (st / mx * 100) + '%';
        grid2.style.bottom = (st * 2 / mx * 100) + '%';
        grid1.setAttribute('data-v', manWon(st));
        grid2.setAttribute('data-v', manWon(st * 2));
        axis.textContent = '';
        p.ticks.forEach(function (t) { axis.appendChild(dk.el('span', { text: t[1], style: { left: ((t[0] + 0.5) / p.bars.length * 100).toFixed(3) + '%' } })); });
        plot.setAttribute('aria-valuemax', String(p.bars.length));
        plot.setAttribute('aria-label', p.label + ' 매출, ' + (per === 'q' ? '달별' : '날짜별') + '. 방향키로 하나씩 읽기');
        if (grow && G && !dk.reduced) {
          dk.set(bars.rects, { scaleY: 0, transformOrigin: '50% 100%' });
          dk.to(bars.rects, { scaleY: 1, duration: 0.6, ease: 'out', stagger: Math.min(0.025, 0.5 / bars.rects.length) });
        }
        sel = -1;
        readOut();
      }
      function readOut() {
        var p = P[per];
        var i = sel >= 0 ? sel : p.bars.indexOf(Math.max.apply(null, p.bars));
        var txt = p.key(i) + ' ' + S.dk.won(p.bars[i] * MAN);
        readout.textContent = (sel >= 0 ? '' : (per === 'q' ? '가장 많은 달 ' : '가장 많은 날 ')) + txt;
        plot.setAttribute('aria-valuenow', String(i + 1));
        plot.setAttribute('aria-valuetext', txt);
        if (bars) bars.rects.forEach(function (r, k) { r.setAttribute('class', k === i ? 'is-hi' : ''); });
      }
      function drawCosts(animate) {
        var p = P[per];
        var mx = Math.max.apply(null, p.costs);
        costTitle.textContent = '비용이 나간 곳, ' + p.label;
        kSum.textContent = S.dk.won(costs(p));
        costRows.forEach(function (c, i) {
          var from = c.fill._v;
          c.fill._v = p.costs[i] / mx;
          c.fill.style.transform = 'scaleX(' + c.fill._v.toFixed(4) + ')';
          c.val.textContent = S.dk.won(p.costs[i]);
          c.row.setAttribute('aria-label', COSTS[i] + ' ' + S.dk.won(p.costs[i]) + ', 내역 보기');
          if (animate && from != null && G && !dk.reduced) dk.from(c.fill, { scaleX: from, duration: 0.4, ease: 'out' });
        });
      }
      function drawRecv() {
        recvList.textContent = '';
        recv.forEach(function (r) {
          var st = r.late ? dk.chip(r.late + '일 지남', r.late > 7 ? 'danger' : 'warn') : dk.chip('기한 ' + r.due, 'idle');
          var act = null;
          if (r.late && dunned[r.who]) act = dk.chip('입금 안내 보냄', 'info');
          else if (r.late) {
            act = dk.el('button', { class: 'dk-btn dm-owner-dashboard__dun', type: 'button', text: '입금 안내 문구 만들기', 'aria-label': r.who + ' 입금 안내 문구 만들기' });
            dk.on(act, 'click', function () { openDraft(r); });
          }
          r._li = dk.el('li', { class: 'dm-owner-dashboard__rrow' }, [
            dk.el('span', { class: 'dm-owner-dashboard__rwho', text: r.who }),
            dk.el('span', { class: 'dm-owner-dashboard__rwon', text: S.dk.won(r.won) }),
            dk.el('span', { class: 'dm-owner-dashboard__rst' }, [st, act])
          ]);
          r._btn = act && act.tagName === 'BUTTON' ? act : null;
          recvList.appendChild(r._li);
        });
        clipRecv();
        var tot = recv.reduce(function (s, r) { return s + r.won; }, 0), late = recv.filter(function (r) { return r.late; });
        recvSum.textContent = '';
        recvSum.appendChild(dk.el('span', null, ['합계 ', dk.el('b', { text: S.dk.won(tot) })]));
        recvSum.appendChild(dk.el('span', { class: 'dk-muted', text: '기한 지난 곳 ' + late.length + '곳, ' + S.dk.won(late.reduce(function (s, r) { return s + r.won; }, 0)) }));
      }
      function clipRecv() {   // mini: the list shows its first rows (two on phones, one at 320px, so the mini stays under 520px); the rest wait under the edge
        if (full) return 0;
        var h = 0;
        Array.prototype.slice.call(recvList.children, 0, el.clientWidth < 320 ? 1 : el.clientWidth < 768 ? 2 : 3).forEach(function (li) { h += li.offsetHeight; });
        recvList.style.maxHeight = h ? h + 1 + 'px' : '';
        return h + 1;
      }
      function sortRecv(animate) {
        if (sorted) return;
        sorted = true;
        var h0 = recvList.offsetHeight;
        var before = {};
        recv.forEach(function (r) { before[r.who] = r._li.getBoundingClientRect().top; });
        recv.sort(function (x, y) { if (y.late !== x.late) return y.late - x.late; return Number(x.due.replace(/\D/g, '')) - Number(y.due.replace(/\D/g, '')); });
        drawRecv();
        if (animate && G && !dk.reduced) {
          if (!full) dk.fromTo(recvList, { maxHeight: h0 }, { maxHeight: recvList.offsetHeight, duration: 0.5, ease: 'inOut' });
          recv.forEach(function (r) {
            var d = before[r.who] - r._li.getBoundingClientRect().top;
            if (d) dk.from(r._li, { y: d, duration: 0.5, ease: 'inOut' });
          });
        }
      }

      // ------------------------------------------------------------ panels
      var detailFor = -1;
      function openDetail(i) {
        detailFor = i;
        var p = P[per];
        dTitle.textContent = COSTS[i] + ' 내역, ' + p.label + ' ' + S.dk.won(p.costs[i]);
        dList.textContent = '';
        p.detail[i].forEach(function (d) { dList.appendChild(dk.el('li', null, [dk.el('span', { text: d[0] }), dk.el('span', { class: 'num', text: S.dk.won(d[1]) })])); });
        detail.classList.add('is-open');
        dBack.focus({ preventScroll: true });
        hint();
      }
      function closeDetail() {
        if (detailFor < 0) return;
        var i = detailFor;
        detailFor = -1;
        detail.classList.remove('is-open');
        costRows[i].row.focus({ preventScroll: true });
        hint();
      }
      var draftFor = null;
      function openDraft(r) {
        draftFor = r;
        dWho.textContent = r.who + ' 입금 안내 문구 초안';
        draftText.value = dun(r);
        draftText.readOnly = true;
        dEdit.hidden = false;
        draft.classList.add('is-open');
        dSend.focus({ preventScroll: true });
        hint();
      }
      function closeDraft(focusBack) {
        var r = draftFor;
        draftFor = null;
        draft.classList.remove('is-open');
        if (focusBack && r && r._btn) r._btn.focus({ preventScroll: true });
        hint();
      }

      function report() {
        var layer = dk.el('div', { class: 'dm-owner-dashboard__layer', role: 'dialog', 'aria-modal': 'false', 'aria-label': '11월 마감 보고서' });
        var p = P.month;
        var fig = dk.el('div', { class: 'dm-owner-dashboard__rfig' }, [
          dk.el('p', null, [dk.el('span', { class: 'dk-label', text: '매출' }), dk.el('b', { text: S.dk.won(sales(p)) })]),
          dk.el('p', null, [dk.el('span', { class: 'dk-label', text: '비용' }), dk.el('b', { text: S.dk.won(costs(p)) })]),
          dk.el('p', { class: 'is-hero' }, [dk.el('span', { class: 'dk-label', text: '남은 돈' }), dk.el('b', { text: S.dk.won(sales(p) - costs(p)) })])
        ]);
        var rbars = dk.el('div', { class: 'dm-owner-dashboard__rbars' });
        dk.bars(rbars, p.bars, { max: scaleMax(p), gap: 0.3 });
        var rcost = dk.el('table', { class: 'dm-owner-dashboard__rtable' }, [dk.el('caption', { class: 'visually-hidden', text: '비용' }), dk.el('tbody', null, COSTS.map(function (c, i) { return dk.el('tr', null, [dk.el('th', { scope: 'row', text: c }), dk.el('td', { class: 'num', text: S.dk.won(p.costs[i]) })]); }))]);
        var late = RECV.filter(function (r) { return r.late; });
        var rrecv = dk.el('p', { class: 'dm-owner-dashboard__rline' }, ['받을 돈 ' + S.dk.won(RECV.reduce(function (s, r) { return s + r.won; }, 0)) + ', 기한 지난 곳 ' + late.length + '곳 ' + S.dk.won(late.reduce(function (s, r) { return s + r.won; }, 0))]);
        var close = dk.el('button', { class: 'dk-btn', type: 'button', text: '닫기' });
        var pdf = dk.el('button', { class: 'dk-btn dk-btn--primary', type: 'button', text: 'PDF로 저장' });
        var again = dk.el('button', { class: 'dk-btn dm-owner-dashboard__again', type: 'button', 'aria-label': '처음부터 다시' }, [
          dk.html(icon('<path d="M4.6 10a5.4 5.4 0 1 0 1.7-3.9M4.4 3.6v3h3"/>')), dk.el('span', { class: 'dm-owner-dashboard__againtx', text: '처음부터 다시', 'aria-hidden': 'true' })
        ]);
        dk.on(again, 'click', function () { if (root.parentNode) root.parentNode.setAttribute('data-dm-refocus', ''); dk.restart(); });
        var sheet = dk.el('article', { class: 'dm-owner-dashboard__a4' }, [
          dk.el('header', { class: 'dm-owner-dashboard__ahead' }, [dk.el('p', { class: 'dm-owner-dashboard__atitle', text: '11월 마감 보고서' }), dk.el('span', { class: 'tag-ex', text: '예시' })]),
          dk.el('p', { class: 'dk-muted dm-owner-dashboard__asub', text: '11월 1일부터 30일까지, 남은 돈은 매출의 17.7%' }),
          fig, rbars, rcost, rrecv
        ]);
        layer.appendChild(sheet);
        layer.appendChild(dk.el('div', { class: 'dm-owner-dashboard__aact' }, [close, again, pdf]));
        dk.on(close, 'click', function () { closeReport(); });
        dk.on(pdf, 'click', function () { dk.toast('실제 시스템에서는 이 보고서가 PDF 파일로 저장됩니다'); });
        dk.on(layer, 'keydown', function (e) { if (e.key === 'Escape') closeReport(); });
        return { layer: layer, sheet: sheet, parts: [fig, rbars, rcost, rrecv], close: close, pdf: pdf, again: again };
      }
      function openReport() {
        closed = true;
        rep.layer.classList.add('is-open');
        if (full || el.clientWidth >= 640) closeBtn.textContent = '마감 보고서 보기';   // a phone mini keeps 월말 마감: the longer words would wrap the bar and grow the mini (P-6)
        dk.emit('close-month', {});
        if (G && !dk.reduced) {
          var src = [f.el, chart, cost, recvSec];
          dk.from(rep.layer, { opacity: 0, duration: 0.25, ease: 'out' });
          dk.from(rep.sheet, { y: 12, scale: 0.98, duration: 0.3, ease: 'out' });
          rep.parts.forEach(function (t, i) {
            var s = src[i].getBoundingClientRect(), d = t.getBoundingClientRect();
            if (!s.width || !d.width) return;
            var k = Math.min(s.width / d.width, s.height / d.height);   // one scale for both axes: no stretched text
            dk.from(t, { x: s.left + s.width / 2 - (d.left + d.width * k / 2), y: s.top + s.height / 2 - (d.top + d.height * k / 2), scale: k, transformOrigin: '0 0', opacity: 0, duration: 0.6, delay: 0.1 + i * 0.08, ease: 'out' });
          });
        } else if (dk.reduced) dk.from(rep.layer, { opacity: 0, duration: 0.15, ease: 'none' });
        rep.pdf.focus({ preventScroll: true });
        hint();
      }
      function closeReport() {
        if (!rep.layer.classList.contains('is-open')) return;
        rep.layer.classList.remove('is-open');
        closeBtn.focus({ preventScroll: true });
        hint();
      }

      // ------------------------------------------------------------ "다음에 누를 곳"
      var hintT = 0, hintOn = null;
      function pick() {
        var r = recv.filter(function (x) { return x.late && !dunned[x.who]; })[0];
        var items = seg.querySelectorAll('.seg__item');
        if (rep.layer.classList.contains('is-open')) return r || !seenQ ? rep.close : rep.again;
        if (draftFor) return dSend;
        if (detailFor >= 0) return dBack;
        if (!closed) return closeBtn;
        if (r && r._btn) return r._btn;
        if (!seenQ) return items[2];
        if (per !== 'month') return items[1];
        return closeBtn;   // the report holds [처음부터 다시]
      }
      function hint() {
        clearTimeout(hintT);
        hintT = setTimeout(function () {
          if (!dk.alive) return;
          var tg = pick();
          if (tg === hintOn && tg && tg.querySelector('.dk-hint')) return;
          hintOn = tg;
          dk.hint(tg);
          if (tg && !rep.layer.contains(tg)) reveal(tg);
        }, 0);
      }
      function reveal(x) {   // the hinted control comes into view inside the app body, never by scrolling the page (I-11)
        var b = a.body.getBoundingClientRect(), r = x.getBoundingClientRect();
        if (r.top < b.top) a.body.scrollTop -= b.top - r.top + 12;
        else if (r.bottom > b.bottom) a.body.scrollTop += r.bottom - b.bottom + 12;
      }
      function heads() {
        cTitle.textContent = P[per].label + ' 매출';
        cSum.textContent = S.dk.won(sales(P[per]));
        kSum.textContent = S.dk.won(costs(P[per]));
      }

      // ------------------------------------------------------------ wiring
      S.seg(seg, function (v) {
        stopCount();   // the intro's count-up must not land after the period changed (F-I1)
        per = v;
        if (v === 'q') seenQ = true;
        setFigures(f, P[per], P[per].label);
        heads();
        drawChart(true);
        drawCosts(true);
        if (detailFor >= 0) openDetail(detailFor);
        hint();
      });
      dk.on(closeBtn, 'click', openReport);
      dk.on(dBack, 'click', closeDetail);
      dk.on(detail, 'keydown', function (e) { if (e.key === 'Escape') closeDetail(); });
      dk.on(dClose, 'click', function () { closeDraft(true); });
      dk.on(draft, 'keydown', function (e) { if (e.key === 'Escape') closeDraft(true); });
      dk.on(dEdit, 'click', function () { draftText.readOnly = false; dEdit.hidden = true; draftText.focus({ preventScroll: true }); });
      dk.on(dSend, 'click', function () {
        if (!draftFor) return;
        var r = draftFor;
        dunned[r.who] = true;
        closeDraft(false);
        drawRecv();
        dk.toast('승인한 문구로 ' + r.who + '에 입금 안내 문자를 보냈습니다');
        dk.emit('notice', { who: r.who });
        var nx = recv.filter(function (x) { return x.late && !dunned[x.who]; })[0];
        (nx && nx._btn ? nx._btn : closeBtn).focus({ preventScroll: true });
      });
      function pointAt(e) {
        var r = plot.getBoundingClientRect();
        if (!r.width) return;
        var n = P[per].bars.length;
        sel = Math.max(0, Math.min(n - 1, Math.floor((e.clientX - r.left) / r.width * n)));
        readOut();
      }
      dk.on(plot, 'pointermove', pointAt);
      dk.on(plot, 'pointerdown', pointAt);
      dk.on(plot, 'pointerleave', function () { if (document.activeElement !== plot) { sel = -1; readOut(); } });
      dk.on(plot, 'blur', function () { sel = -1; readOut(); });
      dk.on(plot, 'keydown', function (e) {
        var n = P[per].bars.length, i = sel >= 0 ? sel : P[per].bars.indexOf(Math.max.apply(null, P[per].bars));
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') i = Math.min(n - 1, i + 1);
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') i = Math.max(0, i - 1);
        else if (e.key === 'Home') i = 0;
        else if (e.key === 'End') i = n - 1;
        else return;
        e.preventDefault();
        sel = i;
        readOut();
      });

      // ------------------------------------------------------------ first frame and the lap
      heads();
      setFigures(f, P[per], P[per].label);
      drawChart(false);
      drawCosts(false);
      drawRecv();
      var ghosts = [];
      var hidden = [f.a.parentNode, f.b.parentNode].concat(Array.prototype.slice.call(f.ops));
      var countT = null;
      function stopCount() { if (countT) { countT.kill(); countT = null; } }
      function finishIntro() {
        stopCount();
        if (introDone) return;
        introDone = true;
        ghosts.forEach(function (g) { g.remove(); });
        hidden.forEach(function (x) { x.style.opacity = ''; });
        setFigures(f, P[per], P[per].label);
        if (bars && G) dk.set(bars.rects, { scaleY: 1 });
        sortRecv(false);
      }
      // a total from its card flies into its place in the equation (same scale on both axes)
      function flyTotal(from, to) {
        var b = a.body.getBoundingClientRect(), s = from.getBoundingClientRect(), d = to.getBoundingClientRect();
        if (!s.width || !d.width) { dk.to(to.parentNode, { opacity: 1, duration: 0.3, ease: 'out', onComplete: function () { to.parentNode.style.opacity = ''; } }); return; }   // its card is folded away in this mini
        var g = dk.el('span', { class: 'dm-owner-dashboard__ghost', 'aria-hidden': 'true', text: to.textContent });
        var cs = getComputedStyle(to);
        g.style.font = cs.font;
        g.style.letterSpacing = cs.letterSpacing;
        a.body.appendChild(g);
        ghosts.push(g);
        var x1 = d.left - b.left + a.body.scrollLeft, y1 = d.top - b.top + a.body.scrollTop;
        var k = Math.min(1, s.height / d.height);
        dk.fromTo(g, { x: s.left - b.left + a.body.scrollLeft, y: s.top - b.top + a.body.scrollTop, scale: k, transformOrigin: '0 0' },
          { x: x1, y: y1, scale: 1, duration: 0.6, ease: 'inOut', onComplete: function () { g.remove(); to.parentNode.style.opacity = ''; } });
      }
      if (dk.reduced) finishIntro();
      else if (G) {
        f.c.textContent = '0원';
        hidden.forEach(function (x) { x.style.opacity = '0'; });
        dk.set(bars.rects, { scaleY: 0, transformOrigin: '50% 100%' });
      }
      var lastFocus = null;   // the lap's pause button may hold focus when the lap stops
      dk.on(root, 'focusin', function (e) { lastFocus = e.target; });
      dk.auto(async function (step) {
        await step.wait(400);
        var p = P[per];
        dk.to(bars.rects, { scaleY: 1, duration: 0.6, ease: 'out', stagger: 0.02 });
        await step.wait(500);
        flyTotal(cSum, f.a);
        flyTotal(kSum, f.b);
        await step.wait(650);
        dk.to(f.ops, { opacity: 1, duration: 0.2, ease: 'out' });
        p = P[per];
        countT = dk.count(f.c, sales(p) - costs(p), { from: 0, dur: 0.8, format: S.dk.won });
        await step.wait(1300);
        a.body.scrollTop = Math.max(0, a.body.scrollTop);   // the receivables sit in view in every layout (I-9)
        sortRecv(true);
        await step.wait(900);
        introDone = true;
      }, { controls: pauseSlot, onStop: function () { finishIntro(); hint(); if ((!document.activeElement || document.activeElement === document.body) && lastFocus && (!lastFocus.isConnected || getComputedStyle(lastFocus).visibility === 'hidden')) closeBtn.focus({ preventScroll: true }); } });
      hint();
      var slot = root.parentNode;   // after [처음부터 다시] the keyboard lands on 월말 마감 again (I-7)
      if (slot && slot.hasAttribute('data-dm-refocus')) {   // after mount returns, and only if the kit has not placed focus already
        slot.removeAttribute('data-dm-refocus');
        setTimeout(function () { if (dk.alive && !root.contains(document.activeElement)) closeBtn.focus({ preventScroll: true }); }, 0);
      }

      var ro = !full && window.ResizeObserver ? new ResizeObserver(function () { clipRecv(); }) : null;
      if (!full && S.fonts && S.fonts.then) S.fonts.then(function () { if (dk.alive) clipRecv(); });   // rows settle once the fonts are in (P-10)
      if (ro) ro.observe(recvSec);
      return { destroy: function () { clearTimeout(hintT); if (ro) ro.disconnect(); } };
    }
  });
})();
