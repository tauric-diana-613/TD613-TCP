// Run only with verified handoff derivatives. Never import participant code.
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {readFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import assert from 'node:assert/strict'
import {inspect,strategy,closure,exposures,sample} from '../app/engine/recon-salon-v3/bell-archive/foundry.js'
import {world,makeCase,probe,voyage} from '../app/engine/recon-salon-v3/bell-archive/voyage.js'
import {trajectory,sourceURL} from '../app/engine/recon-salon-v3/bell-archive/archive.js'
import {verifyDeal} from '../app/engine/recon-salon-v3/bell-archive/duet.js'
const [estate,baseline,glass]=process.argv.slice(2).map(p=>resolve(p))
const lab=join(estate,'rulefield-second-to-seventh-order/packages/rulefield/lab')
const rule=name=>import(pathToFileURL(join(lab,name+'.mjs')))
const prior=name=>import(pathToFileURL(join(baseline,'app/engine',name+'.js')))
const old=await prior('recon-salon-v3/bell-archive/duet')
const locator=await prior('recon-salon-v3/bell-archive/archive')
const custody=await prior('reconstruction-lab/types-and-custody')
const url='https://example.org/d?edition=a%20b&flag&sig=%7e&utm_source=test#passage'
const context={kind:'pilot',variant:0,events:[{key:'plate',value:0}]},opening={world:0,salt:''}
const forged={...context,commitment:await custody.sha256Hex({context,opening})}
assert(await old.verifyDeal(forged,opening))
await assert.rejects(verifyDeal(forged,opening))
const result={priorLocator:locator.sourceURL(url),newLocator:sourceURL(url),emptyOpening:{forged,opening,auditedAccepted:true,newRejected:true}}
assert.notEqual(result.priorLocator,result.newLocator)
const F=createRequire(import.meta.url)(join(glass,'portable/fibres.js'))
const labs={}
function compare(name,rows,project,target){
  // Translate only the partition. Internal semantic labels never enter the public readings.
  const tokens=rows.map(x=>createHash('sha256').update(JSON.stringify(project(x))).digest('hex')),latent=rows.map(x=>JSON.stringify(target(x)))
  assert(!tokens.includes(undefined)&&!latent.includes(undefined))
  const names=rows.map((_,i)=>'row'+i)
  const code=(xs,i)=>[...new Set(xs)].indexOf(xs[i])
  const c=makeCase(name,'Closed synthetic projections',2,['Target','Visible'],names.map((id,i)=>world(id,[code(latent,i),code(tokens,i)])),
   [probe('visible','Declared projection','Observer',1),probe('echo','Copy','Editions',1,[],[],'visible','copy')])
  const m=F.compile({states:names.map((id,i)=>({id,target:latent[i]})),channels:[{id:'project',outputs:Object.fromEntries(names.map((id,i)=>[id,tokens[i]]))}]})
  let ambiguous=0
  for(const [i,token] of tokens.entries()){
    const v=sample(c,[],'visible',i)
    const expected=F.inspect(m,[{id:'reading',channel:'project',token}]).targets
    const a=inspect(c,[v]),b=inspect(c,[v,{id:'echo',value:v.value}])
    assert.deepEqual(a.ids,b.ids)
    assert.deepEqual(new Set(a.ids.map(j=>latent[j])),new Set(expected))
    if(expected.length>1)ambiguous++
  }
  labs[name]={worlds:rows.length,ambiguous,prior:new Set(latent).size,worst:strategy(c,[],0).worst,copyGain:0,otherKernel:'Fibres'}
}
const rows=obj=>Object.entries(obj).filter(([k])=>k.startsWith('world_')).map(e=>e[1])
compare('II',rows((await rule('second_order_institution')).buildFiveCounterworlds()),w=>w.summary.summary_text,w=>w.ground_truth_suppression)
compare('III',rows((await rule('third_order_notary')).buildTwoCertifiedWorlds()),w=>w.admitted_record,w=>w.ground_truth_history.history_id)
compare('IV',rows((await rule('fourth_order_interpretive_labor')).buildSemanticCounterworlds()),w=>[w.restricted_literal_P_L,w.contextual_classifier],w=>w.substantive_property_q)
const conditions=Object.values((await rule('fifth_order_decision_channel')).evaluateFourRemedyConditions().conditions)
compare('V',conditions,w=>w.source_words_exposed,w=>w.semantic_leakage_I_Q_D_bits??'unreported')
compare('VI',rows((await rule('sixth_order_anticipatory_testimony')).buildTwoIdenticalAdministrativeRecords()),w=>w.actual_filed_objection_Q,w=>w.underlying_grievance_G)
const silent=Object.values((await rule('seventh_order_independent_metrology')).buildFourSilentWorlds().worlds)
compare('VII',silent,w=>w.administrative_record,w=>w.current_t1.G)
compare('VII+sensor',silent,w=>[w.administrative_record,w.current_t1.H],w=>w.current_t1.G)
result.labs=labs
const {auditObservationalClosure}=await rule('counterworld_loom')
const gaps=[]
for(const seq of [[0,0,1],[1,0,0],[0,1,0]]){
 const values=seq.map((x,i)=>({id:String(i),x,now:0}))
 const old=auditObservationalClosure(values,w=>w.now,w=>({...w,now:w.x}))
 const c=makeCase('Counterworld','Pair order audit',1,['Next'],values.map(w=>world(w.id,[w.x])),[probe('read','Next','Observer',0)])
 const a=closure(c)[0]
 assert(!old.closed&&a.diameter===1&&a.separatedPairs===2)
 gaps.push({seq,old:old.commutative_deficit_norm,new:a.diameter,pairs:a.separatedPairs})
}
assert.deepEqual(gaps.map(x=>x.old),[0,1,1])
result.counterworld=gaps
const aperture=readFileSync(join(estate,'aperture-v33-alpha/Aperture_v3_3-alpha.html'),'utf8')
assert(aperture.includes('!!(Number.isFinite(raw.tOp)&&closure<1)'))
let same=0,held=0
for(const op of [null,1,9])for(const closure of [null,0,.5,1]){
 const row=trajectory([{op:op?[op,op]:null,inst:[8,8],observation:[8,8],closure}])[0]
 if(row.rupture===null){held++;continue}
 assert.equal(row.rupture,Number.isFinite(op)&&closure<1);same++
}
result.timestampBranch={same,held,scope:'literal timestamp branch, not full runtime'}
const ribbons=voyage(8)
result.thirdBit=exposures(ribbons,[{id:'blue',value:1},{id:'ochre',value:0}])[0].increment
console.log(JSON.stringify(result,null,2))
