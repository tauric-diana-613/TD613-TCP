import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { JSDOM } from 'jsdom';

import {
  BIAS_GRAIN_CONTRACT,
  buildGrainCorpus,
  composeBiasGrain,
  withEstateAnswer
} from '../app/encyclopedia/vixen-estate/vixen-bias-grain.mjs';
import {
  BIAS_GRAIN_LOOM_CONTRACT,
  indexRetainedTokenSpans,
  resolveValidatedManifestation,
  buildCorpusReferenceDescriptor,
  buildThreadPassageway,
  renderOperableBiasGrainSVG,
  mountBiasGrainSeam
} from '../app/encyclopedia/vixen-estate/vixen-bias-grain-loom.mjs';
import { mountVixenSynthesisSalon } from '../app/encyclopedia/vixen-estate/synthesis-salon.mjs';
import { inspectTitleConventionFlags } from '../app/encyclopedia/reference/vixen-podium.mjs';

function sha256File(relPath) {
  return crypto.createHash('sha256').update(fs.readFileSync(relPath)).digest('hex');
}

function loadExperimentASources(parts = ['part1', 'part2']) {
  const bySourceId = new Map();
  const primaryByWorkId = new Map();
  for (const part of parts) {
    const j = JSON.parse(fs.readFileSync(`app/encyclopedia/vixen-estate/corpus-experiment-a-${part}.json`, 'utf8'));
    for (const rec of Object.values(j.sources)) {
      bySourceId.set(rec.source_file_id, rec);
      const cur = primaryByWorkId.get(rec.work_id);
      if (!cur || (cur.format !== 'md' && rec.format === 'md')) primaryByWorkId.set(rec.work_id, rec);
    }
  }
  const works = [...primaryByWorkId.values()].map((s) => ({
    work_id: s.work_id,
    source_file_id: s.source_file_id,
    file: s.original_filename,
    title: s.original_filename.replace(/\.(md|pdf)$/i, ''),
    text: s.text_body
  }));
  return { bySourceId, primaryByWorkId, works, spanIndexCache: new Map() };
}

test('Preservation receipts: all 11 Opus earned Bias Draft & Bias Grain artifacts remain byte-for-byte untouched', () => {
  const pinned = {
    'app/encyclopedia/vixen-estate/vixen-bias-draft.mjs': '6eabd5fbb99d598a92337037b177198c5b087bc932bf29b73e96502e56d01426',
    'app/encyclopedia/vixen-estate/vixen-bias-draft-standalone.svg': '90e5169f2e279a436ff3ea5bb3cbb318094926949624bd8fdc5d509f5ba17812',
    'app/encyclopedia/vixen-estate/vixen-bias-draft-standalone.html': '95378fe6d736dcba97fbe25df070a7123acde90876fbdce7cd4c374ff74861fe',
    'app/encyclopedia/vixen-estate/vixen-bias-grain.mjs': '68a91af04101cb55bf81bc4b46db0479d609fe20c31fdaa8f00660b1ab566693',
    'app/encyclopedia/vixen-estate/vixen-bias-grain-edition.html': '40caff23ccfb201f13714b74c2d1a9c747219bc9f5d1b7b0c95d89138958a8be',
    'app/encyclopedia/vixen-estate/vixen-bias-grain-sample.svg': 'b798ac74cf4e9263f813fc211fea832c5c8850d2da32050905d90ed432b60e9e',
    'app/encyclopedia/vixen-estate/vixen-bias-grain-threshold-sample.svg': 'f7ae24103a63758914c0f06d31071a056696c216d2128581bde0a883677edf1e',
    'app/encyclopedia/vixen-estate/vixen-phasonic-stave-standalone.svg': 'e7d48df1032cf4981823092a16af157828d07f349fdd26d7530022c5d33f369f',
    'scripts/perform-bias-grain.mjs': '4a3a2d899c4c3d6544496f39f9fbd3685841cc84d44ac1e28cd73dd31ac3c6ba',
    'docs/OPUS_BIAS_GRAIN_NOTEBOOK.md': 'b98e4a798bfc1bdfa268c603d6d929a7a85f05fb82517318187259d83d59f91c',
    'docs/HANDOFF_BIAS_GRAIN_ENGINEERING.md': 'd4d21706821cfade70000dc7ac0d8a3a718e8aab27717ed10c8bbca1832c9fdc'
  };
  assert.equal(Object.keys(pinned).length, 11);
  for (const [rel, expected] of Object.entries(pinned)) {
    assert.equal(sha256File(rel), expected, `Earned file drifted: ${rel}`);
  }
  assert.equal(BIAS_GRAIN_CONTRACT.schema, 'td613.vixen.bias-grain/v1');
  assert.equal(BIAS_GRAIN_LOOM_CONTRACT.predecessor_engine, BIAS_GRAIN_CONTRACT.schema);
});

