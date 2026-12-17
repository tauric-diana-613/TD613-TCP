// Exact support propagation. A survey is public geometry only. A reading is a separate input.
import {importAndQualifyReconIRBundle,createReconIR, defaultHeldFirebreaks, exportReconIRBundle} from '../recon-ir.js'
import {sha256Hex} from '../../reconstruction-lab/types-and-custody.js'

export const range = n => Array.from({length:n},(_,i)=>i)
export const unique = a => [...new Set(a)]
export const bit = (x,i) => x >> i & 1
export const check = (ok,msg) => { if(!ok) throw Error(msg) }
export const partition = (ids, f) => {
  const bins = new Map()
  for(const i of ids) {
    const k=f(i)
    if(!bins.has(k)) bins.set(k,[])
    bins.get(k).push(i)
  }
  return [...bins]
}
export const total = a => a.reduce((s,v)=>s+v,0)
export function entropy(weights) {
  const s=total(weights)
  return s ? -total(weights.filter(x=>x>0).map(x=>x/s*Math.log2(x/s))) : 0
}
export const mass = (ids,p) => total(ids.map(i=>p[i]))
export const H = (ids,p,t=i=>i) => entropy(partition(ids,t).map(([,g])=>mass(g,p)))
export const stock = {
  pilot:['First light','Read the plate and count the bell strikes. Recover the berth and watch.',2,2],
  lock:['The silent key','A clerk offers the register only after you spend a turn opening the vault. Resolve all three coordinates.',3,2],
  echo:['The choir of copies','Three slips quote a single dispatch. Find the berth, watch and lens before the tide turns.',3,3],
  phantom:['Phantom tide','A reversed lens and a late clock can impersonate a moved ship. Reconstruct the berth, clock, lens and log.',4,4],
  stem:['The split folio','Trace a borrowed line, a late entry, an inverted seal and a second source.',4,4],
  rupture:['Two ledgers','Determine whether action preceded the record, whether closure failed and whether the zone threshold was crossed. A gap alone cannot establish rupture.',3,3],
  operator:['The mirror room','Reconstruct offset, memory and sensor reversal from binary input trials. The middle coordinate decides whether the previous input matters.',3,3],
  wager:['The compass wager','Two turns cannot identify all four coordinates. Find the smallest defensible set of worlds. Try expected, robust and worst-case plans on the bench.',4,2],
  veil:['A veil of three','Three masked releases. Recover the hidden bit and both masks.',3,3]
}
export function survey(kind='pilot',variant=0) {
  check(Object.hasOwn(stock,kind)&&Number.isInteger(variant)&&variant>=0&&variant<256,'Unknown survey')
  const [title,brief,n,budget]=stock[kind], ids=range(2**n)
  const axes=(kind==='rupture'?['operation at 1 h','incomplete closure','late record']:kind==='operator'?['offset','memory','reverse']:kind==='veil'?['secret','mask A','mask B']:kind==='stem'?['borrowing','late entry','inversion','mixture']:['east berth','late clock','mirror','copy']).slice(0,n)
  const ops=[]
  function add(key,name,channel,f,cost=1,after='',labels=['0','1'],note='') {
    ops.push({key,name,channel,cost,after,labels,note,authority:'fiction',values:ids.map(i=>f(bit(i,0),bit(i,1),bit(i,2),bit(i,3),i))})
  }
  const plate=['West','East'], strikes=['One','Two']
  if(kind==='wager') {
    const masks=['0011111110101101','0101000001011000','1100100000110110','1100000010101100','1111001010101111']
    masks.forEach((m,j)=>add('bearing'+j,'Bearing '+(j+1),'spatial',(_x,_y,_z,_w,i)=>Number(m[i]),1,'',['0','1'],'Observation table row '+(j+1)))
  } else if(kind==='rupture') {
    add('op','Observe operation','temporal',x=>x,1,'',['Never','Hour 1'],'Action must be finite')
    add('closure','Audit closure','documentary',(x,y)=>y,1,'',['C = 1','C = 0.4'],'Incomplete below 1')
    add('inst','Date registration','temporal',(x,y,z)=>z,1,'',['Hour 2','Hour 10'],'Variance 0.1 · zone requires rupture and Π above 6')
    add('beacon','Inspect zone','relational',(x,y,z)=>x&y&z,1,'',['Outside','Inside'],'operation AND incomplete AND late')
  } else if(kind==='operator') {
    add('zero','Zero input · previous 0','intervention',(x,y,z)=>x^z,1,'',['0','1'],'offset XOR reverse')
    add('memory','Zero input · previous 1','intervention',(x,y,z)=>x^y^z,1,'',['0','1'],'offset XOR memory XOR reverse')
    add('reference','Calibrate receiver','intervention',(x,y,z)=>z,1,'',['0','1'],'reverse')
    add('one','Unit input · previous 0','intervention',(x,y,z)=>1^x^z,1,'',['0','1'],'1 XOR offset XOR reverse')
  } else if(kind==='veil') {
    add('maskA','Blue strip','spatial',(s,a)=>a)
    add('maskB','Ochre strip','relational',(s,a,b)=>b)
    add('release','Braided release','documentary',(s,a,b)=>s^a^b,1,'',['0','1'],'secret XOR A XOR B')
  } else if(kind==='lock') {
    add('slip','Read the quay slip','spatial',x=>x,1,'',plate,'berth')
    add('key','Open the vault','access',()=>0,1,'',['Open'],'Opens the register')
    add('ledger','Inspect the register','documentary',(x,y,z,w,i)=>i,1,'key',ids.map(i=>'folio '+(i+1)),'All coordinates')
  } else {
    const simple=kind==='pilot'||kind==='echo', geometry=bit(variant,0)
    add('plate','Develop plate','visual',(x,y,z)=>x^(simple?0:z)^geometry,1,'',plate,(simple?'berth':'berth XOR mirror')+(geometry?' XOR 1':''))
    add('bell','Play hydrophone','acoustic',(x,y)=>y^(simple?0:x)^bit(variant,1),1,'',strikes,(simple?'clock':'berth XOR clock')+(bit(variant,1)?' XOR 1':''))
    if(kind==='echo') {
      ;['Aster tide misspelt KELLP','ASTER, tide — misspelt kellp!','aster tide MISSPELT kellp'].forEach((t,j)=>add('slip'+j,'Slip '+(j+1),'documentary',x=>x,1,'',plate,t))
      add('lens','Check the lens','relational',(x,y,z)=>z,1,'',['Clear','Reversed'],'mirror')
    } else if(!simple) {
      if(kind==='stem'){
        ops[0].note=ops[0].note.replace('berth','borrowing').replace('mirror','inversion')
        ops[1].note=ops[1].note.replace('berth','borrowing').replace('clock','late entry')
      }
      add('stamp','Date the entry','temporal',(x,y)=>y,1,'',['On time','Delayed'],axes[1])
      add('shore','Survey the mark','spatial',x=>x,1+bit(variant,2),'',['0','1'],axes[0])
      add('link','Trace the seal','relational',(x,y,z,w)=>z^w,1,'',['Same','Opposed'],axes[2]+' XOR '+axes[3])
      add('leaf','Read the colophon','documentary',(x,y,z,w)=>w,1,'',['0','1'],axes[3])
      add('voice','Contradictory report','testimony',x=>x^1,1,'',plate,'Uncalibrated. Retain both possibilities.')
      ops.at(-1).suspect=true
    }
  }
  return {kind,title,brief,variant,axes,budget,ops,prior:ids.map(()=>1),signal:kind==='phantom'&&bit(variant,2)?'attenuated':'ordinary'}
}

