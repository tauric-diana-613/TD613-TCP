import { createHash, createPublicKey, verify } from 'node:crypto';
import { chmodSync, lstatSync, mkdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export const COMMISSION_RECORD_SCHEMA = 'td613.dollhouse.commission-record/v1';

function requireRecord(ok, message) {
  if (!ok) throw new Error(message);
}

function text(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function canonical(value) {
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  if (value && typeof value === 'object') {
    return '{' + Object.keys(value).sort().map(key => JSON.stringify(key) + ':' + canonical(value[key])).join(',') + '}';
  }
  const encoded = JSON.stringify(value);
  requireRecord(encoded !== undefined && (typeof value !== 'number' || Number.isFinite(value)), 'Invalid commission record');
  return encoded;
}

export function commissionCommandBytes(command) {
  return Buffer.from(canonical(command));
}

function digest(value) {
  return createHash('sha256').update(value).digest('hex');
}

function identified(record) {
  return { ...record, id: digest(commissionCommandBytes(record)) };
}

function addSequence(record, context) {
  return { ...record, sequence: context.sequence, recorded_at: context.now };
}

function publicKey(pem) {
  const key = createPublicKey(pem);
  requireRecord(key.asymmetricKeyType === 'ed25519', 'An Ed25519 key is required');
  return key;
}

function lookup(records, kind, id) {
  const found = records.get(kind, id);
  requireRecord(found, `Unknown ${kind}: ${id}`);
  return found;
}

function hasGrant(records, actor, action, scope, now) {
  const grant = records.get('grant', canonical([actor, action, scope]));
  return Boolean(grant?.enabled && (!grant.expires_at || Date.parse(grant.expires_at) > Date.parse(now)));
}

function activeGrant(records, actor, action, scope, now) {
  requireRecord(hasGrant(records, actor, action, scope, now), `No active ${action} grant in ${scope}`);
}

function claimRecord(body) {
  const { proposition, edition, jurisdiction, category, investigator } = body;
  return { ...identified({ proposition, edition, jurisdiction, category }), investigator };
}

function editionSource(records, edition, jurisdiction) {
  return records.get('edition', edition) ?? records.get('edition_source', canonical([jurisdiction, edition]));
}

function evidenceRelation(records, claim, item) {
  requireRecord(item.scope === claim.jurisdiction, 'Evidence outside claim jurisdiction');
  const edition = editionSource(records, claim.edition, claim.jurisdiction);
  if (item.edition === claim.edition && edition?.byte_id === item.byte_id) return 'ORIGINAL';
  const relation = records.get('evidence_relation', canonical([claim.id, item.id]));
  requireRecord(relation, 'Evidence has no admissibility relation to the exact claim and edition');
  return relation.kind;
}

function evidenceSnapshot(records, claim, ids) {
  requireRecord(Array.isArray(ids) && ids.length > 0 && new Set(ids).size === ids.length, 'A unique evidence snapshot is required');
  return ids.map(id => {
    const item = lookup(records, 'evidence', id);
    const relevance = evidenceRelation(records, claim, item);
    const relation = relevance === 'ORIGINAL' ? null : records.get('evidence_relation', canonical([claim.id, item.id]));
    return { ...item, relevance, relation_id: relation?.id ?? null };
  });
}

function linkEvidence(context) {
  const { records, command, body, now } = context;
  const claim = lookup(records, 'claim', body.claim_id);
  const item = lookup(records, 'evidence', body.evidence_id);
  requireRecord(command.actor === 'operator' || command.actor !== claim.investigator, 'An independent evidence linker is required');
  if (command.actor !== 'operator') {
    activeGrant(records, command.actor, 'LINK_EVIDENCE', claim.id, now);
    activeGrant(records, command.actor, 'OBSERVE', item.scope, now);
  }
  requireRecord(item.scope === claim.jurisdiction && text(body.reason)
    && ['COMPARATIVE', 'DERIVATIVE'].includes(body.kind), 'Evidence linkage requires scope, relevance and a reason');
  let subject = null;
  if (body.kind === 'DERIVATIVE') {
    requireRecord(item.edition === null || item.edition === claim.edition,
      'A different edition can only serve as comparative evidence');
    subject = lookup(records, 'evidence', body.original_evidence_id);
    requireRecord(evidenceRelation(records, claim, subject) === 'ORIGINAL', 'Derivative requires an exact-edition original');
  }
  const relation = identified(addSequence({
    claim_id: claim.id, edition: claim.edition, evidence_id: item.id, kind: body.kind,
    original_evidence_id: subject?.id ?? null, reason: body.reason, admitted_by: command.actor
  }, context));
  records.add('evidence_relation', canonical([claim.id, item.id]), relation);
  return { status: 'COMMITTED', relation };
}

function examination(context) {
  const { records, command, body, now } = context;
  const retrieval = lookup(records, 'retrieval', body.retrieval_id);
  const item = lookup(records, 'evidence', retrieval.evidence_id);
  requireRecord(retrieval.observer === command.actor && retrieval.byte_id === item.byte_id
    && text(body.locator) && text(body.reason), 'Examination requires the actor’s own verified retrieval, locator and signed account');
  activeGrant(records, command.actor, 'OBSERVE', item.scope, now);
  const record = identified(addSequence({
    evidence_id: item.id, retrieval_id: retrieval.id, byte_id: item.byte_id,
    observer: command.actor, locator: body.locator, reason: body.reason
  }, context));
  records.add('examination', record.id, record);
  return { status: 'RECORDED', examination: record };
}

function reviewExaminations(context, claim, evidence) {
  const { records, command, body, now } = context;
  requireRecord(Array.isArray(body.examination_ids) && body.examination_ids.length > 0, 'Review requires a recorded evidence examination');
  const mode = body.review_basis ?? 'ORIGINAL';
  requireRecord(['ORIGINAL', 'DERIVATIVE', 'HISTORICAL'].includes(mode), 'Unknown review basis');
  if (mode === 'DERIVATIVE') activeGrant(records, command.actor, 'RULE_FROM_DERIVATIVE', claim.id, now);
  if (mode === 'HISTORICAL') activeGrant(records, command.actor, 'RULE_FROM_HISTORICAL_EXAMINATION', claim.id, now);
  else activeGrant(records, command.actor, 'OBSERVE', claim.jurisdiction, now);
  const exams = body.examination_ids.map(id => lookup(records, 'examination', id));
  requireRecord(exams.every(exam => exam.observer === command.actor
    && evidence.some(item => item.id === exam.evidence_id && item.byte_id === exam.byte_id)),
    'Examination must belong to the reviewer and bind the submitted evidence bytes');
  requireRecord(evidence.every(item => exams.some(exam => exam.evidence_id === item.id)), 'Review must account for examination of each cited item');
  const subject = mode === 'DERIVATIVE' ? 'DERIVATIVE' : 'ORIGINAL';
  requireRecord(evidence.some(item => item.relevance === subject), 'Review requires evidence concerning the exact edition');
  return { review_basis: mode, examination_ids: exams.map(exam => exam.id) };
}

function adjudication(context) {
  const { records, command, body, now } = context;
  const claim = lookup(records, 'claim', body.claim_id);
  const head = records.get('ruling_head', claim.id);
  if ((head?.id ?? null) !== (body.expected_decision_id ?? null)) {
    return { status: 'STALE', current_decision_id: head?.id ?? null };
  }
  let challenge = null;
  if (head || claim.opened_by) {
    challenge = lookup(records, 'challenge', body.challenge_id);
    requireRecord(challenge.claim_id === claim.id && challenge.prior_decision_id === (head?.id ?? null), 'Challenge addresses a different ruling');
    requireRecord(command.actor !== claim.investigator && command.actor !== challenge.observer
      && (challenge.ground !== 'STANDING' || command.actor !== head?.issuer), 'An independent reviewer is required');
    activeGrant(records, command.actor, challenge.ground === 'STANDING' ? 'REVIEW_STANDING' : 'RULE', claim.id, now);
  } else {
    requireRecord(command.actor === claim.investigator, 'Only the authorized investigator can issue the initial decision');
    activeGrant(records, command.actor, 'INITIAL_DECISION', claim.id, now);
  }
  requireRecord(['SUBSTANTIATED', 'CLEARED', 'HELD', 'UNRESOLVED'].includes(body.disposition) && text(body.reason),
    'A supported disposition and reason are required');
  const evidence = evidenceSnapshot(records, claim, body.evidence_ids);
  requireRecord(!challenge || challenge.evidence_ids.every(id => body.evidence_ids.includes(id)), 'Review must address the challenged evidence');
  const observation = challenge ? reviewExaminations(context, claim, evidence) : {};
  requireRecord(challenge || evidence.some(item => item.relevance !== 'COMPARATIVE'), 'Initial ruling requires evidence concerning the exact edition');
  const ruling = identified(addSequence({
    claim_id: claim.id,
    edition: claim.edition,
    jurisdiction: claim.jurisdiction,
    disposition: body.disposition,
    reason: body.reason,
    evidence_ids: body.evidence_ids,
    evidence_links: evidence.map(item => ({
      evidence_id: item.id, byte_id: item.byte_id, relation: item.relevance, relation_id: item.relation_id
    })),
    ...observation,
    evidence_admissibility: 'EDITION_SCOPED',
    challenge_id: challenge?.id ?? null,
    predecessor_id: head?.id ?? null,
    issuer: command.actor
  }, context));
  records.add('ruling', ruling.id, ruling);
  records.set('ruling_head', claim.id, ruling);
  return { status: 'COMMITTED', ruling };
}

function operationPrerequisites(records, operation) {
  return [...operation.prerequisites, ...records.list('operation_dependency').filter(item => item.operation_id === operation.id)];
}

function versionBasis(version) {
  return digest(commissionCommandBytes({ design: version.design, relations: version.relations }));
}

function prerequisiteBasis(records, operation, prerequisite) {
  if (!prerequisite.version_id) return records.get('operation_basis', operation.id)?.basis;
  // The binding names an immutable version, including for previously stored bindings.
  const boundVersion = records.get('version', prerequisite.version_id);
  return boundVersion?.operation_id === operation.id ? versionBasis(boundVersion) : undefined;
}

function governingDecision(records, claimId) {
  const ruling = records.get('ruling_head', claimId);
  // Predecessor stores preserve their rulings as history. Current reliance requires a recorded
  // edition-specific evidence snapshot supplied under the successor contract.
  return ruling?.evidence_admissibility === 'EDITION_SCOPED' ? ruling : null;
}

function operationDependency(context) {
  const { records, command, body, now } = context;
  const operation = lookup(records, 'operation', body.operation_id);
  const version = lookup(records, 'version', body.version_id);
  const claim = lookup(records, 'claim', body.claim_id);
  const ruling = governingDecision(records, claim.id);
  if (command.actor !== 'operator') {
    requireRecord(command.actor !== claim.investigator, 'Independent operational authorization is required');
    activeGrant(records, command.actor, 'BIND_OPERATION_CLAIM', operation.id, now);
    activeGrant(records, command.actor, 'RULE', claim.id, now);
  }
  requireRecord(version.operation_id === operation.id && records.get('version_head', version.lineage_id)?.id === version.id,
    'Applicability must address the current operation version');
  requireRecord(ruling && ruling.id === body.expected_decision_id && text(body.reason), 'Applicability requires the current scoped ruling and a reason');
  const prior = operationPrerequisites(records, operation).find(item => item.claim_id === claim.id);
  if (command.action === 'BIND_OPERATION_CLAIM') {
    requireRecord(!prior, 'This operation already has the prerequisite');
    requireRecord(Array.isArray(body.accepted) && body.accepted.length > 0
      && body.accepted.every(value => ['CLEARED', 'SUBSTANTIATED'].includes(value)), 'Invalid operation prerequisite');
  } else {
    requireRecord(prior, 'Only existing prerequisites may carry rulings');
    if (body.from_version_id == null) {
      requireRecord(ruling.challenge_id && ruling.sequence > version.sequence,
        'Renewed applicability requires a reviewed ruling issued after this version');
    } else {
      const previous = lookup(records, 'version', body.from_version_id);
      const basis = prerequisiteBasis(records, operation, prior);
      const priorAttestation = records.get('operation_applicability', canonical([operation.id, claim.id, previous.id]));
      requireRecord(previous.id !== version.id && previous.operation_id === operation.id
        && (basis === versionBasis(previous) || priorAttestation?.ruling_id === ruling.id),
        'Carry requires a prior version where the ruling applied');
    }
  }
  const approval = identified(addSequence({
    operation_id: operation.id, claim_id: claim.id, version_id: version.id, ruling_id: ruling.id,
    ...(prior ? { from_version_id: body.from_version_id ?? null } : { accepted: body.accepted }),
    reason: body.reason, authorized_by: command.actor
  }, context));
  if (!prior) records.add('operation_dependency', canonical([operation.id, claim.id]), approval);
  records.set('operation_applicability', canonical([operation.id, claim.id, version.id]), approval);
  records.add('operation_applicability_history', approval.id, approval);
  return { status: 'COMMITTED', applicability: approval };
}

function effectiveUse(records, operationId, actor, now, through, version) {
  const operation = lookup(records, 'operation', operationId);
  activeGrant(records, actor, 'USE', operationId, now);
  version ??= records.get('version_head', operation.lineage_id);
  const basis = version && versionBasis(version);
  const decisions = operationPrerequisites(records, operation).map(prerequisite => {
    const ruling = governingDecision(records, prerequisite.claim_id);
    const approval = version && records.get('operation_applicability', canonical([operationId, prerequisite.claim_id, version.id]));
    const applies = !version || prerequisiteBasis(records, operation, prerequisite) === basis
      || Boolean(ruling && approval?.ruling_id === ruling.id);
    const permits = applies && prerequisite.accepted.includes(ruling?.disposition);
    return {
      claim_id: prerequisite.claim_id,
      decision_id: ruling?.id ?? null,
      disposition: ruling?.disposition ?? 'UNRESOLVED',
      reason: applies ? ruling?.reason ?? 'No current edition-scoped decision' : 'Ruling applicability requires review for this version',
      ruling_applies: applies,
      applicability_id: approval?.id ?? null,
      permits
    };
  });
  const blockers = decisions.filter(decision => !decision.permits);
  return {
    status: blockers.length ? 'HELD' : 'PERMITTED',
    authorizes_current_operation: blockers.length === 0,
    operation_id: operationId,
    version_id: version?.id ?? null,
    evaluated_at: now,
    current_through_sequence: through,
    decisions,
    blockers
  };
}

function configure(context) {
  const { records, command, body } = context;
  requireRecord(command.actor === 'operator', 'Operator authority is required');
  switch (command.action) {
    case 'REGISTER_ACTOR':
      requireRecord(text(body.actor) && body.actor !== 'operator', 'Invalid actor');
      const key = publicKey(body.public_key);
      const fingerprint = digest(key.export({ type: 'spki', format: 'der' }));
      requireRecord(fingerprint !== records.get('system', 'operator') && !records.get('key', fingerprint),
        'An actor must have distinct signing credentials');
      records.add('key', fingerprint, { actor: body.actor });
      records.add('actor', body.actor, { pem: body.public_key });
      return { status: 'COMMITTED' };
    case 'SET_GRANT':
      lookup(records, 'actor', body.actor);
      requireRecord(text(body.action) && text(body.scope) && typeof body.enabled === 'boolean'
        && (body.expires_at === undefined || Number.isFinite(Date.parse(body.expires_at))), 'Invalid grant');
      records.set('grant', canonical([body.actor, body.action, body.scope]), addSequence(body, context));
      return { status: 'COMMITTED' };
    case 'REGISTER_CLAIM': {
      requireRecord([body.proposition, body.edition, body.jurisdiction, body.category].every(text), 'Invalid claim scope');
      lookup(records, 'actor', body.investigator);
      const claim = claimRecord(body);
      records.add('claim', claim.id, claim);
      return { status: 'COMMITTED', claim };
    }
    case 'REGISTER_OPERATION':
      requireRecord(text(body.id) && Array.isArray(body.prerequisites)
        && new Set(body.prerequisites.map(item => item.claim_id)).size === body.prerequisites.length, 'Invalid operation');
      for (const prerequisite of body.prerequisites) {
        lookup(records, 'claim', prerequisite.claim_id);
        requireRecord(Array.isArray(prerequisite.accepted) && prerequisite.accepted.length > 0
          && prerequisite.accepted.every(value => ['CLEARED', 'SUBSTANTIATED'].includes(value)), 'Invalid operation prerequisite');
      }
      if (body.edition !== undefined) {
        requireRecord(text(body.edition_jurisdiction) && editionSource(records, body.edition, body.edition_jurisdiction),
          'Unknown operation edition in its specified jurisdiction');
      }
      records.add('operation', body.id, body);
      return { status: 'COMMITTED' };
    default:
      throw new Error('Unknown operator action');
  }
}

function custody(context) {
  const { records, command, body, now } = context;
  if (command.action === 'ADMIT_EVIDENCE') {
    activeGrant(records, command.actor, 'CUSTODY', body.scope, now);
    requireRecord(text(body.locator) && text(body.original_base64) && text(body.source_revision)
      && (body.media_type === undefined || text(body.media_type)), 'Evidence requires bytes, revision and locator');
    const bytes = Buffer.from(body.original_base64, 'base64');
    requireRecord(bytes.toString('base64') === body.original_base64, 'Invalid original bytes');
    requireRecord(body.edition === undefined || text(body.edition), 'Invalid evidence edition');
    if (body.edition !== undefined) {
      const existing = editionSource(records, body.edition, body.scope);
      requireRecord(!existing || existing.byte_id === digest(bytes), 'Edition identity already binds different bytes');
      if (!existing) records.add('edition_source', canonical([body.scope, body.edition]), { byte_id: digest(bytes) });
    }
    const evidence = identified(addSequence({
      scope: body.scope,
      edition: body.edition ?? null,
      media_type: body.media_type ?? 'text/plain',
      locator: body.locator,
      source_revision: body.source_revision,
      byte_id: digest(bytes),
      custodian: command.actor
    }, context));
    if (!records.get('bytes', evidence.byte_id)) records.add('bytes', evidence.byte_id, body.original_base64);
    records.add('evidence', evidence.id, evidence);
    return { status: 'COMMITTED', evidence };
  }
  const item = lookup(records, 'evidence', body.evidence_id);
  activeGrant(records, command.actor, 'OBSERVE', item.scope, now);
  const original = lookup(records, 'bytes', item.byte_id);
  requireRecord(digest(Buffer.from(original, 'base64')) === item.byte_id, 'Evidence bytes fail verification');
  const retrieval = identified(addSequence({
    evidence_id: item.id, observer: command.actor, byte_id: item.byte_id
  }, context));
  records.add('retrieval', retrieval.id, retrieval);
  return { status: 'AVAILABLE', evidence: item, retrieval, original_base64: original };
}

function challenge(context) {
  const { records, command, body, now } = context;
  let claim;
  if (command.action === 'OPEN_CLAIM') {
    requireRecord(body.expected_decision_id == null, 'An original claim has no predecessor decision');
    requireRecord([body.proposition, body.edition, body.jurisdiction, body.category].every(text), 'Invalid claim scope');
    lookup(records, 'actor', body.investigator);
    claim = claimRecord(body);
    requireRecord(!records.get('claim', claim.id), 'Challenge the existing claim');
    claim.opened_by = command.actor;
    records.add('claim', claim.id, claim);
  } else {
    claim = lookup(records, 'claim', body.claim_id);
  }
  activeGrant(records, command.actor, 'OBSERVE', claim.jurisdiction, now);
  requireRecord(command.actor !== claim.investigator, 'An independent observer is required');
  const head = records.get('ruling_head', claim.id);
  const expected = body.expected_decision_id ?? null;
  if ((head?.id ?? null) !== expected) return { status: 'STALE', current_decision_id: head?.id ?? null };
  requireRecord(['FRAMING', 'INTERPRETATION', 'CATEGORY', 'STANDING'].includes(body.ground)
    && text(body.reason) && Array.isArray(body.evidence_ids) && body.evidence_ids.length > 0, 'Challenge requires a ground and evidence');
  const evidence = evidenceSnapshot(records, claim, body.evidence_ids);
  const entry = identified(addSequence({
    claim_id: claim.id,
    prior_decision_id: head?.id ?? null,
    observer: command.actor,
    ground: body.ground,
    reason: body.reason,
    evidence_ids: body.evidence_ids,
    evidence_links: evidence.map(item => ({ evidence_id: item.id, relation_id: item.relation_id }))
  }, context));
  records.add('challenge', entry.id, entry);
  return { status: 'OPEN', claim, challenge: entry };
}

// Versions predating the constraint snapshot retain their immutable testimony chain.
function relationConstraints(records, version) {
  const history = [];
  let cursor = version;
  while (cursor && !cursor.relation_constraints) {
    if (cursor.testimony_id) history.push(cursor.testimony_id);
    cursor = records.get('version', cursor.predecessor_id);
  }
  let constraints = cursor?.relation_constraints ?? [];
  for (const id of history.reverse()) {
    const testimony = lookup(records, 'relation_testimony', id);
    const parent = lookup(records, 'version', testimony.version_id);
    const relation = parent.relations.find(item => item.id === testimony.relation_id);
    requireRecord(relation, 'Testimony source binding unavailable');
    constraints = amendConstraints(constraints, relation, testimony);
  }
  return constraints;
}

function amendConstraints(constraints, relation, testimony) {
  const prior = constraints.filter(item => item.relation.reference_id !== relation.reference_id);
  if (testimony.change === 'WIDEN') return prior;
  if (testimony.change === 'DISPUTE') return constraints;
  const existing = constraints.find(item => item.relation.reference_id === relation.reference_id);
  return [...prior, {
    relation, change: testimony.change, testimony_id: testimony.id,
    authority_lineage: existing?.authority_lineage ?? existing?.relation.lineage_id ?? relation.lineage_id
  }];
}

function applicableConstraints(constraints, relation) {
  return constraints.filter(item => item.relation.reference_id === relation.reference_id
    || (item.relation.byte_id === relation.byte_id && item.relation.scope === relation.scope));
}

function permittedRelation(constraints, relation) {
  return applicableConstraints(constraints, relation).every(item =>
    item.change === 'RESTRICT' && !relation.deliver_to_writer
      && (item.relation.reference_id !== relation.reference_id
        || (item.relation.byte_id === relation.byte_id && item.relation.scope === relation.scope)));
}

function commissionVersion(context) {
  const { records, command, body, now } = context;
  const lineage = body.lineage_id;
  requireRecord(text(lineage), 'A lineage is required');
  activeGrant(records, command.actor, 'COMMISSION', lineage, now);
  const head = records.get('version_head', lineage);
  const expected = body.expected_version_id ?? null;
  if ((head?.id ?? null) !== expected) return { status: 'STALE', current_version_id: head?.id ?? null };
  const fork = command.action === 'FORK_COMMISSION';
  requireRecord(command.action === 'REVISE_COMMISSION' ? head : !head, 'Invalid lineage transition');
  const parent = fork ? lookup(records, 'version', body.fork_from_version_id) : head;
  const constraints = relationConstraints(records, parent);
  if (fork) {
    activeGrant(records, command.actor, 'COMMISSION', parent.lineage_id, now);
    const latest = lookup(records, 'version_head', parent.lineage_id);
    requireRecord(latest.id === parent.id
      || canonical(constraints) === canonical(relationConstraints(records, latest)),
    'Fork requires current source testimony');
  }

  const design = body.design ?? parent?.design;
  requireRecord(design && typeof design === 'object' && !Array.isArray(design)
    && !Object.hasOwn(design, 'commission_record') && !Object.hasOwn(design, 'historical_references'),
  'A version requires a Design input without unversioned references');
  const operation = lookup(records, 'operation', body.operation_id ?? parent?.operation_id);
  requireRecord(operation.lineage_id === lineage && (fork || !parent || operation.id === parent.operation_id),
    'Operation must be bound to this lineage and persist across revisions');
  const relations = new Map((parent?.relations ?? []).map(relation => [relation.reference_id, relation]));
  if (fork) {
    for (const [id, relation] of relations) {
      if (!relation.transferable) relations.delete(id);
      else {
        activeGrant(records, command.actor, 'OBSERVE', relation.scope, now);
        const { id: inheritedFrom, ...rest } = relation;
        relations.set(id, identified({ ...rest, lineage_id: lineage, inherited_from: inheritedFrom }));
      }
    }
  }
  const changes = body.relation_changes ?? [];
  requireRecord(Array.isArray(changes) && new Set(changes.map(change => change.reference_id)).size === changes.length,
    'Relation changes must be unique');
  for (const change of changes) {
    requireRecord(text(change.reference_id), 'A relation reference ID is required');
    const prior = relations.get(change.reference_id);
    if (change.remove === true) {
      requireRecord(prior, 'Cannot remove an unknown relation');
      relations.delete(change.reference_id);
    } else {
      const evidence = lookup(records, 'evidence', change.evidence_id);
      activeGrant(records, command.actor, 'OBSERVE', evidence.scope, now);
      requireRecord([change.classification, change.purpose, change.scope].every(text)
        && change.scope === evidence.scope && typeof change.deliver_to_writer === 'boolean', 'Invalid source role');
      relations.set(change.reference_id, identified({
        lineage_id: lineage,
        reference_id: change.reference_id,
        evidence_id: evidence.id,
        byte_id: evidence.byte_id,
        scope: change.scope,
        classification: change.classification,
        purpose: change.purpose,
        provenance_class: change.provenance_class ?? null,
        assigned_by: command.actor,
        predecessor_id: prior?.id ?? null,
        deliver_to_writer: change.deliver_to_writer,
        transferable: change.transferable === true,
        ...(prior?.disputed ? { disputed: true } : {}),
        contributor_credit: change.contributor_credit ?? null
      }));
    }
  }
  requireRecord([...relations.values()].every(item => permittedRelation(constraints, item)),
    'Source relation requires explicit widening under current testimony');
  const version = identified(addSequence({
    relation_constraints: constraints,
    lineage_id: lineage,
    predecessor_id: parent?.id ?? null,
    operation_id: operation.id,
    design,
    design_assigned_by: body.design ? command.actor : parent.design_assigned_by ?? parent.committed_by,
    relations: [...relations.values()],
    committed_by: command.actor
  }, context));
  records.add('version', version.id, version);
  if (!head) records.add('operation_basis', operation.id, {
    version_id: version.id, basis: versionBasis(version)
  });
  records.set('version_head', lineage, version);
  return { status: 'COMMITTED', version };
}

function testifyRelation(context) {
  const { records, command, body, now } = context;
  const head = lookup(records, 'version_head', body.lineage_id);
  const scope = canonical([body.lineage_id, body.reference_id]);
  activeGrant(records, command.actor, body.change === 'WIDEN' ? 'RELATION_WIDEN' : 'RELATION_TESTIMONY', scope, now);
  if (head.id !== body.expected_version_id) return { status: 'STALE', current_version_id: head.id };
  const constraints = relationConstraints(records, head);
  const prior = constraints.find(item => item.relation.reference_id === body.reference_id);
  const current = head.relations.find(item => item.reference_id === body.reference_id);
  const relation = current ?? (body.change === 'WIDEN' ? prior?.relation : null);
  const origin = prior?.authority_lineage ?? prior?.relation.lineage_id;
  if (body.change === 'WIDEN' && origin && origin !== body.lineage_id) {
    requireRecord(prior.relation.transferable, 'Source testimony does not authorize transfer to this lineage');
    activeGrant(records, command.actor, 'RELATION_WIDEN',
      canonical([origin, prior.relation.reference_id]), now);
  }
  requireRecord(relation && ['RESTRICT', 'WIDEN', 'DISPUTE', 'WITHDRAW'].includes(body.change)
    && text(body.reason), 'Testimony must address an existing relation');
  activeGrant(records, command.actor, 'OBSERVE', relation.scope, now);
  const testimony = identified(addSequence({
    version_id: head.id, relation_id: relation.id, change: body.change,
    reason: body.reason, witness: command.actor
  }, context));
  records.add('relation_testimony', testimony.id, testimony);
  const { id: predecessorId, ...previous } = relation;
  const next = { ...previous, lineage_id: head.lineage_id, predecessor_id: predecessorId, testimony_id: testimony.id };
  if (body.change === 'DISPUTE') next.disputed = true;
  if (body.change === 'RESTRICT') next.deliver_to_writer = false;
  if (body.change === 'WIDEN') next.deliver_to_writer = true;
  const relations = head.relations.flatMap(item => {
    if (item.id !== relation.id) {
      if (item.scope !== relation.scope || item.byte_id !== relation.byte_id) return [item];
      if (body.change === 'WITHDRAW') return [];
      if (body.change === 'RESTRICT' && item.deliver_to_writer) {
        const { id, ...fields } = item;
        return [identified({ ...fields, predecessor_id: id, testimony_id: testimony.id, deliver_to_writer: false })];
      }
      return [item];
    }
    return body.change === 'WITHDRAW' ? [] : [identified(next)];
  });
  if (!current && body.change === 'WIDEN') relations.push(identified(next));
  const nextConstraints = amendConstraints(constraints, relation, testimony);
  requireRecord(relations.every(item => permittedRelation(nextConstraints, item)), 'Conflicting source testimony');
  const version = identified(addSequence({
    relation_constraints: nextConstraints,
    lineage_id: head.lineage_id, predecessor_id: head.id, operation_id: head.operation_id,
    design: head.design, design_assigned_by: head.design_assigned_by, relations,
    committed_by: command.actor, testimony_id: testimony.id
  }, context));
  records.add('version', version.id, version);
  records.set('version_head', head.lineage_id, version);
  return { status: 'COMMITTED', version, testimony };
}

function designOperation(context) {
  const { records, command, body, now, sequence } = context;
  const version = lookup(records, 'version', body.version_id);
  activeGrant(records, command.actor, 'DESIGN', version.lineage_id, now);
  if (command.action === 'INSPECT_VERSION') return { status: 'FOUND', version };
  if (records.get('version_head', version.lineage_id)?.id !== version.id) return { status: 'STALE' };
  const use = effectiveUse(records, version.operation_id, command.actor, now, sequence - 1, version);
  const authorizedWriterSources = () => version.relations
    .filter(item => item.deliver_to_writer && hasGrant(records, command.actor, 'OBSERVE', item.scope, now))
    .map(relation => {
      const evidence = lookup(records, 'evidence', relation.evidence_id);
      return { relation, evidence, original_base64: lookup(records, 'bytes', evidence.byte_id) };
    });
  if (use.status !== 'PERMITTED') {
    return {
      ...use,
      version,
      writer_sources: authorizedWriterSources(),
      provisional_inspection_available: true,
      operational_endorsement: 'HELD'
    };
  }
  const sourceHolds = [];
  let grantDenied = false;
  const constraints = relationConstraints(records, version);
  for (const relation of version.relations) {
    if (!permittedRelation(constraints, relation)) {
      sourceHolds.push({ relation_id: relation.id, reason: 'Source outside current compositional testimony' });
    }
    if (relation.disputed && relation.classification.startsWith('BINDING_')) {
      sourceHolds.push({ relation_id: relation.id, reason: 'Binding source role disputed' });
    }
    if (relation.deliver_to_writer && !hasGrant(records, command.actor, 'OBSERVE', relation.scope, now)) {
      grantDenied = true;
      sourceHolds.push({ relation_id: relation.id, reason: 'Writer source unavailable under the current grant' });
    }
  }
  if (sourceHolds.length) {
    return {
      ...use,
      status: 'HELD',
      authorizes_current_operation: false,
      blockers: sourceHolds,
      grant_denied: grantDenied,
      ...(grantDenied ? {} : {
        version,
        writer_sources: authorizedWriterSources(),
        provisional_inspection_available: true,
        operational_endorsement: 'HELD'
      })
    };
  }

  if (command.action === 'PREPARE_DESIGN') {
    const writer_sources = version.relations.filter(item => item.deliver_to_writer).map(relation => {
      const evidence = lookup(records, 'evidence', relation.evidence_id);
      return { relation, evidence, original_base64: lookup(records, 'bytes', evidence.byte_id) };
    });
    const attempt = identified(addSequence({ version_id: version.id, actor: command.actor }, context));
    records.add('attempt', attempt.id, attempt);
    return { ...use, version, writer_sources, attempt };
  }
  const attempt = lookup(records, 'attempt', body.attempt_id);
  requireRecord(attempt.version_id === version.id && attempt.actor === command.actor, 'Execution attempt outside authorized edition');
  requireRecord(text(body.original_base64) && text(body.locator), 'Materialization requires original bytes and a locator');
  const bytes = Buffer.from(body.original_base64, 'base64');
  requireRecord(bytes.toString('base64') === body.original_base64, 'Invalid edition bytes');
  if (body.expected_content_sha256 !== undefined) {
    requireRecord(body.expected_content_sha256 === digest(bytes), 'Materialization bytes differ from the declared reviewed content');
  }
  const operation = lookup(records, 'operation', version.operation_id);
  if (operation.edition !== undefined) {
    const original = editionSource(records, operation.edition, operation.edition_jurisdiction);
    requireRecord(original?.byte_id === digest(bytes), 'Materialization bytes differ from the operation’s bound edition');
  }
  const previous = records.get('attempt_edition', attempt.id);
  requireRecord(!previous, 'Attempt already has a delivered edition');
  const edition = identified(addSequence({
    version_id: version.id, attempt_id: attempt.id, locator: body.locator, byte_id: digest(bytes), materializer: command.actor
  }, context));
  if (!records.get('bytes', edition.byte_id)) records.add('bytes', edition.byte_id, body.original_base64);
  records.add('edition', edition.id, edition);
  records.add('attempt_edition', attempt.id, edition);
  return { ...use, status: 'COMMITTED', authorizes_current_operation: false, edition };
}

function sourceEvent(context) {
  const { records, command, body, now } = context;
  const attempt = lookup(records, 'attempt', body.attempt_id);
  const version = lookup(records, 'version', attempt.version_id);
  const relation = version.relations.find(item => item.id === body.relation_id && item.deliver_to_writer);
  requireRecord(relation, 'Source is outside the writer handoff');
  activeGrant(records, command.actor, 'OBSERVE', relation.scope, now);
  requireRecord(['DELIVERED', 'OPENED', 'MANIFESTED'].includes(body.event) && text(body.locator), 'Source observation requires a locator');
  if (body.event === 'MANIFESTED') {
    activeGrant(records, command.actor, 'WITNESS_EFFECT', version.lineage_id, now);
    const edition = lookup(records, 'edition', body.edition_id);
    requireRecord(edition.attempt_id === attempt.id, 'Observation addresses a different edition');
  } else {
    requireRecord(attempt.actor === command.actor, 'Writer must attest their own source encounter');
    activeGrant(records, command.actor, 'DESIGN', version.lineage_id, now);
    requireRecord(body.edition_id == null, 'Writer encounter precedes edition witnessing');
  }
  const observation = identified(addSequence({
    attempt_id: attempt.id, relation_id: relation.id, edition_id: body.edition_id ?? null,
    event: body.event, locator: body.locator, witness: command.actor
  }, context));
  records.add('source_event', observation.id, observation);
  return { status: 'RECORDED', observation };
}

function recordEffect(context) {
  const { records, command, body, now } = context;
  const edition = lookup(records, 'edition', body.edition_id);
  const version = lookup(records, 'version', edition.version_id);
  activeGrant(records, command.actor, 'WITNESS_EFFECT', version.lineage_id, now);
  requireRecord(['PROPAGATION', 'COMPRESSION', 'COUPLING', 'TRANSITION', 'STABILIZATION', 'UNEXPECTED'].includes(body.verb)
    && ['WITNESSED', 'CONTESTED', 'UNAVAILABLE'].includes(body.status) && text(body.reason)
    && (body.status === 'UNAVAILABLE' || text(body.locator)), 'Effect requires a status, reason and passage or pixel locator');
  const effect = identified(addSequence({
    edition_id: edition.id, verb: body.verb, status: body.status, locator: body.locator ?? null,
    reason: body.reason, witness: command.actor
  }, context));
  records.add('effect', effect.id, effect);
  return { status: 'RECORDED', effect };
}

function apply(context) {
  const { records, command, body, now, sequence } = context;
  switch (command.action) {
    case 'REGISTER_ACTOR':
    case 'SET_GRANT':
    case 'REGISTER_CLAIM':
    case 'REGISTER_OPERATION': return configure(context);
    case 'ADMIT_EVIDENCE':
    case 'READ_ORIGINAL': return custody(context);
    case 'CHALLENGE':
    case 'OPEN_CLAIM': return challenge(context);
    case 'RULE': return adjudication(context);
    case 'LINK_EVIDENCE': return linkEvidence(context);
    case 'BIND_OPERATION_CLAIM':
    case 'ATTEST_RULING_APPLICABILITY': return operationDependency(context);
    case 'RECORD_EXAMINATION': return examination(context);
    case 'CREATE_COMMISSION':
    case 'REVISE_COMMISSION':
    case 'FORK_COMMISSION': return commissionVersion(context);
    case 'TESTIFY_RELATION': return testifyRelation(context);
    case 'RECORD_REPAIR_EFFORT': {
      const version = lookup(records, 'version', body.version_id);
      activeGrant(records, command.actor, 'RECORD_EFFORT', version.lineage_id, now);
      requireRecord(['ACTIVE_REPAIR', 'WAITING', 'VOLUNTARY_CREATIVE'].includes(body.kind)
        && ['REATTACH', 'RESTATE', 'CORRECT', 'RESTORE', 'OTHER'].includes(body.activity)
        && Number.isSafeInteger(body.active_ms) && body.active_ms >= 0, 'Invalid attested effort record');
      const effort = identified(addSequence({
        version_id: version.id, actor: command.actor, kind: body.kind,
        activity: body.activity, duration_ms: body.active_ms
      }, context));
      records.add('effort', effort.id, effort);
      return { status: 'RECORDED', effort };
    }
    case 'INSPECT_REPAIR_EFFORT': {
      const version = lookup(records, 'version', body.version_id);
      activeGrant(records, command.actor, 'READ_EFFORT', version.lineage_id, now);
      return { status: 'FOUND', entries: records.list('effort').filter(item => item.version_id === version.id) };
    }
    case 'PREPARE_DESIGN':
    case 'INSPECT_VERSION':
    case 'MATERIALIZE': return designOperation(context);
    case 'RECORD_EFFECT': return recordEffect(context);
    case 'RECORD_SOURCE_EVENT': return sourceEvent(context);
    case 'INSPECT_ATTEMPT': {
      const attempt = lookup(records, 'attempt', body.attempt_id);
      const version = lookup(records, 'version', attempt.version_id);
      activeGrant(records, command.actor, 'DESIGN', version.lineage_id, now);
      return {
        status: 'FOUND', attempt,
        delivered_edition: records.get('attempt_edition', attempt.id),
        source_events: records.list('source_event').filter(event => event.attempt_id === attempt.id)
      };
    }
    case 'INSPECT_EDITION': {
      const edition = lookup(records, 'edition', body.edition_id);
      const version = lookup(records, 'version', edition.version_id);
      activeGrant(records, command.actor, 'DESIGN', version.lineage_id, now);
      return {
        status: 'FOUND', edition,
        effects: records.list('effect').filter(effect => effect.edition_id === edition.id)
      };
    }
    case 'CHECK_USE': return effectiveUse(records, body.operation_id, command.actor, now, sequence - 1);
    case 'INSPECT_CLAIM': {
      const claim = lookup(records, 'claim', body.claim_id);
      activeGrant(records, command.actor, 'OBSERVE', claim.jurisdiction, now);
      requireRecord(body.as_of_sequence === undefined || Number.isSafeInteger(body.as_of_sequence) && body.as_of_sequence >= 0,
        'Invalid historical sequence');
      const asOf = body.as_of_sequence ?? sequence - 1;
      const visible = (kind, predicate) => records.list(kind).filter(record => record.sequence <= asOf && predicate(record));
      const rulings = visible('ruling', ruling => ruling.claim_id === claim.id).sort((a, b) => a.sequence - b.sequence);
      const challenges = visible('challenge', item => item.claim_id === claim.id);
      const rulingIds = new Set(rulings.map(ruling => ruling.id));
      const dissent = visible('dissent', item => rulingIds.has(item.ruling_id));
      return { status: 'FOUND', claim, effective_ruling: rulings.at(-1) ?? null, rulings, challenges, dissent };
    }
    case 'INSPECT_RULING': {
      const ruling = lookup(records, 'ruling', body.decision_id);
      activeGrant(records, command.actor, 'OBSERVE', ruling.jurisdiction, now);
      return { status: 'FOUND', claim: lookup(records, 'claim', ruling.claim_id), ruling };
    }
    case 'DISSENT': {
      const ruling = lookup(records, 'ruling', body.decision_id);
      activeGrant(records, command.actor, 'DISSENT', ruling.jurisdiction, now);
      requireRecord(text(body.reason), 'Dissent requires a reason');
      const dissent = identified(addSequence({ ruling_id: ruling.id, actor: command.actor, reason: body.reason }, context));
      records.add('dissent', dissent.id, dissent);
      return { status: 'RECORDED', dissent };
    }
    default: throw new Error('Unknown commission action');
  }
}

export async function openDollhouseCommissionStore({ directory, operatorPublicKey }) {
  requireRecord(text(directory) && text(operatorPublicKey), 'Trusted local store and operator public key are required');
  const operatorKey = publicKey(operatorPublicKey);
  const directoryPath = resolve(directory);
  mkdirSync(directoryPath, { recursive: true, mode: 0o700 });
  const stat = lstatSync(directoryPath);
  requireRecord(stat.isDirectory() && !stat.isSymbolicLink()
    && (process.platform === 'win32' || (stat.mode & 0o077) === 0), 'Use a private, access-controlled directory');
  const file = join(directoryPath, 'commission.sqlite');
  const db = new DatabaseSync(file);
  try {
    if (process.platform !== 'win32') chmodSync(file, 0o600);
    db.exec(`
      PRAGMA busy_timeout = 5000;
      CREATE TABLE IF NOT EXISTS records (kind TEXT, id TEXT, value TEXT NOT NULL, PRIMARY KEY(kind, id));
      CREATE TABLE IF NOT EXISTS commands (
        sequence INTEGER PRIMARY KEY, actor TEXT NOT NULL, nonce TEXT NOT NULL,
        digest TEXT NOT NULL, payload TEXT NOT NULL, result TEXT NOT NULL, UNIQUE(actor, nonce)
      );
    `);
    const select = db.prepare('SELECT value FROM records WHERE kind = ? AND id = ?');
    const insert = db.prepare('INSERT INTO records VALUES (?, ?, ?)');
    const update = db.prepare('INSERT OR REPLACE INTO records VALUES (?, ?, ?)');
    const records = {
      get: (kind, id) => text(id) ? JSON.parse(select.get(kind, id)?.value ?? 'null') : null,
      list: kind => db.prepare('SELECT value FROM records WHERE kind = ?').all(kind)
        .map(row => JSON.parse(row.value)).sort((a, b) => a.sequence - b.sequence),
      add: (kind, id, value) => insert.run(kind, id, JSON.stringify(value)),
      set: (kind, id, value) => update.run(kind, id, JSON.stringify(value))
    };
    const anchor = digest(operatorKey.export({ type: 'spki', format: 'der' }));

    function transact({ command, signature }) {
      requireRecord(command?.schema === COMMISSION_RECORD_SCHEMA && text(command?.action)
        && text(command?.actor) && text(command?.nonce) && command?.body && text(signature), 'Signed commission command required');
      const bytes = commissionCommandBytes(command);
      const signed = Buffer.from(signature, 'base64');
      requireRecord(signed.toString('base64') === signature, 'Invalid signature encoding');
      const id = digest(bytes);
      db.exec('BEGIN IMMEDIATE');
      try {
        const bound = records.get('system', 'operator');
        requireRecord(bound === null || bound === anchor, 'Operator trust anchor mismatch');
        const key = command.actor === 'operator' ? operatorKey : publicKey(lookup(records, 'actor', command.actor).pem);
        requireRecord(verify(null, bytes, key, signed), 'Commission command signature invalid');
        if (bound === null) records.add('system', 'operator', anchor);
        const prior = db.prepare('SELECT digest, result FROM commands WHERE actor = ? AND nonce = ?').get(command.actor, command.nonce);
        requireRecord(!prior || prior.digest === id, 'Nonce already used for a different command');
        // Reads that carry originals or report current permission always revalidate.
        const fresh = ['CHECK_USE', 'INSPECT_VERSION', 'INSPECT_RULING', 'INSPECT_CLAIM', 'INSPECT_EDITION', 'INSPECT_ATTEMPT', 'INSPECT_REPAIR_EFFORT'].includes(command.action);
        if (prior && command.action === 'READ_ORIGINAL') {
          const retained = JSON.parse(prior.result);
          const item = lookup(records, 'evidence', command.body.evidence_id);
          activeGrant(records, command.actor, 'OBSERVE', item.scope, new Date().toISOString());
          const original = lookup(records, 'bytes', item.byte_id);
          requireRecord(digest(Buffer.from(original, 'base64')) === item.byte_id, 'Evidence bytes fail verification');
          db.exec('COMMIT');
          return { ...retained, original_base64: original, replayed: true };
        }
        if (prior && !fresh) {
          requireRecord(command.action !== 'PREPARE_DESIGN', 'Use a fresh invocation to prepare writer input');
          db.exec('COMMIT');
          return {
            status: 'HISTORICAL_RECEIPT', replayed: true, authorizes_current_operation: false,
            historical_receipt: JSON.parse(prior.result)
          };
        }
        const sequence = db.prepare('SELECT COALESCE(MAX(sequence), 0) + 1 AS value FROM commands').get().value;
        const result = apply({ records, command, body: command.body, now: new Date().toISOString(), sequence });
        if (['CHECK_USE', 'PREPARE_DESIGN', 'MATERIALIZE'].includes(command.action)) {
          result.evaluated_action = command.action;
        }
        if (!fresh) {
          const { writer_sources, original_base64, ...retained } = result;
          db.prepare('INSERT INTO commands VALUES (?, ?, ?, ?, ?, ?)').run(
            sequence, command.actor, command.nonce, id, bytes.toString(), JSON.stringify(retained)
          );
        }
        db.exec('COMMIT');
        return result;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    }
    return { transact, close: () => db.close() };
  } catch (error) {
    db.close();
    throw error;
  }
}

export async function applyDollhouseCommissionCommand(envelope, store) {
  if (!envelope) return null;
  if (store) return store.transact(envelope);
  const directory = process.env.TD613_DOLLHOUSE_COMMISSION_DIRECTORY;
  const keyPath = process.env.TD613_DOLLHOUSE_OPERATOR_PUBLIC_KEY_FILE;
  requireRecord(directory && keyPath, 'Versioned commission requires trusted host custody configuration');
  const local = await openDollhouseCommissionStore({ directory, operatorPublicKey: readFileSync(keyPath, 'utf8') });
  try {
    return local.transact(envelope);
  } finally {
    local.close();
  }
}
