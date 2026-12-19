// 배경음악과 노래. 한 번에 한 곡만 난다. 음량은 아래 tick 한곳에서만 바꾸고, 앞 곡이 완전히 멈춘 뒤에 다음 곡을 튼다.
// 브라우저 규칙 때문에 첫 터치 뒤에 소리가 난다.
const Music = (() => {
  const els = {}, STEP = 40; let cur = '', on = true, ready = false, hold = false, duckUntil = 0, timer = 0;
  const isSong = n => n.startsWith('song_');
  const get = n => els[n] || (els[n] = Object.assign(new Audio(), { loop: !isSong(n), preload: 'auto', volume: 0, src: isSong(n) ? '' : 'music/' + n + '.mp3' }));
  // 노래는 통째로 받아 둔다. 서버가 부분 전송을 지원하지 않아도 아무 위치로나 옮길 수 있다.
  function load(n, a) { if (a.load_) return; a.load_ = 1; fetch('music/' + n + '.mp3').then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => { a.src = URL.createObjectURL(b); a.ok_ = 1; }).catch(() => { a.src = 'music/' + n + '.mp3'; a.ok_ = 1; }); }
  const level = n => isSong(n) ? 0.75 : performance.now() < duckUntil ? 0.11 : 0.32;
  function tick() {
    const want = on && ready && !document.hidden ? cur : ''; let busy = false, others = false;
    for (const n in els) { const a = els[n]; if (n === want || a.paused) continue;             // 지금 곡이 아닌 것은 줄여서 멈춘다
      others = busy = true; a.volume = Math.max(0, a.volume - 0.06); if (a.volume === 0) { a.pause(); if (isSong(n) && n !== cur) a.currentTime = 0; } }
    if (want) { const a = get(want);
      if (isSong(want) && !a.ok_) { load(want, a); busy = true; }
      else if (a.paused) { if (!others && !hold && !a.ended && !a.wait_) { a.volume = 0; a.wait_ = 1; a.play().catch(() => {}).finally(() => { a.wait_ = 0; wake(); }); } busy = busy || others; }
      else { const to = level(want), d = to - a.volume; if (Math.abs(d) > 0.005) { a.volume = Math.max(0, Math.min(1, a.volume + Math.sign(d) * Math.min(Math.abs(d), 0.03))); busy = true; } else if (performance.now() < duckUntil) busy = true; } }
    if (!busy) { clearInterval(timer); timer = 0; }
  }
  function wake() { if (!timer) timer = setInterval(tick, STEP); }
  for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => { if (!ready) { ready = true; wake(); } }, true);
  document.addEventListener('visibilitychange', wake);
  return {
    play(n) { if (n === cur && !(els[n] && els[n].ended)) return; cur = n; hold = false; if (els[n] && els[n].ended) els[n].currentTime = 0; wake(); },
    toggle() { const a = els[cur]; if (!a) return; if (a.paused) { hold = false; if (a.ended) a.currentTime = 0; } else { hold = true; a.pause(); } wake(); },
    duck(sec) { duckUntil = performance.now() + sec * 1000 + 150; wake(); },
    set on(v) { on = v; wake(); }, get cur() { return cur; }, get el() { return els[cur]; }, get sounding() { return Object.keys(els).filter(n => !els[n].paused); } };
})();
// 반응 소리: 한 번에 하나만 내고, 나는 동안 배경음악을 낮춘다. 같은 소리가 잇달아 나오지 않게 고른다.
const Voice = (() => {
  const last = {}, cache = {}; let now = null, on = true;
  return { set on(v) { on = v; if (!v && now) now.pause(); },
    pick(who, kind) { const L = VOICE[who][kind], k = who + kind; let i; do i = Math.floor(Math.random() * L.length); while (L.length > 1 && i === last[k]); last[k] = i; return { who, kind, i, ja: L[i][0], ko: L[i][1] }; },
    say(v) { if (v) this.file(`voice/${v.who}_${v.kind}_${v.i + 1}.mp3`); },
    file(f) { if (!on) return; if (now) { now.pause(); now.currentTime = 0; } const a = now = cache[f] || (cache[f] = new Audio(f)); a.volume = .95; a.play().then(() => Music.duck(a.duration || 1.5)).catch(() => {}); } };
})();
