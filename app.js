import { UNITS, PATH, MSG } from './data.js';
import { buildQuestions, shuffle, rang, etoiles, slug } from './engine.js';

const $ = (s) => document.querySelector(s);
const app = $('#app');
const W = (u) => u.words, P = (u) => u.phrases;
const unit = (id) => UNITS.find((u) => u.id === id);
const keyOf = (p) => (typeof p === 'string' ? p : 'cp' + p.cp);
const pick = (a) => a[(Math.random() * a.length) | 0];
const img = (n, cls = 'av') => `<span class="${cls}"><img src="img/${n}.webp" alt="Maxime"></span>`;
const MAXC = 5, REGEN = 20 * 60e3;

// ---------- sauvegarde ----------
const S = Object.assign({ done: {}, xp: 0, hearts: MAXC, heartsAt: Date.now(), streak: 0, lastDay: '' },
  JSON.parse(localStorage.getItem('belajar') || '{}'));
const save = () => localStorage.setItem('belajar', JSON.stringify(S));
function regen() {
  if (S.hearts >= MAXC) { S.heartsAt = Date.now(); return; }
  const k = Math.floor((Date.now() - S.heartsAt) / REGEN);
  if (k > 0) { S.hearts = Math.min(MAXC, S.hearts + k); S.heartsAt += k * REGEN; save(); }
}
const day = (d = new Date()) => d.toISOString().slice(0, 10);
function bumpStreak() {
  const today = day(), hier = day(new Date(Date.now() - 864e5));
  if (S.lastDay === today) return;
  S.streak = S.lastDay === hier ? S.streak + 1 : 1;
  S.lastDay = today;
}
const unlocked = (i) => PATH.slice(0, i).every((p) => S.done[keyOf(p)]);

// ---------- voix + sons ----------
// voix neuronale pré-enregistrée (gen_audio.py), pas de synthèse robot du navigateur
const player = new Audio();
// clips préchargés en mémoire : Safari hors ligne lit mal l'audio servi par le service worker
const blobs = {};
UNITS.flatMap((u) => [...u.words, ...u.phrases]).forEach(([ms]) => {
  const s = slug(ms);
  fetch(`audio/${s}.mp3`).then((r) => r.blob()).then((b) => (blobs[s] = URL.createObjectURL(b))).catch(() => {});
});
function say(t) {
  const s = slug(t);
  player.src = blobs[s] || `audio/${s}.mp3`;
  player.play().catch(() => { /* iOS bloque avant le 1er toucher */ });
}
let ac;
function bip(ok) {
  try {
    ac ||= new AudioContext();
    (ok ? [660, 880] : [300, 220]).forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.11;
      o.frequency.value = f; o.type = 'triangle';
      g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.2);
    });
  } catch { /* pas de son, pas grave */ }
}

// ---------- accueil ----------
function salut() {
  const h = new Date().getHours();
  return h < 12 ? 'Selamat pagi' : h < 18 ? 'Selamat petang' : 'Selamat malam';
}
function topbar() {
  regen();
  return `<header class="top">
    <span class="pill">🔥 ${S.streak}</span><span class="pill gold">⭐ ${S.xp}</span>
    <span class="pill red">❤️ ${S.hearts}</span></header>`;
}
const GRAD = [['#30b0c7', '#0a84ff'], ['#ff9f0a', '#ff375f'], ['#5e5ce6', '#bf5af2'], ['#34c759', '#30b0c7'],
  ['#ff375f', '#ff9f0a'], ['#ffb340', '#ff6b35'], ['#0a84ff', '#5ac8fa'], ['#0071a4', '#30b0c7'], ['#1f3a93', '#0a84ff'],
  ['#32d74b', '#00a6a6'], ['#ffcc00', '#ff9500'], ['#bf5af2', '#ff375f'], ['#ff453a', '#c9184a'], ['#ff2d55', '#bf5af2']];
const grad = (u) => { const [a, b] = GRAD[UNITS.indexOf(u) % GRAD.length]; return `linear-gradient(135deg, ${a}, ${b})`; };
const BLAGUES = ['Allez, une petite leçon et je te laisse tranquille 😇', 'Le malais va pas s\'apprendre tout seul hein 👀',
  'Si tu fais ta leçon, je fais la vaisselle (peut-être) 🧽', 'Les tortues t\'attendent 🐢', '5 minutes. Promis. Après t\'es libre.',
  'Même Osman (la voix) croit en toi 🎙️', 'Je t\'ai vue scroller TikTok. Leçon. Maintenant. 😤'];
