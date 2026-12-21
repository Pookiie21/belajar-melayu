import { UNITS, PATH, MSG } from './data.js';
import { buildQuestions, shuffle, rang, etoiles, slug, day, yesterday, loadState, acceptsAnswer, encodeProgress, decodeProgress, mergeProgress } from './engine.js';

const $ = (s) => document.querySelector(s);
const app = $('#app');
const W = (u) => u.words, P = (u) => u.phrases;
const unit = (id) => UNITS.find((u) => u.id === id);
const keyOf = (p) => (typeof p === 'string' ? p : 'cp' + p.cp);
const pick = (a) => a[(Math.random() * a.length) | 0];
const img = (n, cls = 'av') => `<span class="${cls}"><img src="img/${n}.webp" alt="Maxime"></span>`;
let updateReady = false;

// Un bouton détaché ou déjà utilisé ne peut plus avancer.
function once(button, action) {
  let used = false;
  button.onclick = (e) => {
    if (used || button.disabled || !button.isConnected) return;
    used = true; button.disabled = true;
    action(e);
  };
}

// ---------- sauvegarde ----------
let stored;
try { stored = localStorage.getItem('belajar'); } catch { /* stockage indisponible */ }
const KEYS = PATH.map(keyOf);
const S = loadState(stored, Date.now(), KEYS);
let storageWarned = false;
const save = () => {
  try { localStorage.setItem('belajar', JSON.stringify(S)); }
  catch {
    if (!storageWarned) { toast('La sauvegarde est indisponible. Garde cette page ouverte.'); storageWarned = true; }
  }
};
function bumpStreak() {
  const today = day(), hier = yesterday();
  if (S.lastDay === today) return;
  S.streak = S.lastDay === hier ? S.streak + 1 : 1;
  S.lastDay = today;
}
const unlocked = (i) => PATH.slice(0, i).every((p) => S.done[keyOf(p)]);

// ---------- voix + sons ----------
// voix neuronale pré-enregistrée (gen_audio.py), pas de synthèse robot du navigateur
const player = new Audio();
// clips préchargés en mémoire : Safari hors ligne lit mal l'audio servi par le service worker
const blobs = {}, pending = {};
function preload(s) {
  if (blobs[s]) return Promise.resolve(blobs[s]);
  return pending[s] ||= fetch(`audio/${s}.mp3`).then((r) => {
    if (!r.ok) throw new Error('Audio indisponible');
    return r.blob();
  }).then((b) => {
    if (!b.size) throw new Error('Audio vide');
    return (blobs[s] = URL.createObjectURL(b));
  }).catch(() => null).finally(() => { delete pending[s]; });
}
const clips = [...new Set(UNITS.flatMap((u) => [...u.words, ...u.phrases]).map(([ms]) => slug(ms)))];
clips.forEach(preload);
window.addEventListener('online', () => clips.forEach(preload));
function say(t) {
  const s = slug(t);
  if (!blobs[s]) preload(s);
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

// ---------- cœurs d'amour animés (décor, pas des vies) ----------
const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const AMOUR = ['❤️', '💖', '💕', '💗', '💓'];
function coeurs(x, y, n = 6, { spread = 60, size = 22, rise = 140, t = 1.4, o = 1, fond = false } = {}) {
  if (calme()) return;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    s.className = fond ? 'love fond' : 'love'; s.textContent = pick(AMOUR); s.setAttribute('aria-hidden', 'true');
    s.style.left = x + 'px'; s.style.top = y + 'px';
    s.style.fontSize = size * (0.7 + Math.random() * 0.6) + 'px';
    s.style.setProperty('--dx', (Math.random() - 0.5) * 2 * spread + 'px');
    s.style.setProperty('--dy', -rise * (0.7 + Math.random() * 0.6) + 'px');
    s.style.setProperty('--r', (Math.random() - 0.5) * 50 + 'deg');
    s.style.setProperty('--o', o); s.style.setProperty('--t', t + 's');
    s.style.animationDelay = Math.random() * 0.15 + 's';
    document.body.append(s); setTimeout(() => s.remove(), (t + 0.3) * 1000);
  }
}
const depuis = (el, n, o) => {
  if (!el?.isConnected) return;
  const r = el.getBoundingClientRect();
  coeurs(r.left + r.width / 2, r.top + r.height / 2, n, o);
};
// pluie de cœurs qui montent depuis le bas de l'écran
function pluie(n) {
  for (let i = 0; i < n; i++) {
    setTimeout(() => coeurs(Math.random() * innerWidth, innerHeight + 20, 1, { spread: 50, size: 30, rise: innerHeight + 80, t: 3 }), i * 60);
  }
}
let ambiance;
function ambiant() {
  clearInterval(ambiance);
  if (calme()) return;
  ambiance = setInterval(() => {
    if (!$('.accueil') || document.hidden) return clearInterval(ambiance);
    coeurs(20 + Math.random() * (innerWidth - 40), innerHeight + 20, 1, { spread: 40, size: 20, rise: innerHeight * 0.7, t: 7, o: 0.45, fond: true });
  }, 2200);
}
// toucher une photo de Maxime = pluie de bisous, façon double-tap Instagram
document.addEventListener('click', (e) => {
  const av = e.target.closest?.('.av');
  if (!av) return;
  av.classList.remove('bisou'); void av.offsetWidth; av.classList.add('bisou');
  coeurs(e.clientX, e.clientY, 10, { spread: 70, size: 26, rise: 170 });
});

