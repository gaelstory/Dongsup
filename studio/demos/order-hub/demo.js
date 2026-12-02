/* order-hub: 주문이 알아서 모이는 화면 (PLAN-v2.md 5.2). Built only from the demo kit (SHELL-CONTRACT.md 6).
   Story: orders from three channels fly into one table, stock drops, and when 도라지청 goes under its line a
   발주서 draft rises from the bottom. Every number on screen is computed from the order list below, so the
   channel counts, the stock, the daily total and the table always agree.
   Stock model: ITEMS.morning is the 09:00 count (5.2's figures); the panel shows it minus today's orders, so
   도라지청 opens at 21, drops under 20 at the 4th order of the lap and reads 18 after 조우진's order (5.2's note). */
(function () {
  'use strict';
  var S = window.Sondeol;
  if (!S || !S.demos) return;

  var ITEMS = {
    apple: { name: '사과즙', unit: '박스', morning: 132, base: 40, price: 29000 },
    pear: { name: '배즙', unit: '박스', morning: 58, base: 30, price: 32000 },
    doraji: { name: '도라지청', unit: '병', morning: 23, base: 20, price: 18000, supplier: '다온식품', reorder: 40 },
    yuja: { name: '유자차', unit: '병', morning: 75, base: 25, price: 15000 }
  };
  var ITEM_IDS = ['apple', 'pear', 'doraji', 'yuja'];
  var MAX = 140;   // one scale for every stock bar, so the items compare
  var SRC = { a: '쇼핑몰 A', b: '오픈마켓 B', tel: '전화', msg: '메신저' };
  var ICON = {
    a: '<path d="M4.5 7h11l-1 9.5h-9zM7.5 7V5.8a2.5 2.5 0 0 1 5 0V7"/>',
    b: '<path d="M3.5 8.5 5 4h10l1.5 4.5zM5 10.5V16h10v-5.5M8.5 16v-3.5h3V16"/>',
    talk: '<path d="M4 5h12v8H9.2L6 15.8V13H4z"/>'
  };
  var GROUPS = [{ id: 'a', name: '쇼핑몰 A' }, { id: 'b', name: '오픈마켓 B' }, { id: 'talk', name: '전화와 메신저' }];
  var START = [
    ['09:02', 'a', '김서윤', 'apple', 2, 'done'],
    ['09:10', 'tel', '대성식당', 'yuja', 6, 'done'],
    ['09:18', 'b', '이도현', 'pear', 1, 'wait'],
    ['09:31', 'a', '박지호', 'apple', 1, 'wait'],
    ['09:40', 'msg', '한솔분식', 'doraji', 2, 'wait']
  ];
  // 5.2's seven orders; 최하린's comes 4th so the four-order lap ends on the 발주서 drawer (5.2 미니)
  var INCOMING = [
    ['09:52', 'a', '정민재', 'apple', 3],
    ['10:05', 'tel', '미래급식', 'pear', 10],
    ['10:14', 'a', '강예은', 'yuja', 2],
    ['10:26', 'b', '최하린', 'doraji', 2],
    ['10:33', 'b', '조우진', 'doraji', 1],
    ['10:47', 'msg', '온누리반점', 'apple', 5],
    ['10:58', 'a', '윤소율', 'pear', 2]
  ];
  var ADDR = ['12-3', '45-1', '8-7', '27-2', '3-9', '16-4', '31-8', '5-2', '22-6', '9-1', '40-3', '18-5'];
  var LAP = 4;
  var nUid = 0;

  function svg(paths) {
    return '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">' + paths + '</svg>';
  }
  function groupOf(src) { return src === 'tel' || src === 'msg' ? 'talk' : src; }
  function invNo(n) { return '6120-' + (1000 + n); }
  function order(r, i, status) {
    return { n: i + 1, time: r[0], src: r[1], who: r[2], item: r[3], qty: r[4], amount: ITEMS[r[3]].price * r[4], status: status, inv: status ? invNo(i + 1) : null };
  }
  function stockOf(orders, id) {
    return orders.reduce(function (s, o) { return o.item === id ? s - o.qty : s; }, ITEMS[id].morning);
  }
  // 출고 대기 -> 송장 준비됨 (the invoice number is in) -> 출고 완료; the 출고 대기 filter keeps both open states
  function stChip(dk, o) { return o.status === 'done' ? dk.chip('출고 완료', 'ok') : o.inv ? dk.chip('송장 준비됨', 'info') : dk.chip('출고 대기', 'idle'); }

  // one table row (also used by the poster)
  function rowEl(dk, o, full) {
    var it = ITEMS[o.item];
    var who = full ? dk.el('button', { class: 'dm-order-hub__who', type: 'button', text: o.who, 'aria-label': o.who + ' 주문 상세 보기' }) : o.who;
    return dk.el('tr', { 'data-n': o.n, 'data-clickable': full ? '' : null }, [
      dk.el('td', { class: 'c-time', text: o.time }),
      dk.el('td', { class: 'c-src', text: SRC[o.src] }),
      dk.el('td', { class: 'c-who' }, [who]),
      dk.el('td', { class: 'c-item' }, [it.name, dk.el('span', { class: 'c-qi', text: ' ' + o.qty })]),
      dk.el('td', { class: 'num c-qty', text: o.qty }),
      dk.el('td', { class: 'num c-amt', text: dk.won(o.amount) }),
      dk.el('td', { class: 'c-inv', text: o.inv || '준비 중' }),
      dk.el('td', { class: 'c-st' }, [stChip(dk, o)])
    ]);
  }
  function tableEl(dk, caption) {
    var heads = [['시각', 'c-time'], ['들어온 곳', 'c-src'], ['주문자', 'c-who'], ['품목', 'c-item'], ['수량', 'num c-qty'], ['금액', 'num c-amt'], ['송장', 'c-inv'], ['상태', 'c-st']];
    var tbody = dk.el('tbody');
    var table = dk.el('table', { class: 'dk-table dm-order-hub__table' }, [
      dk.el('caption', { class: 'visually-hidden', text: caption }),
      dk.el('thead', null, [dk.el('tr', null, heads.map(function (h) { return dk.el('th', { scope: 'col', class: h[1], text: h[0] }); }))]),
      tbody
    ]);
    return { table: table, tbody: tbody };
  }
  function skuEl(dk, id) {
    var it = ITEMS[id];
    var val = dk.el('span', { class: 'dm-order-hub__skuval' });
    var fill = dk.el('span', { class: 'dm-order-hub__fill' });
    var note = dk.el('span', { class: 'dm-order-hub__skunote' });
    var el = dk.el('div', { class: 'dm-order-hub__sku', 'data-item': id }, [
      dk.el('p', { class: 'dm-order-hub__skutop' }, [dk.el('span', { class: 'dm-order-hub__skuname', text: it.name }), val]),
      dk.el('span', { class: 'dm-order-hub__bar', 'aria-hidden': 'true' }, [fill, dk.el('span', { class: 'dm-order-hub__mark', style: { left: (it.base / MAX * 100) + '%' } })]),
      note
    ]);
    return { el: el, val: val, fill: fill, note: note };
  }
  function setSku(dk, sku, id, n) {
    var it = ITEMS[id];
    sku.val.textContent = dk.num(n) + it.unit;
    sku.fill.style.transform = 'scaleX(' + Math.max(0, Math.min(1, n / MAX)).toFixed(4) + ')';
    sku.fill.classList.toggle('is-low', n < it.base);
  }

  S.demos.register('order-hub', {
    title: '주문이 알아서 모이는 화면',
    learn: '여러 곳에서 들어온 주문이 한 표에 모이고, 재고와 발주까지 이어지는 모습',

    poster: function (root, opts) {
      var dk = (opts && opts.dk) || S.dk;
      var wrap = dk.el('div', { class: 'dm-order-hub dm-order-hub--poster' });
      root.appendChild(wrap);
      var a = dk.app(wrap, { title: '통합 주문표' });
      var orders = START.map(function (r, i) { return order(r, i, r[5]); });
      INCOMING.slice(0, LAP).forEach(function (r) { var o = order(r, orders.length, 'wait'); orders.push(o); });
      var t = tableEl(dk, '통합 주문표');
      orders.slice(-3).reverse().forEach(function (o) { t.tbody.appendChild(rowEl(dk, o, false)); });
      a.body.appendChild(dk.el('div', { class: 'dm-order-hub__box' }, [t.table]));
      var low = stockOf(orders, 'doraji');
      wrap.appendChild(dk.el('div', { class: 'dm-order-hub__peek' }, [
        dk.el('p', { class: 'dm-order-hub__dtitle' }, ['발주서 초안 ', dk.chip('확인 필요', 'warn')]),
        dk.el('p', { class: 'dm-order-hub__dtext', text: '도라지청 ' + low + '병, 기준 20병 아래. 다온식품 앞 40병' })
      ]));
    },

    mount: function (root, opts) {
      var dk = opts.dk;
      var full = opts.mode === 'full';
      var G = window.gsap;
      var uid = ++nUid;
      var orders = START.map(function (r, i) { return order(r, i, r[5]); });
      var next = 0;
      var draft = { item: null, open: false, approved: false, qty: 40, editing: false };
      var filter = 'all';
      var current = null;      // order open in the detail panel (full)
      var shown = {};          // stock numbers on screen (they lag the state while an order is in flight)

      var el = dk.el('div', { class: 'dm-order-hub' + (full ? ' is-full' : '') });
      root.appendChild(el);
      var a = dk.app(el, { title: '통합 주문표' });
      a.bar.querySelector('.tag-ex').innerHTML = '예시<span class="dm-order-hub__tagw">&nbsp;데이터</span>';   // 예시 alone on narrow bars, so the title is never cut (P-14)

      // ---- sources (들어오는 곳)
      var srcCount = {};
      var srcRow = {};
      var srcs = dk.el('section', { class: 'dm-order-hub__srcs', 'aria-label': '들어오는 곳' }, [dk.el('h3', { class: 'dm-order-hub__h', text: '들어오는 곳' })]);
      GROUPS.forEach(function (g) {
        srcCount[g.id] = dk.el('span', { class: 'dm-order-hub__scount' });
        srcRow[g.id] = dk.el('p', { class: 'dm-order-hub__s' }, [
          dk.html(svg(ICON[g.id])),
          dk.el('span', { class: 'dm-order-hub__sname', text: g.name }),
          srcCount[g.id]
        ]);
        srcs.appendChild(srcRow[g.id]);
      });

      // ---- table
      var main = dk.el('div', { class: 'dm-order-hub__main' });
      var t = tableEl(dk, '통합 주문표: 여러 곳에서 들어온 주문');
      var box = dk.el('div', { class: 'dm-order-hub__box', tabindex: full ? '0' : null, 'aria-label': full ? '통합 주문표' : null }, [t.table]);   // the mini has nothing to scroll
      var sum = null, seg = null, excel = null;
      if (full) {
        var name = 'dm-oh-f' + uid;
        seg = dk.html('<div class="seg seg--sm" role="radiogroup" aria-label="상태로 거르기">' +
          [['all', '전체'], ['wait', '출고 대기'], ['done', '출고 완료']].map(function (f, i) {
            return '<label class="seg__item"><input type="radio" name="' + name + '" value="' + f[0] + '"' + (i ? '' : ' checked') + '><span>' + f[1] + '</span></label>';
          }).join('') + '</div>');
        sum = dk.el('p', { class: 'dm-order-hub__sum', 'aria-live': 'polite' });
        excel = dk.el('button', { class: 'dk-btn', type: 'button', text: '엑셀로 내려받기' });
        main.appendChild(dk.el('div', { class: 'dm-order-hub__tools' }, [seg, sum, excel]));
      }
      main.appendChild(box);

      // ---- stock (재고)
      var skus = {};
      var skuWrap = dk.el('div', { class: 'dm-order-hub__skus' });
      ITEM_IDS.forEach(function (id) { skus[id] = skuEl(dk, id); skuWrap.appendChild(skus[id].el); });
      var stock = dk.el('section', { class: 'dm-order-hub__stock', 'aria-label': '재고' }, [
        dk.el('p', { class: 'dm-order-hub__stockh' }, [dk.el('span', { class: 'dm-order-hub__h', text: '재고' }), dk.el('span', { class: 'dm-order-hub__legend', text: '세로선은 기준 수량' })]),
        skuWrap
      ]);

      var grid = dk.el('div', { class: 'dm-order-hub__grid' }, [srcs, stock, main]);
      var said = dk.el('p', { class: 'visually-hidden', 'aria-live': 'polite' });   // the draft is announced once (P-2)
      el.appendChild(said);
      a.body.appendChild(grid);

      // ---- buttons
      var addBtn = dk.el('button', { class: 'dk-btn dk-btn--primary dm-order-hub__add', type: 'button', text: '주문 1건 들어오게 하기' });
      var again = dk.el('button', { class: 'dk-btn dm-order-hub__again', type: 'button', 'aria-label': '처음부터 다시' }, [
        dk.html(svg('<path d="M4.6 10a5.4 5.4 0 1 0 1.7-3.9M4.4 3.6v3h3"/>')),
        dk.el('span', { class: 'dm-order-hub__againtx', text: '처음부터 다시', 'aria-hidden': 'true' })
      ]);
      a.body.appendChild(dk.el('div', { class: 'dm-order-hub__foot' }, [addBtn, again]));

      // ---- 발주서 drawer
      var dQty = dk.el('span', { class: 'dm-order-hub__qty' });
      var dLine = dk.el('p', { class: 'dm-order-hub__dtext' });
      var edit = dk.el('button', { class: 'dk-btn', type: 'button', text: '수량 고치기' });
      var approve = dk.el('button', { class: 'dk-btn dk-btn--primary', type: 'button', text: '발주 승인' });
      var drawerTitle = 'dm-oh-d' + uid;
      var drawer = dk.el('div', { class: 'dk-drawer dm-order-hub__drawer', role: 'region', 'aria-labelledby': drawerTitle }, [
        dk.el('p', { class: 'dm-order-hub__dtitle', id: drawerTitle }, ['발주서 초안이 준비되었습니다 ', dk.chip('확인 필요', 'warn')]),
        dLine,
        dk.el('div', { class: 'dm-order-hub__dact' }, [edit, approve])
      ]);
      a.body.appendChild(drawer);

      // ---- order detail (full)
      var slide = null, dl = null, shipBtn = null, closeBtn = null;
      if (full) {
        dl = dk.el('dl', { class: 'dm-order-hub__dl' });
        shipBtn = dk.el('button', { class: 'dk-btn dk-btn--primary', type: 'button', text: '출고 완료로 바꾸기' });
        closeBtn = dk.el('button', { class: 'dk-btn', type: 'button', text: '닫기' });
        slide = dk.el('div', { class: 'dk-slide dm-order-hub__detail', role: 'region', 'aria-label': '주문 상세' }, [
          dk.el('p', { class: 'dm-order-hub__dtitle', text: '주문 상세' }), dl,
          dk.el('div', { class: 'dm-order-hub__dact' }, [closeBtn, shipBtn])
        ]);
        stock.appendChild(slide);
      }

      // ------------------------------------------------------------ rendering
      function counts() {
        var c = { a: 0, b: 0, talk: 0 };
        orders.forEach(function (o) { c[groupOf(o.src)] += 1; });
        GROUPS.forEach(function (g) { srcCount[g.id].textContent = '오늘 ' + c[g.id] + '건'; });
      }
      function totals() {   // the line follows the filter, so it matches the rows on screen (P-3)
        if (!sum) return;
        var all = orders.filter(function (o) { return o._row; });
        var vis = all.filter(function (o) { return filter === 'all' || o.status === filter; });
        var won = vis.reduce(function (s, o) { return s + o.amount; }, 0);
        sum.textContent = filter === 'all' ? '오늘 ' + all.length + '건, 합계 ' + dk.won(won) :
          (filter === 'done' ? '출고 완료 ' : '출고 대기 ') + vis.length + '건, ' + dk.won(won) + ' (오늘 전체 ' + all.length + '건)';
      }
      function setInv(o) {
        o.inv = invNo(o.n);
        if (!o._row) return;
        o._row.querySelector('.c-inv').textContent = o.inv;
        var c = o._row.querySelector('.c-st');
        c.textContent = '';
        c.appendChild(stChip(dk, o));
      }
      function applyFilter(tr, o) { tr.hidden = filter !== 'all' && o.status !== filter; }
      function insertRow(o, instant) {
        var tr = rowEl(dk, o, full);
        o._row = tr;
        applyFilter(tr, o);
        t.tbody.insertBefore(tr, t.tbody.firstChild);
        box.scrollTop = 0;
        if (!instant) {
          if (dk.reduced) dk.from(tr, { opacity: 0, duration: 0.15, ease: 'none' });
          else { tr.classList.add('dk-row--new'); dk.wait(1300).then(function () { tr.classList.remove('dk-row--new'); }); }
        }
        totals();
      }
      function showStock(id, animate) {
        var n = stockOf(orders, id);
        var from = shown[id];
        shown[id] = n;
        setSku(dk, skus[id], id, n);
        var it = ITEMS[id];
        var note = skus[id].note;
        note.textContent = '';
        if (draft.approved && draft.item === id) {
          note.appendChild(dk.el('span', { class: 'dm-order-hub__flag is-ok' }, [dk.html(svg('<path d="M4.5 10.5 8 14l7.5-8"/>')), '발주 완료']));
          note.appendChild(dk.el('span', { class: 'dm-order-hub__sub', text: '입고 예정 3일 뒤' }));
        } else if (n < it.base) {
          note.appendChild(dk.el('span', { class: 'dm-order-hub__flag is-warn' }, [dk.html(svg('<path d="M10 3.5 17 16H3zM10 8.5v3.5M10 14.2v.1"/>')),
            dk.el('span', { class: 'dm-order-hub__long', text: '기준 ' + it.base + ' 아래' }), dk.el('span', { class: 'dm-order-hub__short', text: '기준 아래' })]));
        } else note.appendChild(dk.el('span', { class: 'dm-order-hub__sub', text: '기준 ' + it.base }));
        if (animate && from != null && from !== n && G && !dk.reduced) {
          dk.count(skus[id].val, n, { from: from, dur: 0.4, format: function (v) { return dk.num(v) + it.unit; } });
          dk.from(skus[id].fill, { scaleX: Math.max(0, from / MAX), duration: 0.4, ease: 'out' });
        }
      }
      function drawDraft() {
        var it = ITEMS[draft.item || 'doraji'];
        dLine.textContent = '';
        dLine.appendChild(document.createTextNode(it.supplier + ' 앞 발주서 초안, ' + it.name + ' '));
        if (draft.editing) {
          var inp = dk.el('input', { class: 'dk-input dm-order-hub__qin', type: 'number', min: '10', max: '200', step: '10', value: String(draft.qty), 'aria-label': '발주 수량(병)' });
          dk.on(inp, 'input', function () { var v = Math.round(Number(inp.value)); if (v >= 1 && v <= 999) draft.qty = v; });
          dLine.appendChild(inp);
          dLine.appendChild(document.createTextNode('병, 지난 석 달 평균 주문량 기준'));
          return inp;
        }
        dQty.textContent = draft.qty + '병';
        dLine.appendChild(dQty);
        dLine.appendChild(document.createTextNode(', 지난 석 달 평균 주문량 기준'));
        return null;
      }
      function openDraft() {
        if (draft.open || draft.approved) return;
        draft.open = true;
        drawDraft();
        room(true);
        drawer.classList.add('is-open');
        addBtn.classList.remove('dk-btn--primary');   // one filled button while the draft waits (P-1)
        said.textContent = '발주서 초안이 준비되었습니다. ' + ITEMS[draft.item].supplier + ' 앞, ' + ITEMS[draft.item].name + ' ' + draft.qty + ITEMS[draft.item].unit;
        dk.emit('draft', { item: draft.item });
        hint();
      }
      function closeDraft() { draft.open = false; drawer.classList.remove('is-open'); addBtn.classList.add('dk-btn--primary'); room(false); }
      // low slots (I-1): when the draft would cover the newest row, the sources strip steps aside while it is open
      function room(on) {
        if (on === el.classList.contains('is-draft')) return;
        if (on) {
          var tr = t.tbody.querySelector('tr:not([hidden])');
          if (!tr || root.clientWidth >= 1000) return;   // wide: the draft sits beside the stock column
          if (tr.getBoundingClientRect().bottom <= a.body.getBoundingClientRect().bottom - drawer.offsetHeight) return;
        }
        // the sources fade and the stock and table slide up over their place: the mini keeps its height (contract v3)
        el.classList.toggle('is-draft', on);
        var dy = on ? -(srcs.offsetHeight + (parseFloat(getComputedStyle(grid).rowGap) || 0)) : 0;
        if (G && !dk.reduced) {
          dk.to([stock, main], { y: dy, duration: 0.3, ease: 'out', overwrite: true });
          dk.to(srcs, { opacity: on ? 0 : 1, duration: 0.2, ease: 'out', overwrite: true });
        } else {
          stock.style.transform = main.style.transform = dy ? 'translateY(' + dy + 'px)' : '';
          srcs.style.opacity = on ? '0' : '';
        }
        srcs.style.visibility = on ? 'hidden' : '';
      }

      // a cobalt line from the new row to its stock bar and a floating "-3"; orange when the line is crossed
      var linkSvg = null;
      function link(o, warn) {
        var tr = o._row, sku = skus[o.item];
        if (!tr || tr.hidden || !G || dk.reduced) return;
        var g = grid.getBoundingClientRect(), r1 = tr.querySelector('.c-item').getBoundingClientRect(), bar = sku.fill.parentNode.getBoundingClientRect();
        if (!r1.width || !bar.width) return;
        if (!linkSvg) { linkSvg = dk.el('svg', { class: 'dm-order-hub__link', 'aria-hidden': 'true', focusable: 'false' }); grid.appendChild(linkSvg); }
        linkSvg.setAttribute('viewBox', '0 0 ' + Math.round(g.width) + ' ' + Math.round(g.height));
        var x1 = r1.left - g.left + Math.min(r1.width, 72), y1 = r1.top + r1.height / 2 - g.top;
        var x2 = bar.left - g.left + bar.width * Math.max(0.03, Math.min(1, stockOf(orders, o.item) / MAX)), y2 = bar.top + bar.height / 2 - g.top;
        var mx = (x1 + x2) / 2;
        var path = dk.el('path', { class: 'dm-order-hub__lp' + (warn ? ' is-warn' : ''), d: 'M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'C' + mx.toFixed(1) + ' ' + y1.toFixed(1) + ' ' + mx.toFixed(1) + ' ' + y2.toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1) });
        linkSvg.appendChild(path);
        var len = path.getTotalLength();
        dk.set(path, { strokeDasharray: len, strokeDashoffset: len });
        dk.tl({ onComplete: function () { path.remove(); } }).to(path, { strokeDashoffset: 0, duration: 0.35, ease: 'out' }).to(path, { opacity: 0, duration: 0.2, ease: 'out' }, '+=0.3');
        var vr = sku.val.getBoundingClientRect();
        var dEl = dk.el('span', { class: 'dm-order-hub__delta' + (warn ? ' is-warn' : ''), 'aria-hidden': 'true', text: '−' + o.qty });
        grid.appendChild(dEl);
        var dx = vr.right - g.left - dEl.offsetWidth, dy = vr.top - g.top - dEl.offsetHeight + 2;
        dk.tl({ onComplete: function () { dEl.remove(); } }).fromTo(dEl, { x: dx, y: dy + 6, opacity: 0 }, { y: dy - 6, opacity: 1, duration: 0.3, ease: 'out' }, 0.25).to(dEl, { y: dy - 12, opacity: 0, duration: 0.3, ease: 'out' }, '+=0.35');
        if (warn) dk.fromTo(sku.el.querySelector('.dm-order-hub__mark'), { scaleY: 1.8 }, { scaleY: 1, duration: 0.35, ease: 'out', delay: 0.35 });
      }

      function showDetail(o) {
        if (!slide) return;
        current = o;
        orders.forEach(function (x) { if (x._row) x._row.classList.toggle('is-selected', x === o); });
        var it = ITEMS[o.item];
        dl.textContent = '';
        [['주문 번호', '1130-' + String(o.n).padStart(3, '0')], ['시각', '11월 30일 ' + o.time], ['들어온 곳', SRC[o.src]], ['주문자', o.who],
          ['연락처', '010-0000-00' + String(o.n + 10).slice(-2)], ['받는 곳', '○○동 ' + ADDR[(o.n - 1) % ADDR.length]],
          ['품목', it.name + ' ' + o.qty + it.unit], ['금액', dk.won(o.amount)], ['송장', o.inv || '준비 중'], ['상태', o.status === 'done' ? '출고 완료' : '출고 대기']
        ].forEach(function (p) { dl.appendChild(dk.el('div', null, [dk.el('dt', { text: p[0] }), dk.el('dd', { text: p[1] })])); });
        shipBtn.hidden = o.status === 'done';
        slide.classList.add('is-open');
        hint();
      }
      function hideDetail(focusRow) {
        if (!slide || !current) return;
        var o = current;
        current = null;
        slide.classList.remove('is-open');
        if (o._row) o._row.classList.remove('is-selected');
        if (focusRow && o._row) { var b = o._row.querySelector('button'); if (b) b.focus({ preventScroll: true }); }
        hint();
      }

      // ------------------------------------------------------------ the one action: an order arrives
      function fly(o) {
        if (dk.reduced || !G) return Promise.resolve();
        var from = srcRow[groupOf(o.src)];
        var g = grid.getBoundingClientRect(), r1 = from.getBoundingClientRect(), r2 = box.getBoundingClientRect();
        var head = t.table.tHead.getBoundingClientRect();
        if (!r1.width || !r2.width) return Promise.resolve();
        var chip = dk.el('span', { class: 'dm-order-hub__fly', 'aria-hidden': 'true', text: o.who + ' ' + ITEMS[o.item].name + ' ' + o.qty });
        grid.appendChild(chip);
        var y1 = (head.height ? head.bottom : r2.top) - g.top + 6;
        return new Promise(function (res) {
          var tl = dk.tl({ onComplete: function () { chip.remove(); res(); } });
          tl.fromTo(chip, { x: r1.left - g.left + 8, y: r1.top - g.top + (r1.height - 28) / 2, opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.15, ease: 'out' })
            .to(chip, { x: r2.left - g.left + 8, y: y1, duration: 0.5, ease: 'inOut' })
            .to(chip, { opacity: 0, duration: 0.12, ease: 'out' });
        });
      }
      function arrive(o, crossed, instant) {
        if (instant || dk.reduced || !G) {
          insertRow(o, instant);
          showStock(o.item, false);
          setInv(o);
          if (crossed) openDraft();
          return;
        }
        dk.run(async function () {
          await fly(o);
          insertRow(o);
          await dk.wait(250);
          link(o, crossed);
          await dk.wait(200);
          showStock(o.item, true);
          await dk.wait(600);
          setInv(o);
          if (crossed) { await dk.wait(300); openDraft(); }
        });
      }
      function addNext(instant) {
        if (next >= INCOMING.length) return;
        var r = INCOMING[next];
        next += 1;
        var before = stockOf(orders, r[3]);
        var o = order(r, orders.length, 'wait');
        o.inv = null;
        orders.push(o);
        var it = ITEMS[o.item];
        var crossed = !draft.item && it.supplier && before >= it.base && stockOf(orders, o.item) < it.base;
        if (crossed) draft.item = o.item;
        counts();
        buttons();
        arrive(o, crossed, instant);
        dk.emit('order', { n: orders.length });
        hint();
      }
      function buttons() {
        var left = INCOMING.length - next;
        addBtn.disabled = left <= 0;
        addBtn.textContent = left > 0 ? '주문 1건 들어오게 하기' : '예시 주문을 모두 받았습니다';
      }

      // ------------------------------------------------------------ "다음에 누를 곳" (always one)
      var hintT = 0, hintOn = null;
      function reveal(x) {   // the hinted control comes into view inside its own scroll box, never the page (I-11)
        var sc = x.parentElement;
        while (sc && sc !== root) {
          var oy = getComputedStyle(sc).overflowY;
          if ((oy === 'auto' || oy === 'scroll') && sc.scrollHeight > sc.clientHeight + 1) {
            var r = x.getBoundingClientRect(), b = sc.getBoundingClientRect();
            if (r.top < b.top) sc.scrollTop -= b.top - r.top + 8; else if (r.bottom > b.bottom) sc.scrollTop += r.bottom - b.bottom + 8;
            return;
          }
          sc = sc.parentElement;
        }
      }
      function pick() {
        if (draft.open) return approve;
        if (current) return current.status === 'wait' ? shipBtn : closeBtn;
        if (!addBtn.disabled) return addBtn;
        return again;
      }
      function hint() {
        clearTimeout(hintT);
        hintT = setTimeout(function () {
          if (!dk.alive) return;
          var tg = pick();
          if (tg === hintOn && tg && tg.querySelector('.dk-hint')) return;
          hintOn = tg;
          dk.hint(tg);
          if (tg) reveal(tg);
        }, 0);
      }

      // ------------------------------------------------------------ wiring
      dk.on(addBtn, 'click', function () { addNext(false); });
      dk.on(again, 'click', function () { if (root.parentNode) root.parentNode.setAttribute('data-dm-refocus', ''); dk.restart(); });
      dk.on(edit, 'click', function () {
        draft.editing = true;
        edit.hidden = true;
        var inp = drawDraft();
        if (inp) { inp.focus({ preventScroll: true }); inp.select(); }
      });
      dk.on(approve, 'click', function () {
        draft.approved = true;
        draft.editing = false;
        closeDraft();
        showStock(draft.item, false);
        dk.toast('발주를 승인했습니다. ' + ITEMS[draft.item].name + ' ' + draft.qty + ITEMS[draft.item].unit + ', 입고 예정 3일 뒤');
        dk.emit('approve', { item: draft.item, qty: draft.qty });
        hint();
        addBtn.focus({ preventScroll: true });
      });
      if (full) {
        S.seg(seg, function (v) {
          filter = v;
          orders.forEach(function (o) { if (o._row) applyFilter(o._row, o); });
          totals();
          if (current && current._row && current._row.hidden) hideDetail(false);
        });
        dk.on(excel, 'click', function () { dk.toast('실제 시스템에서는 지금 보이는 표가 엑셀 파일로 저장됩니다'); });
        dk.on(t.tbody, 'click', function (e) {
          var tr = e.target.closest('tr[data-n]');
          if (!tr) return;
          var o = orders[Number(tr.getAttribute('data-n')) - 1];
          if (o) showDetail(o);
        });
        dk.on(closeBtn, 'click', function () { hideDetail(true); });
        dk.on(shipBtn, 'click', function () {
          if (!current) return;
          var o = current;
          o.status = 'done';
          if (!o.inv) o.inv = invNo(o.n);
          var cell = o._row.querySelector('.c-st');
          cell.textContent = '';
          cell.appendChild(stChip(dk, o));
          applyFilter(o._row, o);
          totals();
          dk.toast(o.who + ' 주문을 출고 완료로 바꿨습니다');
          if (o._row.hidden) hideDetail(false); else showDetail(o);
          closeBtn.focus({ preventScroll: true });
        });
        dk.on(el, 'keydown', function (e) { if (e.key === 'Escape' && current) hideDetail(true); });
      }

      // ------------------------------------------------------------ first frame
      orders.forEach(function (o) { insertRow(o, true); });
      ITEM_IDS.forEach(function (id) { showStock(id, false); });
      counts();
      buttons();
      drawDraft();

      if (dk.reduced) {
        // reduced motion: the end of the lap as a still (four orders in, the draft waiting for approval)
        for (var i = 0; i < LAP; i++) addNext(true);
      }
      var lastFocus = null;   // the lap's pause button may hold focus when the lap stops
      dk.on(root, 'focusin', function (e) { lastFocus = e.target; });
      dk.auto(async function (step) {
        await step.wait(900);
        for (var k = 0; k < LAP; k++) {
          addNext(false);
          await step.wait(k === LAP - 1 ? 2600 : 1700);
        }
      }, { controls: a.tools, onStop: function () { hint(); if ((!document.activeElement || document.activeElement === document.body) && lastFocus && (!lastFocus.isConnected || getComputedStyle(lastFocus).visibility === 'hidden')) addBtn.focus({ preventScroll: true }); } });
      hint();

      var slot = root.parentNode;   // after [처음부터 다시] the keyboard lands on the main button again (I-7)
      if (slot && slot.hasAttribute('data-dm-refocus')) {   // after mount returns, and only if the kit has not placed focus already
        slot.removeAttribute('data-dm-refocus');
        setTimeout(function () { if (dk.alive && !root.contains(document.activeElement)) addBtn.focus({ preventScroll: true }); }, 0);
      }

      return { destroy: function () { clearTimeout(hintT); } };
    }
  });
})();
