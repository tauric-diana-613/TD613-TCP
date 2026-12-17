import {validate,inspect,score,closure,exposures} from './foundry.js'
import {range,bit,unique,check,H} from './field.js'
import {expression} from './transmission.js'
import {roots} from './archive.js'
import {same} from './contract.js'
export const chapters=[
 ['The first crossing','A ferry vanished from the ledger. Find its bank and watch. Read the lantern, then the bell. Keep every route consistent with both.'],
 ['Three blue stamps','Three papers repeat the same misspelling. Each costs a tide mark. Find which of them can actually change your conclusion.'],
 ['A missing leaf','Two journeys cast one shadow. Name every history the archive still permits, even when one feels more plausible.'],
 ['The dry key','You have two turns. A brass key shows nothing, but unlocks a register. Compare that route with an immediately useful slip.'],
 ['The counterfeit','A reversed stamp contradicts the ledger. Quarantine the suspect report. Test the glass with an independent reading.'],
 ['The returning wave','The reader carries the previous signal. Change the order of your trials and separate the event from the instrument.'],
 ['A second hand','The dock copy shares an equation with a missing leaf. Decide which transmissions survive a binding test and an independent colophon.'],
 ['The long interval','Registration came at hour 8. Test ordinary delay, broken closure, missing records and clock change. A late entry alone earns no rupture finding.'],
 ['Three ribbons','The first coordinate is a protected mark. Test how two strips and a braided release combine. Which one would you withhold?'],
 ['The drowned register','Two ledgers disagree. Follow an edition to its release time, test the reader, and reconstruct the route. Every instrument spends the same budget.']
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
  const bank=['West','East'],bell=['First watch','Last watch']
  const rot=k=>bit(seed,k)?[['flip',0]]:[]
  const lamp=probe('lantern','Read the lantern',F,0,rot(0),bank)
  const sound=probe('bell','Sound the bell',T,1,rot(1),bell)
  const glass=probe('glass','Test the glass',O,2,[],['Clear','Reversed'])
  let probes=[lamp,sound]
  let worlds=range(count).map(i=>{
    const s=axes.map((_,j)=>bit(i,j))
    return world(bank[s[0]]+' · '+(s[1]?'late':'early')+(s.length===3?(s[2]?' · mirrored':' · direct'):''),s,[s[0],s[1]],[[s[0],s[1]]],hard?1+(i+seed)%4:1)
  })
  if(n===1)probes=[probe('stamp','Read the quay slip',E,0,[],['Kellp · W','Kellp · E']),...['First print','Reprint'].map((x,i)=>probe('print'+i,x,E,0,[],['KELLP, W','KELLP, E'],'stamp','copy')),sound,glass]
  if(n===2)probes.push({...glass,quality:'closed'})
  if(n===3){
    probes=[lamp,probe('key','Claim the key',O,0,[['mod',1]],['Unlocked']),probe('folio','Read the master roll',E,0,[['past',2]],worlds.map(w=>w.name),'key')]
    worlds.forEach((w,i)=>w.path.push(i));budget=2
  }
  if(n===4)probes=[probe('rumor','Read the false stamp',E,0,[['flip',0]],bank,'','suspect'),probe('audit','Read independent print',F,0,[],bank),sound,glass]
  if(n===5)probes=[lamp,probe('pulse','Pulse with memory',O,1,[['xor',2],['lag',bit(seed,2)],['mod',2]]),glass,probe('echo','Square the signed difference',O,1,[['xor',2],['power',2]])]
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
    axes=['Mark','Blue','Ochre']
    worlds.forEach(w=>w.name='Ribbon '+w.state.join(''))
    probes=[probe('blue','Unwind blue',S,1),probe('ochre','Unwind ochre',S,2),probe('braid','Read the braid',S,0,[['xor',1],['xor',2]])]
  }
  // Public permutation changes the chart without supplying a seed for the private draw.
  const offset=seed%worlds.length
  return makeCase(title,brief,Math.max(1,budget-Number(hard)),axes,worlds.slice(offset).concat(worlds.slice(0,offset)),probes)
}
export function originalCase(){
  return makeCase('The water clock','Which order did the three valves open in? Match the directed pipes and the accumulator. Two paths may give the same sum.',3,['Valve','Flow'],[
    world('Saffron',[1,2],[0,1,2],[[1,3]]),world('Fennel',[1,2],[2,1,0],[[3,1]]),world('Indigo',[2,1],[1,0,2],[[2,3]]),world('Madder',[2,1],[0,2,1],[[2,3]])],
    [probe('pipe','Inspect a directed pipe','Fusion',0,[['edge',3]]),probe('flow','Square flow','Observer',1,[['power',2]]),probe('order','Read the accumulator','Clocks',0,[['fold',3],['mod',7]],[],'pipe')])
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
  return makeCase('The paper trail','Counterfactual exercise from scoped recurrence. Simulate a receipt, delay and instrument reversal. These readings are fictional. Attribution withheld.',3,['First parent','Second parent','Late'],worlds,[probe('collation','Count sources','Editions',1,[['equal',0]]),probe('when','Date the release','Clocks',2),probe('lens','Read a displaced stamp','Observer',0,[['xor',2]]),probe('source','Check second record','Fusion',1,[],[],'collation')])
}
