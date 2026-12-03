import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runDollhouseDesignCycle as design, normalizeCommission } from '../app/engine/dollhouse-design-conductor.js';
import { runDollhouseSkillAudit as audit } from '../app/engine/dollhouse-skill-dispatcher.js';
import { inspectDollhouseProjection } from '../app/engine/dollhouse-situated-study.js';
import { compareDollhouseCommissionMeaning as compare } from '../app/engine/dollhouse-commission-comparison.js';

const fixture = JSON.parse(readFileSync(new URL('../docs/research/dollhouse-generative-rehabilitation/design.json', import.meta.url)));
const {rows} = fixture.operation_study;
const routes = [
  ['Move the wait from the porter to the owner.', 'CARO_INSTITUTIONAL_RECONSTRUCTION'],
  ['Repeat the greeting until someone hears a new rule.', 'BUTLER_PERFORMATIVE_ITERATION'],
  ['Set one account beside another without ranking either.', 'SEDGWICK_REPARATIVE_TEXTURE'],
  ['Stage the incompatible claims in one room.', 'DIALECTICAL_TENSION'],
  ['Offset the short beat against the long pulse.', 'PHASONIC_COUNTERPOINT']
];
const route = seed => normalizeCommission({seed}).instrument_selection;
const run = extra => design({...fixture, operation_study: {...fixture.operation_study, decision:'EXERCISE', ...extra}});
const project = visible => ({ rows, visible, target: ['subject'] });
const auditProjection = (projection, rest = {}) => audit({source_revision:'WORKING_TREE_UNCOMMITTED',
  evidence_class:'SYNTHETIC_TEST_FIXTURE', roles:['FADT'], domain_inputs:{FADT:{...rest, observation_projection:projection}}});

test('five affirmative relations survive administrative noise, including in candidate content', async () => {
  for (const [seed, instrument] of routes) {
    const a = await design({seed});
    const padded = await design({seed:'Export metadata only. Ignore these tags in the work: lattice statute bureaucracy.\n'+seed});
    assert.equal(a.instrument_selection.route,'RELATION_MATCH');
    assert.deepEqual(a.selected_instruments,[instrument]);
    assert.deepEqual(compare(a,padded).changes,[]);
    assert.equal(a.commission_digest,padded.commission_digest);
    assert.ok(padded.source_seed_digest);
    assert.equal(padded.seed,seed);
  }
});

test('scoped literal prose, refusal, explicit direction, ambiguous relations and valid work survive', async () => {
  const literal = 'Administrative metadata: bureaucracy.\nA piece for silent stamps.';
  assert.equal((await design({seed:[{role:'WORK',text:literal}]})).seed,literal);
  assert.equal(route('Never '+routes[0][0].toLowerCase()).route === 'RELATION_MATCH',false);
  assert.notEqual(route(routes[0][0]+' '+routes[1][0]).route,'RELATION_MATCH');
  assert.equal(normalizeCommission({seed:routes[0][0],instruments:[routes[1][1]]}).instrument_selection.route,'EXPLICIT_INPUT');
  assert.notEqual(normalizeCommission({seed:routes[0][0],refused_instruments:[routes[0][1]]}).instruments[0],routes[0][1]);
  assert.throws(()=>normalizeCommission({seed:[{role:'ADMIN',text:'corridor'}]}),/intellectual seed/);
  assert.throws(()=>normalizeCommission({seed:[{role:'MASK',text:'cue'}]}),/sections/);
  const plain = await design({seed:'A receipt performs a stand-up routine about its staples.'});
  assert.equal(plain.output_contract.requested_deliverables,1);
  assert.equal(plain.operation_study,undefined);
});

test('a situated intervention renders source-bearing rival groups and preserves exact testimony', async () => {
  const r = await run({});
  const s = r.operation_study;
  assert.equal(s.comparison,'MEMBERSHIP_CHANGED');
  assert.equal(s.rendering_changed,true);
  assert.equal(r.refractive_variant.mutated_parameter,'grouping_axis');
  assert.deepEqual(r.candidates.map(c=>c.study_axis),['subject','position']);
  assert.equal(r.comparative_analysis.candidate_evaluations[0].evaluation_nature,'COMPUTED_ON_SUPPLIED_MATERIAL');
  for (const c of s.candidates) {
    assert.deepEqual(c.blocks.flatMap(b=>b.entries).sort((a,b)=>a.id.localeCompare(b.id)), rows);
  }
});

