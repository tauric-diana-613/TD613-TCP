import test from 'node:test'
import assert from 'node:assert/strict'
import {survey,custom,stock,policy,replay,toBench,bit,range,ablate} from '../app/engine/recon-salon-v3/bell-archive/field.js'
import {importAndQualifyReconIRBundle} from '../app/engine/recon-salon-v3/recon-ir.js'
import {observer,frontier,obstruction} from '../app/engine/recon-salon-v3/bell-archive/inverse.js'
import {admit,sourceURL,acquirePublic,roots,study,stemma,trajectory,interval,bridge} from '../app/engine/recon-salon-v3/bell-archive/archive.js'
import {createSeat,modes} from '../app/engine/recon-salon-v3/bell-archive/exchange.js'
import {plate,readPlate,chime,readChime,calibrate,relativeChime,relativePlate} from '../app/engine/recon-salon-v3/bell-archive/tide.js'
const at=(q,key,i)=>({key,value:q.ops.find(o=>o.key===key).values[i]})
test('unlocking a zero-bit observation strictly improves terminal risk',()=>{
  const q=survey('lock'),s=replay(q,[])
  assert.equal(policy(q,s,{depth:1}).key,'slip')
  for(const objective of ['expected','robust','worst']){
    const p=policy(q,s,{objective})
    assert.equal(p.key,'key')
    assert.equal(p.choices[0].branches[0].next,'ledger')
    assert.equal(p.choices[1].risk,objective==='worst'?4:2)
  }
  assert.throws(()=>replay(q,[at(q,'ledger',0)]))
  q.ops[1].authority='withheld'
  assert.equal(policy(q,s).key,'slip')
  assert.throws(()=>replay(q,[at(q,'key',0)]))
})
test('generated cases solve by policy on every hidden world without truth in the planner',()=>{
  for(const kind of Object.keys(stock).filter(k=>k!=='wager'))for(const variant of [0,7]){
    const q=survey(kind,variant)
    const walk=(history,hidden)=>{
      const s=replay(q,history)
      assert.deepEqual(s.ids,hidden)
      if(hidden.length===1)return
      const p=policy(q,s,{objective:'worst'})
      assert.equal(p.loss,1,kind)
      const first=p.choices[0]
      for(const b of first.branches){
        const e=at(q,p.key,b.worlds[0])
        walk([...history,e],hidden.filter(i=>at(q,p.key,i).value===e.value))
      }
    }
    walk([],range(q.prior.length))
  }
  assert.throws(()=>custom({axes:['x'],budget:3,values:[['bad',-1,'01']]}))
})
test('pair obstruction and transversal certificates agree with exhaustive ablation',()=>{
  const q=survey('phantom'),s=replay(q,[])
  const cert=obstruction(q,s.ids,i=>bit(i,0))
  assert.equal(cert.bases.length,3);assert.equal(cert.cuts.length,6)
  for(const a of ablate(q,s.ids,0)){
    assert.equal(a.worst===1,cert.bases.some(b=>b.every(k=>a.keys.includes(k))))
    assert.equal(a.worst>1,cert.cuts.some(c=>c.every(k=>!a.keys.includes(k))))
  }
  const e=at(q,'voice',1)
  assert.deepEqual(replay(q,[e]).ids,s.ids)
  assert.throws(()=>replay(q,[e,e]))
  const clone=structuredClone(q);clone.truth=5
  assert.deepEqual(policy(q,s),policy(clone,s))
})
test('target selection can reverse the first global choice, even on a uniform prior',()=>{
  const q=custom({axes:['x','y','z'],budget:1,values:[['balanced',1,'00110011'],['rare',1,'10000000']]})
  const s=replay(q,[])
  assert.equal(policy(q,s).key,'p0')
  assert.equal(policy(q,s,{target:0}).key,'p1')
  assert.ok(obstruction(q,s.ids,i=>i).alias)
})
test('recursive IR, as-of observation and mutation hold',async()=>{
  const q=survey('pilot'),a=at(q,'plate',1),b=at(q,'bell',1)
  assert.deepEqual(replay(q,[a,b],1),replay(q,[a]))
  const ir=await toBench(q,[a,b],{finding:1},[],[{text:'agree'},{text:'dispute'}])
  const result=await importAndQualifyReconIRBundle(ir)
  assert.equal(result.valid,true);assert.equal(result.verified_node_count,3)
  const altered=JSON.stringify(ir).replace('dispute','agree')
  assert.notEqual(altered,JSON.stringify(ir))
  assert.equal((await importAndQualifyReconIRBundle(altered)).valid,false)
})
test('multimodal alias survives both sensors until an independent clock fixes the gauge',()=>{
  const rows=[{channel:'mic',tick:1,value:1},{channel:'camera',tick:2,value:0},{channel:'anchor',tick:3,value:null}]
  assert.equal(calibrate(rows).length,2)
  rows.push({channel:'clock',tick:9,value:1})
  assert.equal(calibrate(rows).length,1)
  rows.push({channel:'anchor',tick:3,value:0})
  assert.equal(calibrate(rows).length,0);assert.ok(calibrate(rows,1).length>1)
  for(const i of [0,1]){
    assert.equal(readPlate(plate(i),320),i)
    assert.equal(readChime(chime(i)),i)
  }
  assert.equal(readPlate(new Uint8Array(100),5),null)
  assert.equal(readChime(new Int16Array(300)),null)
})
test('content association collapses 80 copies and exposes common-template false positives',()=>{
  const copies=range(80).map(i=>'Quay note '+(i%2?'KELLP':'kellp')+'!'.repeat(i))
  assert.equal(roots(copies).clusters,1)
  assert.equal(roots(['river','sand']).clusters,2)
  assert.equal(roots(['common form','common form']).clusters,1)
})
test('source boundary and opt-in comparative replay preserve access and chronology',async()=>{
  const url='https://example.org/a?edition=3&utm_source=q#about'
  assert.equal(sourceURL(url),'https://example.org/a?edition=3')
  for(const v of ['file:///a','http://localhost','https://127.0.0.1','https://u:p@example.org'])assert.throws(()=>sourceURL(v))
  const r=await acquirePublic(url,async(u,o)=>{
    assert.equal(u,sourceURL(url));assert.equal(o.credentials,'omit');assert.equal(o.redirect,'error')
    assert.equal(o.body,undefined);return new Response('Public', {headers:{'Content-Type':'text/plain'}})
  })
  const a=await admit({title:'t',text:'Quay slip in rain.',when:[0,1]})
  const b=await admit({title:'t',text:'Quay slip in rain. Book changed.',when:[2,3]})
  const c=await admit({...r,title:'p',scope:'WWW',when:[3,4]})
  assert.equal(stemma([a,b,c],'PRIVATE').docs.length,2)
  assert.equal(stemma([a,b,c],'WWW').docs.length,1)
  assert.equal(stemma([a,b,c],'COMPARE').docs.length,3)
  assert.deepEqual(stemma([a,b,c],'COMPARE',1),stemma([a]))
  assert.ok(stemma([a,b]).nodes[1].continuity.changed)
  assert.ok(stemma([a,b,c],'COMPARE').nodes[1].unordered.includes(2))
  const g=stemma([a,b]),steps=[{key:'trace',value:1},{key:'date',value:0},{key:'parent',value:1}]
  assert.equal(bridge(g,steps,2).lenses.length,2)
  assert.equal(bridge(g,steps).lenses.length,1)
  assert.equal(bridge(g,steps,0).possible.length,8)
})
test('right censoring, skipped stage, separate closure and non-comparable runs',()=>{
  const r=[10,11,12].map(t=>({op:[0,1],inst:[2,3],faithful:[t,null],observation:[t,t],closure:.5,variance:.2}))
  const last=()=>trajectory(r).at(-1)
  assert.deepEqual(last().pi,[1,3]);assert.deepEqual(last().faithGap,[11,null])
  assert.equal(last().run,3);assert.equal(last().zone,false)
  r[1].missing='selective';assert.equal(last().run,1)
  r[2].inst=[9,10];assert.equal(last().zone,true)
  r[2].closure=1;assert.equal(last().rupture,false)
  r[2].op=null;r[2].closure=.3;assert.equal(last().rupture,null)
  assert.deepEqual(interval([[1,9],[4,7]]),[4,7]);assert.equal(interval([[0,1],[4,5]]),'inconsistent')
})
test('symbolic synthesis fits withheld nonlinear, memory, receiver and switching mechanisms',()=>{
  const r=range(15).map(i=>({x:i%7-3,prev:(i*3)%5-2,clock:i,sensor:i%2}))
  const probe=r.slice().reverse()
  for(const f of [v=>v.x**2+2*v.sensor,v=>Math.max(v.x,v.prev),v=>v.x*(v.clock>=4?2:1),v=>2*v.x+v.prev,v=>1+3*v.x]){
    const fit=observer(r.map(v=>({...v,y:f(v)})),probe)
    assert.ok(fit.classes.some(c=>c.forecast.every((v,i)=>Math.abs(v-f(probe[i]))<1e-12)))
  }
  assert.equal(observer(r.map(v=>({...v,y:Math.sin(v.x)+Math.cos(v.clock)})),probe).classes.length,0)
  const same=r.slice(0,5).map(v=>({...v,sensor:0,y:v.x**2}))
  assert.ok(observer(same,probe).classes.length>=1)
  const bad=[...same,{...same[0],y:777}]
  assert.equal(observer(bad,probe).classes.length,0)
})
test('individual and pairwise safety fails jointly, with a nontrivial frontier',()=>{
  const f=frontier()
  for(const m of [0,1,2,3,4,5,6])assert.equal(f.rows[m].gain,0)
  assert.equal(f.rows[7].gain,.5);assert.equal(f.rows[7].adaptive.success,.5)
  assert.equal(frontier(.5,3).rows[7].adaptive.success,1)
  assert.equal(frontier(.8).rows[7].gain,1-.8)
  assert.equal(new Set(f.pareto.map(r=>r.gain)).size,3)
})
test('duet binds seats, both locks, challenge, openings and opposing receipts across all modes',async()=>{
  for(const mode of modes){
    const a=await createSeat(null,mode,'public case'),b=await createSeat(a.welcome),stranger=await createSeat()
    await assert.rejects(stranger.pair(b.welcome))
    await a.pair(b.welcome)
    const x=await a.act('lock',{share:'1',guess:'my sealed answer'}),y=await b.act('lock',{share:'0',guess:'other'})
    assert.ok(!JSON.stringify(x).includes('my sealed answer'))
    await assert.rejects(a.act('open'));await assert.rejects(a.act('lock',{}))
    const forged=structuredClone(y);forged.body.digest='f'.repeat(64)
    await assert.rejects(a.act('receive',forged));await assert.rejects(stranger.act('receive',x))
    await a.act('receive',y);await b.act('receive',x);await assert.rejects(a.act('receive',y))
    const first=await a.act('open'),second=await b.act('open')
    await a.act('receive',second);await b.act('receive',first)
    if(mode===modes[0])assert.equal(a.fusion(),1)
    await a.act('review','agree');await a.act('receive',await b.act('review','dispute'))
    assert.equal(a.status().reviews.length,2)
    await assert.rejects(b.act('receive',first))
  }
})
test('compass wager switches both adaptive branches under prior ambiguity',()=>{
  const q=survey('wager'),s=replay(q,[])
  const [p,r,w]=['expected','robust','worst'].map(objective=>policy(q,s,{objective}))
  assert.equal(p.key,'bearing2');assert.equal(r.key,'bearing3')
  assert.deepEqual(p.choices[0].branches.map(b=>b.next),['bearing0','bearing1'])
  assert.deepEqual(r.choices[0].branches.map(b=>b.next),['bearing0','bearing4'])
  assert.equal(w.loss,5);assert.ok(w.choices.find(c=>c.key===p.key).risk>w.loss)
})
test('instant registration can coexist with a modeled beacon, without a High Π zone',()=>{
  const [t]=trajectory([{observation:[3,3],op:[1,1],inst:[1,1],closure:.2,influence:.8,window:1,variance:.2}])
  assert.equal(t.beacon,true);assert.equal(t.zone,false);assert.equal(t.run,1)
})
test('a late comparison control cannot change earlier collision estimates or appear in a replay export',async()=>{
  const a=await admit({title:'edition',text:'Hold the copper key.',when:[4,6],genre:'folio'})
  const b={...await admit({title:'earlier form',text:a.text,when:[1,2],genre:'folio'}),control:true}
  assert.deepEqual(study([a,b],'PRIVATE',1),study([a]))
  assert.equal(study([a,b]).nodes[0].features[0].collisions,1)
  assert.equal(study([a,b],'WWW').visible.length,0)
  assert.throws(()=>study([a,b],'PRIVATE',-1))
})
test('Paper II and Aperture clocks admit opposite signs, missing evidence and right censoring',()=>{
  const row={op:[3,3],inst:[5,6],observation:[10,10],closure:.4}
  const [missing,opposite,censored]=trajectory([row,{...row,pds:[7,8],ire:[5,6]},{...row,pds:[1,2],ire:[10,null]}])
  assert.equal(missing.nlf,null)
  assert.deepEqual(opposite.nlf,[-3,-1])
  assert.deepEqual(opposite.pi,[2,3])
  assert.equal(opposite.opposite,true)
  assert.deepEqual(censored.nlf,[8,null])
})
test('relative decoder restores attenuated stimuli, preserves abstention and exposes a failure boundary',()=>{
  for(const i of [0,1]){
    const pcm=chime(i).map(v=>Math.round(v/16))
    const image=plate(i).map((v,k)=>k%4===3?v:Math.round(v*.62))
    assert.equal(readChime(pcm),null);assert.equal(readPlate(image,320),null)
    assert.equal(relativeChime(pcm),i);assert.equal(relativePlate(image,320),i)
    assert.equal(relativePlate(plate(i),320),i);assert.equal(relativeChime(chime(i)),i)
  }
  assert.equal(relativeChime(new Int16Array(5000)),null)
  const impulses=new Int16Array(5000);impulses[500]=2000;impulses[1080]=2000
  assert.equal(relativeChime(impulses),1,'two clicks impersonate two bells')
  assert.equal(relativeChime(impulses,16000),0,'incorrect time base merges clicks')
  assert.equal(relativePlate(new Uint8Array(100),5),null)
})
