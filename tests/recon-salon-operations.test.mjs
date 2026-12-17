import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash,randomBytes} from 'node:crypto'
import {readJSON,bind} from '../app/engine/recon-salon-v3/bell-archive/contract.js'
import {locatorPlan,acquirePublic,admit,trajectory} from '../app/engine/recon-salon-v3/bell-archive/archive.js'
import {deal,verifyDeal} from '../app/engine/recon-salon-v3/bell-archive/duet.js'
import {validate,inspect,sample,score,strategy,twins,publish,blind,reveal,closure,exposures} from '../app/engine/recon-salon-v3/bell-archive/foundry.js'
import {bench,restoreBench,originalCase,editionsCase,voyage,probe,world,makeCase} from '../app/engine/recon-salon-v3/bell-archive/voyage.js'
import {identity,fingerprint,offer,roster,move,accept,outcome,witness,anchor} from '../app/engine/recon-salon-v3/bell-archive/table.js'
import {tenHistoriesPreset,chamberVIICounterpartyXRayPreset,redactionStressTest,auditScenario,auditBuilderFadtHyperdoctrine,editionsToClockLadder,foundryToReleaseRows,observerToFoundryCase,auditCitogenesisSCC,runCasePinchAudit,runCaseStage5Forecast,buildAndAuditHarborCell,runTomographyPlanes,runHushAuditSuite,runHarborApertureRouting,runDualReceiverBeaconAudit,runPlane2AlgebraSuite,runSwordShieldAdjunctionAudit,auditSutureTensionAndRelational,mintS3BariumMeals,traceBariumMealLeak,auditAntiEquivalenceAndCodeSwitch,evaluateDisagreementTensor,runPlane1AcquisitionSuite,runPlane5AndEnglertSuite,auditIngestionFrictionAndMaskFatigue,computeTargetPriorSightWeights,computeWeighted24DSightSimilarity,reconstructHumanTargetProfile,resightProbeReconstruction,runFullSightSettingCalibration,runMatchedOpenCandidateExperiment,runFrozenGeometryAndAchSuite,runFrozenRuptureAndLoomSuite,runFrozenV21Audit,verifyExternalSalonPacket,buildSampleVerifiedSalonPacket,compileCorpusBiometric,synthesizePrivateLlmCartridge,CARTRIDGE_POSTURES} from '../app/engine/recon-salon-v3/bell-archive/bridge.js'
import {TARGET_LLM_PROFILES,PROBE_LLM_MODES,buildWwwHumanSearchQueries,decodeTD613Provenance,lockHumanAuthorshipAntecedent,verifyStage3RevealProof,inspectSpecimenForensics,comparePromptToOutput,parseUniversalSpecimenImport,parseFlexibleRecords,demoWhistleblowerCase} from '../app/engine/recon-salon-v3/bell-archive/forensics.js'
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

test('Safe Harbor PUA/SAC/SHI# attestation verifier validates generic per-entrant SHI suffixes cleanly',()=>{
 const demo=demoWhistleblowerCase()
 const doc0=demo.specimens[0]
 const f=inspectSpecimenForensics(doc0.text,doc0.title)
 assert.equal(f.provenance.status,'VERIFIED_TD613_ATTESTATION')
 assert.equal(f.provenance.puaGlyphCount,1)
 assert.equal(f.provenance.khonaCount,1)
 assert.equal(f.provenance.shis[0].entrantSuffix,'00000001','demo fixture uses synthetic practice entrant suffix')
 assert.equal(f.provenance.shis[0].isSyntheticPlaceholder,true)
 assert.ok(f.stylometry.wordCount>=20&&f.stylometry.signatureCount>=20)

 // Verify arbitrary per-entrant 8-hex SHI suffixes validate generically
 const entrantA=decodeTD613Provenance('\u{10D613} Khona\u200Clit-po TD613-Binding:#9B07D8B/SAC[X6ZNK5NO51] SHI#:TD613-SH-9B07D8B-A1B2C3D4')
 const entrantB=decodeTD613Provenance('\u{10D613} Khona\u200Clit-po TD613-Binding:#9B07D8B/SAC[X6ZNK5NO51] SHI#:TD613-SH-9B07D8B-f0e1d2c3')
 assert.equal(entrantA.status,'VERIFIED_TD613_ATTESTATION')
 assert.equal(entrantA.shis[0].entrantSuffix,'A1B2C3D4')
 assert.equal(entrantA.shis[0].isSyntheticPlaceholder,false)
 assert.equal(entrantB.status,'VERIFIED_TD613_ATTESTATION')
 assert.equal(entrantB.shis[0].entrantSuffix,'F0E1D2C3')

 const badBind=decodeTD613Provenance('TD613-Binding:#DEADBEE/SAC[TEST1234] SHI#:TD613-SH-DEADBEE-12345678')
 assert.equal(badBind.status,'MISMATCH_HOLD')
})

