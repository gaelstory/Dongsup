/* 손덜 업무앱 page (PLAN-v2.md 4.4). Signature effect "종이가 앱이 되는 휴대폰": the fields of a paper form lift
   off and assemble a phone app screen by screen over blueprint outlines; the finished phone then carries the real
   demo (field-app, stock-app, approval-app) mounted into the same .dk-phone with frame:false.
   The top half is pure: the three apps as data and string renderers. Node runs it (module.exports) to write the
   static no-script copy of the hero into index.html, so the markup there and here never drift.
   The bottom half runs in the browser on window.Sondeol (studio/SHELL-CONTRACT.md). */
(function () {
  'use strict';

  /* ================================================================ drawings and icons (decorative SVG) */
  var IC = {
    list: '<path d="M8 6h10M8 11h10M8 16h10"/><path d="M4 6h.01M4 11h.01M4 16h.01" stroke-width="2.6"/>',
    plus: '<rect x="3.5" y="3.5" width="15" height="15" rx="4"/><path d="M11 7.5v7M7.5 11h7"/>',
    user: '<circle cx="11" cy="8" r="3.5"/><path d="M4.5 18.5c1.2-3 3.7-4.5 6.5-4.5s5.3 1.5 6.5 4.5"/>',
    box: '<path d="M3.5 7 11 3.5 18.5 7v8L11 18.5 3.5 15z"/><path d="M3.5 7 11 10.5 18.5 7M11 10.5v8"/>',
    scan: '<path d="M4 7V5a1 1 0 0 1 1-1h2M15 4h2a1 1 0 0 1 1 1v2M18 15v2a1 1 0 0 1-1 1h-2M7 18H5a1 1 0 0 1-1-1v-2"/><path d="M8 8v6M11 8v6M14 8v6"/>',
    clock: '<circle cx="11" cy="11" r="7.5"/><path d="M11 7v4.5l3 2"/>',
    doc: '<path d="M6 3.5h7l3.5 3.5v11.5h-10.5z"/><path d="M8.5 11h5M8.5 14h5"/>',
    check: '<path d="M5 11.5 9 15.5 17 6.5"/>',
    cal: '<rect x="3.5" y="5" width="15" height="13.5" rx="3"/><path d="M3.5 9.5h15M7.5 3v4M14.5 3v4"/>',
    checkc: '<circle cx="11" cy="11" r="7.5"/><path d="m7.5 11.2 2.4 2.4 4.6-4.8"/>',
    send: '<path d="M4 10.5 18 4l-5 14-2.6-5.8z"/><path d="m10.4 12.2 3.4-3.4"/>',
    search: '<circle cx="9.5" cy="9.5" r="5.5"/><path d="m14 14 4 4"/>',
    back: '<path d="M13 5 7 11l6 6"/>',
    down: '<path d="m6 9 5 5 5-5"/>',
    minus: '<path d="M6 11h10"/>',
    add: '<path d="M11 6v10M6 11h10"/>'
  };
  function ic(name, cls) {
    return '<svg class="pg-apps-ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 22 22" aria-hidden="true" focusable="false">' + IC[name] + '</svg>';
  }
  var PIC = {
    // a photo of a boiler and its pipes (paper clip photo and the phone's photo tile show the same picture)
    boiler: '<svg class="pg-apps-pic" viewBox="0 0 96 64" aria-hidden="true" focusable="false">' +
      '<rect class="pic-bg" width="96" height="64"/><rect class="pic-wall" y="44" width="96" height="20"/>' +
      '<rect class="pic-box" x="30" y="7" width="36" height="38" rx="3"/><rect class="pic-dim" x="36" y="13" width="24" height="7" rx="1"/>' +
      '<circle class="pic-dial" cx="48" cy="31" r="5"/><path class="pic-pipe" d="M38 45v19M48 45v19M58 45v8h38"/></svg>',
    receipt: '<svg class="pg-apps-pic pg-apps-pic--receipt" viewBox="0 0 64 80" aria-hidden="true" focusable="false">' +
      '<path class="pic-slip" d="M6 2h52v70l-6.5-4-6.5 4-6.5-4-6.5 4-6.5-4-6.5 4-6.5-4L6 72z"/>' +
      '<path class="pic-text" d="M14 12h36M14 22h24M14 30h30M14 38h20"/><path class="pic-total" d="M14 52h36"/>' +
      '<path class="pic-staple" d="M24 2v-0M18 0h28"/></svg>',
    sign: '<svg class="pg-apps-sign" viewBox="0 0 120 40" aria-hidden="true" focusable="false">' +
      '<path d="M6 27c7-13 13-19 17-13s-6 17 2 13 10-17 16-11-2 13 6 9 11-9 17-7 4 7 10 5 14-4 24-6"/></svg>',
    stamp: '<svg class="pg-apps-stamp" viewBox="0 0 32 32" aria-hidden="true" focusable="false">' +
      '<circle cx="16" cy="16" r="13"/><text x="16" y="21.5" text-anchor="middle">장</text></svg>',
    tick: '<svg class="pg-apps-tick" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2.5 8.5 6.5 12.5 14 2.5"/></svg>'
  };

  /* ================================================================ the three apps */
  function hand(text, cls) { return '<span class="pf-hand' + (cls ? ' ' + cls : '') + '">' + text + '</span>'; }
  function src(id, cls, inner) {
    return '<div class="' + cls + '" data-src="' + id + '"><div class="pf-in">' + inner + '</div><span class="pf-hole"></span></div>';
  }
  function frow(id, label, value) { return src(id, 'pf-row', '<span class="pf-label">' + label + '</span>' + value); }
  function boxes(items) {
    return '<span class="pf-boxes">' + items.map(function (it) {
      return '<span class="pf-box' + (it[1] ? ' is-on' : '') + '">' + (it[1] ? PIC.tick : '') + '</span><span class="pf-boxlabel">' + it[0] + '</span>';
    }).join('') + '</span>';
  }

  // phone parts (kit classes; decorative copies of what the real demo will be)
  // a pushed screen: centred title, back arrow on the left (as the demos draw it)
  function head(title, aside, back) {
    return '<div class="dk-phone__head pg-apps-ui__head"><span class="pg-apps-ui__hl">' + (back ? ic('back') : '') + '</span><span class="pg-apps-ui__ht">' + title + '</span>' +
      '<span class="pg-apps-ui__hr">' + (aside || '') + '</span></div>';
  }
  // a tab's own list: large title on the left
  function big(title, aside) {
    return '<div class="dk-phone__head pg-apps-ui__head pg-apps-ui__head--big"><span class="pg-apps-ui__ht">' + title + '</span>' + (aside ? '<span class="pg-apps-ui__hr">' + aside + '</span>' : '') + '</div>';
  }
  function field(label, value, extra) {
    return '<div class="pg-apps-ui__field' + (extra ? ' ' + extra : '') + '"><span class="dk-label">' + label + '</span>' + value + '</div>';
  }
  function input(text, icon) { return '<span class="dk-input pg-apps-ui__input">' + (icon ? ic(icon) : '') + '<span>' + text + '</span></span>'; }
  function select(text) { return '<span class="dk-input pg-apps-ui__input pg-apps-ui__select"><span>' + text + '</span>' + ic('down') + '</span>'; }
  function btn(text, primary) { return '<span class="dk-btn dk-btn--block' + (primary ? ' dk-btn--primary' : '') + '">' + text + '</span>'; }
  function chip(text, tone) { return '<span class="dk-chip dk-chip--' + tone + '">' + text + '</span>'; }
  function item(title, sub, right, cls) {
    return '<div class="dk-list__item pg-apps-ui__row' + (cls ? ' ' + cls : '') + '"><span class="dk-list__main"><span class="dk-list__title">' + title + '</span>' +
      (sub ? '<span class="dk-list__sub">' + sub + '</span>' : '') + '</span>' + (right || '') + '</div>';
  }
  function steps(list) {
    return '<ol class="pg-apps-ui__steps">' + list.map(function (s) {
      return '<li class="is-' + s[2] + '"><span class="pg-apps-ui__dot">' + (s[2] === 'done' ? PIC.tick : '') + '</span><span class="pg-apps-ui__stext"><b>' + s[0] + '</b>' + (s[1] ? '<span>' + s[1] + '</span>' : '') + '</span></li>';
    }).join('') + '</ol>';
  }

  var APPS = {
    field: {
      slug: 'field-app', name: '현장 접수 앱', short: '현장 접수', live: { screen: 'form' }, end: 0,
      tabs: [['cal', '오늘'], ['plus', '새 접수'], ['checkc', '완료']],
      paper: function () {
        return '<div class="pf-sheet pf-sheet--under pf-sheet--u1">' + src('s1', 'pf-strip', hand('이도현') + hand('보일러 소음', 'pf-hand--sub')) + '</div>' +
          '<div class="pf-sheet pf-sheet--under pf-sheet--u2">' + src('s2', 'pf-strip', hand('김서윤') + hand('온수 안 나옴', 'pf-hand--sub')) + '</div>' +
          '<div class="pf-sheet pf-sheet--top">' +
          src('title', 'pf-title', '<span class="pf-name">작업 접수증</span><span class="pf-date">' + hand('11/30') + '</span>') +
          '<div class="pf-grid">' +
          frow('name', '고객명', hand('박○○')) +
          frow('addr', '주소', hand('○○동 12-3')) +
          frow('issue', '증상', hand('보일러 온수 안 나옴')) +
          frow('photo', '사진', '<span class="pf-photo"><span class="pf-clip"></span>' + PIC.boiler + '</span>') +
          frow('state', '처리', boxes([['접수', 1], ['작업중', 0], ['완료', 0]])) +
          frow('sign', '서명', PIC.sign) +
          '</div></div>';
      },
      screens: [
        { name: '새 접수', line: '고객, 주소, 증상, 사진을 한 화면에서 받습니다', tab: 1, parts: [
          ['head', 'title', head('새 접수'), 'head'],
          ['name', 'name', field('고객명', input('박○○'))],
          ['addr', 'addr', field('주소', input('○○동 12-3'))],
          ['issue', 'issue', field('증상', '<span class="pg-apps-ui__chips"><span class="is-on">온수 안 나옴</span><span>소음</span><span>누수</span></span>', 'is-stack')],
          ['photo', 'photo', field('사진', '<span class="pg-apps-ui__photo">' + PIC.boiler + '<span>사진 1장</span></span>')],
          ['submit', null, btn('접수하기', true), 'end']
        ] },
        { name: '오늘 접수 목록', line: '들어온 일을 상태와 함께 봅니다', tab: 0, parts: [
          ['head', null, big('오늘', '접수 3건'), 'head'],
          ['new', null, item('박○○', '○○동 12-3, 보일러 온수 안 나옴', chip('접수', 'info'), 'is-new')],
          ['r2', 's1', item('이도현', '○○동 45-1, 보일러 소음', chip('작업 중', 'warn'))],
          ['r3', 's2', item('김서윤', '○○동 12-3, 온수 안 나옴', chip('완료', 'ok'))]
        ] },
        { name: '작업 완료', line: '서명을 받고 고객에게 완료 안내를 보냅니다', tab: 0, parts: [
          ['head', null, head('박○○', '', true), 'head'],
          ['state', 'state', steps([['접수', '09:12', 'done'], ['작업 중', '13:40', 'done'], ['완료', '방금', 'now']])],
          ['sign', 'sign', field('고객 서명', '<span class="pg-apps-ui__sign">' + PIC.sign + '</span>')],
          ['notify', null, btn('완료 알림 보내기', true), 'end']
        ] }
      ]
    },
    stock: {
      slug: 'stock-app', name: '재고 조회 앱', short: '재고 조회', end: 0,
      tabs: [['box', '재고'], ['send', '내 요청']],
      paper: function () {
        return '<div class="pf-sheet pf-sheet--top pf-sheet--ledger">' +
          src('title', 'pf-title', '<span class="pf-name">재고 대장</span><span class="pf-date">' + hand('11월') + '</span>') +
          '<div class="pf-ledger"><div class="pf-lhead"><span>품목</span><span>수량</span></div>' +
          src('r1', 'pf-lrow', hand('PVC 파이프 25mm') + hand('240', 'pf-qty')) +
          src('r2', 'pf-lrow', hand('엘보 25mm') + hand('1,120', 'pf-qty')) +
          src('r3', 'pf-lrow', hand('보온재 2m') + '<span class="pf-qty pf-circled">' + hand('34') + '</span>') +
          src('r4', 'pf-lrow', hand('볼밸브 20A') + hand('152', 'pf-qty')) +
          '</div>' +
          src('memo', 'pf-memo', '<span class="pf-label">출고</span>' + hand('새길설비 볼밸브 20개')) +
          '<div class="pf-postit">' + src('n1', 'pf-note', hand('본사 102, 2창고 50')) + src('n2', 'pf-note', hand('12/3 200개 입고')) + '</div>' +
          '</div>';
      },
      screens: [
        { name: '재고 조회', line: '품목을 찾아 수량을 바로 봅니다', tab: 0, parts: [
          ['head', 'title', big('재고 조회', '8품목'), 'head'],
          ['search', null, input('품목 검색', 'search')],
          ['r1', 'r1', item('PVC 파이프 25mm', '본사 창고', '<span class="pg-apps-ui__qty">240개</span>')],
          ['r2', 'r2', item('엘보 25mm', '본사 창고', '<span class="pg-apps-ui__qty">1,120개</span>')],
          ['r3', 'r3', item('보온재 2m', '기준 50개', chip('부족 34개', 'warn'))],
          ['r4', 'r4', item('볼밸브 20A', '본사, 2창고', '<span class="pg-apps-ui__qty">152개</span>')]
        ] },
        { name: '품목 상세', line: '창고별 수량과 입고 예정을 봅니다', tab: 0, parts: [
          ['head', null, head('볼밸브 20A', '', true), 'head'],
          ['wh', 'n1', '<div class="dk-panel pg-apps-ui__split"><span><span class="dk-label">본사 창고</span><b class="dk-figure">102</b></span><span><span class="dk-label">2창고</span><b class="dk-figure">50</b></span></div>'],
          ['in', 'n2', item('입고 예정', '12월 3일', chip('200개', 'info'))],
          ['recent', null, '<div class="pg-apps-ui__mini"><span class="dk-label">최근 출고</span>' +
            '<span class="pg-apps-ui__line"><span>새길설비</span><span>20개</span></span><span class="pg-apps-ui__line"><span>가람상회</span><span>12개</span></span><span class="pg-apps-ui__line"><span>누리유통</span><span>30개</span></span></div>']
        ] },
        { name: '출고 요청', line: '필요한 수량을 창고에 요청합니다', tab: 0, parts: [
          ['head', null, head('출고 요청', '', true), 'head'],
          ['what', null, item('볼밸브 20A', '지금 152개', '')],
          ['qty', 'memo', '<div class="pg-apps-ui__stack">' + field('수량', '<span class="pg-apps-ui__stepper"><span class="dk-btn dk-btn--icon">' + ic('minus') + '</span><b>20</b><span class="dk-btn dk-btn--icon">' + ic('add') + '</span></span>') +
            field('거래처', select('새길설비')) + '</div>'],
          ['send', null, btn('요청 보내기', true), 'end']
        ] }
      ]
    },
    approval: {
      slug: 'approval-app', name: '결재 요청 앱', short: '결재 요청', end: 2,   // its demo opens as 팀장, on 승인 대기
      tabs: [['doc', '내 요청'], ['plus', '새 요청'], ['check', '승인 대기']],
      paper: function () {
        return '<div class="pf-sheet pf-sheet--top">' +
          src('title', 'pf-title', '<span class="pf-name">지출 결의서</span><span class="pf-date">' + hand('11/30') + '</span>') +
          '<div class="pf-grid">' +
          frow('kind', '종류', boxes([['자재', 1], ['출장', 0], ['식대', 0]])) +
          frow('amount', '금액', hand('96,000원')) +
          frow('reason', '사유', hand('실리콘 12개')) +
          frow('receipt', '영수증', '<span class="pf-receipt">' + PIC.receipt + '</span>') +
          src('approve', 'pf-row pf-row--sign', '<span class="pf-label">결재</span><span class="pf-approve"><span><i>담당</i>' + PIC.stamp + '</span><span><i>팀장</i></span><span><i>대표</i></span></span>') +
          '</div></div>';
      },
      screens: [
        { name: '새 요청', line: '종류, 금액, 사유, 영수증을 한 번에 올립니다', tab: 1, parts: [
          ['head', 'title', head('새 요청'), 'head'],
          ['kind', 'kind', field('종류', '<span class="pg-apps-ui__chips"><span class="is-on">자재 구입</span><span>출장비</span><span>식대</span></span>', 'is-stack')],
          ['amount', 'amount', field('금액', input('96,000원'))],
          ['reason', 'reason', field('사유', input('실리콘 12개'))],
          ['receipt', 'receipt', field('영수증', '<span class="pg-apps-ui__photo pg-apps-ui__photo--receipt">' + PIC.receipt + '<span>영수증 1장</span></span>')],
          ['submit', null, btn('요청 올리기', true), 'end']
        ] },
        { name: '결재 진행', line: '누가 언제 승인했는지 기록으로 남습니다', tab: 0, parts: [
          ['head', null, head('결재 진행', '', true), 'head'],
          ['sum', null, '<div class="dk-panel pg-apps-ui__sum"><span class="dk-label">자재 구입, 실리콘 12개</span><b class="dk-figure">96,000원</b></div>'],
          ['line', 'approve', steps([['요청함', '장태오 14:02', 'done'], ['팀장 승인', '확인 중', 'now'], ['대표 확인', '대기', 'idle']])]
        ] },
        { name: '승인 대기', line: '팀장은 휴대폰에서 승인하거나 반려합니다', tab: 2, parts: [
          ['head', null, big('승인 대기', '3건'), 'head'],
          ['w1', null, item('정민재, 자재 구입', '보온재 20개', '<span class="pg-apps-ui__qty">184,000원</span>', 'is-new')],
          ['w2', null, item('강예은, 출장비', '수원 현장 왕복', '<span class="pg-apps-ui__qty">62,000원</span>')],
          ['w3', null, item('조우진, 식대', '야간 작업 4명', '<span class="pg-apps-ui__qty">48,000원</span>')],
          ['act', null, '<div class="pg-apps-ui__pair">' + btn('반려') + btn('승인', true) + '</div>', 'end']
        ] }
      ]
    }
  };
  var ORDER = ['field', 'stock', 'approval'];

  function paperHTML(id) { return '<div class="pg-apps-paper__in" data-paper="' + id + '">' + APPS[id].paper() + '</div>'; }
  function appHTML(id) {
    var a = APPS[id];
    var pages = a.screens.map(function (s, i) {
      var heads = '', body = '';
      s.parts.forEach(function (p) {
        var html = '<div class="pg-apps-ui__part' + (p[3] === 'end' ? ' pg-apps-ui__part--end' : '') + '" data-part="' + p[0] + '"' + (p[1] ? ' data-from="' + p[1] + '"' : '') + '>' + p[2] + '</div>';
        if (p[3] === 'head') heads += html; else body += html;
      });
      return '<div class="pg-apps-ui__page" data-page="' + i + '">' + heads + '<div class="pg-apps-ui__body">' + body + '</div></div>';
    }).join('');
    var tabs = a.tabs.map(function (t, i) {
      return '<span class="dk-tabbar__item"' + (i === a.screens[0].tab ? ' aria-current="page"' : '') + '>' + ic(t[0]) + '<span>' + t[1] + '</span></span>';
    }).join('');
    return '<div class="pg-apps-ui__viewport"><div class="pg-apps-ui__track">' + pages + '</div></div>' +
      '<div class="pg-apps-ui__part pg-apps-ui__tabs" data-part="tabs"><div class="dk-tabbar">' + tabs + '</div></div>';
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
  function gs() { return window.gsap || null; }
  function svgEl(tag, attrs) {
    var n = doc.createElementNS(SVGNS, tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    return n;
  }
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

  /* ---------------------------------------------------------------- S1 hero */
  function initHero() {
    var stage = $('[data-hero]');
    if (!stage) return;
    var view = $('[data-hero-view]', stage);
    var paperBox = $('[data-hero-paper]', stage);
    var screen = $('[data-hero-screen]', stage);
    var appEl = $('[data-hero-app]', stage);
    var tilt = $('[data-hero-tilt]', stage);
    var flyBox = $('[data-hero-fly]', stage);
    var arrows = $('[data-hero-arrows]', stage);
    var cue = $('[data-hero-cue]', stage);
    var nameEl = $('[data-hero-name]', stage);
    var plan = $('[data-hero-plan]');
    var planList = plan ? $('ol', plan) : null;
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
    function claim() { if (owning || !S.loop) return; owning = true; hold('loop'); S.loop.claim(owner); }
    function unclaim() { if (!owning) return; owning = false; S.loop.release(owner); go('loop'); }

    var seg = S.seg(segEl, function (value) { took = true; stopIdle(); if (value !== cur) start(value, 'quick'); });
    var pause = S.pauseButton(pauseBtn, function (p) { if (p) hold('user'); else go('user'); });
    replayBtn.addEventListener('click', function () { took = true; stopIdle(); if (pause.paused) pause.set(false); start(cur, reduced ? 'still' : 'full'); });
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
    }
    // blueprint outlines: a dashed rect per part, revealed through a DrawSVG mask (DrawSVG on the rect itself
    // would replace its dashes)
    var wid = 0;
    function wireSVG(host, w, h, list, boxOf, cls) {
      $$(':scope > .' + cls, host).forEach(function (o) { host.removeChild(o); });
      var svg = svgEl('svg', { class: 'pg-apps-ui__wire ' + cls, width: w, height: h, viewBox: '0 0 ' + w + ' ' + h, 'aria-hidden': 'true', focusable: 'false' });
      var defs = svgEl('defs');
      svg.appendChild(defs);
      list.forEach(function (part) {
        var b = boxOf(part);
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
        wireSVG(page, page.offsetWidth, page.offsetHeight, partsOf(pi), function (part) { return geo(part, page); }, 'pg-apps-ui__wire--page');
      });
      var tabs = $('[data-part="tabs"]', appEl);
      if (tabs) wireSVG(appEl, appEl.offsetWidth, appEl.offsetHeight, [tabs], function (part) {
        return { x: part.offsetLeft, y: part.offsetTop, w: part.offsetWidth, h: part.offsetHeight };
      }, 'pg-apps-ui__wire--app');
    }
    // a part's box inside its page (layout coordinates: transforms on the phone do not matter)
    function geo(part, page) {
      var x = 0, y = 0, n = part;
      while (n && n !== page) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
      return { x: x, y: y, w: part.offsetWidth, h: part.offsetHeight };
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
          var b = geo(part, page);
          svg.appendChild(svgEl('rect', { x: b.x + 10, y: b.y + 8, width: Math.max(8, b.w - 20), height: Math.max(6, b.h - 16), rx: 6 }));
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
      var t = APPS[cur].screens[i].tab;
      $$('.dk-tabbar__item', appEl).forEach(function (el, k) { if (k === t) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current'); });
    }

    /* the demo inside the finished phone */
    function unmount() {
      if (handle) { try { handle.destroy(); } catch (e) { /* gone */ } handle = null; }
      $$('.demo-root', screen).forEach(function (n) { n.remove(); });
      appEl.style.visibility = '';
      appEl.style.opacity = '';
      cue.hidden = true;
    }
    function mountDemo(fade) {
      var a = APPS[cur];
      if (!S.demos.get(a.slug)) return false;
      var o = { mode: 'mini', frame: false };
      Object.keys(a.live || {}).forEach(function (k) { o[k] = a.live[k]; });
      handle = S.demos.mount(a.slug, screen, o);
      if (!handle) return false;
      var Gx = gs();
      if (fade && Gx && !reduced) {
        Gx.fromTo(handle.root, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, ease: 'out' });
        Gx.to(appEl, { autoAlpha: 0, duration: 0.25, ease: 'out' });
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
    function flight(T, part, at) {
      var Gx = gs();
      var src = srcFor(part);
      if (!src) { pop(T, part, at); return at; }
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
      var flyers = list.filter(function (p) { return !p.classList.contains('pg-apps-ui__part--end'); });
      var enders = list.filter(function (p) { return p.classList.contains('pg-apps-ui__part--end'); });
      var end = at;
      flyers.forEach(function (p, k) {
        var t = at + k * stagger;
        end = Math.max(end, p.getAttribute('data-from') ? flight(T, p, t) : (pop(T, p, t), t));
      });
      enders.forEach(function (p, k) { pop(T, p, end - 0.06 + k * 0.08); end += 0.08; });
      return end + T.land;
    }
    function wires(i) { return partsOf(i).map(function (p) { return p._wd; }).filter(Boolean); }

    function run(mode, my) {
      var Gx = gs();
      var quick = mode === 'quick';
      // page 0 is the slow, readable part (plan: 0.5s flights, 0.32s apart); pages 1 and 2 fill fast
      var T = quick
        ? { lift: 0.08, fly: 0.36, land: 0.2, arc: 14, stg: 0.16, slide: 0.34 }
        : { lift: 0.12, fly: 0.5, land: 0.25, arc: 20, stg: 0.32, slide: 0.45 };
      var T2 = quick
        ? { lift: 0.05, fly: 0.3, land: 0.18, arc: 10, stg: 0.06, slide: 0.34 }
        : { lift: 0.06, fly: 0.36, land: 0.2, arc: 12, stg: 0.08, slide: 0.45 };
      tl = Gx.timeline({ paused: true });
      var tabs = $('[data-part="tabs"]', appEl);
      var allW = $$('.pg-apps-ui__wd', appEl);
      Gx.set(parts, { autoAlpha: 0 });
      Gx.set($$('.pg-apps-ui__wr', appEl), { autoAlpha: 1 });
      Gx.set(allW, { drawSVG: '0%' });
      Gx.set(track, { xPercent: 0 });
      Gx.set($$('.pf-hole', paperBox), { autoAlpha: 0 });
      setPlan(0);
      setTab(0);
      var t = mode === 'first' ? 0.6 : 0;
      if (quick) {
        Gx.set(wires(0).concat(tabs._wd), { drawSVG: '100%' });
        tl.fromTo(paperBox.firstElementChild, { autoAlpha: 0, x: -12 }, { autoAlpha: 1, x: 0, duration: 0.25, ease: 'out', immediateRender: true }, 0);
        tl.fromTo(appEl, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, ease: 'out', immediateRender: true }, 0);
        t = 0.22;
      } else {
        // 1. the blueprint: dashed outlines of the six parts
        tl.to(wires(0).concat(tabs._wd), { drawSVG: '100%', duration: 0.45, stagger: 0.06, ease: 'out' }, t);
        t += 0.6;
      }
      // 2. the paper's fields fly into the first screen
      t = assemblePage(T, 0, t, T.stg);
      pop(T, tabs, t - T.land - 0.05);
      t -= 0.1;
      // 3, 4. the second and third screens slide in and fill quickly
      [1, 2].forEach(function (i) {
        tl.call(function () { setPlan(i); setTab(i); }, null, t);
        tl.to(track, { xPercent: -100 * i, duration: T2.slide, ease: 'drawer' }, t);
        tl.to(wires(i), { drawSVG: '100%', duration: 0.25, stagger: 0.04, ease: 'out' }, t);
        t = assemblePage(T2, i, t + 0.05, T2.stg);
      });
      // 5. to the screen the live demo opens on (the first one, or 승인 대기); from here the phone is the real demo
      var endOn = APPS[cur].end || 0;
      if (endOn !== 2) {
        tl.call(function () { setPlan(endOn); setTab(endOn); }, null, t);
        tl.to(track, { xPercent: -100 * endOn, duration: T.slide, ease: 'drawer' }, t);
        t += T.slide;
      }
      tl.call(function () { finish(my, true); }, null, t);
      tl.paused(reasons.size > 0);
    }
    function finish(my, fade) {
      if (my !== gen) return;
      tl = null;
      clearFly();
      mountDemo(fade);
      unclaim();
      tiltOn = true;
      armIdle();
    }

    // still frame (reduced motion, or no GSAP): the finished first screen, the untouched paper, three dashed arrows
    function still(my) {
      var Gx = gs();
      if (Gx) { Gx.set([appEl, paperBox.firstElementChild], { clearProps: 'all' }); }
      parts.forEach(function (p) { p.style.opacity = ''; p.style.visibility = ''; });
      $$('.pg-apps-ui__wire', appEl).forEach(function (w) { w.style.display = 'none'; });
      setPlan(S.demos.get(APPS[cur].slug) ? APPS[cur].end || 0 : 0);   // the live demo opens on this screen
      setTab(0);
      mountDemo(false);
      drawArrows();
      if (my === gen) unclaim();
    }
    function drawArrows() {
      arrows.innerHTML = '';
      if (!reduced || window.innerWidth < 768) return;
      var L = view.getBoundingClientRect();
      var phone = $('.dk-phone', stage).getBoundingClientRect();
      arrows.setAttribute('viewBox', '0 0 ' + L.width + ' ' + L.height);
      var defs = svgEl('defs');
      var mk = svgEl('marker', { id: 'pga-head', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' });
      mk.appendChild(svgEl('path', { d: 'M1 1 9 5 1 9', class: 'pg-apps-hero__arrowhead' }));
      defs.appendChild(mk);
      arrows.appendChild(defs);
      partsOf(0).filter(function (p) { return p.getAttribute('data-from') && p.getAttribute('data-part') !== 'head'; }).slice(0, 3).forEach(function (p) {
        var s = srcFor(p).getBoundingClientRect();
        var t = p.getBoundingClientRect();
        var x1 = s.right - L.left + 6, y1 = s.top + s.height / 2 - L.top;
        var x2 = phone.left - L.left - 10, y2 = t.top + t.height / 2 - L.top;
        var mx = (x1 + x2) / 2;
        arrows.appendChild(svgEl('path', { d: 'M' + x1 + ' ' + y1 + ' C' + mx + ' ' + y1 + ' ' + mx + ' ' + y2 + ' ' + x2 + ' ' + y2, class: 'pg-apps-hero__arrow', 'marker-end': 'url(#pga-head)' }));
      });
    }

    function start(id, mode) {
      var my = ++gen;
      var Gx = gs();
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
      var out = Gx.timeline();
      if (mode === 'quick') {
        var vis = partsOf(0);
        var flying = $$('.pg-apps-fly__piece', flyBox);
        out.to(flying, { autoAlpha: 0, duration: 0.15, ease: 'out' }, 0);
        out.to(parts, { autoAlpha: 0, duration: 0.15, ease: 'out' }, 0);
        out.set(vis.map(wireOf).filter(Boolean), { autoAlpha: 1 }, 0);
        out.to(vis.map(function (p) { return p._wd; }).filter(Boolean), { drawSVG: '100%', duration: 0.15, ease: 'out' }, 0);
        out.to(track, { xPercent: 0, duration: 0.15, ease: 'out' }, 0);
        out.to(paperBox.firstElementChild, { autoAlpha: 0, x: -12, duration: 0.15, ease: 'out' }, 0);
      } else {
        unmount();
      }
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
        if (reduced) drawArrows();
      }).observe(stage);
    }

    function boot(isReduced) {
      reduced = isReduced;
      var Gx = gs();
      if (!reduced && Gx) Gx.set($$('.pg-apps-ui__part', appEl), { autoAlpha: 0 });   // no flash of the finished screen before the build
      // every part has a fixed height (single-line text), so the layout does not wait for the web fonts
      start(cur, reduced ? 'init' : 'first');
    }
    if (gs() && S.mm && S.mm.add) {
      S.mm.add({ reduce: '(prefers-reduced-motion: reduce)', motion: '(prefers-reduced-motion: no-preference)' }, function (ctx) {
        boot(!!ctx.conditions.reduce);
        return function () { gen++; if (tl) { tl.kill(); tl = null; } stopIdle(); clearFly(); };
      });
    } else {
      boot(true);
    }
  }

  /* ---------------------------------------------------------------- S2 three apps side by side */
  function initTry() {
    var box = $('[data-try]');
    if (!box) return;
    var items = $$('[data-try-item]', box);
    var segEl = $('[data-try-seg]');
    var handles = {};
    var center = 'field';
    var mounted = false;
    var wide = window.matchMedia('(min-width: 960px)');

    function itemOf(id) { return items.filter(function (it) { return it.getAttribute('data-try-item') === id; })[0]; }
    function apply() {
      items.forEach(function (it) {
        var id = it.getAttribute('data-try-item');
        var on = id === center;
        var phone = $('.pg-apps-try__phone', it);
        var veil = $('.pg-apps-try__veil', it);
        it.classList.toggle('is-center', on);
        if (wide.matches) { if (on) phone.removeAttribute('inert'); else phone.setAttribute('inert', ''); }
        else phone.removeAttribute('inert');
        if (veil) veil.hidden = on;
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
      center = id;
      apply();
      if (state) window.Flip.from(state, { duration: 0.45, ease: 'inOut', simple: true });
      if (seg) seg.set(id, true);
    }
    items.forEach(function (it) {
      var veil = $('.pg-apps-try__veil', it);
      if (veil) veil.addEventListener('click', function () {
        var id = it.getAttribute('data-try-item');
        setCenter(id, true);
        var phone = $('.pg-apps-try__phone', it);
        if (phone) phone.focus({ preventScroll: true });
      });
    });
    var segBox = $('[data-try-segbox]');
    if (segBox) segBox.hidden = false;
    var seg = segEl ? S.seg(segEl, function (v) { setCenter(v, false); }) : null;
    box.classList.add('is-live');
    apply();
    if ('addEventListener' in wide) wide.addEventListener('change', apply);

    S.inView(box, { margin: '300px 0px', once: true, enter: function () {
      if (mounted) return;
      mounted = true;
      var first = itemOf(center);
      [first].concat(items.filter(function (it) { return it !== first; })).forEach(function (it) {
        var id = it.getAttribute('data-try-item');
        var slot = $('.demo-slot', it);
        var h = S.demos.mount(slot.getAttribute('data-demo'), slot, { mode: 'mini' });
        if (h) handles[id] = h;
      });
      if (!Object.keys(handles).length) {
        // no demo scripts (yet): three plain cards side by side, nothing to bring to the centre
        box.classList.remove('is-live');
        if (segBox) segBox.hidden = true;
        items.forEach(function (it) { $('.pg-apps-try__phone', it).removeAttribute('inert'); $('.pg-apps-try__veil', it).hidden = true; });
        if ('removeEventListener' in wide) wide.removeEventListener('change', apply);
        return;
      }
      apply();
    } });
  }

  /* S3 phone and office: field-app's own pair mode (it draws the line and the dot that crosses it), so the
     slot is an ordinary auto-mounted .demo-slot in index.html and needs nothing here. */

  /* ---------------------------------------------------------------- S5 scenario: day-compare, its handle follows the scroll */
  function initScenario() {
    var slot = $('[data-scenario-slot]');
    if (!slot) return;
    var st = null;
    function drop() { if (st) { st.scrollTrigger && st.scrollTrigger.kill(); st.kill(); st = null; } }
    S.inView(slot, { margin: '300px 0px', once: true, enter: function () {
      var h = S.demos.mount('day-compare', slot, { mode: 'mini', scenario: 'field', onEvent: function (e) { if (e && e.type === 'grab') drop(); } });
      var G = gs();
      if (!h || !h.api || typeof h.api.setSplit !== 'function' || !G || !window.ScrollTrigger || S.reduced) return;
      var p = { v: 0 };
      st = G.to(p, {
        v: 1, ease: 'none',
        onUpdate: function () { try { h.api.setSplit(p.v); } catch (err) { drop(); } },
        scrollTrigger: { trigger: slot, start: 'top 70%', end: 'bottom 45%', scrub: 0.6 }
      });
    } });
  }

  S.ready(function () {
    initHero();
    initTry();
    initScenario();
  });
})();
