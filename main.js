{
// 진행: 저장, 이야기 흐름, 문제, 연습, 오답, 노래. 화면 부품은 vn.js에 있다
const { ui, over, mode, scene, picture, face, box, play, score, HEART } = VN;
const KEY = 'd1lib-v2', HOURS = ['저녁 8시', '밤 9시', '밤 10시', '밤 11시'], PER = 6;
const fresh = () => ({ name: '', ch: 0, hour: 0, love: { shizuka: 0, hina: 0, rei: 0 }, met: { shizuka: 0, hina: 0, rei: 0 }, seen: {}, on: false });
let D = { run: fresh(), stat: {}, wrong: [], ends: {}, mute: false }, sess = null;
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.stat) D = Object.assign(D, o); } catch {}
Music.on = !D.mute; Voice.on = !D.noVoice; VN.player = () => D.run.name || '히카루';
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch {} };
// 글꼴 조각을 미리 받아 글자가 나중에 바뀌어 보이지 않게 한다
if (document.fonts) { const all = JSON.stringify([BANK, ESSAY, INTRO, HELLO, BYE, EVENT, END, MIDNIGHT]); document.fonts.load('20px Dongle', all).catch(() => {}); document.fonts.load('20px Jua', all).catch(() => {}); }
for (const k in CAST) for (const f of ['base', 'smile', 'shy', 'pout', 'surprise']) new Image().src = art(k + '_' + f);

let ac; function beep(ok) { if (D.mute) return; try { ac = ac || new AudioContext(); const t = ac.currentTime; (ok ? [660, 880] : [300, 240]).forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.07, t + i * .1); g.gain.exponentialRampToValueAtTime(.001, t + i * .1 + .16); o.connect(g).connect(ac.destination); o.start(t + i * .1); o.stop(t + i * .1 + .17); }); } catch {} }


function sound() {
  over.innerHTML = `<div class="pop" role="dialog" aria-label="소리"><label><input type="checkbox" id="h-mute" ${D.mute ? '' : 'checked'}>음악과 효과음</label><label><input type="checkbox" id="h-voice" ${D.noVoice ? '' : 'checked'}>캐릭터 목소리</label><button class="rb" id="p-x">닫기</button></div>`;
  $('#h-mute').onchange = e => { D.mute = !e.target.checked; Music.on = !D.mute; save(); };
  $('#h-voice').onchange = e => { D.noVoice = !e.target.checked; Voice.on = !D.noVoice; save(); };
  $('#p-x').onclick = () => { over.innerHTML = ''; };
}
function drawHud(o = {}) {
  const st = sess && sess.story, r = D.run;
  VN.hud({ time: o.time || (sess ? sess.title : HOURS[r.hour] || '자정'), day: (sess ? sess.title === '자정' : r.on && r.hour >= HOURS.length) && '12.21', place: o.place || (st && sess.title !== '자정' ? CAST[sess.who].place : ''), who: st && sess.who, love: st ? r.love[sess.who] : null, home: title, snd: sound });
}
let Lec; const leave = () => { VN.stopAuto(); if (Lec) Lec.stop(); };

