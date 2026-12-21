// node test.mjs : vérifie le contenu et le générateur de questions.
import assert from 'node:assert/strict';
import { UNITS, PATH } from './data.js';
import { buildQuestions, rang, etoiles, slug } from './engine.js';
import { existsSync } from 'node:fs';

const all = UNITS.flatMap((u) => u.words);
for (const u of UNITS) {
  assert.ok(u.words.length >= 8, u.id + ' : trop peu de mots');
  assert.ok(u.phrases.length >= 2, u.id + ' : trop peu de phrases');
  assert.ok(PATH.includes(u.id), u.id + ' absent du parcours');
}
for (const k of [0, 1]) {
  const vals = all.map((w) => w[k]);
  assert.equal(new Set(vals).size, vals.length, 'doublon : ' + vals.filter((v, i) => vals.indexOf(v) !== i));
}
for (let run = 0; run < 200; run++) {
  for (const u of UNITS) {
    const qs = buildQuestions(u.words, u.phrases, 12, all, UNITS.flatMap((x) => x.phrases));
    assert.equal(qs.length, 12);
    for (const q of qs) {
      if (q.type === 'mcq') { assert.equal(q.choices.length, 4); assert.ok(q.choices.includes(q.answer)); assert.equal(new Set(q.choices).size, 4); }
      if (q.type === 'order') assert.deepEqual([...q.tiles].sort().filter((t) => q.answer.split(' ').includes(t)).length >= q.answer.split(' ').length, true);
      if (q.type === 'pairs') assert.equal(q.items.length, 5);
    }
  }
}
assert.equal(rang(0)[1].startsWith('Œuf'), true); assert.equal(rang(5000)[1].startsWith('Reine'), true);
assert.deepEqual([etoiles(0), etoiles(2), etoiles(5)], [3, 2, 1]);
for (const u of UNITS) for (const [ms] of [...u.words, ...u.phrases]) assert.ok(existsSync(`audio/${slug(ms)}.mp3`), 'audio manquant : ' + ms);
console.log('OK —', UNITS.length, 'thèmes,', all.length, 'mots');
