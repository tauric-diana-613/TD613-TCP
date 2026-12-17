import {validate,inspect,score,closure,exposures} from './foundry.js'
import {range,bit,unique,check,H} from './field.js'
import {expression} from './transmission.js'
import {roots} from './archive.js'
import {same} from './contract.js'
export const chapters=[
 ['01 · Orthogonal Triangulation','Two independent 1-bit sensors bisect four hypotheses across Sector (West/East) and Timing Window (Early/Late). Calibrations may invert on new draws—verify rules before locking your support set.'],
 ['02 · Citogenesis Trap','Three reports carry identical surface identifiers (two are derivative copies of one primary source). Paying credits for derivative reprints adds 0.00 bits of independent evidence.'],
 ['03 · Dark Channel & Abstention','A critical diagnostic channel is dark (closed). Reconstruct every surviving hypothesis without hallucinating an unsupported singleton; report the full compatible support set.'],
 ['04 · Non-Myopic Unlock','One greedy step offers an immediate 1-bit split, whereas spending 1 credit on a zero-bit access key unlocks the complete target ledger on the next turn.'],
 ['05 · Poisoned Feed Quarantine','One incoming report contradicts the ledger (suspect corruption). Quarantine the poisoned source so zero valid hypotheses are dropped, then cross-verify with independent channels.'],
 ['06 · Stateful Probe Order','The target instrument carries memory of your immediately preceding reading. Reordering your probes separates target identity from observer-induced hysteresis.'],
 ['07 · Structural Philology','Two documents share invariant equation binding (r = s + s <-> x = y + y) despite surface renaming. Combine structural binding with colophon verification while preserving common-form alternatives.'],
 ['08 · Dual-Clock Rupture Audit','Registration arrived at hour 8. Separate ordinary bureaucratic delay from open rupture, clock reset, and censored missing records—late registration alone never certifies rupture.'],
 ['09 · Conditional Release Pinch','Coordinate 1 (Mark) is masked across two shares and a braided XOR channel. Any 1 or 2 releases leak 0.00 bits; combining all 3 leaks 1.00 bit. Identify which single channel to withhold.'],
 ['10 · Joint Multi-Surface Recon','Thirty-two hypotheses spanning philological binding, rupture clocks, noisy plates, and joint release index under one shared 5-credit collection budget.']
]
export function probe(id,title,tool,slot,steps=[],labels=[],after='',quality='original',cost=1){
  return {id,title,tool,slot,steps,labels,after,quality,cost}
}
export const world=(name,state,path=[],edges=[],weight=1)=>({name,state,path,edges,weight})
export function makeCase(title,brief,budget,axes,worlds,probes){
  return validate({schema:'salon.foundry/2',title,brief,budget,axes,worlds,probes})
}
export function voyage(n,seed=0,hard=false){
  check(Number.isInteger(n)&&chapters[n]&&Number.isInteger(seed)&&seed>=0&&seed<=65535,'Unknown crossing')
  const [title,brief]=chapters[n],F='Fusion',O='Observer',E='Editions',T='Clocks',S='Shield'
  let axes=['East','Late','Mirror'].slice(0,n===0?2:3),budget=axes.length
  const count=2**axes.length
  const bank=['Sector 0 (West)','Sector 1 (East)'],bell=['Window 0 (Early)','Window 1 (Late)']
  const rot=k=>bit(seed,k)?[['flip',0]]:[]
  const lamp=probe('lantern','Sample Signal A',F,0,rot(0),bank)
  const sound=probe('bell','Sample Timing B',T,1,rot(1),bell)
  const glass=probe('glass','Verify Calibration C',O,2,[],['Clear','Reversed'])
  let probes=[lamp,sound]
  let worlds=range(count).map(i=>{
    const s=axes.map((_,j)=>bit(i,j))
    return world(['S0','S1'][s[0]]+' · '+(s[1]?'late':'early')+(s.length===3?(s[2]?' · mirrored':' · direct'):''),s,[s[0],s[1]],[[s[0],s[1]]],hard?1+(i+seed)%4:1)
  })
  if(n===1)probes=[probe('stamp','Read primary dispatch',E,0,[],['Token W','Token E']),...['Laundered copy 1','Laundered copy 2'].map((x,i)=>probe('print'+i,x,E,0,[],['TOKEN, W','TOKEN, E'],'stamp','copy')),sound,glass]
  if(n===2)probes.push({...glass,quality:'closed'})
  if(n===3){
    probes=[lamp,probe('key','Acquire access key (0 bits)',O,0,[['mod',1]],['Unlocked']),probe('folio','Query master index',E,0,[['past',2]],worlds.map(w=>w.name),'key')]
    worlds.forEach((w,i)=>w.path.push(i));budget=2
  }
  if(n===4)probes=[probe('rumor','Spoofed feed (quarantine)',E,0,[['flip',0]],bank,'','suspect'),probe('audit','Independent verification',F,0,[],bank),sound,glass]
  if(n===5)probes=[lamp,probe('pulse','Memory-coupled pulse',O,1,[['xor',2],['lag',bit(seed,2)],['mod',2]]),glass,probe('echo','Squared disparity check',O,1,[['xor',2],['power',2]])]
  if(n===6||n===7||n===9){
    const names=['Revision','Common form','Mixed descent','Convergence']
    const causes=['Open breach','Ordinary delay','Clock reset','Missing leaf']
    axes=['Source','Cause','Mirror','Operation','Closure','Recognition','Binding']
    const formulas=['r=s+s','x=y+y','a=b+c','d=e+f']
    const code=unique(formulas.map(expression))
    worlds=range(n===9?32:8).map(i=>{
      const f=n===7?(i%2):i%4,r=n===6?(i>>2):n===7?(i>>1):((i>>2)%4),mirror=n===9?(i>>4):bit(seed,2)
      return world(names[f]+' · '+causes[r]+(mirror?' · R':' · L'),[f,r,mirror,[1,6,7,1][r],[0,1,1,2][r],[12,9,10,255][r],code.indexOf(expression(formulas[f]))],[0,1,r,8],[[0,f],[1,r]],hard?1+f:1)
    })
    const edition=probe('binding','Compare binding patterns',E,6,[],['r = s + s ↔ x = y + y','a = b + c ↔ d = e + f'])
    const witness=probe('witness','Check colophon',E,0,[['mod',2]],['Source plate','Other plate'],'binding')
    const operation=probe('act','Date operation',T,3,[],[],n===9?'binding':'')
    const closure=probe('close','Examine closure',T,4,[],['Open','Faithful','Unobserved'])
    const screen=probe('scan','Read distorted plate',F,0,[['mod',2],['xor',2]])
    const date=probe('date','Find recognition time',T,5,[],[],'act','original',2)
    probes=[edition,witness,operation,closure,date,screen,{...glass,after:'scan'},probe('mask','Release combined index',S,0,[['xor',1],['xor',2]])]
    budget=n===9?5:4
  }
  if(n===8){
    axes=['Mark','Channel A','Channel B']
    worlds.forEach(w=>w.name='State '+w.state.join(''))
    probes=[probe('blue','Release Channel A',S,1),probe('ochre','Release Channel B',S,2),probe('braid','Release XOR Braid',S,0,[['xor',1],['xor',2]])]
  }
  // Public permutation changes the chart without supplying a seed for the private draw.
  const offset=seed%worlds.length
  return makeCase(title,brief,Math.max(1,budget-Number(hard)),axes,worlds.slice(offset).concat(worlds.slice(0,offset)),probes)
}
export function originalCase(){
  return makeCase('Directed Signal Relay','Determine which relay order activated the three gates. Match the directed edge sensor and modulo-7 accumulator.',3,['Gate','Flow'],[
    world('Path-A',[1,2],[0,1,2],[[1,3]]),world('Path-B',[1,2],[2,1,0],[[3,1]]),world('Path-C',[2,1],[1,0,2],[[2,3]]),world('Path-D',[2,1],[0,2,1],[[2,3]])],
    [probe('pipe','Inspect directed edge','Fusion',0,[['edge',3]]),probe('flow','Square flow state','Observer',1,[['power',2]]),probe('order','Read sequence accumulator','Clocks',0,[['fold',3],['mod',7]],[],'pipe')])
}
export function bench(c,events,answer=null){
  const s=inspect(c,events),w=c.worlds,series=s.frames.map(f=>({tool:f.tool,id:f.id,root:f.source,reading:f.reading,remaining:f.left,worlds:f.ids,bits:f.entropy}))
  const axes=c.axes.map((name,j)=>({name,values:unique(s.ids.map(i=>w[i].state[j])),uncertainty:H(s.ids,s.weights,i=>w[i].state[j])}))
  const counterfactuals=s.frames.map(f=>{
    const before=inspect(c,events,f.time-1),p=before.menu.find(x=>x.p.id===f.id)
    return {probe:f.id,partitions:p.groups,information:p.gain,used:f.quality!=='suspect'}
  })
  return {schema:'salon.bench/2',closure:closure(c,events),exposures:exposures(c,events),case:c,events,series,axes,counterfactuals,answer,assessment:answer?score(c,events,answer):null,standing:'fiction only'}
}
export function restoreBench(x){
  check(x.schema==='salon.bench/2'&&same(x,bench(x.case,x.events,x.answer)),'Bench does not replay')
  return x
}
// Bridge admitted, already scoped editions into rival histories. Keep convergence alive
// even on perfect structural recurrence. Never use the observations as author labels.
export function editionsCase(texts){
  check(texts.length>=2&&texts.length<=32&&texts.every(t=>typeof t==='string'&&t.length<=64000),'Select at least two admitted editions')
  const groups=roots(texts),last=texts.at(-1)
  const motifs=t=>unique((t.match(/[a-z]\s*=\s*[a-z](?:\s*[+*\-]\s*[a-z])+/gi)||[]).map(expression))
  const obs=motifs(last),seen=new Set()
  const lines=t=>unique(t.toLowerCase().normalize('NFKC').split(/[.!?\n]/).map(l=>l.trim()).filter(l=>l.length>=8))
  const final=new Set(lines(last))
  const candidates=texts.slice(0,-1).map((t,i)=>{
    const shared=[...motifs(t).filter(f=>obs.includes(f)),...lines(t).filter(l=>final.has(l))]
    const root=groups.labels[i],first=seen.has(root)
    if(shared.length)seen.add(root)
    return {edition:i+1,root,first,shared:unique(shared)}
  }).filter(x=>x.shared.length&&!x.first).slice(0,5)
  const paths=[[],...candidates.flatMap((x,i)=>[[x],...candidates.slice(i+1).filter(y=>x.shared.some(k=>!y.shared.includes(k))&&y.shared.some(k=>!x.shared.includes(k))).map(y=>[x,y])])]
  const worlds=paths.flatMap(p=>[0,1].map(lag=>world((p.length?'Via '+p.map(x=>x.edition).join(' + '):'Common form or independent')+' · '+(lag?'late':'early'),[p[0]?.edition??0,p[1]?.edition??0,lag],p.map(x=>x.edition),p.map(x=>[x.edition,texts.length]))))
  return makeCase('Cross-Edition Lineage Model','Counterfactual hypothesis table compiled from scoped document overlap. Test delayed clocks, reader inversion, and competing ancestry.',3,['First parent','Second parent','Late'],worlds,[probe('collation','Audit source count','Editions',1,[['equal',0]]),probe('when','Date release timing','Clocks',2),probe('lens','Test inverted reader','Observer',0,[['xor',2]]),probe('source','Check second antecedent','Fusion',1,[],[],'collation')])
}
