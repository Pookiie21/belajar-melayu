// Logique pure (testée par test.mjs) : génération des questions et rangs.
export const shuffle = (a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const toks = (s) => s.split(' ');

function mcq(w, mode, pool) {
  const toFr = mode !== 'fr2ms';
  const key = toFr ? 1 : 0, ans = w[key];
  const others = [...new Set(shuffle(pool).map((p) => p[key]).filter((x) => x !== ans))].slice(0, 3);
  return { type: 'mcq', mode, word: w, prompt: toFr ? w[0] : w[1], answer: ans, choices: shuffle([ans, ...others]) };
}

function order(p, allPhrases) {
  const mine = new Set(toks(p[0]));
  const extra = shuffle([...new Set(allPhrases.flatMap((q) => toks(q[0])))].filter((t) => !mine.has(t))).slice(0, 2);
  return { type: 'order', word: p, prompt: p[1], answer: p[0], tiles: shuffle([...toks(p[0]), ...extra]) };
}

// words/phrases : à travailler ; pool : réservoir de mauvaises réponses.
export function buildQuestions(words, phrases, n, pool = words, allPhrases = phrases) {
  const qs = [];
  if (words.length >= 4) qs.push({ type: 'pairs', items: shuffle(words).slice(0, 5) });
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