test('Amari Counterexample 1 (regression witness): affirmative vs "not"-negated manuscripts produce identical v1 measurements', () => {
  const filler = 'system structure latency stability theorem proof measurement model '.repeat(12);
  const affirmative = `${filler} algedonic preemption preserves homeostasis. ${filler} algedonic preemption enforces viability. ${filler}`;
  const contradictory = `${filler} algedonic preemption does not preserve homeostasis. ${filler} algedonic preemption does not enforce viability. ${filler}`;
  const other = `unaffiliated geology basalt strata erosion sediment tectonics `.repeat(10);

  const corpusPos = buildGrainCorpus([
    { work_id: 'A', title: 'Affirmative', file: 'a.md', text: affirmative },
    { work_id: 'B', title: 'Reference', file: 'b.md', text: affirmative },
    { work_id: 'C', title: 'Other', file: 'c.md', text: other }
  ]);
  const corpusNeg = buildGrainCorpus([
    { work_id: 'A', title: 'Contradictory', file: 'a.md', text: contradictory },
    { work_id: 'B', title: 'Reference', file: 'b.md', text: affirmative },
    { work_id: 'C', title: 'Other', file: 'c.md', text: other }
  ]);

  const gPos = composeBiasGrain(corpusPos, { workIdA: 'A', workIdB: 'B', lag: 24 });
  const gNeg = composeBiasGrain(corpusNeg, { workIdA: 'A', workIdB: 'B', lag: 24 });

  assert.deepEqual(gNeg.tally, gPos.tally);
  assert.deepEqual(gNeg.reach, gPos.reach);
  assert.deepEqual(
    gNeg.threads.map((t) => [t.term, t.state, t.posLead, t.posAnswer, t.delta]),
    gPos.threads.map((t) => [t.term, t.state, t.posLead, t.posAnswer, t.delta])
  );
});

test('Amari Counterexample 2 (regression witness): exact duplicate manuscript produces LOOSE threads at narrow tau', () => {
  // Bimodal term "chrysalis" occurs only near the start and near the end.
  // Median lies at ~0.50, far from both actual occurrences (~0.02 and ~0.98).
  const middle = 'baseline ordinary prose discourse framing analysis '.repeat(35);
  const bimodal = `chrysalis opening prologue ${middle} chrysalis closing epilogue`;
  const other = 'separate botanical taxonomy foliage photosynthesis '.repeat(20);

  const corpus = buildGrainCorpus([
    { work_id: 'D1', title: 'Copy 1', file: 'd1.md', text: bimodal },
    { work_id: 'D2', title: 'Copy 2', file: 'd2.md', text: bimodal },
    { work_id: 'O', title: 'Other', file: 'o.md', text: other }
  ]);
  const g = composeBiasGrain(corpus, { workIdA: 'D1', workIdB: 'D2', lag: 4 });
  const th = g.threads.find((t) => t.term === 'chrysalis');
  assert.ok(th, 'bimodal term must be present');
  assert.equal(th.state, 'LOOSE', 'exact duplicate must produce LOOSE on bimodal term at lag=4 in v1');
  assert.ok(th.delta > g.tolerance);
  assert.ok(g.tally.LOOSE >= 1);
});

