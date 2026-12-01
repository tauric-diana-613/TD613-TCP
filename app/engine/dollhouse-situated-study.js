// Finite studies over attributed material. Source and observer claims come from the performer.
import { createHash } from 'node:crypto';

const coordinates = ['subject', 'position', 'reading'];
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');

function requiredText(value, field) {
  if (typeof value !== 'string' || !value.trim()) throw new TypeError('Expected text for ' + field);
  return value;
}

function observations(raw) {
  if (!Array.isArray(raw) || !raw.length) throw new TypeError('Supply at least one observation');
  const ids = new Set();
  return raw.map(row => {
    const fields = ['id', ...coordinates];
    const normalized = Object.fromEntries(fields.map(k => [k, requiredText(row?.[k], k)]));
    if (ids.has(normalized.id)) throw new TypeError('Duplicate observation id');
    ids.add(normalized.id);
    return normalized;
  });
}

function groupBy(rows, key) {
  const groups = new Map();
  for (const row of rows) {
    const label = key(row);
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push(row);
  }
  return groups;
}

function fieldList(list, allowEmpty) {
  if (!Array.isArray(list) || (!allowEmpty && !list.length) ||
      list.some(k => !coordinates.includes(k)) || new Set(list).size !== list.length) {
    throw new TypeError('Use unique study coordinates: subject, position, reading');
  }
  return list;
}

// A target descends through a projection iff it is constant on each observed fiber.
export function inspectDollhouseProjection(spec) {
  const rows = observations(spec?.rows);
  const visible = fieldList(spec.visible, true);
  const target = fieldList(spec.target, false);
  const tuple = (row, fields) => JSON.stringify(fields.map(k => row[k]));
  const fibers = groupBy(rows, row => tuple(row, visible));
  if (spec.compare_positions !== undefined && typeof spec.compare_positions !== 'boolean') {
    throw new TypeError('compare_positions requires a boolean');
  }
  const collisions = [];
  const jointOnly = [];
  for (const fiber of fibers.values()) {
    const first = fiber[0];
    const rival = fiber.find(row => tuple(row, target) !== tuple(first, target));
    if (!rival) continue;
    collisions.push([first.id, rival.id]);
    if (spec.compare_positions) {
      const positions = groupBy(fiber, row => row.position);
      const locallyConstant = [...positions.values()].every(group =>
        group.every(row => tuple(row, target) === tuple(group[0], target)));
      if (locallyConstant) jointOnly.push([first.id, rival.id]);
    }
  }
  return { visible: [...visible], target: [...target], observation_digest: digest(rows),
    row_count: rows.length, fiber_count: fibers.size, collision_count: collisions.length,
    witness_per_colliding_fiber: collisions,
    ...(spec.compare_positions ? { joint_only_fiber_count: jointOnly.length,
      joint_only_witnesses: jointOnly } : {}),
    status: collisions.length ? 'UNIDENTIFIABLE_ON_SUPPLIED_ROWS' : 'PRESERVED_ON_SUPPLIED_ROWS' };
}

function render(groups) {
  return Array.from(groups, ([heading, entries]) => ({
    heading, entries: entries.map(row => ({ ...row }))
  }));
}

// Canonical partition signatures ignore titles, group order and order within a group.
function partition(fragments) {
  return fragments.map(block => JSON.stringify(block.entries.map(row => row.id).sort())).sort();
}