const DEPART = new Date('2027-03-15T00:00:00');
const OBJECTIF = 60; // XP par jour

function home() {
  const [, titreRang] = rang(S.xp);
  const cur = PATH.findIndex((p, i) => unlocked(i) && !S.done[keyOf(p)]);
  const next = PATH[cur];
  const jours = Math.ceil((DEPART - new Date()) / 864e5);
  const xpJour = S.jour?.d === day() ? S.jour.xp : 0;
  const pct = Math.min(1, xpJour / OBJECTIF), R = 30, C = 2 * Math.PI * R;
  const vus = doneUnits().flatMap((u) => u.words);
  const liste = vus.length ? vus : UNITS[0].words;
  const [motMs, motFr] = liste[Math.floor(Date.now() / 864e5) % liste.length];

  let hero;
  if (!next) hero = `<button class="hero" style="--g:linear-gradient(135deg,#ff2d55,#bf5af2)" data-go="practice">
      <div class="hero-txt"><small>Tout est fini 👑</small><h2>Reine de Malaisie</h2><p>Garde la forme avec un entraînement</p><span class="cta">S'entraîner</span></div>${'<img class="hero-me" src="img/fier.webp" alt="">'}</button>`;
  else {
    const isCp = typeof next !== 'string', u = isCp ? null : unit(next);
    const n = PATH.slice(0, cur).filter((p) => typeof p === 'string').length + (isCp ? 0 : 1);
    hero = `<button class="hero" style="--g:${isCp ? 'linear-gradient(135deg,#ff2d55,#ff9f0a)' : grad(u)}" data-i="${cur}">
      <div class="hero-txt"><span class="hero-emoji">${isCp ? '⚓' : u.emoji}</span><br><small>${isCp ? 'Checkpoint ⚓' : `Thème ${n} sur ${UNITS.length}`}</small>
      <h2>${isCp ? next.titre : u.titre}</h2><p>${isCp ? 'Révision de tout depuis le début' : u.words.length + ' mots · 1 coutume'}</p>
      <span class="cta">${Object.keys(S.done).length ? 'Continuer' : 'Commencer'} ›</span></div>
      <img class="hero-me" src="img/${pick(['bravo', 'fier', 'prof'])}.webp" alt=""></button>`;
  }

  const cartes = PATH.map((p, i) => {
    const k = keyOf(p), done = S.done[k], open = unlocked(i), isCp = typeof p !== 'string', u = isCp ? null : unit(p);
    const bg = !open ? '#d1d1d6' : isCp ? 'linear-gradient(135deg,#ff2d55,#ff9f0a)' : grad(u);
    return `<button class="carte ${open ? '' : 'lock'} ${i === cur ? 'cur' : ''} ${isCp ? 'cp' : ''}" style="--g:${bg}" data-i="${i}" ${open ? '' : 'disabled'}>
      <span class="c-emoji">${open ? (isCp ? (p.cp === 5 ? '👑' : '⚓') : u.emoji) : '🔒'}</span>
      <b>${isCp ? p.titre : u.titre}</b>
      <span class="c-bas">${done ? '★'.repeat(done) + '<i>' + '★'.repeat(3 - done) + '</i>' : i === cur ? 'À toi ! 🐢' : open ? '' : 'Verrouillé'}</span></button>`;
  }).join('');

  app.innerHTML = `${topbar()}
    <header class="titre"><small>${new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</small>
      <h1>${salut()},<br>Anaïs ❤️</h1></header>
    <div class="blague">${img('presque', 'av sm')}<span class="bulle">${pick(BLAGUES)}</span></div>
    ${hero}
    <section class="tuiles">
      <div class="tuile"><svg viewBox="0 0 72 72" class="ring"><circle cx="36" cy="36" r="${R}"/><circle cx="36" cy="36" r="${R}" class="on" style="stroke-dasharray:${C};stroke-dashoffset:${C * (1 - pct)}"/></svg>
        <div><b>${xpJour}<small>/${OBJECTIF} XP</small></b><span>${pct >= 1 ? 'Objectif atteint 🎉' : 'Objectif du jour'}</span></div></div>
      <div class="tuile flag"><b>${jours > 0 ? 'J-' + jours : '🇲🇾'}</b><span>${jours > 0 ? 'avant Penang ✈️' : 'Tu es à Penang ! Selamat datang'}</span></div>
    </section>
    <button class="motjour" data-ms="${motMs}"><small>Mot du jour</small><b>${motMs}</b><span>${motFr}</span><i>🔊</i></button>
    <section class="voyage"><div class="sec-t"><h3>Ton voyage</h3><span>${titreRang}</span></div><div class="rail">${cartes}</div></section>
    <nav class="dock"><button id="practice">💪 Entraînement</button><button id="lex">📖 Mes mots</button></nav>`;
  app.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => openStep(+b.dataset.i)));
  app.querySelector('[data-go]')?.addEventListener('click', () => $('#practice').click());
  $('.motjour').onclick = (e) => say(e.currentTarget.dataset.ms);
  $('#practice').onclick = () => {
    const us = doneUnits();
    if (!us.length) return toast('Finis d\'abord ta première leçon 🐢');
    start({ kind: 'practice', titre: 'Entraînement', qs: buildQuestions(us.flatMap(W), us.flatMap(P), 10, us.flatMap(W)) });
  };
  $('#lex').onclick = lexique;
  const c = app.querySelector('.carte.cur'), rail = $('.rail');
  if (c) rail.scrollLeft = c.offsetLeft - rail.offsetLeft - 20;
}
const doneUnits = () => UNITS.filter((u) => S.done[u.id]);

