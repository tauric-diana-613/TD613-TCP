/**
 * The Midnight Line · a local, fictional finite deduction game.
 * No participant data, signed packets or word scoring enter this puzzle.
 */
import { nightTrain, ticketArt } from './midnight-art.js';

const fields = [
  ['Courier', ['Fox', 'Owl', 'Cat']],
  ['Parcel', ['Key', 'Rose', 'Watch']],
  ['Stop', ['Pier', 'Opera', 'Tower']],
];
const endings = [
  [
    'A door opens in the tide. The passengers step out onto dry sand, a mile beneath the sea.',
    'Behind the royal box, a tiny lock turns. The orchestra remembers the missing bar.',
    'The keeper winds the city back a minute. Every missed train waits at its platform.',
  ],
  [
    'One petal touches the water. A thousand paper boats unfold into invitations.',
    'A rose lands at center stage. From the empty balcony comes a standing ovation.',
    'A thorn catches on the minute hand. All over town, the streetlights bloom.',
  ],
  [
    'At the thirteenth chime, the ferry from yesterday pulls in. Someone left a suitcase for you.',
    'The second hand stops. The soprano holds a single note all the way to dawn.',
    'The little dial and the tower agree at last. A secret platform appears between the tracks.',
  ],
];

const tickets = fields[0][1].flatMap(courier => fields[1][1].flatMap(parcel =>
  fields[2][1].map(stop => [courier, parcel, stop])));
const storageKey = 'td613_midnight_line_v1';
const label = ticket => ticket.join(' · ');
const same = (a, b) => a.every((part, i) => part === b[i]);
export const matches = (a, b) => a.filter((part, i) => part === b[i]).length;

// This projection is deliberately blind to the answer. A forged opening
// changes exactly one *count*. Every check made by the player is truthful.
export function possibleTickets({ reports, checks, forgery }) {
  return tickets.filter(ticket =>
    reports.filter(r => matches(ticket, r.ticket) !== r.count).length === Number(forgery)
    && checks.every(r => matches(ticket, r.ticket) === r.count));
}

function pick(list, random) {
  return list[Math.floor(random() * list.length)];
}

export function deal(forgery = false, previous = null, random = Math.random) {
  const first = pick(tickets, random);
  const second = pick(tickets.filter(ticket => !same(first, ticket)), random);
  // Select the public clues first. No reroll loop, even with a constant RNG.
  const openings = [];
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      const reports = [{ ticket: first, count: a }, { ticket: second, count: b }];
      const left = possibleTickets({ reports, checks: [], forgery });
      // Exclude a replay through visible evidence, so the count stays exact.
      if (left.length >= 3 && (!previous || !left.some(t => same(t, previous)))) openings.push({ reports, left });
    }
  }
  const { reports, left } = pick(openings, random);
  const answer = pick(left, random);
  return { reports, answer, forgery, checks: [], draft: ['', '', ''], revealed: false };
}

// Minimize the largest remaining group over all replies to a possible ticket.
// Testing a survivor always removes at least that ticket or solves the case.
export function suggestTicket(left) {
  let best;
  for (const ticket of left) {
    const groups = [0, 0, 0, 0];
    for (const other of left) groups[matches(ticket, other)]++;
    const worst = Math.max(...groups);
    if (!best || worst < best.worst) best = { ticket, worst };
  }
  return best;
}

