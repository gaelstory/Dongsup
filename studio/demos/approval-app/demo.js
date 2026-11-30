/* 손덜 데모 approval-app: 결재 요청 앱 (PLAN-v2.md 5.9).
	 One app, two roles. 직원 (장태오): 내 요청, 새 요청 (종류, 금액, 사유, 영수증 사진), 요청 상세 with its timeline.
	 팀장 (김서윤): 승인 대기, 처리함, 상세 with [반려] (a reason is required) and [승인].
	 Mini: one phone with a role switch on top, starting as 팀장 with three requests waiting. Full: the two phones side by
	 side (one phone again when the space is narrower than two phones). Every name and amount is invented (예시).
	 mount opts: mode mini | pair | full, frame:false (use the host's phone screen), auto:false (skip the first lap).
	 Events: request, decide. Selectors: .dm-approval-app only. */
(function () {
	'use strict';
	var S = window.Sondeol;
	if (!S || !S.demos || !S.dk) return;
	var K = S.dk, el = K.el, doc = document, P = 'dm-approval-app', uid = 0;
	var MARK = window.WeakMap ? new WeakMap() : null;   // slot -> 'focus' (restarted from the keyboard) or 'resize'

	/* ------------------------------------------------------------ data (예시) */
	var ME = '장태오', LEAD = '김서윤';
	var KINDS = [['mat', '자재 구입'], ['trip', '출장비'], ['meal', '식대']];
	var STATUS = { wait: ['대기', 'warn'], ok: ['승인', 'ok'], no: ['반려', 'danger'] };
	var NEW = { kind: 'mat', amount: '96,000', reason: '실리콘 12개' };
	function kind(k) { for (var i = 0; i < KINDS.length; i++) if (KINDS[i][0] === k) return KINDS[i][1]; return ''; }
	function seed() {
		return [
			{ id: 1, who: '정민재', kind: 'mat', amount: 184000, reason: '보온재 20개', time: '11:20', status: 'wait', receipt: true, log: [['요청함', '11:20']] },
			{ id: 2, who: '강예은', kind: 'trip', amount: 62000, reason: '수원 현장 왕복', time: '12:05', status: 'wait', receipt: true, log: [['요청함', '12:05']] },
			{ id: 3, who: '조우진', kind: 'meal', amount: 48000, reason: '야간 작업 4명', time: '13:40', status: 'wait', receipt: true, log: [['요청함', '13:40']] },
			{ id: 4, who: ME, kind: 'meal', amount: 36000, reason: '현장 점심 3명', time: '11월 26일', status: 'ok', receipt: true, log: [['요청함', '11월 26일 12:40'], ['팀장 승인', '11월 26일 13:05']] },
			{ id: 5, who: ME, kind: 'trip', amount: 54000, reason: '안산 현장 왕복', time: '11월 24일', status: 'no', receipt: true, note: '영수증이 흐려서 다시 올려 주세요', log: [['요청함', '11월 24일 09:10'], ['반려', '11월 24일 10:02']] }
		];
	}
	function won(v) { return K.won(v); }
	function josa(word, a, b) { var c = word.charCodeAt(word.length - 1) - 0xAC00; return c >= 0 && c < 11172 && c % 28 ? a : b; }
	function ro(word) { var c = (word.charCodeAt(word.length - 1) - 0xAC00) % 28; return word + (c > 0 && c !== 8 ? '으로' : '로'); }

	/* ------------------------------------------------------------ drawing helpers */
	var IC = {
		back: '<path d="M15 5.5 8.5 12l6.5 6.5"/>',
		inbox: '<path d="M4 13.5 6.5 5.5h11l2.5 8v5H4z"/><path d="M4 13.5h4.5l1.5 2.5h4l1.5-2.5H20"/>',
		plus: '<rect x="4.5" y="4.5" width="15" height="15" rx="4"/><path d="M12 8.5v7M8.5 12h7"/>',
		list: '<path d="M8.5 7h10M8.5 12h10M8.5 17h10"/><circle cx="5" cy="7" r=".9"/><circle cx="5" cy="12" r=".9"/><circle cx="5" cy="17" r=".9"/>',
		done: '<circle cx="12" cy="12" r="8"/><path d="m8.6 12.2 2.4 2.4 4.5-4.8"/>',
		camera: '<path d="M4.5 8.5h3.2l1.5-2.5h5.6l1.5 2.5h3.2v10h-15z"/><circle cx="12" cy="13.2" r="3.1"/>',
		bell: '<path d="M7 16.5V11a5 5 0 0 1 10 0v5.5l1.5 1.5h-13z"/><path d="M10.5 20h3"/>'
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
	// a paper receipt (drawing): shop line, item lines, the total
	function receipt(amount) {
		var d = doc.createElement('div');
		d.innerHTML = '<svg class="' + P + '__rc" viewBox="0 0 120 150" aria-hidden="true" focusable="false">' +
			'<path class="r-paper" d="M10 4h100v136l-8-5-8 5-8-5-8 5-8-5-8 5-8-5-8 5-8-5-8 5-8-5-8 5z"/>' +
			'<text class="r-t" x="60" y="22" text-anchor="middle">영수증</text>' +
			'<path class="r-line" d="M22 36h76M22 52h52M22 64h40M22 76h56M22 88h34"/>' +
			'<path class="r-rule" d="M22 104h76"/>' +
			'<text class="r-sum" x="98" y="122" text-anchor="end">' + K.num(amount) + '</text></svg>';
		return d.firstChild;
	}

	/* ------------------------------------------------------------ one role inside a phone */
	// c: { app (element), role 'emp'|'lead', st, dk|null, ctx (shared: clock, changed(), next(), say()) }
	function createRole(c) {
		var dk = c.dk, st = c.st, live = !!dk, role = c.role, name = P + '-' + (++uid);
		var on = function (t, type, fn) { if (live) dk.on(t, type, fn); };
		// keyboard clicks (detail 0) pass had=true, so the action can move focus to the next step
		var act = function (b, fn) { on(b, 'click', function (e) { fn(e.detail === 0 && doc.activeElement === b); }); };
		var layer = el('div', { class: P + '__role', dataset: { role: role } });
		var stack = el('div', { class: P + '__stack' });
		layer.appendChild(stack);
		var api = { el: layer, role: role, layers: [], tabs: {}, tab: role === 'emp' ? 'mine' : 'wait' };

		function tabRoot(key, title) {
			var s = el('section', { class: P + '__screen', 'aria-label': title, hidden: key !== api.tab });
			stack.appendChild(s);
			return s;
		}
		function largeHead(title, sub) { return el('div', { class: P + '__lhead' }, [el(c.ctx.h || 'h3', { class: P + '__ltitle', text: title }), sub]); }
		function view(children) { return el('div', { class: 'dk-phone__view ' + P + '__view' }, children); }
		function foot(children) { return el('div', { class: P + '__foot' }, children); }
		function avatar(who) { return el('span', { class: P + '__av', 'aria-hidden': 'true', text: who.charAt(0) }); }
		function row(r, extra) {
			var s = STATUS[r.status];
			var b = el('button', { class: 'dk-list__item ' + P + '__row', type: 'button', dataset: { id: String(r.id) } }, [
				role === 'lead' ? avatar(r.who) : null,
				el('span', { class: 'dk-list__main' }, [
					el('span', { class: 'dk-list__title', text: role === 'lead' ? r.who : kind(r.kind) }),
					el('span', { class: 'dk-list__sub', text: role === 'lead' ? kind(r.kind) + ', ' + r.reason : r.reason + ', ' + r.time })
				]),
				el('span', { class: P + '__amt' }, [el('span', { class: P + '__amt-n', text: won(r.amount) }), extra === 'status' || r.status !== 'wait' || role === 'emp' ? K.chip(s[0], s[1]) : null])
			]);
			if (r.fresh && r.fresh[role]) { b.classList.add('is-fresh'); r.fresh[role] = false; }
			on(b, 'click', function () { openDetail(r, b); });
			return b;
		}

		/* ---------------- tab roots */
		var roots = {}, renders = {};
		if (role === 'lead') {
			var waitSub = el('p', { class: P + '__sub' }), waitList = el('div', { class: 'dk-list ' + P + '__list' }), waitEmpty = el('p', { class: P + '__empty', text: '기다리는 결재가 없습니다.' });
			roots.wait = tabRoot('wait', '승인 대기');
			roots.wait.appendChild(largeHead('승인 대기', waitSub));
			roots.wait.appendChild(view([waitList, waitEmpty]));
			renders.wait = function () {
				var w = st.reqs.filter(function (r) { return r.status === 'wait'; });
				waitList.textContent = '';
				w.forEach(function (r) { waitList.appendChild(row(r)); });
				waitEmpty.hidden = w.length > 0;
				waitSub.textContent = w.length + '건, 합계 ' + won(w.reduce(function (a, r) { return a + r.amount; }, 0));
				api.waitList = waitList;
			};
			var doneList = el('div', { class: 'dk-list ' + P + '__list' }), doneSub = el('p', { class: P + '__sub' });
			roots.done = tabRoot('done', '처리함');
			roots.done.appendChild(largeHead('처리함', doneSub));
			roots.done.appendChild(view([doneList]));
			renders.done = function () {
				var d = st.reqs.filter(function (r) { return r.decidedToday; });
				doneList.textContent = '';
				d.forEach(function (r) { doneList.appendChild(row(r, 'status')); });
				doneSub.textContent = '오늘 ' + d.length + '건';
			};
		} else {
			var mineSub = el('p', { class: P + '__sub' }), mineList = el('div', { class: 'dk-list ' + P + '__list' });
			roots.mine = tabRoot('mine', '내 요청');
			roots.mine.appendChild(largeHead('내 요청', mineSub));
			roots.mine.appendChild(view([mineList]));
			renders.mine = function () {
				var m = st.reqs.filter(function (r) { return r.who === ME; });
				mineList.textContent = '';
				m.forEach(function (r) { mineList.appendChild(row(r)); });
				mineSub.textContent = '대기 ' + m.filter(function (r) { return r.status === 'wait'; }).length + '건';
				api.mineList = mineList;
			};
			/* 새 요청 form */
			roots.form = tabRoot('form', '새 요청');
			var f = st.form;
			var kinds = el('div', { class: P + '__opts', role: 'radiogroup', 'aria-label': '종류' });
			api.kind = {};
			KINDS.forEach(function (k) {
				var i = el('input', { type: 'radio', name: name + '-k', value: k[0] });
				on(i, 'change', function () { f.kind = k[0]; c.ctx.next(); });
				api.kind[k[0]] = i;
				kinds.appendChild(el('label', { class: P + '__opt' }, [i, el('span', { text: k[1] })]));
			});
			var amount = el('input', { class: 'dk-input ' + P + '__money', type: 'text', inputmode: 'numeric', autocomplete: 'off', placeholder: '0' });
			var reason = el('input', { class: 'dk-input', type: 'text', autocomplete: 'off', placeholder: '무엇에 썼는지' });
			var amountErr = el('p', { class: 'dk-error', hidden: true, text: '금액을 적어 주세요' });
			var reasonErr = el('p', { class: 'dk-error', hidden: true, text: '사유를 적어 주세요' });
			var shot = el('div', { class: P + '__shot', 'aria-hidden': 'true' });
			var shotT = el('p', { class: P + '__shot-t' });
			var camBtn = el('button', { class: 'dk-btn ' + P + '__cam-btn', type: 'button' }, [icon('camera'), el('span', { text: '사진 찍기' })]);
			var post = el('button', { class: 'dk-btn dk-btn--primary dk-btn--block', type: 'button', text: '결재 올리기' });
			on(amount, 'input', function () {
				var v = amount.value.replace(/[^\d]/g, '').slice(0, 9);
				amount.value = v ? K.num(+v) : '';
				f.amount = amount.value;
				if (v) { amountErr.hidden = true; amount.removeAttribute('aria-invalid'); }
			});
			on(reason, 'input', function () { f.reason = reason.value; if (reason.value.trim()) { reasonErr.hidden = true; reason.removeAttribute('aria-invalid'); } });
			on(amount, 'change', function () { c.ctx.next(); });
			on(reason, 'change', function () { c.ctx.next(); });
			on(camBtn, 'click', function () { snap(); });
			act(post, function (had) { submit(had); });
			var formView = view([
				el('div', { class: 'dk-field ' + P + '__field' }, [el('span', { class: 'dk-label', 'aria-hidden': 'true', text: '종류' }), kinds]),
				el('label', { class: 'dk-field ' + P + '__field' }, [el('span', { class: 'dk-label', text: '금액' }), el('span', { class: P + '__moneywrap' }, [amount, el('span', { text: '원' })]), amountErr]),
				el('label', { class: 'dk-field ' + P + '__field' }, [el('span', { class: 'dk-label', text: '사유' }), reason, reasonErr]),
				el('div', { class: 'dk-field ' + P + '__field' }, [el('span', { class: 'dk-label', text: '영수증' }), el('div', { class: P + '__photo' }, [shot, el('div', { class: P + '__photo-r' }, [shotT, camBtn])])])
			]);
			roots.form.appendChild(el('div', { class: P + '__nav' }, [el('span'), el(c.ctx.h || 'h3', { class: P + '__ntitle', text: '새 요청' }), el('span')]));
			roots.form.appendChild(formView);
			roots.form.appendChild(foot([post]));
			renders.form = function () {
				KINDS.forEach(function (k) { api.kind[k[0]].checked = f.kind === k[0]; });
				amount.value = f.amount; reason.value = f.reason;
				shot.textContent = '';
				if (f.receipt) { shot.appendChild(receipt(+String(f.amount).replace(/[^\d]/g, '') || 0)); shot.classList.add('has-photo'); shotT.textContent = '영수증 1장'; camBtn.lastChild.textContent = '다시 찍기'; }
				else { shot.classList.remove('has-photo'); shotT.textContent = '사진 없음'; camBtn.lastChild.textContent = '사진 찍기'; }
			};
			api.f = { amount: amount, reason: reason, camBtn: camBtn, post: post, view: formView, shot: shot };
			var submit = function (had) {
				var a = +String(f.amount).replace(/[^\d]/g, '');
				amountErr.hidden = a > 0; reasonErr.hidden = !!f.reason.trim();
				if (!(a > 0)) amount.setAttribute('aria-invalid', 'true');
				if (!f.reason.trim()) reason.setAttribute('aria-invalid', 'true');
				if (!(a > 0) || !f.reason.trim()) { c.ctx.next(); return; }
				var t = c.ctx.clock();
				var r = { id: ++st.nid, who: ME, kind: f.kind, amount: a, reason: f.reason.trim(), time: t, status: 'wait', receipt: f.receipt, log: [['요청함', t]], fresh: { emp: true, lead: true }, mine: true };
				st.reqs.unshift(r);
				st.last = r.id;
				st.form.amount = ''; st.form.reason = ''; st.form.receipt = false; st.form.kind = 'mat';
				c.ctx.say(api, '결재를 올렸습니다. ' + LEAD + ' 팀장에게 알림이 갑니다.');
				c.ctx.changed({ type: 'request', req: r, from: api });
				showTab('mine');
				openDetail(r, null);
				if (had) c.ctx.focus();
			};
			api.submit = submit;
			// [사진 찍기] for the receipt: a soft flash, then the paper lands in the slot
			var snap = function () {
				if (st.busy || !live) return Promise.resolve();
				f.receipt = true;
				if (dk.reduced || !window.gsap) { renders.form(); c.ctx.next(); return Promise.resolve(); }
				st.busy = true;
				var flash = el('span', { class: P + '__flash', 'aria-hidden': 'true' });
				c.app.appendChild(flash);
				dk.fromTo(flash, { opacity: 0.8 }, { opacity: 0, duration: 0.35, ease: 'out' });
				renders.form();
				dk.fromTo(shot.firstChild, { scale: 1.6, rotation: -8, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 0.45, ease: 'drawer' });
				return dk.wait(460).then(function () { flash.remove(); st.busy = false; c.ctx.next(); });
			};
			api.snap = snap;
		}

		/* ---------------- tab bar */
		var tabbar = el('nav', { class: 'dk-tabbar', 'aria-label': (role === 'lead' ? '팀장' : '직원') + ' 메뉴' });
		var tdef = role === 'lead' ? [['wait', '승인 대기', 'inbox'], ['done', '처리함', 'done']] : [['mine', '내 요청', 'list'], ['form', '새 요청', 'plus']];
		tdef.forEach(function (t) {
			var b = el('button', { class: 'dk-tabbar__item', type: 'button' }, [icon(t[2]), el('span', { text: t[1] })]);
			on(b, 'click', function () { showTab(t[0], true); });
			api.tabs[t[0]] = b;
			tabbar.appendChild(b);
		});
		layer.appendChild(tabbar);
		function showTab(key, user) {
			closeSheet(true);
			closeAll(true);
			api.tab = key;
			Object.keys(roots).forEach(function (k) { roots[k].hidden = k !== key; });
			Object.keys(api.tabs).forEach(function (k) { if (k === key) api.tabs[k].setAttribute('aria-current', 'page'); else api.tabs[k].removeAttribute('aria-current'); });
			renders[key]();
			if (user) c.ctx.next();
		}

		/* ---------------- pushed detail + edge swipe */
		function top() { return api.layers.length ? api.layers[api.layers.length - 1].el : roots[api.tab]; }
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
				if (e.button !== 0 || top() !== slide || api.sheet) return;
				var under = api.layers.length > 1 ? api.layers[api.layers.length - 2].el : roots[api.tab];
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
					var end = dx + v / 1000 * 0.998 / (1 - 0.998);
					slide.classList.remove('is-drag'); under.classList.remove('is-drag');
					slide.style.transform = ''; under.style.transform = '';
					if (end > w / 2) { pop(); c.ctx.next(); }
				}
				edge.addEventListener('pointermove', move);
				edge.addEventListener('pointerup', up);
				edge.addEventListener('pointercancel', up);
			});
		}
		function timeline(r) {
			var ol = el('ol', { class: P + '__tl', 'aria-label': '진행 기록' });
			r.log.forEach(function (x, i) {
				var tone = x[0] === '반려' ? ' is-no' : x[0] === '팀장 승인' ? ' is-ok' : '';
				var li = el('li', { class: 'is-done' + tone + (r.newLog === i ? ' is-fresh' : '') }, [el('span', { class: P + '__tl-dot', 'aria-hidden': 'true' }),
					el('span', { class: P + '__tl-t', text: x[0] }), el('span', { class: P + '__tl-time', text: x[1] })]);
				if (x[2]) li.appendChild(el('span', { class: P + '__tl-note', text: '사유: ' + x[2] }));
				ol.appendChild(li);
			});
			if (r.newLog != null && role === 'emp' && !layer.hidden) r.newLog = null;
			if (r.status === 'wait') ol.appendChild(el('li', { class: 'is-wait' }, [el('span', { class: P + '__tl-dot', 'aria-hidden': 'true' }), el('span', { class: P + '__tl-t', text: LEAD + ' 팀장 확인 대기' })]));
			return ol;
		}
		function openDetail(r, opener) {
			var slide = el('section', { class: 'dk-slide ' + P + '__screen', 'aria-label': kind(r.kind) + ' ' + won(r.amount) + ' 상세' });
			var backLabel = role === 'lead' ? (api.tab === 'wait' ? '승인 대기' : '처리함') : '내 요청';
			var back = el('button', { class: P + '__back', type: 'button', 'aria-label': ro(backLabel) + ' 돌아가기' }, [icon('back'), el('span', { text: backLabel })]);
			on(back, 'click', function () { pop(); c.ctx.next(); });
			var body = el('div', { class: P + '__dbody' });
			var ft = foot([]);
			slide.appendChild(el('div', { class: P + '__nav' }, [back, el(c.ctx.h || 'h3', { class: P + '__ntitle', text: role === 'lead' ? r.who : kind(r.kind), tabindex: '-1' }), el('span')]));
			slide.appendChild(view([body]));
			slide.appendChild(ft);
			var ctl = { req: r, body: body, foot: ft };
			ctl.render = function () {
				var s = STATUS[r.status];
				body.textContent = ''; ft.textContent = '';
				ctl.primary = null; ctl.reject = null;
				body.appendChild(el('div', { class: P + '__who' }, [avatar(r.who), el('div', null, [el('p', { class: P + '__who-n', text: r.who }), el('p', { class: P + '__sub', text: kind(r.kind) + ', ' + r.time })]), K.chip(s[0], s[1])]));
				body.appendChild(el('p', { class: 'dk-figure ' + P + '__fig', text: won(r.amount) }));
				body.appendChild(el('dl', { class: P + '__info' }, [el('div', null, [el('dt', { text: '사유' }), el('dd', { text: r.reason })])]));
				var rc = el('div', { class: P + '__rcrow' }, [el('span', { class: P + '__thumb' }, r.receipt ? [receipt(r.amount)] : []), el('span', { class: P + '__sub', text: r.receipt ? '영수증 1장' : '영수증 없음' })]);
				body.appendChild(el('p', { class: P + '__sec', text: '영수증' }));
				body.appendChild(rc);
				body.appendChild(el('p', { class: P + '__sec', text: '진행 기록' }));
				body.appendChild(timeline(r));
				if (role === 'lead' && r.status === 'wait') {
					var no = el('button', { class: 'dk-btn', type: 'button', text: '반려' });
					var ok = el('button', { class: 'dk-btn dk-btn--primary', type: 'button', text: '승인' });
					on(no, 'click', function () { openSheet(r, no); });
					act(ok, function (had) { decide(r, 'ok', null, had); });
					ft.appendChild(el('div', { class: P + '__two' }, [no, ok]));
					ctl.primary = ok; ctl.reject = no;
				} else if (role === 'emp' && r.mine && r.status !== 'wait' && live) {
					var again = el('button', { class: 'dk-btn dk-btn--block', type: 'button', text: '처음부터 다시' });
					on(again, 'click', function () { c.ctx.restart(again); });
					ft.appendChild(again);
					ctl.primary = again;
				}
			};
			ctl.render();
			push(slide, opener, ctl);
			c.ctx.next();
		}
		// the decision is stamped on the request (0.96 -> 1, tilted 2deg, 250ms), then the list takes over
		function decide(r, s, note, had) {
			if (api.busy) return;
			var t = c.ctx.clock(), d = api.top();
			api.busy = true;
			closeSheet();
			if (d && live) {
				var mk = el('p', { class: P + '__stamp is-' + s, 'aria-hidden': 'true', text: (s === 'ok' ? '승인 ' : '반려 ') + t });
				d.body.appendChild(mk);
				[].forEach.call(d.foot.querySelectorAll('button'), function (b) { b.disabled = true; });
				dk.fromTo(mk, { opacity: 0, scale: dk.reduced ? 1 : 0.96, rotation: -2 }, { opacity: 1, scale: 1, rotation: -2, duration: dk.reduced ? 0.15 : 0.25, ease: 'out' });
			}
			(d && live ? dk.wait(700) : Promise.resolve()).then(function () {
				api.busy = false;
				r.status = s;
				r.decidedToday = true;
				r.log.push(s === 'ok' ? ['팀장 승인', t] : ['반려', t, note]);
				r.newLog = r.log.length - 1;
				if (s === 'no') r.note = note;
				pop();
				c.ctx.say(api, (s === 'ok' ? '승인했습니다. ' : '반려했습니다. ') + r.who + ' 님에게 알림이 갑니다.');
				c.ctx.changed({ type: 'decide', req: r, from: api });
				if (had) c.ctx.focus();
			});
		}

		/* ---------------- 반려 sheet: the reason is required */
		var scrim = el('div', { class: P + '__scrim', 'aria-hidden': 'true' });
		var sheet = el('div', { class: 'dk-drawer ' + P + '__sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': '반려 사유' });
		layer.appendChild(scrim);
		layer.appendChild(sheet);
		on(scrim, 'click', function () { closeSheet(); c.ctx.next(); });
		on(sheet, 'keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); closeSheet(); c.ctx.next(); } });
		function openSheet(r, opener) {
			sheet.textContent = '';
			var ta = el('textarea', { class: 'dk-textarea', rows: '3', placeholder: '예: 영수증 금액과 요청 금액이 다릅니다' });
			var err = el('p', { class: 'dk-error', hidden: true, text: '반려 사유를 적어 주세요' });
			var cancel = el('button', { class: 'dk-btn', type: 'button', text: '취소' });
			var go = el('button', { class: 'dk-btn dk-btn--primary', type: 'button', text: '반려하기' });
			on(ta, 'input', function () { if (ta.value.trim()) { err.hidden = true; ta.removeAttribute('aria-invalid'); } });
			on(cancel, 'click', function () { closeSheet(); c.ctx.next(); });
			act(go, function (had) {
				if (!ta.value.trim()) { err.hidden = false; ta.setAttribute('aria-invalid', 'true'); if (live) ta.focus({ preventScroll: true }); c.ctx.next(); return; }
				decide(r, 'no', ta.value.trim(), had);
			});
			sheet.appendChild(el('span', { class: P + '__grab', 'aria-hidden': 'true' }));
			sheet.appendChild(el('div', { class: P + '__sbody' }, [
				el('p', { class: P + '__stitle', text: '반려 사유' }),
				el('p', { class: P + '__sub', text: r.who + ', ' + kind(r.kind) + ' ' + won(r.amount) }),
				el('label', { class: 'dk-field ' + P + '__field' }, [el('span', { class: 'visually-hidden', text: '반려 사유' }), ta, err]),
				el('div', { class: P + '__two' }, [cancel, go])
			]));
			api.sheet = { ta: ta, go: go, opener: opener };
			top().inert = true;
			tabbar.inert = true;
			scrim.classList.add('is-on');
			sheet.getBoundingClientRect();
			sheet.classList.add('is-open');
			if (live && opener && doc.activeElement === opener) ta.focus({ preventScroll: true });
			c.ctx.next();
		}
		function closeSheet(instant) {
			if (!api.sheet) return;
			var o = api.sheet.opener;
			api.sheet = null;
			top().inert = false;
			tabbar.inert = false;
			scrim.classList.remove('is-on');
			sheet.classList.remove('is-open');
			if (instant) sheet.textContent = '';
			if (o && o.isConnected && sheet.contains(doc.activeElement)) o.focus({ preventScroll: true });
		}

		/* ---------------- notification banner (drops from the top) */
		var banner = el('div', { class: P + '__banner', role: 'status', 'aria-live': 'polite' });
		layer.appendChild(banner);
		api.notify = function (title, text, r) {
			if (!live) return;
			var t = c.app.querySelector(':scope > .dk-toast');
			if (t) t.classList.remove('is-on');
			banner.textContent = '';
			var b = el('button', { class: P + '__banner-b', type: 'button' }, [el('span', { class: P + '__banner-i', 'aria-hidden': 'true' }, [icon('bell')]),
				el('span', { class: P + '__banner-t' }, [el('strong', { text: title }), el('span', { text: text })])]);
			on(b, 'click', function () { banner.classList.remove('is-on'); if (r) { showTab(role === 'lead' ? 'wait' : 'mine'); openDetail(r, null); } });
			banner.appendChild(b);
			banner.classList.add('is-on');
			clearTimeout(banner._t);
			banner._t = setTimeout(function () { banner.classList.remove('is-on'); }, 3800);
		};

		/* ---------------- refresh after a change anywhere */
		api.refresh = function () {
			renders[api.tab]();
			api.layers.forEach(function (l) { if (l.ctl && l.ctl.render) l.ctl.render(); });
		};
		api.showTab = showTab;
		api.openDetail = openDetail;
		api.top = function () { return api.layers.length ? api.layers[api.layers.length - 1].ctl : null; };
		// the toast sits just above the bottom controls (tab bar, and the action bar when there is one)
		api.bottom = function () { var f = top().querySelector('.' + P + '__foot'); return tabbar.offsetHeight + (f && f.offsetHeight) + 8; };
		api.row = function (id) { return stack.querySelector('.' + P + '__row[data-id="' + id + '"]'); };
		api.renders = renders;
		Object.keys(roots).forEach(function (k) { if (k === api.tab) renders[k](); });
		showTab(api.tab);
		return api;
	}

	/* ------------------------------------------------------------ a phone (one or two roles) */
	function createPhone(c) {
		var kit = c.dk || K;
		var ph = kit.phone(c.host, { frame: c.frame, width: c.width, fit: c.fit });
		var app = el('div', { class: P + '__app' });
		ph.screen.appendChild(app);
		var out = { app: app, screen: ph.screen, roles: {}, seg: null };
		if (c.roles.length > 1) {
			var name = P + '-role-' + (++uid);
			var seg = el('div', { class: 'seg seg--block ' + P + '__seg', role: 'radiogroup', 'aria-label': '누구로 볼지' });
			out.segInputs = {};
			[['emp', '직원으로 보기'], ['lead', '팀장으로 보기']].forEach(function (x) {
				var i = el('input', { type: 'radio', name: name, value: x[0] });
				i.checked = x[0] === c.start;
				out.segInputs[x[0]] = i;
				seg.appendChild(el('label', { class: 'seg__item' }, [i, el('span', { text: x[1] })]));
			});
			app.appendChild(el('div', { class: P + '__segrow' }, [seg]));
			out.seg = seg;
		}
		var holder = el('div', { class: P + '__roles' });
		app.appendChild(holder);
		c.roles.forEach(function (r) {
			var api = createRole({ app: app, role: r, st: c.st, dk: c.dk, ctx: c.ctx });
			api.el.hidden = r !== c.start;
			holder.appendChild(api.el);
			out.roles[r] = api;
		});
		out.toast = el('div', { class: 'dk-toast', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' });
		out.touch = el('span', { class: P + '__touch', 'aria-hidden': 'true' });
		app.appendChild(out.touch);
		app.appendChild(out.toast);
		return out;
	}

	/* ------------------------------------------------------------ poster */
	function poster(root) {
		var wrap = el('div', { class: P + ' ' + P + '--poster', inert: '' });
		root.appendChild(wrap);
		var col = el('div', { class: P + '__phonecol' });
		wrap.appendChild(col);
		var st = { reqs: seed(), form: { kind: 'mat', amount: '', reason: '', receipt: false }, nid: 10 };
		var noop = function () {};
		createPhone({ host: col, dk: null, st: st, frame: true, fit: false, roles: ['emp', 'lead'], start: 'lead', ctx: { clock: function () { return '14:02'; }, next: noop, say: noop, changed: noop } });
		var h = root.getBoundingClientRect().height || 250;
		col.style.transform = 'translateX(-50%) scale(' + Math.min(1, Math.max(0.6, (h - 24) / 380)).toFixed(3) + ')';
	}

	/* ------------------------------------------------------------ mount */
	function mount(root, opts) {
		var dk = opts.dk, mode = opts.mode === 'pair' || opts.mode === 'full' ? opts.mode : 'mini';
		var bare = opts.frame === false;
		if (bare) mode = 'mini';
		var two = mode !== 'mini' && root.clientWidth >= 720;
		var st = { reqs: seed(), form: { kind: NEW.kind, amount: NEW.amount, reason: NEW.reason, receipt: false }, nid: 10, last: 0, role: two ? null : 'lead', seen: true };
		var times = ['14:02', '14:05', '14:07', '14:09', '14:12', '14:14', '14:17', '14:19', '14:22', '14:25'], ti = 0;
		var lapOn = true, slot = root.parentNode;
		var wrap = el('div', { class: P + ' ' + P + '--' + (bare ? 'bare' : two ? 'two' : mode === 'mini' ? 'mini' : 'one') });
		root.appendChild(wrap);
		var phones = [];
		var ctx = {
			clock: function () { return times[Math.min(ti++, times.length - 1)]; },
			say: function (ra, t) { var p = phoneOf(ra); if (p) { K.toast(p.app, t); p.toast.style.bottom = ra.bottom() + 'px'; } },
			next: function () { hint(); },
			focus: function () { var t = target(); if (t && t.tagName === 'LABEL') t = t.querySelector('input'); if (t) t.focus({ preventScroll: true }); },
			restart: function (b) { if (MARK && doc.activeElement === b) MARK.set(slot, 'focus'); dk.restart(); },
			h: mode === 'full' ? 'h2' : 'h3',
			changed: function (ch) {
				var r = ch.req;
				phones.forEach(function (p) { Object.keys(p.roles).forEach(function (k) { p.roles[k].refresh(); }); });
				if (ch.type === 'request') {
					dk.emit('request', { id: r.id, amount: r.amount, kind: kind(r.kind) });
					var lead = roleApi('lead');
					if (two) travel(false).then(function () { lead.notify('새 결재 요청', ME + ', ' + kind(r.kind) + ' ' + won(r.amount), r); hint(); });
					else st.seen = true;
				} else {
					dk.emit('decide', { id: r.id, status: r.status });
					if (r.who === ME) {
						var msg = kind(r.kind) + ' ' + won(r.amount) + josa(won(r.amount), '이', '가') + ' ' + (r.status === 'ok' ? '승인되었습니다.' : '반려되었습니다.');
						if (two) travel(true).then(function () { roleApi('emp').notify('결재 알림', msg, r); hint(); });
						else { st.pending = { msg: msg, req: r }; }
					}
				}
				hint();
			}
		};
		function roleApi(r) { for (var i = 0; i < phones.length; i++) if (phones[i].roles[r]) return phones[i].roles[r]; return null; }
		function phoneOf(ra) { for (var i = 0; i < phones.length; i++) if (phones[i].roles[ra.role] === ra) return phones[i]; return null; }
		var link = null;
		function travel(back) {
			if (!link || dk.reduced || !window.gsap || !link.offsetWidth) return dk.wait(two ? 400 : 0);
			var dot = link.firstChild, wpx = link.offsetWidth - 12;
			dk.fromTo(dot, { x: back ? wpx : 0, opacity: 1 }, { x: back ? 0 : wpx, duration: 0.45, ease: 'inOut' });
			dk.to(dot, { opacity: 0, duration: 0.15, delay: 0.45 });
			return dk.wait(450);
		}
		function phoneCol(label, roles, start) {
			var col = el('div', { class: P + '__phonecol' });
			if (label) wrap.appendChild(el('div', { class: P + '__labeled' }, [el('p', { class: P + '__plabel', text: label }), col]));
			else wrap.appendChild(col);
			var p = createPhone({ host: col, dk: dk, st: st, frame: !bare, width: mode === 'mini' ? null : 300, roles: roles, start: start, ctx: ctx });
			phones.push(p);
			return p;
		}
		var single = null;
		if (two) {
			wrap.appendChild(el('span', { class: P + '__gutter' }));
			var pe = phoneCol('직원 휴대폰, ' + ME, ['emp'], 'emp');
			link = el('div', { class: P + '__link', 'aria-hidden': 'true' }, [el('span', { class: P + '__link-dot' })]);
			wrap.appendChild(link);
			phoneCol('팀장 휴대폰, ' + LEAD + ' 팀장', ['lead'], 'lead');
			wrap.appendChild(el('span', { class: P + '__gutter' }));
			pe.roles.emp.showTab('form');
			if (mode === 'full') {
				var again = el('button', { class: 'dk-btn ' + P + '__restart', type: 'button', text: '처음부터 다시' });
				dk.on(again, 'click', function () { ctx.restart(again); });
				wrap.appendChild(el('div', { class: P + '__tools' }, [again]));
			}
		} else {
			single = phoneCol(null, ['emp', 'lead'], 'lead');
			Sondeol.seg(single.seg, function (v) { setRole(v, true); });
		}
		function setRole(v, user) {
			if (!single || st.role === v) return;
			st.role = v;
			var on = single.roles[v], off = single.roles[v === 'emp' ? 'lead' : 'emp'];
			off.el.hidden = true;
			on.el.hidden = false;
			var tt = single.app.querySelector(':scope > .dk-toast');
			if (tt) tt.classList.remove('is-on');
			on.refresh();
			if (!dk.reduced && window.gsap) dk.fromTo(on.el, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'out' });
			if (single.segInputs[v].checked !== true) { single.segInputs[v].checked = true; S.seg(single.seg).refresh(); }
			if (v === 'emp' && st.pending) {
				var p = st.pending;
				st.pending = null;
				if (on.top() && on.top().req === p.req) on.top().render(); else { on.showTab('mine'); on.openDetail(p.req, null); }
				dk.wait(280).then(function () { on.notify('결재 알림', p.msg, p.req); });
			}
			if (v === 'lead' && st.last) {
				var mine = st.reqs.filter(function (r) { return r.id === st.last; })[0];
				if (mine && mine.status === 'wait' && !st.leadSaw) { st.leadSaw = true; dk.wait(280).then(function () { on.notify('새 결재 요청', ME + ', ' + kind(mine.kind) + ' ' + won(mine.amount), mine); }); }
			}
			if (user) hint();
		}
		// pause control: in the status row of the (first) phone
		var status = el('div', { class: P + '__status' });
		if (opts.pause === false) { /* the host shows its own pause control: ours stays detached */ }
		else if (bare) { var pad = parseFloat(getComputedStyle(root.parentNode).paddingTop) || 0; status.classList.add(pad >= 40 ? P + '__status--up' : P + '__status--in'); phones[0].app.parentNode.appendChild(status); }
		else phones[0].screen.appendChild(status);

		/* ---------------- the next place to press, across roles and phones */
		function hint() {
			if (lapOn) return;
			var t = target();
			dk.hint(t);
			if (t) { var v = t.closest('.' + P + '__view'); if (v) reveal(v, t); }
		}
		function target() {
			if (st.busy) return null;
			var mine = st.reqs.filter(function (r) { return r.id === st.last; })[0];
			var lead = roleApi('lead'), emp = roleApi('emp');
			var active = single ? single.roles[st.role] : null;
			function leadNext() {
				if (lead.sheet) return lead.sheet.ta.value.trim() ? lead.sheet.go : lead.sheet.ta;
				var d = lead.top();
				if (d) return d.req.status === 'wait' ? d.primary : null;
				if (lead.tab !== 'wait') return lead.tabs.wait;
				if (mine && mine.status === 'wait') return lead.row(mine.id);
				var w = st.reqs.filter(function (r) { return r.status === 'wait'; })[0];
				return w ? lead.row(w.id) : null;
			}
			function empNext() {
				var d = emp.top();
				if (d) return d.primary || null;
				if (emp.tab === 'form') {
					var f = st.form;
					if (!(+String(f.amount).replace(/[^\d]/g, '') > 0)) return emp.f.amount;
					if (!f.reason.trim()) return emp.f.reason;
					if (!f.receipt) return emp.f.camBtn;
					return emp.f.post;
				}
				if (mine) return emp.row(mine.id);
				return emp.tabs.form;
			}
			if (single) {
				var seg = function (v) { return single.segInputs[v].parentNode; };
				if (st.role === 'lead') {
					if (st.pending) return seg('emp');
					var l = leadNext();
					if (l) return l;
					return seg('emp');
				}
				if (mine && mine.status === 'wait' && !emp.top()) return seg('lead');
				if (mine && mine.status === 'wait' && emp.top() && emp.top().req === mine) return seg('lead');
				return empNext();
			}
			// two phones: whoever has the next move
			if (mine && mine.status === 'wait' && !emp.top()) return leadNext();
			if (mine && mine.status === 'wait' && emp.top() && emp.top().req === mine) return leadNext();
			if (mine && mine.status !== 'wait') return empNext() || leadNext();
			return empNext();
		}
		function reveal(v, t) {
			var vr = v.getBoundingClientRect(), tr = t.getBoundingClientRect(), d = 0;
			if (tr.bottom > vr.bottom - 12) d = tr.bottom - vr.bottom + 12;
			else if (tr.top < vr.top + 8) d = tr.top - vr.top - 8;
			if (d) v.scrollTo({ top: v.scrollTop + d, behavior: dk.reduced ? 'auto' : 'smooth' });
		}

		/* ---------------- the first lap */
		var P0 = phones[0];
		function tap(step, t) {
			var app = t.closest('.' + P + '__app'), touch = app.querySelector('.' + P + '__touch');
			var ar = app.getBoundingClientRect(), r = t.getBoundingClientRect();
			touch.style.left = (r.left - ar.left + r.width / 2 - 20) + 'px';
			touch.style.top = (r.top - ar.top + r.height / 2 - 20) + 'px';
			dk.fromTo(touch, { opacity: 0, scale: 1.35 }, { opacity: 1, scale: 1, duration: 0.2, ease: 'out' });
			return step.wait(200).then(function () { t.classList.add('is-pressed'); return step.wait(130); }).then(function () {
				t.classList.remove('is-pressed');
				dk.to(touch, { opacity: 0, duration: 0.15, ease: 'out' });
			});
		}
		var typing = null;
		function type(step, input, text, after) {
			var i = 0;
			typing = { input: input, text: text, after: after };
			input.classList.add('is-typing');
			function next() {
				if (i >= text.length) { input.classList.remove('is-typing'); typing = null; return Promise.resolve(); }
				i += 1;
				input.value = text.slice(0, i);
				if (after) after(input.value);
				return step.wait(two ? 60 : 95).then(next);
			}
			return next();
		}
		function endState() {
			if (two) {
				var e = roleApi('emp');
				st.form.amount = NEW.amount; st.form.reason = NEW.reason; st.form.kind = NEW.kind; st.form.receipt = true;
				e.showTab('form');
				e.submit();
			} else {
				var l = roleApi('lead');
				l.showTab('wait');
				l.openDetail(st.reqs[0], null);
			}
		}
		function stop(reason) {
			lapOn = false;
			if (typing) { typing.input.value = typing.text; if (typing.after) typing.after(typing.text); typing = null; }
			[].forEach.call(wrap.querySelectorAll('.' + P + '__touch'), function (t) { if (window.gsap) window.gsap.killTweensOf(t); t.style.opacity = '0'; });
			[].forEach.call(wrap.querySelectorAll('.is-pressed, .is-typing'), function (x) { x.classList.remove('is-pressed', 'is-typing'); });
			if (reason === 'reduced') endState();
			hint();
		}
		if (opts.auto === false) { lapOn = false; hint(); }
		else if (two) {
			st.form.amount = ''; st.form.reason = '';
			roleApi('emp').renders.form();
			dk.auto(async function (step) {
				var e = roleApi('emp');
				await step.wait(600);
				await tap(step, e.f.amount);
				await type(step, e.f.amount, '96000', function (v) { e.f.amount.value = v ? K.num(+v) : ''; st.form.amount = e.f.amount.value; });
				await step.wait(150);
				await tap(step, e.f.reason);
				await type(step, e.f.reason, NEW.reason, function (v) { st.form.reason = v; });
				reveal(e.f.view, e.f.camBtn); await step.wait(200);
				await tap(step, e.f.camBtn); await e.snap();
				await step.wait(250);
				await tap(step, e.f.post); e.submit();
				await step.wait(1300);
			}, { controls: status, onStop: stop });
		} else {
			dk.auto(async function (step) {
				var l = roleApi('lead');
				await step.wait(1100);
				var row = l.row(1);
				await tap(step, row); l.openDetail(st.reqs[0], null);
				await step.wait(1600);
			}, { controls: status, onStop: stop });
		}
		// two phones need room: if the space changes across that line, draw again
		var ro = null;
		if (mode !== 'mini' && window.ResizeObserver) {
			ro = new ResizeObserver(function () { var w = root.clientWidth; if (w && (w >= 720) !== two) { ro.disconnect(); if (MARK) MARK.set(slot, 'resize'); dk.restart(); } });
			ro.observe(root);
		}
		var mark = MARK && MARK.get(slot), first = roleApi(two ? 'emp' : 'lead');
		if (mark) MARK.delete(slot);
		if (mark === 'focus') first.tabs[first.tab].focus({ preventScroll: true });
		if (mark === 'resize') dk.wait(300).then(function () { ctx.say(first, '화면 폭이 바뀌어 처음부터 다시 그렸습니다.'); });
		return { destroy: function () { if (ro) ro.disconnect(); } };
	}

	S.demos.register('approval-app', {
		title: '결재 요청 앱',
		learn: '요청, 승인, 반려가 시간과 함께 기록으로 남는 모습',
		poster: poster,
		mount: mount
	});
})();
