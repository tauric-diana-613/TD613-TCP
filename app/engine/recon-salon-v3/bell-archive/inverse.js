import {range,partition,total,unique,bit,check,entropy} from './field.js'

// Refit a sparse symbolic model at each prefix. Intercepts and scales are inferred, not class labels.
// Columns may interact, including memory and observation coordinates.
export function observer(rows,probes,tolerance=1e-8,resolution=tolerance) {
  check(Number.isFinite(tolerance)&&tolerance>=0&&Number.isFinite(resolution)&&resolution>=0,'Finite nonnegative error radii required')
  check(probes.length<=256,'Use at most 256 interventions')
  // Blind a supplied probe to all response, label and answer fields, even in the recommendation.
  probes=probes.map(({x,prev,clock,sensor})=>({x,prev,clock,sensor}))
  check(rows.length>=3&&rows.length<=128&&[...rows,...probes].every(r=>[r.x,r.prev,r.clock,r.sensor].every(Number.isFinite))&&rows.every(r=>Number.isFinite(r.y)),'Supply 3–128 complete instrument trials')
  const basis={
    x:r=>r.x, prior:r=>r.prev, t:r=>r.clock, receiver:r=>r.sensor,
    turn:r=>Math.sign(r.x-r.prev), peak:r=>Math.max(r.x,r.prev),
    square:r=>r.x*r.x,abs:r=>Math.abs(r.x)
  }
  for(const t of unique(rows.map(r=>r.clock)).slice(1,10)) basis['step@'+t]=r=>+(r.clock>=t)
  const atoms=Object.entries(basis)
  const terms=[...atoms]
  for(let i=0;i<8;i++) for(let j=i;j<atoms.length;j++){
    const [a,f]=atoms[i],[b,g]=atoms[j]
    terms.push([a+'·'+b,r=>f(r)*g(r)])
  }
  const models=[]
  const dot=(a,b)=>total(a.map((v,i)=>v*b[i]))
  const mean=v=>total(v)/v.length
  const centered=v=>v.map(x=>x-mean(v))
  const y=rows.map(r=>r.y), Y=centered(y)
  const vectors=terms.map(([,f])=>rows.map(f))
  const columns=vectors.map(centered)
  function fit(i,j) {
    const X=columns[i],Z=j==null?X.map(()=>0):columns[j]
    // Twice-orthogonalized, column-scaled QR. A small coefficient can encode a large effect.
    const norm=Math.hypot(...X)
    if(!norm||!Number.isFinite(norm))return
    const q=X.map(x=>x/norm)
    let v=0,cross=0
    if(j!=null){
      cross=dot(q,Z)
      const z=Z.map((val,k)=>val-cross*q[k])
      const correction=dot(q,z)
      cross+=correction
      const residual=z.map((val,k)=>val-correction*q[k])
      const diagonal=Math.hypot(...residual)
      if(!Number.isFinite(diagonal)||diagonal<=32*Number.EPSILON*rows.length*Math.hypot(...Z))return
      v=dot(residual.map(val=>val/diagonal),Y)/diagonal
      if(v===0)return
    }
    const u=(dot(q,Y)-cross*v)/norm
    if(u===0||!Number.isFinite(u)||!Number.isFinite(v))return
    const bias=mean(y)-u*mean(vectors[i])-(j==null?0:v*mean(vectors[j]))
    const predict=r=>bias+u*terms[i][1](r)+(j==null?0:v*terms[j][1](r))
    const errors=rows.map(r=>Math.abs(predict(r)-r.y))
    const error=Math.max(...errors)
    const forecast=probes.map(predict)
    if(!Number.isFinite(error)||!forecast.every(Number.isFinite))return
    const coefficients=[{term:'1',value:bias},{term:terms[i][0],value:u}]
    if(j!=null)coefficients.push({term:terms[j][0],value:v})
    const formula=coefficients.map(c=>String(c.value)+(c.term==='1'?'':'·'+c.term)).join(' + ')
    models.push({formula,coefficients,error,bad:errors.map((e,k)=>e>tolerance?k:null).filter(k=>k!==null),forecast})
  }
  for(let i=0;i<terms.length;i++) {
    fit(i,null)
    for(let j=i+1;j<terms.length;j++) fit(i,j)
  }
  models.push({formula:String(mean(y)),error:Math.max(...Y.map(Math.abs)),forecast:probes.map(()=>mean(y))})
  models.sort((a,b)=>a.error-b.error)
  const survivors=models.filter(m=>m.error<=tolerance)
  const classes=partition(survivors,m=>JSON.stringify(m.forecast)).map(([,ms])=>({aliases:ms.map(m=>m.formula),forecast:ms[0].forecast}))
  // Exact equality of the stored response vector is transitive. Overlap of noisy
  // observations is not. Never take the transitive closure of interval overlap.
  const tests=probes.map((probe,k)=>({
    probe,...forecastRisk(classes.map(c=>c.forecast[k]),resolution)
  })).sort((a,b)=>a.worst-b.worst||b.separated-a.separated||b.bits-a.bits)
  return {status:classes.length?'partial fit':'unknown / misspecified',tested:models.length,classes,best:models[0],
    test:classes.length>1&&tests[0]?.separated>0?tests[0]:null,tolerance,resolution,
    openFamily:interpolationObstruction(rows,probes),memory:memoryFit(rows,probes,tolerance)}
}