// Read only admitted reports and checks, never the hidden answer or reveal flag.
export function analyzeMidnightAcquisition({ reports, checks, forgery }) {
  let left = possibleTickets({ reports, checks: [], forgery });
  const initial = left.length;
  const steps = [];
  for (const [i, check] of checks.entries()) {
    if (!left.length) throw new Error('INCONSISTENT_CASE_HISTORY');
    const groups = [0, 0, 0, 0];
    for (const ticket of left) groups[matches(check.ticket, ticket)]++;
    const next = left.filter(ticket => matches(ticket, check.ticket) === check.count);
    if (!next.length) throw new Error('INCONSISTENT_CASE_HISTORY');
    const expectedBits = groups.reduce((sum, n) => n ? sum - (n / left.length) * Math.log2(n / left.length) : sum, 0);
    steps.push({
      step: i + 1, ticket: [...check.ticket], count: check.count,
      before: left.length, after: next.length, reply_groups: groups,
      information_bits: Math.log2(left.length / next.length),
      expected_bits_uniform: expectedBits,
      worst_case: Math.max(...groups),
      survivor_minimax_worst: suggestTicket(left).worst,
    });
    left = next;
  }
  return {
    schema: 'td613.midnight-line.acquisition/v1', scope: 'FICTIONAL_LOCAL_DEDUCTION',
    empirical_credit: 'R0_UNEARNED', forgery: Boolean(forgery),
    opening_reports: reports.map(r => ({ ticket: [...r.ticket], count: r.count })),
    initial_candidates: initial, remaining_candidates: left.map(t => [...t]),
    checks: steps, cost_checks: steps.length,
    information_bits: initial && left.length ? Math.log2(initial / left.length) : 0,
    resolved: left.length === 1,
    corrected_openings: left.length === 1 ? reports.map(r => ({
      reported: r.count, actual: matches(r.ticket, left[0]),
    })) : null,
  };
}

function isTicket(value, partial = false) {
  return Array.isArray(value) && value.length === fields.length
    && value.every((item, i) => (partial && item === '') || fields[i][1].includes(item));
}

export function restoreGame(raw) {
  try {
    const { answer, reports, checks, forgery, draft, revealed } = JSON.parse(raw);
    if (!isTicket(answer) || !isTicket(draft, true) || typeof forgery !== 'boolean'
      || typeof revealed !== 'boolean' || !Array.isArray(reports) || reports.length !== 2
      || !Array.isArray(checks) || checks.length > tickets.length) return null;
    if (reports.some(r => !isTicket(r.ticket) || ![0, 1, 2].includes(r.count))
      || same(reports[0].ticket, reports[1].ticket)) return null;
    const left = possibleTickets({ reports, forgery, checks: [] });
    if (left.length < 3 || !left.some(t => same(t, answer))) return null;
    const seen = new Set();
    for (const [i, r] of checks.entries()) {
      if (!isTicket(r.ticket) || matches(r.ticket, answer) !== r.count
        || seen.has(label(r.ticket)) || (r.count === 3 && (i < checks.length - 1 || revealed))) return null;
      seen.add(label(r.ticket));
    }
    return { answer, reports, checks, forgery, draft, revealed };
  } catch {
    return null;
  }
}

function finished(game) {
  return game.revealed || game.checks.at(-1)?.count === 3;
}

function entryButtons(game) {
  if (game && !finished(game)) {
    return '<button type="button" class="ml-go" data-board="resume">Resume mystery →</button>';
  }
  return `<button type="button" class="ml-go" data-board="classic">${game ? 'Play again' : 'Play solo'} →</button>
    <button type="button" class="ml-hard" data-board="forgery">One lie <small>Hard</small></button>`;
}

function wire(row, name, answer) {
  const actual = answer && matches(row.ticket, answer);
  const forged = answer && actual !== row.count;
  return `<li class="ml-wire${forged ? ' ml-false' : ''}">
    <span class="ml-id">${name}</span>
    <span>${row.ticket.map((word, i) => answer && word === answer[i]
      ? `<strong>${word} ✓</strong>` : word).join(' · ')}</span>
    <b>${row.count}/3</b>
    ${forged ? `<em>Forged count · actually ${actual}/3</em>` : ''}
  </li>`;
}