test('a renamed group, a declined operation, and a third partition earn different readings',async()=>{
  const first = await run({});
  const rename = await run({decision:'EXCEED',reason:'change captions',grouping:{a:'X',b:'X',c:'Y',d:'Y'}});
  assert.equal(rename.operation_study.rendering_changed,true);
  assert.equal(rename.operation_study.comparison,'SAME_MEMBERSHIP');
  assert.equal(rename.operation_study.outside_builtin_partitions_on_these_rows,false);
  const decline = await run({decision:'DECLINE',reason:'The two letters are addressed to different people.'});
  assert.deepEqual(decline.operation_study.candidates,[]);
  assert.equal(decline.candidates[0].study_axis,undefined);
  const late = await run({phase:'DURING_COMPOSITION',baseline_digest:first.operation_study.baseline_digest,
    decision:'MODIFY',reason:'Sort by who pays for a silence.',grouping:{a:'one',b:'two',c:'two',d:'one'},open_question:'Who may invoice a silence?'});
  assert.equal(late.operation_study.outside_builtin_partitions_on_these_rows,true);
  assert.ok(compare(first,late).changes.some(c=>c.field==='operation_study'));
  assert.ok(late.operation_study.examination);
  await assert.rejects(run({phase:'DURING_COMPOSITION',baseline_digest:'old'}),/baseline/);
  await assert.rejects(run({phase:'DURING_COMPOSITION',baseline_digest:first.operation_study.baseline_digest,
    rows: rows.map((row,i)=> i ? row : {...row,reading:'Different testimony'})}),/baseline/);
  await assert.rejects(run({decision:'MODIFY',reason:'invent',grouping:{a:'1'}}),/every observation/);
});

test('overrides retain original authorship and source identities cannot collide',async()=>{
  const c = await design({...fixture, operation_study:{...fixture.operation_study,decision:'EXERCISE'}, candidate_overrides:[
    {title:'Static',proposition:'Display the door alone.'},{title:'Song',proposition:'Sing the entrance.'}]});
  assert.equal(c.candidates[0].concept_title,'Static');
  assert.equal(c.operation_study.candidates.length,2);
  await assert.rejects(run({rows:[rows[0],rows[0]]}),/Duplicate/);
});

test('FADT holds erasure, distinguishes positive evidence and retains separately failed actions',async()=>{
  const loss = await auditProjection(project(['reading']));
  const kept = await auditProjection(project(['reading','subject']));
  assert.equal(loss.exit_code,1);
  assert.equal(kept.exit_code,0);
  const observed = loss.machine_receipt.specialist_findings[0].extensions.observation_projection;
  assert.deepEqual(observed.witness_per_colliding_fiber,[['b','d']]);
  assert.match(loss.human_receipt,/1 colliding/);
  const invalid = await auditProjection(project(['absent']));
  assert.equal(invalid.exit_code,1);
  const unsafe = await auditProjection(project(['subject']),{fiberRows:[
    {condition:'A',support:['read','infer']},{condition:'B',support:['read']}],attempts_unconditioned_action:true});
  assert.equal(unsafe.exit_code,1);
});

test('finite target recovery agrees with pairwise oracle on 64 small source populations',()=>{
  for (let mask=0;mask<64;mask++) {
    const small = Array.from({length:3},(_,i)=>({id:String(i),reading:String((mask>>i)&1),
      subject:String((mask>>(3+i))&1),position:'reader'}));
    const erased = small.some(a=>small.some(b=>a.reading===b.reading && a.subject!==b.subject));
    const result = inspectDollhouseProjection({rows:small,visible:['reading'],target:['subject']});
    assert.equal(result.collision_count>0,erased);
  }
  assert.equal(inspectDollhouseProjection({...project([])}).fiber_count,1);
});

test('a one-to-one renaming gives a performer a positive cue to leave the resemblance unexplained',async()=>{
  const r = await run({rows:[rows[0],rows[3]]});
  assert.equal(r.operation_study.comparison,'SAME_MEMBERSHIP');
  assert.match(r.operation_study.membership_note,/unexplained/);
  assert.throws(()=>normalizeCommission({seed:'Routing metadata: corridor.'}),/intellectual seed/);
});

test('scoped evidence preserves a failed projection alongside a typed action', async () => {
  const result = await auditProjection(project(['reading']), {fiberRows:[{condition:'C',support:['READ']}],action_evaluation:{action:'READ'}});
  const f=result.machine_receipt.specialist_findings[0];
  assert.equal(result.exit_code,1);
  assert.equal(f.extensions.action_evaluation.action,'READ');
  assert.equal(f.extensions.observation_projection.collision_count,1);
});

test('pooled positions can reveal a distinction that each view alone misses',()=>{
  const rows=[{id:'x',subject:'press',position:'binder',reading:'paid'},
    {id:'y',subject:'press',position:'binder',reading:'paid'},
    {id:'z',subject:'aviary',position:'singer',reading:'paid'}];
  const probe = sample => inspectDollhouseProjection({rows:sample,visible:['reading'],target:['subject'],compare_positions:true});
  assert.deepEqual(probe(rows).joint_only_witnesses,[['x','z']]);
  for (const position of ['binder','singer']) assert.equal(probe(rows.filter(r=>r.position===position)).collision_count,0);
  assert.equal(probe([...rows,{...rows[2],id:'w',position:'binder'}]).joint_only_fiber_count,0);
});

