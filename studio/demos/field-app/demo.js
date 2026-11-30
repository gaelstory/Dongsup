/* 손덜 데모 field-app: 현장 접수 앱 (PLAN-v2.md 5.7). Phone app (오늘, 새 접수, 완료, 상세, 완료 안내) and, in pair/full
	 mode, the office table it feeds. All data invented (예시). opts: mode mini|pair|full, frame:false (use the host's phone
	 screen), auto:false (no first lap), screen:'form' (open on 새 접수), prefill:true (새 접수 filled, no lap), pause:false
	 (no own pause button: the host has one), seedJob (pair/full: one more job on top, see mount). Events: submit, status, sent. */
(function () {
	'use strict';
	var S = window.Sondeol;
	if (!S || !S.demos || !S.dk) return;
	var K = S.dk, el = K.el, doc = document, P = 'dm-field-app', uid = 0;
	var REF = window.WeakSet ? new WeakSet() : null;   // slots restarted from the keyboard get their focus back

	/* ------------------------------------------------------------ data (예시) */
	var SYMS = [{ id: 'hot', label: '온수 안 나옴', work: '온수 수리' }, { id: 'noise', label: '소음', work: '소음 점검' }, { id: 'leak', label: '누수', work: '누수 수리' }, { id: 'check', label: '정기 점검', work: '정기 점검' }];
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
	function find(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
	function josa(w, a, b) { var c = w.charCodeAt(w.length - 1) - 0xAC00; return c >= 0 && c < 11172 && c % 28 ? a : b; }
	function ro(w) { var c = (w.charCodeAt(w.length - 1) - 0xAC00) % 28; return w + (c > 0 && c !== 8 ? '으로' : '로'); }
	function matText(ids) { return ids.length ? ids.map(function (m) { m = find(MATS, m); return m.label + ' ' + m.qty + '개'; }).join(', ') : '없음'; }
	function smsText(j) { var w = find(SYMS, j.sym).work; return '[예시 설비] ' + j.name + ' 님, 오늘 ' + w + josa(w, '이', '가') + ' 끝났습니다. 쓴 자재: ' + matText(j.mats) + '. 문의 010-0000-0000'; }

	/* ------------------------------------------------------------ drawing helpers */
	var IC = {
		back: '<path d="M15 5.5 8.5 12l6.5 6.5"/>', plus: '<path d="M12 5.5v13M5.5 12h13"/>',
		today: '<rect x="4" y="5.5" width="16" height="14" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
		form: '<rect x="4.5" y="4.5" width="15" height="15" rx="4"/><path d="M12 8.5v7M8.5 12h7"/>',
		done: '<circle cx="12" cy="12" r="8"/><path d="m8.6 12.2 2.4 2.4 4.5-4.8"/>',
		camera: '<path d="M4.5 8.5h3.2l1.5-2.5h5.6l1.5 2.5h3.2v10h-15z"/><circle cx="12" cy="13.2" r="3.1"/>',
		check: '<path d="m6.5 12.5 3.6 3.6 7.4-8.1"/>', send: '<path d="M5 12 19 5l-4 14-3.5-5.5z"/><path d="m11.5 13.5 3-3"/>'
	};
	function icon(n) {
		var s = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
		s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false'); s.setAttribute('class', P + '__i');
		s.innerHTML = IC[n];
		return s;
	}
	function cl(n) { return P + '__' + n; }
	function sp(n, t) { return el('span', { class: n ? cl(n) : null, text: t }); }
	function pp(n, t, kids) { return el('p', { class: cl(n), text: t }, kids); }
	function bt(cls, t, ic) { return el('button', { class: 'dk-btn' + (cls ? ' ' + cls : ''), type: 'button' }, [ic ? icon(ic) : null, el('span', { text: t })]); }
	var PRI = 'dk-btn--primary dk-btn--block';
	var ART = '<svg class="' + P + '__art" viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' +
		'<rect class="a-wall" width="160" height="120"/><rect class="a-floor" y="106" width="160" height="14"/>' +
		'<rect class="a-box" x="48" y="10" width="64" height="58" rx="6"/><rect class="a-panel" x="60" y="22" width="40" height="11" rx="2"/>' +
		'<circle class="a-knob" cx="80" cy="50" r="6"/><path class="a-pipe" d="M62 68v38M80 68v13M80 93v13M98 68v22h16"/>' +
		'<rect class="a-valve" x="73.5" y="81" width="13" height="12" rx="2"/><path class="a-handle" d="M86.5 87h10"/>' +
		'<path class="a-drop" d="M116 95c-2.6 3.6-4 6-4 7.8a4 4 0 0 0 8 0c0-1.8-1.4-4.2-4-7.8z"/><ellipse class="a-puddle" cx="117" cy="111" rx="15" ry="3"/></svg>';
	function art() { var d = doc.createElement('div'); d.innerHTML = ART; return d.firstChild; }

	/* ------------------------------------------------------------ the phone app */
	function createApp(c) {
		var dk = c.dk, st = c.st, live = !!dk, kit = dk || K, name = P + '-' + (++uid), H = c.h || 'h3';
		var on = function (t, type, fn) { if (live) dk.on(t, type, fn); };
		// a keyboard click (detail 0) on a control that then goes away moves focus to the next step
		var act = function (b, fn) {
			on(b, 'click', function (e) {
				var had = e.detail === 0 && doc.activeElement === b;
				fn(had);
				var a = doc.activeElement;
				if (had && (a === b ? !b.isConnected || b.closest('[hidden],[inert]') : !a || a === doc.body || !a.isConnected)) focusNext();
			});
		};
		var ph = kit.phone(c.host, { frame: c.frame, width: c.width, fit: c.fit });
		var app = el('div', { class: cl('app') }), stack = el('div', { class: cl('stack') });
		var touch = el('span', { class: cl('touch'), 'aria-hidden': 'true' });
		var toast = el('div', { class: 'dk-toast', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' });
		ph.screen.appendChild(app);
		app.appendChild(stack);
		var api = { app: app, screen: ph.screen, layers: [], tabs: {} };

		function tabRoot(key, title) { var s = el('section', { class: cl('screen') + ' ' + cl('root'), 'aria-label': title, hidden: key !== st.tab }); stack.appendChild(s); return s; }
		function largeHead(title, sub, right) { return el('div', { class: cl('lhead') }, [el('div', { class: cl('lhead-t') }, [el(H, { class: cl('ltitle'), text: title }), sub]), right || null]); }
		function navHead(title, backLabel, onBack) {
			var back = el('button', { class: cl('back'), type: 'button', 'aria-label': ro(backLabel) + ' 돌아가기' }, [icon('back'), el('span', { text: backLabel })]);
			on(back, 'click', onBack);
			return el('div', { class: cl('nav') }, [back, el(H, { class: cl('ntitle'), text: title, tabindex: '-1' }), el('span')]);
		}
		function view(kids) { return el('div', { class: 'dk-phone__view ' + cl('view') }, kids); }
		function foot(kids) { return el('div', { class: cl('foot') }, kids); }

		/* ---------------- 오늘 */
		var today = tabRoot('today', '오늘 접수');
		var newBtn = bt('dk-btn--primary ' + cl('new'), '새 접수', 'plus');
		act(newBtn, function () { showTab('form', true); });
		var todaySub = pp('sub'), todayList = el('div', { class: 'dk-list ' + cl('list') }), todayView = view([todayList]);
		today.appendChild(largeHead('오늘 접수', todaySub, newBtn));
		today.appendChild(todayView);
		function row(j, done) {
			var s = done ? (j.sent ? ['안내 보냄', 'ok'] : ['안내 전', 'idle']) : [j.label || STATUS[j.status][0], STATUS[j.status][1]], sub = done ? matText(j.mats) : j.note;
			var b = el('button', { class: 'dk-list__item ' + cl('row'), type: 'button', dataset: { id: String(j.id) }, 'aria-label': j.time + ' ' + j.name + ', ' + sub + ', ' + s[0] }, [
				sp('time', j.time), el('span', { class: 'dk-list__main' }, [el('span', { class: 'dk-list__title', text: j.name }), el('span', { class: 'dk-list__sub', text: sub })]), K.chip(s[0], s[1])
			]);
			act(b, function (had) { openDetail(j, b, had); });
			return b;
		}
		function renderToday(freshId) {
			todayList.textContent = '';
			st.jobs.forEach(function (j) { var r = row(j); if (j.id === freshId) r.classList.add('is-fresh'); todayList.appendChild(r); });
			todaySub.textContent = '접수 ' + st.jobs.length + '건';
		}

		/* ---------------- 새 접수 */
		var form = tabRoot('form', '새 접수');
		var fName = el('input', { class: 'dk-input', type: 'text', autocomplete: 'off', placeholder: '이름' });
		var fAddr = el('input', { class: 'dk-input', type: 'text', autocomplete: 'off', placeholder: '동, 번지' });
		var nameErr = el('p', { class: 'dk-error', hidden: true, text: '고객명을 적어 주세요' });
		var symErr = el('p', { class: 'dk-error', hidden: true, text: '증상을 골라 주세요' });
		var symBox = el('div', { class: cl('opts'), role: 'radiogroup', 'aria-label': '증상' }), symIn = {};
		SYMS.forEach(function (s) {
			var i = el('input', { type: 'radio', name: name + '-sym', value: s.id });
			symIn[s.id] = i;
			on(i, 'change', function () { st.form.sym = s.id; symErr.hidden = true; hintNext(); });
			symBox.appendChild(el('label', { class: cl('opt') }, [i, icon('check'), el('span', { text: s.label })]));
		});
		var shot = el('div', { class: cl('shot'), 'aria-hidden': 'true' }), shotT = pp('shot-t', '사진 없음');
		var camBtn = bt(cl('cam-btn'), '사진 찍기', 'camera'), submit = bt(PRI, '접수하기');
		on(camBtn, 'click', function () { takePhoto(); });
		act(submit, function (had) { submitForm(had); });
		function field(tag, label, kids) { return el(tag, { class: 'dk-field ' + cl('field') }, [el('span', { class: 'dk-label', text: label, 'aria-hidden': label === '증상' ? 'true' : null })].concat(kids)); }
		var formView = view([
			field('label', '고객명', [fName, nameErr]), field('label', '주소', [fAddr]), field('div', '증상', [symBox, symErr]),
			field('div', '사진', [el('div', { class: cl('photo') }, [shot, el('div', { class: cl('photo-r') }, [shotT, camBtn])])])
		]);
		form.appendChild(el('div', { class: cl('nav') }, [el('span'), el(H, { class: cl('ntitle'), text: '새 접수' }), el('span')]));
		form.appendChild(formView);
		form.appendChild(foot([submit]));
		on(fName, 'input', function () { st.form.name = fName.value; if (fName.value.trim()) { nameErr.hidden = true; fName.removeAttribute('aria-invalid'); } });
		on(fAddr, 'input', function () { st.form.addr = fAddr.value; });
		on(fName, 'change', hintNext);
		on(fAddr, 'change', hintNext);
		function renderForm() {
			var f = st.form, p = f.photo;
			fName.value = f.name; fAddr.value = f.addr;
			SYMS.forEach(function (s) { symIn[s.id].checked = f.sym === s.id; });
			shot.textContent = '';
			if (p) shot.appendChild(art());
			shot.classList.toggle('has-photo', !!p);
			shotT.textContent = p ? '사진 1장' : '사진 없음';
			camBtn.lastChild.textContent = p ? '다시 찍기' : '사진 찍기';
		}

		/* ---------------- 완료 */
		var doneTab = tabRoot('done', '완료'), doneList = el('div', { class: 'dk-list ' + cl('list') }), doneSub = pp('sub');
		doneTab.appendChild(largeHead('완료', doneSub));
		doneTab.appendChild(view([doneList]));
		function renderDone() {
			var d = st.jobs.filter(function (j) { return j.status === 'done'; });
			doneList.textContent = '';
			d.forEach(function (j) { doneList.appendChild(row(j, true)); });
			doneSub.textContent = '오늘 ' + d.length + '건';
		}

		/* ---------------- tab bar */
		var tabbar = el('nav', { class: 'dk-tabbar ' + cl('tabs'), 'aria-label': '앱 메뉴' });
		[['today', '오늘'], ['form', '새 접수'], ['done', '완료']].forEach(function (t) {
			var b = el('button', { class: 'dk-tabbar__item', type: 'button' }, [icon(t[0]), el('span', { text: t[1] })]);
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
			Object.keys(roots).forEach(function (k) { roots[k].hidden = k !== key; if (k === key) api.tabs[k].setAttribute('aria-current', 'page'); else api.tabs[k].removeAttribute('aria-current'); });
			if (key === 'form') renderForm();
			if (key === 'done') renderDone();
			if (user) hintNext();
		}

		/* ---------------- pushed screens: 400ms in on the drawer curve, 250ms out; [‹ back] or drag the left edge */
		function top() { return api.layers.length ? api.layers[api.layers.length - 1].el : roots[st.tab]; }
		function push(slide, opener, kind, job, ctl, had) {
			var under = top();
			stack.appendChild(slide);
			slide.getBoundingClientRect();
			under.classList.add('is-under');
			under.inert = true;
			slide.classList.add('is-open');
			api.layers.push({ el: slide, opener: opener, kind: kind, job: job, ctl: ctl });
			if (had) slide.querySelector('[tabindex="-1"]').focus({ preventScroll: true });
			edgeSwipe(slide);
		}
		function pop(instant) {
			var l = api.layers.pop();
			if (!l) return;
			var under = top(), o = l.opener, had = l.el.contains(doc.activeElement);
			under.classList.remove('is-under');
			under.inert = false;
			l.el.classList.remove('is-open');
			if (instant) l.el.remove(); else setTimeout(function () { l.el.remove(); }, 320);
			if (o && !o.isConnected && l.job) o = under.querySelector('[data-id="' + l.job.id + '"]');
			if (had && o) o.focus({ preventScroll: true });
		}
		function closeAll(instant) { while (api.layers.length) pop(instant); }
		function edgeSwipe(slide) {
			if (!live) return;
			var edge = el('span', { class: cl('edge'), 'aria-hidden': 'true' });
			slide.appendChild(edge);
			on(edge, 'pointerdown', function (e) {
				if (e.button !== 0 || top() !== slide) return;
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
					edge.removeEventListener('pointermove', move); edge.removeEventListener('pointerup', up); edge.removeEventListener('pointercancel', up);
					var v = (last[0] - prev[0]) / Math.max(1, last[1] - prev[1]) * 1000;   // px/s; where a flick would come to rest decides
					slide.classList.remove('is-drag'); under.classList.remove('is-drag');
					slide.style.transform = ''; under.style.transform = '';
					if (dx + v * 0.499 > w / 2) { pop(); hintNext(); }
				}
				edge.addEventListener('pointermove', move); edge.addEventListener('pointerup', up); edge.addEventListener('pointercancel', up);
			});
		}

		/* ---------------- 상세 */
		function stepper(j) {
			var at = ['new', 'work', 'done'].indexOf(j.status), ol = el('ol', { class: cl('steps'), 'aria-label': '진행 상태' });
			['접수', '작업 중', '완료'].forEach(function (t, i) {
				ol.appendChild(el('li', { class: i < at ? 'is-done' : i === at ? 'is-now' : '', 'aria-current': i === at ? 'step' : null }, [el('span', { class: cl('dot'), 'aria-hidden': 'true' }, [icon('check')]), el('span', { text: t })]));
			});
			return ol;
		}
		function info(rows) { return el('dl', { class: cl('info') }, rows.map(function (r) { return el('div', null, [el('dt', { text: r[0] }), typeof r[1] === 'string' ? el('dd', { text: r[1] }) : r[1]]); })); }
		function openDetail(j, opener, had) {
			var slide = el('section', { class: 'dk-slide ' + cl('screen'), 'aria-label': j.name + ' 상세' });
			var ctl = { job: j, body: el('div'), foot: foot([]) };
			slide.appendChild(navHead(j.name, st.tab === 'done' ? '완료' : '오늘', function () { pop(); hintNext(); }));
			slide.appendChild(view([ctl.body]));
			slide.appendChild(ctl.foot);
			renderDetail(ctl);
			push(slide, opener, 'detail', j, ctl, had);
			hintNext();
		}
		function renderDetail(ctl) {
			var j = ctl.job, body = ctl.body, ft = ctl.foot;
			body.textContent = ''; ft.textContent = '';
			var photo = el('dd', { class: cl('info-photo') }, j.photo ? [el('span', { class: cl('thumb') }, [art()]), el('span', { text: '접수 사진 1장' })] : ['없음']);
			body.appendChild(stepper(j));
			body.appendChild(info([['시각', j.time], ['주소', j.addr], ['증상', j.note], ['기사', j.tech], ['연락처', j.tel], ['사진', photo]]));
			if (j.status === 'new') {
				ctl.primary = bt(PRI, '작업 시작');
				act(ctl.primary, function () { setStatus(j, 'work'); renderDetail(ctl); hintNext(); });
			} else if (j.status === 'work') {
				var mats = el('div', { class: cl('mats'), role: 'group', 'aria-label': '쓴 자재' });
				ctl.mats = {};
				MATS.forEach(function (m) {
					var b = el('button', { class: cl('mat'), type: 'button', 'aria-pressed': String(j.mats.indexOf(m.id) >= 0) }, [el('span', { class: cl('box'), 'aria-hidden': 'true' }, [icon('check')]), sp('mat-n', m.label), sp('qty', m.qty + '개')]);
					on(b, 'click', function () {
						var i = j.mats.indexOf(m.id);
						if (i >= 0) j.mats.splice(i, 1); else j.mats.push(m.id);
						j.mats.sort(function (a, z) { return MATS.indexOf(find(MATS, a)) - MATS.indexOf(find(MATS, z)); });
						b.setAttribute('aria-pressed', String(i < 0));
						ctl.touched = true;
						hintNext();
					});
					ctl.mats[m.id] = b;
					mats.appendChild(b);
				});
				body.appendChild(pp('sec', '쓴 자재'));
				body.appendChild(mats);
				body.appendChild(pp('sec', '고객 서명'));
				ctl.sign = signPad(j);
				body.appendChild(ctl.sign.el);
				ctl.primary = bt(PRI, '완료 처리');
				act(ctl.primary, function (had) {
					if (!j.signed) { ctl.sign.error(true); hintNext(); return; }
					setStatus(j, 'done');
					renderDetail(ctl);
					openSms(j, ctl.primary, had);
				});
			} else {
				body.appendChild(pp('sec', '쓴 자재'));
				body.appendChild(pp('plain', matText(j.mats)));
				body.appendChild(pp('sec', '고객 서명'));
				body.appendChild(pp('plain', null, [K.chip(j.signed === 'confirm' ? '확인 받음' : '서명 받음', 'ok')]));
				ctl.primary = bt(j.sent ? 'dk-btn--block' : PRI, j.sent ? '보낸 완료 안내 보기' : '완료 안내 보기', 'send');
				act(ctl.primary, function (had) { openSms(j, ctl.primary, had); });
			}
			ft.appendChild(ctl.primary);
		}
		// signature: Canvas 2D (the one canvas the plan allows), 2.5px line; [서명 대신 확인] for the keyboard
		function signPad(j) {
			var box = el('div', { class: cl('sign') + (j.signed ? ' is-signed' : '') }), cv = el('canvas', { 'aria-hidden': 'true' });
			var ph = el('p', { class: cl('sign-ph'), 'aria-hidden': 'true', text: j.signed === 'confirm' ? '서명 대신 확인 받음' : '여기에 손가락으로 서명' });
			var state = el('p', { class: cl('sign-st'), 'aria-live': 'polite', text: j.signed ? '서명 받음' : '서명 전' });
			var err = el('p', { class: 'dk-error', hidden: true, text: '고객 서명을 받아 주세요' });
			var clear = bt('', '지우기'), alt = bt(cl('alt'), '서명 대신 확인');
			box.appendChild(cv); box.appendChild(ph);
			var ctx = null, drawing = false, lastPt = null, ink = 0;
			function size() {
				var r = box.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
				if (!r.width) return;
				cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
				ctx = cv.getContext('2d');
				ctx.setTransform(d, 0, 0, d, 0, 0);
				ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
				ctx.strokeStyle = getComputedStyle(box).color;
			}
			function mark(how) { j.signed = how; box.classList.add('is-signed'); state.textContent = how === 'confirm' ? '서명 대신 확인 받음' : '서명 받음'; error(false); hintNext(); }
			function error(onoff) { err.hidden = !onoff; box.classList.toggle('is-invalid', onoff); }
			function pt(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
			function wipe() { if (ctx) ctx.clearRect(0, 0, cv.width, cv.height); ink = 0; ph.hidden = false; }
			if (live) {
				requestAnimationFrame(size);
				on(cv, 'pointerdown', function (e) {
					if (!ctx) size();
					if (!ctx) return;
					cv.setPointerCapture(e.pointerId);
					drawing = true; lastPt = pt(e); ph.hidden = true;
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
				on(clear, 'click', function () { wipe(); j.signed = false; ph.textContent = '여기에 손가락으로 서명'; box.classList.remove('is-signed'); state.textContent = '서명 전'; hintNext(); });
				on(alt, 'click', function () { wipe(); ph.textContent = '서명 대신 확인 받음'; mark('confirm'); });
			}
			return { el: el('div', null, [box, el('div', { class: cl('sign-row') }, [state, el('span', { class: cl('sign-tools') }, [clear, alt])]), err]), box: box, alt: alt, error: error };
		}

		/* ---------------- 완료 안내 미리보기 */
		function openSms(j, opener, had) {
			var slide = el('section', { class: 'dk-slide ' + cl('screen'), 'aria-label': '완료 안내 미리보기' });
			var stamp = pp('sent'), ft = foot([]), ctl = { job: j };
			slide.appendChild(navHead('완료 안내', '상세', function () { pop(); hintNext(); }));
			slide.appendChild(view([info([['받는 사람', j.name + ', ' + j.tel], ['보내는 곳', '예시 설비']]), pp('sec', '고객에게 갈 문자'),
				el('div', { class: 'dk-thread ' + cl('msg') }, [el('p', { class: 'dk-sms', text: smsText(j) }), stamp]),
				pp('note', '보내기 전에 내용을 확인합니다. 쓴 자재는 상세 화면에서 고른 대로 들어갑니다.')]));
			slide.appendChild(ft);
			function render() {
				ft.textContent = '';
				stamp.textContent = j.sent ? '보냄 ' + j.sent : '';
				stamp.hidden = !j.sent;
				if (!j.sent) {
					ctl.primary = bt(PRI, '안내 보내기', 'send');
					act(ctl.primary, function () {
						j.sent = c.clock();
						render();
						if (c.office) c.office.update(j);
						if (live) { dk.emit('sent', { id: j.id, name: j.name }); say('완료 안내를 보냈습니다.'); }
						hintNext();
					});
					ft.appendChild(ctl.primary);
				} else {
					var back = bt('', '오늘 목록');
					ctl.primary = bt('dk-btn--primary', '처음부터 다시');
					on(ctl.primary, 'click', function () { c.restart(ctl.primary); });
					act(back, function () { showTab('today', true); });
					ft.appendChild(el('div', { class: cl('pair-btn') }, [back, ctl.primary]));
				}
			}
			render();
			push(slide, opener, 'sms', j, ctl, had);
			hintNext();
		}

		/* ---------------- actions */
		function setStatus(j, s) {
			j.status = s;
			j.label = null;
			renderToday();
			if (c.office) c.office.update(j);
			if (live) dk.emit('status', { id: j.id, status: s });
		}
		// toast above the tab bar and the action bar (set after the kit places it)
		function say(t) {
			if (!live) return;
			var f = top().querySelector('.' + cl('foot'));
			K.toast(app, t);
			toast.style.bottom = (tabbar.offsetHeight + (f && f.offsetHeight) + 8) + 'px';
		}
		function submitForm(had) {
			var f = st.form, bad = !f.name.trim() ? fName : !f.sym ? symIn.leak : null;
			nameErr.hidden = !!f.name.trim(); symErr.hidden = !!f.sym;
			if (!f.name.trim()) fName.setAttribute('aria-invalid', 'true');
			if (bad) { if (had) bad.focus({ preventScroll: true }); reveal(formView, bad); hintNext(); return; }
			var j = { id: 100 + (++st.made), time: c.clock(), name: f.name.trim(), addr: f.addr.trim() || '주소 미입력', sym: f.sym, tech: '정민재', status: 'new', photo: f.photo, mats: [], tel: f.name.trim() === NEW.name ? NEW.tel : '010-0000-0050' };
			j.note = find(SYMS, j.sym).label;
			st.jobs.unshift(j);
			st.last = j.id;
			st.form = { name: '', addr: '', sym: '', photo: false };
			showTab('today');
			renderToday(j.id);
			todayView.scrollTop = 0;
			say('접수되었습니다. 사무실 화면에도 올라갔습니다.');
			if (live) dk.emit('submit', { id: j.id, name: j.name, sym: j.note });
			if (c.office) c.office.add(j, todayList.firstChild);
			hintNext();
		}
		// [사진 찍기]: a 0.5s viewfinder, a soft flash, then the shot shrinks into the photo slot
		var cam = null;
		function takePhoto() {
			if (st.busy || !live) return Promise.resolve();
			if (dk.reduced || !window.gsap) { st.form.photo = true; renderForm(); hintNext(); return Promise.resolve(); }
			st.busy = true;
			if (!cam) {
				cam = el('div', { class: cl('cam'), 'aria-hidden': 'true' }, [sp('cam-bg'), el('div', { class: cl('cam-scene') }, [art()]), sp('cam-frame'), sp('cam-shutter'), sp('cam-flash')]);
				app.appendChild(cam);
			}
			var bg = cam.firstChild, scene = bg.nextSibling, flash = cam.lastChild, all = [scene, bg, cam];
			cam.classList.add('is-on');
			dk.set(all, { clearProps: 'transform,opacity' });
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
				dk.to(scene, { x: b.left + b.width / 2 - a.left - a.width / 2, y: b.top + b.height / 2 - a.top - a.height / 2, scale: Math.max(b.width / a.width, b.height / a.height), duration: 0.42, ease: 'drawer' });
				dk.to(scene, { opacity: 0, duration: 0.2, delay: 0.22, ease: 'out' });
				dk.fromTo(shot.firstChild, { opacity: 0 }, { opacity: 1, duration: 0.2, delay: 0.22, ease: 'out' });
				dk.to(bg, { opacity: 0, duration: 0.3, ease: 'out' });
				return dk.wait(440);
			}).then(function () {
				cam.classList.remove('is-on', 'is-shot');
				dk.set(all, { clearProps: 'transform,opacity' });
				st.busy = false;
				hintNext();
			});
		}

		/* ---------------- hint: the next place to press is always marked */
		function hintNext() {
			if (!live || c.quiet()) return;
			var t = nextTarget();
			dk.hint(t);
			if (t) { var v = t.closest('.' + cl('view')); if (v) reveal(v, t); }
		}
		function nextTarget() {
			var l = api.layers[api.layers.length - 1];
			if (st.busy) return null;
			if (l && l.kind === 'sms') return l.ctl.primary;
			if (l) {
				var ctl = l.ctl, j = ctl.job, sug = SUGGEST[j.sym];
				if (j.status === 'work' && sug && !j.mats.length && !ctl.touched) return ctl.mats[sug];
				if (j.status === 'work' && !j.signed) return ctl.sign.box;
				return ctl.primary;
			}
			if (st.tab === 'form') {
				var f = st.form;
				return !f.name.trim() ? fName : !f.sym ? symIn.leak.parentNode : !f.photo ? camBtn : submit;
			}
			if (st.tab === 'done') return doneList.firstChild || api.tabs.today;
			var mine = find(st.jobs, st.last);
			if (mine && (mine.status !== 'done' || !mine.sent)) return todayList.querySelector('[data-id="' + mine.id + '"]');
			return mine ? api.tabs.done : newBtn;
		}
		function focusNext() {
			var t = nextTarget();
			if (t && t.classList.contains(cl('sign'))) t = top().querySelector('.' + cl('alt'));
			else if (t && t.tagName === 'LABEL') t = t.querySelector('input');
			if (t) t.focus({ preventScroll: true });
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
			return step.wait(200).then(function () { t.classList.add('is-pressed'); return step.wait(130); }).then(function () {
				t.classList.remove('is-pressed');
				dk.to(touch, { opacity: 0, duration: 0.15, ease: 'out' });
			});
		}
		function type(step, input, text, ms) {
			var i = 0;
			input.classList.add('is-typing');
			api.typing = { input: input, text: text };
			function next() {
				if (i >= text.length) { input.classList.remove('is-typing'); api.typing = null; return Promise.resolve(); }
				input.value = text.slice(0, ++i);
				return step.wait(ms || 85).then(next);
			}
			return next();
		}
		// a takeover can land mid-tap: stop the finger's tweens, then hide it
		function untouch() {
			if (api.typing) { api.typing.input.value = api.typing.text; api.typing = null; }
			if (window.gsap) window.gsap.killTweensOf(touch);
			touch.style.opacity = '0';
			[].forEach.call(app.querySelectorAll('.is-pressed, .is-typing'), function (n) { n.classList.remove('is-pressed', 'is-typing'); });
		}

		api.showTab = showTab; api.hintNext = hintNext; api.tap = tap; api.type = type; api.untouch = untouch;
		api.takePhoto = takePhoto; api.reveal = reveal; api.submit = submitForm;
		api.el = { newBtn: newBtn, fName: fName, fAddr: fAddr, sym: symIn, camBtn: camBtn, submit: submit, formView: formView };
		renderToday();
		showTab(st.tab);
		return api;
	}

	/* ------------------------------------------------------------ the office table (pair / full) */
	function createOffice(host, st, dk, full, restart, wrap) {
		var w = K.win(host, { title: '현장 접수 관리' });
		if (full) {
			var again = bt(cl('restart'), '처음부터 다시');
			dk.on(again, 'click', function () { restart(again); });
			w.tools.appendChild(again);
		}
		var counts = el('div', { class: cl('counts') }), tbody = el('tbody');
		var cols = [['시각', 'num'], ['고객'], ['증상', 'c-sym'], ['기사', 'c-tech'], ['상태'], ['사진', 'c-photo']];
		w.body.appendChild(el('div', { class: cl('obody') }, [counts, el('div', { class: 'dk-table-wrap ' + cl('twrap') }, [el('table', { class: 'dk-table ' + cl('table') }, [
			el('caption', { class: 'visually-hidden', text: '오늘 현장 접수 (예시)' }),
			el('thead', null, [el('tr', null, cols.map(function (x) { return el('th', { scope: 'col', class: x[1] ? cl(x[1]) : null, text: x[0] }); }))]), tbody
		])]), pp('onote', '휴대폰에서 접수하거나 상태를 바꾸면 이 표에 바로 반영됩니다.')]));
		function tr(j) {
			var s = STATUS[j.status];
			return el('tr', { dataset: { id: String(j.id) } }, [
				el('td', { class: cl('num'), text: j.time }), el('td', { text: j.name }), el('td', { class: cl('c-sym'), text: j.note }), el('td', { class: cl('c-tech'), text: j.tech }),
				el('td', null, [K.chip(j.sent ? '완료, 안내 보냄' : j.label || s[0], s[1])]), el('td', { class: cl('c-photo') }, [sp(j.photo ? 'has' : 'none', j.photo ? '있음' : '없음')])
			]);
		}
		function tally() {
			var n = { new: 0, work: 0, done: 0 };
			st.jobs.forEach(function (j) { n[j.status] += 1; });
			counts.textContent = '';
			[['오늘 접수', st.jobs.length], ['접수', n.new], ['작업 중', n.work], ['완료', n.done]].forEach(function (x) {
				counts.appendChild(el('p', { class: cl('count') }, [el('span', { class: 'dk-label', text: x[0] }), sp('count-n', x[1] + '건')]));
			});
		}
		function fresh(r) { if (!dk.reduced) { r.classList.add('dk-row--new'); setTimeout(function () { r.classList.remove('dk-row--new'); }, 1300); } }
		var api = { win: w.win, link: null }, q = Promise.resolve();
		function queue(fn) { q = q.then(fn); return q; }
		function travel() {
			var link = api.link;
			if (!link || dk.reduced || !window.gsap || !link.offsetWidth) return dk.wait(dk.reduced ? 0 : 500);
			dk.fromTo(link.firstChild, { x: 0, opacity: 1 }, { x: link.offsetWidth - 12, duration: 0.5, ease: 'inOut' });
			dk.to(link.firstChild, { opacity: 0, duration: 0.15, delay: 0.5 });
			return dk.wait(500);
		}
		// a new 접수: a copy of the phone's row lifts off and flies into the top of the table
		api.add = function (j, from) {
			return queue(function () {
				var row = tr(j);
				row.style.opacity = '0';
				tbody.insertBefore(row, tbody.firstChild);
				tally();
				if (!from || dk.reduced || !window.gsap) { row.style.opacity = ''; fresh(row); return dk.wait(dk.reduced ? 0 : 300); }
				var a = from.getBoundingClientRect(), b = row.getBoundingClientRect(), hr = wrap.getBoundingClientRect();
				var g = from.cloneNode(true);
				g.className = 'dk-list__item ' + cl('row') + ' ' + cl('ghost');
				g.setAttribute('aria-hidden', 'true');
				g.style.cssText = 'left:' + (a.left - hr.left) + 'px;top:' + (a.top - hr.top) + 'px;width:' + a.width + 'px';
				wrap.appendChild(g);
				dk.fromTo(g, { scale: 1 }, { scale: 1.04, duration: 0.15, ease: 'out' });
				dk.to(g, { x: b.left - a.left, y: b.top - a.top + (b.height - a.height) / 2, scale: 1, duration: 0.55, delay: 0.1, ease: 'inOut' });
				dk.to(g, { opacity: 0, duration: 0.18, delay: 0.5, ease: 'out' });
				return dk.wait(640).then(function () { g.remove(); row.style.opacity = ''; fresh(row); });
			});
		};
		api.update = function (j) {
			return queue(travel).then(function () {
				var old = tbody.querySelector('tr[data-id="' + j.id + '"]');
				if (!old) return;
				var row = tr(j);
				tbody.replaceChild(row, old);
				fresh(row);
				tally();
			});
		};
		st.jobs.forEach(function (j) { tbody.appendChild(tr(j)); });
		tally();
		return api;
	}

	/* ------------------------------------------------------------ poster: the phone at its own size, scaled to the card */
	function poster(root) {
		var wrap = el('div', { class: P + ' ' + P + '--poster', inert: '' }), col = el('div', { class: cl('phonecol') });
		root.appendChild(wrap);
		wrap.appendChild(col);
		var jobs = seed();
		jobs.unshift({ id: 9, time: '15:40', name: NEW.name, addr: NEW.addr, sym: NEW.sym, note: '누수', tech: '정민재', status: 'new', photo: true, mats: [], tel: NEW.tel });
		createApp({ host: col, dk: null, st: { jobs: jobs, tab: 'today', form: { name: '', addr: '', sym: '', photo: false }, made: 0 }, frame: true, fit: false, clock: function () { return '15:40'; }, quiet: function () { return true; } });
		var h = root.getBoundingClientRect().height || 250;
		col.style.transform = 'translateX(-50%) scale(' + Math.min(1, Math.max(0.6, (h - 24) / 380)).toFixed(3) + ')';
	}

	/* ------------------------------------------------------------ mount */
	function mount(root, opts) {
		var dk = opts.dk, mode = opts.mode === 'pair' || opts.mode === 'full' ? opts.mode : 'mini', bare = opts.frame === false;
		if (bare) mode = 'mini';
		var duo = mode !== 'mini', prefill = opts.prefill === true;
		var st = { jobs: seed(), tab: prefill || opts.screen === 'form' || duo && opts.auto !== false ? 'form' : 'today', made: 0, last: 0, busy: false,
			form: prefill ? { name: NEW.name, addr: NEW.addr, sym: NEW.sym, photo: true } : { name: '', addr: '', sym: '', photo: false } };
		// seedJob joins the list before anything is drawn, so table, counts and phone agree (any status words count as 접수)
		var sj = duo && opts.seedJob;
		if (sj) {
			var sy = SYMS.filter(function (x) { return x.label === sj.symptom; })[0] || SYMS[3], k = { '작업 중': 'work', '완료': 'done' }[sj.status] || 'new';
			st.jobs.unshift({ id: 99, time: sj.time || '방금', name: sj.name || NEW.name, addr: sj.addr || '', sym: sy.id, note: sj.symptom || sy.label, tech: sj.tech || sj.from || '-',
				status: k, label: sj.status && sj.status !== STATUS[k][0] ? sj.status : null, photo: !!sj.photo, mats: [], tel: NEW.tel });
		}
		var min = 15 * 60 + 37, lapOn = true, slot = root.parentNode;
		var clock = function () { min += 3; return Math.floor(min / 60) + ':' + ('0' + min % 60).slice(-2); };
		var restart = function (b) { if (REF && doc.activeElement === b) REF.add(slot); dk.restart(); };
		var wrap = el('div', { class: P + ' ' + P + '--' + (bare ? 'bare' : mode) + (mode === 'full' ? ' dk-free' : '') }), col = el('div', { class: cl('phonecol') }), office = null;
		root.appendChild(wrap);
		wrap.appendChild(col);
		if (duo) {
			var link = el('div', { class: cl('link'), 'aria-hidden': 'true' }, [sp('link-dot')]), oc = el('div', { class: cl('officecol') });
			wrap.appendChild(link);
			wrap.appendChild(oc);
			office = createOffice(oc, st, dk, mode === 'full', restart, wrap);
			office.link = link;
		}
		var app = createApp({ host: col, dk: dk, st: st, frame: !bare, width: duo ? 300 : null, office: office, clock: clock, restart: restart, h: mode === 'full' ? 'h2' : 'h3', quiet: function () { return lapOn; } });
		// the pause button sits in the phone's status row (right of the island)
		var status = el('div', { class: cl('status') });
		if (opts.pause === false) { /* host has its own */ }
		else if (bare) { status.classList.add((parseFloat(getComputedStyle(slot).paddingTop) || 0) >= 40 ? cl('status--up') : cl('status--in')); col.appendChild(status); }
		else app.screen.appendChild(status);
		if (REF && REF.has(slot)) { REF.delete(slot); app.tabs[st.tab].focus({ preventScroll: true }); }

		var E = app.el;
		function fill() { st.form = { name: NEW.name, addr: NEW.addr, sym: NEW.sym, photo: true }; app.showTab('form'); }
		function stop(reason) {
			lapOn = false;
			app.untouch();
			if (reason === 'reduced') { fill(); if (duo) app.submit(); else E.formView.scrollTop = E.formView.scrollHeight; }
			else if (reason === 'takeover' && st.tab === 'form') { st.form.name = E.fName.value; st.form.addr = E.fAddr.value; }
			app.hintNext();
		}
		if (prefill || opts.auto === false) { lapOn = false; app.hintNext(); return {}; }
		// mini: fill the form and stop at [접수하기] for the visitor. pair/full: press it too, so the office row lands within ~5s
		var ms = duo ? 55 : 85;
		dk.auto(async function (step) {
			await step.wait(duo ? 600 : 900);
			if (st.tab !== 'form') { await app.tap(step, E.newBtn); app.showTab('form'); await step.wait(450); }
			await app.tap(step, E.fName); await app.type(step, E.fName, NEW.name, ms); st.form.name = NEW.name;
			await step.wait(duo ? 120 : 220);
			await app.tap(step, E.fAddr); await app.type(step, E.fAddr, NEW.addr, ms); st.form.addr = NEW.addr;
			var opt = E.sym[NEW.sym].parentNode;
			app.reveal(E.formView, opt); await step.wait(duo ? 160 : 400);
			await app.tap(step, opt); st.form.sym = NEW.sym; E.sym[NEW.sym].checked = true;
			app.reveal(E.formView, E.camBtn); await step.wait(duo ? 200 : 600);
			await app.tap(step, E.camBtn); await app.takePhoto();
			await step.wait(duo ? 250 : 500);
			if (duo) { await app.tap(step, E.submit); app.submit(); await step.wait(900); }
		}, { controls: status, onStop: stop });
		return {};
	}

	S.demos.register('field-app', {
		title: '현장 접수 앱',
		learn: '사진을 찍어 접수하면 사무실에 바로 올라가고, 끝나면 고객 안내까지 이어지는 모습',
		poster: poster,
		mount: mount
	});
})();