function ticketForm(game) {
  return `<form class="ml-ticket" id="ml-ticket">
    <div class="ml-overline">Your ticket <span>Pick one per row</span></div>
    ${fields.map(([title, options], i) => `
      <fieldset>
        <legend>${title}</legend>
        <div class="ml-options">
          ${options.map(option => `<label>
            <input type="radio" name="field-${i}" value="${option}" ${game.draft[i] === option ? 'checked' : ''} required>
            <span>${ticketArt(option)}${option}</span>
          </label>`).join('')}
        </div>
      </fieldset>`).join('')}
    <button class="ml-go" type="submit">Check ticket →</button>
  </form>`;
}

function solution(game) {
  const [who, what, where] = game.answer;
  const story = endings[fields[1][1].indexOf(what)][fields[2][1].indexOf(where)];
  return `<div class="ml-ticket ml-arrival" tabindex="-1">
    <div class="ml-overline">Midnight express <span>Admit one</span></div>
    <div class="ml-stamp">${game.revealed ? 'Revealed' : 'Case solved'}</div>
    <div class="ml-icons">${game.answer.map(ticketArt).join('')}</div>
    <h3>${who} took the ${what} to the ${where}.</h3>
    <p>${story}</p>
    <div class="ml-actions">${entryButtons(game)}
      <button type="button" class="ml-link" id="ml-investigate">Investigate this case in Lab Bench →</button>
    </div>
    <p>${analyzeMidnightAcquisition(game).information_bits.toFixed(2)} bits of candidate-set reduction · ${game.checks.length} checks. Uniform candidate model; opening reports excluded from check cost.</p>
  </div>`;
}

function hint(left) {
  const { ticket, worst } = suggestTicket(left);
  if (left.length === 1) return `Only ${label(ticket)} fits. Check that ticket to finish.`;
  const fixed = fields.findIndex((_, i) => left.every(t => t[i] === ticket[i]));
  const lead = fixed < 0 ? '' : `Every remaining ticket includes ${ticket[fixed]}. `;
  return `${lead}Try ${label(ticket)}. Any reply leaves at most ${worst === 1 ? 'one possibility' : worst + ' possibilities'}.`;
}

function board(game, showHint) {
  const done = finished(game);
  const left = possibleTickets(game);
  const last = game.checks.at(-1);
  const answer = done ? game.answer : null;
  const status = done ? (game.revealed ? 'Ticket revealed' : '3/3 · Case solved!')
    : left.length === 1 ? 'Only one ticket fits!' : `${left.length} possible tickets`;
  return `<section class="ml" aria-labelledby="ml-title">
    <div class="ml-top">
      <button type="button" class="ml-link" id="ml-exit">← Play Salon</button>
      <span>Fictional · Solo · ${game.forgery ? 'One lie' : 'Classic'}</span>
    </div>
    <div class="ml-banner">
      ${nightTrain()}
      <h2 id="ml-title" tabindex="-1">The Midnight Line</h2>
    </div>
    <div class="ml-layout${done ? ' ml-done' : ''}">
      <div class="ml-desk">
        ${done ? '' : `<p class="ml-rule">Find the missing ticket. Each count tells you <b>how many</b> details match. Which ones?</p>
        ${game.forgery ? '<p class="ml-warning">One opening count is a lie. Your checks always tell the truth.</p>' : ''}`}
        <div class="ml-overline">Opening reports <span>Matches</span></div>
        <ol class="ml-log">${game.reports.map((r, i) => wire(r, i ? 'B' : 'A', answer)).join('')}</ol>
        <div class="ml-feedback" tabindex="-1" id="ml-result">
          ${last && !done ? `<div>Last check · ${label(last.ticket)} <b>${last.count}/3</b></div>` : ''}
          <strong>${status}</strong>
          ${done ? `<p>${label(answer)} · ${game.checks.length} ${game.checks.length === 1 ? 'check' : 'checks'}</p>` : ''}
          ${!done && last?.count === 0 ? '<p>Cross off all three details from that check.</p>' : ''}
        </div>
        ${done ? '' : `<div class="ml-help">
          <button type="button" class="ml-link" id="ml-hint" aria-expanded="${showHint}" aria-controls="ml-tip">${showHint ? 'Hide hint' : 'Get a hint'}</button>
          <details><summary>Reveal ticket</summary><button class="ml-link" type="button" id="ml-reveal">End case &amp; reveal</button></details>
        </div>
        <p id="ml-tip" role="status" ${showHint ? '' : 'hidden'}>${showHint ? hint(left) : ''}</p>`}
      </div>
      ${done ? solution(game) : ticketForm(game)}
      ${game.checks.length ? `<div class="ml-history">
        <div class="ml-overline">Your checks <span>Newest first</span></div>
        <ol class="ml-log">${game.checks.slice().reverse().map((r, i) => wire(r, '#' + (game.checks.length - i), answer)).join('')}</ol>
      </div>` : ''}
    </div>
  </section>`;
}

