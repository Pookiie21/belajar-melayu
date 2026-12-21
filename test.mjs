// node test.mjs : vérifie le contenu et le générateur de questions.
import assert from 'node:assert/strict';
import { UNITS, PATH } from './data.js';
import { buildQuestions, rang, etoiles, slug, normalize, confusable, acceptedAnswers, acceptsAnswer,
  loadState, sanitizeState, day, yesterday, encodeProgress, decodeProgress, mergeProgress } from './engine.js';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import vm from 'node:vm';

const all = UNITS.flatMap((u) => u.words);
const phrases = UNITS.flatMap((u) => u.phrases);
const keys = PATH.map((p) => typeof p === 'string' ? p : 'cp' + p.cp);
for (const u of UNITS) {
  assert.ok(u.words.length >= 8, u.id + ' : trop peu de mots');
  assert.ok(u.phrases.length >= 2, u.id + ' : trop peu de phrases');
  assert.ok(PATH.includes(u.id), u.id + ' absent du parcours');
}
for (const k of [0, 1]) {
  const vals = all.map((w) => normalize(w[k]));
  assert.equal(new Set(vals).size, vals.length, 'doublon : ' + vals.filter((v, i) => vals.indexOf(v) !== i));
}
// Vérification globale, y compris les thèmes mélangés des checkpoints.
for (const a of all) for (const b of all) {
  if (a === b) continue;
  const x = ` ${normalize(a[1])} `, y = ` ${normalize(b[1])} `;
  if (x.includes(y) || y.includes(x)) assert.ok(confusable(a, b), `${a} / ${b}`);
}
const word = (ms) => all.find((w) => w[0] === ms);
for (const [a, b] of [['Sakit', 'Sakit kepala'], ['Sakit', 'Sakit perut'], ['Sakit', 'Mabuk laut'], ['Air', 'Air kosong'],
  ['Pasar', 'Pasar malam'], ['Kapal', 'Anak kapal'], ['Mi', 'Laksa'], ['Mahal', 'Murah']]) {
  assert.ok(confusable(word(a), word(b)), `${a} / ${b}`);
  assert.ok(confusable(word(b), word(a)), `${b} / ${a}`);
}
assert.equal(confusable(word('Ya'), word('Saya')), false);
assert.equal(confusable(word('Satu'), word('Sepuluh')), false);
assert.ok(confusable(['A', 'CAFÉ !'], ['B', 'Café']));

const pools = UNITS.map((u) => ({ words: u.words, phrases: u.phrases, n: 12 }));
PATH.forEach((p, i) => {
  if (typeof p === 'string') return;
  const us = PATH.slice(0, i).filter((x) => typeof x === 'string').map((id) => UNITS.find((u) => u.id === id));
  pools.push({ words: us.flatMap((u) => u.words), phrases: us.flatMap((u) => u.phrases), n: 15 });
});
for (let run = 0; run < 40; run++) {
  for (const u of pools) {
    const qs = buildQuestions(u.words, u.phrases, u.n, all, phrases);
    assert.equal(qs.length, u.n);
    for (const q of qs) {
      if (q.type === 'mcq') {
        assert.equal(q.choices.length, 4); assert.ok(q.choices.includes(q.answer));
        assert.equal(new Set(q.choices.map(normalize)).size, 4);
        const k = q.mode === 'fr2ms' ? 0 : 1;
        for (const c of q.choices.filter((c) => c !== q.answer)) {
          assert.equal(confusable(q.word, all.find((w) => w[k] === c)), false, `${q.answer} / ${c}`);
        }
      }
      if (q.type === 'order') {
        const rest = q.tiles.map(normalize);
        for (const token of normalize(q.answer).split(' ')) {
          const i = rest.indexOf(token);
          assert.ok(i >= 0, `tuile absente : ${token}`); rest.splice(i, 1);
        }
        const acceptedTokens = acceptedAnswers(q.word).flatMap((p) => normalize(p).split(' '));
        assert.equal(rest.length, 2);
        assert.ok(rest.every((t) => !acceptedTokens.includes(t)), `distracteur ambigu : ${q.answer}`);
      }
      if (q.type === 'pairs') {
        assert.equal(q.items.length, 5);
        q.items.forEach((a, i) => q.items.slice(i + 1).forEach((b) => assert.equal(confusable(a, b), false)));
      }
    }
  }
}
for (const p of phrases) {
  assert.ok(acceptsAnswer(p[0], p));
  assert.equal(acceptsAnswer('Une mauvaise réponse', p), false);
  for (const alt of p[2] || []) {
    assert.ok(acceptsAnswer(alt, p));
    assert.ok(acceptsAnswer(`  ${alt.toUpperCase()}  `, p));
    assert.deepEqual(normalize(alt).split(' ').sort(), normalize(p[0]).split(' ').sort(), 'variante impossible avec les tuiles');
  }
}
assert.equal(phrases.filter((p) => p[2]).length, 4);
assert.equal(acceptsAnswer('Saya Perancis dari', phrases.find((p) => p[0] === 'Saya dari Perancis')), false);