test('Reproduce Opus 32-Work findings & qualify Threshold empty reverse ranking', () => {
  const { works } = loadExperimentASources();
  assert.equal(works.length, 32);
  const corpus = buildGrainCorpus(works);

  const dspFwd = composeBiasGrain(corpus, {
    workIdA: 'emwork_67768e8d5148dd461eb34cac',
    workIdB: 'emwork_c14c3c415b4c0614335a7f45',
    lag: 36
  });
  const dspRev = composeBiasGrain(corpus, {
    workIdA: 'emwork_67768e8d5148dd461eb34cac',
    workIdB: 'emwork_c14c3c415b4c0614335a7f45',
    lag: 36,
    reversed: true
  });
  assert.deepEqual(dspFwd.tally, { JOINED: 29, LOOSE: 2, RAW: 8 });
  assert.deepEqual(dspRev.tally, { JOINED: 14, LOOSE: 0, RAW: 25 });

  const mixxx12 = composeBiasGrain(corpus, {
    workIdA: 'emwork_e026dfda7f98393d8c020067',
    workIdB: 'emwork_f4cfab9c72c147e15fa5ebe7',
    lag: 12
  });
  assert.deepEqual(mixxx12.tally, { JOINED: 11, LOOSE: 4, RAW: 24 });

  const onePlusOneThresh = composeBiasGrain(withEstateAnswer(corpus, 'emwork_3c6593d85fd5b744f24c7a9f'), {
    workIdA: 'emwork_3c6593d85fd5b744f24c7a9f',
    workIdB: '__ESTATE__',
    lag: 36
  });
  assert.equal(onePlusOneThresh.tally.RAW, 24);
  // Threshold qualification: empty __ESTATE__.ranked makes backward reach identically 0.
  assert.equal(onePlusOneThresh.reach.backward, 0);
  assert.equal(onePlusOneThresh.reach.asymmetry, onePlusOneThresh.reach.forward);
  assert.ok(onePlusOneThresh.reach.asymmetry > 0);
});

test('Loom span indexer matches v1 tokenizer 1:1 across all 53 Experiment-A manifestations & builds verbatim passageways', () => {
  const { bySourceId, primaryByWorkId, works } = loadExperimentASources();
  assert.equal(bySourceId.size, 53);

  for (const rec of bySourceId.values()) {
    const single = buildGrainCorpus([{ work_id: 'x', title: 'x', file: 'x', text: rec.text_body }]);
    const idx = indexRetainedTokenSpans(rec.text_body);
    assert.equal(idx.totalTokens, single.model.get('x').n, `Token parity mismatch on ${rec.original_filename}`);
  }

  // Test JOINED, LOOSE, and RAW passageways on Mixxx Tracker ▷ Mixxx Engine at tau=12 (11 J / 4 L / 24 R)
  const corpus = buildGrainCorpus(works);
  const grain = composeBiasGrain(corpus, {
    workIdA: 'emwork_e026dfda7f98393d8c020067',
    workIdB: 'emwork_f4cfab9c72c147e15fa5ebe7',
    lag: 12
  });
  const leadRec = primaryByWorkId.get('emwork_e026dfda7f98393d8c020067');
  const ansRec = primaryByWorkId.get('emwork_f4cfab9c72c147e15fa5ebe7');

  const joinedThread = grain.threads.find((t) => t.state === 'JOINED');
  const looseThread = grain.threads.find((t) => t.state === 'LOOSE');
  const rawThread = grain.threads.find((t) => t.state === 'RAW');
  assert.ok(joinedThread && looseThread && rawThread);

  const pwJoin = buildThreadPassageway({ grain, term: joinedThread.term, leadRecord: leadRec, answerRecord: ansRec });
  assert.equal(pwJoin.state, 'JOINED');
  assert.equal(pwJoin.lead.excerpt.hit.toLowerCase(), joinedThread.term);
  assert.equal(pwJoin.answer.excerpt.hit.toLowerCase(), joinedThread.term);
  assert.equal(leadRec.text_body.slice(pwJoin.lead.excerpt.startChar, pwJoin.lead.excerpt.endChar), pwJoin.lead.excerpt.hit);
  assert.equal(ansRec.text_body.slice(pwJoin.answer.excerpt.startChar, pwJoin.answer.excerpt.endChar), pwJoin.answer.excerpt.hit);

  const pwLoose = buildThreadPassageway({ grain, term: looseThread.term, leadRecord: leadRec, answerRecord: ansRec });
  assert.equal(pwLoose.state, 'LOOSE');
  assert.ok(pwLoose.delta > pwLoose.tolerance);
  assert.equal(leadRec.text_body.slice(pwLoose.lead.excerpt.startChar, pwLoose.lead.excerpt.endChar), pwLoose.lead.excerpt.hit);
  assert.equal(ansRec.text_body.slice(pwLoose.answer.excerpt.startChar, pwLoose.answer.excerpt.endChar), pwLoose.answer.excerpt.hit);

  const pwRaw = buildThreadPassageway({ grain, term: rawThread.term, leadRecord: leadRec, answerRecord: ansRec });
  assert.equal(pwRaw.state, 'RAW');
  assert.equal(pwRaw.answer.excerpt, null);
  assert.match(pwRaw.answer.absenceScope, /0 exact occurrences/);
  assert.match(pwRaw.answer.absenceScope, new RegExp(ansRec.source_file_id));

  const svg = renderOperableBiasGrainSVG(grain, { selectedTerm: joinedThread.term });
  assert.match(svg, /bg-thread-group is-selected/);
  assert.match(svg, /role="button"/);
});

