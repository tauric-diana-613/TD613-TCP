// Strict pre-disclosure subset. The historical CLI owns lifecycle and ten-axis scoring.
// Never normalize packet bytes during round trip. Independently pin both role keys.
import {sha256Hex,verifyCanonicalSignature,RECOVERY_MODES,OPERATION_CLASSES,RECONSTRUCTION_TARGETS,CLAIM_LADDER_RUNGS} from '../../reconstruction-lab/types-and-custody.js'
import {readJSON,exact,hex,same} from './contract.js'
import {check} from './field.js'
const base='td613.wild-field.reconstruction-lab.'
export const kitContract='a2942228a6173b9571ef8845ce883c1cc6e0c118c76c7a423ac3b37c02a2cc83'
export async function port(raw,trust){
  const a=readJSON(raw.admitted),p=readJSON(raw.portable),keys=readJSON(trust.keys)
  check(exact(a,'schema challenge_id state initial_estate current_estate is_demonstration_only blind_evidence_exhausted roles lawful_material_license target_property methodology_notes preregistered_thresholds external_witness_anchor commitments admitted_packet revealed_ground_truth revealed_parameters scoring_records terminal_reason trust_boundary_notice western_horizon_lock history')&&a.schema===base+'salon-packet/v1','Unsupported admission')
  check(exact(p,'schema challenge_id initial_estate is_demonstration_only target_property ground_truth_commitment parameters_commitment admitted_observation_digest admitted_packet')&&p.schema===base+'portable-salon-observation/v1','Unsupported portable format')
  const {challenge_id:id,external_witness_anchor:anchor,commitments:c}=a
  check(id===trust.id&&id&&id===p.challenge_id&&anchor.split('|')[0]==='epoch:EPOCH-01'&&anchor===trust.anchor,'Challenge or witness mismatch')
  check(a.state==='ADMITTED'&&a.revealed_ground_truth===null&&a.revealed_parameters===null&&!a.scoring_records.length&&!c.reconstructions.length&&!c.submission_digests.length&&a.terminal_reason===null,'Requires pristine admission')
  check(a.initial_estate==='DEMO_SYNTHETIC_WALKTHROUGH'&&a.current_estate===a.initial_estate&&a.is_demonstration_only===true&&a.blind_evidence_exhausted===true,'Only synthetic rehearsals are authorized')
  check(a.history.length===3&&a.history.every((e,i)=>e.seq===i+1&&e.state===['DRAFT','COMMITTED','ADMITTED'][i]&&Number.isFinite(Date.parse(e.timestamp_utc))&&(!i||Date.parse(e.timestamp_utc)>=Date.parse(a.history[i-1].timestamp_utc))),'Invalid local sequence')
  check(RECONSTRUCTION_TARGETS.includes(a.target_property)&&['initial_estate','is_demonstration_only','target_property','admitted_packet'].every(k=>same(a[k],p[k])),'Evidence mismatch')
  check(exact(p.admitted_packet,'observation_Z authorized_side_info_B')&&!/"[^"]*(?:ground_truth|private_key|opening_salt|answer_key)[^"]*"\s*:/i.test(JSON.stringify(p.admitted_packet)),'Possible contamination')
  const digest=await sha256Hex(p.admitted_packet)
  check(c.admitted_observation_digest===digest&&digest===p.admitted_observation_digest,'Digest mismatch')
  for(const [k,d] of [['ground_truth','GROUND_TRUTH'],['parameters','PARAMS']]){
    const v=c[k]
    check(same(v,p[k+'_commitment'])&&v.schema===base+'salted-commitment/v1'&&hex(v.digest)&&v.domain==='TD613:SALON:'+d+':V1'&&v.algorithm==='SHA-256-SALTED-DOMAIN-SEPARATED'&&v.unsalted_prohibited===true&&v.salt_bits===256,'Commitment mismatch')
  }
  const {custodian,aperture_controller:reader}=a.roles
  check(custodian===trust.custodian&&reader===trust.reader&&custodian!==reader&&c.authenticated_signatures.length===2,'Check fixed role identities')
  check(keys[custodian].x!==keys[reader].x,'Distinct signing keys required')
  for(const [role,domain,payload] of [[custodian,'CUSTODIAN_COMMIT',{challenge_id:id,ground_truth_digest:c.ground_truth.digest,parameters_digest:c.parameters.digest,external_witness_anchor:anchor}],[reader,'ADMIT_OBSERVATION',{challenge_id:id,admitted_observation_digest:digest}]]){
    const s=c.authenticated_signatures.find(x=>x.domain==='TD613:SALON:'+domain+':V1')
    check(s?.signer_id===role&&Object.hasOwn(keys,role)&&!keys[role].d&&(await verifyCanonicalSignature({publicKeyJwk:keys[role],signatureEnvelope:s,payload})).valid,'Untrusted or invalid role signature')
  }
  const bytes={admitted:await sha256Hex(raw.admitted),portable:await sha256Hex(raw.portable)}
  check(!trust.pinned||same(bytes,trust.pinned),'Witness bytes changed')
  return {adapter:'salon.epoch/2',id,digest,bytes,target:a.target_property,observation:p.admitted_packet,contract:kitContract,anchor,signature:true,independentChronology:false,blindCredit:0,raw:{admitted:raw.admitted,portable:raw.portable}}
}
export async function submission(bridge,raw){
  const s=readJSON(raw)
  if(s.schema===base+'reconstruction-receipt/v2'){
    const {receipt_sha256,...body}=s,e=s.admitted_evidence
    check(e.challenge_id===bridge.id&&e.admitted_observation_digest===bridge.digest&&s.target_property===bridge.target&&await sha256Hex(body)===receipt_sha256,'Unbound receipt')
    check(exact(e,'challenge_id admitted_observation_digest methodology_class candidate_pool_used')&&same(CLAIM_LADDER_RUNGS[s.claim_ladder.rung],s.claim_ladder)&&e.methodology_class===s.solver_family,'Unsupported receipt metadata')
    check(Object.values(RECOVERY_MODES).includes(s.recovery_mode)&&Object.values(OPERATION_CLASSES).includes(s.operation_class),'Unknown receipt method')
    return {raw,kind:'receipt',digest:receipt_sha256,identityVerified:false}
  }
  const allowed='_demo_notice solver_id methodology_class target_property operation_class recovery_mode candidate_pool_used candidate_reconstruction admissible_candidate_set posterior_distribution assumptions information_deficits claim_ladder_rung elapsed_ms model_usage limitations alternative_explanations uncertainty unsupported_portions context_bytes iteration_count'.split(' ')
  check(Object.keys(s).every(k=>allowed.includes(k))&&s.target_property===bridge.target&&typeof s.solver_id==='string'&&s.solver_id.trim()&&Object.values(RECOVERY_MODES).includes(s.recovery_mode)&&Object.values(OPERATION_CLASSES).includes(s.operation_class),'Unsupported external submission or evidence override')
  check(Number.isInteger(s.claim_ladder_rung)&&CLAIM_LADDER_RUNGS[s.claim_ladder_rung]&&(!['ABSTENTION','NON_IDENTIFIABLE','FAILURE'].includes(s.recovery_mode)||s.claim_ladder_rung===0)&&(s.recovery_mode!=='SET_VALUED_RECOVERY'||s.claim_ladder_rung<=2),'Claim would be changed by CLI')
  for(const k of ['assumptions','information_deficits','admissible_candidate_set','alternative_explanations','limitations','unsupported_portions'])check(!(k in s)||Array.isArray(s[k]),'Malformed '+k)
  if(s.posterior_distribution){
    const v=Object.values(s.posterior_distribution)
    check(v.every(x=>Number.isFinite(x)&&x>=0)&&Math.abs(v.reduce((x,y)=>x+y,0)-1)<1e-9,'Invalid probability mass')
  }
  return {raw,kind:'external',digest:await sha256Hex(raw),bound:await sha256Hex({bytes:bridge.bytes,contract:kitContract,raw})}
}
