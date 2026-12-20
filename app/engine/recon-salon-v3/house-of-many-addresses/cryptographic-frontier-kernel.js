// TD613 · THOMA · Campaign I
// Executable six-formula laboratory and provenance-bound 2026 research kernel.
// These functions evaluate declared finite/controlled worlds. They do not claim
// to implement a general cryptanalytic attack against an external cryptosystem.

export const CAMPAIGN_I_SCHEMA='td613.hma.cryptographic-frontier-kernel/v1';

const freeze=value=>{
  if(Array.isArray(value))return Object.freeze(value.map(freeze));
  if(value instanceof Date || value instanceof RegExp || value instanceof Set || value instanceof Map) return Object.freeze(value);
  if(value&&typeof value==='object')return Object.freeze(Object.fromEntries(Object.entries(value).map(([k,v])=>[k,freeze(v)])));
  return value;
};

const finite=value=>{
  if (typeof value==='number') return Number.isFinite(value);
  if (typeof value==='string' && value.trim().length>0) return Number.isFinite(Number(value));
  return false;
};
const log2=value=>Math.log(Number(value))/Math.LN2;
const entropy=weights=>weights.reduce((sum,p)=>p>0?sum-p*log2(p):sum,0);
const canonicalSerialize=(value)=>{
  if (value===undefined) return 'U';
  if (value===null) return 'N';
  if (typeof value==='boolean') return value?'B:1':'B:0';
  if (typeof value==='bigint') return `Big:${value.toString()}`;
  if (typeof value==='number') {
    if (Number.isNaN(value)) return 'Num:NaN';
    if (Object.is(value,-0)) return 'Num:-0';
    if (!Number.isFinite(value)) return value>0?'Num:+Inf':'Num:-Inf';
    return `Num:${value}`;
  }
  if (typeof value==='string') return `Str:${JSON.stringify(value)}`;
  if (value instanceof Date) return `Date:${Number.isFinite(value.getTime())?value.toISOString():'Invalid'}`;
  if (value instanceof RegExp) return `Re:${value.source}/${value.flags}`;
  if (Array.isArray(value)) return `Arr:[${value.map((x)=>canonicalSerialize(x)).join(',')}]`;
  if (value instanceof Set) return `Set:[${[...value].map((x)=>canonicalSerialize(x)).sort().join(',')}]`;
  if (value instanceof Map) return `Map:[${[...value.entries()].map(([k,v])=>`[${canonicalSerialize(k)},${canonicalSerialize(v)}]`).sort().join(',')}]`;
  const keys=Object.keys(value).sort();
  return `Obj:{${keys.map((k)=>`${JSON.stringify(k)}:${canonicalSerialize(value[k])}`).join(',')}}`;
};

export const CAMPAIGN_I_REDPENS=freeze({
  R34:'Implement the six supplied cryptographic formulae as executable, typed security-game witnesses with explicit search domains, counterexamples, and refusal states.',
  R35:'Separate digest correspondence, artifact identity, and preimage recovery so no collision or matching digest silently supplies provenance.',
  R36:'Materialize the dual-use information boundary: compute finite-model H(S), H(S|O), and I(S;O), preserving both Alpha minimization and Beta maximization objectives.',
  R37:'Bind signature verification to authority provenance, message, key, and verification result; verification alone must not fabricate key recovery.',
  R38:'Represent contract/security policy as a reachability experiment with distinct defended-system invariant and encountered-system variation views.',
  R39:'Create a temporally versioned discovery-aware security ledger that preserves known attack cost, theoretical baseline, observation history, and confidence changes without retroactive rewriting.',
  R40:'Install the 2026 cryptographic frontier mini-corpus as a provenance-bound research kernel whose papers, formulas, executable witnesses, unverified claims, and composition warnings remain separately inspectable.',
});

