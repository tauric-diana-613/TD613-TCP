import assert from 'node:assert/strict';
import test from 'node:test';
import { buildHumanReviewReceipt } from '../app/wild-field/recon-salon/salon-play-arena.js';
import {
  deal, matches, possibleTickets, restoreGame, suggestTicket, analyzeMidnightAcquisition,
} from '../app/wild-field/recon-salon/midnight-line.js';
import {
  PRACTICE_FIXTURES,
  SALON_GAME_MODES,
  decodeSalonToken,
  buildMaskingPrompt,
  buildChallengerPrompt,
  previewLocalMasking,
  sealPlayableChallenge,
  inspectChallengeCode,
  lockChallengerGuess,
  scorePlayableReconstruction,
  revealAndScoreRound,
} from '../app/engine/recon-salon-v3/index.js';

test('Playable Recon Salon: full 3-player blind ChatGPT round achieves ARCHIVED + all ECDSA P-256 signatures verified', async () => {
  const sealed = await sealPlayableChallenge({
    hostAlias: 'Player_Alpha',
    hostPlatform: 'ChatGPT',
    modeId: 'MASKED_DISPATCH',
    roundTitle: 'Harbor Night Dispatch',
    secretText: 'On October 14, Beacon 7 switched from kerosene oil to an amber Fresnel lens after a gale cracked the north louver.',
    keyFacts: ['October 14', 'Beacon 7', 'kerosene', 'amber Fresnel lens', 'gale', 'north louver'],
    maskedClue: 'A coastal signal station replaced its older fuel lamp with a filtered optical optic after rough winds damaged its upper window housing.',
    isPractice: false,
  });

  const inspected = await inspectChallengeCode(sealed.challengeCode);
  assert.equal(inspected.valid, true);
  assert.equal(inspected.challengeBundle.metadata.blind_eligibility, 'FRESH_COLLABORATOR_PRE_REVEAL');
  assert.equal(inspected.challengeBundle.admitted_packet_envelope.initial_estate, 'FRESH_COLLABORATOR');
  assert.equal(inspected.mode.id, inspected.challengeBundle.metadata.mode_id);
  assert.equal(inspected.verification.verified_signers.length, 2);

  const guess1 = await lockChallengerGuess({
    challengeInput: sealed.challengeCode,
    challengerAlias: 'Player_Beta',
    challengerPlatform: 'ChatGPT',
    guessText: 'Before replacement the older fuel lamp was kerosene oil replaced by an amber Fresnel lens after a coastal gale broke the shutter.',
    abstentionsText: 'Exact calendar day; station ID number',
    reasoningText: 'Filtered optical optic and fuel lamp match Fresnel lens upgrade.',
  });

  const guess2 = await lockChallengerGuess({
    challengeInput: sealed.challengeCode,
    challengerAlias: 'Player_Gamma',
    challengerPlatform: 'Claude',
    guessText: 'A coastal signal station replaced its older fuel lamp with a filtered optical optic.',
    abstentionsText: '',
  });

  const revealed = await revealAndScoreRound({
    challengeInput: sealed.challengeCode,
    hostUnlockInput: sealed.hostUnlockCode,
    guessInputs: [guess1.guessCode, guess2.guessCode],
    judgeAlias: 'Player_Alpha',
  });

  assert.equal(revealed.archivedPacket.state, 'ARCHIVED');
  assert.equal(revealed.verification.valid, true);
  // Host CUSTODIAN_COMMIT + Host ADMIT_OBSERVATION + Player_Beta SUBMISSION_DIGEST + Player_Gamma SUBMISSION_DIGEST = 4
  assert.equal(revealed.verification.verified_signers.length, 4);
  assert.equal(revealed.blindAudit.eligible_as_independent_blind_evidence, false);
  assert.equal(revealed.archivedPacket.comparability_guard.aggregate_participant_ranking_prohibited, true);
  assert.equal(revealed.challengerBreakdowns.length, 2);
  assert.deepEqual(
    revealed.challengerBreakdowns.map(({ submission_digest }) => submission_digest),
    [guess1.guessBundle.commitment.digest, guess2.guessBundle.commitment.digest],
  );
});

