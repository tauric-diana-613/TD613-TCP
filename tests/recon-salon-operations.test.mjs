import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash,randomBytes} from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import {readJSON,bind} from '../app/engine/recon-salon-v3/bell-archive/contract.js'
import {locatorPlan,acquirePublic,admit,trajectory} from '../app/engine/recon-salon-v3/bell-archive/archive.js'
import {deal,verifyDeal} from '../app/engine/recon-salon-v3/bell-archive/duet.js'
import {validate,inspect,sample,score,strategy,twins,publish,blind,reveal,closure,exposures} from '../app/engine/recon-salon-v3/bell-archive/foundry.js'
import {bench,restoreBench,originalCase,editionsCase,voyage,probe,world,makeCase} from '../app/engine/recon-salon-v3/bell-archive/voyage.js'
import {identity,fingerprint,offer,roster,move,accept,outcome,witness,anchor} from '../app/engine/recon-salon-v3/bell-archive/table.js'
import {tenHistoriesPreset,chamberVIICounterpartyXRayPreset,redactionStressTest,auditScenario,auditBuilderFadtHyperdoctrine,editionsToClockLadder,foundryToReleaseRows,observerToFoundryCase,auditCitogenesisSCC,runCasePinchAudit,runCaseStage5Forecast,buildAndAuditHarborCell,runTomographyPlanes,runHushAuditSuite,runHarborApertureRouting,runDualReceiverBeaconAudit,runPlane2AlgebraSuite,runSwordShieldAdjunctionAudit,auditSutureTensionAndRelational,mintS3BariumMeals,traceBariumMealLeak,auditAntiEquivalenceAndCodeSwitch,evaluateDisagreementTensor,runPlane1AcquisitionSuite,runPlane5AndEnglertSuite,auditIngestionFrictionAndMaskFatigue,compute24DSightSimilarity,runFullSightSettingCalibration,runMatchedOpenCandidateExperiment,runFrozenGeometryAndAchSuite,runFrozenRuptureAndLoomSuite,runFrozenV21Audit,verifyExternalSalonPacket,buildSampleVerifiedSalonPacket,compileStructuralCadenceProfile} from '../app/engine/recon-salon-v3/bell-archive/bridge.js'
import {TARGET_LLM_PROFILES,PROBE_LLM_MODES,decodeTD613Provenance,lockHumanAuthorshipAntecedent,verifyStage3RevealProof,inspectSpecimenForensics,comparePromptToOutput,parseUniversalSpecimenImport,parseFlexibleRecords,demoHarborRelayPracticeCase} from '../app/engine/recon-salon-v3/bell-archive/forensics.js'
import {calibrateSpyglassAperture,runLane1InputReconstruction,runLane2OutputReconstruction,runPostSelectionEraserLens,auditCounterpartyAperture} from '../app/engine/recon-salon-v3/observatory/aperture-dual-recon.js'
import {splitDigestCell32,reconstructDigestCell32,scanCorpusE6Triplets,evaluateMultiEpochMoireAndLoschmidt,evaluateG4G5CrossoverAndBAmplification,evaluateBeaconPhaseSwitchAndSurvival} from '../app/engine/recon-salon-v3/observatory/carbon-upgrades.js'
import {stressTestSafeHarborPacket,admitLoomChallengeForStressTest,emitLoomChallengeReturn,runLoomInstrumentBench,compileSymbioticMissionPacket,auditSymbioticReturnPacket,inspectPreEgressFirewall,exportSealedObservatoryCase,enforceOutwardReceiptBoundary,auditExportDisclosureQuotient,auditSerializedDisclosureQuotient,OUTWARD_RECEIPT_ENUMS,RECEIVER_CLASSES,OPERATOR_SESSION_GATE_HOOK,RESERVED_SUCCESSOR_MODALITY} from '../app/engine/recon-salon-v3/observatory/symbiotic-packets.js'
import {createCustodyLifecycle,isOwnedReconSalonStorageKey,clearScopedObservatoryStorage,scrubV21ChamberDom,auditResidualCustody} from '../app/engine/recon-salon-v3/observatory/custody-exit.js'
import {verifyFrozenMaterialBytes,verifyProvenanceArchiveBytes,VERIFICATION_STATES} from '../app/engine/recon-salon-v3/observatory/archive-identity.js'
import {expectedV2BadgeNumber,buildPacketAuthoritySurface} from '../app/safe-harbor/app/safe-harbor-authority-verifier.js'
import {buildV3Issuance,stableCanonicalJson} from '../app/safe-harbor/app/safe-harbor-stylometry-v3.js'
import {aiintSourceModel,compile as compileFusion,fuse as fuseModel} from '../app/engine/recon-salon-v3/bell-archive/fusion.js'
import {study as studyEstate} from '../app/engine/recon-salon-v3/bell-archive/archive.js'
import {harvestSpecimens,parseHarvestArgs} from '../scripts/recon-harvest.mjs'
import {observer} from '../app/engine/recon-salon-v3/bell-archive/inverse.js'
import {releaseSearch} from '../app/engine/recon-salon-v3/bell-archive/arena.js'
const answer=(set,confidence=80)=>({set,reason:'independent enumeration',confidence,method:'external'})
function observations(c,w,ids){
 const es=[]
 for(const id of ids)es.push(sample(c,es,id,w))
 return es
}
test('RS-R01 raw query, retrieval authorization, sensitive fields and artifact identity',async()=>{
 const url='https://example.org/d?edition=a%20b&flag&sig=%7e&utm_source=test#passage'
 const expected='https://example.org/d?edition=a%20b&flag&sig=%7e'
 assert.equal(locatorPlan(url).transformedLocator,expected)
 assert.equal(locatorPlan(url,false).retrievalLocator,url.split('#')[0])
 assert.equal(locatorPlan('https://EXAMPLE.org?q&q=&q=1&&gclid=t&k=%2f&').retrievalLocator,'https://example.org/?q&q=&q=1&&k=%2f&')
 for(const bad of ['https://example.org/%ZZ','//a','https://user@a.org','https://example.org/?api_key=x','https://localhost./a','https://0177.0.0.1/','https://a.internal/d'])assert.throws(()=>locatorPlan(bad))
 let n=0
 const get=(u,o)=>{n++;assert.equal(u,expected);assert.equal(o.credentials,'omit');return new Response('café',{headers:{'content-type':'text/plain'}})}
 await assert.rejects(acquirePublic(url,get,{public:true,locator:'https://example.org/other'}))
 assert.equal(n,0)
 const x=await acquirePublic(url,get,{public:true,locator:expected})
 assert.equal(x.requestedLocator,expected);assert.equal(x.submittedLocator,url)
 assert.equal(x.artifactDigest,createHash('sha256').update('café').digest('hex'))
 await assert.rejects(admit({...x,title:'copy',scope:'WWW',when:[1,2],requestedLocator:url}))
})
test('RS-R02 independent malformed openings, ambiguity, context and session substitutions',async()=>{
 const {publication:p,opening:o}=await deal('pilot',0,['plate'],2)
 assert.match(o.salt,/^[a-f0-9]{64}$/)
 for(const salt of ['',null,[],0,'f'.repeat(63),'A'.repeat(64),'ff'.repeat(33),randomBytes(32).toString('hex')])await assert.rejects(verifyDeal(p,{...o,salt}))
 await assert.rejects(verifyDeal(p,{...o,other:2}))
 await assert.rejects(verifyDeal({...p,session:'a'.repeat(64)},o))
 for(const raw of ['{"x":1,"x":2}','{"x":0,"\\u0078":1}','{"__proto__":0}','[1e999]'])assert.throws(()=>readJSON(raw))
 const c=originalCase(),pub=await publish(c,[sample(c,[],'pipe',1)],1)
 const forged={world:1,salt:''}
 assert(!JSON.stringify(pub.public).includes(pub.opening.salt))
 assert.deepEqual(blind(pub.public).ids,[1])
 assert.throws(()=>blind({...pub.public,answer:1}))
 await assert.rejects(reveal(pub.public,forged))
 assert.throws(()=>bind('foundry',pub.public.session,forged))
 await assert.rejects(reveal({...pub.public,session:p.session},pub.opening))
 await assert.rejects(reveal(pub.public,{...pub.opening,world:0}))
 assert(await reveal(pub.public,pub.opening))
})
test('Bounded author grammar rejects covert keys, cycles, impossible arithmetic and false copies',()=>{
 for(const change of [c=>c.truth=1,c=>c.worlds[0].secret=1,c=>c.probes[0].after='order',c=>c.probes[1].steps=[['js',0]],c=>c.probes[1].steps=[['mod',0]],c=>c.probes[1].steps=[['past',20]],c=>c.probes[1].quality='copy',c=>c.budget=21]){
   const q=originalCase();change(q);assert.throws(()=>validate(q))
 }
 const q=originalCase()
 assert.deepEqual(inspect(q,observations(q,0,['pipe'])).ids,[0,2,3])
 assert.throws(()=>inspect(q,[{id:'order',value:3}]))
 assert.deepEqual(inspect(q,observations(q,0,['pipe','order'])).ids,[0])
})
test('Counterworld counterexample and order-sensitive price',()=>{
 const c=makeCase('Three worlds','Two histories agree first.',3,['x','y'],[0,0,1].map((x,i)=>world('h'+i,[x,i])),[
 probe('zero','Reset','Fusion',0,[['mod',1]]),probe('one','Prime','Fusion',0,[['mod',1],['add',1]]),
 probe('gate','Gate','Observer',0,[['lag',0],['equal',2]],[],'zero')])
 const a=observations(c,2,['zero','one']),b=observations(c,2,['one','zero'])
 assert.deepEqual(inspect(c,a).ids,inspect(c,b).ids)
 assert.equal(strategy(c,a).worst,2);assert.equal(strategy(c,b).worst,3)
 assert.equal(strategy(c).worst,2)
 assert.equal(twins(c,inspect(c),0,2).price,3)
 assert.equal(twins(c,inspect(c),0,1),null)
 assert.deepEqual(closure(c,a)[0],{id:'gate',closed:false,diameter:1,separatedPairs:2,witness:[0,2],firstPairOnly:0})
})
test('Full support vs a lucky singleton, duplicate roots, quarantine and prospective replay',()=>{
 const c=voyage(1),events=observations(c,0,['stamp','print0','bell'])
 const s=inspect(c,events)
 assert.deepEqual(s.ids,[0,4]);assert.equal(s.frames[0].entropy,s.frames[1].entropy)
 const bad=score(c,events,answer([0],100),0)
 assert(bad.covered&&bad.overreach&&!bad.complete&&bad.brier===1)
 assert(score(c,events,answer([0,4]),0).complete)
 assert(score(c,events,answer([])).abstained)
 assert.deepEqual(score(c,events,answer([0,1,4])).unsupported,[1])
 const x=bench(c,events)
 assert.equal(x.series[1].root,'stamp')
 assert.deepEqual(inspect(c,events,1),inspect(c,events.slice(0,1)))
 assert.throws(()=>restoreBench({...x,standing:'empirical'}))
 const f=voyage(4),suspect=observations(f,0,['rumor'])
 assert.equal(inspect(f,suspect).ids.length,8)
 assert.throws(()=>inspect(f,[...suspect,...suspect]))
})
test('Every campaign, forecast, terminal set and acquisition is reachable in both budgets',()=>{
 for(let n=0;n<10;n++)for(const hard of [false,true]){
   const c=voyage(n,9,hard),plan=strategy(c)
   assert(plan.worst>=1)
   for(let w=0;w<c.worlds.length;w++){
     const es=[]
     let p=plan
     while(p.id){es.push(sample(c,es,p.id,w));p=strategy(c,es)}
     const s=inspect(c,es)
     assert(s.ids.includes(w)&&s.ids.length<=plan.worst)
   }
 }
 assert.equal(strategy(voyage(3)).id,'key')
 assert.equal(strategy(voyage(2)).worst,2)
})
test('Conditional release risk rises from zero to one bit, any omission protects the mark',()=>{
 const c=voyage(8)
 for(const p of c.probes){
   const first=c.probes.filter(x=>x.id!==p.id).map(x=>x.id)
   const ev=observations(c,2,first)
   assert.equal(exposures(c)[0].increment,0)
   assert.equal(exposures(c,ev)[0].increment,1)
   assert.equal(bench(c,ev).axes[0].uncertainty,1)
 }
})
test('Lexical replacement, shared templates, negative control, convergence, mixed descent and censoring',()=>{
 const c=editionsCase(['x=y+y.','x=y+y.','The hidden diary.','a=b+b. The hidden diary.'])
 assert(c.worlds.some(w=>w.edges.length===2))
 assert(c.worlds.every(w=>!w.name.includes('Via 2')))
 assert(c.worlds.some(w=>!w.edges.length))
 assert.equal(editionsCase(['z=y+x','a=b+b']).worlds.length,2)
 const q=trajectory([null,1,.3,.3,.3].map((closure,i)=>({op:[1,1],inst:[8,8],observation:[10+i,10+i],closure,condition:i===4?'shift':'direct'})))
 assert.equal(q[0].rupture,null);assert.equal(q[1].rupture,false);assert.equal(q[4].run,1)
})
for(let m=0;m<7;m++)test('Two keys · mode '+m+' · full phase order, stale, late, outsider, invalidation, dissent',async()=>{
 const keys=await Promise.all([identity(),identity(),identity()])
 const c=voyage(m===2?4:m===4?5:m===5?8:0)
 const es=observations(c,0,c.probes.slice(0,2).map(p=>p.id))
 const book=m===0?null:await publish(c,es,0)
 const reply=m===1?await publish(originalCase(),[{id:'pipe',value:1}],2):null
 const end=Date.now()+60000
 await assert.rejects(offer(keys[0],'A',m,1,book))
 const first=await offer(keys[0],'A',m,end,book),second=await offer(keys[1],'B',m,end,reply,first)
 const pins={A:await fingerprint(keys[0].pub),B:await fingerprint(keys[1].pub)}
 await assert.rejects(roster(first,second,{...pins,B:pins.A}))
 const r=await roster(first,second,pins)
 const answerFor=i=>({report:answer(m===0?i?[0,1]:[0,2]:m===1&&!i?[0,2,3]:inspect(c,es).ids),share:m===0?0:null})
 if(m===6){
   await assert.rejects(move(r,keys[0],[],'seal',answerFor(0)))
   await assert.rejects(anchor(r,await witness(keys[0],r.id),pins.A))
   r.witness=await anchor(r,await witness(keys[2],r.id),await fingerprint(keys[2].pub))
 }
 // Pre-disclosure invalidation is bound to the exact transcript prefix (not turn 0).
 const preSeal=await offer(keys[0],'A',m,end,book),preReply=await offer(keys[1],'B',m,end,reply,preSeal)
 const preRoster=await roster(preSeal,preReply,pins)
 if(m!==6){
   const abortAtStart=(await move(preRoster,keys[0],[],'invalidate','early abort')).packet
   const postSealLog=await accept(preRoster,[],(await move(preRoster,keys[0],[],'seal',answerFor(0))).packet)
   await assert.rejects(accept(preRoster,postSealLog,abortAtStart),/Wrong table or transcript/)
   const abortAfterOneSeal=(await move(preRoster,keys[1],postSealLog,'invalidate','custody withdrawal before disclose')).packet
   const withdrawnLog=await accept(preRoster,postSealLog,abortAfterOneSeal)
   assert.throws(()=>outcome(preRoster,withdrawnLog),/Incomplete or invalidated/)
 }
 // Turn-0 unbound pre-signed invalidate AND post-disclosure invalidate cannot retroactively erase a completed reveal.
 const turn0Abort=m===6?null:(await move(r,keys[0],[],'invalidate','sore-loser trap')).packet
 let log=[]
 const openings=[]
 for(const phase of ['seal','disclose','gold'])for(let i=0;i<2;i++){
   const val=phase==='seal'?answerFor(i):phase==='disclose'?openings[i]:(i?reply:book)?.opening??null
   const {packet,opening}=await move(r,keys[i],log,phase,val)
   if(opening)openings[i]=opening
   await assert.rejects(accept({...r,id:'other'},log,packet))
   log=await accept(r,log,packet)
   await assert.rejects(accept(r,log,packet))
   if(!i&&phase==='seal')await assert.rejects(move(r,keys[0],log,'disclose',opening))
   if(i&&phase==='seal'){
     await assert.rejects(move(r,keys[0],log,'disclose',{...openings[0],salt:''}))
     await assert.rejects(move(r,keys[0],log,'gold',book?.opening??null))
   }
 }
 const result=outcome(r,log)
 assert(result.marks.A.complete&&result.marks.B.complete)
 if(!m)assert.deepEqual(result.fusion,[0])
 assert.equal(result.blindCredit,0)
 for(const [i,reason] of ['agree','dissent'].entries())log=await accept(r,log,(await move(r,keys[i],log,'review',reason)).packet)
 assert.equal(log.length,8)
 if(turn0Abort)await assert.rejects(accept(r,log,turn0Abort),/Wrong table or transcript/)
 await assert.rejects(move(r,keys[1],log,'invalidate','compromised'),/Cannot retroactively invalidate after disclosure/)
 assert.equal(outcome(r,log).marks.A.complete,true)
 // ADJ-01: Expired Phase-1 deadlines must not destroy historical roster & log recovery ({live: false}).
 const pastEnd=Date.now()+2500
 const pA=await offer(keys[0],'A',m,pastEnd,book),pB=await offer(keys[1],'B',m,pastEnd,reply,pA)
 const pastR=await roster(pA,pB,pins)
 if(m===6)pastR.witness=await anchor(pastR,await witness(keys[2],pastR.id),await fingerprint(keys[2].pub))
 let pastLog=[]
 for(const s of ['A','B'])pastLog=await accept(pastR,pastLog,(await move(pastR,keys[s==='A'?0:1],pastLog,'seal',answerFor(s==='A'?0:1))).packet)
 const origNow=Date.now
 Date.now=()=>pastEnd+60000
 try{
   await assert.rejects(roster(pA,pB,pins),/Invalid or expired offer/)
   const recoveredR=await roster(pA,pB,pins,{live:false})
   if(m===6)recoveredR.witness=await anchor(recoveredR,pastR.witness.packet,pastR.witness.pin,{live:false})
   let replayed=[]
   for(const pkt of pastLog)replayed=await accept(recoveredR,replayed,pkt,{live:false})
   assert.equal(replayed.length,2)
 }finally{
   Date.now=origNow
 }
})