test('Hydrated 39-Work / 60-manifestation corpus integrates Batch-B into Bias Grain & preserves verbatim attribution and Podium naming advisories', () => {
  const { bySourceId, primaryByWorkId, works } = loadExperimentASources(['part1', 'part2', 'part3']);
  assert.equal(works.length, 39);
  assert.equal(bySourceId.size, 60);

  for (const rec of bySourceId.values()) {
    const single = buildGrainCorpus([{ work_id: 'x', title: 'x', file: 'x', text: rec.text_body }]);
    const idx = indexRetainedTokenSpans(rec.text_body);
    assert.equal(idx.totalTokens, single.model.get('x').n, `Token parity mismatch on ${rec.original_filename}`);
  }

  const corpus39 = buildGrainCorpus(works);
  const synchId = 'vixwork_c90233bf09f6';
  const onePlusOneId = 'emwork_3c6593d85fd5b744f24c7a9f';
  const grain = composeBiasGrain(corpus39, { workIdA: synchId, workIdB: onePlusOneId, lag: 36 });
  assert.equal(grain.threads.length, 39);
  const firstThread = grain.threads[0];
  const pw = buildThreadPassageway({
    grain,
    term: firstThread.term,
    leadRecord: primaryByWorkId.get(synchId),
    answerRecord: primaryByWorkId.get(onePlusOneId)
  });
  assert.equal(pw.lead.work_id, synchId);
  assert.equal(pw.lead.excerpt.hit.toLowerCase(), firstThread.term);

  // Verify bundle carries all 39 canonical works with verbatim zT󰵘 attribution & Podium advisory preserves originals
  const page = fs.readFileSync('app/encyclopedia/vix-cyb.html', 'utf8');
  const bundle = JSON.parse(page.match(/<script id="vixen-corpus-bundle" type="application\/json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(bundle.works.length, 39);
  const synchWork = bundle.works.find((w) => w.work_id === synchId);
  assert.equal(synchWork.authorship, 'M1💞, mK🧚, zT󰵘, @€3, ∆1M, f0f, and The Janitor');

  const advisory = inspectTitleConventionFlags(bundle.works);
  assert.equal(advisory.mutates_source_corpus, false);
  assert.equal(advisory.preserves_original_title, true);
  assert.ok(advisory.flagged_count >= 3, 'Should flag underscore, (1) suffix, Mac OS casing, and symbolic title');
  assert.ok(advisory.flags.some((f) => f.original_title.includes('Open Seed License_')));
});

test('Operative Bias Grain mounts reversibly at the Salon seam, binds authoritative Works/route, and keeps tau_lex separate from Five Clocks', async () => {
  const srcState = loadExperimentASources(['part1', 'part2', 'part3']);
  const page = fs.readFileSync('app/encyclopedia/vix-cyb.html', 'utf8');
  const corpusBundle = JSON.parse(page.match(/<script id="vixen-corpus-bundle" type="application\/json">([\s\S]*?)<\/script>/)[1]);

  const dom = new JSDOM('<!doctype html><html><body><div id="vixenSynthesisSalon"></div></body></html>', { url: 'http://127.0.0.1:6140/encyclopedia/vix-cyb.html' });
  const prev = { document: globalThis.document, window: globalThis.window };
  try {
    globalThis.document = dom.window.document;
    globalThis.window = dom.window;

    const mounted = mountVixenSynthesisSalon({
      corpus: corpusBundle,
      enableBiasGrain: true,
      biasGrainOptions: { sourcesPromise: Promise.resolve(srcState) }
    });
    assert.equal(mounted.mounted, true);
    await new Promise((r) => setTimeout(r, 10));

    const seamEl = dom.window.document.querySelector('.vs-seam-wrap #vixenBiasGrainSeam');
    assert.ok(seamEl, 'Bias Grain must mount inside the relational seam (.vs-seam-wrap)');
    assert.equal(seamEl.querySelectorAll('.bg-thread-group').length, 39);

    // Adjusting tau_lex must NOT alter the Salon Five-Clock slider (.vs-slider)
    const clockSlider = dom.window.document.querySelector('#vixenSynthesisSalon input.vs-slider');
    const initialClockLag = clockSlider.value;
    const tauInput = seamEl.querySelector('#bglTauLexInput');
    tauInput.value = '12';
    tauInput.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    assert.equal(clockSlider.value, initialClockLag, 'Five-Clock lag must stay independent of tau_lex');
    assert.equal(mounted.grainSeam().getState().tauLex, 12);

    // Flipping Salon encounter order reverses the garment
    const beforeLead = seamEl.querySelector('.bg-grain-svg').getAttribute('aria-label');
    dom.window.document.querySelector('#vixenSynthesisSalon button.vs-seam').click();
    const afterLead = seamEl.querySelector('.bg-grain-svg').getAttribute('aria-label');
    assert.notEqual(beforeLead, afterLead);
    assert.equal(mounted.grainSeam().getState().route, 'B_A');

    // Activating a thread opens the verbatim passageway; Escape closes it
    const firstThread = seamEl.querySelector('.bg-thread-group');
    firstThread.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
    const pw = seamEl.querySelector('#bglPassageway');
    assert.equal(pw.hidden, false);
    assert.ok(pw.querySelector('.bgl-pw-quote mark'));
    seamEl.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    assert.equal(pw.hidden, true);

    // Reversible unmount leaves Salon intact
    mounted.dispose();
    const withoutGrain = mountVixenSynthesisSalon({ corpus: corpusBundle, enableBiasGrain: false });
    assert.equal(withoutGrain.mounted, true);
    assert.equal(dom.window.document.getElementById('vixenBiasGrainSeam'), null);
    withoutGrain.dispose();
  } finally {
    globalThis.document = prev.document;
    globalThis.window = prev.window;
  }
});

test('BG-02, BG-03, BG-04, BG-05: fail-closed manifestation validation, separated binary/derivative digests, measured-text binding, and 32 vs 39 corpus ablation', async () => {
  const src32 = loadExperimentASources(['part1', 'part2']);
  const src39 = loadExperimentASources(['part1', 'part2', 'part3']);

  // BG-05: explicit corpus-reference identity distinguishes 32-Work baseline vs 39-Work hydrated cohort
  const ref32 = buildCorpusReferenceDescriptor(src32);
  const ref39 = buildCorpusReferenceDescriptor(src39);
  assert.equal(ref32.corpus_id, 'td613.vixen.experiment-a.32works-53manifestations/v1');
  assert.equal(ref32.work_count, 32);
  assert.equal(ref39.corpus_id, 'td613.vixen.experiment-a.39works-60manifestations/v1');
  assert.equal(ref39.work_count, 39);

  // BG-03: missing or wrong-Work manifestation fails closed without silently substituting primary edition
  const wA = 'emwork_e026dfda7f98393d8c020067';
  const wB = 'emwork_f4cfab9c72c147e15fa5ebe7';
  const recA = src39.primaryByWorkId.get(wA);
  const recB = src39.primaryByWorkId.get(wB);

  const missingCheck = resolveValidatedManifestation(src39, wA, 'emsrc_000000000000000000000000');
  assert.equal(missingCheck.ok, false);
  assert.equal(missingCheck.status, 'HELD_MISSING_MANIFESTATION');

  const wrongWorkCheck = resolveValidatedManifestation(src39, wA, recB.source_file_id);
  assert.equal(wrongWorkCheck.ok, false);
  assert.equal(wrongWorkCheck.status, 'HELD_MANIFESTATION_WORK_MISMATCH');
  assert.equal(wrongWorkCheck.actualWorkId, wB);

  const validCheck = resolveValidatedManifestation(src39, wA, recA.source_file_id);
  assert.equal(validCheck.ok, true);
  assert.equal(validCheck.status, 'EXPLICIT_MANIFESTATION_VERIFIED');

  // BG-04: original binary SHA-256 vs extracted derivative SHA-256 + measured-text mismatch fail-closed
  const c39 = buildGrainCorpus(src39.works);
  const g39 = composeBiasGrain(c39, { workIdA: wA, workIdB: wB, lag: 24 });
  const term = g39.threads[0].term;
  const pdfRec = [...src39.bySourceId.values()].find((r) => r.work_id === wA && r.format === 'pdf') || recA;
  const pwOk = buildThreadPassageway({
    grain: g39,
    term,
    leadRecord: recA,
    answerRecord: recB,
    corpusReference: ref39
  });
  assert.equal(pwOk.held, false);
  assert.equal(pwOk.lead.measured_text_bound, true);
  assert.ok(Array.isArray(pwOk.lead.charSpan) && pwOk.lead.charSpan.length === 2);
  assert.ok(Array.isArray(pwOk.lead.windowSpan) && pwOk.lead.windowSpan.length === 2);
  assert.equal(pwOk.lead.original_binary_sha256, recA.declared_source_sha256 || recA.source_sha256 || null);
  assert.equal(pwOk.lead.extracted_derivative_sha256, recA.derivative_sha256 || recA.body_sha256 || null);
  if (pdfRec.format === 'pdf') {
    assert.notEqual(pdfRec.declared_source_sha256, pdfRec.derivative_sha256, 'PDF original binary SHA-256 and extracted text SHA-256 must be distinct');
  }

  const pwMismatch = buildThreadPassageway({
    grain: g39,
    term,
    leadRecord: recA,
    answerRecord: recB,
    measuredLead: { source_file_id: recA.source_file_id, text_fingerprint: '0:0000000000000000' }
  });
  assert.equal(pwMismatch.held, true);
  assert.equal(pwMismatch.status, 'HELD_PASSAGEWAY_TEXT_MISMATCH');

  // BG-02 & BG-03 mounted in DOM: invalid sourceId enters explicit HELD state on seam
  const dom = new JSDOM('<!doctype html><html><body><div id="seam"></div></body></html>');
  const prev = { document: globalThis.document, window: globalThis.window };
  try {
    globalThis.document = dom.window.document;
    globalThis.window = dom.window;
    const host = dom.window.document.getElementById('seam');
    const loom = mountBiasGrainSeam(host, { sourcesPromise: Promise.resolve(src39) });
    await new Promise((r) => setTimeout(r, 10));
    loom.sync({ workIdA: wA, workIdB: wB, sourceIdA: recB.source_file_id, sourceIdB: recB.source_file_id, route: 'A_B' });
    assert.equal(host.dataset.biasGrainSeam, 'held');
    assert.equal(loom.getState().heldStatus?.status, 'HELD_MANIFESTATION_WORK_MISMATCH');
    loom.destroy();
  } finally {
    globalThis.document = prev.document;
    globalThis.window = prev.window;
  }

  // Section III counterexample witness: minimum occurrence-set distance classifies widely separated
  // distributions as JOINED because of one coincident outlier occurrence.
  const leadOccs = [0.05, 0.07, 0.09, 0.11, 0.90]; // 4/5 clustered near start, 1 outlier at 0.90
  const ansOccs = [0.88, 0.90, 0.92, 0.94, 0.96];  // 5/5 clustered near end
  let minPairDist = Infinity;
  for (const a of leadOccs) for (const b of ansOccs) minPairDist = Math.min(minPairDist, Math.abs(a - b));
  const leadMean = leadOccs.reduce((s, x) => s + x, 0) / leadOccs.length;
  const ansMean = ansOccs.reduce((s, x) => s + x, 0) / ansOccs.length;
  assert.equal(minPairDist, 0, 'Minimum occurrence-set distance collapses to 0 on one coincident outlier');
  assert.ok(Math.abs(ansMean - leadMean) > 0.65, 'Distributional centers remain widely separated (> 0.65)');
});