// ---------- accueil ----------
function salut() {
  const h = new Date().getHours();
  return h < 12 ? 'Selamat pagi' : h < 18 ? 'Selamat petang' : 'Selamat malam';
}
function topbar() {
  return `<header class="top"><button class="pill transfert" aria-label="Transférer ma progression vers un autre appareil">⇄</button>
    <span class="pill" aria-label="${S.streak} jours d'affilée">🔥 ${S.streak}</span><span class="pill gold" aria-label="${S.xp} XP">⭐ ${S.xp}</span></header>`;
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
  if (updateReady) { location.reload(); return; }
  footObserver.disconnect();
  L = null;
  app.style.removeProperty('--foot-height');
  window.scrollTo(0, 0);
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
    return `<button class="carte ${open ? '' : 'lock'} ${i === cur ? 'cur' : ''} ${isCp ? 'cp' : ''}" aria-label="${isCp ? p.titre : u.titre}, ${done ? done + ' étoiles sur 3' : open ? 'disponible' : 'verrouillé'}" style="--g:${bg}" data-i="${i}" ${open ? '' : 'disabled'}>
      <span class="c-emoji">${open ? (isCp ? (p.cp === 5 ? '👑' : '⚓') : u.emoji) : '🔒'}</span>
      <b>${isCp ? p.titre : u.titre}</b>
      <span class="c-bas">${done ? '★'.repeat(done) + '<i>' + '★'.repeat(3 - done) + '</i>' : i === cur ? 'À toi ! 🐢' : open ? '' : 'Verrouillé'}</span></button>`;
  }).join('');

  app.innerHTML = `${topbar()}<div class="accueil">
    <header class="titre"><small>${new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</small>
      <h1>${salut()},<br>Anaïs <span class="bat" aria-hidden="true">❤️</span></h1></header>
    <div class="blague">${img('presque', 'av sm')}<span class="bulle">${pick(BLAGUES)}</span></div>
    ${hero}
    <div class="side"><section class="tuiles">
      <div class="tuile"><svg viewBox="0 0 72 72" class="ring"><circle cx="36" cy="36" r="${R}"/><circle cx="36" cy="36" r="${R}" class="on" style="stroke-dasharray:${C};stroke-dashoffset:${C * (1 - pct)}"/></svg>
        <div><b>${xpJour}<small>/${OBJECTIF} XP</small></b><span>${pct >= 1 ? 'Objectif atteint 🎉' : 'Objectif du jour'}</span></div></div>
      <div class="tuile flag"><b>${jours > 0 ? 'J-' + jours : '🇲🇾'}</b><span>${jours > 0 ? 'avant Penang ✈️' : 'Tu es à Penang ! Selamat datang'}</span></div>
    </section>
    <button class="motjour" data-ms="${motMs}" aria-label="Écouter le mot du jour : ${motMs}"><small>Mot du jour</small><b>${motMs}</b><span>${motFr}</span><i aria-hidden="true">🔊</i></button></div>
    <section class="voyage"><div class="sec-t"><h3>Ton voyage</h3><span>${titreRang}</span></div><div class="rail">${cartes}</div></section></div>
    <nav class="dock"><button id="practice">💪 Entraînement</button><button id="lex">📖 Mes mots</button></nav>`;
  app.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => { if (b.isConnected) openStep(+b.dataset.i); }));
  app.querySelector('[data-go]')?.addEventListener('click', () => $('#practice')?.click());
  $('.motjour').onclick = (e) => say(e.currentTarget.dataset.ms);
  $('#practice').onclick = (e) => {
    if (!e.currentTarget.isConnected) return;
    const us = doneUnits();
    if (!us.length) return toast('Finis d\'abord ta première leçon 🐢');
    start({ kind: 'practice', titre: 'Entraînement', qs: buildQuestions(us.flatMap(W), us.flatMap(P), 10, us.flatMap(W)) });
  };
  $('#lex').onclick = lexique;
  $('.transfert').onclick = transfert;
  const c = app.querySelector('.carte.cur'), rail = $('.rail');
  if (c) rail.scrollLeft = c.offsetLeft - rail.offsetLeft - 20;
  ambiant();
}
const doneUnits = () => UNITS.filter((u) => S.done[u.id]);

