/* 손덜 데모 followup-board: 고객 관리 보드 (PLAN-v2.md 5.10). An office screen, not a phone.
	 Four columns (문의, 견적 보냄, 계약, 완료) and a detail panel. The first lap turns three messenger bubbles into cards in
	 문의, marks the one left unanswered for three days and lifts it to the top. Cards move by dragging (mouse and pen) or by
	 their [다음 단계로] button (keyboard and touch). A reply draft goes out only after [보내기 승인]. Every name and amount is
	 invented (예시); column counts and sums always match the cards.
	 mount opts: mode mini | pair | full, auto:false (skip the first lap). Events: move, reply. Selectors: .dm-followup-board. */
(function () {
	'use strict';
	var S = window.Sondeol;
	if (!S || !S.demos || !S.dk) return;
	var K = S.dk, el = K.el, doc = document, P = 'dm-followup-board';
	var REF = window.WeakSet ? new WeakSet() : null;   // slots restarted from the keyboard get their focus back

	/* ------------------------------------------------------------ data (예시: 인테리어) */
	var STAGES = [['ask', '문의'], ['quote', '견적 보냄'], ['deal', '계약'], ['done', '완료']];
	function stageName(s) { for (var i = 0; i < STAGES.length; i++) if (STAGES[i][0] === s) return STAGES[i][1]; return ''; }
	function order(s) { for (var i = 0; i < STAGES.length; i++) if (STAGES[i][0] === s) return i; return -1; }
	function nextStage(s) { for (var i = 0; i < STAGES.length - 1; i++) if (STAGES[i][0] === s) return STAGES[i + 1][0]; return null; }
	function seed() {
		return [
			{ id: 1, name: '김서윤', title: '욕실 리모델링 견적', stage: 'ask', when: '오늘', rank: 1, quote: 5600000,
				thread: [['in', '욕실 전체 리모델링 견적 받을 수 있을까요? 4평 정도예요.', '오늘 10:12'], ['in', '타일은 밝은 색으로 생각하고 있어요.', '오늘 10:14']],
				draft: '김서윤 님, 문의 감사합니다. 4평 욕실 전체 리모델링은 현장을 보고 정확한 견적을 드립니다. 이번 주 중 방문 가능한 시간을 알려 주세요.', memo: '' },
			{ id: 2, name: '이도현', title: '주방 싱크대 교체', stage: 'ask', when: '3일 전', rank: 3, late: true, quote: 1300000,
				thread: [['in', '주방 싱크대 교체 가능한가요? 상판도 같이요.', '11월 27일 19:40'], ['in', '사진 보내 드립니다. 길이는 2m 정도예요.', '11월 27일 19:42'], ['in', '언제쯤 견적 받을 수 있을까요?', '11월 28일 09:05']],
				draft: '이도현 님, 답이 늦어 죄송합니다. 보내 주신 사진으로 보면 싱크대와 상판 교체는 130만 원 안팎입니다. 방문 가능한 날을 알려 주시면 정확한 견적을 드리겠습니다.', memo: '상판 길이 2m, 방문 전 확인' },
			{ id: 3, name: '박지호', title: '베란다 확장', stage: 'ask', when: '어제', rank: 2, quote: 3900000,
				thread: [['in', '베란다 확장 비용이 궁금합니다.', '어제 18:20'], ['in', '30평대 아파트 거실 쪽이에요.', '어제 18:22']],
				draft: '박지호 님, 베란다 확장은 구조 확인이 먼저 필요합니다. 방문 날짜를 정해 주시면 견적서를 함께 가져가겠습니다.', memo: '' },
			{ id: 4, name: '최하린', title: '거실 도배와 장판', stage: 'quote', when: '2일 전', rank: 2, amount: 4200000,
				thread: [['in', '거실 도배랑 장판 같이 하면 얼마일까요?', '11월 26일 11:30'], ['out', '견적서 보내 드렸습니다. 확인 부탁드립니다.', '11월 28일 15:10']],
				draft: '최하린 님, 보내 드린 도배와 장판 견적에서 고치고 싶은 부분이 있으면 알려 주세요.', memo: '' },
			{ id: 5, name: '정민재', title: '현관 중문 설치', stage: 'quote', when: '5일 전', rank: 5, amount: 1850000, follow: true,
				thread: [['in', '현관 중문 설치 견적 부탁드려요.', '11월 23일 14:00'], ['out', '견적서 보내 드렸습니다. 궁금한 점은 편하게 물어 보세요.', '11월 25일 10:30']],
				draft: '정민재 님, 지난주 보내 드린 중문 견적은 확인해 보셨는지요. 궁금한 점이 있으면 편하게 말씀해 주세요.', memo: '금요일 오후 통화 가능' },
			{ id: 6, name: '강예은', title: '주방과 욕실 리모델링', stage: 'deal', when: '착공 12월 4일', rank: 1, amount: 6300000, tag: '착공 12월 4일',
				thread: [['out', '계약서 보내 드렸습니다.', '11월 21일 16:00'], ['in', '서명해서 보냈어요. 12월 4일 착공 맞죠?', '11월 22일 09:12']], draft: '', memo: '자재 발주 12월 1일' },
			{ id: 7, name: '조우진', title: '창호 교체', stage: 'deal', when: '계약 11월 25일', rank: 2, amount: 2400000,
				thread: [['in', '창호 교체 계약할게요.', '11월 25일 13:40'], ['out', '감사합니다. 실측 날짜를 잡아 드리겠습니다.', '11월 25일 14:05']], draft: '', memo: '' },
			{ id: 8, name: '윤소율', title: '욕실 타일 보수', stage: 'done', when: '완료 11월 20일', rank: 1,
				thread: [['out', '보수 끝났습니다. 사용해 보시고 불편한 점 알려 주세요.', '11월 20일 17:10']], draft: '', memo: '' },
			{ id: 9, name: '장태오', title: '방 2개 도배', stage: 'done', when: '완료 11월 18일', rank: 2,
				thread: [['out', '도배 마쳤습니다. 감사합니다.', '11월 18일 16:30']], draft: '', memo: '' }
		];
	}
	function sortCards(list) {
		return list.slice().sort(function (a, b) { return (b.late ? 1 : 0) - (a.late ? 1 : 0) || (b.follow ? 1 : 0) - (a.follow ? 1 : 0) || a.rank - b.rank; });
	}
	function needsReply(c) { return !!(c.late || c.follow || (c.stage === 'ask' && !c.replied)); }

	var IC = {
		next: '<path d="m9.5 6 6 6-6 6"/>',
		close: '<path d="m7 7 10 10M17 7 7 17"/>',
		pen: '<path d="M5 19h4L19 9l-4-4L5 15z"/><path d="m13.5 6.5 4 4"/>',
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

	/* ------------------------------------------------------------ the board */
	// c: { host, dk|null, st, mode }
	function createBoard(c) {
		var dk = c.dk, st = c.st, live = !!dk;
		var on = function (t, type, fn) { if (live) dk.on(t, type, fn); };
		var w = K.win(c.host, { title: '고객 관리 보드' });
		var api = { win: w.win, tools: w.tools, cols: {}, cards: {} };
		if (c.mode === 'full' && live) {
			var again = el('button', { class: 'dk-btn ' + P + '__restart', type: 'button', text: '처음부터 다시' });
			on(again, 'click', function () { c.restart(again); });
			api.restart = again;
			w.tools.appendChild(again);
		}
		var body = el('div', { class: P + '__body' });
		var board = el('div', { class: P + '__board', role: 'list', 'aria-label': '단계별 고객' });
		var end = el('div', { class: P + '__end', hidden: true });
		body.appendChild(el('div', { class: P + '__main' }, [board, end]));
		w.body.appendChild(body);
		STAGES.forEach(function (s) {
			var count = el('span', { class: 'dk-chip dk-chip--idle ' + P + '__count' });
			var sum = el('span', { class: P + '__sum' });
			var list = el('div', { class: P + '__cards' });
			var empty = el('p', { class: P + '__empty', text: s[0] === 'ask' ? '새 문의가 여기에 모입니다.' : '카드가 없습니다.' });
			var col = el('section', { class: P + '__col', role: 'listitem', 'aria-label': s[1], dataset: { stage: s[0] } }, [
				el('div', { class: P + '__colhead' }, [el(c.h || 'h3', { class: P + '__colname', text: s[1] }), count, sum]), list, empty
			]);
			board.appendChild(col);
			api.cols[s[0]] = { el: col, list: list, count: count, sum: sum, empty: empty };
		});

		/* ---------------- detail panel: a side column on wide full screens, a slide-over panel elsewhere */
		var panel = el('aside', { class: P + '__panel', 'aria-label': '고객 상세' });
		var pHead = el('div', { class: P + '__phead' });
		var pBody = el('div', { class: P + '__pbody' });
		var pFoot = el('div', { class: P + '__pfoot' });
		panel.appendChild(pHead); panel.appendChild(pBody); panel.appendChild(pFoot);
		body.appendChild(panel);
		on(panel, 'keydown', function (e) { if (e.key === 'Escape' && st.open) { e.stopPropagation(); closePanel(); } });
		api.panel = panel;

		function cardEl(cd) {
			var chip = cd.late ? K.chip('3일째 답 없음', 'danger') : cd.follow ? K.chip('다시 연락할 때', 'warn') : cd.replied ? K.chip('답장 보냄 오늘', 'ok') : cd.tag ? K.chip(cd.tag, 'info') : null;
			var open = el('button', { class: P + '__open', type: 'button', 'aria-label': cd.name + ', ' + cd.title + (cd.late ? ', 3일째 답 없음' : cd.follow ? ', 다시 연락할 때' : '') + ', 상세 보기' }, [cd.name]);
			var nx = nextStage(cd.stage);
			var move = nx ? el('button', { class: P + '__move', type: 'button', 'aria-label': cd.name + ' 카드를 ' + stageName(nx) + ' 단계로', title: '다음 단계로: ' + stageName(nx) }, [icon('next')]) : null;
			var card = el('article', { class: 'dk-card ' + P + '__card' + (cd.late ? ' is-late' : '') + (st.open === cd.id ? ' is-selected' : ''), dataset: { id: String(cd.id) } }, [
				el('div', { class: P + '__card-top' }, [el(c.h === 'h2' ? 'h3' : 'h4', { class: P + '__card-n' }, [open]), el('span', { class: P + '__when', text: cd.stage === 'ask' || cd.stage === 'quote' ? cd.when : '' })]),
				el('p', { class: P + '__card-t', text: cd.title }),
				el('div', { class: P + '__card-bot' }, [
					el('span', { class: P + '__card-info' }, [cd.amount ? el('span', { class: P + '__amt', text: K.won(cd.amount) }) : null, chip,
						(cd.stage === 'deal' || cd.stage === 'done') && !cd.tag ? el('span', { class: P + '__when', text: cd.when }) : null]),
					move
				])
			]);
			on(open, 'click', function () { if (card._dragged) { card._dragged = false; return; } openPanel(cd, open); });
			if (move) on(move, 'click', function () { moveCard(cd, nx, move); });
			if (live) drag(card, cd);
			api.cards[cd.id] = { el: card, open: open, move: move };
			return card;
		}
		// rebuild the columns; keyboard focus stays on the same card's button
		function render() {
			var fa = doc.activeElement, fc = fa && board.contains(fa) && fa.closest('.' + P + '__card'), fk = fc && fa.classList.contains(P + '__move') ? 'move' : 'open';
			api.renders = (api.renders || 0) + 1;
			api.cards = {};
			STAGES.forEach(function (s) {
				var col = api.cols[s[0]];
				var list = sortCards(st.cards.filter(function (cd) { return cd.stage === s[0]; }));
				col.list.textContent = '';
				list.forEach(function (cd) { col.list.appendChild(cardEl(cd)); });
				var shown = list.filter(function (cd) { return !cd.pending; });
				col.count.textContent = shown.length + '건';
				var sum = shown.reduce(function (a, cd) { return a + (cd.amount || 0); }, 0);
				col.sum.textContent = (s[0] === 'quote' || s[0] === 'deal') && sum ? K.won(sum) : '';
				col.empty.hidden = list.length > 0;
			});
			list2pending();
			if (fc && api.cards[fc.dataset.id]) (api.cards[fc.dataset.id][fk] || api.cards[fc.dataset.id].open).focus({ preventScroll: true });
		}
		function list2pending() {
			st.cards.forEach(function (cd) { if (cd.pending && api.cards[cd.id]) api.cards[cd.id].el.classList.add('is-pending'); });
		}
		// FLIP: cards glide from where they were to where the new order puts them
		function rects() {
			var r = {};
			Object.keys(api.cards).forEach(function (id) { r[id] = api.cards[id].el.getBoundingClientRect(); });
			return r;
		}
		function flip(before, special) {
			if (!live || dk.reduced || !window.gsap) return;
			Object.keys(api.cards).forEach(function (id) {
				var a = (special && special[id]) || before[id];
				if (!a) return;
				var b = api.cards[id].el.getBoundingClientRect();
				var dx = a.left - b.left, dy = a.top - b.top;
				if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
				dk.fromTo(api.cards[id].el, { x: dx, y: dy }, { x: 0, y: 0, duration: 0.42, ease: 'drawer', clearProps: 'transform' });
			});
		}
		api.render = render;
		api.rects = rects;
		api.flip = flip;

		function moveCard(cd, stage, opener, fromRect) {
			if (!stage || stage === cd.stage) return;
			var hadFocus = live && opener && doc.activeElement === opener, inPanel = opener && panel.contains(opener);
			var before = rects();
			var from = cd.stage;
			cd.stage = stage;
			if (stage === 'quote' && !cd.amount) cd.amount = cd.quote;
			if (stage === 'quote') { cd.when = '오늘'; cd.rank = 0; cd.late = false; }
			if (stage === 'deal') { cd.when = '계약 오늘'; cd.rank = 0; cd.follow = false; cd.tag = ''; }
			if (stage === 'done') { cd.when = '완료 오늘'; cd.rank = 0; cd.tag = ''; }
			if (from === 'ask' || stage !== 'quote') cd.replied = false;
			render();
			var sp = {};
			if (fromRect) sp[cd.id] = fromRect;
			flip(before, sp);
			if (st.open === cd.id) fillPanel(cd);
			if (live) { dk.toast(cd.name + ' 카드를 ' + stageName(stage) + ro(stageName(stage)) + ' 옮겼습니다.'); dk.emit('move', { id: cd.id, from: from, to: stage }); }
			if (hadFocus && inPanel) c.focus();
			else if (hadFocus && api.cards[cd.id]) (api.cards[cd.id].move || api.cards[cd.id].open).focus({ preventScroll: true });
			c.next();
		}
		function ro(word) { var k = (word.charCodeAt(word.length - 1) - 0xAC00) % 28; return k > 0 && k !== 8 ? '으로' : '로'; }
		api.moveCard = moveCard;

		// drag a card to another column (mouse and pen; touch scrolls the board and uses the buttons)
		// the card itself stays as a faded placeholder; a copy follows the pointer above the scrolling columns
		function drag(card, cd) {
			on(card, 'pointerdown', function (e) {
				if (e.pointerType === 'touch' || e.button !== 0 || e.target.closest('.' + P + '__move')) return;
				var x0 = e.clientX, y0 = e.clientY, going = false, over = null, pid = e.pointerId, ghost = null, r0 = null, hostR = null;
				function colAt(x, y) {
					var hit = doc.elementFromPoint(x, y);
					return hit && hit.closest ? hit.closest('.' + P + '__col') : null;
				}
				function move(ev) {
					if (ev.pointerId !== pid) return;
					var dx = ev.clientX - x0, dy = ev.clientY - y0;
					if (!going) {
						if (Math.abs(dx) + Math.abs(dy) < 6) return;
						going = true;
						r0 = card.getBoundingClientRect(); hostR = c.host.getBoundingClientRect();
						ghost = card.cloneNode(true);
						ghost.classList.add(P + '__ghost');
						ghost.setAttribute('aria-hidden', 'true');
						ghost.style.width = r0.width + 'px';
						ghost.style.left = (r0.left - hostR.left) + 'px';
						ghost.style.top = (r0.top - hostR.top) + 'px';
						c.host.appendChild(ghost);
						card.classList.add('is-placeholder');
						dk.hint(null);
					}
					ghost.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(1.5deg)';
					var col = colAt(ev.clientX, ev.clientY);
					if (col && order(col.dataset.stage) <= order(cd.stage)) col = null;   // cards only move forward
					if (col !== over) { if (over) over.classList.remove('is-over'); over = col; if (over) over.classList.add('is-over'); }
				}
				function up(ev) {
					if (ev.pointerId !== pid) return;
					window.removeEventListener('pointermove', move);
					window.removeEventListener('pointerup', up);
					window.removeEventListener('pointercancel', up);
					if (!going) return;
					card._dragged = true;
					setTimeout(function () { card._dragged = false; }, 0);
					if (over) over.classList.remove('is-over');
					var r = ghost.getBoundingClientRect();
					ghost.remove();
					card.classList.remove('is-placeholder');
					if (over) moveCard(cd, over.dataset.stage, null, r);
					else { flip({}, (function () { var o = {}; o[cd.id] = r; return o; })()); c.next(); }
				}
				window.addEventListener('pointermove', move);
				window.addEventListener('pointerup', up);
				window.addEventListener('pointercancel', up);
			});
		}

		/* ---------------- panel content */
		function fillPanel(cd) {
			pHead.textContent = ''; pBody.textContent = ''; pFoot.textContent = '';
			api.p = {};
			var close = el('button', { class: 'dk-btn dk-btn--icon ' + P + '__close', type: 'button', 'aria-label': '상세 닫기' }, [icon('close')]);
			on(close, 'click', function () { closePanel(); });
			pHead.appendChild(el('div', { class: P + '__ptitle' }, [el(c.h || 'h3', { class: P + '__pname', text: cd.name, tabindex: '-1' }), K.chip(stageName(cd.stage), 'idle')]));
			pHead.appendChild(close);
			pBody.appendChild(el('p', { class: P + '__q', text: cd.title + (cd.amount ? ', ' + K.won(cd.amount) : '') }));
			if (cd.late) pBody.appendChild(el('p', { class: P + '__alert' }, [K.chip('3일째 답 없음', 'danger'), el('span', { text: '마지막 문의에 아직 답하지 않았습니다.' })]));
			if (cd.follow) pBody.appendChild(el('p', { class: P + '__alert' }, [K.chip('다시 연락할 때', 'warn'), el('span', { text: '견적을 보낸 지 5일이 지났습니다.' })]));
			pBody.appendChild(el('p', { class: P + '__sec', text: '대화 기록' }));
			var thread = el('div', { class: 'dk-thread ' + P + '__thread' });
			cd.thread.slice(-3).forEach(function (m, i, arr) {
				var b = el('p', { class: 'dk-sms' + (m[0] === 'out' ? ' dk-sms--out' : '') + (m[3] && i === arr.length - 1 ? ' is-fresh' : '') }, [m[1], el('span', { class: 'dk-sms__meta', text: m[2] })]);
				thread.appendChild(b);
			});
			pBody.appendChild(thread);
			var memo = el('textarea', { class: 'dk-textarea ' + P + '__memo', rows: '2', placeholder: '이 고객에 대해 남길 메모' });
			memo.value = cd.memo;
			on(memo, 'input', function () { cd.memo = memo.value; });
			pBody.appendChild(el('label', { class: 'dk-field' }, [el('span', { class: P + '__sec', text: '메모' }), memo]));
			var nx = nextStage(cd.stage);
			var mv = nx ? el('button', { class: 'dk-btn', type: 'button' }, [el('span', { text: '다음 단계로: ' + stageName(nx) })]) : null;
			if (mv) on(mv, 'click', function () { moveCard(cd, nx, mv); });
			var kb = function (b, fn) { on(b, 'click', function (e) { var had = e.detail === 0; fn(); if (had) c.focus(); }); };
			if (needsReply(cd) && cd.draft) {
				if (st.drafting === cd.id) {
					var ta = el('textarea', { class: 'dk-textarea ' + P + '__draft', rows: '4', 'aria-label': '답장 초안' });
					ta.value = st.draftText;
					on(ta, 'input', function () { st.draftText = ta.value; });
					var edit = el('button', { class: 'dk-btn', type: 'button' }, [icon('pen'), el('span', { text: '고치기' })]);
					var send = el('button', { class: 'dk-btn dk-btn--primary', type: 'button' }, [icon('send'), el('span', { text: '보내기 승인' })]);
					on(edit, 'click', function () { ta.focus({ preventScroll: true }); ta.setSelectionRange(ta.value.length, ta.value.length); });
					var err = el('p', { class: 'dk-error', hidden: true, text: '보낼 내용을 적어 주세요' });
					on(ta, 'input', function () { if (ta.value.trim()) { err.hidden = true; ta.removeAttribute('aria-invalid'); } });
					kb(send, function () { approve(cd); });
					pBody.appendChild(el('div', { class: P + '__draftbox' }, [el('p', { class: P + '__sec', text: '답장 초안' }), ta, err,
						el('p', { class: P + '__note', text: '승인해야 고객에게 나갑니다.' }), el('div', { class: P + '__btns' }, [edit, send])]));
					api.p.send = send; api.p.ta = ta; api.p.err = err;
					if (mv) pFoot.appendChild(mv);
				} else {
					var mk = el('button', { class: 'dk-btn dk-btn--primary', type: 'button' }, [icon('pen'), el('span', { text: '답장 초안 만들기' })]);
					kb(mk, function () { makeDraft(cd); });
					pFoot.appendChild(mk);
					if (mv) pFoot.appendChild(mv);
					api.p.make = mk;
				}
			} else if (mv) {
				if (cd.stage === 'ask' || cd.stage === 'quote') mv.classList.add('dk-btn--primary');
				pFoot.appendChild(mv);
			}
			api.p.move = mv;
			api.p.close = close;
			pFoot.hidden = !pFoot.firstChild;
		}
		function makeDraft(cd) {
			st.drafting = cd.id;
			st.draftText = '';
			fillPanel(cd);
			var ta = api.p.ta;
			if (live && !dk.reduced) {
				// the draft writes itself in quickly (about 0.6s), a cue that a machine prepared it and a person approves it
				var full = cd.draft, steps = 12, i = 0;
				var tick = function () {
					if (!ta.isConnected || st.drafting !== cd.id) return;
					i += 1;
					ta.value = st.draftText = full.slice(0, Math.ceil(full.length * i / steps));
					if (i < steps) dk.wait(50).then(tick); else c.next();
				};
				tick();
			} else { ta.value = st.draftText = cd.draft; }
			var box = ta.parentNode;
			pBody.scrollTo({ top: box.offsetTop - 8, behavior: live && !dk.reduced ? 'smooth' : 'auto' });
			c.next();
		}
		function approve(cd) {
			var text = st.draftText.trim();
			if (!text) { api.p.err.hidden = false; api.p.ta.setAttribute('aria-invalid', 'true'); api.p.ta.focus({ preventScroll: true }); return; }
			var msg = ['out', text, '오늘 ' + c.clock(), true];
			cd.thread.push(msg);
			cd.late = false; cd.follow = false; cd.replied = true;
			st.drafting = null;
			var before = rects();
			render();
			flip(before);
			fillPanel(cd);
			if (live) { dk.toast(cd.name + ' 님에게 답장을 보냈습니다.'); dk.emit('reply', { id: cd.id }); }
			msg[3] = false;
			c.next();
		}
		function openPanel(cd, opener) {
			st.open = cd.id;
			st.opener = opener;
			if (st.drafting && st.drafting !== cd.id) st.drafting = null;
			fillPanel(cd);
			Object.keys(api.cards).forEach(function (id) { api.cards[id].el.classList.toggle('is-selected', +id === cd.id); });
			panel.classList.add('is-open');
			body.classList.add('has-panel');
			if (live && opener && doc.activeElement === opener) { var h = pHead.querySelector('[tabindex="-1"]'); if (h) h.focus({ preventScroll: true }); }
			c.next();
		}
		function closePanel() {
			var o = st.opener;
			st.open = null;
			st.drafting = null;
			panel.classList.remove('is-open');
			body.classList.remove('has-panel');
			Object.keys(api.cards).forEach(function (id) { api.cards[id].el.classList.remove('is-selected'); });
			fillEmpty();
			if (o && o.isConnected && panel.contains(doc.activeElement)) o.focus({ preventScroll: true });
			c.next();
		}
		function fillEmpty() {
			pHead.textContent = ''; pBody.textContent = ''; pFoot.textContent = ''; pFoot.hidden = true;
			api.p = {};
			pBody.appendChild(el('p', { class: P + '__pempty', text: '카드를 누르면 대화 기록과 메모가 여기에 보입니다.' }));
		}
		api.openPanel = openPanel;
		api.closePanel = closePanel;
		api.end = end;
		api.body = body;
		api.board = board;
		fillEmpty();
		render();
		return api;
	}

	/* ------------------------------------------------------------ poster */
	function poster(root) {
		var wrap = el('div', { class: P + ' ' + P + '--poster', inert: '' }), sc = el('div', { class: P + '__scale' });
		root.appendChild(wrap);
		wrap.appendChild(sc);
		var r = root.getBoundingClientRect(), k = (r.width || 400) / 820;
		sc.style.cssText = 'height:' + Math.round((r.height || 250) / k) + 'px;transform:scale(' + k.toFixed(4) + ')';
		createBoard({ host: sc, dk: null, st: { cards: seed(), open: null }, mode: 'mini', next: function () {}, clock: function () { return '15:20'; } });
	}

	/* ------------------------------------------------------------ mount */
	function mount(root, opts) {
		var dk = opts.dk, mode = opts.mode === 'pair' || opts.mode === 'full' ? opts.mode : 'mini';
		var st = { cards: seed(), open: null, drafting: null, draftText: '' };
		var lapOn = true, slot = root.parentNode;
		var min = 15 * 60 + 18;
		var wrap = el('div', { class: P + ' ' + P + '--' + mode });
		root.appendChild(wrap);
		var asks = st.cards.filter(function (cd) { return cd.stage === 'ask'; });
		var b = createBoard({ host: wrap, dk: dk, st: st, mode: mode, next: function () { hint(); }, h: mode === 'full' ? 'h2' : 'h3',
			restart: function (x) { if (REF && doc.activeElement === x) REF.add(slot); dk.restart(); },
			focus: function () { var t = target(); if (t && t.classList.contains(P + '__card')) t = t.querySelector('button'); if (t) t.focus({ preventScroll: true }); },
			clock: function () { min += 2; return Math.floor(min / 60) + ':' + ('0' + min % 60).slice(-2); } });

		function hint() {
			if (lapOn) return;
			var t = target();
			dk.hint(t);
			if (t) reveal(t);
		}
		function target() {
			var p = b.p || {};
			if (st.open) {
				var cd = st.cards.filter(function (x) { return x.id === st.open; })[0];
				if (p.send) return p.send;
				if (p.make) return p.make;
				if (cd && cd.replied && (cd.stage === 'ask' || cd.stage === 'quote')) return p.move;
				var other = urgent(), overlay = getComputedStyle(p.close).display !== 'none';
				if (other) return overlay ? p.close : b.cards[other.id].el;
				return overlay ? p.close : b.restart || showEnd();
			}
			var u = urgent();
			return u ? b.cards[u.id].el : b.restart || showEnd();
		}
		function urgent() { return sortCards(st.cards.filter(function (x) { return x.late || x.follow; }))[0] || null; }
		function showEnd() {
			if (!b.end.firstChild) {
				var again = el('button', { class: 'dk-btn', type: 'button', text: '처음부터 다시' });
				dk.on(again, 'click', function () { if (REF && doc.activeElement === again) REF.add(slot); dk.restart(); });
				b.end.appendChild(el('p', { text: '답이 늦은 고객이 없습니다. 다른 카드도 옮겨 보거나 처음부터 다시 볼 수 있습니다.' }));
				b.end.appendChild(again);
			}
			b.end.hidden = false;
			return b.end.querySelector('button');
		}
		// keep the hinted card in view inside the sideways-scrolling board
		function reveal(t) {
			var pb = t.closest('.' + P + '__pbody');
			if (pb) {
				var pr = pb.getBoundingClientRect(), tr = t.getBoundingClientRect(), dy = 0;
				if (tr.bottom > pr.bottom - 12) dy = tr.bottom - pr.bottom + 12; else if (tr.top < pr.top) dy = tr.top - pr.top - 12;
				if (dy) pb.scrollTo({ top: pb.scrollTop + dy, behavior: dk.reduced ? 'auto' : 'smooth' });
				return;
			}
			var col = t.closest('.' + P + '__col');
			if (!col) return;
			var br = b.board.getBoundingClientRect(), cr = col.getBoundingClientRect(), d = 0;
			if (cr.left < br.left) d = cr.left - br.left - 12;
			else if (cr.right > br.right) d = cr.right - br.right + 12;
			if (d) b.board.scrollTo({ left: b.board.scrollLeft + d, behavior: dk.reduced ? 'auto' : 'smooth' });
		}

		/* ---------------- the first lap: bubbles become cards */
		var chats = null;
		// a takeover lands mid-lap: settle the data now, draw after the visitor's own click has run
		function stop(reason) {
			lapOn = false;
			// a wide full screen opens the late card in the side panel, so the panel is never an empty column
			if (reason === 'done') { if (mode === 'full' && getComputedStyle(b.panel).position === 'relative') b.openPanel(st.cards.filter(function (x) { return x.id === 2; })[0], null); hint(); return; }
			if (chats) { chats.remove(); chats = null; }
			st.cards.forEach(function (cd) { cd.pending = false; if (cd.id === 2 && !cd.replied && cd.stage === 'ask') cd.late = true; });
			var n0 = b.renders;
			setTimeout(function () { if (b.renders === n0) b.render(); hint(); }, 0);
		}
		if (opts.auto === false) { lapOn = false; hint(); }
		else if (dk.reduced || !window.gsap) { dk.auto(function () {}, { onStop: stop }); }
		else {
			asks.forEach(function (cd) { cd.pending = true; cd.late = false; });
			b.render();
			chats = el('div', { class: P + '__chats', 'aria-hidden': 'true' }, [el('p', { class: P + '__chats-t', text: '메신저에 쌓인 문의' })]);
			asks.slice().reverse().forEach(function (cd, i) {
				chats.appendChild(el('p', { class: P + '__bubble', dataset: { id: String(cd.id) }, style: { '--tilt': (i % 2 ? 2 : -2) + 'deg' } }, [
					el('span', { class: P + '__bubble-n', text: cd.name + ', ' + cd.thread[cd.thread.length - 1][2] }), cd.thread[0][1]
				]));
			});
			b.body.appendChild(chats);
			dk.auto(async function (step) {
				await step.wait(1100);
				dk.to(chats.firstChild, { opacity: 0, duration: 0.2 });
				var order = [3, 2, 1];
				for (var i = 0; i < order.length; i++) {
					var id = order[i];
					var bub = chats.querySelector('[data-id="' + id + '"]'), card = b.cards[id].el;
					var a = bub.getBoundingClientRect(), z = card.getBoundingClientRect();
					card.classList.remove('is-pending');
					st.cards.filter(function (x) { return x.id === id; })[0].pending = false;
					dk.fromTo(card, { x: a.left - z.left, y: a.top - z.top, scale: a.width / z.width, opacity: 0, transformOrigin: '0 0' }, { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.5, ease: 'inOut', clearProps: 'transform,opacity,transformOrigin' });
					dk.to(bub, { x: z.left - a.left, y: z.top - a.top, scale: z.width / a.width, rotation: 0, opacity: 0, transformOrigin: '0 0', duration: 0.5, ease: 'inOut' });
					var col = b.cols.ask;
					col.count.textContent = asks.filter(function (x) { return !x.pending; }).length + '건';
					col.empty.hidden = true;
					await step.wait(380);
				}
				await step.wait(500);
				// 3 days without an answer: the card turns red and moves to the top
				st.cards.filter(function (x) { return x.id === 2; })[0].late = true;
				var before = b.rects();
				b.render();
				var lateCard = b.cards[2].el;
				b.flip(before);
				var chip = lateCard.querySelector('.dk-chip--danger');
				if (chip) dk.fromTo(chip, { scale: 0.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.25, ease: 'out', delay: 0.3 });
				await step.wait(900);
				if (chats) { chats.remove(); chats = null; }
			}, { onStop: stop, controls: opts.pause === false ? el('div') : null });
		}
		return { destroy: function () {} };
	}

	S.demos.register('followup-board', {
		title: '고객 관리 보드',
		learn: '흩어진 문의가 단계별 카드가 되고, 답이 늦은 고객이 먼저 보이는 모습',
		poster: poster,
		mount: mount
	});
})();