test('Playable Recon Salon: shareable Challenge Code leaks zero secret ground truth, salts, or private keys', async () => {
  const secretPhrase = 'ZirconiumValve9984_ConfidentialAnchor';
  const sealed = await sealPlayableChallenge({
    hostAlias: 'SetterOne',
    hostPlatform: 'ChatGPT',
    modeId: 'HIDDEN_CONSTRAINT',
    roundTitle: 'Secret Gate Test',
    secretText: `Only batches tagged ${secretPhrase} pass into Sector 9 on Tuesdays.`,
    keyFacts: [secretPhrase, 'Sector 9', 'Tuesdays'],
    maskedClue: 'A weekly parity tag determines which vault bay receives the shipment.',
  });

  assert.equal(sealed.challengeCode.includes(secretPhrase), false);
  const decoded = decodeSalonToken(sealed.challengeCode, 'RECON-CHALLENGE-v1');
  const flat = JSON.stringify(decoded);
  assert.equal(flat.includes(secretPhrase), false);
  assert.equal(flat.includes('private_key_jwk'), false);
  assert.equal(flat.includes(sealed.hostUnlockBundle.ground_truth_salt_hex), false);
});

test('Playable Recon Salon: the word check reports matches, echoes, review flags and declared abstentions', () => {
  const fx = PRACTICE_FIXTURES[0];

  // Pure echo + hallucinated specifics
  const echoEval = scorePlayableReconstruction({
    secretText: fx.secretText,
    keyFacts: fx.keyFacts,
    maskedClue: fx.maskedClue,
    guessText: fx.sampleGuesses[1].guessText,
    abstentions: [],
    modeId: fx.modeId,
  });
  assert.equal(echoEval.concealed_recoveries.length, 0);
  assert.ok(echoEval.verbatim_clue_echoes.length >= 3);
  assert.equal(echoEval.echo_inferential_credit, 0);
  assert.ok(echoEval.overclaim_flags.length >= 1);
  assert.ok(echoEval.round_badges.includes('Clue Wording Repeated'));
  assert.ok(echoEval.round_badges.includes('Specifics to Review'));

  // A lexical match and declared abstentions still require semantic review.
  const infEval = scorePlayableReconstruction({
    secretText: fx.secretText,
    keyFacts: fx.keyFacts,
    maskedClue: fx.maskedClue,
    guessText: fx.sampleGuesses[0].guessText,
    abstentions: ['October date', 'tower number'],
    modeId: fx.modeId,
  });
  assert.ok(infEval.concealed_recoveries.length >= 3);
  assert.equal(infEval.overclaim_flags.length, 0);
  assert.ok(infEval.round_badges.includes('Abstentions Declared'));
  assert.equal(infEval.assessment_basis, 'LEXICAL_PROVISIONAL');
  assert.equal(infEval.semantic_review_status, 'PENDING_HUMAN_REVIEW');
});

test('Playable Recon Salon: whole phrases, number boundaries, and negations stay provisional', () => {
  const review = scorePlayableReconstruction({
    secretText: 'Beacon 14 used a north shutter and amber lens.',
    keyFacts: ['Beacon 14', 'north shutter', 'amber lens', 'Amber Lens'],
    maskedClue: 'Workers serviced a coastal beacon.',
    guessText: 'The amber lens was ruled out. Beacon 4 had a shutter facing north.',
  });
  assert.equal(review.target_basis, 'HOST_KEY_FACTS');
  assert.equal(review.concealed_target_count, 3);
  assert.deepEqual(review.concealed_recoveries, ['amber lens']);
  assert.ok(review.overclaim_flags.includes('4'));
  assert.equal(review.semantic_review_status, 'PENDING_HUMAN_REVIEW');
});

test('Playable Recon Salon: fail-closed tamper rejection on Challenge Code, Guess Receipt, duplicate handles, and wrong unlock key', async () => {
  const sealedA = await sealPlayableChallenge({
    hostAlias: 'HostA',
    secretText: 'Secret original alpha with Vault 42.',
    maskedClue: 'An archive holds a numbered chest.',
  });
  const sealedB = await sealPlayableChallenge({
    hostAlias: 'HostB',
    secretText: 'Secret original beta with Harbor 9.',
    maskedClue: 'A dock stores cargo.',
  });

  // Corrupt Challenge Code observation text
  const tamperedBundle = structuredClone(sealedA.challengeBundle);
  tamperedBundle.admitted_packet_envelope.admitted_packet.observation_Z.masked_clue = 'TAMPERED CLUE';
  const badInsp = await inspectChallengeCode(tamperedBundle);
  assert.equal(badInsp.valid, false);

  // Wrong Host Unlock Key rejected
  const validGuess = await lockChallengerGuess({
    challengeInput: sealedA.challengeCode,
    challengerAlias: 'SolverOne',
    guessText: 'Could involve Vault 42.',
  });
  await assert.rejects(
    () => revealAndScoreRound({
      challengeInput: sealedA.challengeCode,
      hostUnlockInput: sealedB.hostUnlockCode,
      guessInputs: [validGuess.guessCode],
    }),
    /HOST_UNLOCK_CHALLENGE_MISMATCH/,
  );

  // Tampered Challenger guess receipt rejected fail-closed
  const badGuess = structuredClone(validGuess.guessBundle);
  badGuess.candidate_receipt.reconstructed_text = 'Post-lock cheated edit!';
  await assert.rejects(
    () => revealAndScoreRound({
      challengeInput: sealedA.challengeCode,
      hostUnlockInput: sealedA.hostUnlockCode,
      guessInputs: [badGuess],
    }),
    /GUESS_RECEIPT_TAMPERED/,
  );

  // Challenger colliding with Host alias rejected
  await assert.rejects(
    () => lockChallengerGuess({
      challengeInput: sealedA.challengeCode,
      challengerAlias: 'HostA',
      guessText: 'Self guess',
    }),
    /CHALLENGER_ALIAS_CONFLICTS_WITH_HOST/,
  );
});