export function custom({axes,values,budget}) {
  check(Array.isArray(axes)&&axes.length>=1&&axes.length<=4&&axes.every(a=>typeof a==='string'&&a.trim()&&a.length<=32),'Use 1–4 axis names')
  const prior=range(2**axes.length).map(()=>1)
  check(Number.isInteger(budget)&&budget>=1&&budget<=5&&Array.isArray(values)&&values.length>0&&values.length<=8,'Budget 1–5, up to eight readings')
  const ops=values.map(([name,cost,mask],j)=>{
    check(typeof name==='string'&&name.length<=40&&Number.isInteger(cost)&&cost>0&&cost<=5&&typeof mask==='string'&&/^[01]+$/.test(mask)&&mask.length===prior.length,'Give each probe a cost and one bit per world')
    return {name,cost,values:[...mask].map(Number),key:'p'+j,labels:['0','1'],channel:'custom',authority:'fiction',after:'',note:'Partition '+mask}
  })
  return {kind:'custom',title:'Original survey',brief:'Resolve the coordinates of your own observation table.',axes,ops,budget,prior}
}

export function replay(q,events,asOf=events.length) {
  let ids=range(q.prior.length), budget=q.budget
  const used=[],frames=[{ids,budget,bits:H(ids,q.prior)}]
  for(const e of events.slice(0,asOf)) {
    const o=q.ops.find(v=>v.key===e.key)
    check(o&&o.authority==='fiction'&&!used.includes(o.key)&&budget>=o.cost&&(!o.after||used.includes(o.after)),'Unavailable observation')
    check(o.values.includes(e.value),'Reading outside instrument range')
    used.push(o.key)
    budget-=o.cost
    const before=ids
    if(!o.suspect) ids=ids.filter(i=>o.values[i]===e.value)
    frames.push({ids,budget,bits:H(ids,q.prior),eliminated:before.filter(i=>!ids.includes(i)),conflict:!ids.length})
  }
  return {ids,budget,used,frames}
}