test('ADJ-05: foundry strategy() and twins() agree on quarantine isolation for suspect + lag probes',()=>{
 const c=makeCase('Quarantine gate','Suspect readings never prime lag',3,['x','y'],[world('w0',[0,0]),world('w1',[0,1]),world('w2',[1,0])],[
   probe('s','Spoofed probe','Observer',0,[['add',1]],[],'','suspect',1),
   probe('p','Trusted axis','Fusion',0,[['mod',2]],[],'','original',1),
   probe('g','Lag gate','Observer',1,[['lag',0],['equal',2]],[],'','original',1),
 ])
 assert.equal(twins(c,inspect(c),0,1),null)
 assert.equal(strategy(c).worst,2)
 assert.notEqual(strategy(c).id,'s')
})

test('Bridge latent armaments: AACP redaction audit, Scenario cuts/Byzantine/FADT trap, and cross-workbench compilers',async()=>{
 // 1. Ten-histories built-in preset + auditScenario FADT order-trap detection
 const th=tenHistoriesPreset()
 const auditTH=auditScenario(th,[],1)
 assert.ok(auditTH.hasLag&&auditTH.orderTrap?.detected===true)
 assert.equal(auditTH.orderTrap.solvableWorst,1)
 assert.equal(auditTH.orderTrap.collidedWorst,2)
 assert.ok(auditTH.cuts.length>=1&&auditTH.bases.length>=1)
 assert.ok(auditTH.byzantineCollision!==null&&auditTH.byzantineMargin<=0)

 // 2. Live AACP redaction stress test catches variable-renamed formula + span leakage
 const priv=[{title:'Internal Note',text:'Sector rotation follows a = b + b during night window.',when:[1,1],genre:'memo'}]
 const ctrl=[{title:'Stock Notice',text:'All departments must follow standard filing guidelines.',when:[0,0],genre:'memo'}]
 const leaky=await redactionStressTest(priv,'Internal audit confirmed x = y + y during night window.',ctrl)
 assert.equal(leaky.exposureLevel,'HIGH')
 assert.ok(leaky.leakingMotifs.some(m=>m.motif.startsWith('formula ')))
 const clean=await redactionStressTest(priv,'Quarterly weather remained mild across inland basins.',ctrl)
 assert.equal(clean.exposureLevel,'UNLINKED_WITHIN_VOCABULARY')

 // 3. Editions -> Clock ladder & Foundry -> Release Firewall & Observer -> Foundry compilers
 const ladder=editionsToClockLadder([{scope:'PRIVATE',when:[1,3],genre:'memo'},{scope:'WWW',when:[4,8],genre:'memo'}])
 assert.equal(trajectory(ladder).length,2)
 const rel=foundryToReleaseRows(voyage(8),0,1)
 const rs=releaseSearch(rel.training,rel.held,2)
 assert.ok(rs.results.length>0)
 const fit=observer([0,1,2].map(x=>({x,prev:0,clock:0,sensor:0,y:1e-5*x})),[{x:3,prev:0,clock:0,sensor:0}],1e-8,1e-8)
 const obsCase=observerToFoundryCase(fit,[{x:3,prev:0,clock:0,sensor:0}])
 assert.ok(obsCase.worlds.length>=2&&obsCase.probes.length===1)
})

test('Surface PUA/SAC/SHI# decoder parses format strictly as UNVERIFIED_SURFACE_MARKER_ONLY without fake custody upgrades',()=>{
 const demo=demoHarborRelayPracticeCase()
 assert.equal(demo.manifestly_fictional,true)
 assert.ok(demo.specimens.length>=4)

 const f=inspectSpecimenForensics(demo.specimens[0].text,demo.specimens[0].title)
 assert.equal(f.provenance.status,'ABSENT')
 assert.ok(f.stylometry.wordCount>=15&&f.stylometry.signatureCount>=15)

 // Synthetic surface strings decode cleanly ONLY as unverified surface strings (no external verification credit)
 const entrantA=decodeTD613Provenance('\u{10D613} Khona\u200Clit-po TD613-Binding:#AAAA111/SAC[TESTRING01] SHI#:TD613-SH-AAAA111-A1B2C3D4')
 assert.equal(entrantA.status,'UNVERIFIED_SURFACE_MARKER_ONLY')
 assert.equal(entrantA.cryptographicReplayVerified,false)
 assert.equal(entrantA.shisFound,1)
 assert.equal(entrantA.bindingsFound,1)

 // Hostile unrecognized custody JSON must fail closed with UNSUPPORTED_CUSTODY_JSON
 assert.throws(()=>parseUniversalSpecimenImport(JSON.stringify({schema:'unknown.custody.v99',payload:'secret'}),'custody.json'),/UNSUPPORTED_CUSTODY_JSON/)
})