function toast(t) {
  const d = document.createElement('div'); d.className = 'toast'; d.textContent = t;
  document.body.append(d); setTimeout(() => d.remove(), 2200);
}

function sheet(html) {
  const d = document.createElement('div'); d.className = 'veil';
  d.innerHTML = `<div class="sheet">${html}</div>`;
  d.onclick = (e) => { if (e.target === d) d.remove(); };
  document.body.append(d); return d;
}

function openStep(i) {
  regen();
  const p = PATH[i], isCp = typeof p !== 'string';
  if (S.hearts <= 0) return sheet(`${img('bof', 'av big')}<h2>Plus de cœurs 💔</h2><p>Un cœur revient toutes les 20 min. Ou fais un <b>entraînement</b> : ça t'en redonne un !</p>`);
  if (isCp) {
    const before = PATH.slice(0, i).filter((q) => typeof q === 'string').map(unit);
    const d = sheet(`${img('fier', 'av big')}<h2>${p.titre}</h2><p>15 questions sur <b>tout</b> ce que tu as appris depuis le début. Montre-moi ce que tu vaux 😏</p><button class="go">C'est parti !</button>`);
    d.querySelector('.go').onclick = () => { d.remove(); start({ kind: 'cp', key: keyOf(p), titre: p.titre, qs: buildQuestions(before.flatMap(W), before.flatMap(P), 15) }); };
    return;
  }
  const u = unit(p);
  const d = sheet(`<div class="coutume">${img('prof', 'av big')}<div><small>La coutume du jour</small><h2>${u.coutume.titre}</h2></div></div>
    <p>${u.coutume.texte}</p><button class="go">Apprendre « ${u.titre} » ${u.emoji}</button>`);
  d.querySelector('.go').onclick = () => { d.remove(); intro(u); };
}

// ---------- découverte des mots ----------
function intro(u) {
  let k = 0;
  const show = () => {
    const [ms, fr] = u.words[k];
    app.innerHTML = `<header class="lesson-top"><button class="x">✕</button><div class="bar"><i style="width:${(k / u.words.length) * 100}%"></i></div><span>${k + 1}/${u.words.length}</span></header>
      <main class="card-intro"><small>Nouveau mot ${u.emoji}</small>
        <button class="flash" aria-label="Écouter"><b>${ms}</b><span>🔊</span></button><p>${fr}</p></main>
      <footer class="foot">${img(k % 2 ? 'bravo' : 'prof', 'av sm')}<button class="go">${k + 1 < u.words.length ? 'Suivant' : 'Aux exercices !'}</button></footer>`;
    say(ms);
    $('.flash').onclick = () => say(ms);
    $('.x').onclick = home;
    $('.go').onclick = () => (++k < u.words.length ? show() : start({ kind: 'unit', key: u.id, titre: u.titre, qs: buildQuestions(W(u), P(u), 12, UNITS.flatMap(W), UNITS.flatMap(P)) }));
  };
  show();
}

