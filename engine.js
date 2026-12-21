// Logique pure, testée par test.mjs.
export const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function yesterday(d = new Date()) {
  const prev = new Date(d);
  prev.setDate(prev.getDate() - 1);
  return day(prev);
}

const record = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const bounded = (v, fallback, max = Number.MAX_SAFE_INTEGER) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(0, Math.floor(v))) : fallback;
const validDay = (v, today) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)
  && day(new Date(`${v}T12:00:00`)) === v && v <= today;

export function sanitizeState(value, now = Date.now(), keys = []) {
  const s = record(value) ? value : {}, done = {}, today = day(new Date(now));
  if (record(s.done)) for (const k of keys) {
    const stars = s.done[k];
    if (Number.isInteger(stars) && stars >= 1 && stars <= 3) done[k] = stars;
  }
  const lastDay = validDay(s.lastDay, today) ? s.lastDay : '';
  return {
    done, xp: bounded(s.xp, 0), streak: lastDay ? bounded(s.streak, 0) : 0, lastDay,
    jour: record(s.jour) && validDay(s.jour.d, today)
      ? { d: s.jour.d, xp: bounded(s.jour.xp, 0) } : { d: '', xp: 0 },
  };
}
export function loadState(raw, now = Date.now(), keys = []) {
  let value;
  try { value = JSON.parse(raw); } catch { /* sauvegarde abîmée */ }
  return sanitizeState(value, now, keys);
}

// Transfert entre appareils sans serveur : un code court à copier ou partager.
// shortcut: le code suit l'ordre de PATH (BM1) ; si le parcours change, passer à BM2 et convertir.
const b36 = (n) => Math.max(0, Math.floor(n)).toString(36).toUpperCase();
const cle = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 1296, 7).toString(36).toUpperCase().padStart(2, '0');
export function encodeProgress(s, keys) {
  const corps = ['BM1', keys.map((k) => s.done[k] || 0).join(''), b36(s.xp), b36(s.streak), s.lastDay.replace(/-/g, '') || '0'].join('-');
  return `${corps}-${cle(corps)}`;
}
export function decodeProgress(code, keys, now = Date.now()) {
  const parts = String(code ?? '').toUpperCase().replace(/[^0-9A-Z-]/g, '').split('-');
  if (parts.length !== 6 || parts[0] !== 'BM1' || cle(parts.slice(0, 5).join('-')) !== parts[5]) return null;
  const [, stars, xp, streak, last] = parts;
  if (stars.length !== keys.length || !/^[0-3]+$/.test(stars) || !/^[0-9A-Z]{1,10}$/.test(xp) || !/^[0-9A-Z]{1,6}$/.test(streak)) return null;
  const done = {};
  keys.forEach((k, i) => { if (+stars[i]) done[k] = +stars[i]; });
  const lastDay = /^\d{8}$/.test(last) ? `${last.slice(0, 4)}-${last.slice(4, 6)}-${last.slice(6)}` : '';
  return sanitizeState({ done, xp: parseInt(xp, 36), streak: parseInt(streak, 36), lastDay }, now, keys);
}
// Fusion : on garde le meilleur des deux appareils, rien n'est perdu.
export function mergeProgress(a, b, keys, now = Date.now()) {
  const done = { ...a.done };
  for (const [k, v] of Object.entries(b.done)) done[k] = Math.max(done[k] || 0, v);
  const recent = b.lastDay > a.lastDay ? b : a;
  const streak = a.lastDay === b.lastDay ? Math.max(a.streak, b.streak) : recent.streak;
  return sanitizeState({ ...a, done, xp: Math.max(a.xp, b.xp), streak, lastDay: recent.lastDay }, now, keys);
}

export const normalize = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const contains = (a, b) => (` ${a} `).includes(` ${b} `) || (` ${b} `).includes(` ${a} `);
const glosses = (s) => s.replace(/\([^)]*\)/g, '').split('/')
  .map((part) => normalize(part).replace(/^(avoir|etre) /, '')).filter(Boolean);
export function confusable(a, b) {
  return contains(normalize(a[0]), normalize(b[0]))
    || glosses(a[1]).some((x) => glosses(b[1]).some((y) => contains(x, y)));
}
export const acceptedAnswers = (p) => [p[0], ...(p[2] || [])];
export const acceptsAnswer = (answer, p) => acceptedAnswers(p).some((s) => normalize(s) === normalize(answer));

export const shuffle = (a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const toks = (s) => s.replace(/[?!.,]/g, '').trim().split(/\s+/);

function distinctWords(pool, n, selected = []) {
  const result = [...selected];
  for (const w of shuffle(pool)) {
    if (result.length >= n) break;
    if (!result.some((p) => confusable(w, p))) result.push(w);
  }
  return result;
}

function mcq(w, mode, pool) {
  const toFr = mode !== 'fr2ms';
  const key = toFr ? 1 : 0, ans = w[key];
  const others = distinctWords(pool, 4, [w]).slice(1).map((p) => p[key]);
  return { type: 'mcq', mode, word: w, prompt: toFr ? w[0] : w[1], answer: ans, choices: shuffle([ans, ...others]) };
}

function order(p, allPhrases) {
  const mine = new Set(acceptedAnswers(p).flatMap(toks).map(normalize));
  const extra = shuffle([...new Set(allPhrases.flatMap((q) => toks(q[0])))].filter((t) => !mine.has(normalize(t)))).slice(0, 2);
  return { type: 'order', word: p, prompt: p[1], answer: p[0], tiles: shuffle([...toks(p[0]), ...extra]) };
}

// words/phrases : à travailler ; pool : réservoir de mauvaises réponses.
export function buildQuestions(words, phrases, n, pool = words, allPhrases = phrases) {
  const qs = [];
  if (words.length >= 4) qs.push({ type: 'pairs', items: distinctWords(words, 5) });
  shuffle(phrases).slice(0, Math.min(3, Math.floor(n / 4))).forEach((p) => qs.push(order(p, allPhrases)));
  const modes = ['ms2fr', 'fr2ms', 'listen'];
  let ws = shuffle(words), i = 0;
  while (qs.length < n) {
    if (i && i % ws.length === 0) ws = shuffle(words);
    qs.push(mcq(ws[i % ws.length], modes[i % 3], pool));
    i++;
  }
  return shuffle(qs);
}

export const RANGS = [
  [0, 'Œuf de tortue 🥚'], [100, 'Bébé tortue 🐢'], [300, 'Tortue nageuse 🌊'],
  [700, 'Tortue des récifs 🪸'], [1200, 'Tortue des mers ⛵'], [2000, 'Reine de Malaisie 👑'],
];
export const rang = (xp) => RANGS.filter(([s]) => xp >= s).pop();
export const etoiles = (fautes) => (fautes === 0 ? 3 : fautes <= 2 ? 2 : 1);

// nom du fichier audio d'un texte malais (même règle dans gen_audio.py via node)
export const slug = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
