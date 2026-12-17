import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash,randomBytes} from 'node:crypto'
import {readJSON,bind} from '../app/engine/recon-salon-v3/bell-archive/contract.js'
import {locatorPlan,acquirePublic,admit,trajectory} from '../app/engine/recon-salon-v3/bell-archive/archive.js'
import {deal,verifyDeal} from '../app/engine/recon-salon-v3/bell-archive/duet.js'
import {validate,inspect,sample,score,strategy,twins,publish,blind,reveal,closure,exposures} from '../app/engine/recon-salon-v3/bell-archive/foundry.js'
import {bench,restoreBench,originalCase,editionsCase,voyage,probe,world,makeCase} from '../app/engine/recon-salon-v3/bell-archive/voyage.js'
import {identity,fingerprint,offer,roster,move,accept,outcome,witness,anchor} from '../app/engine/recon-salon-v3/bell-archive/table.js'
import {tenHistoriesPreset,redactionStressTest,auditScenario,editionsToClockLadder,foundryToReleaseRows,observerToFoundryCase} from '../app/engine/recon-salon-v3/bell-archive/bridge.js'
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