function toast(t) {
  const d = document.createElement('div'); d.className = 'toast'; d.textContent = t;
  d.setAttribute('role', 'status');
  document.body.append(d); setTimeout(() => d.remove(), 2200);
}

function sheet(html) {
  if ($('.veil')) return $('.veil');
  const previous = document.activeElement;
  const d = document.createElement('div'); d.className = 'veil';
  d.innerHTML = `<section class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" tabindex="-1"><button class="sheet-close" aria-label="Fermer">✕</button>${html}</section>`;
  d.querySelector('h2').id = 'sheet-title';
  d.close = () => { d.remove(); app.inert = false; if (previous?.isConnected) previous.focus({ preventScroll: true }); };
  d.onclick = (e) => { if (e.target === d) d.close(); };
  d.querySelector('.sheet-close').onclick = d.close;
  d.onkeydown = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); d.close(); }
    if (e.key !== 'Tab') return;
    const buttons = [...d.querySelectorAll('button:not(:disabled)')];
    const first = buttons[0], last = buttons.at(-1);
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  document.body.append(d); app.inert = true;
  (d.querySelector('.cancel, .go') || d.querySelector('.sheet-close')).focus();
  return d;
}

function openStep(i) {
  if ($('.veil') || !PATH[i] || !unlocked(i)) return;
  const p = PATH[i], isCp = typeof p !== 'string';
  if (isCp) {
    const before = PATH.slice(0, i).filter((q) => typeof q === 'string').map(unit);
    const d = sheet(`${img('fier', 'av big')}<h2>${p.titre}</h2><p>15 questions sur <b>tout</b> ce que tu as appris depuis le début. Montre-moi ce que tu vaux 😏</p><button class="go">C'est parti !</button>`);
    once(d.querySelector('.go'), () => { d.close(); start({ kind: 'cp', key: keyOf(p), titre: p.titre, qs: buildQuestions(before.flatMap(W), before.flatMap(P), 15) }); });
    return;
  }
  const u = unit(p);
  const d = sheet(`<div class="coutume">${img('prof', 'av big')}<div><small>La coutume du jour</small><h2>${u.coutume.titre}</h2></div></div>
    <p>${u.coutume.texte}</p><button class="go">Apprendre « ${u.titre} » ${u.emoji}</button>`);
  once(d.querySelector('.go'), () => { d.close(); intro(u); });
}

// ---------- transfert téléphone <-> tablette ----------
function transfert() {
  const code = encodeProgress(S, KEYS);
  const d = sheet(`<h2>Changer d'appareil</h2>
    <p><b>Sur cet appareil :</b> envoie ton code à l'autre (AirDrop, Messages, Notes).<br><b>Sur l'autre :</b> touche ⇄ et colle-le ici. On garde le meilleur des deux, rien n'est perdu 💖</p>
    <div class="code" aria-label="Ton code de progression">${code}</div>
    <div class="code-actions">${navigator.share ? '<button class="go partager">Envoyer</button>' : ''}<button class="go copier">Copier</button></div>
    <label class="coller-l" for="coller">Code reçu de l'autre appareil</label>
    <input id="coller" class="coller" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" placeholder="BM1-…">
    <p class="erreur" role="alert" hidden></p>
    <button class="go importer">Importer ma progression</button>`);
  d.querySelector('.partager')?.addEventListener('click', () => navigator.share({ text: code }).catch(() => {}));
  d.querySelector('.copier').onclick = async () => {
    try { await navigator.clipboard.writeText(code); toast('Code copié 📋'); }
    catch {
      const r = document.createRange(); r.selectNodeContents(d.querySelector('.code'));
      getSelection().removeAllRanges(); getSelection().addRange(r); toast('Code sélectionné : copie-le');
    }
  };
  d.querySelector('.importer').onclick = () => {
    const recu = decodeProgress(d.querySelector('.coller').value, KEYS), err = d.querySelector('.erreur');
    if (!recu) { err.hidden = false; err.textContent = 'Ce code ne marche pas : vérifie qu’il est complet.'; return; }
    Object.assign(S, mergeProgress(S, recu, KEYS)); save();
    d.close(); home(); toast('Progression transférée 🎉'); pluie(30);
  };
}