// 첫 화면
function title() {
  leave(); sess = null; mode('title'); $('#hud').hidden = true; scene('campus', true); face(''); Music.play('bgm_title'); picture('title');
  const total = Object.values(D.stat).reduce((a, s) => a + s[0] + s[1], 0), it = (id, ja, ko, off) => `<button id="${id}" ${off ? 'disabled' : ''}><small lang="ja">${ja}</small><b>${ko}</b></button>`;
  ui.innerHTML = `<div class="ttl"><h1 aria-label="D-1 도서관"><small lang="ja">恋する異常心理学</small><b>D-1</b><em>도서관</em><i lang="ja">ディーワンとしょかん</i></h1>
  <nav>${D.run.on ? it('m-cont', 'つづきから', '이어하기') : ''}${it('m-new', 'はじめから', '처음부터')}${it('m-lec', 'かていきょうし', '과외')}${it('m-free', 'れんしゅう', '유형별 연습')}${it('m-wrong', 'まちがいノート', '오답 노트 ' + (D.wrong.length || ''), !D.wrong.length)}${it('m-song', 'おんがく', '캐릭터송')}${it('m-rec', 'きろく', '기록')}</nav></div>`;
  if ($('#m-cont')) $('#m-cont').onclick = hub;
  $('#m-new').onclick = start; $('#m-lec').onclick = () => Lec.list(); $('#m-free').onclick = free; $('#m-wrong').onclick = wrongNote; $('#m-rec').onclick = record; $('#m-song').onclick = () => songs('shizuka');
}
// 노트 한 장. 연습, 오답, 기록이 여기에 적힌다
function note(ja, ko, html, who) {
  leave(); mode('note', who); scene('library'); face(who || '', 'base'); drawHud({ time: ko });
  ui.innerHTML = `<div class="nb"><article><h2>${esc(ko)}<small lang="ja">${ja}</small></h2>${html}</article></div>`;
}
function start() {
  sess = null; note('はじめから', '시험지를 받았다', `<p class="exam"><span>과목</span><b>이상심리학</b></p><p class="exam"><label for="nm">성명</label><input type="text" id="nm" maxlength="8" autocomplete="off" value="${esc(D.run.name)}" placeholder="히카루"></p><p>세 사람이 부를 이름이다. 비워 두면 히카루가 된다.</p><button class="rb" id="go">이야기 시작</button>`, 'shizuka');
  const go = () => { const n = $('#nm').value.trim(); D.run = fresh(); D.run.name = n; D.run.on = true; save(); $('#hud').hidden = true; scene('library'); play(INTRO, hub); };
  $('#go').onclick = go; $('#nm').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) go(); };
}
const tabs = cur => `<div class="tabs" id="chs" role="group" aria-label="시험 범위">${[0, ...Object.keys(CH).map(Number)].map(c => `<button data-c="${c}" aria-pressed="${c === cur}"><b>${c ? c + '회' : '전체'}</b>${c ? `<small>${CH[c]}</small>` : ''}</button>`).join('')}</div>`;
const bindTabs = f => { $('#chs').onclick = e => { const b = e.target.closest('button'); if (!b) return; $('#chs').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); f(+b.dataset.c); }; };
// 인물 고르기: 세로 패널 세 장
function choose3(ask, extra, go) {
  ui.innerHTML = `<div class="sel"><div class="pans">${Object.entries(CAST).map(([k, c]) => { const l = D.run.love[k]; return `<button class="pan" data-w="${k}" style="--bg:url(${art('bg_' + c.bg)})"><span class="in"><img src="${art(k + '_base')}" alt=""><span class="ja" lang="ja">${c.ja}</span><span class="info"><b>${c.name}</b><span>${c.place}</span><span>${c.style}</span><span class="hs" aria-label="호감도 ${l}">${[0, 1, 2, 3, 4].map(i => `<i class="${l >= i * 10 + 5 ? 'f' : ''}">${HEART}</i>`).join('')}</span></span></span></button>`; }).join('')}</div><div class="ask">${extra}<p>${ask}</p></div></div>`;
  ui.querySelector('.pans').onclick = e => { const b = e.target.closest('.pan'); if (b) go(b.dataset.w); };
}
function hub() {
  leave(); sess = null; const r = D.run; face(''); if (r.hour >= HOURS.length) return midnight();
  mode('sel'); scene('library'); drawHud();
  choose3(`${HOURS[r.hour]}. 이번 한 시간은 누구와 공부할까?`, tabs(r.ch), visit); bindTabs(c => { r.ch = c; save(); });
}
function visit(w) {
  const r = D.run, n = Math.min(r.met[w], 3); r.met[w]++; save();
  sess = { story: true, who: w, title: HOURS[r.hour], types: CAST[w].type, ch: r.ch, n: PER, done: 0, ok: 0, retry: [], avoid: new Set(), end: () => afterVisit(w) };
  VN.eyecatch(w, HOURS[r.hour], CAST[w].place, () => { scene(CAST[w].bg); drawHud(); Voice.say(Voice.pick(w, 'hi')); play(HELLO[w][n], ask); });
}
function afterVisit(w) {
  const r = D.run, rate = sess.ok / sess.done, lines = [...BYE[w][rate >= .8 ? 0 : rate >= .5 ? 1 : 2]];
  for (const [need, ev] of EVENT[w]) if (r.love[w] >= need && !r.seen[w + need]) { r.seen[w + need] = 1; lines.push(...ev); break; }
  r.hour++; save(); Voice.say(Voice.pick(w, 'bye')); play(lines, hub);
}
function midnight() {
  mode('sel'); scene('campus', true); drawHud();
  choose3('자정. 마지막 서술형을 함께 쓸 사람은? 진단기준, 원인, 치료를 이어서 쓴다.', '', w => {
    sess = { story: true, who: w, title: '자정', types: ['essay'], ch: D.run.ch, n: 1, done: 0, ok: 0, score: 0, retry: [], avoid: new Set(), end: () => ending(w) };
    VN.eyecatch(w, '자정', '눈 내리는 도서관 앞', () => { scene('campus', true); drawHud(); play(MIDNIGHT[w], ask); }); });
}
function ending(w) {
  const love = D.run.love[w], k = love >= 40 && sess.score >= .6 ? 'good' : love >= 18 || sess.score >= .6 ? 'normal' : 'low';
  scene('campus', true);
  play(END[w][k], () => {
    D.ends[w + ':' + k] = 1; D.run.on = false; save(); leave(); mode('fin', w); $('#hud').hidden = true;
    if (k === 'good') { face(''); Music.play('song_' + w); picture('cg_' + w); } else face(w, k === 'normal' ? 'smile' : 'base');
    ui.innerHTML = `<div class="fin"><h2><small lang="ja">${k === 'good' ? 'HAPPY END' : k === 'normal' ? 'NORMAL END' : 'GOOD NIGHT'}</small>${ENDNAME[k]}</h2><p>${esc(CAST[w].name)} · 호감도 ${love} · 서술형 ${Math.round(sess.score * 100)}%</p><p>${k === 'good' ? '' : '고백을 들으려면 호감도 40과 서술형 60%가 모두 필요하다. '}${D.wrong.length ? `오답 노트에 ${D.wrong.length}문제가 남아 있다.` : ''}</p><div class="rbs">${D.wrong.length ? '<button class="rb" id="e-w">오답 다시 풀기</button>' : ''}${k === 'good' ? '<button class="rb" id="e-s">노래 듣기</button>' : ''}<button class="rb" id="e-h">타이틀로</button></div></div>`;
    if ($('#e-s')) $('#e-s').onclick = () => songs(w); if ($('#e-w')) $('#e-w').onclick = redo; $('#e-h').onclick = title;
  });
}
// 문제: 대사창이 묻고, 보기는 장면 위에 선택지로 뜬다
let q, sel, hinted;
function ask() {
  if (sess.done >= sess.n && !sess.retry.length) return sess.end();
  const again = sess.done >= sess.n || (sess.retry.length && sess.retry[0].at <= sess.done && sess.n > 1) ? sess.retry.shift() : null;
  const type = again ? again.type : sess.types[sess.done % sess.types.length];
  q = make(type, sess.ch, D.stat, sess.avoid, again); q.again = !!again; q.tries = again ? (again.tries || 0) + 1 : 0; sess.avoid.add(q.id); sel = null; hinted = false; show();
}
const CONF = `<span class="conf"><button class="sure" data-s="1">확실해</button><button class="may" data-s="0">아마도</button></span>`;
function show() {
  leave(); const w = sess.who, long = !!q.slots; mode(long ? 'essay' : 'quiz', w); face(w, 'base'); drawHud();
  const c = (byId[q.id] || {}).ch, tag = `<span class="tag">${TYPE[q.type]} · ${c}회 · ${q.again ? '다시 나온 문제' : sess.n === Infinity ? sess.done + 1 + '번째' : `${sess.done + 1} / ${sess.n}`}</span>`;
  const stop = sess.n === Infinity ? '<button id="b-stop">그만하기</button>' : '';
  if (long) {
    ui.innerHTML = `<div class="stage"><div class="letter">${tag}<h2>${esc(q.stem)}</h2><textarea id="a" aria-label="답안" placeholder="${q.slots.map(s => s[0]).join(' → ')} 순서로, 보지 말고 떠올려서 쓴다"></textarea><div class="rbs"><button class="rb" id="b-sure">다 썼어, 봐 줘</button>${stop ? '<button class="rb sub" id="b-stop">그만하기</button>' : ''}</div></div></div>`;
    $('#b-sure').onclick = () => gradeLong($('#a').value); if ($('#b-stop')) $('#b-stop').onclick = () => sess.end(); return;
  }
  const body = (q.body ? `<p class="cs">${esc(q.body)}</p>` : '') + (q.list ? `<ul class="cs">${q.list.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '');
  const mid = q.opts ? q.opts.map((o, i) => `<div class="ch" style="--i:${i}"><button class="opt" data-i="${i}" aria-pressed="false"><span class="no">${i + 1}</span><span class="t">${esc(o.text)}</span></button>${CONF}</div>`).join('') : `<div class="ch on ans"><input type="text" id="a" aria-label="답" autocomplete="off" placeholder="이름을 대 봐">${CONF}</div>`;
  ui.innerHTML = `<div class="stage"><div class="chs">${mid}</div>${box(w, `${tag}${body}<p class="stem">${esc(q.stem)}</p>`, `<button id="b-hint">힌트</button><button id="b-skip">모르겠어</button>${stop}`, 'ask')}</div>`;
  ui.querySelector('.stage').scrollTop = 1e5;
  const conf = v => ui.querySelectorAll('.conf button').forEach(b => { b.disabled = !v; });
  ui.querySelector('.chs').onclick = e => {
    const s = e.target.closest('.conf button'); if (s) return judge(s.dataset.s === '1');
    const b = e.target.closest('.opt'); if (!b || b.classList.contains('out')) return; sel = +b.dataset.i;
    ui.querySelectorAll('.opt').forEach(x => { x.setAttribute('aria-pressed', x === b); x.parentNode.classList.toggle('on', x === b); });
  };
  if (!q.opts) { const a = $('#a'); conf(false); a.oninput = () => conf(a.value.trim()); a.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing && a.value.trim()) judge(false); }; a.focus({ preventScroll: true }); }
  $('#b-skip').onclick = () => judge(null); if ($('#b-stop')) $('#b-stop').onclick = () => sess.end();
  $('#b-hint').onclick = e => { hinted = true; e.target.disabled = true;
    if (q.opts) { const i = shuffle(q.opts.map((_, i) => i).filter(i => i !== q.ans && i !== sel))[0]; ui.querySelectorAll('.opt')[i].classList.add('out'); }
    else { const n = q.answers[0].replace(/\s/g, ''); $('#a').placeholder = n[0] + '○'.repeat(Math.max(0, n.length - 1)) + ` (${n.length}글자)`; $('#a').focus(); } };
}
function tally(ok, sure) {
  const k = q.id + ':' + q.type, s = D.stat[k] || (D.stat[k] = [0, 0]); s[ok ? 0 : 1]++;
  const same = w => w.id === q.id && w.type === q.type && (w.fi == null || w.fi === q.fi);
  if (ok) { if (sess.review) D.wrong = D.wrong.filter(w => !same(w)); }
  else { D.wrong = D.wrong.filter(w => !same(w)); D.wrong.unshift({ id: q.id, type: q.type, fi: q.fi, sure: !!sure }); if (D.wrong.length > 150) D.wrong.pop();
    if (q.tries < 2) sess.retry.push({ id: q.id, type: q.type, fi: q.fi, at: sess.done + 3, tries: q.tries }); }
  if (!q.again) { sess.done++; if (ok) sess.ok++; }
  if (sess.story) D.run.love[sess.who] = Math.max(0, D.run.love[sess.who] + (ok ? (q.again || hinted ? 1 : sure ? 3 : 2) : sure ? -1 : 0));
  save(); if (D.noVoice || q.slots) beep(ok);
}
function judge(sure) {
  const ok = sure !== null && (q.opts ? sel === q.ans : matches($('#a').value, q.answers)), w = sess.who; tally(ok, sure);
  face(w, ok ? (sure ? 'smile' : pick(['smile', 'surprise'])) : pick(['pout', 'base'])); drawHud();
  let ex = '';
  if (q.opts) ui.querySelectorAll('.opt').forEach((b, i) => { const o = q.opts[i]; b.disabled = true; b.classList.remove('out'); b.parentNode.classList.remove('on'); if (i === q.ans) b.classList.add('ok'); else if (i === sel) b.classList.add('no'); if (o.fix) b.querySelector('.t').insertAdjacentHTML('beforeend', `<small>${esc(o.fix)}</small>`); });
  else { $('#a').disabled = true; $('#a').parentNode.classList.remove('on'); $('#a').parentNode.classList.add(ok ? 'ok' : 'no'); }
  if (q.type === 'case') ex = `<p class="ex"><strong>${esc(nameOf(q.id))}</strong> ${esc(q.why)}</p>`;
  if (q.type === 'short') ex = `<p class="ex">답은 <strong>${esc(q.answers[0])}</strong></p>`;
  const v = Voice.pick(w, ok ? (sure && !hinted ? pick(['ok', 'wow']) : 'ok') : sure ? 'oops' : 'no'); Voice.say(v); if (sure !== null) score(ok ? (sure && !hinted ? 'best' : 'good') : 'bad', q.opts ? ui.querySelectorAll('.ch')[sel] : ui.querySelector('.ch'));
  const line = ok ? '' : sure ? SURE_NO[w] : pick(NOL[w]), tb = ui.querySelector('.tb');
  VN.log.push({ who: w, text: v.ko + ' ' + line });
  tb.className = 'tb re'; tb.querySelector('.tx').innerHTML = `<div role="status"><p class="jv" lang="ja">${esc(v.ja)}</p><p class="stem">${esc(v.ko)} ${esc(line)}</p>${ex}</div>`;
  tb.querySelector('.sys').innerHTML = `${sess.n === Infinity ? '<button id="b-stop">그만하기</button>' : ''}${!ok && Lec.of(q.id) ? '<button id="b-lec">개념 듣기</button>' : ''}<button id="b-next">다음 문제 <i class="adv">${HEART}</i></button>`;
  if ($('#b-lec')) $('#b-lec').onclick = () => { const s = sess; Lec.play(Lec.of(q.id), () => { sess = s; scene(CAST[s.who].bg); ask(); }); };
  $('#b-next').onclick = ask; if ($('#b-stop')) $('#b-stop').onclick = () => sess.end();
  const st = ui.querySelector('.stage'); $('#b-next').focus({ preventScroll: true }); st.scrollTop = 1e5;
}
function gradeLong(text) {
  const g = grade(q, text), L = ui.querySelector('.letter'); $('#a').readOnly = true; L.classList.add('done');
  L.querySelector('.rbs').outerHTML = `<p class="gt"><b id="g-t"></b>낱말로 채점했다. 다른 말로 맞게 썼는데 빠졌다면 직접 표시한다.</p>${g.map((s, i) => `<h3>${esc(s.k)}</h3><ul class="rub">${s.items.map((it, j) => `<li><label><input type="checkbox" data-k="${i}-${j}" ${it.hit ? 'checked' : ''}><span>${esc(it.label)}</span></label></li>`).join('')}</ul>`).join('')}<div class="rbs"><button class="rb" id="b-next">다음</button>${sess.n === Infinity ? '<button class="rb sub" id="b-stop">그만하기</button>' : ''}</div>`;
  const boxes = [...L.querySelectorAll('.rub input')], rate = () => boxes.filter(b => b.checked).length / boxes.length;
  const upd = () => { $('#g-t').textContent = `${boxes.filter(b => b.checked).length} / ${boxes.length}`; }; boxes.forEach(b => b.onchange = upd); upd();
  const r0 = rate(); face(sess.who, r0 >= .6 ? 'smile' : 'base'); Voice.say(Voice.pick(sess.who, r0 >= .8 ? 'wow' : r0 >= .6 ? 'ok' : 'no')); score(r0 >= .8 ? 'best' : r0 >= .6 ? 'good' : r0 >= .3 ? 'half' : 'bad', L);
  const fin = then => () => { const r = rate(), ok = r >= .6; sess.score = r; hinted = false; const keep = sess.retry.length; tally(ok, false); if (q.type === 'essay') sess.retry.length = keep; if (sess.story && q.type === 'essay') { D.run.love[sess.who] += Math.round(r * 8); save(); } then(); };
  $('#b-next').onclick = fin(ask); if ($('#b-stop')) $('#b-stop').onclick = fin(() => sess.end());
}
// 유형별 연습
let fCh = 0;
const rateOf = t => { let a = 0, b = 0; for (const k in D.stat) if (k.endsWith(':' + t)) { a += D.stat[k][0]; b += D.stat[k][1]; } return a + b ? Math.round(100 * a / (a + b)) : null; };
function free() {
  sess = null; const how = { mix: '객관식, 단답형, 사례 진단을 번갈아 낸다', mc: '틀린 설명이나 옳은 설명 하나를 찾는다', short: '설명을 듣고 이름을 쓴다', case: '사례를 읽고 헷갈리는 진단 넷 중에서 고른다', brief: '진단기준, 원인, 치료 가운데 하나를 짧게 쓴다', essay: '진단기준, 원인, 치료를 이어서 쓴다' }, N = { mix: '섞어서', ...TYPE };
  note('れんしゅう', '유형별 연습', `${tabs(fCh)}<ol class="toc">${Object.keys(how).map(t => { const r = t === 'mix' ? null : rateOf(t); return `<li><button data-t="${t}"><b>${N[t]}</b><span>${how[t]}</span>${r != null ? `<i aria-label="정답률 ${r}점">${r}</i>` : ''}</button></li>`; }).join('')}</ol>`, 'hina');
  bindTabs(c => { fCh = c; });
  ui.querySelector('.toc').onclick = e => { const b = e.target.closest('button'); if (!b) return; const t = b.dataset.t, types = t === 'mix' ? ['mc', 'short', 'case'] : [t], who = t === 'short' ? 'hina' : t === 'mc' || t === 'mix' ? 'shizuka' : 'rei';
    scene(CAST[who].bg); sess = { who, title: '유형별 연습', types, ch: fCh, n: Infinity, done: 0, ok: 0, retry: [], avoid: new Set(), end: free }; ask(); };
}
function redo() {
  if (!D.wrong.length) return title(); const list = shuffle(D.wrong).slice(0, 10), who = pick(Object.keys(CAST)); scene(CAST[who].bg);
  sess = { who, title: '오답 다시 풀기', review: true, types: ['mc'], ch: 0, n: 0, done: 0, ok: 0, retry: list.map(w => ({ ...w, at: 0 })), avoid: new Set(), end: wrongNote }; ask();
}
function wrongNote() {
  sess = null;
  if (!D.wrong.length) { note('まちがいノート', '오답 노트', '<p>남은 오답이 없다.</p><button class="rb" id="w-h">타이틀로</button>', 'rei'); $('#w-h').onclick = title; return; }
  const line = w => { const b = byId[w.id], f = w.fi != null && b && (w.type === 'mc' ? b.f[w.fi] : w.type === 'short' ? b.s[w.fi] : null); return w.type === 'mc' && f ? `<s>${esc(f[0])}</s><em>${esc(f[1])}</em>` : w.type === 'short' && f ? `<span>${esc(f[0])}</span><em>${esc(f[1][0])}</em>` : `<span>${TYPE[w.type]}에서 틀렸다</span>`; };
  note('まちがいノート', '오답 노트', `<p>다시 풀어 맞히면 지워진다. 같은 내용이 다른 보기와 함께 나온다.</p><button class="rb" id="w-go">열 문제 다시 풀기</button><ul class="wr">${D.wrong.map(w => `<li class="${w.sure ? 'sure' : ''}"><b>${esc(nameOf(w.id) || w.id)}${w.sure ? '<small>확신했던 답</small>' : ''}</b>${line(w)}${Lec.of(w.id) ? `<button class="lk" data-l="${Lec.of(w.id)}">개념 듣기: ${esc(Lec.by[Lec.of(w.id)].ko)}</button>` : ''}</li>`).join('')}</ul>`, 'rei');
  $('#w-go').onclick = redo; ui.querySelector('.wr').onclick = e => { const b = e.target.closest('.lk'); if (b) Lec.play(b.dataset.l, wrongNote); };
}
function record() {
  sess = null; const rows = Object.entries(CH).map(([c, n]) => { let a = 0, b = 0; const seen = new Set(), all = inCh(+c); for (const k in D.stat) { const id = k.split(':')[0]; if (byId[id] && byId[id].ch === +c) { a += D.stat[k][0]; b += D.stat[k][1]; seen.add(id); } } return `<li><b>${c}회 ${n}</b><span>주제 ${all.length}개 가운데 ${seen.size}개를 풀었다</span>${a + b ? `<i aria-label="정답률">${Math.round(100 * a / (a + b))}</i>` : ''}</li>`; }).join('');
  note('きろく', '기록', `<ul class="toc rec">${rows}</ul><h3>본 결말</h3><div class="ends">${Object.keys(CAST).map(w => { const good = D.ends[w + ':good']; return `<figure class="${good ? '' : 'no'}" ${good ? `style="background-image:url(${art('cg_' + w)})"` : ''}><figcaption>${CAST[w].name}<small>${['good', 'normal', 'low'].filter(k => D.ends[w + ':' + k]).map(k => ENDNAME[k]).join(', ') || '아직'}</small></figcaption></figure>`; }).join('')}</div><button class="rb sub" id="r-x">기록 지우기</button><h3>만든 재료</h3><p class="cr">그림, 음악, 목소리는 AI로 만들었다. 그림 Z-Image-Turbo, 음악 ACE-Step 1.5, 목소리 Built with Fish Audio. 등장인물과 학교는 지어낸 것이다.</p>`, 'shizuka');
  $('#r-x').onclick = e => { if (e.target.dataset.y) { D = { run: fresh(), stat: {}, wrong: [], ends: {}, mute: D.mute, noVoice: D.noVoice, lopt: D.lopt }; save(); title(); } else { e.target.dataset.y = 1; e.target.textContent = '한 번 더 누르면 모두 지운다'; } };
}
// 캐릭터송
function songs(w) {
  leave(); sess = null; mode('song', w); scene('campus', true); Music.play('song_' + w); face(w, 'smile'); drawHud({ time: '캐릭터송' });
  const s = SONGS[w];
  ui.innerHTML = `<div class="jk"><header><div class="cd" style="background-image:url(${art('cg_' + w)})"></div><div><h2 lang="ja">${esc(s.title)}</h2><p>${esc(s.ko)}</p><p><span lang="ja">歌 ${esc(CAST[w].ja)}</span></p></div></header>
  <div class="prog"><button id="s-p">멈춤</button><input type="range" id="s-b" min="0" max="100" step="0.1" value="0" aria-label="재생 위치"><span id="s-t">0:00</span></div>
  <div class="lyr">${s.lines.map(([j, k], i) => j ? `<p data-i="${i}"><span lang="ja">${esc(j)}</span><small>${esc(k)}</small></p>` : '<hr>').join('')}</div>
  <nav>${Object.keys(CAST).map(k => `<button data-w="${k}" aria-pressed="${k === w}"><i style="background-image:url(${art(k + '_smile')})"></i>${CAST[k].name.split(' ')[1]}</button>`).join('')}</nav></div>`;
  ui.querySelector('nav').onclick = e => { const b = e.target.closest('button'); if (b) songs(b.dataset.w); };
  let at = -1, drag = false; const rows = s.lines.map((l, i) => [l[2], i]).filter(x => x[0] != null), lyr = ui.querySelector('.lyr'), bar = $('#s-b'), btn = $('#s-p'), clock = v => Math.floor(v / 60) + ':' + String(Math.floor(v % 60)).padStart(2, '0');
  const paint = () => bar.style.setProperty('--p', 100 * bar.value / bar.max + '%'), jk = ui.querySelector('.jk');
  const t = setInterval(() => { if (!bar.isConnected) return clearInterval(t); const a = Music.el; if (a && a.duration) { bar.max = a.duration; if (!drag) bar.value = a.currentTime; paint(); $('#s-t').textContent = clock(bar.value) + ' / ' + clock(a.duration); bar.setAttribute('aria-valuetext', clock(bar.value)); } const on = a && !a.paused; btn.textContent = on ? '멈춤' : '듣기'; jk.classList.toggle('on', !!on);
    if (!on || !rows.length) return; let n = -1; for (const [sec, i] of rows) if (a.currentTime >= sec - .15) n = i;
    if (n !== at) { at = n; lyr.querySelectorAll('p').forEach(p => p.classList.toggle('now', +p.dataset.i === n)); const p = lyr.querySelector('.now'); if (p) lyr.scrollTo({ top: p.offsetTop - lyr.clientHeight * .4, behavior: calm() ? 'auto' : 'smooth' }); } }, 200);
  const jump = v => { const a = Music.el; if (!a || !a.duration) return; a.currentTime = v; at = -1; if (a.paused) btn.click(); };
  bar.oninput = () => { drag = true; paint(); $('#s-t').textContent = clock(bar.value) + ' / ' + clock(bar.max); }; bar.onchange = () => { drag = false; jump(+bar.value); };
  lyr.onclick = e => { const p = e.target.closest('p[data-i]'), sec = p && s.lines[p.dataset.i][2]; if (sec != null) jump(sec); };
  btn.onclick = () => { if (D.mute) { D.mute = false; Music.on = true; save(); if (Music.el && !Music.el.paused) return; } Music.toggle(); };
}
addEventListener('keydown', e => {
  if (e.key === 'Escape' && over.querySelector('.log,.pop')) { over.innerHTML = ''; return; }
  if (/INPUT|TEXTAREA/.test(e.target.tagName) || over.firstChild) return; const n = +e.key, b = n >= 1 && n <= 4 && ui.querySelectorAll('.opt')[n - 1]; if (b && !b.disabled) b.click();
});
Lec = Lect({ get D() { return D; }, save, title, note: (a, b, c, d) => { sess = null; note(a, b, c, d); }, hud: (o, home) => VN.hud({ ...o, home, snd: sound }) });
window.__d1 = { Lec, songs, get q() { return q; }, get D() { return D; }, get sess() { return sess; }, title, hub };
title();
}
