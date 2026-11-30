/* 손덜 데모 stock-app: 재고 조회 앱 (PLAN-v2.md 5.8). Search the stock, open a part, send a 출고 요청 from a sheet, follow
	 it in 내 요청; pair/full add the warehouse window that moves it along. All numbers invented (예시) and consistent.
	 opts: mode mini|pair|full, frame:false, auto:false, pause:false. Events: request, status. */
(function () {
	'use strict';
	var S = window.Sondeol;
	if (!S || !S.demos || !S.dk) return;
	var K = S.dk, el = K.el, doc = document, P = 'dm-stock-app', uid = 0;
	var REF = window.WeakSet ? new WeakSet() : null;   // slots restarted from the keyboard get their focus back

	/* ------------------------------------------------------------ data (예시: 배관 자재) */
	function seed() {
		return [
			{ id: 'pvc', name: 'PVC 파이프 25mm', min: 60, wh: [180, 60], inbound: '12월 8일, 120개', outs: [['누리유통', 40, '어제'], ['새길설비', 30, '11월 26일'], ['가람상회', 24, '11월 24일']] },
			{ id: 'elbow', name: '엘보 25mm', min: 300, wh: [820, 300], inbound: '', outs: [['새길설비', 60, '11월 27일'], ['다온식품', 40, '11월 25일'], ['누리유통', 80, '11월 22일']] },
			{ id: 'sil', name: '실리콘(백색)', min: 40, wh: [60, 26], inbound: '', outs: [['누리유통', 12, '11월 28일'], ['새길설비', 24, '11월 26일'], ['가람상회', 10, '11월 25일']] },
			{ id: 'insul', name: '보온재 2m', min: 50, wh: [34, 0], inbound: '12월 5일, 60개', outs: [['새길설비', 20, '11월 28일'], ['누리유통', 16, '11월 27일'], ['가람상회', 30, '11월 24일']] },
			{ id: 'ball', name: '볼밸브 20A', min: 50, wh: [102, 50], inbound: '12월 3일, 200개', outs: [['새길설비', 20, '11월 28일'], ['가람상회', 12, '11월 27일'], ['누리유통', 30, '11월 26일']] },
			{ id: 'teflon', name: '테프론 테이프', min: 100, wh: [300, 110], inbound: '', outs: [['다온식품', 50, '11월 28일'], ['가람상회', 40, '11월 26일'], ['새길설비', 60, '11월 25일']] },
			{ id: 'copper', name: '동관 15mm', min: 30, wh: [18, 0], inbound: '12월 4일, 50개', outs: [['새길설비', 12, '11월 27일'], ['누리유통', 10, '11월 25일'], ['가람상회', 8, '11월 24일']] },
			{ id: 'clip', name: '배관 클립', min: 500, wh: [1500, 800], inbound: '', outs: [['가람상회', 300, '11월 28일'], ['누리유통', 200, '11월 27일'], ['새길설비', 400, '11월 25일']] }
		];
	}
	function seedReqs() {
		return [
			{ id: 1, item: 'elbow', qty: 100, wh: 0, partner: '가람상회', time: '오늘 10:40', status: 'prep', by: '윤소율' },
			{ id: 2, item: 'pvc', qty: 40, wh: 0, partner: '누리유통', time: '어제 16:05', status: 'out', by: '윤소율' }
		];
	}
	var WH = ['본사 창고', '2창고'];
	var PARTNERS = ['새길설비', '가람상회', '누리유통', '다온식품'];
	var STATUS = { req: ['요청', 'info'], prep: ['준비 중', 'warn'], out: ['출고됨', 'ok'] };
	var LAP = { q: '볼', item: 'ball', qty: '20', partner: '새길설비' };
	function total(it) { return it.wh[0] + it.wh[1]; }
	function low(it) { return total(it) < it.min; }
	function n(v) { return K.num(v); }

	/* ------------------------------------------------------------ drawing helpers */
	var IC = {
		back: '<path d="M15 5.5 8.5 12l6.5 6.5"/>',
		search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4.5 4.5"/>',
		code: '<path d="M4 7V5h3M17 5h3v2M20 17v2h-3M7 19H4v-2"/><path d="M7.5 8.5v7M10 8.5v7M12.5 8.5v7M15.5 8.5v7"/>',
		box: '<path d="M4 8.2 12 4l8 4.2v8L12 20.5 4 16.2z"/><path d="m4 8.2 8 4.3 8-4.3M12 12.5v8"/>',
		send: '<path d="M5 12 19 5l-4 14-3.5-5.5z"/><path d="m11.5 13.5 3-3"/>',
		minus: '<path d="M6 12h12"/>',
		plus: '<path d="M12 6v12M6 12h12"/>',
		close: '<path d="m7 7 10 10M17 7 7 17"/>',
		check: '<path d="m6.5 12.5 3.6 3.6 7.4-8.1"/>'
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
	var LABEL = '<svg class="' + P + '__label" viewBox="0 0 160 84" aria-hidden="true" focusable="false"><rect class="l-paper" x="1" y="1" width="158" height="82" rx="6"/>' +
		'<path class="l-bars" d="M18 14v40M22 14v40M27 14v40M30 14v40M36 14v40M39 14v40M44 14v40M50 14v40M53 14v40M58 14v40M63 14v40M66 14v40M72 14v40M75 14v40M80 14v40M86 14v40M89 14v40M94 14v40M98 14v40M104 14v40M107 14v40M112 14v40M117 14v40M120 14v40M126 14v40M130 14v40M135 14v40M141 14v40"/>' +
		'<text class="l-text" x="80" y="72" text-anchor="middle">보온재 2m</text></svg>';

	/* ------------------------------------------------------------ the phone app */
	function createApp(c) {
		var dk = c.dk, st = c.st, live = !!dk, kit = dk || K, name = P + '-' + (++uid);
		var on = function (t, type, fn) { if (live) dk.on(t, type, fn); };
		// a click from the keyboard (detail 0) on a control that then goes away moves focus to the next step
		var act = function (b, fn) {
			on(b, 'click', function (e) {
				var had = e.detail === 0 && doc.activeElement === b;
				fn();
				var a = doc.activeElement;
				if (had && (a === b ? !b.isConnected || b.closest('[hidden],[inert],.dk-drawer:not(.is-open)') : !a || a === doc.body || !a.isConnected)) focusNext();
			});
		};
		var ph = kit.phone(c.host, { frame: c.frame, width: c.width, fit: c.fit });
		var app = el('div', { class: P + '__app' });
		ph.screen.appendChild(app);
		var stack = el('div', { class: P + '__stack' });
		var touch = el('span', { class: P + '__touch', 'aria-hidden': 'true' });
		var toast = el('div', { class: 'dk-toast', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' });
		app.appendChild(stack);
		var api = { app: app, screen: ph.screen, layers: [], tabs: {}, el: {} };
		function item(id) { for (var i = 0; i < st.items.length; i++) if (st.items[i].id === id) return st.items[i]; return null; }

		function tabRoot(key, title) {
			var s = el('section', { class: P + '__screen', 'aria-label': title, hidden: key !== st.tab });
			stack.appendChild(s);
			return s;
		}
		function largeHead(title, sub) {
			return el('div', { class: P + '__lhead' }, [el(c.h || 'h3', { class: P + '__ltitle', text: title }), sub]);
		}
		function view(children) { return el('div', { class: 'dk-phone__view ' + P + '__view' }, children); }
		function foot(children) { return el('div', { class: P + '__foot' }, children); }

		/* ---------------- 재고 (search + list) */
		var stockTab = tabRoot('stock', '재고 조회');
		var stockSub = el('p', { class: P + '__sub' });
		var q = el('input', { class: 'dk-input ' + P + '__q', type: 'search', placeholder: '품목 이름으로 찾기', autocomplete: 'off', 'aria-label': '품목 찾기' });
		var scanBtn = el('button', { class: 'dk-btn dk-btn--icon', type: 'button', 'aria-label': '바코드 찍기' }, [icon('code')]);
		on(scanBtn, 'click', function () { scan(); });
		var list = el('div', { class: 'dk-list ' + P + '__list' });
		var empty = el('div', { class: P + '__empty', hidden: true });
		var listView = view([list, empty]);
		stockTab.appendChild(largeHead('재고 조회', stockSub));
		stockTab.appendChild(el('div', { class: P + '__searchrow' }, [el('span', { class: P + '__qwrap' }, [icon('search'), q]), scanBtn]));
		stockTab.appendChild(listView);
		on(q, 'input', function () { st.q = q.value; renderList(); hintNext(); });

		function renderList() {
			var term = st.q.trim();
			list.textContent = '';
			var shown = st.items.filter(function (it) { return !term || it.name.indexOf(term) >= 0; });
			shown.forEach(function (it) {
				var mine = st.reqs.filter(function (r) { return r.item === it.id && r.status !== 'out' && r.mine; }).length;
				var b = el('button', { class: 'dk-list__item ' + P + '__row', type: 'button', dataset: { id: it.id } }, [
					el('span', { class: 'dk-list__main' }, [el('span', { class: 'dk-list__title', text: it.name }),
						el('span', { class: 'dk-list__sub', text: WH[0] + ' ' + n(it.wh[0]) + ', ' + WH[1] + ' ' + n(it.wh[1]) })]),
					el('span', { class: P + '__qty' }, [el('span', { class: P + '__qty-n', text: n(total(it)) + '개' }),
						low(it) ? K.chip('부족', 'warn') : mine ? K.chip('요청됨', 'info') : null])
				]);
				on(b, 'click', function () { openItem(it, b); });
				list.appendChild(b);
			});
			empty.hidden = shown.length > 0;
			if (!shown.length) {
				empty.textContent = '';
				var clr = el('button', { class: 'dk-btn', type: 'button', text: '검색 지우기' });
				act(clr, function () { st.q = ''; q.value = ''; renderList(); hintNext(); });
				empty.appendChild(el('p', { text: '‘' + term + '’에 맞는 품목이 없습니다.' }));
				empty.appendChild(clr);
			}
			var lows = st.items.filter(low).length;
			stockSub.textContent = term ? '찾은 품목 ' + shown.length + '개' : '품목 ' + st.items.length + '개, 부족 ' + lows + '개';
		}

		/* ---------------- 내 요청 */
		var reqTab = tabRoot('reqs', '내 요청');
		var reqSub = el('p', { class: P + '__sub' });
		var reqList = el('div', { class: P + '__reqs' });
		reqTab.appendChild(largeHead('내 요청', reqSub));
		reqTab.appendChild(view([reqList]));
		function renderReqs() {
			reqList.textContent = '';
			st.reqs.forEach(function (r) {
				var it = item(r.item), s = STATUS[r.status];
				var steps = el('ol', { class: P + '__track', 'aria-label': '진행: ' + s[0] }, ['요청', '준비 중', '출고됨'].map(function (t, i) {
					var at = ['req', 'prep', 'out'].indexOf(r.status);
					return el('li', { class: i <= at ? 'is-on' : '' }, [el('span', { text: t })]);
				}));
				var card = el('article', { class: P + '__req' + (r.fresh ? ' is-fresh' : ''), dataset: { id: String(r.id) } }, [
					el('div', { class: P + '__req-top' }, [el('p', { class: P + '__req-t', text: it.name + ' ' + n(r.qty) + '개' }), K.chip(s[0], s[1])]),
					el('p', { class: P + '__req-s', text: r.partner + ', ' + WH[r.wh] + ', ' + r.time }),
					steps
				]);
				reqList.appendChild(card);
				r.fresh = false;
			});
			var open = st.reqs.filter(function (r) { return r.status !== 'out'; }).length;
			reqSub.textContent = '진행 중 ' + open + '건';
			var mine = st.reqs.filter(function (r) { return r.id === st.last; })[0];
			api.restartBtn = null;
			if (mine && mine.status !== 'out' && !c.desk) reqList.appendChild(el('p', { class: P + '__wait', 'aria-live': 'polite', text: '창고에서 처리하는 중입니다. 준비와 출고가 끝나면 알림이 옵니다.' }));
			if (live && mine && mine.status === 'out') {
				var again = el('button', { class: 'dk-btn dk-btn--primary', type: 'button', text: '처음부터 다시' });
				on(again, 'click', function () { c.restart(again); });
				reqList.appendChild(el('div', { class: P + '__end' }, [el('p', { text: '요청부터 출고까지 한 번 이어 보셨습니다.' }), again]));
				api.restartBtn = again;
			}
		}

		/* ---------------- tab bar */
		var tabbar = el('nav', { class: 'dk-tabbar', 'aria-label': '앱 메뉴' });
		var badge = el('span', { class: P + '__badge', hidden: true });
		[['stock', '재고', 'box'], ['reqs', '내 요청', 'send']].forEach(function (t) {
			var b = el('button', { class: 'dk-tabbar__item', type: 'button' }, [icon(t[2]), el('span', { text: t[1] })]);
			if (t[0] === 'reqs') b.appendChild(badge);
			on(b, 'click', function () { showTab(t[0], true); });
			api.tabs[t[0]] = b;
			tabbar.appendChild(b);
		});
		app.appendChild(tabbar);
		var roots = { stock: stockTab, reqs: reqTab };
		function showTab(key, user) {
			closeSheet(true);
			closeAll(true);
			st.tab = key;
			Object.keys(roots).forEach(function (k) { roots[k].hidden = k !== key; });
			Object.keys(api.tabs).forEach(function (k) { if (k === key) api.tabs[k].setAttribute('aria-current', 'true'); else api.tabs[k].removeAttribute('aria-current'); });
			if (key === 'reqs') { st.unseen = {}; renderBadge(); renderReqs(); }
			if (user) hintNext();
		}
		function renderBadge(r) {
			if (r) st.unseen[r.id] = 1;
			var k = Object.keys(st.unseen).length;
			badge.hidden = !k;
			badge.textContent = k ? String(k) : '';
			api.tabs.reqs.setAttribute('aria-label', '내 요청' + (k ? ', 새 소식 ' + k + '건' : ''));
		}

		/* ---------------- pushed screens + left-edge swipe back */
		function top() { return api.layers.length ? api.layers[api.layers.length - 1].el : roots[st.tab]; }
		function push(slide, opener, ctl) {
			var under = top();
			stack.appendChild(slide);
			slide.getBoundingClientRect();
			under.classList.add('is-under');
			under.inert = true;
			slide.classList.add('is-open');
			api.layers.push({ el: slide, opener: opener, ctl: ctl });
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
		function edgeSwipe(slide) {
			if (!live) return;
			var edge = el('span', { class: P + '__edge', 'aria-hidden': 'true' });
			slide.appendChild(edge);
			on(edge, 'pointerdown', function (e) {
				if (e.button !== 0 || top() !== slide || st.sheet) return;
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
					var v = (last[0] - prev[0]) / Math.max(1, last[1] - prev[1]) * 1000;
					var end = dx + v / 1000 * 0.998 / (1 - 0.998);   // where the flick would come to rest
					slide.classList.remove('is-drag'); under.classList.remove('is-drag');
					slide.style.transform = ''; under.style.transform = '';
					if (end > w / 2) { pop(); hintNext(); }
				}
				edge.addEventListener('pointermove', move);
				edge.addEventListener('pointerup', up);
				edge.addEventListener('pointercancel', up);
			});
		}

		/* ---------------- 품목 상세 */
		function openItem(it, opener) {
			var slide = el('section', { class: 'dk-slide ' + P + '__screen', 'aria-label': it.name + ' 상세' });
			var back = el('button', { class: P + '__back', type: 'button', 'aria-label': '재고로 돌아가기' }, [icon('back'), el('span', { text: '재고' })]);
			on(back, 'click', function () { pop(); hintNext(); });
			var fig = el('span', { class: 'dk-figure ' + P + '__fig', text: n(total(it)) });
			var chips = el('span', { class: P + '__chips' });
			var whBox = el('div', { class: P + '__wh' });
			var pending = el('p', { class: P + '__pending', hidden: true });
			var outs = el('div', { class: 'dk-list ' + P + '__outs' });
			var go = el('button', { class: 'dk-btn dk-btn--primary dk-btn--block', type: 'button' }, [icon('send'), el('span', { text: '출고 요청' })]);
			on(go, 'click', function () { openSheet(it, go); });
			slide.appendChild(el('div', { class: P + '__nav' }, [back, el(c.h || 'h3', { class: P + '__ntitle', text: it.name, tabindex: '-1' }), el('span')]));
			slide.appendChild(view([
				el('div', { class: P + '__hero' }, [el('p', { class: 'dk-label', text: '지금 쓸 수 있는 수량' }),
					el('p', { class: P + '__figrow' }, [fig, el('span', { class: P + '__unit', text: '개' }), chips]), pending]),
				el('p', { class: P + '__sec', text: '창고별 수량' }), whBox,
				el('dl', { class: P + '__info' }, [el('div', null, [el('dt', { text: '입고 예정' }), el('dd', { text: it.inbound || '없음' })]), el('div', null, [el('dt', { text: '기준 수량' }), el('dd', { text: n(it.min) + '개' })])]),
				el('p', { class: P + '__sec', text: '최근 출고' }), outs
			]));
			slide.appendChild(foot([go]));
			var bars = null;
			var ctl = {
				it: it, primary: go,
				render: function (animate) {
					var mine = st.reqs.filter(function (r) { return r.item === it.id && r.status !== 'out' && r.mine; });
					if (animate && live) dk.count(fig, total(it), { dur: 0.6 }); else fig.textContent = n(total(it));
					chips.textContent = '';
					if (low(it)) chips.appendChild(K.chip('부족', 'warn'));
					if (mine.length) chips.appendChild(K.chip('요청됨', 'info'));
					var held = mine.reduce(function (a, r) { return a + r.qty; }, 0);
					pending.hidden = !held;
					pending.textContent = held ? '출고 요청 ' + n(held) + '개를 뺀 수량입니다.' : '';
					var data = [{ label: WH[0], value: it.wh[0], tone: low(it) ? 'warn' : null }, { label: WH[1], value: it.wh[1], tone: low(it) ? 'warn' : null }];
					var fmt = function (v) { return n(v) + '개'; };
					if (!bars) { bars = (live ? dk : K).hbars(whBox, data, { max: Math.max(it.wh[0] + it.wh[1], 1), format: fmt }); }
					else bars.update(data);
					outs.textContent = '';
					it.outs.slice(0, 3).forEach(function (o, i) {
						var row = el('div', { class: 'dk-list__item ' + P + '__out' + (o.fresh ? ' is-fresh' : '') }, [
							el('span', { class: 'dk-list__main' }, [el('span', { class: 'dk-list__title', text: o[0] }), el('span', { class: 'dk-list__sub', text: o[2] })]),
							el('span', { class: P + '__qty-n', text: n(o[1]) + '개' })
						]);
						o.fresh = false;
						outs.appendChild(row);
					});
				}
			};
			ctl.render(false);
			push(slide, opener, ctl);
			st.open = ctl;
			hintNext();
		}

		/* ---------------- 출고 요청 sheet (drag the grabber down to close) */
		var scrim = el('div', { class: P + '__scrim', 'aria-hidden': 'true' });
		var sheet = el('div', { class: 'dk-drawer ' + P + '__sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': '출고 요청' });
		app.appendChild(scrim);
		app.appendChild(sheet);
		on(scrim, 'click', function () { closeSheet(); hintNext(); });
		on(sheet, 'keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); closeSheet(); hintNext(); } });
		var sh = {};
		function openSheet(it, opener) {
			sheet.textContent = '';
			var f = st.form = { it: it, wh: 0, qty: 1, partner: '' };
			var grab = el('span', { class: P + '__grab', 'aria-hidden': 'true' });
			var close = el('button', { class: 'dk-btn dk-btn--icon ' + P + '__close', type: 'button', 'aria-label': '닫기' }, [icon('close')]);
			on(close, 'click', function () { closeSheet(); hintNext(); });
			var whOpts = el('div', { class: P + '__opts', role: 'radiogroup', 'aria-label': '창고' });
			sh.wh = WH.map(function (w, i) {
				var input = el('input', { type: 'radio', name: name + '-wh', value: String(i) });
				input.checked = i === 0;
				input.disabled = !it.wh[i];
				on(input, 'change', function () { f.wh = i; check(); });
				whOpts.appendChild(el('label', { class: P + '__opt' }, [input, el('span', { text: w }), el('span', { class: P + '__opt-s', text: it.wh[i] ? n(it.wh[i]) + '개' : '0개, 요청할 수 없음' })]));
				return input;
			});
			var qty = el('input', { class: 'dk-input ' + P + '__qtyin', type: 'text', inputmode: 'numeric', value: '1', 'aria-label': '수량(개)' });
			var minus = el('button', { class: 'dk-btn dk-btn--icon', type: 'button', 'aria-label': '하나 빼기' }, [icon('minus')]);
			var plus = el('button', { class: 'dk-btn dk-btn--icon', type: 'button', 'aria-label': '하나 더하기' }, [icon('plus')]);
			on(minus, 'click', function () { setQty(f.qty - 1); });
			on(plus, 'click', function () { setQty(f.qty + 1); });
			on(qty, 'input', function () { f.qty = parseInt(qty.value.replace(/[^\d]/g, ''), 10) || 0; check(true); });
			function setQty(v) { f.qty = Math.max(0, v); qty.value = String(f.qty); check(); }
			var pOpts = el('div', { class: P + '__opts', role: 'radiogroup', 'aria-label': '거래처' });
			sh.partner = {};
			PARTNERS.forEach(function (p) {
				var input = el('input', { type: 'radio', name: name + '-p', value: p });
				on(input, 'change', function () { f.partner = p; check(); hintNext(); });
				sh.partner[p] = input;
				pOpts.appendChild(el('label', { class: P + '__opt' }, [input, el('span', { text: p })]));
			});
			var err = el('p', { class: 'dk-error', role: 'alert' });
			var send = el('button', { class: 'dk-btn dk-btn--primary dk-btn--block', type: 'button' }, [icon('send'), el('span', { text: '요청 보내기' })]);
			act(send, function () { submit(); });
			function check(quiet) {
				var msg = '';
				if (f.qty < 1) msg = '수량을 1개 이상 적어 주세요.';
				else if (f.qty > it.wh[f.wh]) msg = WH[f.wh] + '에는 ' + n(it.wh[f.wh]) + '개까지 있습니다.';
				qty.setAttribute('aria-invalid', msg ? 'true' : 'false');
				if (!quiet || msg !== err.textContent) err.textContent = msg;
				return msg;
			}
			function submit() {
				var msg = check() || (f.partner ? '' : '거래처를 골라 주세요.');
				err.textContent = msg;
				if (msg) { hintNext(); return; }
				request(f);
			}
			var body = el('div', { class: P + '__sbody' }, [
				el('div', { class: P + '__shead' }, [el('div', null, [el('p', { class: P + '__stitle', text: '출고 요청' }), el('p', { class: P + '__sub', text: it.name })]), close]),
				el('p', { class: P + '__sec', text: '창고' }), whOpts,
				el('p', { class: P + '__sec', text: '수량' }), el('div', { class: P + '__stepper' }, [minus, el('span', { class: P + '__qtywrap' }, [qty, el('span', { text: '개' })]), plus]),
				el('p', { class: P + '__sec', text: '거래처' }), pOpts, err
			]);
			sheet.appendChild(grab);
			sheet.appendChild(body);
			sheet.appendChild(el('div', { class: P + '__sfoot' }, [send]));
			sh.qty = qty; sh.send = send; sh.err = err; sh.opener = opener; sh.check = check;
			st.sheet = true;
			top().inert = true;
			tabbar.inert = true;
			scrim.classList.add('is-on');
			sheet.getBoundingClientRect();
			sheet.classList.add('is-open');
			if (live && opener && doc.activeElement === opener) close.focus({ preventScroll: true });
			grabDrag(grab);
			hintNext();
		}
		function closeSheet(instant, stay) {
			if (!st.sheet) return;
			st.sheet = false;
			top().inert = false;
			tabbar.inert = false;
			scrim.classList.remove('is-on');
			sheet.classList.remove('is-open');
			if (instant) sheet.textContent = '';
			if (!stay && sh.opener && sh.opener.isConnected && sheet.contains(doc.activeElement)) sh.opener.focus({ preventScroll: true });
		}
		function grabDrag(grab) {
			if (!live) return;
			on(grab, 'pointerdown', function (e) {
				if (e.button !== 0) return;
				var y0 = e.clientY, hgt = sheet.offsetHeight, last = [y0, e.timeStamp], prev = last, dy = 0;
				grab.setPointerCapture(e.pointerId);
				sheet.classList.add('is-drag');
				function move(ev) {
					prev = last; last = [ev.clientY, ev.timeStamp];
					var raw = ev.clientY - y0;
					dy = raw >= 0 ? raw : -Math.pow(-raw, 0.7);   // resist pulling past the top
					sheet.style.transform = 'translateY(' + dy + 'px)';
				}
				function up() {
					grab.removeEventListener('pointermove', move);
					grab.removeEventListener('pointerup', up);
					grab.removeEventListener('pointercancel', up);
					var v = (last[0] - prev[0]) / Math.max(1, last[1] - prev[1]);   // px/ms
					sheet.classList.remove('is-drag');
					sheet.style.transform = '';
					if (dy > hgt * 0.35 || v > 0.5) { closeSheet(); hintNext(); }
				}
				grab.addEventListener('pointermove', move);
				grab.addEventListener('pointerup', up);
				grab.addEventListener('pointercancel', up);
			});
		}

		/* ---------------- actions */
		function say(t) {
			if (!live) return;
			var f = top().querySelector('.' + P + '__foot');
			K.toast(app, t);
			toast.style.bottom = (tabbar.offsetHeight + (f && f.offsetHeight) + 8) + 'px';
		}
		function request(f) {
			var it = f.it;
			var r = { id: ++st.nid, item: it.id, qty: f.qty, wh: f.wh, partner: f.partner, time: '오늘 ' + c.clock(), status: 'req', by: '윤소율', mine: true, fresh: true };
			st.reqs.unshift(r);
			it.wh[f.wh] -= f.qty;
			st.last = r.id;
			closeSheet(false, true);
			if (st.open && st.open.it === it) st.open.render(true);
			renderList();
			renderBadge(r);
			say('출고 요청을 보냈습니다. 창고에서 확인하면 알려 드립니다.');
			if (live) dk.emit('request', { id: r.id, item: it.name, qty: r.qty, partner: r.partner });
			if (c.onRequest) c.onRequest(r);
			hintNext();
		}
		function setStatus(r, s) {
			r.status = s;
			var it = item(r.item);
			if (s === 'out') { it.outs.unshift([r.partner, r.qty, '오늘']); it.outs[0].fresh = true; }
			if (st.open) st.open.render(false);
			renderList();
			if (st.tab === 'reqs') renderReqs(); else if (r.mine) renderBadge(r);
			if (r.mine) notify(s === 'prep' ? '창고에서 준비를 시작했습니다' : '출고되었습니다', it.name + ' ' + n(r.qty) + '개, ' + r.partner);
			if (live) dk.emit('status', { id: r.id, status: s });
			hintNext();
		}
		// notification banner dropping from the top of the screen
		var banner = el('div', { class: P + '__banner', role: 'status', 'aria-live': 'polite' });
		app.appendChild(banner);
		function notify(title, text) {
			if (!live) return;
			banner.textContent = '';
			banner.appendChild(el('span', { class: P + '__banner-i', 'aria-hidden': 'true' }, [icon('box')]));
			banner.appendChild(el('span', { class: P + '__banner-t' }, [el('strong', { text: '창고 알림 ' }), el('span', { text: title + '. ' + text })]));
			banner.classList.add('is-on');
			clearTimeout(banner._t);
			banner._t = setTimeout(function () { banner.classList.remove('is-on'); }, 3600);
		}
		// [바코드 찍기]: a label passes under the viewfinder, the line finds it, 보온재 2m opens
		var cam = null;
		function scan() {
			if (st.busy || !live) return Promise.resolve();
			var target = item('insul');
			if (dk.reduced || !window.gsap) { closeAll(true); openItem(target, scanBtn); say('바코드를 읽었습니다: 보온재 2m'); return Promise.resolve(); }
			st.busy = true;
			if (!cam) {
				var lab = el('div', { class: P + '__cam-label' });
				lab.innerHTML = LABEL;
				cam = el('div', { class: P + '__cam', 'aria-hidden': 'true' }, [
					el('span', { class: P + '__cam-bg' }), lab, el('span', { class: P + '__cam-frame' }), el('span', { class: P + '__cam-line' }),
					el('p', { class: P + '__cam-t', text: '바코드를 네모 안에 맞춰 주세요' })
				]);
				app.appendChild(cam);
			}
			var lab2 = cam.children[1], frame = cam.children[2], line = cam.children[3], txt = cam.children[4];
			txt.textContent = '바코드를 네모 안에 맞춰 주세요';
			cam.classList.remove('is-found');
			cam.classList.add('is-on');
			dk.set([lab2, line, cam], { clearProps: 'all' });
			dk.fromTo(cam, { opacity: 0 }, { opacity: 1, duration: 0.15, ease: 'out' });
			dk.fromTo(lab2, { y: 140, rotation: -6 }, { y: 0, rotation: -2, duration: 0.7, ease: 'out' });
			dk.fromTo(line, { y: 0, opacity: 0 }, { y: frame.offsetHeight - 2, opacity: 1, duration: 0.8, ease: 'inOut', delay: 0.35 });
			return dk.wait(1150).then(function () {
				cam.classList.add('is-found');
				txt.textContent = '읽었습니다: 보온재 2m';
				return dk.wait(450);
			}).then(function () {
				dk.to(cam, { opacity: 0, duration: 0.15, ease: 'out' });
				closeAll(true);
				if (st.q) { st.q = ''; q.value = ''; renderList(); }
				openItem(target, scanBtn);
				return dk.wait(160);
			}).then(function () {
				cam.classList.remove('is-on');
				st.busy = false;
				hintNext();
			});
		}

		/* ---------------- hint */
		function hintNext() {
			if (!live || c.quiet()) return;
			var t = nextTarget();
			dk.hint(t);
			if (t) { var v = t.closest('.' + P + '__view, .' + P + '__sbody'); if (v) reveal(v, t); }
			var r = t && c.full && t.getBoundingClientRect(), vh = window.innerHeight;
			if (r && r.bottom > vh && r.top < vh + 240) t.scrollIntoView({ block: 'nearest', behavior: dk.reduced ? 'auto' : 'smooth' });
		}
		function nextTarget() {
			if (st.busy) return null;
			if (st.sheet) {
				if (sh.check(true)) return sh.qty;
				if (!st.form.partner) return sh.partner[PARTNERS[0]].parentNode;
				return sh.send;
			}
			var mine = null;
			st.reqs.forEach(function (r) { if (r.id === st.last) mine = r; });
			if (api.layers.length) {
				var ctl = api.layers[api.layers.length - 1].ctl;
				if (mine && ctl.it.id === mine.item) return st.tab === 'reqs' ? null : api.tabs.reqs;
				return ctl.primary;
			}
			if (st.tab === 'reqs') {
				if (!mine) return api.tabs.stock;
				var card = reqList.querySelector('[data-id="' + mine.id + '"]');
				return mine.status === 'out' ? (api.restartBtn || api.tabs.stock) : c.desk ? card : null;
			}
			if (mine) return api.tabs.reqs;
			if (!list.firstChild) return empty.querySelector('button');
			var ball = list.querySelector('[data-id="ball"]');
			return ball || list.firstChild;
		}
		function focusNext() {
			var t = nextTarget();
			if (t && t.tagName === 'LABEL') t = t.querySelector('input');
			if (t && t.focus) t.focus({ preventScroll: true });
		}
		function reveal(v, t, instant) {
			var vr = v.getBoundingClientRect(), tr = t.getBoundingClientRect(), d = 0;
			if (tr.bottom > vr.bottom - 12) d = tr.bottom - vr.bottom + 12;
			else if (tr.top < vr.top + 8) d = tr.top - vr.top - 8;
			if (d) v.scrollTo({ top: v.scrollTop + d, behavior: live && !dk.reduced && !instant ? 'smooth' : 'auto' });
		}

		/* ---------------- the autoplay's finger */
		function tap(step, t) {
			var ar = app.getBoundingClientRect(), r = t.getBoundingClientRect();
			touch.style.left = (r.left - ar.left + r.width / 2 - 20) + 'px';
			touch.style.top = (r.top - ar.top + r.height / 2 - 20) + 'px';
			dk.fromTo(touch, { opacity: 0, scale: 1.35 }, { opacity: 1, scale: 1, duration: 0.2, ease: 'out' });
			return step.wait(200).then(function () { t.classList.add('is-pressed'); return step.wait(130); }).then(function () {
				t.classList.remove('is-pressed');
				dk.to(touch, { opacity: 0, duration: 0.15, ease: 'out' });
			});
		}
		function type(step, input, text, after) {
			var i = 0;
			input.classList.add('is-typing');
			api.typing = { input: input, text: text, after: after };
			function next() {
				if (i >= text.length) { input.classList.remove('is-typing'); api.typing = null; return Promise.resolve(); }
				i += 1;
				input.value = text.slice(0, i);
				if (after) after(input.value);
				return step.wait(110).then(next);
			}
			return next();
		}
		function untouch() {
			if (api.typing) { api.typing.input.value = api.typing.text; if (api.typing.after) api.typing.after(api.typing.text); api.typing = null; }
			if (window.gsap) window.gsap.killTweensOf(touch);
			touch.style.opacity = '0';
			[].forEach.call(app.querySelectorAll('.is-pressed, .is-typing'), function (x) { x.classList.remove('is-pressed', 'is-typing'); });
		}

		app.appendChild(touch);
		app.appendChild(toast);
		api.item = item;
		api.renderList = renderList;
		api.renderReqs = renderReqs;
		api.showTab = showTab;
		api.openItem = openItem;
		api.openSheet = openSheet;
		api.setStatus = setStatus;
		api.hintNext = hintNext; api.focusNext = focusNext;
		api.tap = tap; api.type = type; api.untouch = untouch; api.reveal = reveal;
		api.sh = sh;
		api.el = { q: q, list: list, listView: listView };
		api.top = function () { return api.layers.length ? api.layers[api.layers.length - 1].ctl : null; };
		renderList();
		renderBadge();
		showTab(st.tab);
		return api;
	}

	/* ------------------------------------------------------------ warehouse window (pair / full) */
	function createDesk(host, st, dk, full, restart) {
		var w = K.win(host, { title: '창고 출고 요청함' });
		if (full) {
			var again = el('button', { class: 'dk-btn ' + P + '__restart', type: 'button', text: '처음부터 다시' });
			dk.on(again, 'click', function () { restart(again); });
			w.tools.appendChild(again);
		}
		var tbody = el('tbody');
		var table = el('table', { class: 'dk-table ' + P + '__table' }, [
			el('caption', { class: 'visually-hidden', text: '들어온 출고 요청 (예시)' }),
			el('thead', null, [el('tr', null, [['요청', 'c-t'], ['품목', 'c-i'], ['수량', 'num'], ['거래처', 'c-p'], ['상태', ''], ['할 일', '']].map(function (h) {
				return el('th', { scope: 'col', class: h[1] === 'num' ? 'num' : h[1] ? P + '__' + h[1] : null, text: h[0] });
			}))]),
			tbody
		]);
		var note = el('p', { class: P + '__onote', text: '휴대폰에서 보낸 출고 요청이 여기로 들어옵니다. 준비와 출고를 누르면 휴대폰에 알림이 갑니다.' });
		w.body.appendChild(el('div', { class: P + '__obody' }, [el('div', { class: 'dk-table-wrap ' + P + '__twrap' }, [table]), note]));
		var api = { win: w.win, link: null, buttons: {} };
		function render(freshId) {
			tbody.textContent = '';
			api.buttons = {};
			st.reqs.forEach(function (r) {
				var it = st.items.filter(function (x) { return x.id === r.item; })[0], s = STATUS[r.status];
				var act = null;
				if (r.status !== 'out') {
					act = el('button', { class: 'dk-btn ' + P + '__act', type: 'button', text: r.status === 'req' ? '준비 시작' : '출고 처리' });
					act.setAttribute('aria-label', it.name + ' ' + r.qty + '개 ' + act.textContent);
					dk.on(act, 'click', function (e) { api.onAct(r, e.detail === 0 && doc.activeElement === e.currentTarget); });
					api.buttons[r.id] = act;
				}
				var tr = el('tr', { dataset: { id: String(r.id) } }, [
					el('td', { class: P + '__c-t', text: r.time.replace('오늘 ', '') }), el('td', { class: P + '__c-i', text: it.name }), el('td', { class: 'num', text: n(r.qty) + '개' }),
					el('td', { class: P + '__c-p', text: r.partner }), el('td', null, [K.chip(s[0], s[1])]), el('td', null, [act || el('span', { class: 'dk-muted', text: '끝' })])
				]);
				if (r.id === freshId && !dk.reduced) { tr.classList.add('dk-row--new'); setTimeout(function () { tr.classList.remove('dk-row--new'); }, 1300); }
				tbody.appendChild(tr);
			});
		}
		api.render = render;
		render();
		return api;
	}

	/* ------------------------------------------------------------ poster */
	function poster(root) {
		var wrap = el('div', { class: P + ' ' + P + '--poster', inert: '' });
		root.appendChild(wrap);
		var col = el('div', { class: P + '__phonecol' });
		wrap.appendChild(col);
		var st = { items: seed(), reqs: seedReqs(), tab: 'stock', q: '', unseen: {}, nid: 10 };
		createApp({ host: col, dk: null, st: st, frame: true, fit: false, clock: function () { return '14:20'; }, quiet: function () { return true; } });
		var h = root.getBoundingClientRect().height || 250;
		col.style.transform = 'translateX(-50%) scale(' + Math.min(1, Math.max(0.6, (h - 24) / 380)).toFixed(3) + ')';
	}

	/* ------------------------------------------------------------ mount */
	function mount(root, opts) {
		var dk = opts.dk, mode = opts.mode === 'pair' || opts.mode === 'full' ? opts.mode : 'mini';
		var bare = opts.frame === false;
		if (bare) mode = 'mini';
		var st = { items: seed(), reqs: seedReqs(), tab: 'stock', q: '', unseen: {}, nid: 10, last: 0 };
		var min = 14 * 60 + 17;
		var clock = function () { min += 3; return Math.floor(min / 60) + ':' + ('0' + min % 60).slice(-2); };
		var lapOn = true, slot = root.parentNode;
		var restart = function (b) { if (REF && doc.activeElement === b) REF.add(slot); dk.restart(); };
		var wrap = el('div', { class: P + ' ' + P + '--' + (bare ? 'bare' : mode) + (mode === 'full' ? ' dk-free' : '') });
		root.appendChild(wrap);
		var col = el('div', { class: P + '__phonecol' });
		wrap.appendChild(col);
		var desk = null, link = null;
		if (mode !== 'mini') {
			link = el('div', { class: P + '__link', 'aria-hidden': 'true' }, [el('span', { class: P + '__link-dot' })]);
			wrap.appendChild(link);
			var dc = el('div', { class: P + '__deskcol' });
			wrap.appendChild(dc);
			desk = createDesk(dc, st, dk, mode === 'full', restart);
		}
		function travel(back) {
			if (!link || dk.reduced || !window.gsap || !link.offsetWidth) return dk.wait(desk ? 450 : 0);
			var dot = link.firstChild, wpx = link.offsetWidth - 12;
			dk.fromTo(dot, { x: back ? wpx : 0, opacity: 1 }, { x: back ? 0 : wpx, duration: 0.45, ease: 'inOut' });
			dk.to(dot, { opacity: 0, duration: 0.15, delay: 0.45 });
			return dk.wait(450);
		}
		var app = createApp({
			host: col, dk: dk, st: st, frame: !bare, width: mode === 'mini' ? null : 300, clock: clock, desk: !!desk, restart: restart, full: mode === 'full', h: mode === 'full' ? 'h2' : 'h3',
			quiet: function () { return lapOn; },
			onRequest: function (r) {
				if (desk) {
					travel(false).then(function () {
						desk.render(r.id);
						hint();
						var b = desk.buttons[r.id];   // the next step is in the warehouse window: make sure it is on screen
						if (b && !st.sheet) b.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: dk.reduced ? 'auto' : 'smooth' });
					});
					return;
				}
				// no warehouse on screen: the warehouse answers by itself
				dk.wait(2400).then(function () { app.setStatus(r, 'prep'); return dk.wait(4200); }).then(function () { app.setStatus(r, 'out'); });
			}
		});
		if (desk) {
			desk.onAct = function (r, had) {
				var next = r.status === 'req' ? 'prep' : 'out';
				r.status = next;
				desk.render();
				if (had && desk.buttons[r.id]) desk.buttons[r.id].focus({ preventScroll: true });
				travel(true).then(function () { app.setStatus(r, next); hint(); if (had && !desk.buttons[r.id]) app.focusNext(); });
			};
		}
		function hint() {
			if (lapOn) return;
			var mine = null;
			st.reqs.forEach(function (r) { if (r.id === st.last) mine = r; });
			if (desk && mine && mine.status !== 'out' && desk.buttons[mine.id] && !st.sheet) { dk.hint(desk.buttons[mine.id]); return; }
			app.hintNext();
		}
		var status = el('div', { class: P + '__status' });
		if (opts.pause === false) { /* the host shows its own pause control: ours stays detached */ }
		else if (bare) { var pad = parseFloat(getComputedStyle(root.parentNode).paddingTop) || 0; status.classList.add(pad >= 40 ? P + '__status--up' : P + '__status--in'); col.appendChild(status); }
		else app.screen.appendChild(status);
		if (REF && REF.has(slot)) { REF.delete(slot); app.tabs[st.tab].focus({ preventScroll: true }); }

		var E = app.el;
		function endState() {   // where the first lap stops: 볼밸브 20A, sheet open, 20개, 새길설비
			st.q = LAP.q; E.q.value = LAP.q; app.renderList();
			app.openItem(app.item(LAP.item), null);
			app.openSheet(app.item(LAP.item), null);
			app.sh.qty.value = LAP.qty; st.form.qty = +LAP.qty; app.sh.check(true);
			app.sh.partner[LAP.partner].checked = true; st.form.partner = LAP.partner;
		}
		function stop(reason) {
			lapOn = false;
			app.untouch();
			if (reason === 'reduced') endState();
			hint();
		}
		if (opts.auto === false) { lapOn = false; hint(); }
		else {
			dk.auto(async function (step) {
				await step.wait(900);
				await app.tap(step, E.q);
				await app.type(step, E.q, LAP.q, function (v) { st.q = v; app.renderList(); });
				await step.wait(600);
				var row = E.list.querySelector('[data-id="' + LAP.item + '"]');
				await app.tap(step, row); app.openItem(app.item(LAP.item), null);
				await step.wait(1500);
				await app.tap(step, app.top().primary); app.openSheet(app.item(LAP.item), null);
				await step.wait(700);
				await app.tap(step, app.sh.qty);
				await app.type(step, app.sh.qty, LAP.qty, function (v) { st.form.qty = parseInt(v, 10) || 0; app.sh.check(true); });
				await step.wait(350);
				var opt = app.sh.partner[LAP.partner];
				await app.tap(step, opt.parentNode); opt.checked = true; st.form.partner = LAP.partner;
				await step.wait(500);
			}, { controls: status, onStop: stop });
		}
		return { destroy: function () {} };
	}

	S.demos.register('stock-app', {
		title: '재고 조회 앱',
		learn: '밖에서도 창고별 재고를 보고 출고를 요청하는 모습',
		poster: poster,
		mount: mount
	});
})();