// ---------- découverte des mots ----------
function intro(u) {
  window.scrollTo(0, 0);
  let k = 0;
  const show = () => {
    const [ms, fr] = u.words[k];
    app.innerHTML = `<header class="lesson-top"><button class="x" aria-label="Quitter la découverte">✕</button><div class="bar"><i style="width:${(k / u.words.length) * 100}%"></i></div><span>${k + 1}/${u.words.length}</span></header>
      <main class="card-intro"><small>Nouveau mot ${u.emoji}</small>
        <button class="flash" aria-label="Écouter : ${ms}"><b>${ms}</b><span aria-hidden="true">🔊</span></button><p>${fr}</p></main>
      <footer class="foot">${img(k % 2 ? 'bravo' : 'prof', 'av sm')}<button class="go">${k + 1 < u.words.length ? 'Suivant' : 'Aux exercices !'}</button></footer>`;
    say(ms);
    $('.flash').onclick = () => say(ms);
    $('.x').onclick = confirmQuit;
    once($('.go'), () => (++k < u.words.length ? show() : start({ kind: 'unit', key: u.id, titre: u.titre, qs: buildQuestions(W(u), P(u), 12, UNITS.flatMap(W), UNITS.flatMap(P)) })));
    watchFoot();
  };
  show();
}

// ---------- leçon ----------
let L;
const footObserver = new ResizeObserver(([entry]) => {
  app.style.setProperty('--foot-height', `${entry.target.getBoundingClientRect().height + 20}px`);
});
function watchFoot() {
  footObserver.disconnect();
  if ($('.foot')) footObserver.observe($('.foot'));
}
function start(o) {
  L = { ...o, i: 0, total: o.qs.length, fautes: 0, combo: 0, comboMax: 0, xp: 0, retried: new Set() };
  ask();
}
function ask() {
  const q = L.qs[L.i];
  if (!q) return finish();
  L.answered = false;
  window.scrollTo(0, 0);
  app.innerHTML = `<header class="lesson-top"><button class="x" aria-label="Quitter la leçon">✕</button><div class="bar" role="progressbar" aria-label="Questions terminées" aria-valuemin="0" aria-valuemax="${L.qs.length}" aria-valuenow="${L.i}"><i style="width:${(L.i / L.qs.length) * 100}%"></i></div></header>
    ${L.combo >= 3 ? `<div class="combo">🔥 Combo x${L.combo}</div>` : ''}<main class="q"></main><footer class="foot"></footer>`;
  $('.x').onclick = confirmQuit;
  watchFoot();
  const m = $('.q');
  if (q.type === 'pairs') return pairs(q, m);
  if (q.type === 'order') return orderQ(q, m);
  const mode = q.mode;
  m.innerHTML = mode === 'listen'
    ? `<h2>Écoute et choisis</h2><button class="big-sound" aria-label="Réécouter le mot">🔊</button>`
    : mode === 'ms2fr'
      ? `<h2>Que veut dire…</h2><button class="prompt" aria-label="Écouter : ${q.prompt}">${q.prompt} <span aria-hidden="true">🔊</span></button>`
      : `<h2>Comment on dit…</h2><div class="prompt">${q.prompt}</div>`;
  m.innerHTML += `<div class="choices">${q.choices.map((c) => `<button class="ch">${c}</button>`).join('')}</div>`;
  if (mode !== 'fr2ms') { say(q.word[0]); m.querySelector('.prompt, .big-sound').onclick = () => say(q.word[0]); }
  m.querySelectorAll('.ch').forEach((b) => (b.onclick = () => {
    if (b.disabled || !m.isConnected || L.answered) return;
    if (mode === 'fr2ms') say(b.textContent);
    m.querySelectorAll('.ch').forEach((x) => { x.disabled = true; if (x.textContent === q.answer) x.classList.add('ok'); });
    if (b.textContent !== q.answer) b.classList.add('ko');
    else depuis(b, 6);
    answer(b.textContent === q.answer, `${q.word[0]} = ${q.word[1]}`);
  }));
}
function confirmQuit() {
  if ($('.veil')) return;
  const d = sheet('<h2>Quitter la leçon ?</h2><p>Ta progression dans cette leçon sera perdue.</p><button class="go cancel">Rester dans la leçon</button><button class="go secondary quit">Quitter</button>');
  once(d.querySelector('.cancel'), () => d.close());
  once(d.querySelector('.quit'), () => { d.close(); home(); });
}