export function runDollhouseSituatedStudy(spec) {
  const operations = {
    SITUATE_ACCOUNT: { first: 'subject', second: 'position',
      source: 'TD613 interpretive adaptation of Patricia Hill Collins, Learning from the Outsider Within (1986), doi:10.2307/800672' },
    REDISTRIBUTE_INTERPRETIVE_WORK: { first: 'position', second: 'subject',
      source: 'TD613 interpretive adaptation of David Graeber, Dead Zones of the Imagination (2012), doi:10.14318/hau2.2.007' }
  };
  if (!Object.hasOwn(operations, spec?.operation)) throw new TypeError('Unknown operation study');
  const operation = operations[spec.operation];
  const mode = spec.decision ?? 'INSPECT';
  if (!['INSPECT', 'EXERCISE', 'DECLINE', 'MODIFY', 'EXCEED'].includes(mode)) throw new TypeError('Unknown study decision');
  const reason = spec.reason === undefined ? null : requiredText(spec.reason, 'reason');
  const phase = spec.phase ?? 'INITIAL';
  if (!['INITIAL', 'DURING_COMPOSITION'].includes(phase)) throw new TypeError('Unknown study phase');
  if (phase === 'INITIAL' && spec.baseline_digest !== undefined) throw new TypeError('A predecessor requires a resumed study');
  const custom = mode === 'MODIFY' || mode === 'EXCEED';
  if (!custom && spec.grouping !== undefined) throw new TypeError('Custom grouping requires MODIFY or EXCEED');
  const question = spec.open_question === undefined ? null : requiredText(spec.open_question, 'open_question');
  const common = { operation: spec.operation, version: 2, decision: mode, phase, reason,
    open_question: question, examination: question ? 'OPEN_TO_INDEPENDENT_EXAMINATION' : null,
    source: operation.source };

  if (mode === 'DECLINE' && phase === 'INITIAL' && spec.rows === undefined) {
    return { ...common, comparison: 'DECLINED', candidates: [] };
  }
  const rows = observations(spec.rows);
  const baseline = render(groupBy(rows, row => row[operation.first]));
  const observationDigest = digest(rows);
  // Keep the baseline identity usable with earlier task-local predecessors.
  const anchor = digest([spec.operation + '/v1', observationDigest, baseline]);
  if (phase === 'DURING_COMPOSITION' && spec.baseline_digest !== anchor) throw new TypeError('Changed or missing study baseline');
  const scored = { ...common, baseline_digest: anchor, observation_digest: observationDigest };
  if (mode === 'DECLINE') return { ...scored, comparison: 'DECLINED', candidates: [] };

  const isLaborStudy = spec.operation === 'REDISTRIBUTE_INTERPRETIVE_WORK';
  if (mode === 'INSPECT') {
    const coordinatesObserved = isLaborStudy
      ? { duties_with_distinct_bearer_and_requester: rows.filter(row => row.position !== row.subject).map(row => row.id) }
      : { subjects_observed_from_distinct_positions: [...groupBy(rows, row => row.subject).values()]
        .filter(group => new Set(group.map(row => row.position)).size > 1)
        .map(group => ({ subject: group[0].subject, observation_ids: group.map(row => row.id) })) };
    return { ...scored, comparison: 'INSPECTED_COORDINATES', evidence_class: 'COMPUTED_ON_SUPPLIED_MATERIAL',
      applicability_observations: coordinatesObserved, candidates: [] };
  }
  let getHeading = row => row[operation.second];
  if (custom) {
    const mapping = spec.grouping;
    if (!mapping || typeof mapping !== 'object' || Array.isArray(mapping) ||
        Object.keys(mapping).length !== rows.length || rows.some(r => !Object.hasOwn(mapping, r.id))) {
      throw new TypeError('Custom grouping must assign every observation exactly once');
    }
    getHeading = row => requiredText(mapping[row.id], 'group label');
  }
  const counter = render(groupBy(rows, getHeading));
  const signature = blocks => JSON.stringify(partition(blocks));
  const proposed = signature(counter);
  const changed = signature(baseline) !== proposed;
  const outside = custom && changed && signature(render(groupBy(rows, row => row[operation.second]))) !== proposed;
  let labor;
  if (isLaborStudy) {
    const counts = blocks => new Map(blocks.map(b => [b.heading, b.entries.length]));
    const before = counts(baseline);
    const after = counts(counter);
    const holders = [...new Set([...before.keys(), ...after.keys()])];
    const reassignments = rows.filter(row => row.position !== getHeading(row));
    labor = {
      reassigned_duties: reassignments.map(row => row.id),
      outside_builtin_assignments_on_these_rows: custom && reassignments.length > 0 &&
        rows.some(row => getHeading(row) !== row.subject),
      assignment_counts: holders.map(holder => ({
        holder, before: before.get(holder) ?? 0, after: after.get(holder) ?? 0
      }))
    };
  }
  return { ...scored, evidence_class: 'COMPUTED_ON_SUPPLIED_MATERIAL', ...labor,
    comparison: changed ? 'MEMBERSHIP_CHANGED' : 'SAME_MEMBERSHIP',
    outside_builtin_partitions_on_these_rows: outside,
    rendering_changed: JSON.stringify(baseline) !== JSON.stringify(counter),
    exercise_instruction: isLaborStudy
      ? 'Compare who does the interpretive work before and after reassignment. Use whatever helps the work.'
      : 'Compare what each arrangement makes available and keep each account attributable. A grouping alone supplies neither a shared event nor an origin.',
    membership_note: isLaborStudy ? 'Check the named holder of each duty even when exactly the same duties stay together.'
      : changed ? 'A changed grouping can support a juxtaposition. Claims about shared causes require source evidence.'
      : 'The same accounts remain together. Consider leaving the resemblance unexplained or choosing another axis.',
    candidates: [{ axis: operation.first, blocks: baseline }, { axis: custom ? 'performer' : operation.second, blocks: counter }] };
}
