/**
 * 𝌋 Vixen · THE BIAS GRAIN — second edition of the Bias Draft.
 *
 * The first edition (vixen-bias-draft.mjs) is preserved untouched. In that edition
 * every manuscript-facing quantity was formal: selection indices tilted the grain,
 * an FNV hash of the work_id perturbed the seam, lag advanced a clock. Changing a
 * Work changed the cloth, but the change said nothing about the Work.
 *
 * In this edition the THREADS are the manuscripts' own vocabulary.
 *
 *   carrier      = one of the lead Work's 39 most distinctive terms (tf·idf over the 32 Works)
 *   arrival y    = where in the argument that term lives (median normalized position)
 *   thread weight= its distinctiveness tier
 *   crossing     = the term also lives in the answering Work
 *     JOINED     : it lives at a comparable point in that argument (|Δposition| ≤ τ)
 *     LOOSE      : it lives there, but elsewhere in the argument (Δ > τ) — a loose tail
 *     RAW        : the answering Work never uses it — a frayed edge at the seam
 *
 *   encounter order is consequential: the LEAD Work cuts the grain (supplies the 39
 *   carriers); the ANSWERING Work is searched in full. A ▷ B and B ▷ A are different
 *   cloths, and their difference is the directional reach of one vocabulary into another.
 *
 *   lag τ is positional tolerance: small τ reveals parallel structure (terms that
 *   appear at the same moment of each argument); large τ admits any shared term.
 *
 * Formal (non-manuscript) layer retained and labelled: the φ-quasiperiodic drape that
 * ripples each thread. It carries no textual meaning.
 *
 * Lexical co-occurrence is not influence, citation, authorship or equivalence.
 * empirical_credit: 0 · release_authority: false · human_closure: RESERVED.
 */

export const BIAS_GRAIN_CONTRACT = Object.freeze({
  schema: 'td613.vixen.bias-grain/v1',
  predecessor: 'td613.vixen.bias-draft/v1',
  layer: 'PRESENTATION_ONLY',
  clock_owner: 'NONE_RENDER_ON_CHANGE',
  carriers_per_lead: 39,
  manuscript_dependence: Object.freeze({
    carrier_identity: 'LEAD_WORK_TFIDF_TERMS',
    arrival_position: 'MEDIAN_NORMALIZED_TERM_POSITION',
    crossing_state: 'TERM_PRESENCE_AND_POSITION_IN_ANSWERING_WORK',
    seam_bow: 'DIRECTIONAL_REACH_DIFFERENCE'
  }),
  formal_only: Object.freeze(['PHI_QUASIPERIODIC_DRAPE']),
  epistemic: 'LEXICAL_COOCCURRENCE_NOT_INFLUENCE_OR_EQUIVALENCE',
  mutates_source_corpus: false,
  empirical_credit: 0,
  release_authority: false,
  human_closure: 'RESERVED'
});

const PHI = (1 + Math.sqrt(5)) / 2;
const STOP = new Set(('about above after again against also among another because been before being below between both cannot could does doing down during each either every from further have having here hers herself himself however into itself just like more most much must neither once only other ought ours ourselves over same should since some such than that their theirs them themselves then there these they this those through thus under until upon very what when where whether which while whom whose will with within without would your yours yourself also using used use uses based example examples figure table section page pages chapter thus therefore within may might can one two three first second third new well many way ways make makes made need needs provide provides provided allow allows given include includes including following https http www com org html').split(/\s+/));

