import {check,range,partition,total,unique} from './field.js'

// Model sees training outcomes, candidate projection columns and prices.
// The frozen policy evaluation accepts one authorized reading at a time.
export function learnSignals(signals,labels,budget){
  function fit(ids,available,left){
    const counts=partition(ids,i=>labels[i]).sort((a,b)=>b[1].length-a[1].length)
    const [vote,base]=counts[0]
    let best={vote,hits:base.length,work:0}
    if(!left||base.length===ids.length)return best
    for(const column of available){
      const groups=partition(ids,i=>signals[i][column])
      if(groups.length<2)continue
      const children=groups.map(([value,subset])=>({value,tree:fit(subset,available.filter(k=>k!==column),left-1)}))
      const hits=total(children.map(c=>c.tree.hits)),work=ids.length+total(children.map(c=>c.tree.work))
      if(hits>best.hits||hits===best.hits&&work<best.work)best={column,vote,children,hits,work}
    }
    return best
  }
  return fit(range(signals.length),range(signals[0].length),budget)
}
export function consult(tree,read) {
  const path=[]
  while(tree.children){
    const value=read(tree.column)
    path.push([tree.column,value])
    const child=tree.children.find(c=>c.value===value)
    if(!child)break
    tree=child.tree
  }
  return {prediction:tree.vote,path}
}
export function releaseSearch(training,held,budget=2){
  const dim=training[0]?.x?.length
  check(dim>=2&&dim<=5&&training.length>=4&&held.length>=1&&training.length+held.length<=512&&Number.isInteger(budget)&&budget>=0&&budget<=3,'Use 2–5 columns, up to 512 rows and a budget of 0–3')
  const both=[...training,...held]
  check(new Set(both.map(r=>r.id)).size===both.length&&both.every(r=>typeof r.id==='string'&&r.id.trim()&&r.x.length===dim&&r.x.every(v=>[0,1].includes(v))&&[r.use,r.hidden].every(v=>typeof v==='string'||Number.isInteger(v))),'Distinct row IDs, binary readings and categorical targets required')
  const transforms=[{name:'Withhold all',map:x=>[]}]
  for(let mask=1;mask<2**dim;mask++){
    const cols=range(dim).filter(j=>mask>>j&1)
    transforms.push({name:'Release '+cols.join(', '),map:x=>cols.map(j=>x[j])})
    if(cols.length>1){
      const parity=x=>cols.reduce((v,j)=>v^x[j],0)
      transforms.push({name:'Parity '+cols.join(', '),map:x=>[parity(x)]})
      for(const j of range(dim).filter(j=>!cols.includes(j))){
        transforms.push({name:'Parity '+cols.join(', ')+' with '+j,map:x=>[parity(x),x[j]]})
      }
    }
  }
  // Select using the training estate only. Report held-out scores after freezing the menu.
  const menu=transforms.map(({name,map})=>{
    const s=training.map(r=>map(r.x))
    const tree=learnSignals(s,training.map(r=>r.hidden),budget)
    const utility=learnSignals(s,training.map(r=>r.use),s[0].length)
    const cells=partition(range(s.length),i=>s[i].join(''))
    const hits=cells.map(([,ids])=>Math.max(...partition(ids,i=>training[i].hidden).map(([,g])=>g.length)))
    return {name,map,tree,utility,fit:{gain:tree.hits/training.length,use:utility.hits/training.length,
      worst:Math.max(...hits.map((h,k)=>h/cells[k][1].length)),joint:total(hits)/training.length}}
  })
  const pareto=menu.filter(x=>!menu.some(y=>y.fit.gain<=x.fit.gain&&y.fit.use>=x.fit.use&&(y.fit.gain<x.fit.gain||y.fit.use>x.fit.use)))
  const results=menu.map(({name,map,tree,utility,fit})=>{
    const trials=held.map(r=>{
      const obs=map(r.x)
      const a=consult(tree,j=>obs[j])
      const b=consult(utility,j=>obs[j])
      return {correct:+(a.prediction===r.hidden),served:+(b.prediction===r.use),count:a.path.length}
    })
    const mean=k=>total(trials.map(t=>t[k]))/trials.length
    return {name,fit,tree,held:{success:mean('correct'),use:mean('served'),meanQueries:mean('count')}}
  })
  const baseline=results[0].held.success
  for(const r of results)r.held.gain=r.held.success-baseline
  return {baseline,frontier:pareto.map(p=>p.name),results}
}
export function challengeRows(offset=0){
  return range(32).map(i=>{
    const a=i&1,b=i>>1&1,c=i>>2&1,d=i>>3&1
    return {id:'row'+(i+offset),x:[a,b,c,d],use:a^b,hidden:a?c:d}
  })
}