// Bellman recurrence. Robust risk lets the prior change at each decision node (rectangular ambiguity).
export function policy(q,state,{objective='expected',depth=5,target=null,priors=[q.prior,q.prior.map((p,i)=>p*(i===0?12:1))]}={}) {
  const memo=new Map(), coord=target===null?i=>i:i=>bit(i,target)
  const worst=objective==='worst', robust=objective==='robust'
  const models=robust?priors:[q.prior]
  const available=q.ops.filter(o=>o.authority==='fiction'&&!o.suspect)
  function plan(ids,left,used,d) {
    const key=[ids.join('.'),left,[...used].sort().join('.'),d].join('/')
    if(memo.has(key)) return memo.get(key)
    const loss=worst?unique(ids.map(coord)).length:Math.max(...models.map(p=>H(ids,p,coord)))
    const choices=[]
    if(d>0&&left>0&&ids.length>1&&loss>(worst?1:0)) for(const o of available){
      if(used.includes(o.key)||o.cost>left||(o.after&&!used.includes(o.after))) continue
      const parts=partition(ids,i=>o.values[i])
      const next=parts.map(([v,g])=>({v,g,plan:plan(g,left-o.cost,[...used,o.key],d-1)}))
      const risk=worst?Math.max(...next.map(a=>a.plan.loss)):Math.max(...models.map(p=>total(next.map(a=>mass(a.g,p)/mass(ids,p)*a.plan.loss))))
      const expectedCost=o.cost+total(next.map(a=>mass(a.g,q.prior)/mass(ids,q.prior)*a.plan.cost))
      const separates=q.axes.filter((_,j)=>unique(ids.map(i=>bit(i,j))).length>1&&next.every(a=>unique(a.g.map(i=>bit(i,j))).length===1))
      choices.push({key:o.key,risk,expectedCost,separates,branches:next.map(a=>({value:a.v,worlds:a.g,next:a.plan.key}))})
    }
    choices.sort((a,b)=>Math.abs(a.risk-b.risk)>1e-10?a.risk-b.risk:a.expectedCost-b.expectedCost)
    const first=choices[0], improve=first&&first.risk<loss-1e-10
    const result={key:improve?first.key:null,loss:improve?first.risk:loss,cost:improve?first.expectedCost:0,stopLoss:loss,choices}
    memo.set(key,result)
    return result
  }
  const result=plan(state.ids,state.budget,state.used,depth)
  return {...result,nodes:memo.size}
}