test('Universal importer handles ChatGPT, Claude/OpenAI chat JSON, CSV, and Markdown frontmatter',()=>{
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

 const recs=parseFlexibleRecords('x,prev,clock,sensor,y\n1,0,1,0,2\n2,1,2,0,4')
 assert.equal(recs.length,2)
 assert.equal(recs[1].y,4)

 const leak=comparePromptToOutput(demoWhistleblowerCase().specimens.slice(0,2),demoWhistleblowerCase().aacpDraft,demoWhistleblowerCase().specimens.slice(4))
 assert.ok(leak.perSource.some(s=>s.sharedFormulas.length>=1))
})

test('Real Hush 5-engine suite, Harbor/Aperture routing, Planes 1-4 bridges, clean aiintSourceModel, and CLI harvester',async()=>{
 const demo=demoWhistleblowerCase()
 const hu=await runHushAuditSuite({sourceText:demo.specimens[0].text,candidateText:demo.aacpDraft})
 assert.ok(hu.lockbox.lockedCount>=2)
 assert.equal(hu.quarantine.passed,false,'catches fixed catchphrase "for reference"')
 assert.ok(hu.vectorHighlights.genericAiBaselineDistance>=0)

 const traj=[{rupture:true,beacon:true,zone:false,run:3,pi:[4,5]}]
 const ha=runHarborApertureRouting(traj,demo.aacpDraft)
 assert.equal(ha.apertureVersion,'v3.3-alpha')
 assert.ok(['mirror.off','receipt.capture','provenance.seal'].includes(ha.harborFunction))
 assert.ok(ha.ledgerRow.reuse_gain>0)

 const dr=runDualReceiverBeaconAudit(traj)
 assert.equal(dr.flags.nonEquivalenceWitness,true)
 assert.ok(dr.probabilities.pMorpheusFirst>0.5)

 const p2=await runPlane2AlgebraSuite({metricMode:'PELL_LOWER_17_38',basisKind:'PARITY_GRADED',mahlerPreset:'SALEM_R6_NEGATED'})
 assert.equal(p2.k1.rational_projection_closure.matches_canonical_T2_identically,true)
 assert.equal(p2.mahler.verdict,'CERTIFIED_BELOW_PHI_VIOLATION')
 assert.equal(p2.mobius.relational_mobius_exact,'4')
 assert.equal(p2.mobius.linear_span_mobius_exact,'0')

 const adj=await runSwordShieldAdjunctionAudit('G4_X_G5_PINCH')
 assert.deepEqual(adj.existsQ,['cA','cB'])
 assert.deepEqual(adj.forallQ,[])
 assert.equal(adj.fourCoordinates.boolean_compatibility.is_weakly_cartesian,true)
 assert.equal(adj.fourCoordinates.cardinality_multiplicity.min_positive_joint_fiber,1)

 const p3=await runTomographyPlanes('FOUR_WAY_SPIRAL')
 assert.equal(p3.scored.passed_strict_mechanism_set_and_abstention,true)
 assert.ok(p3.loschmidt.sequential_unlearning_scar_norm>0)

 const cell1=await buildAndAuditHarborCell('ab12',{corruptNodes:[3]})
 assert.equal(cell1.decoded.status,'SINGLE_ERROR_CORRECTED_NODE_IDENTIFIED')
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
 const pinch=await runCasePinchAudit(admittedDocs.filter(d=>!d.control),demo.aacpDraft,admittedDocs.filter(d=>d.control))
 assert.ok(pinch.marginalFibers.length>=2)

 const fm=compileFusion(aiintSourceModel())
 const fs=fuseModel(fm,[{id:'r0',sequence:0,key:'primary_feed',value:'1',source:'drift',parents:[]},{id:'r1',sequence:1,key:'echo_reprint',value:'1',source:'DRIFT!',parents:[]}])
 assert.equal(fs.roots.length,1)
 assert.ok(fs.bounds.origin[1].range[0]>0.7)

 const parsedArgs=parseHarvestArgs(['--url','https://example.org/pub?utm_source=x#top','-o','out.json'])
 const harvested=await harvestSpecimens(parsedArgs,async(u)=>{
   assert.equal(u,'https://example.org/pub')
   return new Response('<html><body><p>Public disclosure note with x = y + y.</p></body></html>',{headers:{'content-type':'text/html'}})
 })
 assert.equal(harvested.count,1)
 assert.equal(harvested.observations[0].scope,'WWW')
 assert.ok(harvested.observations[0].text.includes('x = y + y'))
})

