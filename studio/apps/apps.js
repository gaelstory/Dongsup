/* 손덜 업무앱 page (PLAN-v2.md 4.4). Signature effect "종이가 앱이 되는 휴대폰": the fields of a paper form lift
   off and assemble a phone app screen by screen over blueprint outlines; the finished phone then carries the real
   demo (field-app, stock-app, approval-app) mounted into the same .dk-phone with frame:false.
   The assembled screens copy the demos' own layouts (title bar, scrolling view, fixed bottom, tab bars) and their
   sample values, so the moment the demo takes over shows no difference (field-app: prefill:true, the others: auto:false).
   The top half is pure: the three apps as data and string renderers. Node runs it (module.exports) to write the
   static no-script copy of the hero into index.html, so the markup there and here never drift.
   The bottom half runs in the browser on window.Sondeol (studio/SHELL-CONTRACT.md). */
(function () {
  'use strict';

  /* ================================================================ drawings and icons (decorative SVG) */
  // icon paths as the demos draw them (24px grid), so tab bars and buttons match at the hand-off
  var IC = {
    back: '<path d="M15 5.5 8.5 12l6.5 6.5"/>',
    plus: '<path d="M12 5.5v13M5.5 12h13"/>',
    today: '<rect x="4" y="5.5" width="16" height="14" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    form: '<rect x="4.5" y="4.5" width="15" height="15" rx="4"/><path d="M12 8.5v7M8.5 12h7"/>',
    done: '<circle cx="12" cy="12" r="8"/><path d="m8.6 12.2 2.4 2.4 4.5-4.8"/>',
    camera: '<path d="M4.5 8.5h3.2l1.5-2.5h5.6l1.5 2.5h3.2v10h-15z"/><circle cx="12" cy="13.2" r="3.1"/>',
    check: '<path d="m6.5 12.5 3.6 3.6 7.4-8.1"/>',
    send: '<path d="M5 12 19 5l-4 14-3.5-5.5z"/><path d="m11.5 13.5 3-3"/>',
    search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4.5 4.5"/>',
    code: '<path d="M4 7V5h3M17 5h3v2M20 17v2h-3M7 19H4v-2"/><path d="M7.5 8.5v7M10 8.5v7M12.5 8.5v7M15.5 8.5v7"/>',
    box: '<path d="M4 8.2 12 4l8 4.2v8L12 20.5 4 16.2z"/><path d="m4 8.2 8 4.3 8-4.3M12 12.5v8"/>',
    inbox: '<path d="M4 13.5 6.5 5.5h11l2.5 8v5H4z"/><path d="M4 13.5h4.5l1.5 2.5h4l1.5-2.5H20"/>',
    list: '<path d="M8.5 7h10M8.5 12h10M8.5 17h10"/><circle cx="5" cy="7" r=".9"/><circle cx="5" cy="12" r=".9"/><circle cx="5" cy="17" r=".9"/>',
    minus: '<path d="M6 12h12"/>',
    add: '<path d="M12 6v12M6 12h12"/>',
    down: '<path d="m7 10 5 5 5-5"/>'
  };
  function ic(name, cls) {
    return '<svg class="pg-apps-ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + IC[name] + '</svg>';
  }
  var PIC = {
    // the boiler photo field-app shows after [사진 찍기]; the paper's clipped photo is the same picture
    boiler: '<svg class="pg-apps-art" viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' +
      '<rect class="a-wall" width="160" height="120"/><rect class="a-floor" y="106" width="160" height="14"/>' +
      '<rect class="a-box" x="48" y="10" width="64" height="58" rx="6"/><rect class="a-panel" x="60" y="22" width="40" height="11" rx="2"/>' +
      '<circle class="a-knob" cx="80" cy="50" r="6"/><path class="a-pipe" d="M62 68v38M80 68v13M80 93v13M98 68v22h16"/>' +
      '<rect class="a-valve" x="73.5" y="81" width="13" height="12" rx="2"/><path class="a-handle" d="M86.5 87h10"/>' +
      '<path class="a-drop" d="M116 95c-2.6 3.6-4 6-4 7.8a4 4 0 0 0 8 0c0-1.8-1.4-4.2-4-7.8z"/><ellipse class="a-puddle" cx="117" cy="111" rx="15" ry="3"/></svg>',
    // the receipt approval-app draws (96,000원)
    receipt: '<svg class="pg-apps-rc" viewBox="0 0 120 150" aria-hidden="true" focusable="false">' +
      '<path class="r-paper" d="M10 4h100v136l-8-5-8 5-8-5-8 5-8-5-8 5-8-5-8 5-8-5-8 5-8-5-8 5z"/>' +
      '<text class="r-t" x="60" y="22" text-anchor="middle">영수증</text>' +
      '<path class="r-line" d="M22 36h76M22 52h52M22 64h40M22 76h56M22 88h34"/><path class="r-rule" d="M22 104h76"/>' +
      '<text class="r-sum" x="98" y="122" text-anchor="end">96,000</text></svg>',
    sign: '<svg class="pg-apps-sign" viewBox="0 0 120 40" aria-hidden="true" focusable="false">' +
      '<path d="M6 27c7-13 13-19 17-13s-6 17 2 13 10-17 16-11-2 13 6 9 11-9 17-7 4 7 10 5 14-4 24-6"/></svg>',
    stamp: '<svg class="pg-apps-stamp" viewBox="0 0 32 32" aria-hidden="true" focusable="false">' +
      '<circle cx="16" cy="16" r="13"/><text x="16" y="21.5" text-anchor="middle">장</text></svg>',
    tick: '<svg class="pg-apps-tick" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2.5 8.5 6.5 12.5 14 2.5"/></svg>'
  };

  /* ================================================================ paper pieces */
  function hand(text, cls) { return '<span class="pf-hand' + (cls ? ' ' + cls : '') + '">' + text + '</span>'; }
  // a field on the paper that can lift off; `wide` ones stay home on phones (the paper there is a 4-row slip)
  function src(id, cls, inner, wide) {
    return '<div class="' + cls + (wide ? ' pf-wide' : '') + '" data-src="' + id + '"><div class="pf-in">' + inner + '</div><span class="pf-hole"></span></div>';
  }
  function frow(id, label, value, wide) { return src(id, 'pf-row', '<span class="pf-label">' + label + '</span>' + value, wide); }
  function boxes(items) {
    return '<span class="pf-boxes">' + items.map(function (it) {
      return '<span class="pf-box' + (it[1] ? ' is-on' : '') + '">' + (it[1] ? PIC.tick : '') + '</span><span class="pf-boxlabel">' + it[0] + '</span>';
    }).join('') + '</span>';
  }

  /* ================================================================ phone parts (kit classes, the demos' layouts) */
  // a pushed screen's title bar: back (optional) | title | -
  function nav(title, back) {
    return '<div class="pg-apps-ui__nav"><span class="pg-apps-ui__navl">' + (back ? '<span class="pg-apps-ui__back">' + ic('back') + '<span>' + back + '</span></span>' : '') + '</span>' +
      '<span class="pg-apps-ui__ntitle">' + title + '</span><span></span></div>';
  }
  // a tab's own large title; kind: field | stock | appr (each demo pads it a little differently)
  function lhead(kind, title, sub, right) {
    return '<div class="pg-apps-ui__lhead pg-apps-ui__lhead--' + kind + '"><div class="pg-apps-ui__lhead-t"><p class="pg-apps-ui__ltitle">' + title + '</p>' +
      (sub ? '<p class="pg-apps-ui__sub">' + sub + '</p>' : '') + '</div>' + (right || '') + '</div>';
  }
  function roleSeg(lead) {
    return '<div class="pg-apps-ui__segrow"><span class="pg-apps-ui__seg"><span' + (lead ? '' : ' class="is-on"') + '>직원으로 보기</span><span' + (lead ? ' class="is-on"' : '') + '>팀장으로 보기</span></span></div>';
  }
  function field(label, control) { return '<div class="dk-field pg-apps-ui__field"><span class="dk-label">' + label + '</span>' + control + '</div>'; }
  function input(text, extra) { return '<span class="dk-input pg-apps-ui__input' + (extra ? ' ' + extra : '') + '"><span>' + text + '</span></span>'; }
  function opts(list, on, cols) {
    return '<span class="pg-apps-ui__opts pg-apps-ui__opts--' + cols + '">' + list.map(function (t, i) {
      return '<span class="pg-apps-ui__opt' + (i === on ? ' is-on' : '') + '">' + (i === on ? ic('check') : '') + '<span>' + t + '</span></span>';
    }).join('') + '</span>';
  }
  function photo(pic, state, cls) {
    return '<span class="pg-apps-ui__photo"><span class="pg-apps-ui__shot' + (cls ? ' ' + cls : '') + '">' + pic + '</span><span class="pg-apps-ui__photo-r">' +
      '<span class="pg-apps-ui__shot-t">' + state + '</span><span class="dk-btn pg-apps-ui__cam">' + ic('camera') + '<span>다시 찍기</span></span></span></span>';
  }
  function btn(text, primary, icon) {
    return '<span class="dk-btn dk-btn--block' + (primary ? ' dk-btn--primary' : '') + '">' + (icon ? ic(icon) : '') + '<span>' + text + '</span></span>';
  }
  function chip(text, tone) { return '<span class="dk-chip dk-chip--' + tone + '">' + text + '</span>'; }
  function jobRow(time, name, note, c, fresh) {
    return '<div class="dk-list__item pg-apps-ui__row' + (fresh ? ' is-fresh' : '') + '"><span class="pg-apps-ui__time">' + time + '</span>' +
      '<span class="dk-list__main"><span class="dk-list__title">' + name + '</span><span class="dk-list__sub">' + note + '</span></span>' + c + '</div>';
  }
  function itemRow(name, sub, qty, low) {
    return '<div class="dk-list__item pg-apps-ui__row"><span class="dk-list__main"><span class="dk-list__title">' + name + '</span><span class="dk-list__sub">' + sub + '</span></span>' +
      '<span class="pg-apps-ui__amt"><span class="pg-apps-ui__amt-n">' + qty + '</span>' + (low ? chip('부족', 'warn') : '') + '</span></div>';
  }
  function reqRow(who, sub, amount) {
    return '<div class="dk-list__item pg-apps-ui__row"><span class="pg-apps-ui__av">' + who.charAt(0) + '</span>' +
      '<span class="dk-list__main"><span class="dk-list__title">' + who + '</span><span class="dk-list__sub">' + sub + '</span></span>' +
      '<span class="pg-apps-ui__amt"><span class="pg-apps-ui__amt-n">' + amount + '</span></span></div>';
  }
  function steps(list, vertical) {
    return '<ol class="pg-apps-ui__steps' + (vertical ? ' pg-apps-ui__steps--v' : '') + '">' + list.map(function (s) {
      return '<li class="is-' + s[2] + '"><span class="pg-apps-ui__dot">' + (s[2] === 'done' ? PIC.tick : '') + '</span><span class="pg-apps-ui__stext"><b>' + s[0] + '</b>' + (s[1] ? '<span>' + s[1] + '</span>' : '') + '</span></li>';
    }).join('') + '</ol>';
  }

  /* ================================================================ the three apps
     part = [id, paper source or null, html, zone]; zone: top (above the view), view (a form field, 16px apart),
     row (a full-width list row), foot (the fixed bottom). Parts with a source fly in from the paper. */
  var APPS = {
    field: {
      slug: 'field-app', name: '현장 접수 앱', end: 0,
      live: { screen: 'form', auto: false, prefill: true, pause: false },   // opens filled with 조우진, ○○동 3-9, 누수, photo
      tabs: [[['today', '오늘'], ['form', '새 접수'], ['done', '완료']]],
      paper: function () {
        return '<div class="pf-sheet pf-sheet--under pf-sheet--u1">' + src('s1', 'pf-strip', hand('이도현') + hand('보일러 소음', 'pf-hand--sub')) + '</div>' +
          '<div class="pf-sheet pf-sheet--under pf-sheet--u2">' + src('s2', 'pf-strip', hand('김서윤') + hand('온수 안 나옴', 'pf-hand--sub')) + '</div>' +
          '<div class="pf-sheet pf-sheet--top">' +
          src('title', 'pf-title', '<span class="pf-name">작업 접수증</span><span class="pf-date">' + hand('11/30') + '</span>') +
          '<div class="pf-grid">' +
          frow('name', '고객명', hand('조우진')) +
          frow('addr', '주소', hand('○○동 3-9')) +
          frow('issue', '증상', hand('배관 누수')) +
          frow('photo', '사진', '<span class="pf-photo"><span class="pf-clip"></span>' + PIC.boiler + '</span>') +
          frow('state', '처리', boxes([['접수', 1], ['작업 중', 0], ['완료', 0]]), true) +
          frow('sign', '서명', PIC.sign, true) +
          '</div></div>';
      },
      screens: [
        { name: '새 접수', line: '고객, 주소, 증상, 사진을 한 화면에서 받습니다', tab: 1, parts: [
          ['head', 'title', nav('새 접수'), 'top'],
          ['name', 'name', field('고객명', input('조우진'))],
          ['addr', 'addr', field('주소', input('○○동 3-9'))],
          ['issue', 'issue', field('증상', opts(['온수 안 나옴', '소음', '누수', '정기 점검'], 2, 2))],
          ['photo', 'photo', field('사진', photo(PIC.boiler, '사진 1장'))],
          ['submit', null, btn('접수하기', true), 'foot']
        ] },
        { name: '오늘 접수 목록', line: '들어온 일을 상태와 함께 봅니다', tab: 0, parts: [
          ['head', null, lhead('field', '오늘 접수', '11월 30일, 5건', '<span class="dk-btn dk-btn--primary pg-apps-ui__new">' + ic('plus') + '<span>새 접수</span></span>'), 'top'],
          ['new', null, jobRow('15:40', '조우진', '누수', chip('접수', 'info'), true), 'row'],
          ['r2', 's2', jobRow('09:30', '김서윤', '온수 안 나옴', chip('완료', 'ok')), 'row'],
          ['r3', 's1', jobRow('11:00', '이도현', '보일러 소음', chip('작업 중', 'warn')), 'row'],
          ['r4', null, jobRow('13:30', '박지호', '배관 누수', chip('접수', 'info')), 'row']
        ] },
        { name: '작업 완료', line: '서명을 받고 고객에게 완료 안내를 보냅니다', tab: 0, parts: [
          ['head', null, nav('조우진', '오늘'), 'top'],
          ['state', 'state', steps([['접수', '15:40', 'done'], ['작업 중', '16:05', 'done'], ['완료', '방금', 'now']])],
          ['mats', null, field('쓴 자재', input('배관 테이프 2개'))],
          ['sign', 'sign', field('고객 서명', '<span class="pg-apps-ui__sign">' + PIC.sign + '</span>')],
          ['notify', null, btn('완료 알림 보내기', true), 'foot']
        ] }
      ]
    },
    stock: {
      slug: 'stock-app', name: '재고 조회 앱', end: 0,
      live: { auto: false, pause: false },
      tabs: [[['box', '재고'], ['send', '내 요청']]],
      paper: function () {
        return '<div class="pf-sheet pf-sheet--top pf-sheet--ledger">' +
          src('title', 'pf-title', '<span class="pf-name">재고 대장</span><span class="pf-date">' + hand('11월') + '</span>') +
          '<div class="pf-ledger"><div class="pf-lhead"><span>품목</span><span>수량</span></div>' +
          src('r1', 'pf-lrow', hand('PVC 파이프 25mm') + hand('240', 'pf-qty')) +
          src('r2', 'pf-lrow', hand('엘보 25mm') + hand('1,120', 'pf-qty')) +
          src('r3', 'pf-lrow', hand('실리콘(백색)') + hand('86', 'pf-qty')) +
          src('r4', 'pf-lrow', hand('보온재 2m') + '<span class="pf-qty pf-circled">' + hand('34') + '</span>') +
          src('r5', 'pf-lrow', hand('볼밸브 20A') + hand('152', 'pf-qty')) +
          '</div>' +
          src('memo', 'pf-memo', '<span class="pf-label">출고</span>' + hand('새길설비 볼밸브 20개'), true) +
          '<div class="pf-postit pf-wide">' + src('n1', 'pf-note', hand('본사 102, 2창고 50')) + src('n2', 'pf-note', hand('12/3 200개 입고')) + '</div>' +
          '</div>';
      },
      screens: [
        { name: '재고 조회', line: '품목을 찾아 수량을 바로 봅니다', tab: 0, parts: [
          ['head', 'title', lhead('stock', '재고 조회', '품목 8개, 부족 2개'), 'top'],
          ['search', null, '<div class="pg-apps-ui__searchrow"><span class="dk-input pg-apps-ui__q">' + ic('search') + '<span>품목 이름으로 찾기</span></span><span class="dk-btn dk-btn--icon pg-apps-ui__scan">' + ic('code') + '</span></div>', 'top'],
          ['r1', 'r1', itemRow('PVC 파이프 25mm', '본사 창고 180, 2창고 60', '240개'), 'row'],
          ['r2', 'r2', itemRow('엘보 25mm', '본사 창고 820, 2창고 300', '1,120개'), 'row'],
          ['r3', 'r3', itemRow('실리콘(백색)', '본사 창고 60, 2창고 26', '86개'), 'row'],
          ['r4', 'r4', itemRow('보온재 2m', '본사 창고 34, 2창고 0', '34개', true), 'row'],
          ['r5', 'r5', itemRow('볼밸브 20A', '본사 창고 102, 2창고 50', '152개'), 'row'],
          ['r6', null, itemRow('테프론 테이프', '본사 창고 300, 2창고 110', '410개'), 'row'],
          ['r7', null, itemRow('동관 15mm', '본사 창고 18, 2창고 0', '18개', true), 'row'],
          ['r8', null, itemRow('배관 클립', '본사 창고 1,500, 2창고 800', '2,300개'), 'row']
        ] },
        { name: '품목 상세', line: '창고별 수량과 입고 예정을 봅니다', tab: 0, parts: [
          ['head', null, nav('볼밸브 20A', '재고'), 'top'],
          ['wh', 'n1', '<div class="dk-panel pg-apps-ui__split"><span><span class="dk-label">본사 창고</span><b class="dk-figure">102</b></span><span><span class="dk-label">2창고</span><b class="dk-figure">50</b></span></div>'],
          ['in', 'n2', field('입고 예정', input('12월 3일, 200개'))],
          ['recent', null, '<div class="pg-apps-ui__mini"><span class="dk-label">최근 출고</span>' +
            '<span class="pg-apps-ui__line"><span>새길설비</span><span>20개</span></span><span class="pg-apps-ui__line"><span>가람상회</span><span>12개</span></span><span class="pg-apps-ui__line"><span>누리유통</span><span>30개</span></span></div>'],
          ['req', null, btn('출고 요청', true), 'foot']
        ] },
        { name: '출고 요청', line: '필요한 수량을 창고에 요청합니다', tab: 0, parts: [
          ['head', null, nav('출고 요청', '볼밸브 20A'), 'top'],
          ['qty', 'memo', field('수량', '<span class="pg-apps-ui__stepper"><span class="dk-btn dk-btn--icon">' + ic('minus') + '</span><b>20</b><span class="dk-btn dk-btn--icon">' + ic('add') + '</span></span>')],
          ['partner', null, field('거래처', '<span class="dk-input pg-apps-ui__input pg-apps-ui__select"><span>새길설비</span>' + ic('down') + '</span>')],
          ['send', null, btn('요청 보내기', true), 'foot']
        ] }
      ]
    },
    approval: {
      slug: 'approval-app', name: '결재 요청 앱', end: 2,   // its demo opens as 팀장, on 승인 대기
      live: { auto: false, pause: false },
      tabs: [[['list', '내 요청'], ['form', '새 요청']], [['inbox', '승인 대기'], ['done', '처리함']]],
      paper: function () {
        return '<div class="pf-sheet pf-sheet--top">' +
          src('title', 'pf-title', '<span class="pf-name">지출 결의서</span><span class="pf-date">' + hand('11/30') + '</span>') +
          '<div class="pf-grid">' +
          frow('kind', '종류', boxes([['자재', 1], ['출장', 0], ['식대', 0]])) +
          frow('amount', '금액', hand('96,000원')) +
          frow('reason', '사유', hand('실리콘 12개')) +
          frow('receipt', '영수증', '<span class="pf-receipt">' + PIC.receipt + '</span>') +
          src('approve', 'pf-row pf-row--sign', '<span class="pf-label">결재</span><span class="pf-approve"><span><i>담당</i>' + PIC.stamp + '</span><span><i>팀장</i></span><span><i>대표</i></span></span>', true) +
          '</div></div>';
      },
      screens: [
        { name: '새 요청', line: '종류, 금액, 사유, 영수증을 한 번에 올립니다', set: 0, tab: 1, parts: [
          ['role', null, roleSeg(false), 'top'],
          ['head', 'title', nav('새 요청'), 'top'],
          ['kind', 'kind', field('종류', opts(['자재 구입', '출장비', '식대'], 0, 3))],
          ['amount', 'amount', field('금액', '<span class="pg-apps-ui__money">' + input('96,000') + '<span>원</span></span>')],
          ['reason', 'reason', field('사유', input('실리콘 12개'))],
          ['receipt', 'receipt', field('영수증', photo(PIC.receipt, '영수증 1장', 'pg-apps-ui__shot--rc'))],
          ['submit', null, btn('결재 올리기', true), 'foot']
        ] },
        { name: '결재 진행', line: '누가 언제 승인했는지 기록으로 남습니다', set: 0, tab: 0, parts: [
          ['role', null, roleSeg(false), 'top'],
          ['head', null, nav('자재 구입', '내 요청'), 'top'],
          ['sum', null, '<div class="dk-panel pg-apps-ui__sum"><span class="dk-label">실리콘 12개</span><b class="dk-figure">96,000원</b></div>'],
          ['line', 'approve', steps([['요청함', '장태오 14:02', 'done'], ['팀장 승인', '확인 중', 'now'], ['대표 확인', '대기', 'idle']], true)]
        ] },
        { name: '승인 대기', line: '팀장은 휴대폰에서 승인하거나 반려합니다', set: 1, tab: 0, parts: [
          ['role', null, roleSeg(true), 'top'],
          ['head', null, lhead('appr', '승인 대기', '3건, 합계 294,000원'), 'top'],
          ['w1', null, reqRow('정민재', '자재 구입, 보온재 20개', '184,000원'), 'row'],
          ['w2', null, reqRow('강예은', '출장비, 수원 현장 왕복', '62,000원'), 'row'],
          ['w3', null, reqRow('조우진', '식대, 야간 작업 4명', '48,000원'), 'row']
        ] }
      ]
    }
  };
  var ORDER = ['field', 'stock', 'approval'];

  function paperHTML(id) { return '<div class="pg-apps-paper__in" data-paper="' + id + '">' + APPS[id].paper() + '</div>'; }
  function appHTML(id) {
    var a = APPS[id];
    var pages = a.screens.map(function (s, i) {
      var top = '', view = '', foot = '';
      s.parts.forEach(function (p) {
        var zone = p[3] || 'view';
        var html = '<div class="pg-apps-ui__part pg-apps-ui__part--' + zone + '" data-part="' + p[0] + '"' + (p[1] ? ' data-from="' + p[1] + '"' : '') + '>' + p[2] + '</div>';
        if (zone === 'top') top += html; else if (zone === 'foot') foot += html; else view += html;
      });
      return '<div class="pg-apps-ui__page" data-page="' + i + '">' + top + '<div class="dk-phone__view pg-apps-ui__view">' + view + '</div>' +
        (foot ? '<div class="pg-apps-ui__foot">' + foot + '</div>' : '') + '</div>';
    });
    var first = a.screens[0];
    var tabs = a.tabs.map(function (set, si) {
      return '<div class="dk-tabbar" data-set="' + si + '"' + (si === (first.set || 0) ? '' : ' hidden') + '>' + set.map(function (t, i) {
        return '<span class="dk-tabbar__item"' + (si === (first.set || 0) && i === first.tab ? ' aria-current="page"' : '') + '>' + ic(t[0]) + '<span>' + t[1] + '</span></span>';
      }).join('') + '</div>';
    }).join('');
    return '<div class="pg-apps-ui__viewport"><div class="pg-apps-ui__track">' + pages.join('') + '</div></div>' +
      '<div class="pg-apps-ui__part pg-apps-ui__tabs" data-part="tabs">' + tabs + '</div>';
  }
  function planHTML(id) {
    return APPS[id].screens.map(function (s, i) {
      return '<li class="pg-apps-plan__item' + (i === 0 ? ' is-on' : '') + '" data-plan="' + i + '"><span class="pg-apps-plan__thumb" aria-hidden="true"></span>' +
        '<span class="pg-apps-plan__text"><span class="pg-apps-plan__name">' + (i + 1) + '. ' + s.name + '</span><span class="pg-apps-plan__line">' + s.line + '</span></span></li>';
    }).join('');
  }

  var pure = { APPS: APPS, ORDER: ORDER, paperHTML: paperHTML, appHTML: appHTML, planHTML: planHTML };
  if (typeof module !== 'undefined' && module.exports) module.exports = pure;
  if (typeof window === 'undefined' || !window.Sondeol) return;

  /* ================================================================ browser */
  var S = window.Sondeol;
  var doc = document;
  var $ = S.$, $$ = S.$$;
  var SVGNS = 'http://www.w3.org/2000/svg';
  var FINE = window.matchMedia('(hover: hover) and (pointer: fine)');
  var NARROW = window.matchMedia('(max-width: 767px)');
  function gs() { return window.gsap || null; }
  function onMq(mq, fn) { if (mq.addEventListener) mq.addEventListener('change', fn); else mq.addListener(fn); }
  function svgEl(tag, attrs) {
    var n = doc.createElementNS(SVGNS, tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    return n;
  }
  function shown(el) { return !!(el && el.offsetParent !== null && el.getClientRects().length); }
  function angleScale(el, stop) {
    var rot = 0, sc = 1;
    for (var n = el; n && n !== stop.parentNode; n = n.parentElement) {
      var t = getComputedStyle(n).transform;
      if (t && t !== 'none') {
        var m = t.match(/matrix\(([^)]+)\)/);
        if (m) {
          var v = m[1].split(',').map(Number);
          rot += Math.atan2(v[1], v[0]) * 180 / Math.PI;
          sc *= Math.sqrt(v[0] * v[0] + v[1] * v[1]);
        }
      }
      if (n === stop) break;
    }
    return { rot: rot, sc: sc };
  }
  // the job the visitor submits in the hero phone travels down to the office table in S3
  var heroJob = null;

  /* ---------------------------------------------------------------- S1 hero */
  function initHero() {
    var stage = $('[data-hero]');
    if (!stage) return;
    var view = $('[data-hero-view]', stage);
    var paperBox = $('[data-hero-paper]', stage);
    var screen = $('[data-hero-screen]', stage);
    var appEl = $('[data-hero-app]', stage);
    var tilt = $('[data-hero-tilt]', stage);
    var glow = $('[data-hero-glow]', stage);
    var flyBox = $('[data-hero-fly]', stage);
    var arrows = $('[data-hero-arrows]', stage);
    var cue = $('[data-hero-cue]', stage);
    var under = $('[data-hero-under]', stage);
    var nameEl = $('[data-hero-name]', stage);
    var plan = $('[data-hero-plan]');
    var planList = plan ? $('ol', plan) : null;
    var nowEl = $('[data-hero-now]');
    var tools = $('[data-hero-tools]', stage);
    var segEl = $('.seg', tools);
    var pauseBtn = $('[data-hero-pause]', tools);
    var replayBtn = $('[data-hero-replay]', tools);
    tools.hidden = false;

    var cur = 'field';
    var gen = 0;
    var tl = null;
    var handle = null;
    var idle = null;
    var idleLaps = 0;
    var took = false;
    var started = false;
    var reduced = true;
    var tiltOn = false;
    var reasons = new Set();
    var owner = { el: stage, play: function () { go('loop'); }, pause: function () { hold('loop'); } };
    var owning = false;

    function applyPause() {
      var p = reasons.size > 0;
      if (tl) tl.paused(p);
      if (idle) idle.paused(p);
      if (handle) { if (reasons.has('user')) handle.pause(); else handle.resume(); }
    }
    function hold(r) { reasons.add(r); applyPause(); }
    function go(r) { if (reasons.delete(r)) applyPause(); }
    // the loop is held only while the assembly plays; the live demos below then get it at once
    function claim() { if (owning || !S.loop) return; owning = true; hold('loop'); S.loop.claim(owner); }
    function unclaim() { if (!owning) return; owning = false; S.loop.release(owner); go('loop'); }

    var seg = S.seg(segEl, function (value) { took = true; stopIdle(); if (value !== cur) start(value, 'quick'); });
    var pause = S.pauseButton(pauseBtn, function (p) { if (p) hold('user'); else go('user'); });
    replayBtn.addEventListener('click', function () { took = true; stopIdle(); if (pause.paused) pause.set(false); start(cur, reduced ? 'init' : 'full'); });
    // any press inside the stage means the visitor is in charge: no more automatic app changes
    ['click', 'keydown'].forEach(function (t) {
      stage.addEventListener(t, function (e) {
        if (e.target.closest('[data-hero-pause]')) return;
        if (t === 'keydown' && !/^(Enter| |ArrowLeft|ArrowRight|ArrowUp|ArrowDown)$/.test(e.key)) return;
        took = true;
        stopIdle();
      }, true);
    });
    S.inView(stage, { enter: function () { go('view'); }, leave: function () { hold('view'); } });
    doc.addEventListener('visibilitychange', function () { if (doc.hidden) hold('hidden'); else go('hidden'); });

    // phones: replay and pause sit under the phone, either side of the cue; wider: in the stage bar
    function placeControls() {
      if (NARROW.matches) { under.insertBefore(replayBtn, cue); under.appendChild(pauseBtn); }
      else { tools.appendChild(replayBtn); tools.appendChild(pauseBtn); }
    }
    placeControls();
    onMq(NARROW, placeControls);

    /* tilt: fine pointers only, after assembly */
    var G = gs();
    var rx = null, ry = null;
    if (G && G.quickTo) {
      rx = G.quickTo(tilt, 'rotationX', { duration: 0.4, ease: 'out' });
      ry = G.quickTo(tilt, 'rotationY', { duration: 0.4, ease: 'out' });
      stage.addEventListener('pointermove', function (e) {
        if (!tiltOn || !FINE.matches || reduced || e.pointerType !== 'mouse') return;
        var r = stage.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width * 2 - 1) * 5);
        rx(-((e.clientY - r.top) / r.height * 2 - 1) * 3);
      });
      stage.addEventListener('pointerleave', function () { rx(0); ry(0); });
    }
    function flat() { tiltOn = false; if (G) G.set(tilt, { rotationX: 0, rotationY: 0 }); }

    /* building one app */
    var parts = [], pages = [], track = null;
    function partsOf(i) { return $$('.pg-apps-ui__part', pages[i]); }
    function srcFor(part) { var id = part.getAttribute('data-from'); return id ? $('[data-src="' + id + '"]', paperBox) : null; }
    function wireOf(part) { return part._wire || null; }
    function viewOf(part) { return part.closest('.pg-apps-ui__view'); }
    function build(id) {
      cur = id;
      var a = APPS[id];
      paperBox.innerHTML = paperHTML(id);
      appEl.innerHTML = appHTML(id);
      appEl.setAttribute('data-app', id);
      if (planList) planList.innerHTML = planHTML(id);
      if (nameEl) nameEl.textContent = a.name;
      track = $('.pg-apps-ui__track', appEl);
      pages = $$('.pg-apps-ui__page', appEl);
      parts = $$('.pg-apps-ui__part', appEl);
      drawWires();
      thumbs();
      say('');
    }
    // blueprint outlines: a dashed rect per part, revealed through a DrawSVG mask (DrawSVG on the rect itself
    // would replace its dashes). One SVG per host: the page (title bar, bottom), the scrolling view, the tab bar.
    var wid = 0;
    function wireSVG(host, w, h, list, cls) {
      $$(':scope > .' + cls, host).forEach(function (o) { host.removeChild(o); });
      if (!list.length) return;
      var svg = svgEl('svg', { class: 'pg-apps-ui__wire ' + cls, width: w, height: h, viewBox: '0 0 ' + w + ' ' + h, 'aria-hidden': 'true', focusable: 'false' });
      var defs = svgEl('defs');
      svg.appendChild(defs);
      list.forEach(function (part) {
        var b = geo(part, host);
        var mid = 'pgw' + (++wid);
        var box = { x: b.x + 0.75, y: b.y + 0.75, width: Math.max(0, b.w - 1.5), height: Math.max(0, b.h - 1.5), rx: 8 };
        var mask = svgEl('mask', { id: mid, maskUnits: 'userSpaceOnUse', x: -4, y: -4, width: w + 8, height: h + 8 });
        var m = svgEl('rect', Object.assign({ fill: 'none', stroke: 'white', 'stroke-width': 4, class: 'pg-apps-ui__wd' }, box));
        mask.appendChild(m);
        defs.appendChild(mask);
        var r = svgEl('rect', Object.assign({ mask: 'url(#' + mid + ')', class: 'pg-apps-ui__wr' }, box));
        svg.appendChild(r);
        part._wire = r;
        part._wd = m;
      });
      host.insertBefore(svg, host.firstChild);
    }
    function drawWires() {
      pages.forEach(function (page, pi) {
        var v = $('.pg-apps-ui__view', page);
        var list = partsOf(pi);
        wireSVG(page, page.offsetWidth, page.offsetHeight, list.filter(function (p) { return !viewOf(p); }), 'pg-apps-ui__wire--page');
        if (v) wireSVG(v, v.clientWidth, Math.max(v.scrollHeight, v.clientHeight), list.filter(function (p) { return viewOf(p) === v; }), 'pg-apps-ui__wire--view');
      });
      var tabs = $('[data-part="tabs"]', appEl);
      if (tabs) wireSVG(appEl, appEl.offsetWidth, appEl.offsetHeight, [tabs], 'pg-apps-ui__wire--app');
    }
    // a part's box inside a host (layout coordinates: transforms on the phone do not matter)
    function geo(part, host) {
      var x = 0, y = 0, n = part;
      while (n && n !== host) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
      return { x: x, y: y, w: part.offsetWidth, h: part.offsetHeight };
    }
    function pageBox(part, page) {
      var b = geo(part, page);
      var v = viewOf(part);
      if (v) { var vb = geo(v, page); b = geo(part, v); b.x += vb.x; b.y += vb.y; }
      return b;
    }
    // the plan list's thumbnails: the same boxes, small
    function thumbs() {
      if (!planList) return;
      $$('.pg-apps-plan__item', planList).forEach(function (li, i) {
        var page = pages[i];
        var t = $('.pg-apps-plan__thumb', li);
        if (!page || !t) return;
        var w = page.offsetWidth || 1, h = (appEl.offsetHeight || 1);
        var svg = svgEl('svg', { viewBox: '0 0 ' + w + ' ' + h, preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false' });
        svg.appendChild(svgEl('rect', { x: 2, y: 2, width: w - 4, height: h - 4, rx: 18, class: 'pg-apps-plan__frame' }));
        partsOf(i).forEach(function (part) {
          var b = pageBox(part, page);
          if (b.y > h) return;
          svg.appendChild(svgEl('rect', { x: b.x + 10, y: b.y + 8, width: Math.max(8, b.w - 20), height: Math.max(6, Math.min(b.h, h - b.y) - 16), rx: 6 }));
        });
        t.innerHTML = '';
        t.appendChild(svg);
      });
    }
    function setPlan(i) {
      if (!planList) return;
      $$('.pg-apps-plan__item', planList).forEach(function (li, k) { li.classList.toggle('is-on', k === i); li.classList.toggle('is-done', k < i); });
    }
    function setTab(i) {
      var s = APPS[cur].screens[i];
      $$('.dk-tabbar', appEl).forEach(function (bar, si) {
        bar.hidden = si !== (s.set || 0);
        $$('.dk-tabbar__item', bar).forEach(function (el, k) { if (!bar.hidden && k === s.tab) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current'); });
      });
    }
    // the line under the screen list: which paper field is becoming which part
    function say(text) { if (nowEl) nowEl.textContent = text; }
    function nameOf(n, sel) { var e = n && n.querySelector(sel); return e ? e.textContent.trim() : ''; }
    function caption(src, part) {
      var a = nameOf(src, '.pf-label, .pf-name') || nameOf(src, '.pf-hand');
      var b = nameOf(part, '.dk-label, .pg-apps-ui__ntitle, .pg-apps-ui__ltitle');
      return '종이의 ‘' + a + '’ 칸이 ' + (b ? '앱의 ‘' + b + '’' : '앱 목록의 한 줄') + '이 됩니다';
    }

    /* the demo inside the finished phone */
    function unmount() {
      if (handle) { try { handle.destroy(); } catch (e) { /* gone */ } handle = null; }
      $$('.demo-root', screen).forEach(function (n) { n.parentNode.removeChild(n); });
      appEl.style.visibility = '';
      appEl.style.opacity = '';
      cue.hidden = true;
    }
    function mountDemo(fade, delay) {
      var a = APPS[cur];
      if (!S.demos.get(a.slug)) return false;
      var o = { mode: 'mini', frame: false, onEvent: function (e) {
        if (e && e.type === 'submit' && e.detail) { heroJob = { name: e.detail.name, sym: e.detail.sym }; doc.dispatchEvent(new CustomEvent('pgapps:job')); }
      } };
      Object.keys(a.live || {}).forEach(function (k) { o[k] = a.live[k]; });
      handle = S.demos.mount(a.slug, screen, o);
      if (!handle) return false;
      // the live screen scrolls where the assembled one does, so nothing moves at the swap
      var mine = $('.pg-apps-ui__page[data-page="' + (a.end || 0) + '"] .pg-apps-ui__view', appEl);
      var theirs = $$('.dk-phone__view', handle.root).filter(shown)[0];
      if (mine && theirs) mine.scrollTop = theirs.scrollTop;
      var Gx = gs();
      if (fade && Gx && !reduced) {
        Gx.fromTo(handle.root, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, delay: delay || 0, ease: 'out' });
        Gx.to(appEl, { autoAlpha: 0, duration: 0.25, delay: delay || 0, ease: 'out' });
      } else {
        appEl.style.visibility = 'hidden';
      }
      if (reasons.has('user')) handle.pause();
      cue.hidden = false;
      return true;
    }

    /* idle: after 20s without a press, show the next app (one round, then stop) */
    function stopIdle() { if (idle) { idle.kill(); idle = null; } }
    function armIdle() {
      stopIdle();
      var Gx = gs();
      if (took || reduced || !Gx || idleLaps >= ORDER.length) return;
      idle = Gx.delayedCall(20, function () {
        idle = null;
        if (took) return;
        idleLaps++;
        var next = ORDER[(ORDER.indexOf(cur) + 1) % ORDER.length];
        seg.set(next, true);
        start(next, 'quick');
      });
      idle.paused(reasons.size > 0);
    }

    /* the assembly timeline */
    function clearFly() { flyBox.innerHTML = ''; }
    function clone(src) {
      var w = src.offsetWidth, h = src.offsetHeight;
      var inner = src.querySelector('.pf-in').cloneNode(true);
      var piece = doc.createElement('div');
      piece.className = 'pg-apps-fly__piece pg-apps-fly__piece--' + src.className.split(' ')[0].replace('pf-', '');
      piece.style.visibility = 'hidden';
      piece.style.width = w + 'px';
      piece.style.height = h + 'px';
      var wrap = doc.createElement('div');
      wrap.className = 'pg-apps-fly__in';
      var shade = doc.createElement('span');
      shade.className = 'pg-apps-fly__shade';
      wrap.appendChild(shade);
      wrap.appendChild(inner);
      piece.appendChild(wrap);
      flyBox.appendChild(piece);
      return { el: piece, inner: wrap, shade: shade, w: w, h: h };
    }
    function pageIndex(part) { var p = part.closest('.pg-apps-ui__page'); return p ? +p.getAttribute('data-page') : 0; }
    // a part below the visible part of its scrolling view: scroll it into view just before it lands
    // how far a scrolling view must scroll for a part to be fully on screen (the demos' form views scroll too)
    function needScroll(part) {
      var v = viewOf(part);
      return v ? Math.max(0, Math.min(v.scrollHeight - v.clientHeight, part.offsetTop + part.offsetHeight + 16 - v.clientHeight)) : 0;
    }
    function flight(T, part, at) {
      var Gx = gs();
      var src = srcFor(part);
      if (!src || !shown(src)) { pop(T, part, at); return at; }
      var c = clone(src);
      var g = null;
      var M = function () {
        if (g) return g;
        var L = flyBox.getBoundingClientRect();
        var r = src.getBoundingClientRect();
        var as = angleScale(src, paperBox);
        var pr = part.getBoundingClientRect();
        var shift = 0;
        if (track && part.closest('.pg-apps-ui__track')) {
          var now = Number(Gx.getProperty(track, 'xPercent')) || 0;
          shift = (-100 * pageIndex(part) - now) / 100 * track.offsetWidth;
        }
        var cx = r.left + r.width / 2 - L.left, cy = r.top + r.height / 2 - L.top;
        var tx = pr.left + pr.width / 2 + shift - L.left, ty = pr.top + pr.height / 2 - L.top;
        g = { sx: cx - c.w / 2, sy: cy - c.h / 2, rot: as.rot, sc: as.sc, tx: tx - c.w / 2, ty: ty - c.h / 2, tsc: Math.max(0.55, Math.min(1.7, pr.width / c.w)) };
        return g;
      };
      var hole = $('.pf-hole', src), content = $('.pf-in', src);
      tl.call(function () { say(caption(src, part)); }, null, at);
      tl.set(c.el, { immediateRender: false, autoAlpha: 1, x: function () { return M().sx; }, y: function () { return M().sy; }, rotation: function () { return M().rot; }, scale: function () { return M().sc; } }, at);
      tl.to(content, { autoAlpha: 0, duration: 0.1 }, at);
      tl.to(hole, { autoAlpha: 1, duration: 0.2 }, at);
      tl.to(c.inner, { scale: 1.05, duration: T.lift, ease: 'out' }, at);
      tl.to(c.shade, { autoAlpha: 1, duration: T.lift, ease: 'out' }, at);
      var f = at + T.lift;
      tl.to(c.el, { x: function () { return M().tx; }, y: function () { return M().ty; }, rotation: 0, scale: function () { return M().tsc; }, duration: T.fly, ease: 'inOut' }, f);
      tl.to(c.inner, { y: -T.arc, duration: T.fly * 0.5, ease: 'sine.out' }, f);
      tl.to(c.inner, { y: 0, scale: 1, duration: T.fly * 0.5, ease: 'sine.inOut' }, f + T.fly * 0.5);
      var land = f + T.fly;
      tl.to(c.el, { autoAlpha: 0, duration: T.land, ease: 'out' }, land);
      pop(T, part, land);
      return land;
    }
    function pop(T, part, at) {
      tl.fromTo(part, { autoAlpha: 0, scale: 0.96 }, { autoAlpha: 1, scale: 1, duration: T.land, ease: 'out', immediateRender: false }, at);
      if (part._wire) tl.to(part._wire, { autoAlpha: 0, duration: T.land, ease: 'out' }, at);
    }
    function assemblePage(T, i, at, stagger) {
      var list = partsOf(i);
      var foot = list.filter(function (p) { return p.classList.contains('pg-apps-ui__part--foot'); });
      var rest = list.filter(function (p) { return foot.indexOf(p) < 0; });
      var end = at, k = 0, scrolled = 0;
      rest.forEach(function (p) {
        if (p.getAttribute('data-from')) {
          var t = at + k * stagger;
          var need = T.reveal ? needScroll(p) : 0;
          if (need > scrolled + 1 && shown(srcFor(p))) {
            // below the fold of the form: let the pieces before it land, scroll the form, then fly
            var ready = (k ? end + T.land : t) + 0.24;
            if (t < ready) { at += ready - t; t = ready; }
            tl.to(viewOf(p), { scrollTop: need, duration: 0.24, ease: 'inOut' }, t - 0.24);
            scrolled = need;
          }
          end = Math.max(end, flight(T, p, t));
          k++;
        } else { pop(T, p, at + k * stagger * 0.5); end = Math.max(end, at + k * stagger * 0.5); }
      });
      foot.forEach(function (p, n) { pop(T, p, end - 0.06 + n * 0.08); end += 0.08; });
      return end + T.land;
    }
    function wires(i) { return partsOf(i).map(function (p) { return p._wd; }).filter(Boolean); }
    function setHidden(Gx, drawn) {
      Gx.set(parts, { autoAlpha: 0 });
      Gx.set($$('.pg-apps-ui__wr', appEl), { autoAlpha: 1 });
      Gx.set($$('.pg-apps-ui__wd', appEl), { drawSVG: '0%' });
      if (drawn) Gx.set(wires(0).concat($('[data-part="tabs"]', appEl)._wd), { drawSVG: '100%' });
      Gx.set(track, { xPercent: 0 });
      $$('.pg-apps-ui__view', appEl).forEach(function (v) { v.scrollTop = 0; });
      Gx.set($$('.pf-hole', paperBox), { autoAlpha: 0 });
      setPlan(0);
      setTab(0);
    }

    // mode: first (load, draws the blueprint), armed (blueprint already drawn), full (replay), quick (segment / idle)
    function run(mode, my) {
      var Gx = gs();
      var quick = mode === 'quick';
      // page 0 is the slow, readable part (plan: 0.5s flights, 0.32s apart); pages 1 and 2 fill fast
      var T = quick
        ? { lift: 0.08, fly: 0.36, land: 0.2, arc: 14, stg: 0.16, slide: 0.34, reveal: true }
        : { lift: 0.12, fly: 0.5, land: 0.25, arc: 20, stg: cur === 'stock' ? 0.26 : 0.32, slide: 0.45, reveal: true };
      var T2 = quick
        ? { lift: 0.05, fly: 0.3, land: 0.18, arc: 10, stg: 0.06, slide: 0.34 }
        : { lift: 0.06, fly: 0.36, land: 0.2, arc: 12, stg: 0.08, slide: 0.45 };
      tl = Gx.timeline({ paused: true });
      var tabs = $('[data-part="tabs"]', appEl);
      setHidden(Gx, mode === 'armed' || quick);
      var t = mode === 'first' ? 0.6 : mode === 'armed' ? 0.3 : 0;
      if (quick) {
        tl.fromTo(paperBox.firstElementChild, { autoAlpha: 0, x: -12 }, { autoAlpha: 1, x: 0, duration: 0.25, ease: 'out', immediateRender: true }, 0);
        tl.fromTo(appEl, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, ease: 'out', immediateRender: true }, 0);
        t = 0.22;
      } else if (mode !== 'armed') {
        // 1. the blueprint: dashed outlines of the parts
        tl.to(wires(0).concat(tabs._wd), { drawSVG: '100%', duration: 0.45, stagger: 0.06, ease: 'out' }, t);
        t += 0.6;
      }
      // 2. the paper's fields fly into the first screen
      t = assemblePage(T, 0, t, T.stg);
      pop(T, tabs, t - T.land - 0.05);
      t -= 0.1;
      // 3, 4. the second and third screens slide in and fill quickly (the first one's view goes back to the top)
      [1, 2].forEach(function (i) {
        tl.call(function () { setPlan(i); setTab(i); }, null, t);
        tl.to(track, { xPercent: -100 * i, duration: T2.slide, ease: 'drawer' }, t);
        if (i === 1) tl.to($('.pg-apps-ui__view', pages[0]), { scrollTop: 0, duration: T2.slide, ease: 'inOut' }, t);
        tl.to(wires(i), { drawSVG: '100%', duration: 0.25, stagger: 0.04, ease: 'out' }, t);
        t = assemblePage(T2, i, t + 0.05, T2.stg);
      });
      // 5. to the screen the live demo opens on; from here the phone is the real demo
      var endOn = APPS[cur].end || 0;
      if (endOn !== 2) {
        tl.call(function () { setPlan(endOn); setTab(endOn); }, null, t);
        tl.to(track, { xPercent: -100 * endOn, duration: T.slide, ease: 'drawer' }, t);
        t += T.slide;
      }
      tl.call(function () { finish(my, true); }, null, t);
      // paused by the visitor: no playback, straight to the finished phone (its demo mounts paused)
      if (reasons.has('user')) tl.progress(1);
      else tl.paused(reasons.size > 0);
    }
    // the moment it becomes real: a line of light runs round the bezel and the main button is pressed once
    function click(Gx) {
      if (!Gx || reduced || reasons.has('user')) return 0;
      var endPage = pages[APPS[cur].end || 0];
      var b = endPage && $('.pg-apps-ui__foot .dk-btn--primary', endPage);
      if (glow) {
        var r = $('rect', glow);
        var w = tilt.offsetWidth + 6, h = tilt.offsetHeight + 6;
        glow.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
        ['x', 'y'].forEach(function (k) { r.setAttribute(k, 1.5); });
        r.setAttribute('width', w - 3);
        r.setAttribute('height', h - 3);
        r.setAttribute('rx', parseFloat(getComputedStyle(tilt.firstElementChild).borderTopLeftRadius) + 1.5 || 41.5);
        Gx.killTweensOf(r);
        Gx.fromTo(r, { drawSVG: '0% 0%', autoAlpha: 1 }, { drawSVG: '0% 100%', duration: 0.55, ease: 'inOut' });
        Gx.to(r, { autoAlpha: 0, duration: 0.3, delay: 0.6, ease: 'out' });
      }
      if (b) Gx.fromTo(b, { scale: 1 }, { scale: 0.97, duration: 0.12, ease: 'out', yoyo: true, repeat: 1, delay: 0.2 });
      return 0.5;
    }
    function finish(my, fade) {
      if (my !== gen) return;
      tl = null;
      clearFly();
      say('');
      var Gx = gs();
      mountDemo(fade, click(Gx));
      unclaim();
      tiltOn = true;
      armIdle();
    }

    // still frame (reduced motion, or no GSAP): the finished screen, the untouched paper, three dashed arrows
    function still(my) {
      var Gx = gs();
      if (Gx) { Gx.set([appEl, paperBox.firstElementChild], { clearProps: 'all' }); }
      parts.forEach(function (p) { p.style.opacity = ''; p.style.visibility = ''; });
      $$('.pg-apps-ui__wire', appEl).forEach(function (w) { w.style.display = 'none'; });
      var endOn = S.demos.get(APPS[cur].slug) ? APPS[cur].end || 0 : 0;   // the live demo opens on this screen
      if (track) track.style.transform = 'translateX(' + (-100 * endOn) + '%)';
      setPlan(endOn);
      setTab(endOn);
      mountDemo(false);
      drawArrows(endOn);
      if (my === gen) unclaim();
    }
    function drawArrows(endOn) {
      arrows.innerHTML = '';
      if (!reduced || NARROW.matches) return;
      var L = view.getBoundingClientRect();
      var phone = $('.dk-phone', stage).getBoundingClientRect();
      arrows.setAttribute('viewBox', '0 0 ' + L.width + ' ' + L.height);
      var defs = svgEl('defs');
      var mk = svgEl('marker', { id: 'pga-head', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' });
      mk.appendChild(svgEl('path', { d: 'M1 1 9 5 1 9', class: 'pg-apps-hero__arrowhead' }));
      defs.appendChild(mk);
      arrows.appendChild(defs);
      var froms = partsOf(0).filter(function (p) { var s = srcFor(p); return s && shown(s) && !p.classList.contains('pg-apps-ui__part--top'); }).slice(0, 3);
      var tos = endOn ? partsOf(endOn).filter(function (p) { return p.classList.contains('pg-apps-ui__part--row'); }).slice(0, 3) : froms;
      froms.forEach(function (p, i) {
        var s = srcFor(p).getBoundingClientRect();
        var t = (tos[i] || p).getBoundingClientRect();
        var x1 = s.right - L.left + 6, y1 = s.top + s.height / 2 - L.top;
        var x2 = phone.left - L.left - 10, y2 = Math.min(phone.bottom - 40, t.top + t.height / 2) - L.top;
        var mx = (x1 + x2) / 2;
        arrows.appendChild(svgEl('path', { d: 'M' + x1 + ' ' + y1 + ' C' + mx + ' ' + y1 + ' ' + mx + ' ' + y2 + ' ' + x2 + ' ' + y2, class: 'pg-apps-hero__arrow', 'marker-end': 'url(#pga-head)' }));
      });
    }

    function start(id, mode) {
      var my = ++gen;
      var Gx = gs();
      started = true;
      if (tl) { tl.kill(); tl = null; }
      stopIdle();
      flat();
      if (reduced || !Gx) {
        // a 150ms cross-fade only
        if (mode !== 'init') view.style.opacity = '0';
        pauseBtn.hidden = replayBtn.hidden = true;
        setTimeout(function () {
          if (my !== gen) return;
          clearFly();
          unmount();
          build(id);
          still(my);
          view.style.opacity = '';
        }, mode === 'init' ? 0 : 150);
        return;
      }
      pauseBtn.hidden = replayBtn.hidden = false;
      claim();
      var hadDemo = !!handle;
      if (mode === 'quick' && hadDemo) {
        // the live demo steps back to the assembled screen, then its parts return to dashed outlines
        Gx.set(appEl, { autoAlpha: 1 });
        unmount();
      }
      if (mode !== 'quick' || reasons.has('user')) {
        clearFly();
        unmount();
        build(id);
        run(mode, my);
        return;
      }
      var out = Gx.timeline();
      var vis = partsOf(APPS[cur].end || 0).concat(partsOf(0));
      out.to($$('.pg-apps-fly__piece', flyBox), { autoAlpha: 0, duration: 0.15, ease: 'out' }, 0);
      out.to(parts, { autoAlpha: 0, duration: 0.15, ease: 'out' }, 0);
      out.set(vis.map(wireOf).filter(Boolean), { autoAlpha: 1 }, 0);
      out.to(vis.map(function (p) { return p._wd; }).filter(Boolean), { drawSVG: '100%', duration: 0.15, ease: 'out' }, 0);
      out.to(paperBox.firstElementChild, { autoAlpha: 0, x: -12, duration: 0.15, ease: 'out' }, 0);
      out.call(function () {
        if (my !== gen) return;
        clearFly();
        unmount();
        build(id);
        run(mode, my);
      });
    }

    // resizing mid-assembly: jump to the end (positions were measured for the old size)
    var lastW = stage.offsetWidth;
    if ('ResizeObserver' in window) {
      new ResizeObserver(function () {
        var w = stage.offsetWidth;
        if (Math.abs(w - lastW) < 2) return;
        lastW = w;
        if (tl) tl.progress(1);
        drawWires();
        thumbs();
        $$('.pg-apps-ui__wr', appEl).forEach(function (r) { r.style.visibility = 'hidden'; });
        if (reduced) drawArrows(S.demos.get(APPS[cur].slug) ? APPS[cur].end || 0 : 0);
      }).observe(stage);
    }

    // the first assembly waits until half the phone screen is on screen; until then the phone shows the blueprint
    var armIO = null;
    function visibleShare() {
      var r = screen.getBoundingClientRect(), vh = window.innerHeight || doc.documentElement.clientHeight;
      return r.height ? Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0)) / r.height : 0;
    }
    function boot(isReduced) {
      reduced = isReduced;
      if (armIO) { armIO.disconnect(); armIO = null; }
      var Gx = gs();
      if (reduced || !Gx) { start(cur, 'init'); return; }
      if (visibleShare() >= 0.5) { start(cur, 'first'); return; }
      gen++;
      clearFly();
      unmount();
      build(cur);
      setHidden(Gx, true);
      pauseBtn.hidden = replayBtn.hidden = false;
      started = false;
      if (!('IntersectionObserver' in window)) { start(cur, 'armed'); return; }
      armIO = new IntersectionObserver(function (en) {
        if (started || !en[0] || en[0].intersectionRatio < 0.5) return;
        armIO.disconnect();
        armIO = null;
        start(cur, 'armed');
      }, { threshold: [0, 0.5] });
      armIO.observe(screen);
    }
    if (gs() && S.mm && S.mm.add) {
      // both conditions are listed, so one of them always matches and the handler always runs
      S.mm.add({ reduce: '(prefers-reduced-motion: reduce)', motion: '(prefers-reduced-motion: no-preference)' }, function (ctx) {
        boot(!!ctx.conditions.reduce);
        return function () { gen++; if (tl) { tl.kill(); tl = null; } stopIdle(); clearFly(); if (armIO) { armIO.disconnect(); armIO = null; } };
      });
    } else {
      boot(true);
    }
  }

  /* ---------------------------------------------------------------- S2 three apps side by side */
  // Only the centre phone runs its first lap (and so holds the page's one loop); the side phones are mounted
  // with auto:false and claim nothing, so the centre demo always gets the loop when it is on screen.
  function initTry() {
    var box = $('[data-try]');
    if (!box) return;
    var items = $$('[data-try-item]', box);
    var segEl = $('[data-try-seg]');
    var segBox = $('[data-try-segbox]');
    var handles = {};
    var center = 'field';
    var mounted = false;
    var dead = false;
    var wide = window.matchMedia('(min-width: 960px)');

    function itemOf(id) { return items.filter(function (it) { return it.getAttribute('data-try-item') === id; })[0]; }
    function mountOne(id, lap) {
      var slot = $('.demo-slot', itemOf(id));
      var h = S.demos.mount(slot.getAttribute('data-demo'), slot, lap ? { mode: 'mini' } : { mode: 'mini', auto: false });
      if (h) handles[id] = h; else delete handles[id];
      return h;
    }
    function apply() {
      if (dead) return;
      items.forEach(function (it) {
        var id = it.getAttribute('data-try-item');
        var on = id === center;
        var phone = $('.pg-apps-try__phone', it);
        var veil = $('.pg-apps-try__veil', it);
        it.classList.toggle('is-center', on);
        if (wide.matches && !on) phone.setAttribute('inert', ''); else phone.removeAttribute('inert');
        if (veil) veil.hidden = on || !handles[id];
        var h = handles[id];
        if (h) { if (on) h.resume(); else h.pause(); }
      });
    }
    function setCenter(id, animate) {
      if (id === center) return;
      var a = itemOf(center), b = itemOf(id);
      var G = gs();
      var state = animate && G && window.Flip && !S.reduced && wide.matches ? window.Flip.getState(items) : null;
      var pa = a.getAttribute('data-pos'), pb = b.getAttribute('data-pos');
      a.setAttribute('data-pos', pb);
      b.setAttribute('data-pos', pa);
      var old = center;
      center = id;
      if (mounted) { mountOne(id, true); mountOne(old, false); }
      apply();
      if (state) window.Flip.from(state, { duration: 0.45, ease: 'inOut', simple: true });
      if (seg) seg.set(id, true);
    }
    items.forEach(function (it) {
      var veil = $('.pg-apps-try__veil', it);
      if (veil) veil.addEventListener('click', function () {
        setCenter(it.getAttribute('data-try-item'), true);
        var phone = $('.pg-apps-try__phone', it);
        if (phone) phone.focus({ preventScroll: true });
      });
    });
    if (segBox) segBox.hidden = false;
    var seg = segEl ? S.seg(segEl, function (v) { setCenter(v, false); }) : null;
    box.classList.add('is-live');
    apply();
    onMq(wide, apply);

    S.inView(box, { margin: '300px 0px', once: true, enter: function () {
      if (mounted) return;
      mounted = true;
      items.forEach(function (it) { var id = it.getAttribute('data-try-item'); mountOne(id, id === center); });
      if (!Object.keys(handles).length) {
        // no demo scripts: three plain cards side by side, nothing to bring to the centre
        dead = true;
        box.classList.remove('is-live');
        if (segBox) segBox.hidden = true;
        items.forEach(function (it) { $('.pg-apps-try__phone', it).removeAttribute('inert'); $('.pg-apps-try__veil', it).hidden = true; });
        return;
      }
      apply();
    } });
  }

  /* ---------------------------------------------------------------- S3 phone and office, one pair */
  // field-app's pair mode draws the line and the dot. The page adds two things: the job submitted in the hero phone
  // shows up at the top of the office table, and on phones the table is brought into view after [접수하기].
  function initPair() {
    var stage = $('[data-pair]');
    if (!stage) return;
    var slot = $('.demo-slot', stage);
    var h = null;
    function tbody() { return h && h.root ? h.root.querySelector('.dk-table tbody') : null; }
    function carry() {
      var tb = tbody();
      if (!tb || !heroJob || !tb.rows.length) return;
      var old = tb.querySelector('tr[data-pg-job]');
      if (old) tb.removeChild(old);
      // a copy of the table's own first row keeps its column classes; only the words change
      var tr = tb.rows[0].cloneNode(true);
      tr.setAttribute('data-pg-job', '');
      var vals = ['방금', heroJob.name, heroJob.sym, '배정 전', null, '있음'];
      Array.prototype.forEach.call(tr.cells, function (td, i) {
        var c = td.querySelector('.dk-chip');
        if (c) { c.className = 'dk-chip dk-chip--info'; c.textContent = '위에서 접수'; return; }
        if (vals[i] != null) td.textContent = vals[i];
      });
      tr.setAttribute('aria-label', '방금 위에서 접수하신 건: ' + heroJob.name + ', ' + heroJob.sym);
      tb.insertBefore(tr, tb.firstChild);
      if (!S.reduced) { tr.classList.add('dk-row--new'); setTimeout(function () { tr.classList.remove('dk-row--new'); }, 1300); }
    }
    // only after the visitor's own press: the demo's first lap submits a job too, and must not move the page
    var pressed = false;
    ['pointerdown', 'keydown'].forEach(function (t) { stage.addEventListener(t, function () { pressed = true; }, true); });
    function showRow() {
      var tb = tbody();
      if (!pressed || !tb || !tb.rows[0] || window.innerWidth >= 768) return;
      var r = tb.rows[0].getBoundingClientRect();
      var dock = parseFloat(getComputedStyle(doc.documentElement).getPropertyValue('--dock-offset')) || 0;
      if (r.bottom > window.innerHeight - dock - 8 || r.top < 110) tb.rows[0].scrollIntoView({ block: 'center', behavior: S.reduced ? 'auto' : 'smooth' });
    }
    doc.addEventListener('pgapps:job', carry);
    S.inView(stage, { margin: '300px 0px', once: true, enter: function () {
      h = S.demos.mount('field-app', slot, { mode: 'pair', onEvent: function (e) {
        if (e && e.type === 'submit') setTimeout(showRow, 900);
      } });
      carry();
    } });
  }

  /* ---------------------------------------------------------------- S5 scenario: day-compare, its handle follows the scroll */
  function initScenario() {
    var slot = $('[data-scenario-slot]');
    if (!slot) return;
    var st = null;
    function drop() { if (st) { if (st.scrollTrigger) st.scrollTrigger.kill(); st.kill(); st = null; } }
    S.inView(slot, { margin: '300px 0px', once: true, enter: function () {
      var h = S.demos.mount('day-compare', slot, { mode: 'mini', scenario: 'field', onEvent: function (e) { if (e && e.type === 'grab') drop(); } });
      var G = gs();
      if (!h || !h.api || typeof h.api.setSplit !== 'function' || !G || !window.ScrollTrigger || S.reduced) return;
      var p = { v: 0 };
      // all of "다시 짜면" while the whole card is still on screen (phones: just under the header)
      st = G.to(p, {
        v: 1, ease: 'none',
        onUpdate: function () { try { h.api.setSplit(p.v); } catch (err) { drop(); } },
        scrollTrigger: { trigger: slot, start: 'top 78%', end: function () { return NARROW.matches ? 'top 15%' : 'top 22%'; }, scrub: 0.6, invalidateOnRefresh: true }
      });
    } });
  }

  S.ready(function () {
    initHero();
    initTry();
    initPair();
    initScenario();
  });
})();