export function ablate(q,ids=range(q.prior.length),target=null) {
  const ops=q.ops.filter(o=>!o.suspect&&o.authority==='fiction')
  return range(2**ops.length).map(mask=>{
    const set=ops.filter((_,j)=>bit(mask,j))
    const groups=partition(ids,i=>set.map(o=>o.values[i]).join('/'))
    const span=g=>unique(g.map(i=>target===null?i:bit(i,target))).length
    return {keys:set.map(o=>o.key),worst:Math.max(0,...groups.map(([,g])=>span(g))),classes:groups.length}
  })
}

export async function toBench(q,events,decision,assistance,reviews=[]) {
  const ancestors=[]
  for(let n=0;n<=events.length;n++) {
    const history=events.slice(0,n), state=replay(q,history), p=policy(q,state)
    const observation=history.at(-1)??null
    const ir=await createReconIR({
      plane:'P1_ACQUISITION',instrumentId:'bell-archive.survey.v1',
      parents:ancestors.slice(-1),atlas05Context:{
        edition_provenance:{edition:await sha256Hex(q),sequence:n},
        epistemic_coordinates:{compatible:state.ids,latent:q.axes},
        covariance_and_nullity_state:{supportOnly:true,contradiction:!state.ids.length},
        negative_control_outcomes:[],lineage_cluster_ids:unique(state.used.map(key=>q.kind==='echo'&&key.startsWith('slip')?'dispatch':key)),
        held_firebreaks:defaultHeldFirebreaks()
      },
      payload:{survey:n===0?q:null,observation,state,policy:p,closure:n===events.length?{decision,assistance,reviews}:null},
      compositionalFalsifiers:[{id:'support',passed:state.ids.length>0}]
    })
    ancestors.push(ir)
  }
  return exportReconIRBundle(ancestors.at(-1),ancestors.slice(0,-1))
}

// Hash integrity alone is insufficient. Rebuild the admitted public model and
// independently replay every prefix before letting a saved investigation resume.
export async function recoverSurvey(bundle) {
  const checked=await importAndQualifyReconIRBundle(bundle)
  check(checked.valid,checked.errors.join(', '))
  const nodes=[]
  for(let id=bundle.root_ir_id;id;){
    const n=bundle.nodes[id]
    check(n.instrument_id==='bell-archive.survey.v1'&&n.parent_ir_ids.length<=1&&nodes.length<10,'Expected a Bell Archive survey chain')
    nodes.unshift(n);id=n.parent_ir_ids[0]
  }
  check(nodes.length===Object.keys(bundle.nodes).length,'Unrelated nodes')
  const s=nodes[0].payload.survey
  const q=s.kind==='custom'?custom({axes:s.axes,budget:s.budget,values:s.ops.map(o=>[o.name,o.cost,o.values.join('')])}):survey(s.kind,s.variant)
  check(await sha256Hex(q)===await sha256Hex(s),'Survey model changed')
  const events=nodes.slice(1).map(n=>n.payload.observation)
  for(const e of events){
    const o=q.ops.find(o=>o.key===e.key)
    check(o&&(e.cost===undefined||e.cost===o.cost)&&(e.authority===undefined||e.authority===o.authority)&&(e.channel===undefined||e.channel===o.channel),'Observation metadata conflict')
  }
  const {decision,assistance,reviews}=nodes.at(-1).payload.closure
  const regenerated=await toBench(q,events,decision,assistance,reviews)
  check(regenerated.root_ir_id===bundle.root_ir_id,'Recorded support, policy or ancestry failed replay')
  const ids=replay(q,events).ids
  const authorized=decision?.truth
  const assessment=!decision?'Unclosed study':!Number.isInteger(authorized)||!q.prior[authorized]?'Invalid answer declaration':
    !ids.includes(authorized)?'Contradiction with declared key':ids.length===1?'Unique under recorded readings':'Several worlds remain'
  return {q,events,assistance,reviews,assessment,ids,declared:decision,standing:'Internal replay only. Claims and declared key lack independent custody.'}
}