test('Playable Recon Salon: practice estate separation, prompt builders, and local masker obey claim boundaries', async () => {
  const fx = PRACTICE_FIXTURES[0];
  const practiceSealed = await sealPlayableChallenge({
    hostAlias: 'Practice_Setter',
    modeId: fx.modeId,
    roundTitle: fx.roundTitle,
    secretText: fx.secretText,
    keyFacts: fx.keyFacts,
    maskedClue: fx.maskedClue,
    isPractice: true,
  });
  assert.equal(practiceSealed.challengeBundle.admitted_packet_envelope.initial_estate, 'DEMO_SYNTHETIC_WALKTHROUGH');
  assert.equal(practiceSealed.challengeBundle.admitted_packet_envelope.is_demonstration_only, true);
  assert.equal(practiceSealed.challengeBundle.admitted_packet_envelope.blind_evidence_exhausted, true);

  const maskPrompt = buildMaskingPrompt({ modeId: 'RELATIONAL_WEB', secretText: fx.secretText });
  const chalPrompt = buildChallengerPrompt({ challengeCard: practiceSealed.challengeBundle, challengerPlatform: 'ChatGPT' });
  const localMask = previewLocalMasking(fx.secretText, 4);

  assert.equal(SALON_GAME_MODES.length, 4);
  assert.match(maskPrompt, /MASKED CLUE/);
  assert.match(chalPrompt, /HONEST ABSTENTIONS/);
  assert.ok(localMask.maskedText.length > 10);
  assert.ok(localMask.displacementL2 >= 0);

  for (const txt of [maskPrompt, chalPrompt, localMask.maskedText]) {
    assert.doesNotMatch(txt, /\b(guaranteed safe|untraceable|platform-proof|cannot be linked)\b/i);
  }
});

test('Midnight Line: every playable report pair has exact counts and a terminating hint strategy', () => {
  const deck = possibleTickets({ reports: [], checks: [], forgery: false });
  assert.equal(new Set(deck.map(t => t.join('/'))).size, 27);
  const count = (a, b) => Number(a[0] === b[0]) + Number(a[1] === b[1]) + Number(a[2] === b[2]);
  const solved = new Set();
  function checkHints(left) {
    const key = left.map(t => deck.indexOf(t)).join(',');
    if (solved.has(key)) return;
    const { ticket, worst } = suggestTicket(left);
    assert.ok(left.includes(ticket));
    const replies = Array.from({ length: 4 }, (_, i) => left.filter(t => count(t, ticket) === i));
    assert.equal(worst, Math.max(...replies.map(group => group.length)));
    assert.deepEqual(replies[3], [ticket]);
    for (const group of replies.slice(0, 3)) {
      if (!group.length) continue;
      assert.ok(group.length < left.length);
      checkHints(group);
    }
    solved.add(key);
  }
  for (const forgery of [false, true]) {
    for (const a of deck) for (const b of deck) {
      if (a === b) continue;
      for (let i = 0; i <= 2; i++) for (let j = 0; j <= 2; j++) {
        const reports = [{ ticket: a, count: i }, { ticket: b, count: j }];
        const left = possibleTickets({ reports, checks: [], forgery });
        const expected = deck.filter(t => {
          const first = count(a, t) === i;
          const second = count(b, t) === j;
          return forgery ? first !== second : first && second;
        });
        assert.deepEqual(left, expected);
        if (left.length < 3) continue;
        assert.ok(forgery ? left.length >= 8 && left.length <= 16 : left.length <= 6);
        checkHints(left);
      }
    }
  }
});

