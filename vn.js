// 미연시 화면 부품: 대사창, 글자 나오기, 로그·오토·스킵, 채점 표시, 장면 전환, 위쪽 표시
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const art = f => 'art/' + f + '.webp';
const VN = (() => {
  const game = $('#game'), ui = $('#ui'), girl = $('#girl'), bg = $('#bg'), over = $('#over');
  const log = []; let curBg = '', auto = false, skip = false, timer = 0, typing = 0;
  const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C5 15.5 2 12 2 8a5 5 0 0 1 10-1.5A5 5 0 0 1 22 8c0 4-3 7.5-10 13z"/></svg>';
  $('#snow').innerHTML = Array.from({ length: 34 }, () => `<i style="left:${Math.random() * 100}%;animation-duration:${6 + Math.random() * 8}s;animation-delay:-${Math.random() * 12}s;scale:${.5 + Math.random()}"></i>`).join('');
  function mode(m, who) { $('#bub').innerHTML = ''; game.dataset.m = m; if (who) game.dataset.w = who; else delete game.dataset.w; }
  function scene(b, snow) { if (b && b !== curBg) { curBg = b; bg.style.backgroundImage = `url(${art('bg_' + b)})`; } $('#snow').classList.toggle('on', !!snow);
    const t = { library: 'bgm_library', cafe: 'bgm_cafe', seminar: 'bgm_seminar', campus: 'bgm_midnight' }[b]; if (t) Music.play(t); }
  function picture(f) { curBg = ''; bg.style.backgroundImage = `url(${art(f)}),url(${art('bg_campus')})`; }
  function face(who, f) { if (!who) { girl.hidden = true; return; } const u = art(who + '_' + (f || 'base')); if (!girl.src.endsWith(u)) girl.src = u; girl.alt = CAST[who].name; girl.hidden = false; }
  girl.onerror = () => { const m = girl.src.match(/art\/(\w+?)_(\w+)\.webp/); if (m && m[2] !== 'base') girl.src = art(m[1] + '_base'); else girl.hidden = true; };
  const plate = who => who ? `<span class="nm"><b>${esc(CAST[who].name)}</b><small lang="ja">${esc(CAST[who].ja)}</small></span>` : '';
  const box = (who, text, sys, cls) => `<section class="tb ${cls || ''} ${who ? '' : 'mono'}">${plate(who)}<div class="tx">${text}</div><div class="sys">${sys || ''}</div></section>`;
  const P = t => t.replaceAll('{P}', VN.player());

  // 대사 재생. 화면 아무 데나 누르면 넘어간다
  function play(lines, done) {
    mode('talk'); let i = -1, full = true; skip = false; clearTimeout(timer);
    ui.innerHTML = `<button id="talk" aria-label="다음 대사"></button>` + box('', '<p class="say" aria-hidden="true"></p><p class="sr" aria-live="polite"></p>', `<button data-s="log">로그</button><button data-s="auto" aria-pressed="${auto}">오토</button><button data-s="skip">스킵</button><i class="adv">${HEART}</i>`, 'line');
    const tb = ui.querySelector('.tb'), say = tb.querySelector('.say'), sr = tb.querySelector('.sr'), hit = $('#talk');
    const finish = () => { clearInterval(typing); typing = 0; say.textContent = P(lines[i].text); full = true; tb.classList.add('done'); if (auto || skip) timer = setTimeout(next, skip ? 60 : 900 + lines[i].text.length * 70); };
    function next() {
      clearTimeout(timer); if (!full) return finish();
      if (++i >= lines.length) { clearInterval(typing); skip = false; return done(); }
      const l = lines[i], t = P(l.text); if (l.who || i === 0) face(l.who, l.face); if (l.who) game.dataset.w = l.who; else delete game.dataset.w;
      if (l.who && l.face === 'shy' && !skip) Voice.say(Voice.pick(l.who, 'shy'));
      tb.classList.toggle('mono', !l.who); const nm = tb.querySelector('.nm'); if (nm) nm.remove(); if (l.who) tb.insertAdjacentHTML('afterbegin', plate(l.who));
      log.push({ who: l.who, text: t }); sr.textContent = t; tb.classList.remove('done'); full = false;
      if (calm() || skip) return finish(); let n = 0; say.textContent = ''; clearInterval(typing);
      typing = setInterval(() => { n++; say.textContent = t.slice(0, n); if (n >= t.length) finish(); }, 26);
    }
    hit.onclick = next;
    tb.querySelector('.sys').onclick = e => { const k = e.target.dataset.s; if (k === 'log') showLog(); if (k === 'auto') { auto = !auto; e.target.setAttribute('aria-pressed', auto); if (auto && full) next(); else if (!auto) clearTimeout(timer); } if (k === 'skip') { skip = true; next(); if (!full) finish(); } };
    next(); hit.focus({ preventScroll: true });
  }
  function showLog() {
    over.innerHTML = `<div class="log" role="dialog" aria-label="지난 대사"><h2>지난 대사</h2><div class="ls" tabindex="0">${log.slice(-80).map(l => `<p data-w="${l.who || ''}"><b>${l.who ? esc(CAST[l.who].name) : ''}</b><span>${esc(l.text)}</span></p>`).join('')}</div><button class="rb" id="l-x">닫기</button></div>`;
    const s = over.querySelector('.ls'); s.scrollTop = s.scrollHeight; $('#l-x').onclick = () => { over.innerHTML = ''; }; $('#l-x').focus();
  }
  // 빨간 색연필 채점: good 동그라미, best 꽃동그라미, bad 빗금
  const pts = (f, n) => Array.from({ length: n + 1 }, (_, i) => f(i / n)).map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join('');
  const PATH = { good: pts(t => { const a = -1.9 + t * 6.75, r = 98 + 5 * Math.sin(a * 2) + t * 7; return [150 + r * Math.cos(a), 150 + r * .95 * Math.sin(a)]; }, 70),
    best: pts(t => { const a = t * 15.7, r = 8 + t * 62; return [150 + r * Math.cos(a), 150 + r * Math.sin(a)]; }, 110) + pts(t => { const a = t * 6.4 - 1.57, r = 98 + 22 * Math.abs(Math.sin(a * 4)); return [150 + r * Math.cos(a), 150 + r * Math.sin(a)]; }, 220),
    half: 'M152 44C120 108 82 178 40 244C112 238 190 240 262 246C228 180 190 112 148 40',
    bad: 'M232 48C196 104 138 182 74 252' };
  function score(kind, host) { host.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 300 300" class="mk ${kind}" aria-hidden="true"><path pathLength="1" d="${PATH[kind]}"/></svg>`); }
  // 장면 전환: 인물 색 줄무늬가 지나가며 시간과 장소를 알린다
  function eyecatch(who, big, small, then) {
    if (calm()) return then(); let gone = false;
    over.innerHTML = `<button class="eye" data-w="${who}" aria-label="넘기기"><span><b>${esc(big)}</b><small>${esc(small)}</small></span></button>`;
    const mid = setTimeout(() => then(), 620), end = () => { if (gone) return; gone = true; over.innerHTML = ''; }; setTimeout(end, 1750);
    over.firstChild.onclick = () => over.firstChild && over.firstChild.classList.add('fast');
  }
  function hud({ time, day, place, who, love, home, snd }) {
    const h = $('#hud'); h.hidden = false;
    h.innerHTML = `<div class="date"><span class="d"><b>${day || '12.20'}</b><i lang="ja">${day ? '月' : '日'}</i></span><span class="t"><b>${esc(time)}</b>${place ? `<small>${esc(place)}</small>` : ''}</span></div>` +
      (who && love != null ? `<div class="love" data-w="${who}" role="img" aria-label="${esc(CAST[who].name)} 호감도 ${love}"><span class="ht" style="--p:${Math.max(0, 100 - Math.min(100, love * 2))}%">${HEART}${HEART}</span><b>${love}</b></div>` : '') +
      `<nav><button id="h-snd">소리</button><button id="h-home">타이틀</button></nav>`;
    $('#h-home').onclick = home; $('#h-snd').onclick = snd;
  }
  return { game, ui, over, log, HEART, mode, scene, picture, face, box, play, showLog, score, eyecatch, hud, player: () => '히카루', stopAuto() { auto = skip = false; clearTimeout(timer); clearInterval(typing); } };
})();