export function createMidnightLine({ onInvestigate } = {}) {
  let game = null;
  let showHint = false;
  try {
    game = restoreGame(sessionStorage.getItem(storageKey));
  } catch { /* Storage can be disabled. Keep the game in memory. */ }

  function save() {
    try { sessionStorage.setItem(storageKey, JSON.stringify(game)); } catch { /* Memory only. */ }
  }

  function start(mode) {
    if (mode === 'resume' && game && !finished(game)) return;
    game = deal(mode === 'forgery', game?.answer);
    showHint = false;
    save();
  }

  function render(root, exit, focusId) {
    root.innerHTML = board(game, showHint);
    const find = id => root.querySelector('#' + id);
    find('ml-exit').onclick = exit;
    if (focusId) {
      const target = finished(game) ? root.querySelector('.ml-arrival') : find(focusId);
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'nearest' });
    }
    root.querySelectorAll('[data-board]').forEach(btn => {
      btn.onclick = () => {
        start(btn.dataset.board);
        render(root, exit, 'ml-title');
      };
    });
    if (finished(game)) {
      find('ml-investigate').onclick = () => onInvestigate?.(analyzeMidnightAcquisition(game));
      return;
    }
    const form = find('ml-ticket');
    const submit = form.querySelector('button');
    function update() {
      const complete = game.draft.every(Boolean);
      const repeat = game.checks.some(r => same(r.ticket, game.draft));
      submit.disabled = !complete || repeat;
      submit.textContent = repeat ? 'Already checked · change a detail' : 'Check ticket →';
    }
    update();
    form.onchange = () => {
      game.draft = fields.map((_, i) => form.elements.namedItem('field-' + i).value);
      save();
      update();
    };
    form.onsubmit = event => {
      event.preventDefault();
      if (submit.disabled) return;
      game.checks.push({ ticket: game.draft, count: matches(game.answer, game.draft) });
      showHint = false;
      save();
      render(root, exit, 'ml-result');
    };
    find('ml-hint').onclick = event => {
      showHint = !showHint;
      event.currentTarget.setAttribute('aria-expanded', String(showHint));
      event.currentTarget.textContent = showHint ? 'Hide hint' : 'Get a hint';
      const tip = find('ml-tip');
      tip.hidden = !showHint;
      tip.textContent = showHint ? hint(possibleTickets(game)) : '';
    };
    find('ml-reveal').onclick = () => {
      game.revealed = true;
      save();
      render(root, exit, 'ml-result');
    };
  }

  return {
    start, render,
    teaser(compact) {
      if (compact) return '<button type="button" data-board="resume" class="arena-btn">Midnight Line</button>';
      return `<section class="ml ml-cover" aria-label="Solo mystery">
        ${nightTrain()}
        <div class="ml-cover-copy">
          <div class="ml-eyebrow">Solo mystery &nbsp; / &nbsp; Fictional</div>
          <h2>The Midnight Line</h2>
          <p>One ticket vanished. Two reports survived. Find the courier, the parcel and the final stop.</p>
          <div class="ml-actions">${entryButtons(game)}</div>
        </div>
      </section>`;
    },
  };
}