export function forecastRisk(values,radius){
  check(Number.isFinite(radius)&&radius>=0&&values.every(Number.isFinite),'Invalid measurement model')
  const sorted=[...values].sort((a,b)=>a-b)
  let worst=0,start=0,separated=0
  for(let end=0;end<sorted.length;end++){
    while(start<end&&sorted[end]-sorted[start]>2*radius)start++
    worst=Math.max(worst,end-start+1)
    separated+=start
  }
  const cells=partition(sorted,x=>x)
  return {worst,separated,bits:entropy(cells.map(([,g])=>g.length)),outcomes:cells.map(([v,g])=>[v,g.length])}
}

// A constructive obstruction, not a vote for interpolation. For every untested x*,
// L(x)+a P(x)/P(x*) interpolates every reading and shifts the prediction by a.
export function interpolationObstruction(rows,probes) {
  const byX=partition(rows,r=>r.x)
  if(byX.some(([,g])=>unique(g.map(r=>r.y)).length>1))return {status:'single-valued input model contradicted'}
  const nodes=byX.map(([x])=>x), dd=byX.map(([,g])=>g[0].y)
  const probe=probes.find(p=>!nodes.includes(p.x))
  if(!probe)return {status:'no fresh abscissa',nodes}
  for(let d=1;d<nodes.length;d++)for(let j=nodes.length-1;j>=d;j--)
    dd[j]=(dd[j]-dd[j-1])/(nodes[j]-nodes[j-d])
  let prediction=dd.at(-1)
  for(let j=nodes.length-2;j>=0;j--)prediction=dd[j]+(probe.x-nodes[j])*prediction
  return {status:'unbounded at fresh input',nodes,at:probe.x,
    newton:dd.every(Number.isFinite)?dd:null,base:Number.isFinite(prediction)?prediction:null,
    family:'L(x) + a ∏ᵢ ((x − xᵢ) / (x* − xᵢ))',allowedShift:'any real'}
}

// A stateful extension beyond the sparse row vocabulary. Estimate a relay's
// thresholds and initial state from ordered trials and preserve tied intervals.
export function memoryFit(rows,probes,tolerance){
  const levels=unique(rows.map(r=>r.y))
  if(levels.length!==2||rows.some((r,i)=>i&&rows[i-1].clock>=r.clock))return []
  const grid=unique(rows.map(r=>r.x)).sort((a,b)=>a-b)
  const fits=[]
  for(let a=0;a<grid.length-1;a++)for(let b=a+1;b<grid.length;b++)for(const initial of levels){
    let state=initial,flips=0,ok=true
    function step(x) {
      const next=x<=grid[a]?Math.min(...levels):x>=grid[b]?Math.max(...levels):state
      if(next!==state)flips++
      return state=next
    }
    for(const row of rows)if(Math.abs(step(row.x)-row.y)>tolerance){ok=false;break}
    if(ok&&flips>=2){
      const last=state
      fits.push({low:grid[a],high:grid[b],initial,last,forecast:probes.map(p=>{state=last;return step(p.x)})})
    }
  }
  return fits
}

