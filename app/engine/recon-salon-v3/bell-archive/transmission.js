import {range,total,unique,check} from './field.js'
import {roots} from './archive.js'
import {factor} from './fusion.js'

// Each passage maintains token order and binding identity. Renaming a variable preserves
// incidence, but substituting a new variable for a repeated one changes the expression.
const tokens=s=>s.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu)??[]
export function expression(s) {
  const names=new Map()
  return (s.normalize('NFKC').match(/[\p{L}_][\p{L}\d_]*|\d+(?:\.\d+)?|[-+*/^=()<>]|→/gu)??[]).map(v=>{
    if(!/^\p{L}/u.test(v))return v
    if(!names.has(v))names.set(v,'v'+names.size)
    return names.get(v)
  }).join(' ')
}
function passage(text){
  const t=tokens(text), motifs=new Set()
  for(let k=0;k<t.length;k++){
    const u=t[k],v=t[k+1]
    if(v){
      motifs.add('pair '+u+' '+v)
      if(u===v)motifs.add('repeat '+u)
    }
    if(k>1)motifs.add('span '+t[k-2]+' → '+u)
    if(k>0&&t.lastIndexOf(u)>k)motifs.add('return '+(t.lastIndexOf(u)-k)+' '+u)
  }
  if(/[=→]/u.test(text))motifs.add('equation '+expression(text))
  return {text,motifs:[...motifs],t}
}
const segment=text=>text.split(/[\n;.!?]+/).filter(x=>x.trim()).map(t=>passage(t.trim()))
function band(k,n){
  if(!n)return [0,1]
  const z=1.96,p=k/n,d=1+z*z/n
  const m=(p+z*z/(2*n))/d,delta=z*Math.sqrt((p*(1-p)+z*z/(4*n))/n)/d
  return [Math.max(0,m-delta),Math.min(1,m+delta)]
}
function orderedOverlap(a,b){
  const d=new Uint16Array(b.length+1)
  for(const x of a){
    let prev=0
    for(let j=1;j<d.length;j++){
      const old=d[j]
      d[j]=x===b[j-1]?prev+1:Math.max(d[j],d[j-1])
      prev=old
    }
  }
  return d[b.length]
}