test('Universal importer handles ChatGPT, Claude/OpenAI chat JSON, CSV, Beacon JSONL, and Markdown frontmatter',()=>{
 const gpt=parseUniversalSpecimenImport(JSON.stringify({title:'Audit Chat',mapping:{n1:{message:{author:{role:'user'},create_time:1,content:{parts:['Secret prompt x = y + y']}}},n2:{message:{author:{role:'assistant'},create_time:2,content:{parts:['Rewritten output summary']}}}}}),'conversations.json')
 assert.equal(gpt.format,'chatgpt-transcript')
 assert.equal(gpt.items.length,2)
 assert.equal(gpt.items[0].scope,'PRIVATE')
 assert.equal(gpt.items[1].scope,'WWW')

 const claude=parseUniversalSpecimenImport(JSON.stringify({chat_messages:[{sender:'human',text:'Private input'},{sender:'assistant',text:'Public reply'}]}),'claude.json')
 assert.equal(claude.format,'chat-json')
 assert.equal(claude.items.length,2)

 const md=parseUniversalSpecimenImport('---\ntitle: Public Memo\nscope: WWW\n---\nBody text here.','note.md')
 assert.equal(md.items[0].title,'Public Memo')
 assert.equal(md.items[0].scope,'WWW')

 const jnl=parseUniversalSpecimenImport('{"title":"Row 1","closure":0.25,"when":[1,2]}\n{"title":"Row 2","closure":null,"when":[3,4]}','timeline.jsonl')
 assert.equal(jnl.format,'beacon-timeline')
 assert.equal(jnl.routeTo,'beacon')
 assert.equal(jnl.rows.length,2)

 const recs=parseFlexibleRecords('x,prev,clock,sensor,y\n1,0,1,0,2\n2,1,2,0,4')
 assert.equal(recs.length,2)
 assert.equal(recs[1].y,4)

 const demo=demoHarborRelayPracticeCase()
 const leak=comparePromptToOutput(demo.specimens.slice(0,2),demo.maskedCandidateDraft,demo.specimens.slice(4))
 assert.ok(leak.perSource.some(s=>s.sharedFormulas.length>=1))
})

test('Real Hush 5-engine suite, Harbor/Aperture routing, Honest Clocks, Planes 1-4, Fusion, and CLI harvester JSONL',async()=>{
 const demo=demoHarborRelayPracticeCase()
 const hu=await runHushAuditSuite({sourceText:demo.specimens[0].text,candidateText:demo.maskedCandidateDraft})
 assert.ok(hu.lockbox.lockedCount>=1)
 assert.ok(hu.vectorHighlights.genericAiBaselineDistance>=0)

 // Undeclared clocks must NEVER fabricate closure=0.5/0.35 — must emit CLOSURE_UNDECLARED!
 const undeclaredLadder=editionsToClockLadder([{scope:'PRIVATE',when:[1,3],genre:'memo'},{scope:'WWW',when:[4,8],genre:'memo'}])
 assert.equal(undeclaredLadder[0].closure,null)
 assert.equal(undeclaredLadder[1].closure,null)
 const drUndeclared=runDualReceiverBeaconAudit(trajectory(undeclaredLadder))
 assert.equal(drUndeclared.regime,'CLOSURE_UNDECLARED')

 // Explicitly declared trajectory triggers dual-receiver beacon
 const traj=[{rupture:true,beacon:true,zone:false,run:3,pi:[4,5],closure:0.35}]
 const ha=runHarborApertureRouting(traj,demo.maskedCandidateDraft)
 assert.equal(ha.apertureVersion,'v3.3-alpha')
 assert.ok(['mirror.off','receipt.capture','provenance.seal'].includes(ha.harborFunction))
 const dr=runDualReceiverBeaconAudit(traj)
 assert.equal(dr.flags.nonEquivalenceWitness,true)
 assert.ok(dr.probabilities.pMorpheusFirst>0.5)

 const p2=await runPlane2AlgebraSuite({metricMode:'PELL_LOWER_17_38',basisKind:'PARITY_GRADED',mahlerPreset:'SALEM_R6_NEGATED'})
 assert.equal(p2.k1.rational_projection_closure.matches_canonical_T2_identically,true)
 assert.equal(p2.mahler.verdict,'CERTIFIED_BELOW_PHI_VIOLATION')
 assert.equal(p2.mobius.relational_mobius_exact,'4')

 const adj=await runSwordShieldAdjunctionAudit('G4_X_G5_PINCH')
 assert.deepEqual(adj.existsQ,['cA','cB'])
 assert.deepEqual(adj.forallQ,[])
 assert.equal(adj.fourCoordinates.boolean_compatibility.is_weakly_cartesian,true)

 const p3=await runTomographyPlanes('FOUR_WAY_SPIRAL')
 assert.equal(p3.scored.passed_strict_mechanism_set_and_abstention,true)

 const cell1=await buildAndAuditHarborCell('ab12',{corruptNodes:[3]})
 assert.equal(cell1.decoded.identified_corrupted_node,3)
 const cell2=await buildAndAuditHarborCell('ab12',{corruptNodes:[1,4]})
 assert.equal(cell2.decoded.status,'MULTI_ERROR_DETECTED_HOLD')
 assert.equal(cell2.decoded.recovered_secret,null)

 const st5=await runCaseStage5Forecast(traj)
 assert.ok(st5.stage5.four_non_fungible_coordinates.cryptographic_contestability>=0.9)

 const admittedDocs=[]
 for(const sp of demo.specimens)admittedDocs.push({...await admit(sp),control:sp.control})
 const cito=await auditCitogenesisSCC(studyEstate(admittedDocs,'COMPARE',admittedDocs.length))
 assert.ok(cito.rawCount>=4&&cito.nEff>=1)
 const pinch=await runCasePinchAudit(admittedDocs.filter(d=>!d.control),demo.maskedCandidateDraft,admittedDocs.filter(d=>d.control))
 assert.ok(pinch.marginalFibers.length>=2)

 const fm=compileFusion(aiintSourceModel())
 const fs=fuseModel(fm,[{id:'r0',sequence:0,key:'primary_feed',value:'1',source:'drift',parents:[]},{id:'r1',sequence:1,key:'echo_reprint',value:'1',source:'DRIFT!',parents:[]}])
 assert.equal(fs.roots.length,1)

 const parsedArgs=parseHarvestArgs(['--url','https://example.org/pub?utm_source=x#top','--beacon-jsonl','b.jsonl','--moire-jsonl','m.jsonl','-o','out.json'])
 assert.equal(parsedArgs.beaconJsonl,'b.jsonl')
 assert.equal(parsedArgs.moireJsonl,'m.jsonl')
 const harvested=await harvestSpecimens(parsedArgs,async(u)=>{
   assert.equal(u,'https://example.org/pub')
   return new Response('<html><body><p>Public disclosure note with x = y + y.</p></body></html>',{headers:{'content-type':'text/html'}})
 })
 assert.equal(harvested.count,1)
 assert.equal(harvested.observations[0].scope,'WWW')
})

test('Unified Spine Cutover & FADT Adapter Fixes: Pre-Transform Lock, Suture Tension, Barium Meals, Planes 1 & 5, FADT Search Bounds',async()=>{
 const demo=demoHarborRelayPracticeCase()

 // Pre-Transform Lock never stores rawText inside publicSeal or privateRevealProof; explicit suppliedRawText required
 const lock=await lockHumanAuthorshipAntecedent({title:demo.specimens[0].title,rawText:demo.specimens[0].text})
 assert.equal('rawText' in lock.publicSeal,false)
 assert.equal('rawText' in lock.privateRevealProof,false)
 const verOk=await verifyStage3RevealProof(lock.publicSeal,lock.privateRevealProof,demo.specimens[0].text)
 assert.equal(verOk.verified,true)
 const verBad=await verifyStage3RevealProof(lock.publicSeal,lock.privateRevealProof,'tampered text')
 assert.equal(verBad.verified,false)

 // Suture Tension & S3 Barium Meals
 const sut=auditSutureTensionAndRelational(demo.specimens[0].text,demo.maskedCandidateDraft,[demo.specimens[4].text])
 assert.ok(Number.isFinite(sut.sutureTension)&&sut.deltaIPromptBits>=0)
 const meals=mintS3BariumMeals(demo.specimens[0].text,4)
 assert.equal(meals.length,4)
 const traced=traceBariumMealLeak(meals,'External note stated that gate assembly 4B obstructed pressure surge 9A right before stabilization.')
 assert.equal(traced.attributedRecipient,'Recipient_Alpha')

 // Anti-Equivalence & Disagreement Tensor
 const anti=auditAntiEquivalenceAndCodeSwitch('frfr rn: delay is rupture and operahouse equals opera.')
 assert.equal(anti.antiEquivalencePassed,false)
 assert.equal(anti.collapsedPairs.length,2)
 const coverUp=evaluateDisagreementTensor({recordClosure:0.9,testimonyOpen:0.85,behaviorDivergence:0.8})
 assert.equal(coverUp.classification,'COVER_UP_LEDGER')

 // Plane 1 & Plane 5 + FADT UNSUPPORTED_SEARCH_SIZE honesty (>8 axes)
 const p1=await runPlane1AcquisitionSuite({deEclipseMode:'CLAIM05_POSITIVE',glsRegime:'SQUARE_INVARIANT'})
 assert.ok(p1.whitening.candidate.amplification_factor>70)
 assert.equal(p1.obj01.global_vs_copt_divergence,true)
 const p5=await runPlane5AndEnglertSuite({visibilityV:0.68,distinguishabilityD:0.62})
 assert.equal(p5.p044.kernel_invariant,true)
 assert.equal(p5.englert.withinWaveParticleBound,true)

 const ch7=chamberVIICounterpartyXRayPreset()
 const fadtBool=auditBuilderFadtHyperdoctrine(ch7,0,{quantale:'BOOLEAN',wPlus:1,wMinus:2})
 assert.equal(fadtBool.recovery.status,'RESTORING_COORDINATE_EXTENSION_FOUND')
 // 9-axis case must NOT silently slice axes.slice(0, 8)
 const axes9=Array.from({length:9},(_,i)=>`ax${i}`)
 const wideCase=makeCase('Wide 9-Axis','Tests honest search limit',2,axes9,[world('A',[0,0,0,0,0,0,0,0,0]),world('B',[1,0,0,0,0,0,0,0,0])],[probe('p0','P0','Fusion',0,[['mod',2]],['0','1'])])
 const wideFadt=auditBuilderFadtHyperdoctrine(wideCase,0)
 assert.equal(wideFadt.recovery.status,'UNSUPPORTED_SEARCH_SIZE')

 // S4 Ingestion Friction + Mask Fatigue
 const fric=await auditIngestionFrictionAndMaskFatigue(demo.specimens,demo.specimens[0])
 assert.ok(fric.friction&&fric.maskFatigue.specimenCount>=2)

 const samplePkt=await buildSampleVerifiedSalonPacket()
 const ver=await verifyExternalSalonPacket(samplePkt.packet,{groundTruthSaltHex:samplePkt.groundTruthSaltHex,parametersSaltHex:samplePkt.parametersSaltHex,requireArchived:true})
 assert.equal(ver.structure.valid,true)
 assert.equal(ver.integrity.valid,true)
 const ga=await runFrozenGeometryAndAchSuite()
 assert.equal(ga.contraction.contraction_does_not_entail_erasure_proven,true)
 const rl=await runFrozenRuptureAndLoomSuite()
 assert.equal(rl.loomAudit.loom_ceiling_preserved?.golden_egg,'UNEARNED')
})