// ---------- leçon ----------
let L;
function start(o) {
  L = { ...o, i: 0, total: o.qs.length, fautes: 0, combo: 0, comboMax: 0, xp: 0, retried: new Set() };
  ask();
}
function ask() {
  const q = L.qs[L.i];
  if (!q) return finish();
  app.innerHTML = `<header class="lesson-top"><button class="x">✕</button><div class="bar"><i style="width:${(L.i / L.qs.length) * 100}%"></i></div><span class="red">❤️ ${L.kind === 'practice' ? '∞' : S.hearts}</span></header>
    ${L.combo >= 3 ? `<div class="combo">🔥 Combo x${L.combo}</div>` : ''}<main class="q"></main><footer class="foot"></footer>`;
  $('.x').onclick = () => { if (confirmQuit()) home(); };
  const m = $('.q');
  if (q.type === 'pairs') return pairs(q, m);
  if (q.type === 'order') return orderQ(q, m);
  const mode = q.mode;
  m.innerHTML = mode === 'listen'
    ? `<h2>Écoute et choisis</h2><button class="big-sound">🔊</button>`
    : mode === 'ms2fr'
      ? `<h2>Que veut dire…</h2><button class="prompt">${q.prompt} <span>🔊</span></button>`
      : `<h2>Comment on dit…</h2><div class="prompt">${q.prompt}</div>`;
  m.innerHTML += `<div class="choices">${q.choices.map((c) => `<button class="ch">${c}</button>`).join('')}</div>`;
  if (mode !== 'fr2ms') { say(q.word[0]); m.querySelector('.prompt, .big-sound').onclick = () => say(q.word[0]); }
  m.querySelectorAll('.ch').forEach((b) => (b.onclick = () => {
    if (mode === 'fr2ms') say(b.textContent);
    m.querySelectorAll('.ch').forEach((x) => { x.disabled = true; if (x.textContent === q.answer) x.classList.add('ok'); });
    if (b.textContent !== q.answer) b.classList.add('ko');
    answer(b.textContent === q.answer, `${q.word[0]} = ${q.word[1]}`);
  }));
}
// le ✕ ne doit pas faire perdre une leçon par accident
const confirmQuit = () => window.confirm('Quitter la leçon ? Ta progression dans cette leçon sera perdue.');

function orderQ(q, m) {
  m.innerHTML = `<h2>Traduis en malais</h2><div class="prompt">${q.prompt}</div>
    <div class="answer-line"></div><div class="tiles">${q.tiles.map((t, i) => `<button class="tile" data-i="${i}">${t}</button>`).join('')}</div>`;
  const line = m.querySelector('.answer-line'), f = $('.foot');
  f.innerHTML = '<button class="go" disabled>Vérifier</button>';
  const go = f.querySelector('.go');
  m.querySelectorAll('.tile').forEach((t) => (t.onclick = () => {
    (t.parentElement === line ? m.querySelector('.tiles') : line).append(t);
    go.disabled = !line.children.length;
  }));
  go.onclick = () => {
    const rep = [...line.children].map((t) => t.textContent).join(' ');
    m.querySelectorAll('.tile').forEach((t) => (t.disabled = true));
    say(q.answer);
    answer(rep === q.answer, `${q.answer} = ${q.prompt}`);
  };
}

function pairs(q, m) {
  const left = shuffle(q.items), right = shuffle(q.items);
  m.innerHTML = `<h2>Relie les paires</h2><div class="pairs"><div>${left.map((w) => `<button class="pr" data-k="${w[0]}" data-s="l">${w[0]}</button>`).join('')}</div>
    <div>${right.map((w) => `<button class="pr" data-k="${w[0]}" data-s="r">${w[1]}</button>`).join('')}</div></div>`;
  let sel = null, reste = q.items.length, rate = false;
  m.querySelectorAll('.pr').forEach((b) => (b.onclick = () => {
    if (b.dataset.s === 'l') say(b.dataset.k);
    if (!sel || sel.dataset.s === b.dataset.s) { sel?.classList.remove('sel'); sel = b; b.classList.add('sel'); return; }
    if (sel.dataset.k === b.dataset.k) {
      [sel, b].forEach((x) => { x.classList.remove('sel'); x.classList.add('ok'); x.disabled = true; });
      bip(true);
      if (--reste === 0) answer(!rate, 'Toutes les paires sont trouvées !', true);
    } else {
      rate = true; L.combo = 0;
      [sel, b].forEach((x) => { x.classList.remove('sel'); x.classList.add('shake'); setTimeout(() => x.classList.remove('shake'), 400); });
    }
    sel = null;
  }));
}

