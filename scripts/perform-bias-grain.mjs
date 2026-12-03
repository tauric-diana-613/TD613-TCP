// Headless performance of the Bias Grain over the actual 32-Work corpus.
import fs from 'node:fs';
import { buildGrainCorpus, composeBiasGrain, renderBiasGrainSVG } from '../app/encyclopedia/vixen-estate/vixen-bias-grain.mjs';

const S = [];
for (const f of ['part1', 'part2']) S.push(...Object.values(JSON.parse(fs.readFileSync(`app/encyclopedia/vixen-estate/corpus-experiment-a-${f}.json`, 'utf8')).sources));
const byWork = new Map();
for (const s of S) {
  const cur = byWork.get(s.work_id);
  if (!cur || (cur.format !== 'md' && s.format === 'md')) byWork.set(s.work_id, s);
}
const works = [...byWork.values()].map((s) => ({ work_id: s.work_id, file: s.original_filename, title: s.original_filename.replace(/\.(md|pdf)$/i, ''), text: s.text_body }));
const C = buildGrainCorpus(works);
const T = (id) => works.find((w) => w.work_id === id).title;

// 1. Directional asymmetry census across all ordered pairs at τ=36
const rows = [];
for (const a of works) for (const b of works) {
  if (a.work_id === b.work_id) continue;
  const g = composeBiasGrain(C, { workIdA: a.work_id, workIdB: b.work_id, lag: 36 });
  rows.push({ a: a.title, b: b.title, J: g.tally.JOINED, L: g.tally.LOOSE, R: g.tally.RAW, asym: g.reach.asymmetry });
}
rows.sort((x, y) => (y.J + y.L) - (x.J + x.L));
console.log('MOST-WOVEN ORDERED PAIRS (τ=36)');
rows.slice(0, 6).forEach((r) => console.log(`  ${r.a} ▷ ${r.b}: J${r.J} L${r.L} R${r.R}`));
const asym = [...rows].sort((x, y) => Math.abs(y.asym) - Math.abs(x.asym));
console.log('MOST ASYMMETRIC (lead reaches far, answer barely reaches back)');
asym.slice(0, 6).forEach((r) => console.log(`  ${r.a} ▷ ${r.b}: J${r.J} L${r.L} R${r.R} asym ${r.asym.toFixed(2)}`));
console.log('LEAST-WOVEN');
rows.slice(-4).forEach((r) => console.log(`  ${r.a} ▷ ${r.b}: J${r.J} L${r.L} R${r.R}`));

// 2. Lag sweep on one pair: does parallel structure exist?
const pair = ['emwork_e026dfda7f98393d8c020067', 'emwork_f4cfab9c72c147e15fa5ebe7'];
console.log(`LAG SWEEP ${T(pair[0])} ▷ ${T(pair[1])}`);
for (const lag of [4, 12, 24, 36, 72]) {
  const g = composeBiasGrain(C, { workIdA: pair[0], workIdB: pair[1], lag });
  console.log(`  τ=${lag}: J${g.tally.JOINED} L${g.tally.LOOSE} R${g.tally.RAW}`);
}
const g0 = composeBiasGrain(C, { workIdA: pair[0], workIdB: pair[1], lag: 12 });
console.log('  joined at τ=12:', g0.threads.filter((t) => t.state === 'JOINED').map((t) => t.term).join(', '));
console.log('  raw:', g0.threads.filter((t) => t.state === 'RAW').map((t) => t.term).slice(0, 12).join(', '));

// 3. Default Salon pair, both orders
const d = ['emwork_074ccf9ad783c9c9047d73a8', 'emwork_085223e721130117f5510975'];
for (const rev of [false, true]) {
  const g = composeBiasGrain(C, { workIdA: d[0], workIdB: d[1], lag: 36, reversed: rev });
  console.log(`DEFAULT ${g.lead.title} ▷ ${g.answer.title}: J${g.tally.JOINED} L${g.tally.LOOSE} R${g.tally.RAW}`);
}
fs.writeFileSync('app/encyclopedia/vixen-estate/vixen-bias-grain-sample.svg', renderBiasGrainSVG(composeBiasGrain(C, { workIdA: pair[0], workIdB: pair[1], lag: 24 })));