function orderQ(q, m) {
  m.innerHTML = `<h2>Traduis en malais</h2><div class="prompt">${q.prompt}</div>
    <div class="answer-line" role="group" aria-label="Ta réponse"></div><div class="tiles" role="group" aria-label="Mots disponibles">${q.tiles.map((t, i) => `<button class="tile" data-i="${i}" aria-pressed="false">${t}</button>`).join('')}</div>`;
  const line = m.querySelector('.answer-line'), f = $('.foot');
  f.innerHTML = '<button class="go" disabled>Vérifier</button>';
  const go = f.querySelector('.go');
  m.querySelectorAll('.tile').forEach((t) => {
    let lastTap = -Infinity;
    t.onclick = () => {
      const now = performance.now();
      if (t.disabled || !m.isConnected || L.answered || now - lastTap < 300) return;
      lastTap = now;
      (t.parentElement === line ? m.querySelector('.tiles') : line).append(t);
      t.setAttribute('aria-pressed', String(t.parentElement === line));
      go.disabled = !line.children.length;
    };
  });
  once(go, () => {
    const rep = [...line.children].map((t) => t.textContent).join(' ');
    m.querySelectorAll('.tile').forEach((t) => (t.disabled = true));
    say(q.answer);
    const juste = acceptsAnswer(rep, q.word);
    if (juste) depuis(line, 8, { spread: 90 });
    answer(juste, `${q.answer} = ${q.prompt}`);
  });
}

function pairs(q, m) {
  const left = shuffle(q.items), right = shuffle(q.items);
  m.innerHTML = `<h2>Relie les paires</h2><div class="pairs"><div>${left.map((w) => `<button class="pr" data-k="${w[0]}" data-s="l">${w[0]}</button>`).join('')}</div>
    <div>${right.map((w) => `<button class="pr" data-k="${w[0]}" data-s="r">${w[1]}</button>`).join('')}</div></div>`;
  let sel = null, reste = q.items.length, errors = 0;
  m.querySelectorAll('.pr').forEach((b) => (b.onclick = () => {
    if (b.disabled || !m.isConnected || L.answered || sel === b) return;
    if (b.dataset.s === 'l') say(b.dataset.k);
    if (!sel || sel.dataset.s === b.dataset.s) { sel?.classList.remove('sel'); sel = b; b.classList.add('sel'); return; }
    if (sel.dataset.k === b.dataset.k) {
      [sel, b].forEach((x) => { x.classList.remove('sel'); x.classList.add('ok'); x.disabled = true; });
      bip(true); depuis(b, 3, { spread: 40, rise: 90 });
      if (--reste === 0) answer(true, `Toutes les paires sont trouvées ! ${errors ? errors + (errors === 1 ? ' erreur' : ' erreurs') + '.' : ''}`, true);
    } else {
      errors++; L.fautes++; L.combo = 0;
      [sel, b].forEach((x) => {
        x.disabled = true; x.classList.remove('sel'); x.classList.add('shake');
        setTimeout(() => { x.classList.remove('shake'); x.disabled = false; }, 400);
      });
    }
    sel = null;
  }));
}