export const CRYPTOGRAPHIC_FRONTIER_CORPUS_2026=freeze([
  {id:'CFK-01',title:'Post-AI Cryptography: Is Cryptographic Security Ready for AI-Driven Cryptanalysis?',
    authors:['Ruzbahani','Yazdinejad','Karimipour'],locator:'https://eprint.iacr.org/2026/3141',date:'2026-12',
    source_status:'PRIMARY_SOURCE_LOCATOR_VERIFIED',kernel_concepts:['cryptanalytic discovery gap','confidence premium','discovery-aware security level'],
    implementation:['DISCOVERY_AWARE_SECURITY_LEDGER','TEMPORAL_NON_RETROACTIVITY']},
  {id:'CFK-02',title:'Adaptive Leaky LWE and Its Security',authors:['Zhang','Esgin','Steinfeld'],
    locator:'https://eprint.iacr.org/2026/2837',date:'2026-11',source_status:'COMMISSION_SUPPLIED_PRIMARY_LOCATOR_NOT_INDEPENDENTLY_RETRIEVED',
    kernel_concepts:['adaptive leakage','joint transcript information'],implementation:['ADAPTIVE_INFORMATION_BOUNDARY']},
  {id:'CFK-03',title:'Leakage-Resilient Computation via Matrix Refreshing',authors:['Dziembowski','Faust'],
    locator:'https://eprint.iacr.org/2026/2741',alternate_locator:'https://arxiv.org/abs/2611.04876',date:'2026-11-03',
    source_status:'PRIMARY_METADATA_CORROBORATED',kernel_concepts:['continual leakage','matrix refreshing','statistical distance bound','Lean 4 formalization'],
    implementation:['CONTINUAL_LEAKAGE_BOUND','STATEFUL_TRANSCRIPT']},
  {id:'CFK-04',title:'Leakage-Resilient Incompressible Cryptography: Constructions and Barriers',authors:['Bhushan et al.'],
    locator:'https://eprint.iacr.org/2026/2461',date:'2026-10/11',source_status:'COMMISSION_SUPPLIED_PRIMARY_LOCATOR_NOT_INDEPENDENTLY_RETRIEVED',
    kernel_concepts:['joint-composition barriers','leakage resilience','incompressibility'],implementation:['COMPOSITION_NON_IMPLICATION']},
  {id:'CFK-05',title:'Public Key Encryption Secure Against Quantum Leakage',authors:['Cakan','Kitagawa','Nishimaki','Shingane','Yamakawa'],
    locator:'https://eprint.iacr.org/2026/1131',date:'2026-06/11',source_status:'COMMISSION_SUPPLIED_PRIMARY_LOCATOR_NOT_INDEPENDENTLY_RETRIEVED',
    kernel_concepts:['quantum auxiliary information','conditional quantum min-entropy','guessing probability'],implementation:['CONDITIONAL_MIN_ENTROPY_CALCULATOR']},
  {id:'CFK-06',title:'Pantomime: Constructive Leakage Proofs via Simulation',authors:['Webbers','Schenck','Wong','Sojakova','von Gleissenthall'],
    locator:'https://doi.org/10.1145/3808340',artifact_locator:'https://zenodo.org/records/19080639',date:'2026-06-08',
    source_status:'PEER_REVIEWED_PRIMARY_METADATA_AND_ARTIFACT_VERIFIED',kernel_concepts:['constructive leakage proof','executable simulator','real/simulated view correspondence'],
    implementation:['CONSTRUCTIVE_VIEW_SIMULATION']},
]);

/** Formula 1: H(x)=h. Exhaust a declared finite domain and return every preimage witness. */
export function evaluatePreimageSecurityGame({targetDigest,candidates=[],digestFn}={}){
  if(typeof digestFn!=='function')throw new TypeError('digestFn is required');
  if(targetDigest===undefined||!Array.isArray(candidates))throw new TypeError('targetDigest and finite candidates are required');
  const matches=candidates.filter(candidate=>String(digestFn(candidate))===String(targetDigest));
  return freeze({schema:CAMPAIGN_I_SCHEMA,formula:'H(x)=h',redpens:['R34','R35'],result_type:matches.length?'FINITE_PREIMAGE_WITNESS_FOUND':'FINITE_DOMAIN_EXHAUSTED_WITHOUT_PREIMAGE',
    target_digest:String(targetDigest),candidate_count:candidates.length,matches,search_domain:'DECLARED_FINITE_CANDIDATE_SET',
    universal_inversion_claim:false});
}

/** Formula 2: H(x)=H(x'), x!=x'. Collision evidence never becomes artifact identity by itself. */
export function evaluateCollisionIdentityGame({left,right,digestFn,independentIdentityEvidence=false}={}){
  if(typeof digestFn!=='function')throw new TypeError('digestFn is required');
  const leftDigest=String(digestFn(left)),rightDigest=String(digestFn(right));
  const distinct=canonicalSerialize(left)!==canonicalSerialize(right),collision=distinct&&leftDigest===rightDigest;
  return freeze({schema:CAMPAIGN_I_SCHEMA,formula:"H(x)=H(x'), x!=x'",redpens:['R34','R35'],
    result_type:collision?'COLLISION_WITNESSED':leftDigest===rightDigest?'SAME_INPUT_CORRESPONDENCE':'DIGESTS_DIFFER',
    distinct_inputs:distinct,digest_correspondence:leftDigest===rightDigest,collision,
    identity_established:Boolean(independentIdentityEvidence),identity_evidence_source:independentIdentityEvidence?'INDEPENDENT_EVIDENCE':'ABSENT',
    rule:'Digest correspondence and independently established artifact identity remain distinct predicates.'});
}