test('Observatory Core Engines: Aperture Dual-Recon, 32B U_{3,6} Cell, Corpus E6 Triplets, Multi-Epoch Moire, & Symbiotic Packets',async()=>{
 const demo=demoHarborRelayPracticeCase()

 // 1. Aperture fail-closed UNDECLARED_OPERATOR_GEOMETRY & WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED
 const unc=calibrateSpyglassAperture({uncertaintyStatus:'UNDECLARED'})
 assert.equal(unc.statusBadge,'UNDECLARED_OPERATOR_GEOMETRY')
 assert.equal(unc.classification_replay_stability,'WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED')
 assert.equal(unc.empirical_replication_count,0)

 const cleanAp=calibrateSpyglassAperture({
   currentOperator:[[1,0,0],[0,1,0],[0,0,1]],
   uncertaintyStatus:'VALID_DECLARED',
   covarianceSpace:'OBSERVATION_NOISE',
   observationNoiseCovariance:[[1,0.2,0],[0.2,1,0],[0,0,1]],
 })
 assert.equal(cleanAp.svd.rank,3)

 // 2. Lane 1 vs Lane 2 Dual Reconstruction + Quantum Eraser + Counterparty Aperture
 const l1=await runLane1InputReconstruction({
   targetText:demo.specimens[3].text,
   baselineDocs:demo.specimens.slice(0,2),
   controlDocs:demo.specimens.slice(4),
 })
 assert.equal(l1.observedEchoCredit,0)
 assert.equal(l1.def08Standing,'HYPOTHESIS_CANDIDATE_ONLY_NOT_IDENTITY_PROOF')
 assert.equal(l1.sightVector.dimension,24)

 const l2=await runLane2OutputReconstruction()
 assert.ok(l2.survivingClassCount>=1)
 assert.equal(l2.blindTomography.passedStrict,true)

 const qe=runPostSelectionEraserLens({docs:demo.specimens,partitionField:'genre'})
 assert.ok(qe.fiberCount>=2)

 const cp=auditCounterpartyAperture({queryRows:[[1,0,0,0],[0,1,0,0]],uncertaintyStatus:'VALID_DECLARED',covarianceSpace:'UNIT_ISOTROPIC_DECLARED'})
 assert.equal(cp.rank,2)
 assert.equal(cp.remainingNullity,2)

 // 3. Honest N=1 Structural Cadence Profile (stdVector === null, UNDECLARED)
 const cad1=compileStructuralCadenceProfile({docs:[demo.specimens[0]]})
 assert.equal(cad1.profileStrength,'SINGLE_SPECIMEN_UNDECLARED_SPREAD')
 assert.equal(cad1.uncertainty_status,'UNDECLARED')
 assert.equal(cad1.stdVector,null)

 // 4. Carbon Upgrade #1 (32-Byte U_{3,6} Cell) + #2 (E6 Triplets) + #3 (Multi-Epoch Moire) + Quote 4 Beacon/Shield
 const digest='a1b2c3d4e5f60718293a4b5c6d7e8f90112233445566778899aabbccddeeff00'
 const cell32=splitDigestCell32(digest,{scheme:'U36_F257'})
 const dec1=await reconstructDigestCell32({scheme:'U36_F257',nodeShares:cell32.nodeShares,corruptNodes:[2],expectedDigestHex:digest})
 assert.equal(dec1.overallStatus,'SINGLE_ERROR_CORRECTED_FULL_32B_DIGEST')
 assert.equal(dec1.exactDigestMatch,true)
 const dec2=await reconstructDigestCell32({scheme:'U36_F257',nodeShares:cell32.nodeShares,corruptNodes:[0,4],expectedDigestHex:digest})
 assert.equal(dec2.overallStatus,'MULTI_ERROR_DETECTED_HOLD')
 assert.equal(dec2.recoveredDigestHex,null)
 assert.equal(dec2.silentFramingPrevented,true)

 const e6=await scanCorpusE6Triplets([
   {title:'Step1',text:'Valve4 triggered Surge9 in ChannelA.',control:false},
   {title:'Step2',text:'Surge9 delayed Sensor7 during Cycle2.',control:false},
 ])
 assert.ok(e6.specimenCount===2)

 const moire=await evaluateMultiEpochMoireAndLoschmidt({mode:'SYNTHETIC_PRACTICE'})
 assert.equal(moire.epochCount,4)
 assert.equal(moire.anyEnglertViolation,false)
 assert.equal(moire.traceOrigin,'SYNTHETIC_PRACTICE_FIXTURE')

 const bcn=await evaluateBeaconPhaseSwitchAndSurvival({docs:demo.specimens,declaredHarms:['CHRONOLOGICAL_OBLIVION']})
 assert.equal(bcn.clockStatus,'CLOSURE_UNDECLARED')
 assert.equal(bcn.survivalProfile.retrievability,0.8)

 const shld=await evaluateG4G5CrossoverAndBAmplification({docs:demo.specimens,candidateText:demo.maskedCandidateDraft,sideInfoB:{genre:'masked-output'}})
 assert.equal(shld.benchmarkContrast.controlledSingleTurnRate,0.9787)
 assert.equal(shld.benchmarkContrast.controlledAdversarialCrossoverRate,0)

 // 5. Symbiotic Packets + Pre-Egress OPSEC Firewall + Sealed Export raw_text_exported=false
 const shTest=await stressTestSafeHarborPacket({schema_version:'td613.safe-harbor.packet/v1',raw_text_exported:false,issuance:{badge_number:null}})
 assert.equal(shTest.rawTextExported,false)
 assert.equal(shTest.safeForPublicReplay,false)
 assert.equal(shTest.prerequisites.hashReplay,'unavailable')
 assert.equal(shTest.prerequisites.v2Replay,'unavailable')
 const bench=runLoomInstrumentBench()
 assert.equal(bench.benchCount,7)
 const loomAdm=admitLoomChallengeForStressTest({schema:'td613.loom.receiver-challenge/v0.1',challenge_id:'c1',unit_id:'u1',prompt:'Review'})
 assert.equal(loomAdm.liveHeadAdvanced,false)
 const loomRet=await emitLoomChallengeReturn({challengePacket:{challenge_id:'c1',unit_id:'u1'},candidateSummary:'Causal structure recovered cleanly.'})
 assert.equal(loomRet.live_head_advanced,false)
 const mission=await compileSymbioticMissionPacket({taskSummary:'Compare invariants safely',cadenceProfile:cad1})
 assert.equal(mission.blocked,false)
 assert.equal(mission.outgoingContract.instruction_contract.raw_prompt_exported,false)
 const retAudit=await auditSymbioticReturnPacket({outboundContract:mission.outgoingContract,providerLog:{provider_log_id:'p1',raw_response_included:false},returnText:'Safe reply',sourceDocs:demo.specimens})
 assert.equal(retAudit.hasRawLeak,false)
 const fwBlocked=await inspectPreEgressFirewall({mode:'byok_cloud_gated',endpointUrl:'https://api.example.com/v1',apiKeyPresent:true,payloadText:demo.specimens[0].text,privateDocs:demo.specimens})
 assert.equal(fwBlocked.allowed,false)
 assert.equal(fwBlocked.advisoryInspection.passed,false)
 assert.equal(fwBlocked.operatorAuthorization.gateHookMode,'STAGED_POST_CI_NOT_ACTIVE')
 const sealedOverlap=await exportSealedObservatoryCase({docs:demo.specimens,lane1:l1,lane2:l2,beacon:bcn,shield:shld})
 assert.equal(sealedOverlap.blocked,true)
 assert.ok(sealedOverlap.compositional_audit.violationCategories.includes('RAW_PRIVATE_SPAN'))

 const l1Clean=await runLane1InputReconstruction({targetText:demo.specimens[2].text,baselineDocs:[],controlDocs:[]})
 const sealedClean=await exportSealedObservatoryCase({docs:[demo.specimens[2]],lane1:l1Clean,lane2:l2,beacon:bcn,shield:shld})
 assert.equal(sealedClean.blocked,false)
 assert.equal(sealedClean.raw_text_exported,false)
 assert.equal(sealedClean.classification_replay_stability,'WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED')
})