// Sauvegardes anciennes, abîmées ou modifiées à la main.
const now = new Date('2026-12-21T12:00:00').getTime();
const defaults = sanitizeState(null, now, keys);
for (const raw of [undefined, '{', 'null', '[]', '42', '"texte"', '{"done":null}']) {
  assert.deepEqual(loadState(raw, now, keys), defaults);
}
const saved = { done: { salam: 3, moi: 2, cp1: 1 }, xp: 150,
  streak: 3, lastDay: '2026-12-20', jour: { d: '2026-12-20', xp: 60 } };
assert.deepEqual(loadState(JSON.stringify(saved), now, keys), saved);
const bad = sanitizeState({ done: { salam: 4, moi: 0, cp1: 2.5, unknown: 3 }, xp: -10,
  streak: -1, lastDay: '2026-02-30', jour: { d: 'demain', xp: '60' } }, now, keys);
assert.deepEqual(bad, { ...defaults, xp: 0 });
for (const value of [NaN, Infinity, '3', null, [], {}]) {
  assert.equal(sanitizeState({ xp: value }, now).xp, 0);
}
// une ancienne sauvegarde avec des vies se charge sans elles
assert.equal('hearts' in loadState(JSON.stringify({ ...saved, hearts: 2, heartsAt: now }), now, keys), false);
assert.equal(sanitizeState({ xp: 1e30 }, now).xp, Number.MAX_SAFE_INTEGER);
assert.equal(sanitizeState({ lastDay: '2026-12-22', streak: 3 }, now).streak, 0);
assert.equal(sanitizeState({ jour: { d: '2026-12-21', xp: -20 } }, now).jour.xp, 0);


// Transfert entre appareils
const tel = sanitizeState({ done: { salam: 3, moi: 2, cp1: 1 }, xp: 450, streak: 4, lastDay: '2026-12-20' }, now, keys);
const code = encodeProgress(tel, keys);
assert.match(code, /^BM1-[0-3]+-[0-9A-Z]+-[0-9A-Z]+-\d{8}-[0-9A-Z]{2}$/);
assert.deepEqual(decodeProgress(code, keys, now), { ...tel, jour: { d: '', xp: 0 } });
assert.deepEqual(decodeProgress(`  ${code.toLowerCase()} \n`, keys, now).done, tel.done);
assert.equal(decodeProgress(code.replace('BM1-3', 'BM1-2'), keys, now), null, 'faute de frappe détectée');
for (const bad of ['', 'BM1', 'n importe quoi', code.slice(0, -1), null]) assert.equal(decodeProgress(bad, keys, now), null);
assert.equal(decodeProgress(encodeProgress(sanitizeState({}, now, keys), keys), keys, now).xp, 0);
const tab = sanitizeState({ done: { salam: 1, nombres: 3 }, xp: 300, streak: 9, lastDay: '2026-12-21', jour: { d: '2026-12-21', xp: 40 } }, now, keys);
const fus = mergeProgress(tab, tel, keys, now);
assert.deepEqual(fus.done, { salam: 3, moi: 2, nombres: 3, cp1: 1 });
assert.equal(fus.xp, 450); assert.equal(fus.streak, 9); assert.equal(fus.lastDay, '2026-12-21'); assert.equal(fus.jour.xp, 40);

// Vrais fuseaux : minuit à Penang et deux changements d'heure à Paris.
const originalTZ = process.env.TZ;
try { for (const [tz, cases] of [
  ['Asia/Kuala_Lumpur', [['2026-12-20T16:30:00Z', '2026-12-21', '2026-12-20'], ['2028-03-01T00:10:00+08:00', '2028-03-01', '2028-02-29']]],
  ['Europe/Paris', [['2026-03-30T00:30:00+02:00', '2026-03-30', '2026-03-29'], ['2026-10-25T23:30:00+01:00', '2026-10-25', '2026-10-24']]],
]) {
  process.env.TZ = tz;
  for (const [iso, today, prev] of cases) {
    const d = new Date(iso);
    assert.equal(day(d), today); assert.equal(yesterday(d), prev);
    assert.equal(d.toISOString(), new Date(iso).toISOString());
  }
} } finally {
  if (originalTZ === undefined) delete process.env.TZ;
  else process.env.TZ = originalTZ;
}
assert.equal(rang(0)[1].startsWith('Œuf'), true); assert.equal(rang(5000)[1].startsWith('Reine'), true);
assert.deepEqual([etoiles(0), etoiles(2), etoiles(5)], [3, 2, 1]);
const expectedAudio = [...new Set([...all, ...phrases].map(([ms]) => `audio/${slug(ms)}.mp3`))].sort();
const context = { self: {} }; vm.runInNewContext(readFileSync('audio/liste.js', 'utf8'), context);
assert.deepEqual(Array.from(context.self.AUDIO).sort(), expectedAudio, 'catalogue audio périmé');
assert.deepEqual(readdirSync('audio').filter((p) => p.endsWith('.mp3')).map((p) => `audio/${p}`).sort(), expectedAudio, 'clips orphelins');
for (const p of expectedAudio) assert.ok(statSync(p).size > 0, 'audio vide : ' + p);
console.log('OK —', UNITS.length, 'thèmes,', all.length, 'mots,', expectedAudio.length, 'clips ; dates, sauvegarde, transfert, variantes et checkpoints');
