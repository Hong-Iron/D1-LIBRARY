// 문제를 만드는 곳. 재료(BANK, ESSAY)를 섞어 매번 다른 문제를 돌려준다.
const R = n => Math.floor(Math.random() * n);
const pick = a => a[R(a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const byId = Object.fromEntries(BANK.map(b => [b.id, b]));
const nameOf = id => byId[id] ? byId[id].name : OTHER[id];
const NAMES = ['렌', '준', '켄', '슌', '린', '란', '신', '겐', '시온', '리온', '레온', '카논', '카린', '마린'];   // 받침 있는 이름만(은/이)
const norm = s => String(s).toLowerCase().replace(/[\s()\[\]{}·.,/\-_'"’“”]/g, '');
function near(a, b) {                       // 글자 하나까지 틀린 것은 오타로 본다(다섯 글자 이상일 때)
  if (a === b) return true;
  if (b.length < 5 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, d = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++d > 1) return false;
    if (a.length > b.length) i++; else if (a.length < b.length) j++; else { i++; j++; }
  }
  return d + (a.length - i) + (b.length - j) <= 1;
}
function matches(input, answers) {
  const x = norm(input); if (!x) return false;
  const exact = BANK.some(b => [b.name, ...(b.alias || [])].some(n => norm(n) === x));   // 다른 장애 이름을 정확히 쓴 것은 오타가 아니다
  return answers.some(a => norm(a) === x || (!exact && near(x, norm(a))));
}
const inCh = ch => BANK.filter(b => !ch || b.ch === ch);
const TYPE = { mc: '객관식', short: '단답형', case: '사례 진단', brief: '약술형', essay: '서술형' };

// 덜 푼 주제와 틀린 주제가 더 자주 나오게 고른다
function choose(list, stat, type, avoid) {
  const w = list.map(b => { const s = stat[b.id + ':' + type] || [0, 0]; return (avoid && avoid.has(b.id) ? 0.02 : 1) * (s[0] + s[1] === 0 ? 3 : 1 + 2.5 * s[1] / (s[0] + s[1]) + (s[0] < 2 ? 0.6 : 0)); });
  let r = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < list.length; i++) if ((r -= w[i]) <= 0) return list[i];
  return list[list.length - 1];
}
function makeMC(b, ch, force) {
  const canWrong = b.t.length >= 3 && b.f.length >= 1, canRight = b.f.length >= 3 && b.t.length >= 1;
  const mixed = force == null && (!canWrong && !canRight || Math.random() < 0.28);
  if (mixed || (!canWrong && !canRight)) {              // 같은 회차의 여러 주제를 섞는다
    const pool = shuffle(inCh(b.ch)).filter(x => x.id !== b.id), F = force != null ? b.f[force] : pick(b.f);
    const others = pool.slice(0, 3).map(x => ({ text: x.name + ': ' + pick(x.t), ok: true }));
    const opts = shuffle([...others, { text: b.name + ': ' + F[0], ok: false, fix: F[1] }]);
    return { type: 'mc', id: b.id, fi: b.f.indexOf(F), stem: '다음 설명 가운데 틀린 것은?', opts, ans: opts.findIndex(o => !o.ok), why: F[1] };
  }
  if (force != null ? canWrong : canWrong && (!canRight || Math.random() < 0.6)) {
    const F = force != null ? b.f[force] : pick(b.f);
    const opts = shuffle([...shuffle(b.t).slice(0, 3).map(t => ({ text: t, ok: true })), { text: F[0], ok: false, fix: F[1] }]);
    return { type: 'mc', id: b.id, fi: b.f.indexOf(F), stem: `${b.name}에 대한 설명으로 틀린 것은?`, opts, ans: opts.findIndex(o => !o.ok), why: F[1] };
  }
  const fs = shuffle(b.f).slice(0, 3);
  const opts = shuffle([{ text: pick(b.t), ok: true }, ...fs.map(f => ({ text: f[0], ok: false, fix: f[1] }))]);
  return { type: 'mc', id: b.id, fi: b.f.indexOf(fs[0]), stem: `${b.name}에 대한 설명으로 옳은 것은?`, opts, ans: opts.findIndex(o => o.ok), why: '나머지 보기는 이렇게 고쳐야 맞다.' };
}
function makeShort(b, force) {
  const n = b.s.length + (b.c.length && b.t.length >= 3 ? 1 : 0), k = force != null && force < n ? force : R(n);
  if (k < b.s.length) { const [cue, ans] = b.s[k]; return { type: 'short', id: b.id, fi: k, stem: '다음 설명이 가리키는 말을 쓰라.', body: cue, answers: ans }; }
  return { type: 'short', id: b.id, fi: k, stem: '다음 특징을 모두 가진 장애의 이름을 쓰라.', list: shuffle(b.t).slice(0, 3), answers: [b.name, ...(b.alias || [])] };
}
function makeCase(b) {
  const [text, why] = pick(b.c), N = pick(NAMES), A = 24 + R(30);
  const near4 = shuffle(b.x).slice(0, 3), rest = shuffle(inCh(b.ch).filter(x => x.c.length && x.id !== b.id && !near4.includes(x.id)).map(x => x.id));
  const ids = shuffle([b.id, ...near4, ...rest].slice(0, 4));
  return { type: 'case', id: b.id, stem: '가장 알맞은 진단은?', body: text.replaceAll('{N}', N).replaceAll('{A}', A), opts: ids.map(i => ({ text: nameOf(i), ok: i === b.id, id: i })), ans: ids.indexOf(b.id), why };
}
const chOfEssay = e => (byId[e.id] || {}).ch;
function makeBrief(e) { const s = pick(e.slots); return { type: 'brief', id: e.id, stem: `${e.name}의 ${s[0]}${/[가-힣]$/.test(s[0]) && (s[0].charCodeAt(s[0].length - 1) - 44032) % 28 ? '을' : '를'} 약술하라.`, slots: [s] }; }
function makeEssay(e) { return { type: 'essay', id: e.id, stem: `${e.name}에 대해 ${e.slots.map(s => s[0]).join(', ')}를 통합적으로 서술하라.`, slots: e.slots }; }
function make(type, ch, stat, avoid, force) {
  if (type === 'brief' || type === 'essay') {
    let L = ESSAY.filter(e => !ch || chOfEssay(e) === ch); if (!L.length) L = ESSAY;
    const e = force ? ESSAY.find(x => x.id === force.id) : choose(L, stat, type, avoid);
    return type === 'brief' ? makeBrief(e) : makeEssay(e);
  }
  let L = inCh(ch).filter(b => type === 'mc' ? b.f.length : type === 'case' ? b.c.length : (b.s.length || (b.c.length && b.t.length >= 3)));
  const b = force ? byId[force.id] : choose(L, stat, type, avoid);
  return type === 'mc' ? makeMC(b, ch, force ? force.fi : null) : type === 'short' ? makeShort(b, force ? force.fi : null) : makeCase(b);
}
function grade(q, text) {                   // 서술형: 칸마다 낱말로 채점한다
  return q.slots.map(([k, items]) => ({ k, items: items.map(([label, re]) => ({ label, hit: new RegExp(re, 'i').test(text) })) }));
}
