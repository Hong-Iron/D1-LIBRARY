// 과외: 세 사람이 개념을 말로 설명한다. 소리에 맞춰 자막과 칠판이 바뀌고, 끝나면 이벤트 장면이 나온다
const Lect = ctx => {
  const { ui, game, face, scene, picture, mode, HEART, box } = VN, TOPIC = { ptsd: 'ptsd', cptsd: 'ptsd', asd1: 'time', adj: 'time', pgd: 'time', rad: 'attach', dsed: 'attach', did: 'diss', damn: 'diss', dpdr: 'diss', ssd: 'soma', iad: 'soma', fnd: 'fake', fact: 'fake', mal: 'fake', enu: 'elim', enc: 'elim', an: 'eat', bn: 'eat', bed: 'eat', cbte: 'feed', pica: 'feed', rum: 'feed', arfid: 'feed', ins: 'insom', hyp: 'sleepy', narc: 'sleepy', osa: 'sleepy', circ: 'sleepy', nrem: 'para', rbd: 'para', night: 'para', rls: 'para', sexd: 'sexd', para: 'paraf', gd: 'paraf', tv: 'paraf', odd: 'child', cd: 'child', ied: 'impulse', pyro: 'impulse', klep: 'impulse', alc: 'alcohol', gamb: 'gamble', igd: 'gamble', idd: 'learn', sld: 'learn', dcd: 'learn', lang: 'comm', ssound: 'comm', stut: 'comm', scd: 'comm', autism: 'autism', adhd: 'adhd', smd: 'tic', tic: 'tic', deli: 'neuro', ncd: 'neuro', mncd: 'neuro', ppd: 'clusa', spd: 'clusa', szt: 'clusa', pdg: 'clusa', aspd: 'clusb', hpd: 'clusb', npd: 'clusb', bpd: 'bpd', ocpd: 'clusc', dpd: 'clusc', avpd: 'clusc', pdm: 'pdm' };
  const by = Object.fromEntries(LECT.map(l => [l.id, l])), mm = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'), seen = () => ctx.D.lect || (ctx.D.lect = {}), opt = () => ctx.D.lopt || (ctx.D.lopt = { sub: 0, rate: 1 });
  const blobs = {}; let au = null, raf = 0, ch = 6;
  const load = f => blobs[f] || (blobs[f] = fetch('lect/' + f + '.mp3').then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => URL.createObjectURL(b)).catch(() => { delete blobs[f]; return 'lect/' + f + '.mp3'; }));
  function stop() { cancelAnimationFrame(raf); if (au) { au.pause(); au = null; } }
  const chars = s => [...s].map(c => `<i>${esc(c)}</i>`).join(''), sweep = (el, p) => { const k = el.children, n = Math.round(k.length * p); for (let i = 0; i < k.length; i++) k[i].className = i < n ? 'on' : ''; };
  const SUB = ['한국어와 일본어', '한국어만', '일본어만'];
  function list(c) {
    stop(); if (c) ch = c; const L = LECT.filter(l => l.ch === ch), who = L[0].who;
    ctx.note('かていきょうし', '과외', `<p>세 사람이 일본어로 설명한다. 자막이 말에 맞춰 나오고, 끝까지 들으면 이벤트가 열린다.</p><div class="tabs" id="lcs" role="group" aria-label="범위">${Object.keys(CH).map(k => `<button data-c="${k}" aria-pressed="${+k === ch}"><b>${k}회</b><small>${CH[k]}</small></button>`).join('')}</div><ul class="les">${L.map(l => { const s = seen()[l.id]; return `<li data-w="${l.who}"><button class="go" data-l="${l.id}"><i style="background-image:url(${art(l.who + '_smile')})"></i><span><b>${esc(l.ko)}</b><small><span lang="ja">${esc(l.ja)}</span></small><small>${CAST[l.who].name} · ${mm(l.sec)}</small></span></button>${s ? `<button class="evb" data-e="${l.id}" aria-label="이벤트 다시 보기: ${esc(l.ev.ko)}" style="background-image:url(lect/ev_${l.id}.webp)"><span>${esc(l.ev.ko)}</span></button>` : '<span class="evb no"><span>이벤트</span></span>'}</li>`; }).join('')}</ul>`, who);
    $('#lcs').onclick = e => { const b = e.target.closest('button'); if (b) list(+b.dataset.c); };
    ui.querySelector('.les').onclick = e => { const b = e.target.closest('button'); if (b) b.dataset.l ? play(b.dataset.l) : event(b.dataset.e, list); };
  }
  function play(id, from) {
    stop(); const l = by[id], o = opt(), w = l.who, back = from || (() => list(l.ch)); mode('lect', w); scene(CAST[w].bg); face(w, 'smile'); ctx.hud({ time: l.ko, place: CAST[w].name + ' 과외' }, () => { stop(); ctx.title(); });
    ui.innerHTML = `<div class="stage lec"><div class="bd" aria-live="off"><h3></h3><ul></ul></div>${box(w, '<p class="ko"></p><p class="jp" lang="ja"></p>', `<div class="pl1"><button id="c-pr" aria-label="앞 문장">앞 문장</button><button id="c-pp">멈춤</button><button id="c-nx" aria-label="다음 문장">다음 문장</button></div><input type="range" id="c-b" min="0" max="${l.sec}" step="0.1" value="0" aria-label="재생 위치"><span id="c-t">0:00 / ${mm(l.sec)}</span><div class="pl2"><button id="c-r">${o.rate}배</button><button id="c-s">자막 ${SUB[o.sub]}</button><button id="c-q">그만 듣기</button></div>`, 'lt')}</div>`;
    const ko = ui.querySelector('.ko'), jp = ui.querySelector('.jp'), bt = ui.querySelector('.bd h3'), bl = ui.querySelector('.bd ul'), bar = $('#c-b'), pp = $('#c-pp'); let at = -1, drag = false, head = '';
    const a = au = new Audio(); a.preload = 'auto'; a.playbackRate = o.rate; const idx = t => { let i = 0; while (i + 1 < l.lines.length && l.lines[i + 1][0] - .12 <= t) i++; return i; };
    const subs = () => { ko.hidden = o.sub === 2; jp.hidden = o.sub === 1; $('#c-s').textContent = '자막 ' + SUB[o.sub]; };
    function line(i) {
      if (i === at) return; at = i; const x = l.lines[i]; ko.textContent = x[3]; jp.innerHTML = chars(x[2]); face(w, x[6]); let s = i; while (s > 0 && !l.lines[s][5]) s--;
      bt.textContent = l.lines[s][5] || l.ko; const P = l.lines[s][5] ? l.lines.slice(s, i + 1).filter(y => y[4]) : l.lines.filter(y => y[5]).map(y => ['', '', '', '', y[5]]), k = s + ':' + P.length; if (k !== head) { head = k; bl.innerHTML = P.map((y, j) => `<li class="${j === P.length - 1 && x[4] ? 'new' : ''}">${esc(y[4])}</li>`).join(''); const b = bl.parentNode; b.scrollTop = b.scrollHeight; } else bl.querySelectorAll('.new').forEach(e => { if (!x[4]) e.classList.remove('new'); });
    }
    function tick() { if (au !== a) return; const t = a.currentTime, x = l.lines[idx(t)]; line(idx(t)); sweep(jp, Math.max(0, Math.min(1, (t - x[0]) / (x[1] - x[0])))); if (!drag) bar.value = t; bar.style.setProperty('--p', 100 * bar.value / l.sec + '%'); $('#c-t').textContent = mm(bar.value) + ' / ' + mm(l.sec); if (!a.paused) Music.duck(.4); raf = requestAnimationFrame(tick); }
    const go = (t, i) => { a.currentTime = Math.max(0, Math.min(l.sec - .05, t)); line(i == null ? idx(t) : i); if (a.paused && a.src) a.play().catch(() => {}); }, st = () => { pp.textContent = a.paused ? '듣기' : '멈춤'; };
    a.onplay = a.onpause = st; a.onended = () => { if (au === a) event(id, back); }; a.onerror = () => { ko.textContent = '소리를 받지 못했다. 잠시 뒤에 다시 연다.'; };
    load(id).then(u => { if (au === a) { a.src = u; a.playbackRate = o.rate; a.play().catch(st); } }); line(0); subs(); tick();
    pp.onclick = () => { clearTimeout(react.r); react.r = 0; if (a.paused) a.play(); else a.pause(); }; $('#c-pr').onclick = () => { const i = Math.max(0, a.currentTime - l.lines[at][0] > 1.2 ? at : at - 1); go(l.lines[i][0] - .05, i); }; $('#c-nx').onclick = () => at + 1 < l.lines.length ? go(l.lines[at + 1][0] - .05, at + 1) : event(id, back);
    bar.oninput = () => { drag = true; }; bar.onchange = () => { drag = false; go(+bar.value); };
    $('#c-r').onclick = e => { const R = [1, 1.25, 1.5, .8]; o.rate = R[(R.indexOf(o.rate) + 1) % 4]; a.playbackRate = o.rate; e.target.textContent = o.rate + '배'; ctx.save(); }; $('#c-s').onclick = () => { o.sub = (o.sub + 1) % 3; subs(); ctx.save(); }; $('#c-q').onclick = () => { stop(); back(); };
  }
  // 강의 끝의 이벤트: 그림 한 장과 짧은 대화
  function event(id, back) {
    stop(); const l = by[id], E = l.ev.lines; let i = -1, end = 0; mode('ev', l.who); face(''); $('#hud').hidden = true; picture('../lect/ev_' + id, l.who); seen()[id] = 1; ctx.save();
    ui.innerHTML = `<button id="talk" aria-label="다음 대사"></button><h2 class="evt"><small lang="ja">${esc(l.ev.ja)}</small>${esc(l.ev.ko)}</h2>` + box(l.who, '<p class="say"></p><p class="jp" lang="ja"></p>', `<i class="adv">${HEART}</i>`, 'line done');
    const say = ui.querySelector('.say'), jp = ui.querySelector('.jp'), a = au = new Audio(); let ok = false;
    const seg = () => { if (ok) { a.currentTime = Math.max(0, E[i][0] - .04); end = E[i][1] + .1; a.play().catch(() => {}); } };
    function next() { if (++i >= E.length) { stop(); return (typeof back === 'function' ? back : list)(back === list ? l.ch : undefined); } say.textContent = E[i][3].replaceAll('{P}', VN.player()); jp.innerHTML = chars(E[i][2]); seg(); }
    function tick() { if (au !== a) return; if (i >= 0 && E[i]) { const t = a.currentTime; sweep(jp, a.paused && t < E[i][0] ? 0 : Math.max(0, Math.min(1, (t - E[i][0]) / (E[i][1] - E[i][0])))); if (!a.paused) { Music.duck(.4); if (t >= end) a.pause(); } } raf = requestAnimationFrame(tick); }
    a.onloadedmetadata = () => { ok = true; if (i >= 0 && E[i]) seg(); }; load(id + '_ev').then(u => { if (au === a) a.src = u; }); $('#talk').onclick = next; next(); tick(); $('#talk').focus({ preventScroll: true });
  }
  // 인물을 누르면 표정과 말로 반응한다. 누른 곳(머리, 들고 있는 것, 그 밖)과 거듭 누른 횟수에 따라 다르다
  const ITEM = { shizuka: [.55, .8, .41, .66], hina: [.6, .79, .37, .53], rei: [.6, .98, .49, .7] }; let hits = [], mute = 0, pop = 0; const lastT = {};
  function react(w, z, x, y, restore) {
    const now = performance.now(); if (now < mute) return; mute = now + 350; hits = hits.filter(t => now - t < 7000); hits.push(now); if (hits.length >= 4) { z = 'many'; hits = []; }
    const L = TOUCH[w][z]; let i; do i = Math.floor(Math.random() * L.length); while (L.length > 1 && lastT[w + z] === i); lastT[w + z] = i; const t = L[i], g = $('#girl').getBoundingClientRect(), bx = restore === undefined ? x : g.left + g.width * .53, by2 = restore === undefined ? innerHeight * (innerWidth <= 560 ? .4 : .5) : g.top + g.height * .34;
    if (restore) { const f = (girlFace() || 'base'); face(w, t[2]); clearTimeout(pop); pop = setTimeout(() => { if (!$('#girl').hidden && girlFace() === t[2]) face(w, f); }, 2600); }
    if (au && !au.paused && game.dataset.m === 'lect') { const a = au; a.pause(); clearTimeout(react.r); react.r = setTimeout(() => { react.r = 0; if (au === a && a.paused) a.play().catch(() => {}); }, 3300); } else if (react.r && au && au.paused && game.dataset.m === 'lect') { const a = au; clearTimeout(react.r); react.r = setTimeout(() => { react.r = 0; if (au === a && a.paused) a.play().catch(() => {}); }, 3300); }
    Voice.file(`voice/touch_${w}_${z}_${i + 1}.mp3`); const o = $('#bub'); o.dataset.w = w; o.innerHTML = `<div class="bb" role="status" style="left:${Math.max(156, Math.min(innerWidth - 156, bx))}px;top:${by2}px"><b>${esc(t[1])}</b><small lang="ja">${esc(t[0])}</small></div>`; clearTimeout(react.h); react.h = setTimeout(() => { o.innerHTML = ''; }, 3400);
    const p = document.createElement('i'); p.className = 'hp'; p.style.cssText = `left:${x}px;top:${y}px`; p.innerHTML = HEART; o.append(p);
  }
  const girlFace = () => ($('#girl').src.match(/_(\w+)\.webp/) || [])[1];
  function zone(e) { const g = $('#girl'); if (g.hidden) return null; const r = g.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, w = (g.src.match(/art\/(\w+?)_/) || [])[1], I = ITEM[w]; if (!w || x < .12 || x > .95 || y < .02) return null; if (x > I[0] && x < I[1] && y > I[2] && y < I[3]) return [w, 'item']; if (y < .29 && x > .26 && x < .8) return [w, 'head']; return x > .22 && x < .85 ? [w, 'body'] : null; }
  game.addEventListener('click', e => {
    const m = game.dataset.m, t = e.target; if ($('#over').firstChild) return;
    if (m === 'title' && !t.closest('button,h1')) { const f = e.clientX / innerWidth, y = e.clientY / innerHeight, narrow = innerWidth <= 560; if (y < .1) return; const w = narrow ? (f < .33 ? 'shizuka' : f < .67 ? 'hina' : 'rei') : f > .16 && f < .43 ? 'shizuka' : f < .65 && f >= .43 ? 'hina' : f >= .65 && f < .88 ? 'rei' : ''; if (w) react(w, Math.random() < .5 ? 'body' : 'head', e.clientX, e.clientY - 30); return; }
    const talk = t.id === 'talk' && m === 'talk'; if (!talk && t.closest('button,input,textarea,a,label,.tb,.letter,.nb article,.jk,.bd,.ch,.fin')) return; const z = zone(e); if (!z || (talk && z[1] === 'body')) return;
    e.stopPropagation(); e.preventDefault(); react(z[0], z[1], e.clientX, e.clientY - 30, true);
  }, true);
  return { list, play, event, stop, of: t => TOPIC[t], by };
};
