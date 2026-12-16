import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {survey,replay,policy,range,ablate,stock,bit} from '../app/engine/recon-salon-v3/bell-archive/field.js'
import {obstruction,frontier} from '../app/engine/recon-salon-v3/bell-archive/inverse.js'
import {readPlate,readChime} from '../app/engine/recon-salon-v3/bell-archive/tide.js'
import {roots} from '../app/engine/recon-salon-v3/bell-archive/archive.js'
const dir=process.argv[2]
const predictions=range(32).map(i=>{
  const rgb=readFileSync(dir+'/'+i+'.ppm').subarray(-48000)
  const pixels=new Uint8Array(64000)
  for(let j=0;j<16000;j++)pixels.set(rgb.subarray(3*j,3*j+3),j*4)
  const audio=readFileSync(dir+'/'+i+'.pcm')
  const pulses=readChime(Int16Array.from(range(16000),k=>audio.readInt16LE(k*2)))
  return [readPlate(pixels,200),pulses===null?null:pulses+1]
})
const answer=readFileSync(dir+'.answers.json')
const {key,seed}=JSON.parse(answer)
const score=p=>({n:p.length,visual:p.filter((a,i)=>a[0]===key[i][0]).length,
  acoustic:p.filter((a,i)=>a[1]===key[i][1]).length,joint:p.filter((a,i)=>a.join()===key[i].join()).length})
const direct=[[0,1],[1,2],[0,1],[1,2]]
const lock=survey('lock'),state=replay(lock,[]),greedy=policy(lock,state,{depth:1}),full=policy(lock,state)
const f=frontier(), q=survey('phantom')
const chorus=range(80).map(i=>(i%2?'ASTER':'aster')+' tide, misspelt KELLP'+'.'.repeat(i))
const result={schema:'td613.astra.witness/1',standing:'SYNTHETIC_ONLY',seed,keySha:createHash('sha256').update(answer).digest('hex'),
  instrument:score(predictions),direct:seed==='a2dae4cfde4e71eee2e5062f64e3e831'?{recorded:direct,score:score(direct),failure:'trial 2 pulse count, zero based',authority:'single read, same operator, no independent custody'}:null,
  greedy,full,regretBits:full.choices.find(c=>c.key===greedy.key).risk-full.loss,
  caseRisks:Object.keys(stock).map(kind=>{const q=survey(kind,7);return [kind,policy(q,replay(q,[]),{objective:'worst'}).loss]}),
  observedClusters:roots(chorus).clusters,phantom:obstruction(q,replay(q,[]).ids,i=>bit(i,0)),ablation:ablate(q,undefined,0),
  minimalLeaks:f.minimal.map(r=>[r.mask,r.gain]),frontier:f.pareto.map(r=>[r.mask,r.util,r.gain])}
console.log(JSON.stringify(result,null,2))
