/* statement-scan: 거래명세서 사진을 표로 (PLAN-v2.md 5.3). Built only from the demo kit (SHELL-CONTRACT.md 6).
   The "photo" is an SVG drawing of a paper statement with real text. A scan line passes, the read rows fill the
   table, and the reader stops only where it is unsure: a smudged unit price (statement 1) and a hand-corrected
   quantity (statement 2). Each question is checked against the printed amounts, so a wrong pick is refused. */
(function () {
  'use strict';
  var S = window.Sondeol;
  if (!S || !S.demos) return;

  var DOCS = [
    {
      id: 'garam', supplier: '가람상회', seal: '가람', date: '11월 28일', no: '1128-07',
      rows: [['양파', 20, 'kg', 1400], ['대파', 10, '단', 2800], ['계란', 30, '판', 6900], ['두부', 40, '모', 1250], ['깐마늘', 5, 'kg', 9800]],
      asks: [
        { kind: 'pick', row: 4, field: 'price', shown: '9,?00', options: [9800, 9300], label: '깐마늘 단가',
          text: '9,800 또는 9,300으로 읽혔습니다. 합계 362,000원과 맞는 값은 9,800입니다.', why: '합계와 맞는 값' },
        { kind: 'match', row: 4, field: 'name', to: '마늘(깐 것)', label: '깐마늘 품목 이름',
          text: '"깐마늘"을 등록된 품목 "마늘(깐 것)"으로 맞출까요?', why: '등록된 품목으로 맞춤' }
      ]
    },
    {
      id: 'nuri', supplier: '누리유통', seal: '누리', date: '11월 29일', no: '1129-02',
      rows: [['식용유 18L', 2, '통', 38000], ['밀가루 20kg', 1, '포', 21500], ['설탕 15kg', 1, '포', 24000], ['간장 13L', 2, '통', 27000], ['식초 1.8L', 6, '병', 2900], ['참기름 1.8L', 1, '병', 31000]],
      hand: { row: 4, printed: 4 },
      asks: [
        { kind: 'pick', row: 4, field: 'qty', shown: '4 또는 6', options: [6, 4], label: '식초 수량',
          text: '인쇄된 4 위에 손글씨로 6이 적혀 있습니다. 금액 17,400원과 맞는 수량은 6입니다.', why: '손글씨 수정, 금액과 맞는 값' }
      ]
    },
    {
      id: 'saegil', supplier: '새길설비', seal: '새길', date: '11월 29일', no: '1129-11',
      rows: [['PVC 파이프 50mm', 4, '개', 6500], ['엘보 50mm', 6, '개', 1200], ['배관 클립', 20, '개', 300], ['실리콘(백색)', 3, '개', 4800]],
      asks: []
    }
  ];
  var BOOK = [['11월 27일', '다온식품', '쌀 20kg', '2포', 104000], ['11월 27일', '다온식품', '고춧가루 1kg', '3봉', 54000], ['11월 27일', '누리유통', '물엿 5kg', '2통', 19800]];
  var nUid = 0;

  function num(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function amount(r) { return r[1] * r[3]; }
  function total(doc) { return doc.rows.reduce(function (s, r) { return s + amount(r); }, 0); }
  function icon(paths) {
    return '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">' + paths + '</svg>';
  }

  // ---------------------------------------------------------------- the paper (SVG drawing with real text)
  var W = 300, TOP = 120, RH = 26;
  function paperH(doc) { return TOP + RH * (doc.rows.length + 1) + 64; }
  function paper(dk, doc, uid) {
    var H = paperH(doc), y0 = TOP + RH;
    var p = [];
    p.push('<svg class="dm-statement-scan__svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + doc.supplier + ' 거래명세서 사진(그림). ' + doc.date + ', ' + doc.rows.length + '줄, 합계 ' + num(total(doc)) + '원">');
    p.push('<defs><filter id="dm-ss-blur' + uid + '" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6"/></filter></defs>');
    p.push('<rect class="s-paper" width="' + W + '" height="' + H + '"/>');
    p.push('<text class="s-title" x="150" y="36" text-anchor="middle">거래명세서</text>');
    p.push('<text class="s-lab" x="22" y="66">공급자</text><text class="s-val" x="66" y="66">' + doc.supplier + '</text>');
    p.push('<text class="s-lab" x="22" y="86">받는 곳</text><text class="s-val" x="66" y="86">예시 식당</text>');
    p.push('<text class="s-lab" x="278" y="66" text-anchor="end">' + doc.date + '</text><text class="s-lab" x="278" y="86" text-anchor="end">번호 ' + doc.no + '</text>');
    p.push('<g class="s-seal" transform="rotate(-10 156 66)"><circle cx="156" cy="66" r="13"/><text x="156" y="70" text-anchor="middle">' + doc.seal + '</text></g>');
    p.push('<rect class="s-head" x="14" y="' + TOP + '" width="272" height="' + RH + '"/>');
    var hy = TOP + 17;
    p.push('<text class="s-th" x="22" y="' + hy + '">품목</text><text class="s-th" x="152" y="' + hy + '" text-anchor="end">수량</text><text class="s-th" x="212" y="' + hy + '" text-anchor="end">단가</text><text class="s-th" x="278" y="' + hy + '" text-anchor="end">금액</text>');
    doc.rows.forEach(function (r, i) {
      var y = y0 + i * RH, ty = y + 17;
      p.push('<rect class="s-hl" data-i="' + i + '" x="14" y="' + y + '" width="272" height="' + RH + '"/>');
      p.push('<line class="s-rule" x1="14" x2="286" y1="' + (y + RH) + '" y2="' + (y + RH) + '"/>');
      p.push('<text class="s-td" data-r="' + i + '" data-c="0" x="22" y="' + ty + '">' + r[0] + '</text>');
      if (doc.hand && doc.hand.row === i) {
        p.push('<text class="s-td" data-r="' + i + '" data-c="1" x="152" y="' + ty + '" text-anchor="end">' + doc.hand.printed + r[2] + '</text>');
        p.push('<path class="s-pen" d="M128 ' + (ty - 4) + 'l11 -1"/>');
        p.push('<path class="s-pen" transform="translate(114 ' + (ty - 14) + ')" d="M7 0C3 1 0 5 .6 9.6c.5 3.6 6.6 3.8 7-.2.3-3-3.5-3.8-7-.4"/>');
      } else {
        p.push('<text class="s-td" data-r="' + i + '" data-c="1" x="152" y="' + ty + '" text-anchor="end">' + r[1] + r[2] + '</text>');
      }
      if (doc.id === 'garam' && i === 4) {
        p.push('<text class="s-td" data-r="' + i + '" data-c="2" x="212" y="' + ty + '" text-anchor="end">9,<tspan class="s-faint">8</tspan>00</text>');
        p.push('<ellipse class="s-smudge" cx="192.5" cy="' + (ty - 4.5) + '" rx="6.5" ry="6.5" filter="url(#dm-ss-blur' + uid + ')"/>');
      } else {
        p.push('<text class="s-td" data-r="' + i + '" data-c="2" x="212" y="' + ty + '" text-anchor="end">' + num(r[3]) + '</text>');
      }
      p.push('<text class="s-td" data-r="' + i + '" data-c="3" x="278" y="' + ty + '" text-anchor="end">' + num(amount(r)) + '</text>');
    });
    var ty2 = y0 + doc.rows.length * RH + 20;
    p.push('<text class="s-th" x="22" y="' + ty2 + '">합계</text><text class="s-sum" x="278" y="' + ty2 + '" text-anchor="end">' + num(total(doc)) + '원</text>');
    p.push('<line class="s-rule s-rule--b" x1="14" x2="286" y1="' + (ty2 + 9) + '" y2="' + (ty2 + 9) + '"/>');
    p.push('<text class="s-lab" x="150" y="' + (H - 16) + '" text-anchor="middle">위와 같이 거래합니다.</text>');
    p.push('<rect class="s-ask" x="160" y="0" width="58" height="' + RH + '" rx="3"/>');
    p.push('<g class="s-scan" aria-hidden="true"><rect class="s-glow" x="0" y="-16" width="' + W + '" height="32"/><rect class="s-line" x="0" y="-1" width="' + W + '" height="2"/></g>');
    p.push('<g class="s-stamp" transform="rotate(-12 210 ' + (H - 70) + ')"><rect x="160" y="' + (H - 92) + '" width="100" height="42" rx="6"/><text x="210" y="' + (H - 73) + '" text-anchor="middle">장부 입력</text><text class="s-stamp2" x="210" y="' + (H - 58) + '" text-anchor="middle">11월 30일</text></g>');
    p.push('</svg>');
    var box = dk.el('div', { class: 'dm-statement-scan__paper', style: { '--pw': String(W), '--ph': String(H) } });
    box.innerHTML = p.join('');
    var svg = box.firstChild;
    return {
      el: box, svg: svg, H: H,
      hl: Array.prototype.slice.call(svg.querySelectorAll('.s-hl')),
      ask: svg.querySelector('.s-ask'),
      scan: svg.querySelector('.s-scan'),
      stamp: svg.querySelector('.s-stamp'),
      rowY: function (i) { return y0 + i * RH; }
    };
  }

  // ---------------------------------------------------------------- result table
  function table(dk, caption) {
    var tbody = dk.el('tbody');
    var t = dk.el('table', { class: 'dk-table dm-statement-scan__table' }, [
      dk.el('caption', { class: 'visually-hidden', text: caption }),
      dk.el('thead', null, [dk.el('tr', null, [
        dk.el('th', { scope: 'col', text: '품목' }), dk.el('th', { scope: 'col', class: 'num c-qty', text: '수량' }),
        dk.el('th', { scope: 'col', class: 'num', text: '단가' }), dk.el('th', { scope: 'col', class: 'num', text: '금액' })
      ])]),
      tbody
    ]);
    return { table: t, tbody: tbody };
  }
  function fx(st, i, f) { return !!(st && st.fixed && st.fixed[i + ':' + f]); }
  function rowEl(dk, doc, i, st) {
    var r = doc.rows[i];
    var name = st && st.name[i] != null ? st.name[i] : r[0];
    var qty = st && st.qty[i] != null ? st.qty[i] : r[1];
    var price = st && st.price[i] != null ? st.price[i] : r[3];
    return dk.el('tr', { 'data-i': i }, [
      dk.el('td', { class: 'c-name' + (fx(st, i, 'name') ? ' is-fixed' : '') + (fx(st, i, 'qty') ? ' is-fixed-qi' : '') }, [dk.el('span', { class: 'v', text: name }), dk.el('span', { class: 'c-qi', text: ' ' + qty + r[2] })]),
      dk.el('td', { class: 'num c-qty' + (fx(st, i, 'qty') ? ' is-fixed' : '') }, [dk.el('span', { class: 'v', text: typeof qty === 'number' ? qty + r[2] : qty })]),
      dk.el('td', { class: 'num c-price' + (fx(st, i, 'price') ? ' is-fixed' : '') }, [dk.el('span', { class: 'v', text: typeof price === 'number' ? num(price) : price })]),
      dk.el('td', { class: 'num c-amt', text: num(amount(r)) })
    ]);
  }

  S.demos.register('statement-scan', {
    title: '거래명세서 사진을 표로',
    learn: '사진에서 읽은 내용이 표가 되고, 자신 없는 칸만 사람에게 묻는 모습',

    poster: function (root, opts) {
      var dk = (opts && opts.dk) || S.dk;
      var doc = DOCS[0];
      var wrap = dk.el('div', { class: 'dm-statement-scan dm-statement-scan--poster' });
      root.appendChild(wrap);
      var pp = paper(dk, doc, 'p' + (++nUid));
      pp.hl.forEach(function (h) { h.classList.add('is-on'); });
      pp.ask.setAttribute('y', pp.rowY(4));
      pp.ask.classList.add('is-on');
      var rows = [[0, '1,400'], [3, '1,250'], [4, '9,?00']].map(function (x) {
        var r = doc.rows[x[0]];
        return dk.el('p', { class: 'dm-statement-scan__prow' + (x[0] === 4 ? ' dk-check' : '') }, [dk.el('span', { text: r[0] + ' ' + r[1] + r[2] }), dk.el('span', { class: 'num', text: x[1] })]);
      });
      wrap.appendChild(dk.el('div', { class: 'dm-statement-scan__desk' }, [pp.el]));
      wrap.appendChild(dk.el('div', { class: 'dm-statement-scan__pcard' }, [dk.el('p', { class: 'dm-statement-scan__h', text: '읽은 결과' })].concat(rows, [dk.el('p', null, [dk.chip('확인 필요', 'warn')])])));
      wrap.appendChild(dk.el('span', { class: 'tag-ex dm-statement-scan__ptag', text: '예시 데이터' }));
    },

    mount: function (root, opts) {
      var dk = opts.dk;
      var full = opts.mode === 'full';
      var G = window.gsap;
      var uid = ++nUid;
      var doc = null, pp = null, st = null;
      var states = {};
      var book = BOOK.map(function (b) { return b.slice(); });
      var log = [];

      var el = dk.el('div', { class: 'dm-statement-scan' + (full ? ' is-full dk-free' : '') });
      root.appendChild(el);
      var a = dk.app(el, { title: '거래명세서 읽기' });
      a.bar.querySelector('.tag-ex').innerHTML = '예시<span class="dm-statement-scan__tagw">&nbsp;데이터</span>';   // 예시 alone on narrow bars (P-14)

      var seg = null;
      if (full) {
        var nm = 'dm-ss-d' + uid;
        seg = dk.html('<div class="seg-scroll"><div class="seg seg--sm" role="radiogroup" aria-label="명세서 고르기">' + DOCS.map(function (d, i) {
          return '<label class="seg__item"><input type="radio" name="' + nm + '" value="' + i + '"' + (i ? '' : ' checked') + '><span>' + d.supplier + '</span></label>';
        }).join('') + '</div></div>');
        a.body.appendChild(dk.el('div', { class: 'dm-statement-scan__tools' }, [dk.el('p', { class: 'dk-label', text: '명세서 3장' }), seg]));
      }

      var desk = dk.el('div', { class: 'dm-statement-scan__desk' });
      var status = dk.el('p', { class: 'dm-statement-scan__status', 'aria-live': 'polite' });
      var resTitle = dk.el('p', { class: 'dm-statement-scan__h', text: '읽은 결과' });
      var box = dk.el('div', { class: 'dm-statement-scan__box', tabindex: full ? '0' : null, 'aria-label': full ? '읽은 결과 표' : null });   // the mini has nothing to scroll by hand
      var res = dk.el('div', { class: 'dm-statement-scan__res' }, [dk.el('div', { class: 'dm-statement-scan__reshead' }, [resTitle, status]), box]);
      var ask = dk.el('div', { class: 'dm-statement-scan__ask', role: 'group', 'aria-label': '확인할 칸' });
      var grid = dk.el('div', { class: 'dm-statement-scan__grid' }, [desk, res, ask]);
      a.body.appendChild(grid);

      var sumEl = dk.el('p', { class: 'dm-statement-scan__sum' });
      var save = dk.el('button', { class: 'dk-btn dk-btn--primary', type: 'button', text: '확인하고 저장' });
      var again = dk.el('button', { class: 'dk-btn dm-statement-scan__again', type: 'button', 'aria-label': '처음부터 다시' }, [
        dk.html(icon('<path d="M4.6 10a5.4 5.4 0 1 0 1.7-3.9M4.4 3.6v3h3"/>')), dk.el('span', { class: 'dm-statement-scan__againtx', text: '처음부터 다시', 'aria-hidden': 'true' })
      ]);
      a.body.appendChild(dk.el('div', { class: 'dm-statement-scan__foot' }, [sumEl, dk.el('div', { class: 'dm-statement-scan__btns' }, [again, save])]));

      // full: the purchase book and the correction log
      var bookT = null, logList = null;
      if (full) {
        bookT = table(dk, '매입 장부');
        bookT.table.querySelector('thead tr').innerHTML = '<th scope="col">날짜</th><th scope="col">거래처</th><th scope="col">품목</th><th scope="col" class="num">수량</th><th scope="col" class="num">금액</th>';
        logList = dk.el('ul', { class: 'dm-statement-scan__log' });
        a.body.appendChild(dk.el('div', { class: 'dm-statement-scan__more' }, [
          dk.el('section', { class: 'dm-statement-scan__panel', 'aria-label': '매입 장부' }, [dk.el('p', { class: 'dm-statement-scan__h', text: '매입 장부' }), dk.el('div', { class: 'dm-statement-scan__box dm-statement-scan__box--book' }, [bookT.table])]),
          dk.el('section', { class: 'dm-statement-scan__panel', 'aria-label': '고친 기록' }, [dk.el('p', { class: 'dm-statement-scan__h', text: '고친 기록' }), logList])
        ]));
      }

      // ------------------------------------------------------------ state per statement
      function stateOf(i) {
        if (!states[i]) states[i] = { phase: 'idle', done: 0, name: {}, qty: {}, price: {}, fixed: {} };
        return states[i];
      }
      function curAsk() { return doc.asks[st.done] || null; }

      function bookRows() {
        if (!bookT) return;
        bookT.tbody.textContent = '';
        book.slice().reverse().forEach(function (b) {
          var tr = dk.el('tr', null, [dk.el('td', { text: b[0] }), dk.el('td', { text: b[1] }), dk.el('td', { text: b[2] }), dk.el('td', { class: 'num', text: b[3] }), dk.el('td', { class: 'num', text: num(b[4]) + '원' })]);
          if (b.fresh) tr.classList.add(dk.reduced ? 'is-new' : 'dk-row--new');
          bookT.tbody.appendChild(tr);
          b.fresh = false;
        });
      }
      function logRows() {
        if (!logList) return;
        logList.textContent = '';
        if (!log.length) { logList.appendChild(dk.el('li', { class: 'dk-muted', text: '아직 고친 칸이 없습니다.' })); return; }
        log.forEach(function (l) {
          logList.appendChild(dk.el('li', null, [dk.el('span', { class: 'dm-statement-scan__logwho', text: l.where }), dk.el('span', { text: l.what }), dk.el('span', { class: 'dk-muted', text: l.why })]));
        });
      }

      // ------------------------------------------------------------ drawing one statement
      var t = null;
      var scanToken = 0;   // a scan stops for good once another statement is loaded (B-1)
      function load(i) {
        scanToken += 1;
        Array.prototype.forEach.call(grid.querySelectorAll('.dm-statement-scan__ghost'), function (g) { g.remove(); });
        doc = DOCS[i];
        st = stateOf(i);
        if (st.phase === 'scanning') st.phase = 'idle';   // an unfinished read starts again from the top
        desk.textContent = '';
        pp = paper(dk, doc, uid + '-' + i);
        desk.appendChild(pp.el);
        box.textContent = '';
        t = table(dk, doc.supplier + ' 거래명세서에서 읽은 결과');
        box.appendChild(t.table);
        if (st.phase !== 'idle') {
          doc.rows.forEach(function (_, k) { t.tbody.appendChild(rowEl(dk, doc, k, readState(k))); pp.hl[k].classList.add('is-on'); });
          pp.scan.classList.add('is-done');
          if (st.phase === 'saved') pp.stamp.classList.add('is-on');
        }
        resTitle.textContent = '읽은 결과';
        draw();
      }
      // what a row shows: the read values, with the unsure cell as read until it is confirmed
      function readState(k) {
        var o = { name: st.name, qty: Object.assign({}, st.qty), price: Object.assign({}, st.price), fixed: st.fixed };
        doc.asks.forEach(function (q) {
          if (q.row !== k || q.kind !== 'pick' || st.fixed[k + ':' + q.field]) return;
          (q.field === 'price' ? o.price : o.qty)[k] = q.shown;
        });
        return o;
      }
      // mini: the window is the table head and whole rows (three upright, four beside the paper), never a cut row (N-2)
      function fitBox() {
        if (full) return;
        var tb = box.querySelector('table'), tr = tb && tb.tBodies[0] && tb.tBodies[0].rows[0];
        var head = tb && tb.tHead && tb.tHead.getClientRects().length ? tb.tHead.offsetHeight : 0;
        var rh = tr ? tr.offsetHeight : 44;
        box.style.height = head + (el.clientWidth < 560 ? 3 : 4) * rh + (box.offsetHeight - box.clientHeight) + 'px';
      }
      function rowOf(k) { return t.tbody.querySelector('tr[data-i="' + k + '"]'); }

      // narrow: the paper fills the desk width (text about 12px) and the desk shows its table part; while a
      // question is open the desk zooms on the asked row instead of hiding the paper (I-4)
      function place() {
        var narrow = el.clientWidth < 560;
        el.classList.toggle('is-narrow', narrow);
        var q = st && st.phase === 'asking' ? curAsk() : null;
        el.classList.toggle('is-q', !!q);
        if (!pp) return;
        if (!narrow) { pp.el.style.transform = ''; return; }
        var w = pp.el.offsetWidth, s = w / 300;
        var dh = desk.clientHeight || (q ? 120 : 210);
        var ty, z = 1;
        if (q) { z = Math.max(1.35, 14.5 / (13 * s)); ty = dh / 2 - (pp.rowY(q.row) + 13) * s * z; }   // the asked figures read at 14px or more (P-14)
        else ty = 10 - (TOP - 30) * s;
        pp.el.style.transform = 'translateY(' + ty.toFixed(1) + 'px) scale(' + z + ') rotate(-2deg)';
      }
      function draw() {
        var q = st.phase === 'asking' ? curAsk() : null;
        Array.prototype.forEach.call(t.tbody.querySelectorAll('.dk-check'), function (c) { c.classList.remove('dk-check'); });
        pp.ask.classList.toggle('is-on', !!q);
        if (q) {
          var cell = rowOf(q.row) && rowOf(q.row).querySelector(q.field === 'name' ? '.c-name' : q.field === 'qty' ? (box.clientWidth < 360 ? '.c-name' : '.c-qty') : '.c-price');
          if (cell) cell.classList.add('dk-check');
          pp.ask.setAttribute('x', q.field === 'name' ? 16 : q.field === 'qty' ? 108 : 160);
          pp.ask.setAttribute('width', q.field === 'name' ? 96 : q.field === 'qty' ? 50 : 58);
          pp.ask.setAttribute('y', pp.rowY(q.row));
        }
        var n = doc.rows.length;
        status.textContent = st.phase === 'idle' ? '사진을 읽기 전입니다' : st.phase === 'scanning' ? '사진을 읽고 있습니다' :
          st.phase === 'asking' ? n + '줄을 읽었습니다. 확인할 칸 ' + (doc.asks.length - st.done) + '개' :
          st.phase === 'ready' ? n + '줄을 모두 확인했습니다' : '매입 장부에 저장했습니다';
        sumEl.textContent = '';
        sumEl.appendChild(dk.el('span', { class: 'dm-statement-scan__sumlab', text: '합계' }));
        sumEl.appendChild(dk.el('b', { text: num(total(doc)) + '원' }));
        if (st.phase !== 'idle' && st.phase !== 'scanning') {
          var done = st.phase !== 'asking';   // green only once every unsure cell is confirmed (P-5)
          sumEl.appendChild(dk.el('span', { class: 'dm-statement-scan__ok' + (done ? '' : ' is-wait') }, [
            done ? dk.html(icon('<path d="M4.5 10.5 8 14l7.5-8"/>')) : null,
            dk.el('span', { class: 'dm-statement-scan__okl', text: done ? '명세서 합계와 같음' : '금액 합계는 명세서와 같음' }),
            dk.el('span', { class: 'dm-statement-scan__oks', text: done ? '합계 맞음' : '금액 합계 같음' })
          ]));
        }
        save.disabled = st.phase !== 'ready';
        save.innerHTML = st.phase === 'saved' ? '저장<span class="dm-statement-scan__sx">했습니다</span><span class="dm-statement-scan__sn">함</span>' : '<span class="dm-statement-scan__sx">확인하고 </span>저장';   // the short words fit one footer line on the narrowest minis
        drawAsk(q);
        place();
        if (q) {   // keep the asked row in view inside the table box (never scroll the page)
          var tr = rowOf(q.row);
          if (tr) {
            var d = tr.getBoundingClientRect().bottom - box.getBoundingClientRect().bottom;
            if (d > 0) box.scrollTop += d + 4;
          }
        } else if (!full) { fitBox(); box.scrollTop = st.phase === 'saved' ? 0 : box.scrollHeight; }   // mini: the window shows the newest rows (the book lists them first)
        hint();
      }
      var errEl = null, optBtns = [];
      function drawAsk(q) {
        ask.textContent = '';
        optBtns = [];
        errEl = null;
        ask.classList.toggle('is-on', st.phase === 'asking' || st.phase === 'ready' || (st.phase === 'saved' && !full));
        ask.classList.toggle('is-note', st.phase !== 'asking');
        if (st.phase === 'ready') {
          ask.appendChild(dk.el('p', { class: 'dm-statement-scan__qt' }, [dk.chip('확인 끝', 'ok')]));
          ask.appendChild(dk.el('p', { class: 'dm-statement-scan__qx', text: '저장하면 매입 장부에 ' + doc.rows.length + '줄이 들어갑니다.' }));
          return;
        }
        if (st.phase === 'saved') {
          ask.appendChild(dk.el('p', { class: 'dm-statement-scan__qt' }, [dk.chip('저장함', 'ok')]));
          ask.appendChild(dk.el('p', { class: 'dm-statement-scan__qx', text: '매입 장부에 ' + doc.rows.length + '줄이 추가되었습니다.' }));
          return;
        }
        if (!q) return;
        ask.appendChild(dk.el('p', { class: 'dm-statement-scan__qt' }, [dk.chip('확인 필요', 'warn'), dk.el('span', { text: q.label })]));
        ask.appendChild(dk.el('p', { class: 'dm-statement-scan__qx', text: q.text }));
        var act = dk.el('div', { class: 'dm-statement-scan__qa' });
        if (q.kind === 'pick') {
          q.options.forEach(function (v) {
            var b = dk.el('button', { class: 'dk-btn', type: 'button', text: num(v) });
            dk.on(b, 'click', function () { answer(q, v); });
            optBtns.push(b);
            act.appendChild(b);
          });
          var own = dk.el('button', { class: 'dk-btn', type: 'button', text: '직접 입력' });
          dk.on(own, 'click', function () { typeOwn(q, act); });
          act.appendChild(own);
        } else {
          var yes = dk.el('button', { class: 'dk-btn', type: 'button', text: '맞음' });
          var nw = dk.el('button', { class: 'dk-btn', type: 'button', text: '새 품목' });
          dk.on(yes, 'click', function () { match(q, true); });
          dk.on(nw, 'click', function () { match(q, false); });
          optBtns.push(yes, nw);
          act.appendChild(yes);
          act.appendChild(nw);
        }
        ask.appendChild(act);
        errEl = dk.el('p', { class: 'dk-error', role: 'alert' });
        ask.appendChild(errEl);
      }
      function typeOwn(q, act) {
        act.textContent = '';
        var id = 'dm-ss-in' + uid;
        var inp = dk.el('input', { class: 'dk-input dm-statement-scan__in', id: id, type: 'text', inputmode: 'numeric', autocomplete: 'off', 'aria-label': q.label + ' 직접 입력' });
        var ok = dk.el('button', { class: 'dk-btn dk-btn--primary', type: 'button', text: '적용' });
        dk.on(ok, 'click', function () { answer(q, Number(String(inp.value).replace(/[^\d]/g, '')), inp); });
        dk.on(inp, 'keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); ok.click(); } });
        act.appendChild(inp);
        act.appendChild(ok);
        optBtns = [ok];
        inp.focus({ preventScroll: true });
        hint();
      }
      function answer(q, v, inp) {
        var r = doc.rows[q.row];
        var amt = amount(r);
        var got = q.field === 'price' ? r[1] * v : v * r[3];
        if (!v || got !== amt) {
          var msg = !v ? '숫자를 적어 주세요.' : (q.field === 'price' ? num(v) + '원이면' : v + r[2] + '이면') + ' 금액이 ' + num(got) + '원이 되어 명세서 금액 ' + num(amt) + '원과 맞지 않습니다.';
          if (errEl) errEl.textContent = msg;
          if (inp) { inp.setAttribute('aria-invalid', 'true'); inp.focus({ preventScroll: true }); }
          return;
        }
        if (q.field === 'price') st.price[q.row] = v; else st.qty[q.row] = v;
        log.push({ where: doc.supplier + ' ' + doc.date, what: r[0] + (q.field === 'price' ? ' 단가 ' : ' 수량 ') + q.shown + ' → ' + (q.field === 'price' ? num(v) : v + r[2]), why: q.why });
        resolved(q);
      }
      function match(q, yes) {
        var r = doc.rows[q.row];
        if (yes) {
          st.name[q.row] = q.to;
          log.push({ where: doc.supplier + ' ' + doc.date, what: '품목 이름 ' + r[0] + ' → ' + q.to, why: q.why });
        } else {
          log.push({ where: doc.supplier + ' ' + doc.date, what: '새 품목 ' + r[0] + ' 등록', why: '등록된 품목과 다름' });
        }
        resolved(q);
      }
      function resolved(q) {
        st.done += 1;
        st.fixed[q.row + ':' + q.field] = true;
        var tr = rowOf(q.row);
        if (tr) tr.replaceWith(rowEl(dk, doc, q.row, readState(q.row)));
        if (st.done >= doc.asks.length) st.phase = 'ready';
        logRows();
        draw();
        dk.emit('resolved', { doc: doc.id, ask: q.label });
        var f = optBtns[0] || save;
        if (st.phase === 'ready') f = save;
        if (f && !f.disabled) f.focus({ preventScroll: true });
      }

      // ------------------------------------------------------------ scanning
      // the read text travels from the paper into its cells; the unsure value stops halfway with the warn border
      function travel(tr, k) {
        var texts = pp.svg.querySelectorAll('[data-r="' + k + '"]');
        if (!texts.length) return Promise.resolve();
        var g = grid.getBoundingClientRect();
        var cells = [tr.querySelector('.c-name .v'), null, tr.querySelector('.c-price'), tr.querySelector('.c-amt')];
        var qcell = tr.querySelector('.c-qty');
        cells[1] = qcell && qcell.offsetParent ? qcell : tr.querySelector('.c-qi');
        var unsure = doc.asks.filter(function (q) { return q.kind === 'pick' && q.row === k; })[0];
        var last = null;
        Array.prototype.forEach.call(texts, function (tx) {
          var c = Number(tx.getAttribute('data-c')), cell = cells[c];
          if (!cell) return;
          var label = c === 0 ? cell.textContent : c === 1 ? (cell.textContent.trim()) : cell.textContent;
          var ghost = dk.el('span', { class: 'dm-statement-scan__ghost', 'aria-hidden': 'true', text: label });
          grid.appendChild(ghost);
          var gw = ghost.offsetWidth, gh = ghost.offsetHeight;
          var cr = cell.getBoundingClientRect(), cs = getComputedStyle(cell);
          var right = c > 0 && cell.tagName === 'TD';
          var x = right ? cr.right - parseFloat(cs.paddingRight) - gw - g.left : cr.left + (cell.tagName === 'TD' ? parseFloat(cs.paddingLeft) : 0) - g.left;
          var y = cr.top + cr.height / 2 - gh / 2 - g.top;
          var sr = tx.getBoundingClientRect();
          var sx = sr.left + sr.width / 2 - gw / 2 - g.left, sy = sr.top + sr.height / 2 - gh / 2 - g.top;
          var sc = Math.max(0.5, Math.min(1.6, sr.height / gh));
          var tl = dk.tl({ onComplete: function () { ghost.remove(); } });
          tl.set(ghost, { x: sx, y: sy, rotation: -3, scale: sc, opacity: 0 })
            .to(ghost, { opacity: 1, duration: 0.08, ease: 'none' });
          if (unsure && ((unsure.field === 'price' && c === 2) || (unsure.field === 'qty' && c === 1))) {
            tl.to(ghost, { x: (sx + x) / 2, y: (sy + y) / 2, rotation: -1.5, scale: (sc + 1) / 2, duration: 0.25, ease: 'out' })
              .call(function () { ghost.classList.add('is-unsure'); })
              .to(ghost, { duration: 0.6 })
              .to(ghost, { x: x, y: y, rotation: 0, scale: 1, duration: 0.3, ease: 'inOut' });
          } else {
            tl.to(ghost, { x: x, y: y, rotation: 0, scale: 1, duration: 0.35, ease: 'inOut' }, 0.03 * c);
          }
          last = tl;
        });
        return new Promise(function (res) {
          if (!last) { res(); return; }
          var done = last.eventCallback('onComplete');
          last.eventCallback('onComplete', function () { if (done) done(); res(); });
        });
      }
      async function scan(instant) {
        var tk = scanToken;
        st.phase = 'scanning';
        draw();
        var n = doc.rows.length;
        var motion = !instant && G && !dk.reduced;
        if (motion) {
          dk.set(pp.scan, { y: 0, opacity: 1 });
          dk.to(pp.scan, { y: pp.H, duration: 1.4, ease: 'none' });
          await dk.wait(1400);
          if (tk !== scanToken) return;
          dk.to(pp.scan, { opacity: 0, duration: 0.2 });
        }
        pp.scan.classList.add('is-done');
        var arrivals = [];
        for (var k = 0; k < n; k++) {
          if (tk !== scanToken) return;   // another statement was chosen meanwhile
          pp.hl[k].classList.add('is-on');
          var tr = rowEl(dk, doc, k, readState(k));
          t.tbody.appendChild(tr);
          if (motion) {
            tr.classList.add('is-arriving');
            if (!full && k === 0) fitBox();
            box.scrollTop = box.scrollHeight;
            (function (row, kk) { arrivals.push(travel(row, kk).then(function () { row.classList.remove('is-arriving'); })); })(tr, k);
            await dk.wait(250);
          } else if (!instant) dk.from(tr, { opacity: 0, duration: 0.15, ease: 'none' });
        }
        if (motion) await Promise.all(arrivals);
        if (tk !== scanToken) return;
        if (motion) await dk.wait(200);
        if (tk !== scanToken) return;
        st.phase = doc.asks.length ? 'asking' : 'ready';
        draw();
        dk.emit('read', { doc: doc.id });
      }

      // ------------------------------------------------------------ saving
      function doSave() {
        if (st.phase !== 'ready') return;
        st.phase = 'saved';
        doc.rows.forEach(function (r, k) {
          var b = [doc.date, doc.supplier, st.name[k] != null ? st.name[k] : r[0], (st.qty[k] != null ? st.qty[k] : r[1]) + r[2], amount(r)];
          b.fresh = true;
          book.push(b);
        });
        pp.stamp.classList.add('is-on');
        if (G && !dk.reduced) dk.fromTo(pp.stamp, { scale: 1.15, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, duration: 0.25, ease: 'out' });
        dk.toast('매입 장부에 ' + doc.rows.length + '줄이 추가되었습니다');
        bookRows();
        if (!full) showBook();
        draw();
        dk.emit('saved', { doc: doc.id, rows: doc.rows.length });
        (full ? (nextDoc() != null ? seg.querySelector('input:not(:checked)') : again) : again).focus({ preventScroll: true });
      }
      function showBook() {
        resTitle.textContent = '매입 장부';
        box.textContent = '';
        var bt = table(dk, '매입 장부');
        bt.table.querySelector('thead tr').innerHTML = '<th scope="col">거래처</th><th scope="col">품목</th><th scope="col" class="num c-qty">수량</th><th scope="col" class="num">금액</th>';
        book.slice().reverse().forEach(function (b, k) {
          var tr = dk.el('tr', null, [dk.el('td', { text: b[1] }), dk.el('td', null, [b[2], dk.el('span', { class: 'c-qi', text: ' ' + b[3] })]), dk.el('td', { class: 'num c-qty', text: b[3] }), dk.el('td', { class: 'num', text: num(b[4]) })]);
          if (k < doc.rows.length && !dk.reduced) tr.classList.add('dk-row--new');
          bt.tbody.appendChild(tr);
        });
        box.appendChild(bt.table);
        fitBox();
        box.scrollTop = 0;
      }
      function nextDoc() {
        for (var k = 0; k < DOCS.length; k++) if (stateOf(k).phase !== 'saved') return k;
        return null;
      }

      // ------------------------------------------------------------ "다음에 누를 곳"
      var hintT = 0, hintOn = null;
      function pick() {
        if (st.phase === 'asking') return optBtns[0] || null;
        if (st.phase === 'ready') return save;
        if (st.phase === 'saved') {
          var nd = full ? nextDoc() : null;
          if (nd != null) return seg.querySelectorAll('.seg__item')[nd];
          return again;
        }
        return null;
      }
      function reveal(x) {   // bring the hinted control into view inside its own scroll box, never the page
        var sc = x && x.parentElement;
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
      function hint() {
        clearTimeout(hintT);
        hintT = setTimeout(function () {
          if (!dk.alive) return;
          var tg = pick();
          if (tg === hintOn && tg && tg.querySelector('.dk-hint')) return;
          hintOn = tg;
          dk.hint(tg);   // full screen: the kit scrolls an off-screen hint into view (SHELL-CONTRACT 6c)
          if (tg) reveal(tg);
        }, 0);
      }

      dk.on(save, 'click', doSave);
      dk.on(again, 'click', function () { if (root.parentNode) root.parentNode.setAttribute('data-dm-refocus', ''); dk.restart(); });
      var ro = 'ResizeObserver' in window ? new ResizeObserver(function () { place(); fitBox(); }) : null;
      if (ro) ro.observe(el);
      if (full) {
        S.seg(seg.querySelector('.seg'), function (v) {
          load(Number(v));
          if (st.phase === 'idle') dk.run(function () { return scan(false); });
        });
      }

      // ------------------------------------------------------------ first frame
      bookRows();
      logRows();
      load(0);
      if (dk.reduced) scan(true);
      var lastFocus = null;   // the lap's pause button may hold focus when the lap stops
      dk.on(root, 'focusin', function (e) { lastFocus = e.target; });
      dk.auto(async function (step) {
        await step.wait(700);
        await scan(false);
      }, { controls: a.tools, onStop: function (why) {
        if (why === 'takeover' && st.phase === 'idle') dk.run(function () { return scan(false); });
        hint();
        if ((!document.activeElement || document.activeElement === document.body) && lastFocus && (!lastFocus.isConnected || getComputedStyle(lastFocus).visibility === 'hidden')) box.focus({ preventScroll: true });
      } });
      var slot = root.parentNode;   // after [처음부터 다시] the keyboard lands on the demo's next step again (I-7)
      if (slot && slot.hasAttribute('data-dm-refocus')) {   // after mount returns, and only if the kit has not placed focus already
        slot.removeAttribute('data-dm-refocus');
        setTimeout(function () { if (dk.alive && !root.contains(document.activeElement)) box.focus({ preventScroll: true }); }, 0);
      }

      return { destroy: function () { clearTimeout(hintT); if (ro) ro.disconnect(); } };
    }
  });
})();