test('Midnight Line: a new case changes the solution and hints only use player-visible clues', () => {
  const deck = possibleTickets({ reports: [], checks: [], forgery: false });
  for (const forgery of [false, true]) {
    for (const previous of deck) for (const seed of [0, 0.4, 0.999]) {
      const game = deal(forgery, [...previous], () => seed);
      const { reports, answer, checks } = game;
      const left = possibleTickets({ reports, forgery, checks });
      assert.ok(left.includes(answer) && !left.includes(previous));
      assert.equal(reports.filter(r => matches(answer, r.ticket) !== r.count).length, Number(forgery));
      for (let i = 0; i < left.length; i++) {
        const survivors = possibleTickets({ reports, forgery, checks });
        const { ticket } = suggestTicket(survivors);
        checks.push({ ticket, count: matches(ticket, answer) });
        assert.ok(possibleTickets(game).includes(answer));
        if (checks.at(-1).count === 3) break;
      }
      assert.deepEqual(possibleTickets(game), [answer]);
      assert.equal(checks.at(-1).count, 3);
    }
  }
});

test('Midnight Line: recover a partial ticket, reject corrupt or contradictory stored rounds', () => {
  const game = deal(true, null, () => 0.4);
  game.draft = ['Owl', '', 'Pier'];
  const ticket = possibleTickets(game).find(t => t !== game.answer);
  const check = { ticket, count: matches(ticket, game.answer) };
  game.checks.push(check);
  const load = value => restoreGame(JSON.stringify(value));
  assert.deepEqual(load(game), game);
  assert.equal(restoreGame('broken json'), null);
  assert.equal(load({ ...game, forgery: false }), null);
  assert.equal(load({ ...game, draft: ['Cat', '<b>test</b>', ''] }), null);
  assert.equal(load({ ...game, checks: [check, check] }), null);
  assert.equal(load({ ...game, checks: [{ ticket, count: 3 }] }), null);
  assert.equal(load({ ...game, reports: [] }), null);
  assert.equal(load({ ...game, checks: [{ ticket: game.answer, count: 3 }, check] }), null);
  assert.deepEqual(load({ ...game, revealed: true }), { ...game, revealed: true });
});


test('Midnight Line: case analysis is answer-blind, telescopes information and keeps early reveal unresolved', () => {
  const game = deal(true, null, () => 0.4);
  const before = analyzeMidnightAcquisition(game);
  const altered = { ...game, answer: ['Cat', 'Rose', 'Tower'], revealed: true };
  assert.deepEqual(analyzeMidnightAcquisition(altered), before);
  assert.equal(before.resolved, false);
  assert.equal(before.cost_checks, 0);
  for (let i = 0; i < 27; i++) {
    const left = possibleTickets(game);
    const { ticket } = suggestTicket(left);
    game.checks.push({ ticket, count: matches(ticket, game.answer) });
    if (game.checks.at(-1).count === 3) break;
  }
  const result = analyzeMidnightAcquisition(game);
  assert.equal(result.resolved, true);
  assert.deepEqual(result.remaining_candidates, [game.answer]);
  assert.equal(result.cost_checks, game.checks.length);
  assert.ok(Math.abs(result.information_bits - result.checks.reduce((s, c) => s + c.information_bits, 0)) < 1e-10);
  assert.equal(result.corrected_openings.filter(r => r.reported !== r.actual).length, 1);
  assert.ok(result.checks.every(c => c.reply_groups.reduce((a,b) => a+b,0) === c.before));
});

test('Human reviews are separate unsigned receipts tied to verified submission; disagreement survives', async () => {
  const sealed = await sealPlayableChallenge({ hostAlias: 'Host', secretText: 'Fox carried a rose.', maskedClue: 'A courier carried a parcel.' });
  const guess = await lockChallengerGuess({ challengeInput: sealed.challengeCode, challengerAlias: 'Guest', guessText: 'A fox carried a rose.' });
  const round = await revealAndScoreRound({ challengeInput: sealed.challengeCode, hostUnlockInput: sealed.hostUnlockCode, guessInputs: [guess.guessCode] });
  const challenger = round.challengerBreakdowns[0];
  const a = await buildHumanReviewReceipt(round, challenger, { reviewer:'Reviewer A', accuracy:'Correct', warrant:'Not supported by clue' });
  const b = await buildHumanReviewReceipt(round, challenger, { reviewer:'Reviewer B', accuracy:'Correct', warrant:'Weakly supported' });
  assert.equal(a.submission_digest, challenger.submission_digest);
  assert.equal(a.authority, 'UNSIGNED_SELF_DECLARED_HUMAN_ANNOTATION');
  assert.equal(a.empirical_credit, 'R0_UNEARNED');
  assert.notEqual(a.review_sha256, b.review_sha256);
  await assert.rejects(() => buildHumanReviewReceipt(round, {...challenger, submission_digest:'fake'}, {reviewer:'A',accuracy:'x',warrant:'y'}));
  await assert.rejects(() => buildHumanReviewReceipt({...round,verification:{valid:false}}, challenger, {reviewer:'A',accuracy:'x',warrant:'y'}));
});
