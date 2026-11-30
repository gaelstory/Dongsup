/* 손덜 데모 field-app: 현장 접수 앱 (PLAN-v2.md 5.7).
   A field technician's phone app (오늘 / 새 접수 / 완료 tabs, a pushed 상세 and 완료 안내 screen) and, in pair and
   full mode, the office table it feeds. Every name, address and number is invented (예시, 5.1 lists).
   mount opts (SHELL-CONTRACT 6): mode mini | pair | full, frame:false (draw no phone, the host's .dk-phone screen is
   used), plus two extras for pages that mount by hand: auto:false (skip the first lap), screen:'form' (open on 새 접수).
   Events for the page (onEvent): submit, status, sent. Selectors: .dm-field-app only. */
(function () {
  'use strict';
  var S = window.Sondeol;
  if (!S || !S.demos || !S.dk) return;
  var K = S.dk, el = K.el, doc = document, P = 'dm-field-app', uid = 0;

  /* ------------------------------------------------------------ data (예시) */
  var SYMS = [
    { id: 'hot', label: '온수 안 나옴', work: '온수 수리' },
    { id: 'noise', label: '소음', work: '소음 점검' },
    { id: 'leak', label: '누수', work: '누수 수리' },
    { id: 'check', label: '정기 점검', work: '정기 점검' }
  ];
  var MATS = [{ id: 'pump', label: '순환 펌프', qty: 1 }, { id: 'valve', label: '삼방 밸브', qty: 1 }, { id: 'tape', label: '배관 테이프', qty: 2 }];
  var SUGGEST = { hot: 'pump', noise: 'valve', leak: 'tape' };
  var STATUS = { new: ['접수', 'info'], work: ['작업 중', 'warn'], done: ['완료', 'ok'] };
  var NEW = { name: '조우진', addr: '○○동 3-9', sym: 'leak', tel: '010-0000-0047' };
  function seed() {
    return [
      { id: 1, time: '09:30', name: '김서윤', addr: '○○동 12-3', sym: 'hot', note: '온수 안 나옴', tech: '정민재', status: 'done', photo: true, mats: ['pump'], signed: true, sent: '10:42', tel: '010-0000-0011' },
      { id: 2, time: '11:00', name: '이도현', addr: '○○동 45-1', sym: 'noise', note: '보일러 소음', tech: '강예은', status: 'work', photo: true, mats: [], tel: '010-0000-0023' },
      { id: 3, time: '13:30', name: '박지호', addr: '○○동 8-7', sym: 'leak', note: '배관 누수', tech: '정민재', status: 'new', photo: false, mats: [], tel: '010-0000-0035' },
      { id: 4, time: '15:00', name: '최하린', addr: '○○동 27-2', sym: 'check', note: '정기 점검', tech: '강예은', status: 'new', photo: false, mats: [], tel: '010-0000-0042' }
    ];
  }
  function sym(id) { for (var i = 0; i < SYMS.length; i++) if (SYMS[i].id === id) return SYMS[i]; return SYMS[0]; }
  function mat(id) { for (var i = 0; i < MATS.length; i++) if (MATS[i].id === id) return MATS[i]; return null; }
  function josa(word, a, b) { var c = word.charCodeAt(word.length - 1) - 0xAC00; return c >= 0 && c < 11172 && c % 28 ? a : b; }
  function ro(word) { var c = (word.charCodeAt(word.length - 1) - 0xAC00) % 28; return word + (c > 0 && c !== 8 ? '으로' : '로'); }
  function matText(ids) { return ids.length ? ids.map(function (m) { m = mat(m); return m.label + ' ' + m.qty + '개'; }).join(', ') : '없음'; }
  function smsText(j) {
    var w = sym(j.sym).work;
    return '[예시 설비] ' + j.name + ' 님, 오늘 ' + w + josa(w, '이', '가') + ' 끝났습니다. 쓴 자재: ' + matText(j.mats) + '. 문의 010-0000-0000';
  }

  /* ------------------------------------------------------------ drawing helpers */
  var IC = {
    back: '<path d="M15 5.5 8.5 12l6.5 6.5"/>',
    plus: '<path d="M12 5.5v13M5.5 12h13"/>',
    today: '<rect x="4" y="5.5" width="16" height="14" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    form: '<rect x="4.5" y="4.5" width="15" height="15" rx="4"/><path d="M12 8.5v7M8.5 12h7"/>',
    done: '<circle cx="12" cy="12" r="8"/><path d="m8.6 12.2 2.4 2.4 4.5-4.8"/>',
    camera: '<path d="M4.5 8.5h3.2l1.5-2.5h5.6l1.5 2.5h3.2v10h-15z"/><circle cx="12" cy="13.2" r="3.1"/>',
    check: '<path d="m6.5 12.5 3.6 3.6 7.4-8.1"/>',
    send: '<path d="M5 12 19 5l-4 14-3.5-5.5z"/><path d="m11.5 13.5 3-3"/>'
  };
  function icon(name) {
    var s = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('focusable', 'false');
    s.setAttribute('class', P + '__i');
    s.innerHTML = IC[name];
    return s;
  }
  // the photo: a wall boiler, three pipes, a valve and a drip (CSS colours from tokens via classes)
  var ART = '<svg class="' + P + '__art" viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' +
    '<rect class="a-wall" width="160" height="120"/><rect class="a-floor" y="106" width="160" height="14"/>' +
    '<rect class="a-box" x="48" y="10" width="64" height="58" rx="6"/><rect class="a-panel" x="60" y="22" width="40" height="11" rx="2"/>' +
    '<circle class="a-knob" cx="80" cy="50" r="6"/><path class="a-pipe" d="M62 68v38M80 68v13M80 93v13M98 68v22h16"/>' +
    '<rect class="a-valve" x="73.5" y="81" width="13" height="12" rx="2"/><path class="a-handle" d="M86.5 87h10"/>' +
    '<path class="a-drop" d="M116 95c-2.6 3.6-4 6-4 7.8a4 4 0 0 0 8 0c0-1.8-1.4-4.2-4-7.8z"/><ellipse class="a-puddle" cx="117" cy="111" rx="15" ry="3"/></svg>';
  function art() { var d = doc.createElement('div'); d.innerHTML = ART; return d.firstChild; }

  /* ------------------------------------------------------------ the phone app */
  // c: { host, dk (null for the poster), st, frame, width, office, statusHost(fn) }
  function createApp(c) {
    var dk = c.dk, st = c.st, live = !!dk, kit = dk || K, name = P + '-' + (++uid);
    var on = function (t, type, fn) { if (live) dk.on(t, type, fn); };
    var ph = kit.phone(c.host, { frame: c.frame, width: c.width, fit: c.fit });
    var app = el('div', { class: P + '__app' });
    ph.screen.appendChild(app);
    var stack = el('div', { class: P + '__stack' });
    var touch = el('span', { class: P + '__touch', 'aria-hidden': 'true' });
    var toast = el('div', { class: 'dk-toast', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' });
    app.appendChild(stack);
    var api = { app: app, phone: ph.phone, screen: ph.screen, layers: [], tabs: {}, hintTarget: null };

    /* --- screens: three tab roots and pushed slides */
    function tabRoot(key, title) {
      var s = el('section', { class: P + '__screen', 'aria-label': title, hidden: key !== st.tab });
      stack.appendChild(s);
      return s;
    }
    function largeHead(title, sub, right) {
      return el('div', { class: P + '__lhead' }, [
        el('div', { class: P + '__lhead-t' }, [el('h3', { class: P + '__ltitle', text: title }), sub ? el('p', { class: P + '__sub', text: sub }) : null]),
        right || null
      ]);
    }
    function navHead(title, backLabel, onBack) {
      var back = el('button', { class: P + '__back', type: 'button', 'aria-label': ro(backLabel) + ' 돌아가기' }, [icon('back'), el('span', { text: backLabel })]);
      on(back, 'click', onBack);
      var h = el('h3', { class: P + '__ntitle', text: title, tabindex: '-1' });
      return { el: el('div', { class: P + '__nav' }, [back, h, el('span', { class: P + '__nav-end' })]), back: back, title: h };
    }
    function view(children) { return el('div', { class: 'dk-phone__view ' + P + '__view' }, children); }
    function foot(children) { return el('div', { class: P + '__foot' }, children); }

    /* ---------------- 오늘 */
    var today = tabRoot('today', '오늘 접수');
    var newBtn = el('button', { class: 'dk-btn dk-btn--primary ' + P + '__new', type: 'button' }, [icon('plus'), el('span', { text: '새 접수' })]);
    on(newBtn, 'click', function () { showTab('form', true); });
    var todaySub = el('p', { class: P + '__sub' });
    var todayHead = largeHead('오늘 접수', null, newBtn);
    todayHead.firstChild.appendChild(todaySub);
    var todayList = el('div', { class: 'dk-list ' + P + '__list' });
    var todayView = view([todayList]);
    today.appendChild(todayHead);
    today.appendChild(todayView);

    function row(j) {
      var s = STATUS[j.status];
      var b = el('button', { class: 'dk-list__item ' + P + '__row', type: 'button', dataset: { id: String(j.id) } }, [
        el('span', { class: P + '__time', text: j.time }),
        el('span', { class: 'dk-list__main' }, [el('span', { class: 'dk-list__title', text: j.name }), el('span', { class: 'dk-list__sub', text: j.note })]),
        K.chip(s[0], s[1])
      ]);
      b.setAttribute('aria-label', j.time + ' ' + j.name + ', ' + j.note + ', ' + s[0]);
      on(b, 'click', function () { openDetail(j, b); });
      return b;
    }
    function renderToday(freshId) {
      todayList.textContent = '';
      st.jobs.forEach(function (j) {
        var r = row(j);
        if (j.id === freshId) r.classList.add('is-fresh');
        todayList.appendChild(r);
      });
      todaySub.textContent = '11월 30일, ' + st.jobs.length + '건';
    }

    /* ---------------- 새 접수 */
    var form = tabRoot('form', '새 접수');
    var fName = el('input', { class: 'dk-input', type: 'text', autocomplete: 'off', placeholder: '이름' });
    var fAddr = el('input', { class: 'dk-input', type: 'text', autocomplete: 'off', placeholder: '동, 번지' });
    var nameErr = el('p', { class: 'dk-error', hidden: true, text: '고객명을 적어 주세요' });
    var symBox = el('div', { class: P + '__opts', role: 'radiogroup', 'aria-label': '증상' });
    var symInputs = {};
    SYMS.forEach(function (s) {
      var i = el('input', { type: 'radio', name: name + '-sym', value: s.id });
      symInputs[s.id] = i;
      on(i, 'change', function () { st.form.sym = s.id; hintNext(); });
      symBox.appendChild(el('label', { class: P + '__opt' }, [i, icon('check'), el('span', { text: s.label })]));
    });
    var shot = el('div', { class: P + '__shot', 'aria-hidden': 'true' });
    var shotState = el('p', { class: P + '__shot-t', text: '사진 없음' });
    var camBtn = el('button', { class: 'dk-btn ' + P + '__cam-btn', type: 'button' }, [icon('camera'), el('span', { text: '사진 찍기' })]);
    on(camBtn, 'click', function () { takePhoto(); });
    var submit = el('button', { class: 'dk-btn dk-btn--primary dk-btn--block', type: 'button', text: '접수하기' });
    on(submit, 'click', function () { submitForm(); });
    var formView = view([
      el('label', { class: 'dk-field ' + P + '__field' }, [el('span', { class: 'dk-label', text: '고객명' }), fName, nameErr]),
      el('label', { class: 'dk-field ' + P + '__field' }, [el('span', { class: 'dk-label', text: '주소' }), fAddr]),
      el('div', { class: 'dk-field ' + P + '__field' }, [el('span', { class: 'dk-label', 'aria-hidden': 'true', text: '증상' }), symBox]),
      el('div', { class: 'dk-field ' + P + '__field' }, [el('span', { class: 'dk-label', text: '사진' }),
        el('div', { class: P + '__photo' }, [shot, el('div', { class: P + '__photo-r' }, [shotState, camBtn])])])
    ]);
    form.appendChild(el('div', { class: P + '__nav' }, [el('span'), el('h3', { class: P + '__ntitle', text: '새 접수' }), el('span')]));
    form.appendChild(formView);
    form.appendChild(foot([submit]));
    on(fName, 'input', function () { st.form.name = fName.value; if (fName.value.trim()) { nameErr.hidden = true; fName.removeAttribute('aria-invalid'); } });
    on(fAddr, 'input', function () { st.form.addr = fAddr.value; });
    on(fName, 'change', hintNext);
    on(fAddr, 'change', hintNext);
    function renderForm() {
      fName.value = st.form.name;
      fAddr.value = st.form.addr;
      SYMS.forEach(function (s) { symInputs[s.id].checked = st.form.sym === s.id; });
      shot.textContent = '';
      if (st.form.photo) { shot.appendChild(art()); shot.classList.add('has-photo'); shotState.textContent = '사진 1장'; camBtn.lastChild.textContent = '다시 찍기'; }
      else { shot.classList.remove('has-photo'); shotState.textContent = '사진 없음'; camBtn.lastChild.textContent = '사진 찍기'; }
    }

    /* ---------------- 완료 */
    var doneTab = tabRoot('done', '완료');
    var doneList = el('div', { class: 'dk-list ' + P + '__list' });
    var doneSub = el('p', { class: P + '__sub' });
    var doneHead = largeHead('완료', null, null);
    doneHead.firstChild.appendChild(doneSub);
    doneTab.appendChild(doneHead);
    doneTab.appendChild(view([doneList]));
    function renderDone() {
      doneList.textContent = '';
      var d = st.jobs.filter(function (j) { return j.status === 'done'; });
      d.forEach(function (j) {
        var b = el('button', { class: 'dk-list__item ' + P + '__row', type: 'button' }, [
          el('span', { class: P + '__time', text: j.time }),
          el('span', { class: 'dk-list__main' }, [el('span', { class: 'dk-list__title', text: j.name }), el('span', { class: 'dk-list__sub', text: matText(j.mats) })]),
          j.sent ? K.chip('안내 보냄', 'ok') : K.chip('안내 전', 'idle')
        ]);
        on(b, 'click', function () { openDetail(j, b); });
        doneList.appendChild(b);
      });
      doneSub.textContent = '오늘 ' + d.length + '건';
    }

    /* ---------------- tab bar */
    var tabbar = el('nav', { class: 'dk-tabbar ' + P + '__tabs', 'aria-label': '앱 메뉴' });
    [['today', '오늘', 'today'], ['form', '새 접수', 'form'], ['done', '완료', 'done']].forEach(function (t) {
      var b = el('button', { class: 'dk-tabbar__item', type: 'button' }, [icon(t[2]), el('span', { text: t[1] })]);
      on(b, 'click', function () { showTab(t[0], true); });
      api.tabs[t[0]] = b;
      tabbar.appendChild(b);
    });
    app.appendChild(tabbar);
    app.appendChild(touch);
    app.appendChild(toast);
    var roots = { today: today, form: form, done: doneTab };

    function showTab(key, user) {
      closeAll(true);
      st.tab = key;
      Object.keys(roots).forEach(function (k) { roots[k].hidden = k !== key; });
      Object.keys(api.tabs).forEach(function (k) { if (k === key) api.tabs[k].setAttribute('aria-current', 'page'); else api.tabs[k].removeAttribute('aria-current'); });
      if (key === 'form') renderForm();
      if (key === 'done') renderDone();
      if (user) hintNext();
    }

    /* ---------------- pushed screens (.dk-slide: 400ms in on the drawer curve, 250ms out) */
    function top() { return api.layers.length ? api.layers[api.layers.length - 1].el : roots[st.tab]; }
    function push(slide, opener, kind, job) {
      var under = top();
      stack.appendChild(slide);
      slide.getBoundingClientRect();
      under.classList.add('is-under');
      under.inert = true;
      slide.classList.add('is-open');
      api.layers.push({ el: slide, opener: opener, kind: kind, job: job });
      if (live && opener && doc.activeElement === opener) { var h = slide.querySelector('[tabindex="-1"]'); if (h) h.focus({ preventScroll: true }); }
      edgeSwipe(slide);
    }
    function pop(instant) {
      var l = api.layers.pop();
      if (!l) return;
      var under = top();
      under.classList.remove('is-under');
      under.inert = false;
      l.el.classList.remove('is-open');
      if (instant) l.el.remove(); else setTimeout(function () { l.el.remove(); }, 320);
      if (l.opener && l.opener.isConnected && l.el.contains(doc.activeElement)) l.opener.focus({ preventScroll: true });
    }
    function closeAll(instant) { while (api.layers.length) pop(instant); }
    // drag the left edge to go back: 1:1 tracking, then velocity decides (projected end point past half = back)
    function edgeSwipe(slide) {
      if (!live) return;
      var edge = el('span', { class: P + '__edge', 'aria-hidden': 'true' });
      slide.appendChild(edge);
      on(edge, 'pointerdown', function (e) {
        if (e.button !== 0 || api.layers[api.layers.length - 1].el !== slide) return;
        var under = api.layers.length > 1 ? api.layers[api.layers.length - 2].el : roots[st.tab];
        var x0 = e.clientX, w = slide.offsetWidth, last = [x0, e.timeStamp], prev = last, dx = 0;
        edge.setPointerCapture(e.pointerId);
        slide.classList.add('is-drag'); under.classList.add('is-drag');
        function move(ev) {
          prev = last; last = [ev.clientX, ev.timeStamp];
          dx = Math.max(0, ev.clientX - x0);
          slide.style.transform = 'translateX(' + dx + 'px)';
          under.style.transform = 'translateX(' + (-0.24 * (w - dx)) + 'px)';
        }
        function up() {
          edge.removeEventListener('pointermove', move);
          edge.removeEventListener('pointerup', up);
          edge.removeEventListener('pointercancel', up);
          var v = (last[0] - prev[0]) / Math.max(1, last[1] - prev[1]) * 1000;   // px/s
          var end = dx + v / 1000 * 0.998 / (1 - 0.998);
          slide.classList.remove('is-drag'); under.classList.remove('is-drag');
          slide.style.transform = ''; under.style.transform = '';
          if (end > w / 2) { pop(); hintNext(); }
        }
        edge.addEventListener('pointermove', move);
        edge.addEventListener('pointerup', up);
        edge.addEventListener('pointercancel', up);
      });
    }

    /* ---------------- 상세 */
    function stepper(j) {
      var order = ['new', 'work', 'done'];
      var at = order.indexOf(j.status);
      var ol = el('ol', { class: P + '__steps', 'aria-label': '진행 상태' });
      ['접수', '작업 중', '완료'].forEach(function (t, i) {
        var li = el('li', { class: i < at ? 'is-done' : i === at ? 'is-now' : '' }, [el('span', { class: P + '__dot', 'aria-hidden': 'true' }, [icon('check')]), el('span', { text: t })]);
        if (i === at) li.setAttribute('aria-current', 'step');
        ol.appendChild(li);
      });
      return ol;
    }
    function info(j) {
      var dl = el('dl', { class: P + '__info' });
      [['시각', j.time], ['주소', j.addr], ['증상', j.note], ['기사', j.tech], ['연락처', j.tel]].forEach(function (r) {
        dl.appendChild(el('div', null, [el('dt', { text: r[0] }), el('dd', { text: r[1] })]));
      });
      var ph = el('dd', { class: P + '__info-photo' });
      if (j.photo) { var t = el('span', { class: P + '__thumb' }); t.appendChild(art()); ph.appendChild(t); ph.appendChild(el('span', { text: '접수 사진 1장' })); }
      else ph.textContent = '없음';
      dl.appendChild(el('div', null, [el('dt', { text: '사진' }), ph]));
      return dl;
    }
    function openDetail(j, opener) {
      var slide = el('section', { class: 'dk-slide ' + P + '__screen ' + P + '__detail', 'aria-label': j.name + ' 상세' });
      var nh = navHead(j.name, st.tab === 'done' ? '완료' : '오늘', function () { pop(); hintNext(); });
      var body = el('div', { class: P + '__dbody' });
      var ft = foot([]);
      slide.appendChild(nh.el);
      slide.appendChild(view([body]));
      slide.appendChild(ft);
      var ctl = { job: j, body: body, foot: ft, slide: slide };
      renderDetail(ctl);
      push(slide, opener, 'detail', j);
      api.layers[api.layers.length - 1].ctl = ctl;
      hintNext();
    }
    function renderDetail(ctl) {
      var j = ctl.job, body = ctl.body, ft = ctl.foot;
      body.textContent = '';
      ft.textContent = '';
      ctl.sign = null;
      body.appendChild(stepper(j));
      body.appendChild(info(j));
      if (j.status === 'new') {
        var go = el('button', { class: 'dk-btn dk-btn--primary dk-btn--block', type: 'button', text: '작업 시작' });
        on(go, 'click', function () { setStatus(j, 'work'); renderDetail(ctl); hintNext(); });
        ft.appendChild(go);
        ctl.primary = go;
      } else if (j.status === 'work') {
        var mats = el('div', { class: P + '__mats', role: 'group', 'aria-label': '쓴 자재' });
        ctl.mats = {};
        MATS.forEach(function (m) {
          var b = el('button', { class: P + '__mat', type: 'button', 'aria-pressed': String(j.mats.indexOf(m.id) >= 0) }, [
            el('span', { class: P + '__box', 'aria-hidden': 'true' }, [icon('check')]), el('span', { class: P + '__mat-n', text: m.label }), el('span', { class: P + '__qty', text: m.qty + '개' })
          ]);
          on(b, 'click', function () {
            var i = j.mats.indexOf(m.id);
            if (i >= 0) j.mats.splice(i, 1); else j.mats.push(m.id);
            j.mats.sort(function (a, z) { return MATS.indexOf(mat(a)) - MATS.indexOf(mat(z)); });
            b.setAttribute('aria-pressed', String(i < 0));
            ctl.touchedMats = true;
            hintNext();
          });
          ctl.mats[m.id] = b;
          mats.appendChild(b);
        });
        body.appendChild(el('p', { class: P + '__sec', text: '쓴 자재' }));
        body.appendChild(mats);
        body.appendChild(el('p', { class: P + '__sec', text: '고객 서명' }));
        ctl.sign = signPad(j, ctl);
        body.appendChild(ctl.sign.el);
        var fin = el('button', { class: 'dk-btn dk-btn--primary dk-btn--block', type: 'button', text: '완료 처리' });
        on(fin, 'click', function () {
          if (!j.signed) { ctl.sign.error(true); hintNext(); return; }
          setStatus(j, 'done');
          renderDetail(ctl);
          openSms(j, fin);
        });
        ft.appendChild(fin);
        ctl.primary = fin;
      } else {
        body.appendChild(el('p', { class: P + '__sec', text: '쓴 자재' }));
        body.appendChild(el('p', { class: P + '__plain', text: matText(j.mats) }));
        body.appendChild(el('p', { class: P + '__sec', text: '고객 서명' }));
        body.appendChild(el('p', { class: P + '__plain' }, [K.chip(j.signed === 'confirm' ? '확인 받음' : '서명 받음', 'ok')]));
        var see = el('button', { class: 'dk-btn dk-btn--block' + (j.sent ? '' : ' dk-btn--primary'), type: 'button' }, [icon('send'), el('span', { text: j.sent ? '보낸 완료 안내 보기' : '완료 안내 보기' })]);
        on(see, 'click', function () { openSms(j, see); });
        ft.appendChild(see);
        ctl.primary = see;
      }
    }
    // customer signature: Canvas 2D (the one canvas the plan allows), 2.5px line, plus a keyboard path
    function signPad(j, ctl) {
      var box = el('div', { class: P + '__sign' + (j.signed ? ' is-signed' : '') });
      var cv = el('canvas', { 'aria-hidden': 'true' });
      var ph = el('p', { class: P + '__sign-ph', 'aria-hidden': 'true', text: j.signed === 'confirm' ? '서명 대신 확인 받음' : '여기에 손가락으로 서명' });
      var state = el('p', { class: P + '__sign-st', 'aria-live': 'polite', text: j.signed ? '서명 받음' : '서명 전' });
      var err = el('p', { class: 'dk-error', hidden: true, text: '고객 서명을 받아 주세요' });
      var clear = el('button', { class: 'dk-btn', type: 'button', text: '지우기' });
      var alt = el('button', { class: 'dk-btn', type: 'button', text: '서명 대신 확인' });
      box.appendChild(cv);
      box.appendChild(ph);
      var wrapEl = el('div', { class: P + '__signwrap' }, [box, el('div', { class: P + '__sign-row' }, [state, el('span', { class: P + '__sign-tools' }, [clear, alt])]), err]);
      var ctx = null, drawing = false, lastPt = null, ink = 0, ro = null;
      function size() {
        var r = box.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
        if (!r.width) return;
        cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
        ctx = cv.getContext('2d');
        ctx.setTransform(d, 0, 0, d, 0, 0);
        ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.strokeStyle = getComputedStyle(box).color;
      }
      function mark(how) {
        j.signed = how;
        box.classList.add('is-signed');
        state.textContent = how === 'confirm' ? '서명 대신 확인 받음' : '서명 받음';
        error(false);
        hintNext();
      }
      function error(onoff) { err.hidden = !onoff; box.classList.toggle('is-invalid', onoff); }
      function pt(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
      if (live) {
        requestAnimationFrame(size);
        if (window.ResizeObserver) { ro = new ResizeObserver(function () { if (!ink) size(); }); ro.observe(box); ctl.ro = ro; }
        on(cv, 'pointerdown', function (e) {
          if (!ctx) size();
          if (!ctx) return;
          cv.setPointerCapture(e.pointerId);
          drawing = true; lastPt = pt(e);
          ph.hidden = true;
          ctx.beginPath(); ctx.moveTo(lastPt[0], lastPt[1]); ctx.lineTo(lastPt[0] + 0.1, lastPt[1]); ctx.stroke();
        });
        on(cv, 'pointermove', function (e) {
          if (!drawing) return;
          var p = pt(e), mid = [(lastPt[0] + p[0]) / 2, (lastPt[1] + p[1]) / 2];
          ctx.quadraticCurveTo(lastPt[0], lastPt[1], mid[0], mid[1]); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(mid[0], mid[1]);
          ink += Math.abs(p[0] - lastPt[0]) + Math.abs(p[1] - lastPt[1]);
          lastPt = p;
        });
        var end = function () { if (!drawing) return; drawing = false; if (ink > 40 && j.signed !== 'pad') mark('pad'); };
        on(cv, 'pointerup', end);
        on(cv, 'pointercancel', end);
        on(clear, 'click', function () {
          if (ctx) ctx.clearRect(0, 0, cv.width, cv.height);
          ink = 0; j.signed = false; ph.hidden = false; ph.textContent = '여기에 손가락으로 서명';
          box.classList.remove('is-signed'); state.textContent = '서명 전';
          hintNext();
        });
        on(alt, 'click', function () { ph.hidden = false; ph.textContent = '서명 대신 확인 받음'; if (ctx) ctx.clearRect(0, 0, cv.width, cv.height); ink = 0; mark('confirm'); });
      }
      return { el: wrapEl, box: box, error: error };
    }

    /* ---------------- 완료 안내 미리보기 */
    function openSms(j, opener) {
      var slide = el('section', { class: 'dk-slide ' + P + '__screen', 'aria-label': '완료 안내 미리보기' });
      var nh = navHead('완료 안내', '상세', function () { pop(); hintNext(); });
      var stamp = el('p', { class: P + '__sent' });
      var bubble = el('p', { class: 'dk-sms ' + P + '__bubble', text: smsText(j) });
      var body = el('div', { class: P + '__dbody' }, [
        el('dl', { class: P + '__info' }, [el('div', null, [el('dt', { text: '받는 사람' }), el('dd', { text: j.name + ', ' + j.tel })]), el('div', null, [el('dt', { text: '보내는 곳' }), el('dd', { text: '예시 설비' })])]),
        el('p', { class: P + '__sec', text: '고객에게 갈 문자' }),
        el('div', { class: 'dk-thread ' + P + '__msg' }, [bubble, stamp]),
        el('p', { class: P + '__note', text: '보내기 전에 내용을 확인합니다. 쓴 자재는 상세 화면에서 고른 대로 들어갑니다.' })
      ]);
      var ft = foot([]);
      slide.appendChild(nh.el);
      slide.appendChild(view([body]));
      slide.appendChild(ft);
      var ctl = { job: j, foot: ft, stamp: stamp };
      function render() {
        ft.textContent = '';
        stamp.textContent = j.sent ? '보냄 ' + j.sent : '';
        stamp.hidden = !j.sent;
        if (!j.sent) {
          var send = el('button', { class: 'dk-btn dk-btn--primary dk-btn--block', type: 'button' }, [icon('send'), el('span', { text: '안내 보내기' })]);
          on(send, 'click', function () {
            j.sent = c.clock();
            render();
            if (c.office) c.office.update(j);
            if (live) { dk.emit('sent', { id: j.id, name: j.name }); say('완료 안내를 보냈습니다.'); }
            hintNext();
          });
          ft.appendChild(send);
          ctl.primary = send;
        } else {
          var again = el('button', { class: 'dk-btn ' + P + '__again', type: 'button', text: '처음부터 다시' });
          var back = el('button', { class: 'dk-btn dk-btn--primary', type: 'button', text: '오늘 목록' });
          on(again, 'click', function () { dk.restart(); });
          on(back, 'click', function () { showTab('today', true); });
          ft.appendChild(el('div', { class: P + '__pair-btn' }, [again, back]));
          ctl.primary = again;
        }
      }
      render();
      push(slide, opener, 'sms', j);
      api.layers[api.layers.length - 1].ctl = ctl;
      hintNext();
    }

    /* ---------------- actions */
    function setStatus(j, s) {
      j.status = s;
      renderToday();
      if (c.office) c.office.update(j);
      if (live) dk.emit('status', { id: j.id, status: s });
    }
    function say(t) { if (live) K.toast(app, t); }
    function submitForm() {
      if (!st.form.name.trim()) {
        nameErr.hidden = false; fName.setAttribute('aria-invalid', 'true');
        if (live) fName.focus({ preventScroll: true });
        reveal(formView, fName);
        hintNext();
        return;
      }
      var j = { id: 100 + (++st.made), time: c.clock(), name: st.form.name.trim(), addr: st.form.addr.trim() || '주소 미입력', sym: st.form.sym || 'check',
        tech: '정민재', status: 'new', photo: st.form.photo, mats: [], tel: st.form.name.trim() === NEW.name ? NEW.tel : '010-0000-0050' };
      j.note = sym(j.sym).label;
      st.jobs.unshift(j);
      st.last = j.id;
      st.form = { name: '', addr: '', sym: '', photo: false };
      showTab('today');
      renderToday(j.id);
      todayView.scrollTop = 0;
      say('접수되었습니다. 사무실 화면에도 올라갔습니다.');
      if (live) dk.emit('submit', { id: j.id, name: j.name, sym: j.note });
      if (c.office) c.office.add(j);
      hintNext();
    }
    // [사진 찍기]: a 0.5s viewfinder, a soft flash, then the shot shrinks into the photo slot
    var cam = null;
    function takePhoto() {
      if (st.busy || !live) return Promise.resolve();
      st.busy = true;
      if (dk.reduced || !window.gsap) {
        st.form.photo = true; renderForm(); st.busy = false; hintNext();
        return Promise.resolve();
      }
      if (!cam) {
        cam = el('div', { class: P + '__cam', 'aria-hidden': 'true' }, [
          el('span', { class: P + '__cam-bg' }),
          el('div', { class: P + '__cam-scene' }, [art()]),
          el('span', { class: P + '__cam-frame' }), el('span', { class: P + '__cam-shutter' }), el('span', { class: P + '__cam-flash' })
        ]);
        app.appendChild(cam);
      }
      var bg = cam.firstChild, scene = bg.nextSibling, flash = cam.lastChild;
      cam.classList.add('is-on');
      dk.set([scene, bg, cam], { clearProps: 'transform,opacity' });
      dk.fromTo(cam, { opacity: 0 }, { opacity: 1, duration: 0.15, ease: 'out' });
      dk.fromTo(scene, { scale: 1.06 }, { scale: 1, duration: 0.6, ease: 'out' });
      return dk.wait(520).then(function () {
        cam.classList.add('is-shot');
        dk.fromTo(flash, { opacity: 0.75 }, { opacity: 0, duration: 0.25, ease: 'out' });
        return dk.wait(160);
      }).then(function () {
        st.form.photo = true;
        renderForm();
        reveal(formView, shot, true);
        var a = scene.getBoundingClientRect(), b = shot.getBoundingClientRect();
        var s = Math.max(b.width / a.width, b.height / a.height);
        dk.to(scene, { x: b.left + b.width / 2 - a.left - a.width / 2, y: b.top + b.height / 2 - a.top - a.height / 2, scale: s, duration: 0.42, ease: 'drawer' });
        dk.to(scene, { opacity: 0, duration: 0.2, delay: 0.22, ease: 'out' });
        dk.fromTo(shot.firstChild, { opacity: 0 }, { opacity: 1, duration: 0.2, delay: 0.22, ease: 'out' });
        dk.to(bg, { opacity: 0, duration: 0.3, ease: 'out' });
        return dk.wait(440);
      }).then(function () {
        cam.classList.remove('is-on', 'is-shot');
        dk.set([scene, bg, cam], { clearProps: 'transform,opacity' });
        st.busy = false;
        hintNext();
      });
    }

    /* ---------------- hint: the next place to press is always marked */
    function hintNext() {
      if (!live || c.quiet()) return;
      var t = nextTarget();
      api.hintTarget = t;
      dk.hint(t);
      if (t) { var v = t.closest('.' + P + '__view'); if (v) reveal(v, t); }
    }
    function nextTarget() {
      var l = api.layers[api.layers.length - 1];
      if (st.busy) return null;
      if (l && l.kind === 'sms') return l.ctl.primary;
      if (l && l.kind === 'detail') {
        var ctl = l.ctl, j = ctl.job;
        if (j.status === 'work') {
          var sug = SUGGEST[j.sym];
          if (sug && !j.mats.length && !ctl.touchedMats) return ctl.mats[sug];
          if (!j.signed) return ctl.sign.box;
        }
        return ctl.primary;
      }
      if (st.tab === 'form') {
        if (!st.form.name.trim()) return fName;
        if (!st.form.sym) return symInputs.leak.parentNode;
        if (!st.form.photo) return camBtn;
        return submit;
      }
      if (st.tab === 'done') return doneList.firstChild || api.tabs.today;
      var mine = null;
      for (var i = 0; i < st.jobs.length; i++) if (st.jobs[i].id === st.last) mine = st.jobs[i];
      if (mine && (mine.status !== 'done' || !mine.sent)) return todayList.querySelector('[data-id="' + mine.id + '"]');
      if (mine) return api.tabs.done;
      return newBtn;
    }
    function reveal(v, t, instant) {
      var vr = v.getBoundingClientRect(), tr = t.getBoundingClientRect(), d = 0;
      if (tr.bottom > vr.bottom - 12) d = tr.bottom - vr.bottom + 12;
      else if (tr.top < vr.top + 8) d = tr.top - vr.top - 8;
      if (d) v.scrollTo({ top: v.scrollTop + d, behavior: live && !dk.reduced && !instant ? 'smooth' : 'auto' });
    }

    /* ---------------- the autoplay's finger (decorative) */
    function tap(step, t) {
      var ar = app.getBoundingClientRect(), r = t.getBoundingClientRect();
      touch.style.left = (r.left - ar.left + r.width / 2 - 20) + 'px';
      touch.style.top = (r.top - ar.top + r.height / 2 - 20) + 'px';
      dk.fromTo(touch, { opacity: 0, scale: 1.35 }, { opacity: 1, scale: 1, duration: 0.2, ease: 'out' });
      return step.wait(200).then(function () {
        t.classList.add('is-pressed');
        return step.wait(130);
      }).then(function () {
        t.classList.remove('is-pressed');
        dk.to(touch, { opacity: 0, duration: 0.15, ease: 'out' });
      });
    }
    function type(step, input, text) {
      var i = 0;
      input.classList.add('is-typing');
      api.typing = { input: input, text: text };
      function next() {
        if (i >= text.length) { input.classList.remove('is-typing'); api.typing = null; return Promise.resolve(); }
        i += 1;
        input.value = text.slice(0, i);
        return step.wait(85).then(next);
      }
      return next();
    }
    function untouch() {
      if (api.typing) { api.typing.input.value = api.typing.text; api.typing = null; }
      touch.style.opacity = '0'; [].forEach.call(app.querySelectorAll('.is-pressed, .is-typing'), function (n) { n.classList.remove('is-pressed', 'is-typing'); }); }

    api.renderToday = renderToday;
    api.renderForm = renderForm;
    api.showTab = showTab;
    api.hintNext = hintNext;
    api.tap = tap;
    api.type = type;
    api.untouch = untouch;
    api.takePhoto = takePhoto;
    api.reveal = reveal;
    api.el = { newBtn: newBtn, fName: fName, fAddr: fAddr, sym: symInputs, camBtn: camBtn, submit: submit, formView: formView, shot: shot };
    api.destroy = function () { api.layers.forEach(function (l) { if (l.ctl && l.ctl.ro) l.ctl.ro.disconnect(); }); };
    renderToday();
    showTab(st.tab);
    return api;
  }

  /* ------------------------------------------------------------ the office table (pair / full) */
  function createOffice(host, st, dk, full) {
    var w = K.win(host, { title: '현장 접수 관리' });
    if (full) {
      var again = el('button', { class: 'dk-btn ' + P + '__restart', type: 'button', text: '처음부터 다시' });
      dk.on(again, 'click', function () { dk.restart(); });
      w.tools.appendChild(again);
    }
    var counts = el('div', { class: P + '__counts' });
    var tbody = el('tbody');
    var cols = [['시각', 'num'], ['고객', ''], ['증상', 'c-sym'], ['기사', 'c-tech'], ['상태', ''], ['사진', 'c-photo']];
    var table = el('table', { class: 'dk-table ' + P + '__table' }, [
      el('caption', { class: 'visually-hidden', text: '오늘 현장 접수 (예시)' }),
      el('thead', null, [el('tr', null, cols.map(function (c) { return el('th', { scope: 'col', class: c[1] ? P + '__' + c[1] : null, text: c[0] }); }))]),
      tbody
    ]);
    w.body.appendChild(el('div', { class: P + '__obody' }, [counts, el('div', { class: 'dk-table-wrap ' + P + '__twrap' }, [table]),
      el('p', { class: P + '__onote', text: '휴대폰에서 접수하거나 상태를 바꾸면 이 표에 바로 반영됩니다.' })]));
    function tr(j) {
      var s = STATUS[j.status];
      return el('tr', { dataset: { id: String(j.id) } }, [
        el('td', { class: P + '__num', text: j.time }), el('td', { text: j.name }), el('td', { class: P + '__c-sym', text: j.note }),
        el('td', { class: P + '__c-tech', text: j.tech }), el('td', null, [K.chip(j.sent ? '완료, 안내 보냄' : s[0], s[1])]),
        el('td', { class: P + '__c-photo' }, [el('span', { class: j.photo ? P + '__has' : P + '__none', text: j.photo ? '있음' : '없음' })])
      ]);
    }
    function render() {
      tbody.textContent = '';
      st.jobs.forEach(function (j) { tbody.appendChild(tr(j)); });
      tally();
    }
    function tally() {
      var n = { new: 0, work: 0, done: 0 };
      st.jobs.forEach(function (j) { n[j.status] += 1; });
      counts.textContent = '';
      [['오늘 접수', st.jobs.length], ['접수', n.new], ['작업 중', n.work], ['완료', n.done]].forEach(function (x) {
        counts.appendChild(el('p', { class: P + '__count' }, [el('span', { class: 'dk-label', text: x[0] }), el('span', { class: P + '__count-n', text: x[1] + '건' })]));
      });
    }
    var api = { win: w.win, link: null }, q = Promise.resolve();
    function queue(fn) { q = q.then(fn); return q; }
    function travel() {
      var link = api.link;
      if (!link || dk.reduced || !window.gsap || !link.offsetWidth) return dk.wait(500);
      var dot = link.firstChild, wpx = link.offsetWidth;
      dk.fromTo(dot, { x: 0, opacity: 1 }, { x: wpx - 12, duration: 0.5, ease: 'inOut' });
      dk.to(dot, { opacity: 0, duration: 0.15, delay: 0.5 });
      return dk.wait(500);
    }
    api.add = function (j) {
      return queue(function () { return travel(); }).then(function () {
        var row = tr(j);
        tbody.insertBefore(row, tbody.firstChild);
        if (!dk.reduced) { row.classList.add('dk-row--new'); setTimeout(function () { row.classList.remove('dk-row--new'); }, 1300); }
        tally();
      });
    };
    api.update = function (j) {
      return queue(function () { return travel(); }).then(function () {
        var old = tbody.querySelector('tr[data-id="' + j.id + '"]');
        if (!old) return;
        var row = tr(j);
        tbody.replaceChild(row, old);
        if (!dk.reduced) { row.classList.add('dk-row--new'); setTimeout(function () { row.classList.remove('dk-row--new'); }, 1300); }
        tally();
      });
    };
    render();
    return api;
  }

  /* ------------------------------------------------------------ poster: the filled 새 접수 screen, still */
  // phone demos in a short 16:10 card: the phone at its own size, scaled to the card, running off the bottom edge
  function poster(root) {
    var wrap = el('div', { class: P + ' ' + P + '--poster', inert: '' });
    root.appendChild(wrap);
    var col = el('div', { class: P + '__phonecol' });
    wrap.appendChild(col);
    var jobs = seed();
    jobs.unshift({ id: 9, time: '15:40', name: NEW.name, addr: NEW.addr, sym: NEW.sym, note: '누수', tech: '정민재', status: 'new', photo: true, mats: [], tel: NEW.tel });
    var st = { jobs: jobs, tab: 'today', form: { name: '', addr: '', sym: '', photo: false }, made: 0, last: 0 };
    createApp({ host: col, dk: null, st: st, frame: true, fit: false, clock: function () { return '15:40'; }, quiet: function () { return true; } });
    var h = root.getBoundingClientRect().height || 250;
    col.style.transform = 'translateX(-50%) scale(' + Math.min(1, Math.max(0.6, (h - 24) / 380)).toFixed(3) + ')';
  }

  /* ------------------------------------------------------------ mount */
  function mount(root, opts) {
    var dk = opts.dk, mode = opts.mode === 'pair' || opts.mode === 'full' ? opts.mode : 'mini';
    var bare = opts.frame === false;
    if (bare) mode = 'mini';
    var st = { jobs: seed(), tab: opts.screen === 'form' ? 'form' : 'today', form: { name: '', addr: '', sym: '', photo: false }, made: 0, last: 0, busy: false };
    var min = 15 * 60 + 37;
    var clock = function () { min += 3; return Math.floor(min / 60) + ':' + ('0' + min % 60).slice(-2); };
    var lapOn = true;
    var wrap = el('div', { class: P + ' ' + P + '--' + (bare ? 'bare' : mode) });
    root.appendChild(wrap);
    var col = el('div', { class: P + '__phonecol' });
    wrap.appendChild(col);
    var office = null;
    if (mode !== 'mini') {
      var link = el('div', { class: P + '__link', 'aria-hidden': 'true' }, [el('span', { class: P + '__link-dot' })]);
      wrap.appendChild(link);
      var oc = el('div', { class: P + '__officecol' });
      wrap.appendChild(oc);
      office = createOffice(oc, st, dk, mode === 'full');
      office.link = link;
    }
    var app = createApp({ host: col, dk: dk, st: st, frame: !bare, width: mode === 'mini' ? null : 300, office: office, clock: clock, quiet: function () { return lapOn; } });
    // pause button: in the phone's status row (right of the island)
    var status = el('div', { class: P + '__status' });
    if (bare) { var pad = parseFloat(getComputedStyle(root.parentNode).paddingTop) || 0; status.classList.add(pad >= 40 ? P + '__status--up' : P + '__status--in'); col.appendChild(status); }
    else app.screen.appendChild(status);

    var E = app.el;
    function endState() {   // where the first lap stops: 새 접수 filled, photo taken
      st.form = { name: NEW.name, addr: NEW.addr, sym: NEW.sym, photo: true };
      app.showTab('form');
      E.formView.scrollTop = E.formView.scrollHeight;
    }
    function stop(reason) {
      lapOn = false;
      app.untouch();
      if (reason === 'reduced') endState();
      else if (reason === 'takeover' && st.tab === 'form') { st.form.name = E.fName.value; st.form.addr = E.fAddr.value; }
      app.hintNext();
    }
    if (opts.auto === false) { lapOn = false; app.hintNext(); }
    else {
      dk.auto(async function (step) {
        await step.wait(900);
        if (st.tab !== 'form') { await app.tap(step, E.newBtn); app.showTab('form'); await step.wait(450); }
        await app.tap(step, E.fName); await app.type(step, E.fName, NEW.name); st.form.name = NEW.name;
        await step.wait(220);
        await app.tap(step, E.fAddr); await app.type(step, E.fAddr, NEW.addr); st.form.addr = NEW.addr;
        await step.wait(260);
        var opt = E.sym[NEW.sym].parentNode;
        app.reveal(E.formView, opt); await step.wait(260);
        await app.tap(step, opt); st.form.sym = NEW.sym; E.sym[NEW.sym].checked = true;
        await step.wait(380);
        app.reveal(E.formView, E.camBtn); await step.wait(320);
        await app.tap(step, E.camBtn); await app.takePhoto();
        await step.wait(500);
      }, { controls: status, onStop: stop });
    }
    return { destroy: function () { app.destroy(); } };
  }

  S.demos.register('field-app', {
    title: '현장 접수 앱',
    learn: '사진을 찍어 접수하면 사무실에 바로 올라가고, 끝나면 고객 안내까지 이어지는 모습',
    poster: poster,
    mount: mount
  });
})();
