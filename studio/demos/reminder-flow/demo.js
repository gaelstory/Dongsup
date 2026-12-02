/* reminder-flow: 예약 안내가 알아서 나가는 흐름 (PLAN-v2.md 5.4). Built only from the demo kit (SHELL-CONTRACT.md 6).
   A booking sheet, a clock and a customer's phone, on the stage. The clock is the only thing that moves time:
   at 18:00 the day before a booking its reminder goes out, replies change the sheet, and two hours later anyone
   who has not answered is left as "답장 없음, 전화해 보기" for a person to call. */
(function () {
  'use strict';
  var S = window.Sondeol;
  if (!S || !S.demos) return;

  var DATES = ['11월 30일 (월)', '12월 1일 (화)', '12월 2일 (수)', '12월 3일 (목)'];
  var START = 14 * 60;   // the clock opens at 11월 30일 오후 2:00 (minutes since 11/30 00:00)
  var BOOK = [
    { who: '김서윤', day: 1, time: '10:00', what: '커트', reply: 'tap' },
    { who: '이도현', day: 1, time: '11:30', what: '염색', reply: null },
    { who: '박지호', day: 1, time: '14:00', what: '펌', reply: 'ok', delay: 500 },
    { who: '최하린', day: 1, time: '16:30', what: '커트', reply: 'ok', delay: 1000 },
    { who: '정민재', day: 2, time: '10:00', what: '커트', reply: 'ok', delay: 700 }
  ];
  var MORE = ['강예은', '조우진', '윤소율', '장태오', '임나은'];
  var TPL = '[예시 미용실] {이름} 님, {날짜} {시간} {내용} 예약이 있습니다. 변경은 이 번호로 연락 주세요.';
  var ST = {
    plan: ['보낼 예정', 'idle'], sent: ['안내 보냄', 'info'], ok: ['확인 답장 받음', 'ok'],
    none: ['답장 없음, 전화해 보기', 'warn'], change: ['변경 요청, 전화해 보기', 'warn']
  };
  var nUid = 0;

  function icon(paths) {
    return '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">' + paths + '</svg>';
  }
  function sendAt(b) { return (b.day - 1) * 1440 + 18 * 60; }
  function mins(b) { var p = b.time.split(':'); return b.day * 1440 + Number(p[0]) * 60 + Number(p[1]); }
  function spoken(time) {   // '14:30' -> '오후 2시 30분'
    var p = time.split(':'), h = Number(p[0]), m = Number(p[1]);
    return (h < 12 ? '오전 ' : '오후 ') + (h > 12 ? h - 12 : h) + '시' + (m ? ' ' + m + '분' : '');
  }
  function clockText(t) {
    var d = Math.floor(t / 1440), h = Math.floor(t % 1440 / 60), m = Math.round(t % 60);
    return { date: DATES[Math.min(d, DATES.length - 1)], time: (h < 12 ? '오전 ' : '오후 ') + (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m };
  }
  // {날짜} is said from the moment the message leaves: 오늘, 내일 or 모레 (I-6)
  function message(tpl, b, sentAt) {
    var rel = b.day - Math.floor((sentAt == null ? sendAt(b) : sentAt) / 1440);
    var when = ['오늘', '내일', '모레'][rel] || DATES[b.day].replace(/ \(.\)$/, '');
    return tpl.replace(/\{이름\}/g, b.who).replace(/\{날짜\}/g, when).replace(/\{시간\}/g, spoken(b.time)).replace(/\{내용\}/g, b.what);
  }
  function chip(dk, b, onCall) {
    var s = ST[b.st];
    var c = dk.chip(s[0], s[1]);
    if (b.st === 'plan') return dk.el('span', { class: 'dm-reminder-flow__plan' }, [c, dk.el('span', { class: 'dk-muted', text: '전날 18:00' })]);
    if ((b.st === 'none' || b.st === 'change') && onCall) {   // a person's job: the number is one press away
      var call = dk.el('button', { class: 'dk-btn dm-reminder-flow__call', type: 'button', 'aria-label': b.who + ' 님께 전화 ' + b.tel }, [
        dk.html(icon('<path d="M6.2 3.5 8 7.2 6.6 8.6c.8 1.9 2.4 3.5 4.3 4.3l1.4-1.4 3.7 1.8-.6 2.9c-.1.4-.5.8-1 .8C8.6 17 3 11.4 3 5.6c0-.5.4-.9.8-1z"/>')), b.tel
      ]);
      call.addEventListener('click', onCall);
      return dk.el('span', { class: 'dm-reminder-flow__plan' }, [c, call]);
    }
    return c;
  }
  function clockSvg(dk) {
    var ticks = '';
    for (var i = 0; i < 12; i++) ticks += '<line class="tk' + (i % 3 ? '' : ' tk--q') + '" x1="50" y1="8" x2="50" y2="' + (i % 3 ? 13 : 15) + '" transform="rotate(' + i * 30 + ' 50 50)"/>';
    var box = dk.el('div', { class: 'dm-reminder-flow__dial' });
    box.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><circle class="face" cx="50" cy="50" r="46"/>' + ticks +
      '<line class="hh" x1="50" y1="52" x2="50" y2="28"/><line class="mh" x1="50" y1="54" x2="50" y2="15"/><circle class="pin" cx="50" cy="50" r="3.2"/></svg>';
    return { el: box, hh: box.querySelector('.hh'), mh: box.querySelector('.mh') };
  }
  function setHands(c, t) {
    c.hh.setAttribute('transform', 'rotate(' + ((t / 60) % 12 * 30).toFixed(2) + ' 50 50)');
    c.mh.setAttribute('transform', 'rotate(' + ((t % 60) * 6).toFixed(2) + ' 50 50)');
  }
  function rowEl(dk, b) {
    return dk.el('tr', { 'data-who': b.who }, [
      dk.el('td', { class: 'c-date', text: DATES[b.day].replace(/ \(.\)$/, '') }),
      dk.el('td', { class: 'c-time', text: b.time }),
      dk.el('td', { class: 'c-who', text: b.who }),
      dk.el('td', { class: 'c-what', text: b.what }),
      dk.el('td', { class: 'c-st' }, [chip(dk, b)])
    ]);
  }
  function sheet(dk) {
    var tbody = dk.el('tbody');
    var t = dk.el('table', { class: 'dk-table dm-reminder-flow__table' }, [
      dk.el('caption', { class: 'visually-hidden', text: '예약표와 안내 상태' }),
      dk.el('thead', null, [dk.el('tr', null, [['날짜', 'c-date'], ['시간', 'c-time'], ['손님', 'c-who'], ['내용', 'c-what'], ['안내 상태', 'c-st']].map(function (h) { return dk.el('th', { scope: 'col', class: h[1], text: h[0] }); }))]),
      tbody
    ]);
    return { table: t, tbody: tbody };
  }

  S.demos.register('reminder-flow', {
    title: '예약 안내가 알아서 나가는 흐름',
    learn: '예약을 한 줄 적어 두면 정한 때에 안내가 나가고, 답이 없는 손님만 사람이 챙기는 모습',

    poster: function (root, opts) {
      var dk = (opts && opts.dk) || S.dk;
      var wrap = dk.el('div', { class: 'dm-reminder-flow dm-reminder-flow--poster' });
      root.appendChild(wrap);
      var w = dk.win(wrap, { title: '예약표' });
      var t = sheet(dk);
      BOOK.slice(0, 3).forEach(function (x, i) { var b = Object.assign({}, x, { st: ['ok', 'none', 'ok'][i] }); t.tbody.appendChild(rowEl(dk, b)); });
      w.body.appendChild(dk.el('div', { class: 'dm-reminder-flow__box' }, [t.table]));
      var p = dk.phone(wrap, { width: 252, fit: false, class: 'dm-reminder-flow__pphone' });
      p.screen.appendChild(dk.el('div', { class: 'dm-reminder-flow__thread dk-thread' }, [
        dk.el('p', { class: 'dk-sms', text: message(TPL, Object.assign({}, BOOK[0])) }),
        dk.el('p', { class: 'dk-sms dk-sms--out', text: '확인했어요' })
      ]));
    },

    mount: function (root, opts) {
      var dk = opts.dk;
      var full = opts.mode === 'full';
      var G = window.gsap;
      var uid = ++nUid;
      var now = START;
      var tpl = TPL;
      var rows = BOOK.map(function (b, i) { return Object.assign({ st: 'plan', msgs: [], tel: '010-0000-00' + (11 + i) }, b); });
      var phoneWho = null;       // whose phone is shown
      var mine = [];             // bookings the visitor added
      var log = [];
      var busy = false;          // the clock is moving

      var el = dk.el('div', { class: 'dm-reminder-flow' + (full ? ' is-full dk-free' : '') });
      root.appendChild(el);

      // ---- clock (center column wide, a strip above the sheet when narrow)
      var clock = clockSvg(dk);
      var cDate = dk.el('span', { class: 'dm-reminder-flow__date' });
      var cTime = dk.el('span', { class: 'dm-reminder-flow__time' });
      var skip = dk.el('button', { class: 'dk-btn', type: 'button', text: '시간 넘기기' });
      var said = dk.el('p', { class: 'visually-hidden', 'aria-live': 'polite' });   // one sentence per jump, not every tick
      var clockBox = dk.el('div', { class: 'dm-reminder-flow__clock', role: 'group', 'aria-label': '시계' }, [
        clock.el, dk.el('p', { class: 'dm-reminder-flow__now' }, [cDate, cTime]), skip, said
      ]);

      // ---- sheet (window)
      var w = dk.win(null, { title: '예약표' });
      w.bar.querySelector('.tag-ex').innerHTML = '예시<span class="dm-reminder-flow__tagw">&nbsp;데이터</span>';   // 예시 alone on narrow bars (P-14)
      var t = sheet(dk);
      var box = dk.el('div', { class: 'dm-reminder-flow__box', tabindex: '0', 'aria-label': '예약표' }, [t.table]);
      var add = dk.el('button', { class: 'dk-btn dk-btn--primary dm-reminder-flow__add', type: 'button', text: '예약 한 줄 더하기' });
      var phoneBtn = dk.el('button', { class: 'dk-btn dm-reminder-flow__pbtn', type: 'button', 'aria-label': '손님 휴대폰 보기', 'aria-expanded': 'false' }, [dk.html(icon('<rect x="6" y="2.5" width="8" height="15" rx="2"/><path d="M9 15h2"/>'))]);
      var again = dk.el('button', { class: 'dk-btn dm-reminder-flow__again', type: 'button', 'aria-label': '처음부터 다시' }, [
        dk.html(icon('<path d="M4.6 10a5.4 5.4 0 1 0 1.7-3.9M4.4 3.6v3h3"/>')), dk.el('span', { class: 'dm-reminder-flow__againtx', text: '처음부터 다시', 'aria-hidden': 'true' })
      ]);
      var sumEl = dk.el('p', { class: 'dm-reminder-flow__sum' });
      w.body.appendChild(box);
      w.body.appendChild(sumEl);
      w.body.appendChild(dk.el('div', { class: 'dm-reminder-flow__foot' }, [add, phoneBtn, again]));

      // ---- add form (drawer inside the sheet)
      function sel(label, opts2, val) {
        var s = dk.el('select', { class: 'dk-select' }, opts2.map(function (o) { return dk.el('option', { value: o[0], text: o[1], selected: String(o[0]) === String(val) ? true : null }); }));
        return { s: s, f: dk.el('label', { class: 'dk-field' }, [dk.el('span', { class: 'dk-label', text: label }), s]) };
      }
      var times = [];
      for (var h = 10; h < 18; h++) { times.push([h + ':00', h + ':00']); times.push([h + ':30', h + ':30']); }
      var fName = sel('손님', [['', '']], ''), fDay = sel('날짜', [[1, DATES[1]], [2, DATES[2]]], 2), fTime = sel('시간', times, '15:00'), fWhat = sel('내용', [['커트', '커트'], ['염색', '염색'], ['펌', '펌']], '커트');
      var addGo = dk.el('button', { class: 'dk-btn dk-btn--primary', type: 'button', text: '더하기' });
      var addNo = dk.el('button', { class: 'dk-btn', type: 'button', text: '닫기' });
      var drawerId = 'dm-rf-d' + uid;
      var drawer = dk.el('div', { class: 'dk-drawer dm-reminder-flow__drawer', role: 'region', 'aria-labelledby': drawerId }, [
        dk.el('p', { class: 'dm-reminder-flow__dtitle', id: drawerId, text: '예약 한 줄 더하기' }),
        dk.el('div', { class: 'dm-reminder-flow__fields' }, [fName.f, fDay.f, fTime.f, fWhat.f]),
        dk.el('div', { class: 'dm-reminder-flow__dact' }, [addNo, addGo])
      ]);
      w.body.appendChild(drawer);

      // ---- the customer's phone
      var phoneCol = dk.el('div', { class: 'dm-reminder-flow__phone' });
      var p = dk.phone(phoneCol, { width: 228 });
      var pWho = dk.el('span', { class: 'dk-list__sub' });
      var thread = dk.el('div', { class: 'dk-thread dm-reminder-flow__thread', 'aria-live': 'polite' });
      var view = dk.el('div', { class: 'dk-phone__view dm-reminder-flow__pview' }, [thread]);
      p.screen.appendChild(dk.el('div', { class: 'dk-phone__head dm-reminder-flow__phead' }, [dk.el('span', { class: 'dm-reminder-flow__pname' }, [dk.el('span', { text: '예시 미용실' }), pWho])]));
      p.screen.appendChild(view);
      var yes = dk.el('button', { class: 'dk-btn', type: 'button', text: '확인했어요' });
      var chg = dk.el('button', { class: 'dk-btn', type: 'button', text: '변경할게요' });
      var replies = dk.el('div', { class: 'dm-reminder-flow__replies', role: 'group', 'aria-label': '손님 답장' }, [yes, chg]);

      var grid = dk.el('div', { class: 'dm-reminder-flow__grid' }, [clockBox, w.win, phoneCol]);
      el.appendChild(grid);

      // ---- full: message template and sent log
      var tplIn = null, preview = null, logT = null;
      if (full) {
        var s2 = dk.win(el, { title: '안내 설정', class: 'dm-reminder-flow__more' });
        var tid = 'dm-rf-t' + uid;
        tplIn = dk.el('textarea', { class: 'dk-textarea', id: tid, rows: '4' });
        tplIn.value = tpl;
        preview = dk.el('p', { class: 'dk-sms dm-reminder-flow__preview' });
        logT = dk.el('tbody');
        s2.body.appendChild(dk.el('div', { class: 'dm-reminder-flow__moregrid' }, [
          dk.el('section', { class: 'dm-reminder-flow__panel', 'aria-label': '보낼 문구' }, [
            dk.el('label', { class: 'dk-label', for: tid, text: '보낼 문구 ({이름} {날짜} {시간} {내용}은 예약마다 바뀝니다)' }), tplIn,
            dk.el('p', { class: 'dk-label', text: '다음에 나갈 문자 미리보기' }), preview
          ]),
          dk.el('section', { class: 'dm-reminder-flow__panel', 'aria-label': '보낸 기록' }, [
            dk.el('p', { class: 'dk-label', text: '보낸 기록' }),
            dk.el('div', { class: 'dm-reminder-flow__box dm-reminder-flow__box--log' }, [dk.el('table', { class: 'dk-table dm-reminder-flow__log' }, [
              dk.el('caption', { class: 'visually-hidden', text: '보낸 기록' }),
              dk.el('thead', null, [dk.el('tr', null, [dk.el('th', { scope: 'col', text: '보낸 때' }), dk.el('th', { scope: 'col', text: '손님' }), dk.el('th', { scope: 'col', text: '결과' })])]),
              logT
            ])])
          ])
        ]));
      }

      // ------------------------------------------------------------ rendering
      function drawClock() {
        setHands(clock, now);
        var c = clockText(now);
        cDate.textContent = c.date;
        cTime.textContent = c.time;
        skip.disabled = nextTime() == null;
        if (busy) skip.setAttribute('aria-disabled', 'true'); else skip.removeAttribute('aria-disabled');   // keeps keyboard focus while the hands move (P2)
      }
      function onCall() { dk.toast('실제 화면에서는 눌러서 바로 전화를 겁니다'); }
      function rowState(b) {
        if (!b._tr) return;
        b._tr.classList.toggle('is-done', b.st === 'ok');
        b._tr.classList.toggle('is-call', b.st === 'none' || b.st === 'change');
        var cell = b._tr.querySelector('.c-st');
        cell.textContent = '';
        cell.appendChild(chip(dk, b, onCall));
      }
      function summary() {   // 안내 4건, 사람이 챙길 일 1건: what the flow leaves for a person
        var sent = rows.filter(function (b) { return b.st !== 'plan'; }).length;
        var call = rows.filter(function (b) { return b.st === 'none' || b.st === 'change'; }).length;
        sumEl.textContent = '';
        if (!sent) { sumEl.appendChild(document.createTextNode('예약 전날 오후 6시에 안내가 나갑니다')); return; }
        sumEl.appendChild(document.createTextNode('안내 '));
        sumEl.appendChild(dk.el('b', { text: String(sent) }));
        sumEl.appendChild(document.createTextNode('건, 사람이 챙길 일 '));
        sumEl.appendChild(dk.el('b', { class: call ? 'is-warn' : null, text: String(call) }));
        sumEl.appendChild(document.createTextNode('건'));
      }
      function drawRow(b, fresh) {
        var tr = rowEl(dk, b);
        if (b._tr) b._tr.replaceWith(tr);
        else {
          var after = null;
          rows.forEach(function (x) { if (x !== b && x._tr && mins(x) > mins(b) && (!after || mins(x) < mins(after))) after = x; });
          t.tbody.insertBefore(tr, after ? after._tr : null);
        }
        b._tr = tr;
        rowState(b);
        if (fresh) { if (dk.reduced) dk.from(tr, { opacity: 0, duration: 0.15, ease: 'none' }); else tr.classList.add('dk-row--new'); revealRow(tr); }
        return tr;
      }
      function setSt(b, st) {
        b.st = st;
        if (b._tr) {
          rowState(b);
          revealRow();
          var cell = b._tr.querySelector('.c-st');
          if (!dk.reduced && G) dk.from(cell.firstChild, { opacity: 0, y: 4, duration: 0.25, ease: 'out' });
        }
        summary();
        var l = log.filter(function (x) { return x.b === b; })[0];
        if (l) l.result = ST[st][0];
        drawLog();
        if (b === phoneWho) drawPhone();
        drawClock();
        hint();
      }
      function drawLog() {
        if (!logT) return;
        logT.textContent = '';
        if (!log.length) { logT.appendChild(dk.el('tr', null, [dk.el('td', { colspan: '3', class: 'dk-muted', text: '아직 보낸 안내가 없습니다.' })])); return; }
        log.slice().reverse().forEach(function (l) {
          logT.appendChild(dk.el('tr', null, [dk.el('td', { text: l.at }), dk.el('td', { text: l.b.who }), dk.el('td', { text: l.result })]));
        });
      }
      function drawPreview() {
        if (!preview) return;
        var nx = rows.filter(function (b) { return b.st === 'plan'; }).sort(function (a, b) { return mins(a) - mins(b); })[0] || rows[0];
        preview.textContent = message(tpl, nx, Math.max(now, sendAt(nx)));
      }
      function drawPhone() {
        thread.textContent = '';
        var b = phoneWho;
        pWho.textContent = b ? b.who + ' 님의 휴대폰' : '손님의 휴대폰';
        if (!b) { thread.appendChild(dk.el('p', { class: 'dm-reminder-flow__empty', text: '전날 오후 6시가 되면 이곳에 안내 문자가 옵니다.' })); return; }
        b.msgs.forEach(function (m) {
          thread.appendChild(dk.el('p', { class: 'dk-sms' + (m.out ? ' dk-sms--out' : '') }, [m.text, dk.el('span', { class: 'dk-sms__meta', text: m.at })]));
        });
        if (b.st === 'sent') thread.appendChild(replies);
        view.scrollTop = view.scrollHeight;
      }
      // the sheet's window (minis, and phones full screen: the box is overflow: hidden, no scrollbar) shows whole rows only:
      // the row that just changed, then every row a person must call, then the earliest bookings, as many as fit (N-3).
      // Under 560 with the reply sheet up, the row of the message leads and the rows before it step out.
      var focusTr = null;
      function revealRow(tr, top) {
        if (tr && tr.isConnected) focusTr = tr;
        var body = Array.prototype.slice.call(t.tbody.rows);
        if (getComputedStyle(box).overflowY !== 'hidden') {   // wide full screen: a normal scroll box
          body.forEach(function (x) { x.classList.remove('is-out'); });
          if (!focusTr) return;
          var bx = box.getBoundingClientRect(), r = focusTr.getBoundingClientRect(), th = t.table.tHead.offsetHeight || 0;
          if (top || r.top < bx.top + th) box.scrollTop += r.top - bx.top - th;
          else if (r.bottom > bx.bottom) box.scrollTop += r.bottom - bx.bottom;
          return;
        }
        body.forEach(function (x) { x.classList.remove('is-out'); });
        var head = t.table.tHead.getClientRects().length ? t.table.tHead.offsetHeight : 0;
        var room = box.clientHeight - head, used = 0, keep = [];
        var lead = el.classList.contains('is-peek') && el.clientWidth < 560 && focusTr && focusTr.isConnected ? body.indexOf(focusTr) : -1;
        var order = lead >= 0 ? body.slice(lead) : [focusTr].concat(rows.filter(function (b) { return b._tr && (b.st === 'none' || b.st === 'change'); }).map(function (b) { return b._tr; }), body);
        var hs = new Map(body.map(function (x) { return [x, x.offsetHeight]; }));
        order.forEach(function (x) { if (!x || !hs.has(x) || keep.indexOf(x) >= 0) return; if (used + hs.get(x) <= room + 1) { keep.push(x); used += hs.get(x); } });
        body.forEach(function (x) { x.classList.toggle('is-out', keep.indexOf(x) < 0); });
        box.scrollTop = 0;
      }
      function peek(up) {
        el.classList.toggle('is-peek', !!up);
        rows.forEach(function (b) { if (b._tr) b._tr.classList.toggle('is-selected', !!up && b === phoneWho); });
        revealRow(up && phoneWho ? phoneWho._tr : null, el.clientWidth < 560);   // under 560 the reply sheet covers the lower rows: this one leads
        if (up) view.scrollTop = view.scrollHeight;
        phoneBtn.setAttribute('aria-expanded', up ? 'true' : 'false');
        phoneBtn.setAttribute('aria-label', up ? '손님 휴대폰 닫기' : '손님 휴대폰 보기');
      }

      // ------------------------------------------------------------ time and events
      function nextTime() {
        var c = [];
        rows.forEach(function (b) {
          if (b.st === 'plan' && sendAt(b) > now) c.push(sendAt(b));
          if (b.st === 'sent' && sendAt(b) + 120 > now) c.push(sendAt(b) + 120);
        });
        return c.length ? Math.min.apply(null, c) : null;
      }
      function moveClock(to, instant) {
        var from = now;
        now = to;
        if (instant || dk.reduced || !G) { drawClock(); return Promise.resolve(); }
        busy = true;
        skip.setAttribute('aria-disabled', 'true');
        setHands(clock, from);
        var o = { t: from };
        return new Promise(function (res) {
          var last = -1;
          dk.to(o, { t: to, duration: to - from > 300 ? 1.2 : 0.8, ease: 'inOut', onUpdate: function () {
            setHands(clock, o.t);
            var half = Math.round(o.t / 30) * 30;   // the label follows the hands in half-hour steps
            if (half !== last) { last = half; var c = clockText(half); cDate.textContent = c.date; cTime.textContent = c.time; }
          }, onComplete: function () { busy = false; drawClock(); res(); } });
        });
      }
      function at(t) { var c = clockText(t); return c.date.replace(/ \(.\)$/, '') + ' ' + c.time; }
      function send(list, instant) {
        list.forEach(function (b) {
          b.msgs = [{ out: false, text: message(tpl, b, Math.max(now, sendAt(b))), at: at(Math.max(now, sendAt(b))) }];
          log.push({ b: b, at: at(Math.max(now, sendAt(b))), result: ST.sent[0] });
          setSt(b, 'sent');
        });
        var pick = list.filter(function (b) { return mine.indexOf(b) >= 0; })[0] || list.filter(function (b) { return b.reply !== 'ok'; })[0] || list[0];
        revealRow(list[0]._tr, true);   // the rows that just got their reminder come into the window
        phoneWho = pick;
        drawPhone();
        if (!instant && !dk.reduced && G) {
          var bub = thread.querySelector('.dk-sms');
          if (bub) dk.from(bub, { opacity: 0, y: 12, scale: 0.98, transformOrigin: '0% 100%', duration: 0.3, ease: 'out' });
        }
        if (pick.st === 'sent' && pick.reply !== 'ok') peek(true);
        list.forEach(function (b) {
          if (b.reply !== 'ok' || mine.indexOf(b) >= 0) return;
          if (instant) answer(b, true, true);
          else dk.wait(b.delay || 600).then(function () { if (b.st === 'sent') answer(b, true, false); });
        });
        dk.emit('sent', { count: list.length });
        drawPreview();
      }
      function answer(b, ok, instant) {
        if (b.st !== 'sent') return;
        b.msgs.push({ out: true, text: ok ? '확인했어요' : '변경할게요', at: clockText(now).time });
        setSt(b, ok ? 'ok' : 'change');
        if (b === phoneWho && !instant && !dk.reduced && G) {
          var last = thread.querySelector('.dk-sms--out:last-of-type');
          if (last) dk.from(last, { opacity: 0, y: 8, duration: 0.25, ease: 'out' });
        }
        if (b === phoneWho && !instant) dk.wait(1400).then(function () { if (phoneWho === b && b.st !== 'sent') peek(false); });
      }
      function process(t, instant) {
        var due = rows.filter(function (b) { return b.st === 'plan' && sendAt(b) <= t; });
        if (due.length) send(due, instant);
        rows.forEach(function (b) { if (b.st === 'sent' && sendAt(b) + 120 <= t) setSt(b, 'none'); });
      }
      async function advance(instant) {
        var to = nextTime();
        if (to == null || busy) return;
        var had = document.activeElement === skip;
        await moveClock(to, instant);
        var before = rows.map(function (b) { return b.st; }).join();
        process(to, instant);
        drawClock();
        var c = clockText(now), sent = rows.filter(function (b) { return b.st === 'sent'; }).length, call = rows.filter(function (b) { return b.st === 'none' || b.st === 'change'; }).length;
        said.textContent = c.date + ' ' + c.time + '. ' + (before === rows.map(function (b) { return b.st; }).join() ? '' : '안내를 보낸 예약 ' + sent + '건, 전화해 볼 손님 ' + call + '명.');
        if (had && skip.disabled) { var nx = pickHint(); if (nx) nx.focus({ preventScroll: true }); }   // no next event: the keyboard goes where the hint goes
        hint();
      }

      // ------------------------------------------------------------ adding a booking
      // only dates and times still ahead of the clock can be booked (I-6)
      function slotsFor(d) { return times.filter(function (tm) { return mins({ day: d, time: tm[0] }) > now; }); }
      function fillTimes() {
        var d = Number(fDay.s.value), keep = fTime.s.value, ok = slotsFor(d).map(function (x) { return x[0]; });
        fTime.s.textContent = '';
        times.forEach(function (tm) { fTime.s.appendChild(dk.el('option', { value: tm[0], text: tm[1], disabled: ok.indexOf(tm[0]) < 0 ? true : null })); });
        fTime.s.value = ok.indexOf(keep) >= 0 ? keep : ok.indexOf('15:00') >= 0 ? '15:00' : ok[0];
      }
      function openAdd() {
        var left = MORE.filter(function (n) { return !rows.some(function (b) { return b.who === n; }); });
        if (!left.length) return;
        fName.s.textContent = '';
        left.forEach(function (n) { fName.s.appendChild(dk.el('option', { value: n, text: n })); });
        var today = Math.floor(now / 1440), days = [];
        for (var d = Math.max(1, today); d < DATES.length; d++) if (slotsFor(d).length) days.push(d);
        fDay.s.textContent = '';
        days.forEach(function (d) { fDay.s.appendChild(dk.el('option', { value: d, text: DATES[d] + (d === today ? ', 오늘' : d === today + 1 ? ', 내일' : '') })); });
        fDay.s.value = String(days.indexOf(today + 2) >= 0 ? today + 2 : days[days.length - 1]);
        fillTimes();
        drawer.classList.add('is-open');
        fName.s.focus({ preventScroll: true });
        hint();
      }
      function closeAdd(focus) { drawer.classList.remove('is-open'); if (focus) add.focus({ preventScroll: true }); hint(); }
      function doAdd() {
        var b = { who: fName.s.value, day: Number(fDay.s.value), time: fTime.s.value, what: fWhat.s.value, st: 'plan', msgs: [], reply: null, tel: '010-0000-00' + (11 + BOOK.length + mine.length) };
        if (!b.who || !b.time || mins(b) <= now) return;
        rows.push(b);
        mine.push(b);
        drawRow(b, true);
        closeAdd(false);
        dk.emit('add', { who: b.who });
        if (sendAt(b) <= now) {
          send([b], false);
          dk.toast((b.day === Math.floor(now / 1440) ? '오늘 예약이라' : '전날 오후 6시가 지나') + ' 안내를 바로 보냈습니다');
        } else {
          dk.toast(b.who + ' 님 예약을 더했습니다. ' + at(sendAt(b)) + '에 안내가 나갑니다');
        }
        add.disabled = MORE.every(function (n) { return rows.some(function (x) { return x.who === n; }); });
        drawPreview();
        drawClock();
        (skip.disabled ? add : skip).focus({ preventScroll: true });
        hint();
      }

      // ------------------------------------------------------------ "다음에 누를 곳"
      var hintT = 0, hintOn = null;
      function narrow() { return el.clientWidth < 560; }
      function pickHint() {
        if (drawer.classList.contains('is-open')) return addGo;
        if (busy) return null;
        if (phoneWho && phoneWho.st === 'sent' && phoneWho.reply !== 'ok') return narrow() && !el.classList.contains('is-peek') ? phoneBtn : yes;
        if (!mine.length && !add.disabled) return add;
        if (!skip.disabled && !busy) return skip;
        if (!add.disabled) return add;
        return again;
      }
      function hint() {
        clearTimeout(hintT);
        hintT = setTimeout(function () {
          if (!dk.alive) return;
          var tg = pickHint();
          if (tg === hintOn && tg && tg.querySelector('.dk-hint')) return;
          hintOn = tg;
          dk.hint(tg);   // full screen: the kit scrolls an off-screen hint into view (SHELL-CONTRACT 6c)
          if (tg && !p.screen.contains(tg)) { var sc = box.contains(tg) ? box : null; if (sc) { var r = tg.getBoundingClientRect(), bx = sc.getBoundingClientRect(); if (r.bottom > bx.bottom) sc.scrollTop += r.bottom - bx.bottom + 8; } }
        }, 0);
      }

      // ------------------------------------------------------------ wiring
      dk.on(skip, 'click', function () { advance(false); });
      dk.on(add, 'click', openAdd);
      dk.on(addNo, 'click', function () { closeAdd(true); });
      dk.on(addGo, 'click', doAdd);
      dk.on(drawer, 'keydown', function (e) { if (e.key === 'Escape') closeAdd(true); });
      dk.on(again, 'click', function () { if (root.parentNode) root.parentNode.setAttribute('data-dm-refocus', ''); dk.restart(); });
      dk.on(fDay.s, 'change', fillTimes);
      dk.on(phoneBtn, 'click', function () { peek(!el.classList.contains('is-peek')); hint(); });
      dk.on(yes, 'click', function () { if (phoneWho) { answer(phoneWho, true, false); (skip.disabled ? add : skip).focus({ preventScroll: true }); } });
      dk.on(chg, 'click', function () { if (phoneWho) { answer(phoneWho, false, false); (skip.disabled ? add : skip).focus({ preventScroll: true }); } });
      if (tplIn) dk.on(tplIn, 'input', function () { tpl = tplIn.value || TPL; drawPreview(); });

      // ------------------------------------------------------------ first frame
      var first = rows[0];
      rows.forEach(function (b) { drawRow(b, false); });
      revealRow();
      var ro = 'ResizeObserver' in window ? new ResizeObserver(function () { revealRow(); }) : null;   // rows change height with the width
      if (ro) ro.observe(box);
      drawClock();
      drawPhone();
      drawLog();
      drawPreview();
      var typing = null;
      function finishTyping() {
        if (!typing) return;
        typing = null;
        drawRow(first, false);
      }
      if (dk.reduced) {
        // the end of the lap as a still: reminders sent at 18:00, replies in, 이도현 left to call
        now = sendAt(first);
        process(now, true);
        answer(first, true, true);
        now += 120;
        process(now, true);
        peek(false);
        drawClock();
      } else {
        // 김서윤's row starts empty and is typed in by the first lap
        typing = first._tr;
        Array.prototype.forEach.call(typing.querySelectorAll('td'), function (td) { td.dataset.full = td.textContent; if (!td.classList.contains('c-st')) td.textContent = ''; else td.style.opacity = '0'; });
      }
      var lastFocus = null;   // the lap's pause button may hold focus when the lap stops
      dk.on(root, 'focusin', function (e) { lastFocus = e.target; });
      dk.auto(async function (step) {
        await step.wait(800);
        var tds = typing ? Array.prototype.slice.call(typing.querySelectorAll('td:not(.c-st)')) : [];
        for (var i = 0; i < tds.length; i++) {
          var full2 = tds[i].dataset.full;
          for (var k = 1; k <= full2.length; k++) { tds[i].textContent = full2.slice(0, k); await step.wait(45); }
        }
        finishTyping();
        await step.wait(700);
        await advance(false);
        await step.wait(1600);
        if (first.st === 'sent') answer(first, true, false);
        await step.wait(2200);
        await advance(false);
        await step.wait(900);
      }, { controls: w.tools, onStop: function () { finishTyping(); hint(); if ((!document.activeElement || document.activeElement === document.body) && lastFocus && (!lastFocus.isConnected || getComputedStyle(lastFocus).visibility === 'hidden')) add.focus({ preventScroll: true }); } });
      hint();

      summary();
      var slot = root.parentNode;   // after [처음부터 다시] the keyboard lands on the main button again (I-7)
      if (slot && slot.hasAttribute('data-dm-refocus')) {   // after mount returns, and only if the kit has not placed focus already
        slot.removeAttribute('data-dm-refocus');
        setTimeout(function () { if (dk.alive && !root.contains(document.activeElement)) add.focus({ preventScroll: true }); }, 0);
      }

      return { destroy: function () { clearTimeout(hintT); if (ro) ro.disconnect(); } };
    }
  });
})();