/** Formulae 3/4: exact entropy and information gain for an admitted finite distribution. */
export function evaluateDualInformationBoundary({prior=[],posterior=[]}={}){
  if(!prior.length||prior.length!==posterior.length||prior.some(x=>!finite(x)||Number(x)<0)||posterior.some(x=>!finite(x)||Number(x)<0))
    throw new TypeError('Prior and posterior must be equal-length non-negative finite distributions');
  const normalize=values=>{
    const nums=values.map(Number);
    const maxV=Math.max(...nums);
    if(!Number.isFinite(maxV)||maxV<=0)throw new RangeError('Distribution mass must be positive');
    const scaled=nums.map(x=>x/maxV);
    const total=scaled.reduce((a,b)=>a+b,0);
    if(!Number.isFinite(total)||total<=0)throw new RangeError('Distribution mass must be positive');
    return scaled.map(x=>x/total);
  };
  const p=normalize(prior),q=normalize(posterior),hPrior=entropy(p),hConditional=entropy(q);
  const rawDelta=hPrior-hConditional;
  const entropyDelta=Math.abs(rawDelta)<1e-12?0:rawDelta;
  const klDiv=q.reduce((sum,qi,i)=>qi>0?(p[i]>0?sum+qi*log2(qi/p[i]):Number.POSITIVE_INFINITY):sum,0);
  const infoGainNonNeg=Number.isFinite(klDiv)?Math.max(0,klDiv):klDiv;
  return freeze({schema:CAMPAIGN_I_SCHEMA,formulae:['H(S|O)<H(S)','I(S;O)=H(S)-H(S|O)'],redpens:['R34','R36'],
    result_type:entropyDelta>0?'OBSERVATION_REDUCED_FINITE_MODEL_UNCERTAINTY':entropyDelta===0?'NO_FINITE_MODEL_INFORMATION_GAIN':'POSTERIOR_ENTROPY_INCREASED',
    prior_entropy_bits:Number(hPrior.toFixed(12)),conditional_entropy_bits:Number(hConditional.toFixed(12)),
    posterior_entropy_reduction_bits:Number(entropyDelta.toFixed(12)),
    kl_divergence_bits:Number.isFinite(infoGainNonNeg)?Number(infoGainNonNeg.toFixed(12)):infoGainNonNeg,
    mutual_information_bits:Number(Math.max(0,entropyDelta).toFixed(12)),
    alpha:{objective:'MINIMIZE_UNINTENDED_DISCLOSURE',direction:'min I(S;O)'},
    beta:{objective:'MAXIMIZE_INVESTIGATIVE_INFORMATION',direction:'max I(S;O)'},
    claim_boundary:'Exact only for the admitted finite distributions; pointwise posterior entropy shifts can be negative while KL(q||p) and expected I(S;O) are non-negative.'});
}

/** Formula 5: Verify(pk,m,sigma)=1 with authority provenance kept separate. */
export function evaluateAuthorityVerificationGame({publicKey,message,signature,verified,authoritySource='UNKNOWN',recoveryEvidence=null}={}){
  const verification=Boolean(publicKey&&message!==undefined&&signature&&verified===true);
  const independentlyRecovered=verification&&authoritySource==='INDEPENDENTLY_RECOVERED'&&recoveryEvidence?.established===true;
  return freeze({schema:CAMPAIGN_I_SCHEMA,formula:'Verify(pk,m,sigma)=1',redpens:['R34','R37'],
    result_type:independentlyRecovered?'RECOVERED_AUTHORITY_SIGNATURE_VERIFIED':verification?'SIGNATURE_VERIFIED_AUTHORITY_ORIGIN_UNESTABLISHED':'SIGNATURE_NOT_VERIFIED',
    verified:verification,authority_source:authoritySource,independent_authority_established:independentlyRecovered,
    public_key:publicKey??null,
    message_commitment:message!==undefined?String(message):null,
    signature_bound:Boolean(signature),
    rule:'Signature verification establishes the supplied tuple; authority recovery requires separate provenance evidence.'});
}