test('RS-1861-R01 to R06 & Native FADT Restitution: compositional non-disclosure, firewall boundary separation, typed missingness/chronology, replay prerequisites, 32B claim discipline, & scoped exit',async()=>{
 // RS-1861-R01 + Section III: Synthetic protected marker blocked across complete serialized outputs (metadata, title, id, causal_edges, nested receipts)
 const marker='SYNTH_PROTECTED_ALPHA_91'
 const leakDocs=[{id:`id-${marker}`,title:`Title ${marker}`,scope:'PRIVATE',genre:'note',text:`Secret ${marker} drove Valve 9Z.`,control:false}]
 const sealedLeak=await exportSealedObservatoryCase({
   caseTitle:`Case ${marker}`,
   docs:leakDocs,
   lane1:{observedEchoCredit:0,topJRel:0.9,chiPhase14:0.4,sutureTension:-0.5,causalEdges:[`${marker} -> Valve_9Z`],formulaSkeletons:['x = y'],extraMetadata:{nested:`trace ${marker}`}},
   includeRawText:false,
   receiverClass:RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,
   protectedMarkers:[marker],
 })
 assert.equal(sealedLeak.blocked,true)
 assert.equal(sealedLeak.export_allowed,false)
 assert.equal(sealedLeak.status,'BLOCKED_COMPOSITIONAL_DISCLOSURE')
 assert.equal(JSON.stringify(sealedLeak).includes(marker),false)
 assert.ok(sealedLeak.compositional_audit.violationPaths.some(p=>p.includes('case_title')||p.includes('causal_edges')||p.includes('specimens')))

 const missionLeak=await compileSymbioticMissionPacket({
   taskSummary:'Compare topology safely',
   lane1Summary:{causalEdges:[`${marker} -[caused]-> outage`],formulaSkeletons:['z = q']},
   protectedMarkers:[marker],
   privateDocs:leakDocs,
 })
 assert.equal(missionLeak.blocked,true)
 assert.equal(missionLeak.outgoingContract,null)
 assert.equal(JSON.stringify(missionLeak).includes(marker),false)

 // Contradictory export contract (raw text requested on public receiver) fails closed
 const contra=await exportSealedObservatoryCase({docs:[{title:'Clean',scope:'WWW',text:'Benign observation.'}],includeRawText:true,receiverClass:RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT})
 assert.equal(contra.blocked,true)
 assert.equal(contra.status,'BLOCKED_CONTRADICTORY_EXPORT_CONTRACT')

 // Section III Native FADT collision resolution witness
 const fadtRes=auditExportDisclosureQuotient()
 assert.equal(fadtRes.disposition_before_repair,'PROJECTION_ERASES_TARGET')
 assert.equal(fadtRes.condition_required,true)
 assert.equal(fadtRes.observed_fibers,1)
 assert.equal(fadtRes.colliding_fibers_before_repair,1)
 assert.equal(fadtRes.external_export_occurrence,'UNKNOWN')
 assert.equal(fadtRes.independent_empirical_replication_credit,0)
 assert.equal(fadtRes.resolved,true)

 // RS-1861-R02: Short/mid-string protected marker blocked by firewall + 3 separated layers + gate staged
 const shortPriv=[{title:'Short',scope:'PRIVATE',text:'Token MID_SECRET_CANARY inside brief note.'}]
 const fwMidLeak=await inspectPreEgressFirewall({
   mode:'sealed_mission_packet',
   payloadText:'Outward note referencing MID_SECRET_CANARY cleanly.',
   privateDocs:shortPriv,
   protectedMarkers:['MID_SECRET_CANARY'],
 })
 assert.equal(fwMidLeak.allowed,false)
 assert.equal(fwMidLeak.advisoryInspection.passed,false)
 assert.equal(fwMidLeak.enforcedEgressRestriction.networkDispatchPermitted,false)
 assert.equal(fwMidLeak.operatorAuthorization.gateHookMode,'STAGED_POST_CI_NOT_ACTIVE')
 assert.equal(fwMidLeak.operatorAuthorization.gateActive,false)
 assert.equal(OPERATOR_SESSION_GATE_HOOK.mode,'STAGED_POST_CI_NOT_ACTIVE')

 const fwCleanLocal=await inspectPreEgressFirewall({mode:'localhost_relay',endpointUrl:'http://127.0.0.1:11434/v1/chat',payloadText:'{"ok":true}',operatorConfirmed:false})
 assert.equal(fwCleanLocal.advisoryInspection.passed,true)
 assert.equal(fwCleanLocal.enforcedEgressRestriction.destinationAllowed,true)
 assert.equal(fwCleanLocal.operatorAuthorization.dispatchReady,false)

 // RS-1861-R03: Multi-Epoch Moire + Lane 2 never manufacture coordinates or substitute synthetic rows
 const reversedMoire=await evaluateMultiEpochMoireAndLoschmidt({
   mode:'IMPORTED',
   epochRows:[
     {epoch:4,orientation:1,localRegistry:200},
     {epoch:2,orientation:-1},
   ],
 })
 assert.equal(reversedMoire.traceOrigin,'IMPORTED_TRACE')
 assert.equal(reversedMoire.usingSyntheticDemoTrace,false)
 assert.equal(reversedMoire.chronologyValid,false)
 assert.equal(reversedMoire.status,'CHRONOLOGY_HOLD')
 assert.equal(reversedMoire.registry,null)
 assert.equal(reversedMoire.epochAudits[0].englertValid,null)
 assert.equal(reversedMoire.epochAudits[0].loschmidtScar,null)
 assert.ok(reversedMoire.missingCoordinates.length>=2)

 const shortMoire=await evaluateMultiEpochMoireAndLoschmidt({epochRows:[{epoch:1,orientation:1,localRegistry:100}]})
 assert.equal(shortMoire.status,'INSUFFICIENT_IMPORTED_OBSERVATIONS')
 assert.equal(shortMoire.usingSyntheticDemoTrace,false)

 const shortLane2=await runLane2OutputReconstruction({observationRows:[{x:0,prev:0,clock:1,sensor:0,y:1}]})
 assert.equal(shortLane2.status,'INSUFFICIENT_IMPORTED_OBSERVATIONS')
 assert.equal(shortLane2.usingSyntheticDemoRows,false)
 assert.equal(shortLane2.survivingClassCount,null)

 const revLane2=await runLane2OutputReconstruction({
   observationRows:[
     {x:0,prev:0,clock:3,sensor:0,y:1},
     {x:1,prev:0,clock:2,sensor:0,y:2},
     {x:2,prev:1,clock:1,sensor:1,y:3},
   ],
 })
 assert.equal(revLane2.status,'CHRONOLOGY_REVERSED_HOLD')
 assert.equal(revLane2.chronologyValid,false)

 // RS-1861-R04: Positive verification prerequisites & distinct states (verified, unavailable, blocked, invalid, inapplicable)
 const incompleteSh=await stressTestSafeHarborPacket({
   schema_version:'td613.safe-harbor.packet/v1',
   raw_text_exported:false,
   issuance:{badge_number:null,v3:{status:'unavailable'}},
 })
 assert.equal(incompleteSh.safeForPublicReplay,false)
 assert.equal(incompleteSh.prerequisites.hashReplay,'unavailable')
 assert.equal(incompleteSh.prerequisites.v2Replay,'unavailable')
 assert.equal(incompleteSh.prerequisites.v3Replay,'blocked')

 const mkRichLane=()=>({
   rich_profile_schema:'td613.safe-harbor.lane-rich-profile/v1',
   rich_profile:{
     contentWordComplexity:0.5,modifierDensity:0.2,hedgeDensity:0.1,abstractionPosture:0.4,
     directness:0.6,latinatePreference:0.3,abbreviationDensity:0.05,orthographicLooseness:0.1,
     fragmentPressure:0.1,conversationalPosture:0.2,syntacticBranchingDepth:2.1,structuralFriction:0.15,
     lexicalEntropyScore:3.1,characterEntropyBits:4.0,tokenEntropyBits:3.5,transitionVariance:0.2,
     acousticWeight:1.2,registerMode:'analytic',
     functionWordProfile:{the:0.1},wordLengthProfile:{'4':0.5},charTrigramProfile:{the:0.2},surfaceMarkerProfile:{dot:0.1},
   },
 })
 const baseSh={
   schema_version:'td613.safe-harbor.packet/v1',
   raw_text_exported:false,
   canon:{principal:'practice.verifier',binding_fragment:'#1122334',sac:'SAC[TESTCAL01]'},
   created_at:'2026-12-17T00:00:00Z',
   analysis:{segment_cadence_signatures:{future_self:mkRichLane(),past_self:mkRichLane(),higher_self:mkRichLane()}},
   rich_stylometry_hash_semantics:{native_lane_rich_profile_hash_covered:true,bridge_rich_stylometry_hash_covered:false},
   issuance:{stylometric_fingerprint:'fp-practice-01'},
   phase9_release_discipline:{release_class:'verification-ready',claim_limits:{not_identity_proof:true}},
 }
 baseSh.issuance.badge_number=expectedV2BadgeNumber(baseSh)
 baseSh.packet_authority_surface=buildPacketAuthoritySurface(baseSh,{mode:'export-normalized',v3Issued:false,packetHashRecomputed:true})
 // Legacy-v2 packet where V3 is ready/not issued -> 'inapplicable' V3 permits positive replay when hash & V2 verify
 const legacyV2Pkt={...baseSh,public_default_policy:{default_public_credential:'v2'}}
 legacyV2Pkt.packet_hash_sha256='sha256:'+createHash('sha256').update(stableCanonicalJson({...baseSh,packet_authority_surface:undefined,phase9_release_discipline:undefined})).digest('hex')
 const legacyVer=await stressTestSafeHarborPacket(legacyV2Pkt)
 assert.equal(legacyVer.prerequisites.v2Replay,'verified')
 assert.equal(legacyVer.prerequisites.v3Replay,'inapplicable')
 assert.equal(legacyVer.prerequisites.hashReplay,'verified')
 assert.equal(legacyVer.safeForPublicReplay,true)

 // Full V2+V3+Hash positive packet (v3 records preimage hash, then outer packet_hash_sha256 covers issuance.v3)
 const fullSh={...baseSh,issuance:{...baseSh.issuance},rich_stylometry_hash_semantics:{...baseSh.rich_stylometry_hash_semantics,v3_preimage_packet_hash_sha256:legacyV2Pkt.packet_hash_sha256},packet_hash_sha256:legacyV2Pkt.packet_hash_sha256}
 fullSh.issuance.v3=await buildV3Issuance(fullSh)
 fullSh.packet_authority_surface=buildPacketAuthoritySurface(fullSh,{mode:'export-normalized',v3Issued:true,packetHashRecomputed:true})
 fullSh.packet_hash_sha256='sha256:'+createHash('sha256').update(stableCanonicalJson({...fullSh,packet_hash_sha256:undefined,packet_authority_surface:undefined,phase9_release_discipline:undefined})).digest('hex')
 const fullVer=await stressTestSafeHarborPacket(fullSh)
 assert.equal(fullVer.prerequisites.v2Replay,'verified')
 assert.equal(fullVer.prerequisites.v3Replay,'verified')
 assert.equal(fullVer.prerequisites.hashReplay,'verified')
 assert.equal(fullVer.safeForPublicReplay,true)

 // Tampered hash triggers distinct 'invalid' state
 const tamperedSh={...fullSh,packet_hash_sha256:'sha256:'+'0'.repeat(64)}
 const tamperedVer=await stressTestSafeHarborPacket(tamperedSh)
 assert.equal(tamperedVer.prerequisites.hashReplay,'invalid')
 assert.equal(tamperedVer.safeForPublicReplay,false)

 // RS-1861-R05: 32B threshold cell omits originating digest & declares calibration classification
 const dig='0123456789abcdef'.repeat(4)
 const cell=splitDigestCell32(dig,{scheme:'U36_F257'})
 assert.equal('digestHex' in cell,false)
 assert.equal(cell.operationClass,'DETERMINISTIC_CALIBRATION')
 assert.equal(cell.confidentialSecretSharingQualified,false)
 assert.equal(cell.coLocatedSecretDigestOmitted,true)
 const decCell=await reconstructDigestCell32({scheme:'U36_F257',nodeShares:cell.nodeShares,corruptNodes:[1],expectedDigestHex:dig})
 assert.equal(decCell.exactDigestMatch,true)
 assert.equal(decCell.confidentialSecretSharingQualified,false)

 // RS-1861-R06: Scoped storage cleanup preserves unrelated TD613 keys and verifies 7-chamber DOM scrub
 const mkStore=(entries)=>{
   const map=new Map(entries)
   return {
     get length(){return map.size},
     key(i){return [...map.keys()][i]??null},
     getItem(k){return map.get(k)??null},
     removeItem(k){map.delete(k)},
     has(k){return map.has(k)},
   }
 }
 const mockSession=mkStore([['td613.recon_salon.draft','x'],['td613.loom.custody.head','PRESERVE_LOOM'],['td613.giving.token','PRESERVE_GIVING']])
 const mockLocal=mkStore([['recon-salon:last','y'],['td613_safe_harbor_v3','PRESERVE_SH'],['td613.flight.rest','PRESERVE_FLIGHT']])
 const cleanup=clearScopedObservatoryStorage({localStore:mockLocal,sessionStore:mockSession})
 assert.equal(cleanup.fullSessionClearCalled,false)
 assert.deepEqual(cleanup.removedSessionKeys,['td613.recon_salon.draft'])
 assert.deepEqual(cleanup.removedLocalKeys,['recon-salon:last'])
 assert.equal(mockSession.has('td613.loom.custody.head'),true)
 assert.equal(mockSession.has('td613.giving.token'),true)
 assert.equal(mockLocal.has('td613_safe_harbor_v3'),true)
 assert.equal(mockLocal.has('td613.flight.rest'),true)
 assert.equal(isOwnedReconSalonStorageKey('td613.loom.custody.head'),false)
 assert.equal(isOwnedReconSalonStorageKey('td613.recon_salon.state'),true)

 const domEls={
   'hush-source-input':{value:'Sensitive residual draft'},
   'salon-packet-input':{value:'{"secret":"packet"}'},
   'salon-gt-salt':{value:'abcd'},
   'salon-params-salt':{value:'ef01'},
   'salon-trusted-keys':{value:'{}'},
   'salon-file-input':{value:'fake.json'},
   'salon-require-archived':{checked:false},
   'gates-grid':{innerHTML:'<div>stale gate</div>'},
   'salon-output':{innerHTML:'<pre>stale salon</pre>'},
   'gates-status-banner':{textContent:'Running'},
   'counterexamples-box':{hidden:false},
   'v21-frozen-host':{hidden:false,parentNode:null},
   'v21-hidden-dock':{appendChild(el){el.parentNode=this}},
 }
 const mockDoc={getElementById:(id)=>domEls[id]||null}
 const preAudit=auditResidualCustody({doc:mockDoc,localStore:mockLocal,sessionStore:mockSession})
 assert.equal(preAudit.passed,false)
 assert.ok(preAudit.sevenChamberDom.residualV21Inputs.includes('salon-packet-input'))
 const scrubRes=scrubV21ChamberDom(mockDoc)
 assert.ok(scrubRes.clearedInputs.includes('salon-packet-input'))
 assert.ok(scrubRes.clearedOutputs.includes('salon-output'))
 const postAudit=auditResidualCustody({doc:mockDoc,localStore:mockLocal,sessionStore:mockSession})
 assert.equal(postAudit.passed,true)
 assert.equal(postAudit.storage.preservedUnrelatedSessionCount,2)
 assert.equal(postAudit.storage.preservedUnrelatedLocalCount,2)

 // Section V: Reserved Successor Modality stays unimplemented and key-free
 assert.equal(RESERVED_SUCCESSOR_MODALITY.authorized,false)
 assert.equal(RESERVED_SUCCESSOR_MODALITY.implemented,false)
 assert.equal(RESERVED_SUCCESSOR_MODALITY.externalWalletCredentialsProhibited,true)
})