test('Unified Spine Cutover: Pre-Transform Lock (EHQ-06), Suture Tension (EHQ-03), S3 Barium Meals (EHQ-05), Anti-Equivalence, Disagreement Tensor, Planes 1 & 5, and Chamber VII FADT Repair',async()=>{
 const demo=demoWhistleblowerCase()

 // 1A: Pre-Transform Human Authorship Lock + Stage-3 Reveal Proof (NFC-LF SHA-256 + SAC)
 const lock=await lockHumanAuthorshipAntecedent({title:demo.specimens[0].title,rawText:demo.specimens[0].text})
 const verOk=await verifyStage3RevealProof(lock.publicSeal,lock.privateRevealProof)
 assert.equal(verOk.verified,true)
 assert.equal(verOk.standing,'PRE_TRANSFORM_ANTECEDENT_VERIFIED_LOCAL')
 const verBad=await verifyStage3RevealProof(lock.publicSeal,{...lock.privateRevealProof,rawText:'tampered text'})
 assert.equal(verBad.verified,false)

 // 1B: Suture Tension (chi_Phase14 - J_rel) & S3 Paraphrase-Proof Barium Meals
 const sut=auditSutureTensionAndRelational(demo.specimens[0].text,demo.aacpDraft,[demo.specimens[4].text])
 assert.ok(Number.isFinite(sut.sutureTension)&&sut.deltaIPromptBits>=0)
 const meals=mintS3BariumMeals(demo.specimens[0].text,4)
 assert.equal(meals.length,4)
 const traced=traceBariumMealLeak(meals,'External note stated that gate assembly 4B obstructed pressure surge 9A right before stabilization.')
 assert.equal(traced.attributedRecipient,'Recipient_Alpha')
 assert.ok(traced.margin>0.05)

 // 1C: Anti-Equivalence Constraint Algebra & Polysemous Code-Switch Braid
 const anti=auditAntiEquivalenceAndCodeSwitch('frfr rn: delay is rupture and operahouse equals opera.')
 assert.equal(anti.antiEquivalencePassed,false)
 assert.equal(anti.collapsedPairs.length,2)
 assert.ok(anti.polysemousHits.some(x=>x.token==='frfr'))

 // 1D: Evaluator-Disagreement Tomography Tensor
 const coverUp=evaluateDisagreementTensor({recordClosure:0.9,testimonyOpen:0.85,behaviorDivergence:0.8})
 assert.equal(coverUp.classification,'COVER_UP_LEDGER')
 assert.equal(coverUp.fiveHarmIndicators.length,5)
 assert.equal(coverUp.sixSurvivalCapacities.length,6)

 // 2A: Plane 1 Acquisition Suite (CLAIM-05 70.71x, OBJ-01 Sniper, HXC1_4 GLS) + Plane 5 & Englert/Moire
 const p1=await runPlane1AcquisitionSuite({deEclipseMode:'CLAIM05_POSITIVE',glsRegime:'SQUARE_INVARIANT'})
 assert.ok(p1.whitening.candidate.amplification_factor>70&&p1.whitening.candidate.amplification_factor<72)
 assert.equal(p1.obj01.global_vs_copt_divergence,true)
 assert.equal(p1.gls.regime_class,'CRITICALLY_DETERMINED_SQUARE_INVARIANT')

 const p5=await runPlane5AndEnglertSuite({visibilityV:0.68,distinguishabilityD:0.62})
 assert.equal(p5.ingress.designs.find(d=>d.design_id==='CONSTANT_SHAPE_PADDED_BATCHED').cumulative_T_round_mi_bits,0)
 assert.equal(p5.p044.kernel_invariant,true)
 assert.equal(p5.englert.withinWaveParticleBound,true)
 assert.ok(p5.moire.jump_count>=1)

 // 2C: Chamber VII Counterparty Prior-B & Sigma-hat X-Ray + Live FADT Hyperdoctrine Quantales & Harm
 const ch7=chamberVIICounterpartyXRayPreset()
 const fadtBool=auditBuilderFadtHyperdoctrine(ch7,0,{quantale:'BOOLEAN',wPlus:1,wMinus:2})
 const fadtCnt=auditBuilderFadtHyperdoctrine(ch7,0,{quantale:'COUNTING',wPlus:1,wMinus:2})
 const fadtTrop=auditBuilderFadtHyperdoctrine(ch7,0,{quantale:'TROPICAL',wPlus:1,wMinus:2})
 assert.ok(fadtBool.collidingBuckets>=1&&fadtBool.worstBucket.irreducibleFloorGamma>=1)
 assert.ok(Array.isArray(fadtBool.worstBucket.reconnaissanceHullU)&&fadtBool.worstBucket.reconnaissanceHullU.length>=2)
 assert.ok(Array.isArray(fadtBool.worstBucket.soundInteriorI))
 assert.equal(fadtBool.recovery.status,'RESTORING_COORDINATE_EXTENSION_FOUND')
 assert.deepEqual(fadtBool.recovery.best_extension,['prior_tilt'])
 assert.equal(fadtCnt.quantale.mode,'COUNTING')
 assert.equal(fadtTrop.quantale.mode,'TROPICAL')
 assert.ok(fadtBool.consequenceHarm.worstFiberHarm>0)

 // Final V1-V4 deltas: S4 Ingestion Friction + Mask Fatigue, Plane 3 STAPLE/TEAR, Smyth/Dobrowolski/Landau
 const fric=await auditIngestionFrictionAndMaskFatigue(demo.specimens,demo.specimens[0])
 assert.ok(fric.friction&&fric.maskFatigue.specimenCount>=2)
 assert.ok(typeof fric.friction.ingestionFriction==='number'&&fric.friction.ingestionFriction>0)
 assert.equal(fric.friction.khonaLitPo?.status,'intact')
 const p3Spiral=await runTomographyPlanes('FOUR_WAY_SPIRAL')
 assert.ok(p3Spiral.repairability.some(r=>r.class==='STAPLE')&&p3Spiral.repairability.some(r=>r.class==='TEAR'))
 const p2Plastic=await runPlane2AlgebraSuite({mahlerPreset:'PLASTIC_CUBIC'})
 assert.equal(p2Plastic.reciprocitySplit.regime,'SMYTH_NON_RECIPROCAL_LANE')
 assert.equal(p2Plastic.reciprocitySplit.landauSumSqExact,'3')
 const p2Salem=await runPlane2AlgebraSuite({mahlerPreset:'SALEM_R6_PLUS'})
 assert.equal(p2Salem.reciprocitySplit.regime,'DOBROWOLSKI_RECIPROCAL_LANE')

 // Crown Jewel: 24-Coordinate Sight-Setting, Open-Candidate Psi(X), Geometry, ACH, Loom & Frontier LLMs
 assert.ok(TARGET_LLM_PROFILES.openai_gpt6&&TARGET_LLM_PROFILES.anthropic_claude&&TARGET_LLM_PROFILES.google_gemini&&TARGET_LLM_PROFILES.xai_grok&&TARGET_LLM_PROFILES.open_weights)
 assert.ok(PROBE_LLM_MODES.deterministic_local&&PROBE_LLM_MODES.external_relay&&PROBE_LLM_MODES.openai_compatible_byok&&PROBE_LLM_MODES.anthropic_byok&&PROBE_LLM_MODES.gemini_byok)
 const wwwQ=buildWwwHumanSearchQueries(demo.specimens[3].text,'openai_gpt6')
 assert.ok(wwwQ.formulaSkeletons.length>=1&&wwwQ.queries.length>=1)
 const hr=await reconstructHumanTargetProfile({
  targetText:demo.specimens[3].text,
  baselineDocs:demo.specimens.filter(s=>!s.control),
  controlDocs:demo.specimens.filter(s=>s.control),
  targetLlmId:'openai_gpt6',
  targetModelExact:'gpt-6.3-astra',
  probeLlmMode:'external_relay',
  probeModelName:'claude-opus-5.5',
 })
 assert.ok(hr.reconstructionVerdict.includes('HUMAN'))
 assert.equal(hr.sightVector.dimension,24)
 assert.ok(hr.sightDisplacement&&hr.sightDisplacement.norms.l2>=0)
 assert.equal(hr.psiReceipt.admitted_evidence.candidate_pool_used,false)
 assert.equal(hr.psiReceipt.candidate_reconstruction.candidate_pool_absent,true)
 assert.ok(hr.psiCoords.length>=2)
 assert.ok(hr.baselineRankings.length>=1&&hr.baselineRankings[0].linkScore>0)
 assert.ok(hr.probePrompt.includes('gpt-6.3-astra')&&hr.probePrompt.includes('claude-opus-5.5'))

 const sc=await runFullSightSettingCalibration([])
 assert.equal(sc.report.coordinate_count,24)
 assert.equal(sc.report.canonical_hush_non_interference.preserved_bit_identical,true)
 const oc=await runMatchedOpenCandidateExperiment('OPEN-EXP-01-HYDRAULIC-CONSERVATION')
 assert.equal(oc.receipt.admitted_evidence.candidate_pool_used,false)
 assert.equal(oc.receipt.candidate_reconstruction.candidate_pool_absent,true)
 assert.equal(oc.evaluation.observed_echo_credit_granted,0)
 const ga=await runFrozenGeometryAndAchSuite()
 assert.equal(ga.contraction.contraction_does_not_entail_erasure_proven,true)
 assert.equal(ga.achBattery.passed,true)
 const rl=await runFrozenRuptureAndLoomSuite()
 assert.equal(rl.ruptureSuite.passed,true)
 assert.equal(rl.loomAudit.loom_ceiling_preserved?.golden_egg,'UNEARNED')
 assert.equal(rl.loomAudit.loom_ceiling_preserved?.release_authority,false)
 const fin=await runFrozenV21Audit('finite')
 assert.equal(fin.report.passed_count,fin.report.total_count)
})