/** Formula 6: finite reachability under one policy; preserve defensive and investigative interpretations. */
export function evaluatePolicyReachabilityGame({initialState,transitions=[],isForbidden=()=>false,systemRole='ENCOUNTERED_SYSTEM',maxSteps=4096}={}){
  if (systemRole!=='TD613_DEFENDED_SYSTEM' && systemRole!=='ENCOUNTERED_SYSTEM') {
    throw new RangeError('systemRole must be TD613_DEFENDED_SYSTEM or ENCOUNTERED_SYSTEM');
  }
  const stepCap=Number.isInteger(maxSteps)&&maxSteps>=1?maxSteps:0;
  const queue=[{state:initialState,path:[initialState]}],seen=new Set([canonicalSerialize(initialState)]);
  let witness=null,steps=0;
  while(queue.length&&!witness&&steps<stepCap){
    steps+=1;
    const current=queue.shift();
    if(isForbidden(current.state)){witness=current;break;}
    for(const transition of transitions){
      const next=transition(current.state);
      if(next===undefined||next===null)continue;
      const key=canonicalSerialize(next);
      if(!seen.has(key)){seen.add(key);queue.push({state:next,path:[...current.path,next]});}
    }
  }
  const reached=Boolean(witness),defended=systemRole==='TD613_DEFENDED_SYSTEM',exhausted=!reached&&(queue.length>0||stepCap===0);
  return freeze({schema:CAMPAIGN_I_SCHEMA,formula:'Reach(s0,pi) intersect S_forbidden != empty',redpens:['R34','R38'],
    result_type:reached?(defended?'TD613_INVARIANT_VIOLATION_WITNESSED':'ENCOUNTERED_RESTRICTION_VARIANT_WITNESSED'):exhausted?'BOUND_EXHAUSTED_INCONCLUSIVE':'FORBIDDEN_STATE_UNREACHABLE_IN_DECLARED_MODEL',
    system_role:systemRole,forbidden_reachable:reached,steps_explored:steps,bound_exhausted:exhausted,
    path:witness?.path||[],
    interpretation:defended?'A reachable forbidden state falsifies the declared TD613 invariant.':'A reachable restricted state supplies an encountered-system intervention witness.'});
}

export function evaluateDiscoveryAwareSecurity({knownAttackCost,optimalAttackCost,observedAt,predecessor=null}={}){
  if(!finite(knownAttackCost)||!finite(optimalAttackCost)||Number(knownAttackCost)<=0||Number(optimalAttackCost)<=0||!observedAt)
    throw new TypeError('Positive attack costs and observedAt are required');
  if(Number(knownAttackCost)<Number(optimalAttackCost))
    throw new RangeError('knownAttackCost cannot be strictly below optimalAttackCost');
  const observedStr=String(observedAt).trim();
  const isoStrict=/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2}))?$/;
  const observedMs=Date.parse(observedStr);
  if(!isoStrict.test(observedStr)||!Number.isFinite(observedMs))throw new TypeError('VALID_ISO_OBSERVED_AT_REQUIRED');
  if(predecessor){
    const predStr=String(predecessor.observed_at||'').trim();
    const predMs=Date.parse(predStr);
    if(!isoStrict.test(predStr)||!Number.isFinite(predMs)||observedMs<=predMs)throw new RangeError('DISCOVERY_LEDGER_TIME_MUST_ADVANCE');
  }
  const knownBits=log2(knownAttackCost),optimalBits=log2(optimalAttackCost),gap=Math.max(0,knownBits-optimalBits);
  return freeze({schema:CAMPAIGN_I_SCHEMA,redpen:'R39',result_type:'DISCOVERY_AWARE_SECURITY_SNAPSHOT',observed_at:observedStr,
    known_attack_cost:Number(knownAttackCost),optimal_attack_cost:Number(optimalAttackCost),known_security_bits:Number(knownBits.toFixed(12)),
    optimal_security_bits:Number(optimalBits.toFixed(12)),discovery_gap_bits:Number(gap.toFixed(12)),predecessor_observed_at:predecessor?.observed_at||null,
    non_retroactivity:'This snapshot records epistemic standing at observed_at; later discoveries append rather than rewrite it.'});
}