test('Bounded Custodial Restitution (R01.2, R02.2, R06.2, R07.2 & Native FADT): structural privacy, provenance gating, non-contradictory egress, lifecycle cancellation, and runtime digest verification',async()=>{
 // R01.2: Unmarked PRIVATE metadata structurally withheld across BOTH mission and sealed exports (no marker required)
 const unmarkedPrivText='Station 9 routine internal pump log recorded prior to calibration verification.'
 const unmarkedPrivDoc={
   id:'priv-diary-404',
   title:'Confidential Station 9 Logbook',
   scope:'PRIVATE',
   genre:'internal-log',
   when:[3,5],
   text:unmarkedPrivText,
 }
 const pubDoc={
   id:'www-log-101',
   title:'Public Tide Notice',
   scope:'WWW',
   genre:'bulletin',
   when:[1,1],
   text:'High tide slack window occurs at 08:30 across northern breakwater.',
 }
 const sealedPriv=await exportSealedObservatoryCase({
   caseTitle:'Private Source Investigation Alpha',
   docs:[unmarkedPrivDoc,pubDoc],
   receiverClass:RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,
 })
 assert.equal(sealedPriv.blocked,false)
 const sealedPrivJson=JSON.stringify(sealedPriv)
 assert.equal(sealedPrivJson.includes('Private Source Investigation Alpha'),false)
 assert.equal(sealedPrivJson.includes('Confidential Station 9 Logbook'),false)
 assert.equal(sealedPrivJson.includes('priv-diary-404'),false)
 assert.equal(sealedPrivJson.includes('internal-log'),false)
 assert.equal(sealedPrivJson.includes(`"charCount":${unmarkedPrivText.length}`),false)
 assert.equal(sealedPriv.specimens[0].charCount,null)
 assert.equal(sealedPriv.specimens[0].length_disclosure_withheld,true)
 assert.equal(sealedPriv.specimens[0].metadata_redacted,true)
 assert.equal(sealedPriv.specimens[0].sha256_nfc_lf,'WITHHELD_PRIVATE_DIGEST')
 assert.equal(sealedPriv.specimens[1].metadata_redacted,false)
 assert.equal(sealedPriv.specimens[1].title,'Public Tide Notice')

 const missionPriv=await compileSymbioticMissionPacket({
   taskSummary:'Analyze structural properties cleanly',
   caseLabel:'Private Source Investigation Alpha',
   caseId:'priv-case-404',
   privateDocs:[unmarkedPrivDoc],
 })
 assert.equal(missionPriv.blocked,false)
 const missionPrivJson=JSON.stringify(missionPriv)
 assert.equal(missionPrivJson.includes('Private Source Investigation Alpha'),false)
 assert.equal(missionPrivJson.includes('priv-case-404'),false)
 assert.equal(missionPrivJson.includes('Confidential Station 9 Logbook'),false)

 // R01.2: Provenance-sensitive admissibility for derived fields — UNKNOWN / PRIVATE / MIXED held on non-vault, WWW admitted
 const privCad=compileStructuralCadenceProfile({docs:[unmarkedPrivDoc]})
 const wwwCad=compileStructuralCadenceProfile({docs:[pubDoc]})
 assert.equal(privCad.provenance.sourceScope,'PRIVATE')
 assert.equal(wwwCad.provenance.sourceScope,'WWW')
 const l1Unknown=await runLane1InputReconstruction({targetText:pubDoc.text})
 const l1Www=await runLane1InputReconstruction({targetText:pubDoc.text,targetScope:'WWW',baselineDocs:[],controlDocs:[]})
 assert.equal(l1Unknown.provenance.sourceScope,'UNKNOWN')
 assert.equal(l1Www.provenance.sourceScope,'WWW')

 const nonVaultHeld=await exportSealedObservatoryCase({
   caseTitle:'Public Inquiry',
   docs:[pubDoc],
   lane1:l1Unknown,
   receiverClass:RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,
 })
 assert.equal(nonVaultHeld.blocked,false)
 assert.equal(nonVaultHeld.lane1_summary,null)
 assert.ok(nonVaultHeld.held_derived_representations.some(h=>h.field==='lane1_summary'&&h.status==='HELD_UNKNOWN_PROVENANCE'))

 const nonVaultPrivHeld=await compileSymbioticMissionPacket({
   taskSummary:'Compare public bulletin structure',
   docs:[pubDoc],
   cadenceProfile:privCad,
   lane1Summary:await runLane1InputReconstruction({targetText:pubDoc.text,targetScope:'PRIVATE'}),
 })
 assert.equal(nonVaultPrivHeld.blocked,false)
 assert.deepEqual(nonVaultPrivHeld.outgoingContract.stylometry_constraints.cadence_target,{})
 assert.deepEqual(nonVaultPrivHeld.outgoingContract.stylometry_constraints.target_profile_ref,{})
 assert.equal(nonVaultPrivHeld.lane1AttachedSummary,null)
 assert.ok(nonVaultPrivHeld.held_derived_representations.some(h=>h.field==='cadenceProfile'&&h.status==='HELD_PRIVATE_DERIVED_FOR_NON_VAULT'))

 const nonVaultWwwOk=await exportSealedObservatoryCase({
   caseTitle:'Public Inquiry Verified WWW',
   docs:[pubDoc],
   lane1:l1Www,
   receiverClass:RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,
 })
 assert.equal(nonVaultWwwOk.blocked,false)
 assert.ok(nonVaultWwwOk.lane1_summary!==null)
 assert.equal(nonVaultWwwOk.lane1_summary.provenance.sourceScope,'WWW')

 // R01.2: Prohibited dynamic keys + sanitized refusal receipt (no raw property name or PII/marker echoed!)
 const forbiddenKey='COVERT_KEY_NAME_SHOULD_NEVER_ECHO'
 const blockedDynExport=await exportSealedObservatoryCase({
   caseTitle:'Public Export',
   docs:[pubDoc],
   extraMetadata:{[forbiddenKey]:'clean-looking-value'},
   receiverClass:RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,
 })
 assert.equal(blockedDynExport.blocked,true)
 assert.equal(blockedDynExport.status,'BLOCKED_COMPOSITIONAL_DISCLOSURE')
 assert.equal(JSON.stringify(blockedDynExport).includes(forbiddenKey),false)
 assert.equal(JSON.stringify(blockedDynExport).includes('clean-looking-value'),false)
 assert.ok(blockedDynExport.compositional_audit.violationCategories.includes('PROHIBITED_DYNAMIC_KEY'))
 assert.ok(blockedDynExport.refusal_reasons[0].includes('[DYNAMIC_KEY_#'))

 const blockedDynMission=await compileSymbioticMissionPacket({
   taskSummary:'Check dynamic key mission block',
   docs:[pubDoc],
   extraMetadata:{[forbiddenKey]:'secret-val-91'},
 })
 assert.equal(blockedDynMission.blocked,true)
 assert.equal(JSON.stringify(blockedDynMission).includes(forbiddenKey),false)

 // R02.2: Non-contradictory Compositional Egress Authority across offline, eligible-unconfirmed, and confirmed states
 const fwOffline=await inspectPreEgressFirewall({
   mode:'sealed_mission_packet',
   payloadText:'{"ok":true}',
   operatorConfirmed:false,
 })
 assert.equal(fwOffline.advisoryInspection.passed,true)
 assert.equal(fwOffline.offlineLocalInspectionPassed,true)
 assert.equal(fwOffline.enforcedEgressRestriction.destinationAllowed,false)
 assert.equal(fwOffline.enforcedEgressRestriction.networkDispatchPermitted,false)
 assert.equal(fwOffline.operatorAuthorization.dispatchReady,false)
 assert.equal(fwOffline.executableDispatchAuthority.granted,false)
 assert.equal(fwOffline.allowed,false)

 const fwUnconfirmedLocal=await inspectPreEgressFirewall({
   mode:'localhost_relay',
   endpointUrl:'http://127.0.0.1:11434/v1/chat',
   payloadText:'{"ok":true}',
   operatorConfirmed:false,
 })
 assert.equal(fwUnconfirmedLocal.advisoryInspection.passed,true)
 assert.equal(fwUnconfirmedLocal.enforcedEgressRestriction.destinationEligible,true)
 assert.equal(fwUnconfirmedLocal.enforcedEgressRestriction.eligibleDestinationNeverGrantsDispatch,true)
 assert.equal(fwUnconfirmedLocal.enforcedEgressRestriction.networkDispatchPermitted,false)
 assert.equal(fwUnconfirmedLocal.operatorAuthorization.dispatchReady,false)
 assert.equal(fwUnconfirmedLocal.executableDispatchAuthority.granted,false)
 assert.equal(fwUnconfirmedLocal.allowed,false)

 const fwConfirmedLocal=await inspectPreEgressFirewall({
   mode:'localhost_relay',
   endpointUrl:'http://127.0.0.1:11434/v1/chat',
   payloadText:'{"ok":true}',
   operatorConfirmed:true,
 })
 assert.equal(fwConfirmedLocal.advisoryInspection.passed,true)
 assert.equal(fwConfirmedLocal.enforcedEgressRestriction.networkDispatchPermitted,true)
 assert.equal(fwConfirmedLocal.operatorAuthorization.dispatchReady,true)
 assert.equal(fwConfirmedLocal.executableDispatchAuthority.granted,true)
 assert.equal(fwConfirmedLocal.allowed,true)
 assert.equal(fwConfirmedLocal.operatorAuthorization.gateHookMode,'STAGED_POST_CI_NOT_ACTIVE')
 assert.equal(fwConfirmedLocal.operatorAuthorization.gateActive,false)

 const fwPiiNoEcho=await inspectPreEgressFirewall({
   mode:'localhost_relay',
   endpointUrl:'http://127.0.0.1:11434/v1/chat',
   payloadText:'Reach agent@example.org at 555-234-5678.',
   operatorConfirmed:true,
 })
 assert.equal(fwPiiNoEcho.allowed,false)
 assert.equal(JSON.stringify(fwPiiNoEcho).includes('agent@example.org'),false)
 assert.equal(JSON.stringify(fwPiiNoEcho).includes('555-234-5678'),false)

 // R06.2: Temporal custody lifecycle — deferred async export + blob registration completing AFTER Verified Exit are invalidated
 const revokedUrls=[]
 const lifecycle=createCustodyLifecycle({urlApi:{revokeObjectURL:(u)=>revokedUrls.push(u)}})
 const committedState={sealedExportJson:null,missionPacketResult:null}
 lifecycle.registerBlobUrl('blob:pre-exit-handle-1')

 const lateExportPromise=lifecycle.guardedAsync(
   async ()=>{
     await new Promise(r=>setTimeout(r,30))
     return exportSealedObservatoryCase({docs:[pubDoc]})
   },
   (res)=>{committedState.sealedExportJson=JSON.stringify(res)},
 )
 const lateMissionPromise=lifecycle.guardedAsync(
   async ()=>{
     await new Promise(r=>setTimeout(r,35))
     return compileSymbioticMissionPacket({taskSummary:'Late task',docs:[pubDoc]})
   },
   (res)=>{committedState.missionPacketResult=res},
 )
 const genBefore=lifecycle.getGeneration()
 const exitTransition=lifecycle.advanceGeneration('VERIFIED_EXIT')
 assert.equal(exitTransition.previousGeneration,genBefore)
 assert.equal(exitTransition.currentGeneration,genBefore+1)
 assert.ok(revokedUrls.includes('blob:pre-exit-handle-1'))

 const [lateExportOutcome,lateMissionOutcome]=await Promise.all([lateExportPromise,lateMissionPromise])
 assert.equal(lateExportOutcome.committed,false)
 assert.equal(lateExportOutcome.stale,true)
 assert.equal(lateMissionOutcome.committed,false)
 assert.equal(lateMissionOutcome.stale,true)
 assert.equal(committedState.sealedExportJson,null)
 assert.equal(committedState.missionPacketResult,null)
 // Late blob registration attempted with pre-exit generation immediately revokes & rejects
 const rejectedLateBlob=lifecycle.registerBlobUrl('blob:post-exit-late-leak',genBefore)
 assert.equal(rejectedLateBlob,null)
 assert.ok(revokedUrls.includes('blob:post-exit-late-leak'))
 const lifeAudit=auditResidualCustody({observatoryState:committedState,lifecycle,localStore:null,sessionStore:null})
 assert.equal(lifeAudit.passed,true)
 assert.ok(lifeAudit.lifecycleAudit.lateCompletionDropCount>=3)

 // R07.2: Runtime Archival Identity verification separates verified, unavailable capability, and digest mismatch (blocking downloads)
 const sopBytes=new Uint8Array(fs.readFileSync(path.join(process.cwd(),'app','wild-field','recon-salon','materials','SALON_PARTICIPANT_SOP_V2_1.md')))
 const provBytes=new Uint8Array(fs.readFileSync(path.join(process.cwd(),'app','wild-field','recon-salon','preview-provenance.json')))
 const nodeSha=(b)=>Promise.resolve(createHash('sha256').update(b).digest('hex'))

 const matOk=await verifyFrozenMaterialBytes({name:'SALON_PARTICIPANT_SOP_V2_1.md',bytes:sopBytes,source:'HTTP_FETCH',digestFn:nodeSha})
 assert.equal(matOk.verificationStatus,VERIFICATION_STATES.VERIFIED_FROZEN_BYTE_IDENTITY)
 assert.equal(matOk.byteIdentityVerified,true)
 assert.equal(matOk.downloadPermitted,true)
 assert.equal(matOk.renderSuppressed,false)

 const matUnavailable=await verifyFrozenMaterialBytes({name:'SALON_PARTICIPANT_SOP_V2_1.md',bytes:sopBytes,source:'EMBEDDED_SELF_CONTAINED',digestFn:async()=>null})
 assert.equal(matUnavailable.verificationStatus,VERIFICATION_STATES.HELD_VERIFICATION_UNAVAILABLE)
 assert.equal(matUnavailable.byteIdentityVerified,false)
 assert.equal(matUnavailable.downloadPermitted,false)
 assert.equal(matUnavailable.renderSuppressed,true)

 const tamperedSop=new Uint8Array(sopBytes)
 tamperedSop[0]^=0xff
 const matMismatch=await verifyFrozenMaterialBytes({name:'SALON_PARTICIPANT_SOP_V2_1.md',bytes:tamperedSop,source:'EMBEDDED_SELF_CONTAINED',digestFn:nodeSha})
 assert.equal(matMismatch.verificationStatus,VERIFICATION_STATES.DIGEST_MISMATCH_HELD)
 assert.equal(matMismatch.byteIdentityVerified,false)
 assert.equal(matMismatch.downloadPermitted,false)
 assert.equal(matMismatch.renderSuppressed,true)

 const provOk=await verifyProvenanceArchiveBytes({bytes:provBytes,source:'HTTP_FETCH',digestFn:nodeSha})
 assert.equal(provOk.verified,true)
 assert.equal(provOk.frozenRecordCountVerified,20)
 const provUnavail=await verifyProvenanceArchiveBytes({bytes:provBytes,source:'HTTP_FETCH',digestFn:async()=>null})
 assert.equal(provUnavail.verified,false)
 assert.equal(provUnavail.verificationStatus,VERIFICATION_STATES.HELD_VERIFICATION_UNAVAILABLE)
 const tamperedProvJson=JSON.parse(Buffer.from(provBytes).toString('utf8'))
 tamperedProvJson.files[0].sha256='0'.repeat(64)
 const provMismatch=await verifyProvenanceArchiveBytes({bytes:new TextEncoder().encode(JSON.stringify(tamperedProvJson)),source:'HTTP_FETCH',digestFn:nodeSha})
 assert.equal(provMismatch.verified,false)
 assert.equal(provMismatch.verificationStatus,VERIFICATION_STATES.DIGEST_MISMATCH_HELD)

 // Native FADT Restitution: full asynchronous witness over actual serialized outputs & controls
 const liveFadt=await auditSerializedDisclosureQuotient()
 assert.equal(liveFadt.disposition_before_repair,'PROJECTION_ERASES_TARGET')
 assert.equal(liveFadt.condition_required,true)
 assert.equal(liveFadt.external_export_occurrence,'UNKNOWN')
 assert.equal(liveFadt.independent_empirical_replication_credit,0)
 assert.equal(liveFadt.universal_confidentiality_claimed,false)
 assert.equal(liveFadt.witnessControls.positiveWwwAdmitted,true)
 assert.equal(liveFadt.witnessControls.unmarkedPrivateMetadataWithheld,true)
 assert.equal(liveFadt.witnessControls.prohibitedDynamicKeyBlockedWithoutReceiptLeak,true)
 assert.equal(liveFadt.witnessControls.unprovenDerivedRepresentationHeld,true)
 assert.equal(liveFadt.witnessControls.arbitraryTypedStatusBlockedWithoutRefusalReceiptLeak,true)
 assert.equal(liveFadt.resolved,true)

 // R01.3: Complete receipt admissibility across allowed, blocked, contradiction, & failure paths
 const badStability='SYNTH_PROTECTED_REPLAY_LEAK_77'
 const r013Contra=await exportSealedObservatoryCase({
   caseTitle:'Contradiction Receipt Check',
   docs:[pubDoc],
   includeRawText:true,
   lane1:{aperture:{classification_replay_stability:badStability}},
   receiverClass:RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,
 })
 assert.equal(r013Contra.blocked,true)
 assert.equal(r013Contra.status,'BLOCKED_CONTRADICTORY_EXPORT_CONTRACT')
 assert.equal(r013Contra.classification_replay_stability,'WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED')
 assert.equal(JSON.stringify(r013Contra).includes(badStability),false)

 const r013Blocked=await exportSealedObservatoryCase({
   caseTitle:'Blocked Receipt Check',
   docs:[unmarkedPrivDoc],
   lane1:{causalEdges:['SYNTH_PROTECTED_EDGE_12 -> Sink'],aperture:{classification_replay_stability:badStability}},
   protectedMarkers:[badStability,'SYNTH_PROTECTED_EDGE_12'],
   receiverClass:RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,
 })
 assert.equal(r013Blocked.blocked,true)
 assert.equal(r013Blocked.classification_replay_stability,'WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED')
 assert.equal(JSON.stringify(r013Blocked).includes(badStability),false)
 assert.equal(JSON.stringify(r013Blocked).includes('SYNTH_PROTECTED_EDGE_12'),false)

 const r013Allowed=await exportSealedObservatoryCase({
   caseTitle:'Allowed Path Invalid Typed Status Check',
   docs:[pubDoc],
   lane1:{provenance:{sourceScope:'WWW',hasPrivateDocs:false,privateAncestorCount:0},aperture:{classification_replay_stability:badStability,statusBadge:'VALID_DECLARED'}},
   receiverClass:RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,
 })
 assert.equal(r013Allowed.blocked,true)
 assert.equal(r013Allowed.status,'BLOCKED_INVALID_TYPED_STATUS_FIELD')
 assert.equal(r013Allowed.classification_replay_stability,'WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED')
 assert.equal(JSON.stringify(r013Allowed).includes(badStability),false)
 assert.ok(OUTWARD_RECEIPT_ENUMS.replayStability.includes(r013Allowed.classification_replay_stability))

 const badReceiverExport=await exportSealedObservatoryCase({
   caseTitle:'Invalid Receiver Check',
   docs:[pubDoc],
   receiverClass:'SYNTH_PROTECTED_RECEIVER_TAG',
 })
 assert.equal(badReceiverExport.blocked,true)
 assert.equal(badReceiverExport.status,'BLOCKED_INVALID_TYPED_STATUS_FIELD')
 assert.equal(JSON.stringify(badReceiverExport).includes('SYNTH_PROTECTED_RECEIVER_TAG'),false)

 const r013MissionBad=await compileSymbioticMissionPacket({
   taskSummary:'Mission typed status check',
   docs:[pubDoc],
   lane1Summary:{provenance:{sourceScope:'WWW',hasPrivateDocs:false,privateAncestorCount:0},aperture:{classification_replay_stability:badStability}},
 })
 assert.equal(r013MissionBad.blocked,true)
 assert.equal(r013MissionBad.status,'BLOCKED_INVALID_TYPED_STATUS_FIELD')
 assert.equal(JSON.stringify(r013MissionBad).includes(badStability),false)

 // Direct outward boundary control: tainted refusal_reasons / typed status forced to sterile zero-echo receipt
 const forgedOutward=enforceOutwardReceiptBoundary({
   schema:'td613.recon-salon.observatory-case/v1',
   blocked:true,
   export_allowed:false,
   status:'BLOCKED_COMPOSITIONAL_DISCLOSURE',
   receiver_class:RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,
   classification_replay_stability:badStability,
   refusal_reasons:['Refusal echoed CANARY-999 secret'],
 },{receiverClass:RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,markers:[badStability,'CANARY-999']})
 assert.equal(forgedOutward.blocked,true)
 assert.equal(forgedOutward.status,'BLOCKED_RECEIPT_ADMISSIBILITY_HOLD')
 assert.equal(forgedOutward.classification_replay_stability,'WITNESSED_MULTI_AXIS_ENVELOPE_BOUNDED')
 assert.equal(JSON.stringify(forgedOutward).includes(badStability),false)
 assert.equal(JSON.stringify(forgedOutward).includes('CANARY-999'),false)
})