test('1A 5-point fusion: 24D sight-vector linkage + LLM prior weights, live beacon/pinch/SCC, upgraded WWW queries & DEF-08 re-sight',async()=>{
 const demo=demoWhistleblowerCase()
 const nonCtrl=demo.specimens.filter(s=>!s.control)
 const ctrls=demo.specimens.filter(s=>s.control)

 // 1. Target-LLM prior weights down-weight smoothed surface coords vs direct_human
 const pwGpt6=computeTargetPriorSightWeights(TARGET_LLM_PROFILES.openai_gpt6)
 const pwHuman=computeTargetPriorSightWeights(TARGET_LLM_PROFILES.direct_human)
 assert.ok(pwGpt6.surfaceCoordWeight<pwHuman.surfaceCoordWeight,'frontier LLM prior down-weights smoothed surface coordinates')
 assert.ok(pwGpt6.wSig<pwHuman.wSig,'frontier LLM prior shifts weight away from raw surface signatures')
 assert.ok(pwGpt6.formulaBonusPerMatch>pwHuman.formulaBonusPerMatch,'frontier LLM prior rewards variable-invariant formulas')

 // 2. Reconstruct with full allDocs -> live 24D sight cosine, beacon strip, pinch & SCC
 const hr=await reconstructHumanTargetProfile({
  targetText:demo.specimens[3].text,
  baselineDocs:nonCtrl,
  controlDocs:ctrls,
  allDocs:demo.specimens,
  targetLlmId:'openai_gpt6',
  targetModelExact:'gpt-6.3-astra',
  probeLlmMode:'external_relay',
  probeModelName:'claude-opus-5.5',
 })
 assert.ok(hr.baselineRankings[0].sightCosine>0&&hr.baselineRankings[0].sightCosine<=1)
 assert.equal(hr.baselineRankings[0].sightVector.length,24)
 assert.equal(hr.baselineRankings[0].sightDeltaToTarget.length,24)
 assert.ok(hr.ruptureBeaconStrip&&typeof hr.ruptureBeaconStrip.deltaMorpheus==='number')
 assert.ok(['mirror.off','receipt.capture','provenance.seal'].includes(hr.ruptureBeaconStrip.harborFunction))
 assert.ok(hr.pinchAudit&&typeof hr.pinchAudit.jointSize==='number')
 assert.ok(hr.citogenesisAudit&&hr.citogenesisAudit.nEff>=1&&hr.citogenesisAudit.rawCount===nonCtrl.length)

 // 3. Zero-ngram aggressive paraphrase still links via 24D sight vector!
 const zeroNgram=await reconstructHumanTargetProfile({
  targetText:'Hydraulic equilibrium faltered because secondary flow control hesitated prior to equilibrium checks.',
  baselineDocs:nonCtrl,
  controlDocs:ctrls,
  targetLlmId:'google_gemini',
 })
 assert.ok(zeroNgram.baselineRankings.length>=1&&zeroNgram.baselineRankings[0].sightSimilarity>0&&zeroNgram.baselineRankings[0].linkScore>0)

 // 4. Upgraded WWW queries strip boilerplate & include manual zero-telemetry search links
 const wwwUp=buildWwwHumanSearchQueries(demo.specimens[3].text,'openai_gpt6',{
  controlTexts:ctrls.map(c=>c.text),
  causalRelations:[{subject:'gate assembly 4B',predicate:'delayed',object:'basin stabilization',polarity:'affirmed'}],
  psiCoords:hr.psiCoords,
  ruptureAnchors:['2026-11-04','EXHIBIT-72'],
 })
 assert.ok(wwwUp.queries.some(q=>q.sourceTag==='STRATUM3_CAUSAL'))
 assert.ok(wwwUp.queries.some(q=>q.sourceTag==='RUPTURE_BEACON'))
 assert.ok(wwwUp.queries.every(q=>Array.isArray(q.operatorLinks)&&q.operatorLinks.length===4))
 assert.ok(!wwwUp.queries.some(q=>/\bfiling windows\b/i.test(q.query)),'boilerplate stripped from WWW queries')

 // 5. Closed-loop DEF-08 Probe Re-Sighting never elevates hypothesis to ground truth
 const resight=resightProbeReconstruction({
  probeDraftText:'Internal draft 2026-11-04 EXHIBIT-72: pump pressure fell 14% after Valve 4B delayed basin stabilization where threshold obeys a = b + b across regional relay nodes.',
  originalTargetText:demo.specimens[3].text,
  baselineDocs:nonCtrl,
  controlDocs:ctrls,
  targetLlmId:'openai_gpt6',
 })
 assert.equal(resight.epistemicStanding,'DEF-08_UNVERIFIED_MODEL_HYPOTHESIS_NOT_GROUND_TRUTH')
 assert.equal(resight.elevatedToGroundTruth,false)
 assert.equal(resight.lockerMutated,false)
 assert.ok(resight.topMatch&&resight.topMatch.linkScore>0.5&&resight.topMatch.sightCosine>0.7)

 // 6. Sedgwickian browser-run regression locks: 3C sample verified packet, 4C Latifa Reserve, 1C 8-class keys
 const samplePkt=await buildSampleVerifiedSalonPacket()
 const ver=await verifyExternalSalonPacket(samplePkt.packet,{groundTruthSaltHex:samplePkt.groundTruthSaltHex,parametersSaltHex:samplePkt.parametersSaltHex,requireArchived:true})
 assert.equal(ver.structure.valid,true)
 assert.equal(ver.integrity.valid,true)
 const lat=await runFrozenV21Audit('latifa')
 assert.ok(lat.report.inquiries&&Object.keys(lat.report.inquiries).length===5)
 const rls=await runFrozenRuptureAndLoomSuite()
 assert.ok(rls.ruptureSuite.cases.every(c=>c.expected&&c.observed&&c.matched===true))
})