// Exact finite release experiments. The protected target is evaluated only in the scoring join.
// Each action reads a public projection. The adaptive policy has a global action budget per path.
export function frontier(bias=.5,budget=2) {
  check(bias>0&&bias<1&&Number.isInteger(budget)&&budget>=0&&budget<=5,'Invalid prior or horizon')
  const release=['A','B','A⊕B⊕S','A ? B : A⊕B⊕S','A ? A⊕B⊕S : B']
  const truth=range(8).map(i=>bit(i,2))
  const prior=truth.map(s=>(s?bias:1-bias)/4)
  const visible=range(8).map(i=>{
    const a=bit(i,0),b=bit(i,1),c=a^b^bit(i,2)
    return [a,b,c,a?b:c,a?c:b]
  })
  const prob=g=>total(g.map(i=>prior[i]))
  const score=(g,f)=>Math.max(...partition(g,f).map(([,c])=>prob(c)))
  const base=Math.max(bias,1-bias)
  const evaluate=(ids,allowed,turns)=>{
    const stop={success:score(ids,i=>truth[i]),path:[]}
    if(!turns) return stop
    return allowed.reduce((best,j)=>{
      const groups=partition(ids,i=>visible[i][j])
      if(groups.length<2) return best
      const branches=groups.map(([value,g])=>({value,...evaluate(g,allowed.filter(k=>k!==j),turns-1)}))
      const success=total(branches.map(b=>b.success))
      return success>best.success+1e-12?{success,path:[release[j],branches]}:best
    },stop)
  }
  const rows=range(32).map(mask=>{
    const allow=range(5).filter(j=>bit(mask,j))
    const cells=partition(range(8),i=>allow.map(j=>visible[i][j]).join('')).map(([,g])=>g)
    const util=total(cells.map(g=>(2*score(g,i=>visible[i][0]+2*visible[i][1])+score(g,i=>visible[i][2]))/3))
    const joint=total(cells.map(g=>score(g,i=>truth[i])))
    const worst=Math.max(...cells.map(g=>score(g,i=>truth[i])/prob(g)))
    const adaptive=evaluate(range(8),allow,budget)
    return {mask,names:allow.map(i=>release[i]),util,joint,worst,gain:joint-base,adaptive}
  })
  const pareto=rows.filter(x=>!rows.some(y=>y.util>=x.util&&y.joint<=x.joint&&(y.util>x.util||y.joint<x.joint)))
  const minimal=rows.filter(x=>x.joint>base+1e-10&&!rows.some(y=>x!==y&&(x.mask&y.mask)===y.mask&&y.joint>base+1e-10))
  return {base,rows,pareto,minimal}
}

// Dual certificate. Minimal cuts hit every remaining distinguishing set (including higher order).
export function obstruction(q,ids,target) {
  const ops=q.ops.filter(o=>o.authority==='fiction'&&!o.suspect)
  const differences=[]
  for(const i of ids) for(const j of ids) if(i<j&&target(i)!==target(j)) {
    const mask=total(ops.map((o,k)=>o.values[i]!==o.values[j]?2**k:0))
    differences.push({i,j,mask})
  }
  const covers=range(1<<ops.length).filter(m=>differences.every(d=>d.mask&m)&&ops.every((o,k)=>!bit(m,k)||!o.after||ops.some((p,j)=>p.key===o.after&&bit(m,j))))
  const minimal=ms=>ms.filter(m=>!ms.some(v=>m!==v&&(v&m)===v)).map(m=>ops.filter((_,k)=>bit(m,k)).map(o=>o.key))
  const cuts=range(1<<ops.length).filter(m=>covers.every(c=>c&m))
  return {alias:differences.find(d=>!d.mask)??null,bases:minimal(covers),cuts:minimal(cuts)}
}