export function evaluateContinualLeakageBound({C,T,lambda,n}={}){
  if([C,T,lambda,n].some(x=>!finite(x))||Number(C)<0||Number(T)<0||Number(lambda)<0||Number(n)<=0)throw new TypeError('C,T,lambda,n require finite admissible values');
  const cNum=Number(C),tNum=Number(T),lNum=Number(lambda),nNum=Number(n);
  if(cNum===0||tNum===0){
    return freeze({schema:CAMPAIGN_I_SCHEMA,source:'CFK-03',formula:'C*T*2^(6*lambda-n/9)',result_type:'CONTINUAL_LEAKAGE_BOUND_EVALUATED',bound:0,
      log2_bound:-Infinity,probability_upper_bound:0,parameters:{C:cNum,T:tNum,lambda:lNum,n:nNum}});
  }
  const log2CT=log2(cNum)+log2(tNum);
  const exp=6*lNum-nNum/9;
  const log2Bound=log2CT+exp;
  const bound=log2Bound>=1024?Number.POSITIVE_INFINITY:(log2Bound<=-1074?Math.pow(2,log2Bound):Math.pow(2,log2Bound));
  return freeze({schema:CAMPAIGN_I_SCHEMA,source:'CFK-03',formula:'C*T*2^(6*lambda-n/9)',result_type:'CONTINUAL_LEAKAGE_BOUND_EVALUATED',
    bound:Number.isFinite(bound)?bound:Number.POSITIVE_INFINITY,
    log2_bound:Number.isFinite(log2Bound)?Number(log2Bound.toFixed(12)):log2Bound,
    probability_upper_bound:log2Bound>=0?1:Number.isFinite(bound)&&bound>0?Math.min(1,bound):Number(Math.pow(2,log2Bound)),
    parameters:{C:cNum,T:tNum,lambda:lNum,n:nNum}});
}

export function evaluateCompositionNonImplication({leakageSecure,incompressibleSecure,jointWitness}={}){
  const separate=leakageSecure===true&&incompressibleSecure===true,joint=separate&&jointWitness===true;
  return freeze({schema:CAMPAIGN_I_SCHEMA,source:'CFK-04',formula:'Security_L and Security_C does not imply Security_L,C',
    result_type:separate&&!joint?'JOINT_COMPOSITION_UNESTABLISHED':separate&&joint?'JOINT_COMPOSITION_SEPARATELY_WITNESSED':'COMPONENT_PREMISE_MISSING',
    component_guarantees_established:separate,joint_guarantee_established:joint});
}

export function evaluateConditionalMinEntropy({guessProbability}={}){
  if(!finite(guessProbability)||Number(guessProbability)<=0||Number(guessProbability)>1)throw new RangeError('guessProbability must lie in (0,1]');
  return freeze({schema:CAMPAIGN_I_SCHEMA,source:'CFK-05',formula:'H_min(S|E)=-log2 p_guess(S|E)',result_type:'CONDITIONAL_MIN_ENTROPY_EVALUATED',
    guess_probability:Number(guessProbability),conditional_min_entropy_bits:Number((-log2(guessProbability)).toFixed(12)),
    representation_scope:'Numerical classical guessing-probability interface; no quantum state simulation is claimed.'});
}

export function evaluateConstructiveSimulationWitness({realView=[],simulatedView=[],admittedInformation=[]}={}){
  const equal=canonicalSerialize(realView)===canonicalSerialize(simulatedView);
  return freeze({schema:CAMPAIGN_I_SCHEMA,source:'CFK-06',formula:'View_real approximately View_simulated',result_type:equal?'CONSTRUCTIVE_VIEW_WITNESS_MATCHED':'CONSTRUCTIVE_VIEW_WITNESS_DIVERGED',
    matched:equal,real_view:realView,simulated_view:simulatedView,admitted_information:admittedInformation,
    claim_boundary:'Exact equality for supplied finite traces; no whole-hardware leakage proof is inferred.'});
}

export function createFrontierResearchKernel({discoverySnapshots=[],formulaWitnesses=[],corpus=CRYPTOGRAPHIC_FRONTIER_CORPUS_2026}={}){
  const statuses=corpus.reduce((acc,item)=>{
    const k=String(item?.source_status||'UNKNOWN');
    acc[k]=(Object.hasOwn(acc,k)?acc[k]:0)+1;
    return acc;
  },Object.create(null));
  return freeze({schema:CAMPAIGN_I_SCHEMA,redpen:'R40',result_type:'PROVENANCE_BOUND_RESEARCH_KERNEL_READY',created_at:new Date().toISOString(),
    redpens:CAMPAIGN_I_REDPENS,corpus,source_status_counts:statuses,discovery_snapshots:discoverySnapshots,formula_witnesses:formulaWitnesses,
    claim_boundary:'Corpus inclusion supplies research inheritance and executable local models; it supplies zero independent replication of the papers or the external challenge.'});
}
