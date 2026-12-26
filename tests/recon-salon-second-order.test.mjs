import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {runCrosscheckNode,runPrecisionOracleNode} from '../scripts/recon-crosscheck-node.mjs'
import {survey,custom,range,toBench,recoverSurvey} from '../app/engine/recon-salon-v3/bell-archive/field.js'
import {observer,forecastRisk} from '../app/engine/recon-salon-v3/bell-archive/inverse.js'
import {resilience} from '../app/engine/recon-salon-v3/bell-archive/resilience.js'
import {compile,fuse,design,tideModel,fromSurvey} from '../app/engine/recon-salon-v3/bell-archive/fusion.js'
import {eventHistory,breaks} from '../app/engine/recon-salon-v3/bell-archive/history.js'
import {study,admit,acquirePublic} from '../app/engine/recon-salon-v3/bell-archive/archive.js'
import {expression,transmission,inquiry} from '../app/engine/recon-salon-v3/bell-archive/transmission.js'
import {releaseSearch,challengeRows,consult} from '../app/engine/recon-salon-v3/bell-archive/arena.js'
import {deal,grade,verifyDeal,support} from '../app/engine/recon-salon-v3/bell-archive/duet.js'
import {modes,createSeat} from '../app/engine/recon-salon-v3/bell-archive/exchange.js'
import {plate,chime,relativeChime,relativePlate,inspectChime,inspectPlate,resolveBursts} from '../app/engine/recon-salon-v3/bell-archive/tide.js'
import {createReconIR,exportReconIRBundle,importAndQualifyReconIRBundle} from '../app/engine/recon-salon-v3/recon-ir.js'
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-12,JSON.stringify({a,b}))
const trial=x=>({x,prev:0,clock:0,sensor:0})
const event=(sequence,key,value='1',source='',parents=[])=>({id:'r'+sequence,sequence,key,value,source,parents})
test('HQ polynomial discrepancy survives numeric storage, even when presentation erases it',()=>{
  const rows=[0,1,2].map(x=>({...trial(x),y:1e-5*x}))
  const r=observer(rows,[{...trial(3),y:99,hidden:'secret'}])
  assert.deepEqual(r.test.probe,trial(3))
  const c=r.classes.map(c=>c.forecast[0])
  assert.ok(c.some(v=>Math.abs(v-3e-5)<1e-14)&&c.some(v=>Math.abs(v)<1e-14))
  assert.equal((3e-5).toFixed(4),(0).toFixed(4))
  assert.ok(r.test.separated>0)
  assert.equal(observer(rows,[trial(3)],1e-8,1).test,null)
  assert.equal(r.openFamily.allowedShift,'any real')
  assert.equal(forecastRisk([0,1,2],.75).worst,2)
  assert.equal(forecastRisk([0,2],1).separated,0)
})
test('a stateful relay survives when single-valued interpolation is falsified',()=>{
  const r=observer([0,1,2,1,0,1,2].map((x,i)=>({...trial(x),clock:i,y:[0,0,1,1,0,0,1][i]})),[trial(1)])
  assert.match(r.openFamily.status,/contradicted/);assert.ok(r.memory.length>0)
  assert.ok(r.memory.every(m=>m.forecast[0]===1))
})
test('external arithmetic and exhaustive response-sheet oracles reject rounded and over-specific mutants',()=>{
  const nodeCross=runCrosscheckNode(6132026)
  assert.equal(nodeCross.policyChecks,192)
  assert.ok(nodeCross.fourDecimalMutantCaught>100&&nodeCross.unsupportedSingletonsRejected>150)
  assert.equal(runPrecisionOracleNode().passed,14)
  // Cross-check against standalone Python interpreter (using -B + PYTHONDONTWRITEBYTECODE=1 to prevent __pycache__).
  const pyLocal=path.join(os.homedir(),'.local','bin','python3.12.exe')
  let pyRan=false
  for(const py of [pyLocal,'python3','python','py']){
    try{
      execFileSync(py,['-B','-c','import sys; assert sys.version_info[0]>=3'],{stdio:'ignore',env:{...process.env,PYTHONDONTWRITEBYTECODE:'1'}})
      const r=JSON.parse(execFileSync(py,['-B','scripts/recon-crosscheck.py'],{encoding:'utf8',env:{...process.env,PYTHONDONTWRITEBYTECODE:'1'}}))
      assert.equal(r.policyChecks,192);assert.ok(r.fourDecimalMutantCaught>100&&r.unsupportedSingletonsRejected>150)
      assert.equal(JSON.parse(execFileSync(py,['-B','scripts/recon-precision-oracle.py'],{encoding:'utf8',env:{...process.env,PYTHONDONTWRITEBYTECODE:'1'}})).passed,14)
      pyRan=true
      break
    }catch{}
  }
  if(fs.existsSync(pyLocal)) assert.equal(pyRan,true,'Expected Python 3.12 cross-check execution')
})
test('deduplicate rediscovered copies, keep conflict branches and preserve two parents of one derivative',()=>{
  const m=compile(tideModel()),x=event(0,'ledger','1','GOLD AT QUAY'),y=event(1,'reprint','1','Gold at quay!')
  const a=fuse(m,[x,y]);near(a.bounds.berth[1].range[0],.74)
  assert.ok(a.bits>a.naiveBits);assert.equal(a.roots.length,1)
  const conflict=fuse(m,[x,{...y,value:'0'}])
  near(conflict.bounds.berth[1].range[0],.26);near(conflict.bounds.berth[1].range[1],.74)
  const b=[x,{...y,source:'Other dispatch'}]
  const c=fuse(m,[...b,event(2,'bell','0','', ['r0','r1'])])
  assert.equal(c.roots.length,2);assert.deepEqual(c.mixture,fuse(m,b).mixture)
  assert.deepEqual(fuse(m,[x,y],1),fuse(m,[x]))
})
test('authority, provenance and irreconcilable observation gates',()=>{
  const m=compile(tideModel())
  for(const a of [event(0,'unreleased'),event(0,'bell','1','',['r0']),event(0,'ledger','oops'),{...event(0,'plate'),answer:1},event(1,'plate')])assert.throws(()=>fuse(m,[a]))
  const q=custom({axes:['a'],values:[['p',1,'01'],['r',1,'01']],budget:2})
  const {spec,entries}=fromSurvey(q,[{key:'p0',value:1},{key:'p1',value:0}])
  const t=compile(spec),s=fuse(t,entries)
  assert.equal(s.status,'inconsistent');assert.equal(design(t,s).choice,null)
  assert.throws(()=>compile({...spec,prior:[2,-1]}))
})
test('decision loss, cost stops, access and non-myopic plan on imported survey',()=>{
  const {spec}=fromSurvey(survey('lock'),[])
  const m=compile(spec),s=fuse(m,[])
  assert.equal(design(m,s,{depth:1}).choice,'slip')
  assert.equal(design(m,s,{depth:2}).choice,'key')
  assert.equal(design(m,s,{depth:2,loss:'decision'}).choice,'key')
  assert.equal(design(m,s,{depth:2,penalty:4}).choice,null)
  assert.throws(()=>fuse(m,[event(0,'ledger','folio 1')]))
  const demo=compile(tideModel())
  assert.ok(!design(demo,fuse(demo,[])).options.some(o=>o.choice==='unreleased'))
})
test('one faulty source defeats the key, and repetition only rescues identified independent roots',()=>{
  assert.equal(resilience(survey('lock'),[],0).plan.worst,1)
  assert.equal(resilience(survey('lock'),[],1).plan.worst,8)
  const q=custom({axes:['x'],budget:3,values:range(3).map(i=>['reading '+i,1,'01'])})
  assert.equal(resilience(q).plan.worst,1)
  const a=resilience(q,[],1,null,{p0:'Quay tide',p1:'QUAY TIDE!',p2:'quay-tide'})
  assert.deepEqual(a.obstruction.pair,[0,1]);assert.equal(a.plan.worst,2)
})
test('source bound fidelity with BOM, fragment, tracking values, edited locator and digest',async()=>{
  const url='https://example.org/story?v=1&utm_term=a#heading',text='\ufeffedition Ω'
  const a=await acquirePublic(url,async (uri,o)=>{
    assert.equal(uri,'https://example.org/story?v=1');assert.equal(o.credentials,'omit')
    return new Response(text,{headers:{'content-type':'text/plain'}})
  })
  assert.equal(a.submittedLocator,url);assert.equal(a.text,text)
  assert.equal(a.artifactDigest,createHash('sha256').update(text).digest('hex'))
  const input={...a,scope:'WWW',title:'Folio',when:[1,1]}
  assert.equal((await admit(input)).retrievalLocator,a.url)
  await assert.rejects(admit({...input,text:'changed'}))
  await assert.rejects(admit({...input,retrievalLocator:'https://example.org/else'}))
})
test('passage mixing, unknown ancestry, repeated variables, chronology and joint reader revision',async()=>{
  assert.equal(expression('a=b+b'),expression('x=y+y'));assert.notEqual(expression('a=b+b'),expression('x=y+z'))
  const a='Amber glass marks the quay. Hold the copper key.',b='Red ink above the fold. Rain crossed the seal.'
  const docs=await Promise.all([a,b,a+' '+b,'Hold the copper key.','HOLD the copper key!'].map(async(text,i)=>({
    ...await admit({text,title:'Leaf '+i,when:[i,i],genre:'folio'}),control:i>2})))
  const g=study(docs),t=transmission(g)
  assert.equal(t.n,1);assert.equal(transmission(study(docs,'PRIVATE',3)).n,0)
  assert.deepEqual(transmission(study(docs,"PRIVATE",3)).paths[0].route.map(p=>p.j),[0,0,1,1])
  assert.deepEqual(t.paths[0].route.map(p=>p.j),[0,-1,1,1])
  assert.ok(t.paths.some(p=>!p.parents.length))
  const m=compile(inquiry(t,g)),a1=event(0,m.channels[0].key),a2=event(1,'Compare clocks'),a3=event(2,'Calibration strip')
  const s=fuse(m,[a1,a2]),ss=fuse(m,[a1,a2,a3])
  assert.ok(ss.bits<s.bits);assert.ok(ss.bounds.reader[1].range[0]>.98)
  assert.deepEqual(fuse(m,[a1,a2,a3],2),s)
})
test('event-history bounds cover censored causes and selective omissions, timing interruptions break a run',()=>{
  const r=eventHistory([{id:'A',lo:1,hi:1,cause:'closure'},{id:'B',lo:3,hi:null},{id:'C',lo:0,hi:null,missing:true}])
  assert.deepEqual(r.curve.find(x=>x.time===1).all.bounds,[1/3,2/3])
  assert.ok(r.likelihood[1]>=r.likelihood[0])
  assert.throws(()=>eventHistory([{id:'A',lo:2,hi:null,cause:'closure'}]))
  const rows=range(10).map(i=>({condition:'x',op:[0,0],observation:[i,i],closure:+(i<5)}))
  const p=breaks(rows)[0]
  assert.equal(p.split,5);assert.equal(p.all,252);near(p.conditionalP,2/252)
  rows[5].condition='B';assert.equal(breaks(rows).length,3)
})
test('withheld labels cannot steer the release policy, retraining would leak the shift',()=>{
  const train=challengeRows(),held=challengeRows(40)
  const a=releaseSearch(train,held),b=releaseSearch(train,held.map(r=>({...r,hidden:r.hidden^1})))
  assert.deepEqual(a.frontier,b.frontier)
  assert.deepEqual(a.results.map(r=>r.tree),b.results.map(r=>r.tree))
  const all=a.results.findIndex(r=>r.name==='Release 0, 1, 2, 3')
  near(a.results[all].held.success,1);near(b.results[all].held.success,0)
  assert.ok(consult(a.results[all].tree,k=>held[0].x[k]).path.length<=2)
  assert.throws(()=>releaseSearch(train,train))
})
test('a freshly rehashed lie passes digest verification but fails semantic replay',async()=>{
  const base=await toBench(survey(),[],null,[])
  const n=base.nodes[base.root_ir_id]
  const bogus=await createReconIR({plane:n.plane,instrumentId:n.instrument_id,atlas05Context:n.atlas05_context,
    payload:{...n.payload,state:{...n.payload.state,ids:[0]}},compositionalFalsifiers:n.compositional_falsifiers})
  const fake=exportReconIRBundle(bogus)
  assert.equal((await importAndQualifyReconIRBundle(fake)).valid,true)
  await assert.rejects(recoverSurvey(fake),/replay/)
  assert.equal((await recoverSurvey(base)).ids.length,4)
})
test('selective readers abstain on symmetric plates and impulsive impostors',()=>{
  for(const i of [0,1]){
    assert.equal(inspectChime(chime(i),8000).value,i)
    assert.equal(inspectPlate(plate(i),320).value,i)
  }
  const blank=new Uint8Array(320*144*4).fill(255),clicks=new Int16Array(8000)
  clicks[900]=clicks[2000]=3000
  assert.equal(relativePlate(blank,320),0);assert.equal(inspectPlate(blank,320).value,null)
  assert.equal(relativeChime(clicks),1);assert.equal(inspectChime(clicks,8000).value,null)
})
test('four case-bound exchanges verify commitments before accepting a solution, including two reciprocal cases',async()=>{
  for(const mode of modes.slice(1)){
    const first=await deal('veil',0,['maskA'],3),second=await deal('pilot',0,['bell'],0)
    assert.ok(!JSON.stringify(first.publication).includes(first.opening.salt))
    await assert.rejects(verifyDeal(first.publication,{...first.opening,world:2}))
    const a=await createSeat(null,mode,'test',first),b=await createSeat(a.welcome,null,'',mode===modes[3]?second:null)
    await a.pair(b.welcome)
    assert.equal(a.status().roster,b.status().roster)
    assert.deepEqual(support(first.publication,true),[0,1])
    const x=await a.act('lock',{guess:'x',share:'',finding:[3]}),y=await b.act('lock',{guess:'y',share:'',finding:[0,1]})
    await a.act('receive',y);await b.act('receive',x)
    const u=await a.act('open'),v=await b.act('open')
    await b.act('receive',u);await a.act('receive',v)
    assert.equal(a.status().other.body.secret.answer.guess,'y')
    assert.equal(grade(support(first.publication),[3]).complete,false)
    assert.throws(()=>grade([0,1],[1,1]))
  }
})

test('identical gated traces require a separate capture-continuity assumption',()=>{
  const p=new Int16Array(16000)
  for(let i=1200;i<5200;i++)if(i<3000||i>3020)p[i]=Math.round(1000*Math.sin(i*.4))
  assert.equal(resolveBursts(p,16000).value,null)
  assert.equal(resolveBursts(p,16000,true).value,1)
})