function answer(ok, correction, pairsQ = false) {
  if (!L || L.answered || L.finished) return;
  L.answered = true;
  const q = L.qs[L.i];
  bip(ok);
  if (ok) {
    L.combo++; L.comboMax = Math.max(L.comboMax, L.combo);
    const gain = 10 + (L.combo >= 3 ? 5 : 0); L.xp += gain;
  } else if (!pairsQ) {
    L.fautes++; L.combo = 0;
    if (!L.retried.has(q)) { L.retried.add(q); L.qs.push(q); } // on la repose à la fin
  }
  const comboMsg = ok && L.combo > 0 && L.combo % 5 === 0;
  const face = ok ? (comboMsg ? 'fier' : 'bravo') : pick(['bof', 'presque']);
  const msg = ok ? (comboMsg ? pick(MSG.combo) : pick(MSG.bon)) : pick(MSG.faux);
  const f = $('.foot');
  f.className = 'foot fb ' + (ok ? 'good' : 'bad');
  f.innerHTML = `${img(face, 'av pop')}<div class="fbtxt" role="status" aria-live="polite" aria-atomic="true"><b>${pairsQ ? 'Bien joué !' : msg}</b>${ok && !pairsQ ? '' : `<span>${correction}</span>`}</div><button class="go">Continuer</button>`;
  once(f.querySelector('.go'), () => { L.i++; ask(); });
  if (ok) {
    depuis(f.querySelector('.av'), 5, { spread: 50, rise: 120 });
    if (comboMsg) coeurs(innerWidth / 2, innerHeight / 2, 18, { spread: 160, size: 30, rise: 240 });
  }
}

function finish() {
  if (L.finished) return;
  L.finished = true;
  footObserver.disconnect();
  app.style.removeProperty('--foot-height');
  window.scrollTo(0, 0);
  const st = etoiles(L.fautes), prec = Math.round((L.total / (L.total + L.fautes)) * 100);
  S.xp += L.xp + 20; bumpStreak();
  S.jour = { d: day(), xp: (S.jour?.d === day() ? S.jour.xp : 0) + L.xp + 20 };
  if (L.key) S.done[L.key] = Math.max(S.done[L.key] || 0, st);
  save();
  const cp = L.kind === 'cp', final = cp && L.key === 'cp5';
  app.innerHTML = `<main class="result">${img(cp ? 'fier' : 'langue', 'av huge')}
    <h1>${final ? 'Cap sur Penang, Anaïs ! 💖' : cp ? 'Checkpoint validé ! ⚓' : L.kind === 'practice' ? 'Entraînement fini 💪' : 'Leçon terminée ! 🎉'}</h1>
    ${L.key ? `<div class="bigstars">${'★'.repeat(st)}<i>${'★'.repeat(3 - st)}</i></div>` : ''}
    <div class="stats"><div><b>+${L.xp + 20}</b><small>XP</small></div><div><b>${prec}%</b><small>précision</small></div><div><b>🔥${L.comboMax}</b><small>combo max</small></div></div>
    <p class="mot">${final ? 'Mon Anaïs, te voilà prête pour ton départ à Penang et ton stage en mer. Je suis tellement fier de toi. Même à des milliers de kilomètres, je serai là pour tes petites victoires et les jours où je te manquerai. Profite de chaque rencontre, prends soin de toi et reviens avec plein d’histoires à me raconter. Je t’aime. Selamat jalan, sayang. — Maxime ❤️' : cp ? 'Tu m\'impressionnes Anaïs. Terima kasih d\'être aussi forte 💖' : L.kind === 'practice' ? 'Tu progresses à vue d’œil, je suis fier de toi 💖' : pick(['Hebat sayang ! On continue ?', 'Encore une et je te fais un bisou 😘', 'Pandai ! Tu vas tous les impressionner là-bas 🌴'])}</p>
    <button class="go">Continuer</button></main>`;
  pluie(final ? 90 : cp ? 45 : 24);
  once($('.go'), home);
}

function lexique() {
  const us = doneUnits();
  app.innerHTML = `<header class="lesson-top"><button class="x" aria-label="Retour à l’accueil">←</button><b>Mes mots</b><span></span></header>
    <main class="lex">${us.length ? us.map((u) => `<h3>${u.emoji} ${u.titre}</h3>${[...u.words, ...u.phrases].map(([ms, fr]) => `<button class="lw" data-ms="${ms}" aria-label="Écouter : ${ms}"><b>${ms}</b><span>${fr}</span><span aria-hidden="true">🔊</span></button>`).join('')}`).join('')
      : `<div class="vide">${img('presque', 'av big')}<p>Encore rien ici… finis une leçon et tes mots apparaîtront 🐢</p></div>`}</main>`;
  $('.x').onclick = home;
  app.querySelectorAll('.lw').forEach((b) => (b.onclick = () => say(b.dataset.ms)));
}

home();
if ('serviceWorker' in navigator) {
  let controlled = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (controlled) {
      if ($('.q, .card-intro, .result')) updateReady = true;
      else location.reload();
    }
    controlled = true;
  });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {
    toast('Le mode hors ligne sera préparé à la prochaine connexion.');
  });
}