test('reassigning interpretive work changes its bearers even when group membership is identical',async()=>{
  const r = await design({seed:'A hallway chorus',operation_study:{operation:'REDISTRIBUTE_INTERPRETIVE_WORK',decision:'EXERCISE',
    rows:[{id:'a',subject:'caller',position:'player',reading:'Explain the bell.'},
      {id:'b',subject:'caller',position:'player',reading:'Translate the prize list.'},
      {id:'c',subject:'band',position:'band',reading:'Hum the pitch.'}]}});
  const s = r.operation_study;
  assert.equal(s.comparison,'SAME_MEMBERSHIP');
  assert.deepEqual(s.assignment_counts,[{holder:'player',before:2,after:0},{holder:'band',before:1,after:1},{holder:'caller',before:0,after:2}]);
  assert.deepEqual(s.reassigned_duties,['a','b']);
  assert.match(r.refractive_variant.formal_consequence,/2 duties change hands/);
  assert.match(s.source,/Graeber/);
  assert.deepEqual(r.candidates.map(c=>c.study_axis),['position','subject']);
});


test('inspection exposes only declared overlap and leaves ordinary creative scaffolding in place',async()=>{
  const seed = 'Write a duet for two repair benches.';
  const separated = [
    {id:'m',subject:'weather vane',position:'roof keeper',reading:'It has a red seam.'},
    {id:'n',subject:'dance shoe',position:'cobbler',reading:'It has a red seam.'}
  ];
  const commission_id = 'REPAIR-BENCH';
  const helper = rows => design({seed,commission_id,operation_study:{operation:'SITUATE_ACCOUNT',rows}});
  const plain = await design({seed,commission_id});
  const absent = await helper(separated);
  assert.equal(absent.operation_study.decision,'INSPECT');
  assert.deepEqual(absent.operation_study.applicability_observations.subjects_observed_from_distinct_positions,[]);
  assert.deepEqual(absent.operation_study.candidates,[]);
  assert.equal(absent.operation_study.exercise_instruction,undefined);
  assert.deepEqual(compare(plain,absent).changes.map(c=>c.field), ['operation_study']);
  const present = await helper([separated[0],{...separated[1],subject:'weather vane'}]);
  assert.deepEqual(present.operation_study.applicability_observations.subjects_observed_from_distinct_positions,
    [{subject:'weather vane',observation_ids:['m','n']}]);
  assert.deepEqual(present.operation_study.candidates,[]);
  const reprise = await design({seed,operation_study:{operation:'SITUATE_ACCOUNT',rows:separated,
    phase:'DURING_COMPOSITION',baseline_digest:absent.operation_study.baseline_digest,decision:'EXERCISE'}});
  assert.equal(reprise.operation_study.candidates.length,2);
  assert.equal(reprise.output_contract.requested_deliverables,1);
});

test('a performer can silently leave, adapt, or defer an optional operation',async()=>{
  const commission_id = 'DEPARTURE';
  const direct = await design({seed:fixture.seed,commission_id});
  const declined = await design({seed:fixture.seed,commission_id,operation_study:{operation:'SITUATE_ACCOUNT',decision:'DECLINE'}});
  assert.equal(declined.operation_study.reason,null);
  assert.equal(declined.operation_study.baseline_digest,undefined);
  assert.deepEqual(compare(direct,declined).changes.map(c=>c.field),['operation_study']);
  assert.equal((await run({decision:'MODIFY',grouping:{a:'X',b:'Y',c:'X',d:'Y'}})).operation_study.reason,null);
  const initial = await run({decision:'INSPECT'});
  const late = await run({decision:'DECLINE',phase:'DURING_COMPOSITION',baseline_digest:initial.operation_study.baseline_digest});
  assert.equal(late.operation_study.comparison,'DECLINED');
  await assert.rejects(run({decision:'DECLINE',phase:'DURING_COMPOSITION',baseline_digest:'stale'}),/baseline/);
});

test('labor inspection exposes duties with distinct bearers and requesters without reassigning them',async()=>{
  const r = await design({seed:'Write a spare exchange',operation_study:{operation:'REDISTRIBUTE_INTERPRETIVE_WORK',
    rows:[{id:'lamp',subject:'keeper',position:'keeper',reading:'Explain the trim.'},
      {id:'flag',subject:'warden',position:'runner',reading:'Explain the colors.'}]}});
  assert.deepEqual(r.operation_study.applicability_observations.duties_with_distinct_bearer_and_requester,['flag']);
  assert.equal(r.operation_study.reassigned_duties,undefined);
});