export function transmission(graph,index=graph.docs.length-1) {
  const docs=graph.docs, leaf=docs[index]
  check(leaf,'Select a document')
  const controls=graph.controls.filter(c=>c.genre===leaf.genre&&c.digest!==leaf.digest)
  const labels=roots(controls.map(d=>d.text)).labels
  const sets=unique(labels).map(l=>new Set(controls.flatMap((c,k)=>labels[k]===l?segment(c.text).flatMap(p=>p.motifs):[])))
  const n=sets.length
  const sources=range(docs.length).filter(j=>docs[j].when[1]<leaf.when[0]&&j!==index)
  // A composite cannot merge its own antecedents through a single-link bridge.
  const priorClusters=roots(sources.map(j=>docs[j].text)).labels
  const passages=docs.map(d=>segment(d.text))
  check(total(passages.map(p=>p.length))<=512&&passages.every(s=>s.every(p=>p.t.length<=160)),'Use a passage study of up to 512 clauses and 160 words per clause')
  const parts=passages[index]
  check(parts.length,'No documentary passages')
  const cache=new Map()
  const freq=f=>{
    if(!cache.has(f))cache.set(f,sets.filter(s=>s.has(f)).length)
    return cache.get(f)
  }
  // A collision control is a source cluster. Never multiply motif probabilities.
  const weight=f=>Math.log2((n+2)/(freq(f)+1))*(f.startsWith('equation ')?3:1)
  const matches=parts.map(p=>sources.map(j=>{
    const scores=passages[j].map((src,k)=>{
      const shared=p.motifs.filter(f=>src.motifs.includes(f))
      const common=shared.filter(f=>n&&freq(f)/n>=.5)
      const uncommon=shared.filter(f=>!common.includes(f))
      const coverage=total(uncommon.map(weight))/Math.max(.1,total(p.motifs.map(weight)))
      const order=orderedOverlap(p.t,src.t)/Math.max(1,p.t.length)
      const score=uncommon.length?coverage*(.65+.35*order):0
      return {j,k,score,order,shared:uncommon,templates:common}
    }).sort((a,b)=>b.score-a.score)
    return scores[0]??{j,k:-1,score:0,shared:[],templates:[]}
  }))
  // Viterbi over every admitted 0/1/2-parent set, including independent insertions.
  const families=[[]]
  for(const a of sources){
    families.push([a])
    for(const b of sources)if(a<b&&priorClusters[sources.indexOf(a)]!==priorClusters[sources.indexOf(b)])families.push([a,b])
  }
  const solve=family=>{
    const start={j:-1,score:0,route:[]}
    let states=[start]
    for(const row of matches) {
      const choices=[{j:-1,k:-1,score:.28,shared:[],templates:[]},...row.filter(c=>family.includes(c.j))]
      states=choices.map(c=>{
        const prev=states.map(s=>({s,value:s.score+c.score-(s.j!==c.j&&s.route.length?.14:0)})).sort((a,b)=>b.value-a.value)[0]
        return {j:c.j,score:prev.value,route:[...prev.s.route,c]}
      })
    }
    const best=states.sort((a,b)=>b.score-a.score)[0]
    return {parents:family,score:best.score-.32*family.length,route:best.route}
  }
  const paths=families.map(solve).filter(p=>p.parents.every(j=>p.route.some(r=>r.j===j))).sort((a,b)=>b.score-a.score)
  const motifs=unique(parts.flatMap(p=>p.motifs)).map(f=>{
    const carrying=range(docs.length).filter(j=>passages[j].some(p=>p.motifs.includes(f)))
    const denom=docs.filter(d=>d.title===leaf.title&&d.scope===leaf.scope&&d.url===leaf.url)
    const hits=denom.filter(d=>carrying.includes(docs.indexOf(d))).length
    return {feature:f,carrying,controlHits:freq(f),controlRoots:n,collisionBand:band(freq(f),n),
      series:[hits,denom.length],persistenceBand:band(hits,denom.length)}
  }).sort((a,b)=>a.controlHits-b.controlHits||b.carrying.length-a.carrying.length)
  const order=sources.map(j=>{
    const positions=matches.map(row=>row.find(v=>v.j===j)).filter(m=>m.score>.28).map(m=>m.k)
    let reversals=0
    positions.forEach((x,i)=>{reversals+=positions.slice(i+1).filter(y=>y<x).length})
    return {parent:j,mapped:positions,reversals}
  })
  const boundaries=parts.map((p,k)=>{
    const assignments=unique(paths.slice(0,4).map(a=>a.route[k].j))
    return {passage:k,assignments,alternatives:assignments.length}
  }).sort((a,b)=>b.alternatives-a.alternatives)
  return {titles:docs.map(d=>d.title),index,digest:leaf.digest,n,paths:paths.slice(0,8),order,motifs,
    parts:parts.map(p=>p.text),question:boundaries[0],standing:n<5?'insufficient comparison roots':'descriptive controls only'}
}

// Derive noisy counterfactual acquisitions from the actual competing alignments.
// The documentary score never enters the prior as if it were independent evidence.
export function inquiry(t,graph){
  const paths=t.paths.slice(0,6)
  check(paths.length>=2,'Need at least two surviving routes')
  const pathsN=paths.length
  const variables={descent:paths.map(p=>p.parents.length?'Source '+p.parents.join(' + '):'Convergence'),lag:['Early','Late'],reader:['Direct','Inverted']}
  const channels=[]
  const masks=new Set()
  for(let j=0;j<t.parts.length&&channels.length<7;j++){
    for(const parent of unique(paths.map(p=>p.route[j].j)).filter(id=>id>=0)){
      const mask=paths.map(p=>+(p.route[j].j===parent))
      if(unique(mask).length===1||masks.has(mask.join()))continue
      masks.add(mask.join())
      const key='Passage '+(j+1)+' from '+parent
      channels.push({...factor(key,['descent','lag','reader'],[pathsN,2,2],(a,b,c)=>mask[a]^b^c,.97),passage:j,parent,mask})
    }
  }
  const dates=graph.docs[t.index].when
  const gaps=paths.map(p=>p.parents.length?dates[0]-Math.max(...p.parents.map(j=>graph.docs[j].when[1])):null)
  const finite=gaps.filter(Number.isFinite).sort((a,b)=>a-b)
  const threshold=finite[Math.floor(finite.length/2)]
  if(finite.length)channels.push({...factor('Dated antecedent',['descent'],[pathsN],i=>gaps[i]!==null&&gaps[i]>=threshold,.94,2),minimumGap:threshold})
  channels.push(factor('Compare clocks',['lag'],[2],x=>x,.99),factor('Calibration strip',['reader'],[2],x=>x,.99))
  return {variables,target:'descent',budget:6,channels,edition:t.digest}
}