function answer(ok, correction, pairsQ = false) {
  const q = L.qs[L.i];
  bip(ok);
  if (ok) {
    L.combo++; L.comboMax = Math.max(L.comboMax, L.combo);
    const gain = 10 + (L.combo >= 3 ? 5 : 0); L.xp += gain;
  } else if (!pairsQ) {
    L.fautes++; L.combo = 0;
    if (L.kind !== 'practice') { S.hearts--; if (S.hearts === MAXC - 1) S.heartsAt = Date.now(); save(); }
    if (!L.retried.has(q)) { L.retried.add(q); L.qs.push(q); } // on la repose à la fin
  } else { L.combo = 0; }
  const comboMsg = ok && L.combo > 0 && L.combo % 5 === 0;
  const face = ok ? (comboMsg ? 'fier' : 'bravo') : pick(['bof', 'presque']);
  const msg = ok ? (comboMsg ? pick(MSG.combo) : pick(MSG.bon)) : pick(MSG.faux);
  const f = $('.foot');
  f.className = 'foot fb ' + (ok ? 'good' : 'bad');
  f.innerHTML = `${img(face, 'av pop')}<div class="fbtxt"><b>${msg}</b>${ok && !pairsQ ? '' : `<span>${correction}</span>`}</div><button class="go">Continuer</button>`;
  f.querySelector('.go').onclick = () => {
    if (!ok && L.kind !== 'practice' && S.hearts <= 0) return dead();
    L.i++; ask();
  };
}

function dead() {
  app.innerHTML = `<main class="result">${img('bof', 'av huge')}<h1>Plus de cœurs 💔</h1>
    <p>C'est pas grave Anaïs, même les tortues se reposent. Un cœur revient toutes les 20 min, ou fais un entraînement pour en regagner un.</p>
    <button class="go">Retour</button></main>`;
  $('.go').onclick = home;
}

function finish() {
  const st = etoiles(L.fautes), prec = Math.round((L.total / (L.total + L.fautes)) * 100);
  S.xp += L.xp + 20; bumpStreak();
  S.jour = { d: day(), xp: (S.jour?.d === day() ? S.jour.xp : 0) + L.xp + 20 };
  if (L.key) S.done[L.key] = Math.max(S.done[L.key] || 0, st);
  if (L.kind === 'practice') S.hearts = Math.min(MAXC, S.hearts + 1);
  save();
  const cp = L.kind === 'cp';
  app.innerHTML = `<main class="result">${img(cp ? 'fier' : 'langue', 'av huge')}
    <h1>${cp ? 'Checkpoint validé ! ⚓' : L.kind === 'practice' ? 'Entraînement fini 💪' : 'Leçon terminée ! 🎉'}</h1>
    ${L.key ? `<div class="bigstars">${'★'.repeat(st)}<i>${'★'.repeat(3 - st)}</i></div>` : ''}
    <div class="stats"><div><b>+${L.xp + 20}</b><small>XP</small></div><div><b>${prec}%</b><small>précision</small></div><div><b>🔥${L.comboMax}</b><small>combo max</small></div></div>
    <p class="mot">${cp ? 'Tu m\'impressionnes Anaïs. Terima kasih d\'être aussi forte 💖' : L.kind === 'practice' ? '+1 ❤️ récupéré !' : pick(['Hebat sayang ! On continue ?', 'Encore une et je te fais un bisou 😘', 'Pandai ! Tu vas tous les impressionner là-bas 🌴'])}</p>
    <button class="go">Continuer</button></main>`;
  confetti();
  $('.go').onclick = home;
}

function confetti() {
  for (let i = 0; i < 28; i++) {
    const s = document.createElement('span'); s.className = 'conf';
    s.textContent = pick(['❤️', '🐢', '💖', '🌴', '⭐', '🐚']);
    s.style.left = Math.random() * 100 + 'vw'; s.style.animationDelay = Math.random() * 0.8 + 's';
    s.style.fontSize = 18 + Math.random() * 18 + 'px';
    document.body.append(s); setTimeout(() => s.remove(), 3500);
  }
}

function lexique() {
  const us = doneUnits();
  app.innerHTML = `<header class="lesson-top"><button class="x">←</button><b>Mes mots</b><span></span></header>
    <main class="lex">${us.length ? us.map((u) => `<h3>${u.emoji} ${u.titre}</h3>${[...u.words, ...u.phrases].map(([ms, fr]) => `<button class="lw" data-ms="${ms}"><b>${ms}</b><span>${fr}</span>🔊</button>`).join('')}`).join('')
      : `<div class="vide">${img('presque', 'av big')}<p>Encore rien ici… finis une leçon et tes mots apparaîtront 🐢</p></div>`}</main>`;
  $('.x').onclick = home;
  app.querySelectorAll('.lw').forEach((b) => (b.onclick = () => say(b.dataset.ms)));
}

home();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