test('Voice Biometric compilation & 3-posture Private-LLM Cartridge synthesizer (DEF-08 quarantined)',async()=>{
 const demo=demoWhistleblowerCase()
 const privDocs=demo.specimens.filter(s=>!s.control&&s.scope==='PRIVATE')
 const ctrls=demo.specimens.filter(s=>s.control)

 // Empty biometric stays honest & zero-padded
 const emptyBio=compileCorpusBiometric({docs:[],controlDocs:ctrls})
 assert.equal(emptyBio.specimenCount,0)
 assert.equal(emptyBio.meanVector.length,24)
 assert.equal(emptyBio.biometricStrength,'EMPTY')

 // Multi-specimen human corpus compiles live 24D centroid, stability, causal skeleton & invariant formulas
 const bio=compileCorpusBiometric({docs:privDocs,controlDocs:ctrls,label:'Test Whistleblower Voice'})
 assert.equal(bio.specimenCount,privDocs.length)
 assert.equal(bio.meanVector.length,24)
 assert.equal(bio.stdVector.length,24)
 assert.equal(bio.stabilityVector.length,24)
 assert.ok(bio.invariantAnchors.length>0,'identifies top invariant biometric coordinates')
 assert.ok(bio.volatileSurface.length>0,'separates volatile surface coordinates')
 assert.ok(bio.causalSkeleton.length>0,'extracts directed Stratum-3 causal skeleton')
 assert.ok(bio.formulaSkeletons.length>0,'preserves variable-invariant mathematical formulas')
 assert.ok(['MULTI_SPECIMEN_BIOMETRIC','DUAL_SPECIMEN_BIOMETRIC','SINGLE_SPECIMEN_BASELINE'].includes(bio.biometricStrength))

 // Synthesize Private-LLM Cartridge across all 3 operational postures
 const hr=await reconstructHumanTargetProfile({
  targetText:demo.specimens[3].text,
  baselineDocs:demo.specimens.filter(s=>!s.control),
  controlDocs:ctrls,
  allDocs:demo.specimens,
  targetLlmId:'openai_gpt6',
 })
 const postures=['recon_recovery','counter_recon_shield','research_synthesis']
 assert.deepEqual(Object.keys(CARTRIDGE_POSTURES),postures)
 const prompts={}
 for(const posture of postures){
  const out=synthesizePrivateLlmCartridge({
   biometric:bio,
   reconProfile:hr,
   posture,
   targetLlmId:'openai_gpt6',
   targetModelExact:'gpt-6.3-astra',
   recipientEngine:'Local Ollama (llama4-maverick)',
   activeTargetText:demo.specimens[3].text,
  })
  prompts[posture]=out.systemPrompt
  assert.equal(out.cartridge.schema,'td613.recon-salon.private-llm-biometric-cartridge/v1')
  assert.equal(out.cartridge.posture,posture)
  assert.equal(out.cartridge.biometric.mean_vector_24d.length,24)
  assert.equal(out.cartridge.def08_quarantine.elevated_to_ground_truth,false)
  assert.equal(out.cartridge.def08_quarantine.epistemic_standing,'DEF-08_UNVERIFIED_MODEL_HYPOTHESIS_NOT_GROUND_TRUTH')
  assert.ok(out.systemPrompt.includes('COMPILED 24-COORDINATE VOICE'))
 }
 assert.ok(prompts.recon_recovery.includes('RECONNAISSANCE & HUMAN INPUT RECOVERY'))
 assert.ok(prompts.counter_recon_shield.includes('ANTI-RECONSTRUCTIVE SHIELD'))
 assert.ok(prompts.research_synthesis.includes('CROSS-DISCIPLINARY RESEARCH & ARCHIVAL SYNTHESIS'))
 assert.notEqual(prompts.recon_recovery,prompts.counter_recon_shield)
 assert.notEqual(prompts.counter_recon_shield,prompts.research_synthesis)
})
