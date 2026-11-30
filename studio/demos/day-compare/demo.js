/* day-compare: 다시 짠 하루 (PLAN-v2.md 5.6), the body of the three "5명 → 2명" design examples.
   It must read as a design example, never as a customer result: the bar says 예시 데이터, the full figures carry 예시,
   the full page states the 2.9 sentence and shows every assumption.
   One timeline, two planes: "지금" underneath and "다시 짜면" on top, clipped from the left up to the handle.
   split 0 = all 지금, 1 = all 다시 짜면 (SHELL-CONTRACT 6: mount() returns { destroy, setSplit }).
   The handle sweeps the day from the left, so the range input, the handle and setSplit all move the same way.
   Under 560px the day runs top to bottom (five columns) and a [지금] [다시 짜면] segment switches the planes.
   Every figure (people, hours) is computed from the blocks below, so it always matches the timeline. */
(function () {
  'use strict';
  var S = window.Sondeol;
  if (!S || !S.demos) return;

  var DAY = 540;   // 09:00-18:00 in minutes
  // blocks: [person, from, to, label, short]; minutes from 09:00. after: kind 'c' (확인 업무) or 'f' (다른 일 할 시간)
  var SC = {
    food: {
      label: '식자재 유통',
      cond: '식자재 유통, 직원 12명. 주문과 출고를 맡은 5명의 하루.',
      people: [['주문 담당 가', '주문 가'], ['주문 담당 나', '주문 나'], ['재고 담당', '재고'], ['출고 담당', '출고'], ['정산 담당', '정산']],
      now: [[0, 0, 180, '주문 입력', '주문 입력'], [1, 0, 180, '주문 입력', '주문 입력'], [2, 240, 390, '재고 대조와 발주서', '재고 대조'],
        [3, 240, 360, '출고 목록과 송장', '출고 목록'], [3, 360, 420, '배송 안내 문자', '안내 문자'], [4, 360, 540, '거래명세서와 정산', '정산']],
      after: [[0, 0, 40, 'c', '주문 확인'], [0, 40, 180, 'f'], [1, 0, 180, 'f'], [2, 240, 390, 'f'],
        [3, 240, 250, 'c', '발주 승인'], [3, 250, 265, 'c', '출고 확인'], [3, 265, 270, 'c', '안내 확인'], [3, 270, 300, 'c', '정산 확인'], [3, 300, 420, 'f'], [4, 360, 540, 'f']],
      table: [['카톡과 전화 주문을 엑셀에 입력', '2명이 3시간씩', '주문 양식으로 받아 자동 정리, 1명이 40분 확인'], ['재고 대조와 발주서 작성', '1명이 2시간 30분', '주문만큼 자동 차감, 발주서 초안을 10분 승인'],
        ['출고 목록과 송장 정리', '1명이 2시간', '자동 생성, 15분 확인'], ['배송 안내 문자', '1명이 1시간', '출고되면 자동 발송, 5분 확인'], ['거래명세서와 정산 정리', '1명이 3시간', '자동 집계, 30분 확인'], ['합계', '5명, 하루 14시간 30분', '2명, 하루 1시간 40분']],
      para: '남은 세 사람이 하던 반복 업무는 사라지고, 그 시간은 새 거래처 영업, 신제품 준비, 고객 응대에 쓸 수 있습니다. 사람을 줄이는 것이 아니라 같은 사람으로 더 많은 일을 하는 설계입니다.'
    },
    online: {
      label: '온라인 판매',
      cond: '온라인 식품 판매, 직원 8명. 주문 처리와 고객 응대를 맡은 5명의 하루.',
      people: [['주문 담당 가', '주문 가'], ['주문 담당 나', '주문 나'], ['출고 담당', '출고'], ['상담 담당 가', '상담 가'], ['상담 담당 나', '상담 나']],
      now: [[0, 0, 120, '주문 합치기', '주문 합치기'], [0, 450, 540, '품절 확인과 재고 맞추기', '재고'], [1, 0, 120, '주문 합치기', '주문 합치기'], [1, 480, 540, '일일 매출 정리', '매출'],
        [2, 240, 390, '송장 입력과 발송 처리', '송장 입력'], [3, 240, 420, '배송과 교환 문의 답장', '문의 답장'], [4, 0, 180, '배송과 교환 문의 답장', '문의 답장']],
      after: [[0, 0, 20, 'c', '주문 확인'], [0, 20, 120, 'f'], [0, 450, 460, 'c', '재고 확인'], [0, 460, 465, 'c', '매출 확인'], [0, 465, 540, 'f'], [1, 0, 120, 'f'], [1, 480, 540, 'f'],
        [2, 240, 390, 'f'], [3, 240, 330, 'c', '답장 검토'], [3, 330, 350, 'c', '송장 확인'], [3, 350, 420, 'f'], [4, 0, 180, 'f']],
      table: [['판매 채널 세 곳의 주문을 내려받아 한 표로 합치기', '2명이 2시간씩', '자동으로 모임, 1명이 20분 확인'], ['송장 번호 입력과 발송 처리', '1명이 2시간 30분', '자동 입력, 20분 확인'],
        ['배송과 교환 문의 답장', '2명이 3시간씩', '문의 분류와 답장 초안, 1명이 1시간 30분 검토 후 전송'], ['품절 확인과 재고 맞추기', '1명이 1시간 30분', '주문만큼 자동 차감, 10분 확인'], ['일일 매출 정리', '1명이 1시간', '자동 집계, 5분 확인'], ['합계', '5명, 하루 15시간', '2명, 하루 2시간 25분']],
      para: '줄어든 시간은 상품 기획, 상세 페이지 손질, 단골 관리에 쓸 수 있습니다. 손이 덜 가면, 더 많은 일을 할 수 있습니다.'
    },
    field: {
      label: '설비 점검',
      cond: '설비 점검과 수리, 직원 10명. 접수, 배정, 보고를 챙기던 5명의 하루.',
      people: [['접수 담당 가', '접수 가'], ['접수 담당 나', '접수 나'], ['배정 담당', '배정'], ['보고 담당', '보고'], ['자재 담당', '자재']],
      now: [[0, 0, 150, '전화 접수와 전달', '접수 전달'], [1, 240, 390, '전화 접수와 전달', '접수 전달'], [2, 60, 180, '진행 상황 전화', '진행 전화'], [2, 450, 540, '방문과 완료 안내', '고객 안내'],
        [3, 300, 480, '사진과 일지로 보고서', '보고서'], [4, 450, 540, '자재 사용량 반영', '자재 반영']],
      after: [[0, 0, 30, 'c', '접수 확인'], [0, 30, 150, 'f'], [1, 240, 390, 'f'], [2, 60, 180, 'f'], [2, 450, 540, 'f'],
        [3, 300, 320, 'c', '보고서 검토'], [3, 320, 330, 'c', '진행 확인'], [3, 330, 335, 'c', '안내 확인'], [3, 335, 345, 'c', '자재 확인'], [3, 345, 480, 'f'], [4, 450, 540, 'f']],
      table: [['전화 접수를 종이에 적고 기사에게 카톡으로 전달', '2명이 2시간 30분씩', '앱으로 접수하면 기사에게 바로 배정, 1명이 30분 확인'], ['기사에게 전화해 진행 상황 묻기', '1명이 2시간', '앱에서 상태가 바뀜, 확인 10분'],
        ['작업 사진과 일지를 모아 보고서 만들기', '1명이 3시간', '접수 기록에서 자동 작성, 20분 검토'], ['고객에게 방문 시간과 완료 안내', '1명이 1시간 30분', '상태가 바뀌면 자동 안내, 5분 확인'], ['자재 사용량을 재고표에 반영', '1명이 1시간 30분', '앱에서 고른 자재만큼 자동 차감, 10분 확인'], ['합계', '5명, 하루 13시간', '2명, 하루 1시간 15분']],
      para: '줄어든 시간만큼 하루에 받을 수 있는 접수가 늘어납니다. 손이 덜 가면, 더 많은 일을 할 수 있습니다.'
    }
  };
  var ORDER = ['food', 'online', 'field'];
  var KIND = { r: ['dm-day-compare__b--rep', '반복 업무'], c: ['dm-day-compare__b--chk', '확인 업무'], f: ['dm-day-compare__b--free', '다른 일 할 시간'] };
  var NUM = ['①', '②', '③', '④', '⑤'];
  var FREE = '다른 일을 할 수 있는 시간';
  var nUid = 0;

  function hm(m) { var h = Math.floor(m / 60), r = m % 60; return (h ? h + '시간' : '') + (h && r ? ' ' : '') + (r ? r + '분' : ''); }
  function clock(m) { var t = 540 + m, h = Math.floor(t / 60), r = t % 60; return h + '시' + (r ? ' ' + r + '분' : ''); }
  function stats(sc) {
    var nowP = {}, aftP = {}, nowM = 0, aftM = 0;
    sc.now.forEach(function (b) { nowP[b[0]] = 1; nowM += b[2] - b[1]; });
    sc.after.forEach(function (b) { if (b[3] === 'c') { aftP[b[0]] = 1; aftM += b[2] - b[1]; } });
    return { np: Object.keys(nowP).length, ap: Object.keys(aftP).length, nm: nowM, am: aftM };
  }
  function blockEl(dk, b, kind, n) {
    var label = kind === 'f' ? FREE : kind === 'c' ? b[4] : b[3];
    var short = kind === 'f' ? '다른 일 할 시간' : b[4];
    var el = dk.el('div', {
      class: 'dm-day-compare__b ' + KIND[kind][0],
      style: { '--s': (b[1] / DAY * 100).toFixed(3) + '%', '--w': ((b[2] - b[1]) / DAY * 100).toFixed(3) + '%' },
      title: KIND[kind][1] + ': ' + (kind === 'f' ? FREE : label) + ', ' + clock(b[1]) + '부터 ' + clock(b[2]) + '까지'
    }, [dk.el('span', { class: 'dm-day-compare__bl', 'data-full': label, 'data-short': short, 'data-n': n || null })]);
    el._len = b[2] - b[1];
    return el;
  }
  // a person with several short check blocks gets ①②③…, spelled out under the board (P-16)
  function numbered(sc) {
    var by = {};
    sc.after.forEach(function (b) { if (b[3] === 'c') (by[b[0]] = by[b[0]] || []).push(b); });
    var map = new Map(), lines = [];
    Object.keys(by).forEach(function (p) {
      if (by[p].length < 2) return;
      by[p].forEach(function (b, i) { map.set(b, NUM[i]); });
      lines.push(sc.people[p][0] + '의 확인 업무: ' + by[p].map(function (b, i) { return NUM[i] + ' ' + b[4] + ' ' + hm(b[2] - b[1]); }).join(', '));
    });
    return { map: map, lines: lines };
  }
  function plane(dk, sc, which) {
    var lanes = sc.people.map(function () { return dk.el('div', { class: 'dm-day-compare__lane' }); });
    var nb = numbered(sc);
    (which === 'now' ? sc.now : sc.after).forEach(function (b) { lanes[b[0]].appendChild(blockEl(dk, b, which === 'now' ? 'r' : b[3], nb.map.get(b))); });
    return dk.el('div', { class: 'dm-day-compare__plane dm-day-compare__plane--' + which, 'aria-hidden': 'true' }, lanes);
  }
  function board(dk, sc) {
    var hours = dk.el('div', { class: 'dm-day-compare__hours', 'aria-hidden': 'true' });
    for (var h = 9; h <= 18; h++) hours.appendChild(dk.el('span', { class: 'dm-day-compare__hr', style: { '--s': ((h - 9) * 60 / DAY * 100).toFixed(3) + '%' } }, [dk.el('span', { text: String(h) })]));
    var lunch = dk.el('div', { class: 'dm-day-compare__lunch', 'aria-hidden': 'true' }, [dk.el('span', { text: '점심' })]);
    var now = plane(dk, sc, 'now'), after = plane(dk, sc, 'after');
    var names = dk.el('div', { class: 'dm-day-compare__names', 'aria-hidden': 'true' }, sc.people.map(function (p) {
      return dk.el('span', { class: 'dm-day-compare__name' }, [dk.el('span', { class: 'dm-day-compare__nf', text: p[0] }), dk.el('span', { class: 'dm-day-compare__ns', text: p[1] })]);
    }));
    var knob = dk.el('span', { class: 'dm-day-compare__knob', 'aria-hidden': 'true' });
    knob.innerHTML = '<svg viewBox="0 0 20 20" focusable="false" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 6 3.5 10l4 4M12.5 6l4 4-4 4"/></svg>';
    var handle = dk.el('div', { class: 'dm-day-compare__handle', 'aria-hidden': 'true' }, [
      dk.el('span', { class: 'dm-day-compare__side dm-day-compare__side--l', text: '다시 짜면' }),
      dk.el('span', { class: 'dm-day-compare__side dm-day-compare__side--r', text: '지금' }),
      knob
    ]);
    var track = dk.el('div', { class: 'dm-day-compare__track' }, [hours, lunch, now, after, handle]);
    var el = dk.el('div', { class: 'dm-day-compare__board', style: { '--v': '0' } }, [names, track]);
    return { el: el, track: track, knob: knob, handle: handle };
  }
  function figs(dk, tag) {   // tag: full only; the mini and the poster already say 예시 데이터 in the bar
    function one(label) {
      var b = dk.el('span', { class: 'dm-day-compare__v dm-day-compare__v--now' }), a = dk.el('span', { class: 'dm-day-compare__v dm-day-compare__v--after' });
      return { el: dk.el('p', { class: 'dm-day-compare__fig' }, [dk.el('span', { class: 'dk-label', text: label }), dk.el('span', { class: 'dm-day-compare__pair' }, [b, dk.el('span', { class: 'dm-day-compare__arrow', 'aria-hidden': 'true', text: '→' }), a])]), b: b, a: a };
    }
    var p = one('반복 업무를 맡은 사람'), t = one('하루 반복 업무');
    var legend = dk.el('ul', { class: 'dm-day-compare__legend', 'aria-label': '범례' }, ['r', 'c', 'f'].map(function (k) {
      return dk.el('li', null, [dk.el('span', { class: 'dm-day-compare__sw ' + KIND[k][0], 'aria-hidden': 'true' }), KIND[k][1]]);
    }).concat([dk.el('li', { class: 'dm-day-compare__blank', text: '빈칸은 원래 하던 다른 업무' })]));
    var el = dk.el('div', { class: 'dm-day-compare__figs' }, [p.el, t.el, tag ? dk.el('span', { class: 'tag-ex dm-day-compare__tag', text: '예시' }) : null, legend].filter(Boolean));
    var below = legend.cloneNode(true);   // narrow: the key sits under the board so the board starts higher
    below.classList.add('dm-day-compare__legend--below');
    return { el: el, p: p, t: t, below: below };
  }
  function setFigs(f, sc) {
    var s = stats(sc);
    f.p.b.textContent = s.np + '명';
    f.p.a.textContent = s.ap + '명';
    f.t.b.textContent = hm(s.nm);
    f.t.a.textContent = hm(s.am);
    return s;
  }

  S.demos.register('day-compare', {
    title: '다시 짠 하루',
    learn: '같은 다섯 사람의 하루에서 옮겨 적는 일이 빠지면 무엇이 남는지',

    poster: function (root, opts) {
      var dk = (opts && opts.dk) || S.dk;
      var sc = SC.food;
      var wrap = dk.el('div', { class: 'dm-day-compare dm-day-compare--poster' });
      root.appendChild(wrap);
      var a = dk.app(wrap, { title: '다시 짠 하루 (설계 예시)' });
      var f = figs(dk);
      setFigs(f, sc);
      var bd = board(dk, sc);
      bd.el.style.setProperty('--v', '55');
      a.body.appendChild(dk.el('div', { class: 'dm-day-compare__body' }, [f.el, bd.el]));
    },

    mount: function (root, opts) {
      var dk = opts.dk;
      var full = opts.mode === 'full';
      var G = window.gsap;
      var uid = ++nUid;
      var key = SC[opts.scenario] ? opts.scenario : 'food';
      var sc = SC[key];
      var v = dk.reduced ? 50 : 0;
      var lap = null, ro = null, seen = {};
      seen[key] = 1;

      var el = dk.el('div', { class: 'dm-day-compare' + (full ? ' is-full dk-free' : '') + (dk.reduced ? ' is-reduced' : '') });
      root.appendChild(el);
      var a = dk.app(el, { title: '다시 짠 하루 (설계 예시)' });
      var body = dk.el('div', { class: 'dm-day-compare__body' });
      a.body.appendChild(body);

      // full: scenario, condition, the 2.9 sentence
      var scSeg = null, cond = null;
      if (full) {
        var nm = 'dm-dc-s' + uid;
        scSeg = dk.html('<div class="seg-scroll"><div class="seg seg--sm" role="radiogroup" aria-label="예시 고르기">' + ORDER.map(function (k) {
          return '<label class="seg__item"><input type="radio" name="' + nm + '" value="' + k + '"' + (k === key ? ' checked' : '') + '><span>' + SC[k].label + '</span></label>';
        }).join('') + '</div></div>');
        cond = dk.el('p', { class: 'dm-day-compare__cond' });
        body.appendChild(dk.el('div', { class: 'dm-day-compare__intro' }, [scSeg, cond]));
        body.appendChild(dk.el('p', { class: 'dm-day-compare__note' }, [dk.el('span', { class: 'tag-ex', text: '예시' }), ' 가상의 회사로 만든 설계 예시입니다. 실제 고객 사례가 아니며, 결과는 회사마다 다릅니다.']));
      }

      var f = figs(dk, full);
      body.appendChild(f.el);
      var bd = null;
      var boardHost = dk.el('div', { class: 'dm-day-compare__bhost', role: 'img' });
      body.appendChild(boardHost);
      var notes = dk.el('p', { class: 'dm-day-compare__nums' });
      body.appendChild(notes);
      body.appendChild(f.below);

      // controls: the range (wide), the segment (narrow, reduced motion)
      var rid = 'dm-dc-r' + uid;
      var range = dk.el('input', { class: 'dm-day-compare__range', id: rid, type: 'range', min: '0', max: '100', step: '1', value: String(v), 'aria-label': '지금과 다시 짜면 비교' });
      var rwrap = dk.el('div', { class: 'dm-day-compare__rwrap' }, [   // ends named under the track: 지금 left, 다시 짜면 right (I-15)
        dk.el('span', { class: 'dm-day-compare__rbox' }, [range]),
        dk.el('span', { class: 'dm-day-compare__ends', 'aria-hidden': 'true' }, [dk.el('span', { text: '지금' }), dk.el('span', { text: '다시 짜면' })])
      ]);
      var vn = 'dm-dc-v' + uid;
      var vseg = dk.html('<div class="seg seg--block dm-day-compare__vseg" role="radiogroup" aria-label="지금과 다시 짜면">' +
        '<label class="seg__item"><input type="radio" name="' + vn + '" value="0"' + (v <= 0 ? ' checked' : '') + '><span>지금</span></label>' +
        '<label class="seg__item"><input type="radio" name="' + vn + '" value="100"' + (v >= 100 ? ' checked' : '') + '><span>다시 짜면</span></label></div>');
      body.appendChild(dk.el('div', { class: 'dm-day-compare__ctrl' }, [rwrap, vseg]));

      // full: assumptions, paragraph, the calculator link
      var tbody = null, para = null;
      if (full) {
        tbody = dk.el('tbody');
        para = dk.el('p', { class: 'dm-day-compare__para' });
        var calc = dk.el('a', { class: 'dk-btn dk-btn--primary dm-day-compare__calc', href: S.url ? S.url('index.html#calc') : '../../index.html#calc', text: '우리 회사 숫자로 계산해 보기' });
        body.appendChild(dk.el('div', { class: 'dm-day-compare__more' }, [
          dk.el('div', { class: 'dm-day-compare__tbox' }, [dk.el('table', { class: 'dk-table dm-day-compare__table' }, [
            dk.el('caption', { class: 'dm-day-compare__cap', text: '이 예시에서 가정한 것' }),
            dk.el('thead', null, [dk.el('tr', null, [dk.el('th', { scope: 'col', text: '하는 일' }), dk.el('th', { scope: 'col', text: '지금' }), dk.el('th', { scope: 'col', text: '다시 짜면' })])]),
            tbody
          ])]),
          dk.el('div', { class: 'dm-day-compare__side2' }, [para, calc])
        ]));
      }

      // ------------------------------------------------------------ drawing
      function draw() {
        sc = SC[key];
        var s = setFigs(f, sc);
        boardHost.textContent = '';
        bd = board(dk, sc);
        boardHost.appendChild(bd.el);
        boardHost.setAttribute('aria-label', sc.label + ' 설계 예시의 하루 시간표. 지금은 ' + s.np + '명이 하루 ' + hm(s.nm) + ' 반복 업무를 하고, 다시 짜면 ' + s.ap + '명이 하루 ' + hm(s.am) + ' 확인 업무를 하며 나머지는 다른 일을 할 수 있는 시간입니다.');
        if (cond) cond.textContent = sc.cond;
        if (tbody) {
          tbody.textContent = '';
          sc.table.forEach(function (r, i) {
            tbody.appendChild(dk.el('tr', { class: i === sc.table.length - 1 ? 'is-total' : null }, [dk.el('th', { scope: 'row', text: r[0] }), dk.el('td', { text: r[1] }), dk.el('td', { text: r[2] })]));
          });
        }
        if (para) para.textContent = sc.para;
        notes.textContent = numbered(sc).lines.join('  ');
        wireDrag();
        apply(v);
        fit();
      }
      function apply(x) {
        v = Math.max(0, Math.min(100, x));
        if (bd) bd.el.style.setProperty('--v', v.toFixed(2));
        range.value = String(Math.round(v));
        range.setAttribute('aria-valuetext', v <= 0 ? '지금' : v >= 100 ? '다시 짜면' : '다시 짜면 쪽으로 ' + Math.round(v) + '%');
        el.classList.toggle('is-after', v > 70);
        el.classList.toggle('is-on', v >= 50);   // narrow: the two days cross-fade at the halfway mark (I-14)
        if (bd) {
          bd.el.classList.toggle('no-l', v < 14);
          bd.el.classList.toggle('no-r', v > 86);
          var tw = bd.trackW || 0, hid = 0;   // the flags never sit on an hour number (P-13)
          Array.prototype.forEach.call(bd.track.querySelectorAll('.dm-day-compare__hr'), function (h, i) {
            var px = (i * 60 / DAY) * tw - v / 100 * tw;
            var off = tw && !el.classList.contains('is-vert') && ((v >= 14 && px > -84 && px <= 4) || (v <= 86 && px >= -4 && px < 52));
            h.classList.toggle('is-hid', !!off);
            hid += off ? 1 : 0;
          });
        }
      }
      function vsegSync() {   // checked only at the two ends, so either item can be pressed from a split
        var api = vseg._seg && vseg._seg.api;
        if (!api) return;
        var want = el.classList.contains('is-vert') ? (v >= 50 ? '100' : '0') : v <= 0 ? '0' : v >= 100 ? '100' : null;
        if (want == null) { Array.prototype.forEach.call(vseg.querySelectorAll('input'), function (i) { i.checked = false; }); api.refresh(); }
        else if (api.value() !== want) api.set(want, true);
      }

      // labels that fit their block: the full label, the short one, a number (full screen), or nothing.
      // Measured on the real text (B3 found estimates clipped Korean labels at 390).
      function fit() {
        if (!bd) return;
        var tr = bd.track.getBoundingClientRect();
        if (!tr.width) return;
        bd.trackW = tr.width;
        var vert = el.classList.contains('is-vert');
        Array.prototype.forEach.call(bd.track.querySelectorAll('.dm-day-compare__b'), function (b) {
          var l = b.firstChild, c = [l.dataset.full, l.dataset.short];
          if (full && !vert && l.dataset.n) c.push(l.dataset.n);
          var chosen = '';
          for (var i = 0; i < c.length && !chosen; i++) {
            if (!c[i] || (i === 1 && c[1] === c[0])) continue;
            l.textContent = c[i];
            l.classList.toggle('is-num', c[i] === l.dataset.n);
            if (l.scrollWidth <= l.clientWidth + 1 && l.offsetHeight <= b.clientHeight + 1) chosen = c[i];
          }
          if (!chosen) { l.textContent = ''; l.classList.remove('is-num'); }
        });
      }
      function layout() {
        var vert = el.clientWidth < 560;
        el.classList.toggle('is-vert', vert);
        fit();
        apply(v);
        vsegSync();
        hint();
      }

      // ------------------------------------------------------------ the handle (pointer) and the controls
      var dragging = null;
      function fromX(e) {
        var r = bd.track.getBoundingClientRect();
        return (e.clientX - r.left) / r.width * 100;
      }
      function wireDrag() {
        dk.on(bd.track, 'pointerdown', function (e) {
          if (el.classList.contains('is-vert') || (e.pointerType === 'mouse' && e.button !== 0)) return;
          dragging = { id: e.pointerId, moved: false, onKnob: bd.knob.contains(e.target) };
          if (dragging.onKnob || e.pointerType !== 'touch') { try { bd.track.setPointerCapture(e.pointerId); } catch (err) { /* old browsers */ } }
          grab();
          if (dragging.onKnob || e.pointerType !== 'touch') { e.preventDefault(); apply(fromX(e)); }
        });
        dk.on(bd.track, 'pointermove', function (e) {
          if (!dragging || dragging.id !== e.pointerId) return;
          if (e.pointerType === 'touch' && !dragging.onKnob) return;   // a finger on the board may be scrolling the page
          dragging.moved = true;
          apply(fromX(e));
        });
        var end = function (e) { if (dragging && dragging.id === e.pointerId) { dragging = null; hint(); } };
        dk.on(bd.track, 'pointerup', end);
        dk.on(bd.track, 'pointercancel', end);
      }
      function grab() {
        if (lap && !lap.stopped) lap.stop();
        dk.emit('grab', { split: v / 100 });
      }
      dk.on(range, 'input', function () { grab(); apply(Number(range.value)); });
      dk.on(range, 'change', function () { hint(); });
      S.seg(vseg, function (val) {
        grab();
        apply(Number(val));   // narrow: a 250ms cross-fade in CSS; reduced motion: an opacity blink only
        vsegSync();
        if ((dk.reduced || !el.classList.contains('is-vert')) && G && bd) dk.from(bd.el, { opacity: 0.4, duration: 0.15, ease: 'none' });
        hint();
      });
      dk.on(range, 'change', vsegSync);
      if (scSeg) {
        S.seg(scSeg.querySelector('.seg'), function (k) {
          key = k;
          seen[k] = 1;
          draw();
          if (G && !dk.reduced) dk.from(boardHost, { opacity: 0, duration: 0.25, ease: 'out' });
          dk.emit('scenario', { scenario: k });
          hint();
        });
      }

      // ------------------------------------------------------------ "다음에 누를 곳"
      var hintT = 0, hintOn = null;
      function pick() {
        var vert = el.classList.contains('is-vert') || dk.reduced;
        var items = vseg.querySelectorAll('.seg__item');
        if (v < 100) return vert ? items[1] : bd.knob;
        if (scSeg) {
          var nx = ORDER.filter(function (k) { return !seen[k]; })[0];
          if (nx) return scSeg.querySelectorAll('.seg__item')[ORDER.indexOf(nx)];
          return el.querySelector('.dm-day-compare__calc');
        }
        return vert ? items[0] : bd.knob;
      }
      function hint() {
        clearTimeout(hintT);
        hintT = setTimeout(function () {
          if (!dk.alive) return;
          var tg = pick();
          if (tg === hintOn && tg && tg.querySelector('.dk-hint')) return;
          hintOn = tg;
          dk.hint(tg);
        }, 0);
      }

      // ------------------------------------------------------------ first frame and the lap
      draw();
      layout();
      if ('ResizeObserver' in window) { ro = new ResizeObserver(function () { layout(); }); ro.observe(el); }
      S.fonts && S.fonts.then && S.fonts.then(function () { if (dk.alive) fit(); });
      var lastFocus = null;   // the lap's pause button may hold focus when the lap stops (B3: first Tab lost)
      dk.on(root, 'focusin', function (e) { lastFocus = e.target; });
      lap = dk.auto(async function (step) {
        await step.wait(900);
        var o = { x: v };
        dk.to(o, { x: 100, duration: 2.6, ease: 'inOut', onUpdate: function () { if (lap && !lap.stopped) apply(o.x); } });
        await step.wait(2700);
        apply(100);
        vsegSync();
        await step.wait(600);
      }, { controls: a.tools, onStop: function () {
        vsegSync();
        hint();
        if ((!document.activeElement || document.activeElement === document.body) && lastFocus && (!lastFocus.isConnected || getComputedStyle(lastFocus).visibility === 'hidden')) (el.classList.contains('is-vert') ? vseg.querySelector('input') : range).focus({ preventScroll: true });
      } });
      hint();

      return {
        destroy: function () { clearTimeout(hintT); if (ro) ro.disconnect(); },
        // pages scrub this with ScrollTrigger: 0 = all 지금, 1 = all 다시 짜면 (no tween). Ignored under reduced motion.
        setSplit: function (p) {
          if (dk.reduced || !dk.alive) return;
          if (lap && !lap.stopped) lap.stop();
          apply((Number(p) || 0) * 100);
          vsegSync();
        }
      };
    }
  });
})();