test('THOMA-V34-R73: Broad frontier scope preserves publicDocs declared scopes, excludes PRIVATE docs on public export, and scans endpointUrl query parameters', async()=>{
 const {
   exportHousePublicEvidencePacket,
   inspectPreEgressFirewall,
   RECEIVER_CLASSES,
 } = await import('../app/engine/recon-salon-v3/observatory/symbiotic-packets.js')
 const privDoc={id:'priv-doc-1',title:'Sealed Source',scope:'PRIVATE',text:'Private source span',sha256_nfc_lf:'a'.repeat(64)}
 const fwUrlLeak=await inspectPreEgressFirewall({
   mode:'byok_cloud_gated',
   endpointUrl:'https://api.example.com/v1?secret=CANARY-URL-77',
   apiKeyPresent:true,
   payloadText:'Clean summary only',
   protectedMarkers:['CANARY-URL-77'],
   operatorConfirmed:true,
 })
 assert.equal(fwUrlLeak.allowed,false)
 assert.equal(fwUrlLeak.advisoryInspection.passed,false)

 const hmaExport=await exportHousePublicEvidencePacket({
   caseTitle:'Frontier 2026 Scope Check',
   publicDocs:[
     {id:'front-1',title:'Unspecified Frontier Doc',text:'Public observation'},
     {id:'www-1',title:'Web Snapshot',scope:'WWW',text:'Web snapshot text'},
     privDoc,
   ],
   relationships:[{relationshipId:'rel-pub',dataClass:'EXTENDED_PUBLIC_CLUSTER',sourceScope:'WWW'}],
   receiverClass:RECEIVER_CLASSES.PUBLIC_SEALED_EXPORT,
 })
 assert.equal(hmaExport.blocked,false)
 assert.equal(hmaExport.specimens.length,2)
 assert.equal(hmaExport.specimens[0].scope,'FRONTIER_2026')
 assert.equal(hmaExport.specimens[1].scope,'WWW')
 assert.equal(hmaExport.derivationProvenanceHeldCount,1)
})

