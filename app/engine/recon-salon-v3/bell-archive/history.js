import {check,range,unique,total} from './field.js'
import {trajectory} from './archive.js'

// Interval-censored first transition. Observed time is a bound, never filled with a midpoint.
// Right-censored observations can also allocate mass to an unresolved tail.
export function eventHistory(events,{causes=['closure','registration'],iterations=800}={}) {
  check(events.length>0&&events.length<=256&&new Set(events.map(e=>e.id)).size===events.length&&causes.length>0&&causes.length<=4,'One receipt per distinct event')
  for(const e of events){
    check(e.id&&(!e.cause||causes.includes(e.cause))&&Number.isFinite(e.lo)&&(e.hi===null||Number.isFinite(e.hi)&&e.hi>=e.lo),'Expected a finite lower bound and finite or open upper bound')
    check(!(e.cause&&e.hi===null),'Right censoring cannot reveal the eventual cause')
  }
  const times=unique(events.flatMap(e=>[e.lo,e.hi]).filter(Number.isFinite)).sort((a,b)=>a-b)
  const grid=times.flatMap(time=>causes.map(cause=>({time,cause})))
  grid.push({time:null,cause:'unresolved'})
  const supports=events.map(e=>range(grid.length).filter(i=>{
    const g=grid[i]
    return e.missing|| (e.hi===null?(g.time===null||g.time>e.lo):
      (g.time!==null&&g.time>=e.lo&&g.time<=e.hi&&(!e.cause||g.cause===e.cause)))
  }))
  check(supports.every(s=>s.length),'Impossible chronology')
  let mass=grid.map(()=>1/grid.length),iteration=0,delta=1
  const likelihood=p=>total(supports.map(s=>Math.log(total(s.map(i=>p[i])))))
  const start=likelihood(mass)
  while(iteration++<iterations&&delta>1e-9){
    const next=mass.map(()=>0)
    for(const s of supports){
      const sum=total(s.map(k=>mass[k]))
      check(sum>0,'Loss of support')
      for(const k of s)next[k]+=mass[k]/sum/events.length
    }
    delta=Math.max(...next.map((x,i)=>Math.abs(x-mass[i])))
    mass=next
  }
  const curve=times.map(t=>{
    const measure=c=>{
      const within=i=>grid[i].time!==null&&grid[i].time<=t&&(!c||c===grid[i].cause)
      const estimated=total(mass.filter((_,i)=>within(i)))
      const guaranteed=events.filter(e=>!e.missing&&e.hi!==null&&e.hi<=t&&(!c||c===e.cause)).length
      const possible=events.filter(e=>e.missing||((e.hi===null?e.lo<t:e.lo<=t)&&(!c||!e.cause||c===e.cause))).length
      return {fraction:estimated,bounds:[guaranteed/events.length,possible/events.length]}
    }
    return {time:t,all:measure(null),causes:Object.fromEntries(causes.map(c=>[c,measure(c)]))}
  })
  const missing=events.filter(e=>e.missing).length
  return {curve,missing,converged:delta<=1e-9,delta,iterations:iteration-1,likelihood:[start,likelihood(mass)],
    atoms:grid.map((g,i)=>({...g,mass:mass[i]})).filter(a=>a.mass>1e-10),
    assumption:'Discrete support EM under ignorable coarsening. Bounds leave selective omissions unconstrained.'}
}

// Exact permutation reference for the maximum split contrast, conditioning on run size.
// Restrict to contiguous, non-overlapping acquisition windows at one measurement condition.
export function breaks(rows){
  const results=trajectory(rows),stretches=[]
  let group=[],previous
  for(const r of results) {
    const row=rows[r.i]
    if(row.missing||r.rupture===null){previous=null;continue}
    if(!previous||previous.condition!==row.condition||previous.observation[1]>=row.observation[0]){
      group=[];stretches.push(group)
    }
    group.push({i:r.i,bit:+r.rupture});previous=row
  }
  return stretches.map(g=>{
    const n=g.length
    if(n<4||n>18)return {from:g[0].i,n,status:'need 4–18 comparable observations'}
    const a=g.map(r=>r.bit),ones=total(a)
    function contrast(v) {
      let split=2,best=0,s=v[0]
      for(let k=2;k<=n-2;k++){
        s+=v[k-1]
        const stat=(n*s-k*ones)**2/(k*(n-k))
        if(stat>best){best=stat;split=k}
      }
      return {split,best}
    }
    const c=contrast(a)
    let all=0,exceed=0
    function permute(v,k){
      if(k<0||k>n-v.length)return
      if(v.length===n){
        all++
        if(contrast(v).best>=c.best-1e-12)exceed++
        return
      }
      permute([...v,0],k)
      permute([...v,1],k-1)
    }
    permute([],ones)
    return {n,from:g[0].i,split:c.best?g[c.split].i:null,statistic:c.best,exceed,all,conditionalP:exceed/all,assumption:'exchangeability within this stretch'}
  })
}