function tokenize(text) {
  const clean = String(text || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/[#*_`>\[\]()\\|]/g, ' ')
    .toLowerCase();
  const out = [];
  const re = /[a-z][a-z-]{3,}[a-z]/g;
  let m;
  while ((m = re.exec(clean))) {
    const w = m[0];
    if (!STOP.has(w)) out.push(w);
  }
  return out;
}

/** works: [{ work_id, title, file, text }] → corpus model (pure, deterministic). */
export function buildGrainCorpus(works) {
  const df = new Map();
  const model = new Map();
  for (const w of works) {
    const toks = tokenize(w.text);
    const n = Math.max(1, toks.length);
    const pos = new Map();
    toks.forEach((t, i) => {
      let a = pos.get(t);
      if (!a) pos.set(t, (a = []));
      a.push(i / n);
    });
    for (const t of pos.keys()) df.set(t, (df.get(t) || 0) + 1);
    model.set(w.work_id, { ...w, n, pos });
  }
  const N = works.length;
  for (const m of model.values()) {
    const scored = [];
    for (const [t, arr] of m.pos) {
      if (arr.length < 2) continue;
      const tf = arr.length / m.n;
      const idf = Math.log((N + 1) / ((df.get(t) || 0) + 0.5));
      scored.push({ term: t, w: tf * idf, count: arr.length, at: median(arr) });
    }
    scored.sort((a, b) => b.w - a.w || (a.term < b.term ? -1 : 1));
    m.ranked = scored;
  }
  return { N, df, model };
}

function median(a) {
  const s = [...a].sort((x, y) => x - y);
  const k = s.length >> 1;
  return s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2;
}

function reach(lead, answer, tol, carriers) {
  const threads = lead.ranked.slice(0, carriers).map((c, rank) => {
    const arr = answer.pos.get(c.term);
    if (!arr) return { term: c.term, rank, weight: c.w, posLead: c.at, posAnswer: null, delta: null, state: 'RAW', countLead: c.count, countAnswer: 0 };
    const at = median(arr);
    // nearest occurrence in the answering Work governs alignment
    let near = arr[0];
    for (const p of arr) if (Math.abs(p - c.at) < Math.abs(near - c.at)) near = p;
    const delta = Math.abs(near - c.at);
    return {
      term: c.term, rank, weight: c.w, posLead: c.at, posAnswer: delta <= tol ? near : at, delta,
      state: delta <= tol ? 'JOINED' : 'LOOSE', countLead: c.count, countAnswer: arr.length
    };
  });
  const tally = { JOINED: 0, LOOSE: 0, RAW: 0 };
  for (const t of threads) tally[t.state]++;
  return { threads, tally };
}

/** Compose the content-bearing garment for an ordered encounter. */
export function composeBiasGrain(corpus, { workIdA, workIdB, reversed = false, lag = 36, carriers = 39 } = {}) {
  const A = corpus.model.get(workIdA);
  const B = corpus.model.get(workIdB);
  if (!A || !B) throw new TypeError('BIAS_GRAIN_WORK_NOT_IN_CORPUS');
  if (workIdA === workIdB) throw new TypeError('BIAS_GRAIN_REQUIRES_TWO_DISTINCT_WORKS');
  const [lead, answer] = reversed ? [B, A] : [A, B];
  const tol = Math.max(0.02, Math.min(1, lag / 72));
  const forward = reach(lead, answer, tol, carriers);
  const backward = reach(answer, lead, tol, carriers); // the other cloth, used only for the seam bow
  const reachF = (forward.tally.JOINED + 0.5 * forward.tally.LOOSE) / carriers;
  const reachB = (backward.tally.JOINED + 0.5 * backward.tally.LOOSE) / carriers;
  return {
    contract: BIAS_GRAIN_CONTRACT.schema,
    lead: { work_id: lead.work_id, title: lead.title, file: lead.file, order: reversed ? 'II' : 'I' },
    answer: { work_id: answer.work_id, title: answer.title, file: answer.file, order: reversed ? 'I' : 'II' },
    lag, tolerance: tol, reversed,
    threads: forward.threads,
    tally: forward.tally,
    answerOwn: answer.ranked.slice(0, carriers).map((c) => ({ term: c.term, weight: c.w, pos: c.at, reached: lead.pos.has(c.term) })),
    reach: { forward: reachF, backward: reachB, asymmetry: reachF - reachB },
    epistemic: BIAS_GRAIN_CONTRACT.epistemic
  };
}

/**
 * THRESHOLD edition (the Podium manifestation, re-conceived): one Work is cut against
 * the entire remaining estate. Raw threads are then that Work's singular contribution —
 * vocabulary no other Work in the estate carries. Positions in the estate are the median
 * across the Works that use the term.
 */
export function withEstateAnswer(corpus, leadId) {
  const pos = new Map();
  for (const [id, m] of corpus.model) {
    if (id === leadId) continue;
    for (const [t, arr] of m.pos) {
      let a = pos.get(t);
      if (!a) pos.set(t, (a = []));
      a.push(median(arr));
    }
  }
  const estate = { work_id: '__ESTATE__', title: `the other ${corpus.N - 1} Works`, file: `ESTATE · ${corpus.N - 1} WORKS`, n: 1, pos, ranked: [] };
  const model = new Map(corpus.model);
  model.set('__ESTATE__', estate);
  return { ...corpus, model };
}

const r2 = (v) => Math.round(v * 100) / 100;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** Formal drape only: φ-quasiperiodic ripple; carries no manuscript meaning. */
function drape(x, y, k) {
  return 2.2 * (Math.cos(0.021 * x + 0.013 * y + k) + Math.cos(0.021 * PHI * y - 0.009 * x + k * PHI)) ;
}

export function renderBiasGrainSVG(g, { width = 1200, height = 460 } = {}) {
  const W = width, H = height, top = 34, bot = H - 40, clothH = bot - top;
  const sx = W / 2;
  const bow = Math.max(-1, Math.min(1, g.reach.asymmetry)) * W * 0.06; // seam bows away from the further-reaching cloth
  const seamX = (y) => sx - bow * Math.sin(Math.PI * (y - top) / clothH);
  const maxW = Math.max(...g.threads.map((t) => t.weight), 1e-9);
  const yOf = (p) => top + 6 + p * (clothH - 12);
  const parts = [];

  // seam path
  let seamD = '';
  for (let i = 0; i <= 40; i++) { const y = top + (i / 40) * clothH; seamD += (i ? ' L' : 'M') + r2(seamX(y)) + ' ' + r2(y); }
  const leftPoly = `M14 ${top} ${seamD.replace(/^M/, 'L')} L14 ${bot}Z`;
  const rightPoly = `M${W - 14} ${top} ${seamD.replace(/^M/, 'L')} L${W - 14} ${bot}Z`;

  parts.push(`<defs>
    <linearGradient id="bgV" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f8f5ef"/><stop offset="1" stop-color="#e5dfd4"/></linearGradient>
    <linearGradient id="bgN" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22262c"/><stop offset="1" stop-color="#090a0d"/></linearGradient>
    <clipPath id="bgCL"><path d="${leftPoly}"/></clipPath><clipPath id="bgCR"><path d="${rightPoly}"/></clipPath>
  </defs>`);
  parts.push(`<path d="${leftPoly}" fill="url(#bgV)"/><path d="${rightPoly}" fill="url(#bgN)"/>`);

  // the answering Work's own grain (faint): its distinctive terms the lead never uses stay unreached warp
  const own = [];
  for (const o of g.answerOwn) {
    if (o.reached) continue;
    const y = yOf(o.pos), x0 = seamX(y) + 10;
    own.push(`<path d="M${r2(x0)} ${r2(y)} L${r2(Math.min(W - 18, x0 + 120 + o.weight / maxW * 200))} ${r2(y - 120 - o.weight / maxW * 200)}" stroke="#cfd4da" stroke-opacity=".16" stroke-width=".8"><title>${esc(o.term)} — belongs to ${esc(g.answer.title)} only; never reached by the lead</title></path>`);
  }
  parts.push(`<g clip-path="url(#bgCR)">${own.join('')}</g>`);

  // lead threads, cut at +45° on the vellum, arriving at the seam
  const left = [], right = [], seam = [];
  g.threads.forEach((t, i) => {
    const yL = yOf(t.posLead), xs = seamX(yL);
    const sw = 0.6 + 2.2 * (t.weight / maxW);
    const k = i * 0.37;
    let d = '';
    for (let s = 0; s <= 18; s++) {
      const u = s / 18, x = xs - u * (xs - 14), y = yL + u * (xs - 14);
      d += (s ? ' L' : 'M') + r2(x + drape(x, y, k) * u) + ' ' + r2(y + drape(y, x, k) * u);
    }
    const tip = `${esc(t.term)} — ${Math.round(t.posLead * 100)}% through ${esc(g.lead.title)}` +
      (t.state === 'RAW' ? ' · absent from ' + esc(g.answer.title) : ` · ${Math.round(t.posAnswer * 100)}% through ${esc(g.answer.title)} · ${t.state}`);
    const ink = t.state === 'RAW' ? '#8a8f96' : '#22262c';
    left.push(`<path d="${d}" fill="none" stroke="${ink}" stroke-opacity="${t.state === 'RAW' ? .55 : .9}" stroke-width="${r2(sw)}"><title>${tip}</title></path>`);

    if (t.state === 'RAW') {
      // frayed edge: short fringe at the seam
      for (let f = 0; f < 3; f++) seam.push(`<line x1="${r2(xs)}" y1="${r2(yL)}" x2="${r2(xs + 5 + f * 2)}" y2="${r2(yL - 4 + f * 4)}" stroke="#8a8f96" stroke-width=".7"/>`);
      return;
    }
    const yR = yOf(t.posAnswer), xr = seamX(yR);
    if (t.state === 'JOINED') {
      // the thread passes through the seam and continues on the counter-bias (−45°) in the night cloth
      seam.push(`<path d="M${r2(xs)} ${r2(yL)} L${r2(xr)} ${r2(yR)}" stroke="#e8d7a8" stroke-width="${r2(sw + .4)}"><title>${tip}</title></path>`);
      let dr = '';
      for (let s = 0; s <= 18; s++) {
        const u = s / 18, x = xr + u * (W - 14 - xr), y = yR - u * (W - 14 - xr);
        dr += (s ? ' L' : 'M') + r2(x + drape(x, y, k + 1) * u) + ' ' + r2(y + drape(y, x, k + 1) * u);
      }
      right.push(`<path d="${dr}" fill="none" stroke="#e8d7a8" stroke-opacity=".85" stroke-width="${r2(sw)}"><title>${tip}</title></path>`);
    } else {
      // loose: the thread exists on the other side but at another moment; a dangling tail points to it
      seam.push(`<path d="M${r2(xs)} ${r2(yL)} Q${r2(xs + 26)} ${r2((yL + yR) / 2)} ${r2(xr + 14)} ${r2(yR)}" fill="none" stroke="#e8d7a8" stroke-opacity=".7" stroke-width=".9" stroke-dasharray="2 3"><title>${tip}</title></path>`);
      seam.push(`<circle cx="${r2(xr + 14)}" cy="${r2(yR)}" r="1.8" fill="#e8d7a8" fill-opacity=".8"/>`);
    }
  });
  parts.push(`<g clip-path="url(#bgCL)">${left.join('')}</g><g clip-path="url(#bgCR)">${right.join('')}</g>`);
  parts.push(`<path d="${seamD}" fill="none" stroke="#f1efe9" stroke-opacity=".55" stroke-width="1" stroke-dasharray="6 4"/>`);
  parts.push(`<g>${seam.join('')}</g>`);

  // selvedge provenance (original intent: filenames become the selvedge text)
  parts.push(`<text x="18" y="${top - 12}" font-family="ui-monospace,monospace" font-size="10" fill="#e8d7a8" letter-spacing=".12em">LEAD ${g.lead.order} · CUTS THE GRAIN · ${esc(g.lead.file)}</text>`);
  parts.push(`<text x="${W - 18}" y="${top - 12}" text-anchor="end" font-family="ui-monospace,monospace" font-size="10" fill="#cfd4da" letter-spacing=".12em">ANSWER ${g.answer.order} · SEARCHED IN FULL · ${esc(g.answer.file)}</text>`);
  parts.push(`<text x="18" y="${H - 14}" font-family="ui-monospace,monospace" font-size="10" fill="#9aa0a6" letter-spacing=".08em">${g.tally.JOINED} JOINED · ${g.tally.LOOSE} LOOSE · ${g.tally.RAW} RAW of 39 · τ = ${g.lag} (±${Math.round(g.tolerance * 100)}% of the argument) · lexical co-occurrence, not influence</text>`);
  parts.push(`<text x="${W - 18}" y="${H - 14}" text-anchor="end" font-family="ui-monospace,monospace" font-size="10" fill="#9aa0a6" letter-spacing=".08em">top of cloth = opening of each argument · foot = its close</text>`);

  return `<svg class="bg-grain-svg" viewBox="0 0 ${W} ${H}" width="100%" role="img" xmlns="http://www.w3.org/2000/svg" aria-label="The Bias Grain: ${esc(g.lead.title)} cut against ${esc(g.answer.title)}; ${g.tally.JOINED} shared terms join at comparable moments, ${g.tally.LOOSE} hang loose, ${g.tally.RAW} fray at the seam.">${parts.join('')}</svg>`;
}