test('RP-TP-48 & RP-TP-43.3: Spyglass whitened SVD / UNDECLARED stealth hold, Counterparty algebraic nullspace, and hardened local-gate parser', async()=>{
 const { containsProhibitedWalletCredentialInput, parseLocalGateSecretText } = await import('../app/engine/recon-salon-v3/observatory/local-gate-verifier.js')

 // RP-TP-48: UNDECLARED uncertainty must hold dual-aperture stealth rather than silently running it
 const unc = calibrateSpyglassAperture({
   currentOperator: [[1, 0], [0, 1]],
   adversaryPublicChannel: [[0.5, 0.5], [0.5, 0.5]],
   uncertaintyStatus: 'UNDECLARED',
 })
 assert.equal(unc.dualApertureStealth?.held, true)
 assert.equal(unc.dualApertureStealth?.dual_aperture_stealth_satisfied, false)

 // RP-TP-48 & RP-TP-59: Counterparty rank-1 [[1,1],[1,1]] distinguishes zero-column blindness from oblique nullspace
 const cpRank1 = auditCounterpartyAperture({
   queryRows: [[1, 1], [1, 1]],
   uncertaintyStatus: 'VALID_DECLARED',
   covarianceSpace: 'UNIT_ISOTROPIC_DECLARED',
 })
 assert.equal(cpRank1.rank, 1)
 assert.equal(cpRank1.remainingNullity, 1)
 assert.equal(cpRank1.nullspaceDimension, 1)
 assert.deepEqual(cpRank1.zeroColumnIndices, [])
 assert.deepEqual(cpRank1.activeColumnIndices, [0, 1])
 assert.deepEqual(cpRank1.unconfoundedAxisIndices, [])
 assert.ok(Array.isArray(cpRank1.nullspaceBasis) && cpRank1.nullspaceBasis.length === 1)
 assert.deepEqual(cpRank1.blindAxisIndices, [0, 1])

 const cpAxisZero = auditCounterpartyAperture({
   queryRows: [[1, 0], [0, 0]],
   uncertaintyStatus: 'VALID_DECLARED',
   covarianceSpace: 'UNIT_ISOTROPIC_DECLARED',
 })
 assert.deepEqual(cpAxisZero.zeroColumnIndices, [1])
 assert.deepEqual(cpAxisZero.activeColumnIndices, [0])
 assert.deepEqual(cpAxisZero.unconfoundedAxisIndices, [0])
 assert.equal(cpAxisZero.nullspaceDimension, 1)

 // RP-TP-66: Rank-Nullity agreement on full-rank ill-conditioned [[1,0],[0,1e-7]] vs rank-deficient [[1,0],[0,1e-13]]
 const cpIllFull = auditCounterpartyAperture({
   queryRows: [[1, 0], [0, 1e-7]],
   uncertaintyStatus: 'VALID_DECLARED',
   covarianceSpace: 'UNIT_ISOTROPIC_DECLARED',
 })
 assert.equal(cpIllFull.rank, 2)
 assert.equal(cpIllFull.remainingNullity, 0)
 assert.equal(cpIllFull.nullspaceDimension, 0)
 assert.equal(cpIllFull.rank + cpIllFull.nullspaceDimension, 2)
 assert.deepEqual(cpIllFull.blindAxisIndices, [])
 assert.deepEqual(cpIllFull.unconfoundedAxisIndices, [0, 1])

 const cpIllDef = auditCounterpartyAperture({
   queryRows: [[1, 0], [0, 1e-13]],
   uncertaintyStatus: 'VALID_DECLARED',
   covarianceSpace: 'UNIT_ISOTROPIC_DECLARED',
 })
 assert.equal(cpIllDef.rank, 1)
 assert.equal(cpIllDef.remainingNullity, 1)
 assert.equal(cpIllDef.nullspaceDimension, 1)
 assert.equal(cpIllDef.rank + cpIllDef.nullspaceDimension, 2)
 assert.deepEqual(cpIllDef.blindAxisIndices, [1])

 // RP-TP-66: OBSERVATION_NOISE whitened Cholesky Jacobi branch & UNDECLARED dualApertureStealth path
 const cpWhitened = auditCounterpartyAperture({
   queryRows: [[1, 0.25], [0.25, 1]],
   uncertaintyStatus: 'VALID_DECLARED',
   covarianceSpace: 'OBSERVATION_NOISE',
   observationNoiseCovariance: [[1, 0.8], [0.8, 1]],
 })
 assert.equal(cpWhitened.whiteningApplied, true)
 assert.equal(cpWhitened.rank, 2)
 assert.equal(cpWhitened.remainingNullity, 0)
 assert.equal(cpWhitened.nullspaceDimension, 0)
 assert.equal(cpWhitened.rank + cpWhitened.nullspaceDimension, 2)

 const cpUndec = auditCounterpartyAperture({
   queryRows: [[1, 0], [0, 1]],
   uncertaintyStatus: 'UNDECLARED',
 })
 assert.equal(cpUndec.aperture?.dualApertureStealth?.held, true)
 assert.equal(cpUndec.aperture?.dualApertureStealth?.dual_aperture_stealth_satisfied, false)

 // RP-TP-67: Anti-strobe clock_decoupling evaluates observedTimestampsMs and rejects periodic 60s strobe
 const { evaluatePedagogueClockDecouplingAndAntiStrobe, generateAntiStrobeSchedule } = await import('../app/engine/td613-anti-strobe-scheduler.js')
 const periodic60s = Array.from({ length: 15 }, (_, i) => i * 60000)
 const strobePeriodic = evaluatePedagogueClockDecouplingAndAntiStrobe({ observedTimestampsMs: periodic60s, offchainSeed: 613 })
 assert.equal(strobePeriodic.observed_timestamps_audit?.strobe_periodicity_detected, true)
 assert.equal(strobePeriodic.admitted, false)
 assert.equal(strobePeriodic.disposition, 'HOLD_DROMOLOGICAL_COMPRESSION_OR_STROBE_LOCK')

 const aperiodicSched = generateAntiStrobeSchedule({ seed: 613 })
 const strobeAperiodic = evaluatePedagogueClockDecouplingAndAntiStrobe({ observedTimestampsMs: aperiodicSched.timestamps_ms, offchainSeed: 613 })
 assert.equal(strobeAperiodic.observed_timestamps_audit?.strobe_periodicity_detected, false)
 assert.equal(strobeAperiodic.admitted, true)

 const strobeInvalid = evaluatePedagogueClockDecouplingAndAntiStrobe({ observedTimestampsMs: [0, 1000, 500, 2000], offchainSeed: 613 })
 assert.equal(strobeInvalid.observed_timestamps_audit?.valid, false)
 assert.equal(strobeInvalid.admitted, false)

 // RP-TP-60: Direct shardAndVerifyThomaCaseVaultV3 fails closed on wallet credentials
 const { shardAndVerifyThomaCaseVaultV3 } = await import('../app/engine/td613-janus613-v3-coupled-engine.js')
 assert.throws(
   () => shardAndVerifyThomaCaseVaultV3({ caseDigestOrManifest: 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about', cycleM: 4 }),
   /WALLET_CREDENTIAL_INPUT_PROHIBITED_IN_CASE_VAULT/,
 )
 assert.throws(
   () => shardAndVerifyThomaCaseVaultV3({ caseDigestOrManifest: '5HueCGU8rMjxEXxiPuD5BDku4MkFqeZyd4dZ1jvhTVqvbTLvyTJ', cycleM: 4 }),
   /WALLET_CREDENTIAL_INPUT_PROHIBITED_IN_CASE_VAULT/,
 )

 // RP-TP-43.3: Hardened wallet credential detector & two-pass secret parser
 assert.equal(containsProhibitedWalletCredentialInput('5HueCGU8rMjxEXxiPuD5BDku4MkFqeZyd4dZ1jvhTVqvbTLvyTJ'), true)
 assert.equal(containsProhibitedWalletCredentialInput('yprv7A1B2C3D4E5F6G7H8J9K1L2M3N4P5Q6R7S8T9'), true)
 assert.equal(containsProhibitedWalletCredentialInput('A'.repeat(64)), true)
 assert.equal(
   parseLocalGateSecretText('SHA256: 000000000000\n# Header comment\nOPERATOR_GATE_SECRET=my_valid_gate_secret_613\n'),
   'my_valid_gate_secret_613',
 )
})
