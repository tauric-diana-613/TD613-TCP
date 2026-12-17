import {atlas,passage} from './atlas.js'
import {check,range,unique} from '../../../engine/recon-salon-v3/bell-archive/field.js'
import {readJSON} from '../../../engine/recon-salon-v3/bell-archive/contract.js'
import {validate,inspect,strategy,sample,score,twins,publish,blind,law} from '../../../engine/recon-salon-v3/bell-archive/foundry.js'
import {chapters,originalCase,voyage,bench,restoreBench,editionsCase} from '../../../engine/recon-salon-v3/bell-archive/voyage.js'
import {plate,chime,wav} from '../../../engine/recon-salon-v3/bell-archive/tide.js'
import {station} from './station.js'
export function expedition(api){
 const {$,$$,main,h,options,table,dump,more,save,on,draw,openPage,notice,random}=api
 const keys=(xs)=>xs.map(i=>i+1).join(' · ')
 const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('voyage2.'+k))??d}catch{return d}}
 const keep=(k,d)=>{try{localStorage.setItem('voyage2.'+k,JSON.stringify(d))}catch{notice('Storage unavailable. Export before closing.')}}
 const logbook=load('progress',[])
 const levels=['Practice','Assisted','Unassisted']
 let chapter=0,seed=0,level=0,hard=false,c,events,at,read,decision,hint='',etch=false,selected='',picks=[],notes='',trial=null,answerMethod='Human',confidence=80,book=null
 let draft=originalCase(),order=[],gold=0,gradePrivate
 const place=station(api,()=>book,(x)=>{trial=x;cursor=null;lens='';openPage('log')})
 function begin(n,variant=random(65536),custom=null){
   chapter=n;seed=variant
   c=custom??voyage(n,seed,hard)
   let die=random(c.worlds.reduce((x,w)=>x+w.weight,0))
   const secret=c.worlds.findIndex(w=>(die-=w.weight)<0)
   read=id=>sample(c,events,id,secret)
   gradePrivate=answer=>score(c,events,answer,secret)
   events=[];at=0;decision=null;picks=[];hint='';selected='';notes='';confidence=80
 }
 begin(0,0)
 function campaign(){
   const s=inspect(c,events,at),live=at===events.length&&!decision,blindRun=level===2&&!decision
   const focus=s.menu.find(x=>x.p.id===selected)??s.menu[0]
   const groups=blindRun?[[0,range(c.worlds.length)]]:focus?.groups??[[0,s.ids]]
   const last=s.frames.at(-1)

   const button=(p)=>`<button data-probe="${p.id}" ${p.id===focus?.p.id?'aria-pressed="true"':''}><small>${p.tool} &nbsp; / &nbsp; ${p.cost} ◆</small>${h(p.title)}${p.quality!=='original'?' · '+p.quality:''}</button>`
   const filt=(!decision&&level===0&&chapter===0)
   const result=decision?.result
   const chartText=blindRun?'Unassisted · predictions hidden':groups.map(([v,g])=>(focus?focus.p.labels[v]??v:'Survive')+' → '+keys(g)).join('   /   ')
   main.innerHTML=`<div class="course">
   <div class="mast"><small>${chapter<0?'Original case':'Crossing '+String(chapter+1).padStart(2,'0')+' / 10'} &nbsp; · &nbsp; ${levels[level]} ${hard?' · spring tide':''}</small><div class="row"><button id="route">Course · ${unique(logbook.filter(l=>l.pass).map(x=>x.n)).length}/10</button><button id="repeat">New draw</button></div></div>
   <dialog id="routeMap"><form method="dialog"><button>Close</button></form><h2>Across the estuary</h2>
   <p>Choose a crossing or follow the tide. Each new draw replaces your current voyage. Progress, synthetic scores and your last standard evidence trail stay on this device.</p>
   <div class="row"><label>Support<select id="helpMode">${options(levels.map((l,i)=>[i,l]),level)}</select></label><label>Budget<select id="depth">${options([[0,'Ordinary'],[1,'Spring tide · one less']],+hard)}</select></label></div>
   ${chapters.map(([name],n)=>`<button data-start="${n}">${logbook.some(l=>l.n===n&&l.pass)?'✓':'○'} ${n+1} &nbsp; ${h(name)}</button>`).join('')}
   ${more('Local journeys · no participant credit',logbook)}<button id="forget">Clear progress</button> <button id="restoreLast">Last completed crossing → Bench</button></dialog>
   <div class="sea"><div class="plate"><canvas id="compass" width="760" height="760" aria-label="Forecast chart. Select routes with the numbered buttons below."></canvas>
   <div class="legend"><small>${focus&&!blindRun?'Forecast · '+h(focus.p.title):'Route chart'}</small><p>${h(chartText)}</p><button id="etch">${etch?'Full engraving':'Low cost'}</button></div></div>
   <section class="letter"><h1>${h(c.title)}</h1><p>${h(c.brief)}</p>
   <div class="balance"><strong>${s.left} / ${c.budget} ◆</strong> tide marks ${blindRun?'':` · <strong>${s.ids.length}</strong> routes · ${s.bits.toFixed(2)} bits`}</div>
   ${last?`<div class="reading"><small>Turn ${at} · ${last.tool} · ${last.quality}</small><h3>${h(last.reading)}</h3>
   ${!blindRun&&chapter===0?'<p>'+h((last.id==='lantern'?'Lantern':'Bell')+' · '+(c.probes.find(p=>p.id===last.id).steps.length?'reversed calibration':'direct calibration'))+'</p>':''}
   ${last.id==='lantern'&&chapter===0?'<canvas width="320" height="144" id="signal" aria-label="Lantern position"></canvas>':''}${last.id==='bell'&&chapter===0?'<audio controls aria-label="One strike for early or two for late"></audio>':''}
   ${blindRun?'':last.excluded.length?'Ruled out '+keys(last.excluded):last.quality==='suspect'?'Quarantined · no support removed':'Same routes remain. Check newly available readings.'}</div>`:''}
   ${live&&focus?`<small>${filt?'Preview a reading. Spend a mark to take it.':'Choose a reading'}</small><div class="buys">${s.menu.map(x=>button(x.p)).join('')}</div>
   <button id="buy" class="primary">${h(focus.p.title)} &nbsp; −${focus.p.cost} ◆</button> ${level<2?'<button id="assist">Hint</button>':''}
   <p>${h(hint||(!blindRun?'Each island groups routes with the same forecast. The central number predicts the reading. Tap a numbered vessel to mark your route.':'Use the route book and your own method.'))}</p>`:live?'<p>All available readings spent. Record your reconstruction.</p>':''}
   ${at!==events.length?'<button id="latest">Return to current evidence</button>':decision?`<h2>${result.complete?'The set holds':result.abstained?'Abstention recorded':'Revisit your inference'}</h2><p>Supported routes ${keys(result.ids)}. ${result.overreach?'A unique answer went beyond the evidence.':''} ${decision.efficient?'You met the guaranteed bound.':'A different acquisition plan may narrow this set.'}</p>
   <button class="primary" id="continue">${chapter<0||chapter===9?'Replay':decision.pass?'Next crossing →':'Try this crossing again'}</button> <button id="transfer">Lab Bench</button>${more('Scoring and counterfactual plan',decision)}`:'<button id="record">Record my routes ↓</button>'}
   </section></div>
   <section id="sheet"><small>Route book &nbsp; · &nbsp; 1-based chart</small><h2>${decision?'Your reconstruction':'Which routes still fit?'}</h2>
   <p>Select every route the reliable readings allow. The ferry took one route, but the evidence may permit several. Select none to abstain. ${chapter===0?'East 0 means west. Late 0 means early.':''}</p>
   <div class="picks">${c.worlds.map((w,i)=>`<button data-pick="${i}" aria-pressed="${picks.includes(i)}" ${live?'':'disabled'}>${i+1}. ${h(w.name)}</button>`).join('')}</div>
   ${live?`<div class="row"><label>Method<input id="method" value="${h(answerMethod)}" maxlength="120"></label><label>Confidence in the whole set (%)<input id="certainty" type="number" min="0" max="100" value="${confidence}"></label></div>
   <label>Reasoning<input maxlength="1000" id="reason" placeholder="What did the readings rule out?" value="${h(notes)}"></label>
   <button id="submitRoute" class="primary" ${events.length?'':'disabled'}>Lock ${picks.length?picks.length+' routes':'abstention'}</button> <label>Use an external answer file<input id="methodFile" type="file" accept=".json"></label>
   ${more('External answer format · zero-based indices',{set:[],method:'Human or independent program',confidence:50,reason:'State the remaining ambiguity.'})}`:''}
   <details><summary>World states and operator rules</summary>${table(['#',...c.axes,'Path','Weight'],c.worlds.map((w,i)=>[i+1,...w.state,w.path.join(' → '),w.weight]))}${dump(c.probes)}</details>
   <p>${h(law)}. A successful crossing also needs a reading and a final set at least as narrow as the budgeted worst-case guarantee. Repeated play remains practice.</p></section>
   ${events.length?`<label>Review turn ${at} of ${events.length}<input type="range" id="past" min="0" max="${events.length}" value="${at}"></label>${table(['Turn','Reading','Value','Source','Budget'],s.frames.map(f=>[f.time,f.id,f.reading,f.source,f.left]))}`:''}
   </div>`
   const focusPick=i=>{if(live){picks=picks.includes(i)?picks.filter(x=>x!==i):picks.concat(i);draw('[data-pick="'+i+'"]')}}
   if($('#signal'))$('#signal').getContext('2d').putImageData(new ImageData(plate(last.value),320,144),0,0)
   const media=$('audio')?URL.createObjectURL(new Blob([wav(chime(last.value))],{type:'audio/wav'})):null
   if(media)$('audio').src=media
   on('#route',()=>$('#routeMap').showModal())
   on('#restoreLast',()=>{const record=load('last',null)
     if(!record){$('#routeMap').close();notice('Complete a crossing first');return}
     trial=bench(voyage(record.n,record.seed,record.hard),record.events)
     cursor=null;lens='';openPage('log')
   })
   on('#forget',()=>{logbook.length=0;keep('progress',logbook);keep('last',null);draw()})
   const fresh=()=>openPage('campaign')
   on('#repeat',()=>{begin(chapter,random(65536),chapter<0?c:null);fresh()})
   $$('[data-start]').forEach(b=>b.onclick=()=>{level=+$('#helpMode').value;hard=!!+$('#depth').value;begin(+b.dataset.start);fresh()})
   $$('[data-pick]').forEach(b=>b.onclick=()=>focusPick(+b.dataset.pick))
   $$('[data-probe]').forEach(b=>b.onclick=()=>{selected=b.dataset.probe;draw('[data-probe="'+selected+'"]')})
   on('#record',()=>$('#sheet').scrollIntoView())
   on('#etch',()=>{etch=!etch;draw('#etch')})
   on('#buy',()=>{events.push(read(focus.p.id));at=events.length;selected='';hint='';draw();$('.reading').scrollIntoView({block:'nearest'})})
   on('#assist',()=>{const p=strategy(c,events);hint=p.id?'Try '+s.menu.find(x=>x.p.id===p.id).p.title+'. Worst remaining size '+p.worst+' after up to '+p.cost+' marks.':'Further spending cannot improve the worst case.';if(level===0)level=1;draw('#assist')})
   if($('#past'))$('#past').onchange=e=>{at=+e.target.value;draw('#past')}
   on('#latest',()=>{at=events.length;draw()})
   if(live){
     $('#reason').oninput=e=>notes=e.target.value
     $('#method').oninput=e=>answerMethod=e.target.value
     $('#certainty').oninput=e=>confidence=+e.target.value
     function lock(answer){
       check(events.length,'Take a reading first')
       const result=gradePrivate(answer),plan=strategy(c),efficient=result.ids.length<=plan.worst
       decision={answer,result,plan,efficient,pass:efficient&&result.complete,mode:levels[level]}
       if(chapter>=0){
         logbook.push({n:chapter,seed,hard,mode:levels[level],pass:decision.pass,brier:result.brier,remaining:s.left})
         if(logbook.length>200)logbook.shift()
         keep('progress',logbook)
       }
       trial=bench(c,events,answer);if(chapter>=0)keep('last',{n:chapter,seed,hard,events});cursor=null;lens='';at=events.length;fresh()
     }
     on('#submitRoute',()=>lock({set:picks,confidence,method:answerMethod,reason:notes||'Selection only'}))
     $('#methodFile').onchange=async e=>lock(await file(e))
   }
   on('#continue',()=>{begin(decision.pass&&chapter>=0&&chapter<9?chapter+1:chapter,random(65536),chapter<0?c:null);fresh()})
   on('#transfer',()=>openPage('log'))
   const display=atlas($('#compass'),groups,s.weights,focusPick,etch,blindRun?[]:picks)
   return {motion:r=>display?.motion(r),close(){display?.close();if(media)URL.revokeObjectURL(media)}}
 }
 async function file(e){
   const f=e.target.files[0];check(f&&f.size<512000,'File must be under 512 KB')
   return readJSON(await f.text())
 }

 function foundry(){
   const worlds=draft.worlds.map((w,i)=>[i,w.name])
   main.innerHTML=`<small>Independent authors · local construction</small><h1>Challenge <em>Foundry</em></h1>
   <p>Invent a world table and readings below. Keep the actual route separate. Validate the public design first. Only fictional, spoiler-free names and authorized material belong here.</p>
   <div class="row"><button id="original">Valve example</button><button id="use">Adapt current crossing</button><button id="emptyCase">Blank pair</button></div>
   <div class="spread"><div><label>Public design · edit the JSON or load a case<textarea id="spec" rows="17" spellcheck="false">${h(JSON.stringify(draft,null,2))}</textarea></label>
   <button id="validate" class="primary">Validate design</button> <button id="outDesign">Save design</button><label>Import design<input type="file" id="inDesign"></label>
   <details><summary>Build a new experiment</summary><p>2–32 weighted worlds, 1–12 integer axes (0–255), directed edge pairs and ordered path. Name up to nine probes with unique lowercase IDs. Each costs 1–7 marks. A nonempty after names a prior probe.</p>
   <p>Read the zero-based slot and apply up to six [instruction, number] pairs in order. add, mod, power (2 or 3), equal and flip (unequal) use constants. mul and xor use coordinate indices. past selects a path entry. fold multiplies by the argument and adds each next path value modulo 256. edge tests a directed edge to the argument. lag adds the last reading or its default. End in 0–255.</p>
   <p>Use original, copy of an identical parent, suspect for quarantine, or closed. Labels map values to text. Encode the corruption in the steps. A suspect reading remains on the record and can affect the next lag.</p></details></div>
   <section><small>Validated plate · ${draft.worlds.length} worlds</small><h2>${h(draft.title)}</h2><p id="bound"></p>
   <button id="practice">Play a random draw</button>
   <label>Private route · never included in public files<select id="gold">${options(worlds,gold)}</select></label>
   <p>Release readings in order. Repeated selections are blocked. Leave unreleased investigations for Solo or revise the design.</p>
   <div class="row">${draft.probes.map(p=>`<button data-add="${p.id}">+ ${h(p.title)} (${p.cost})</button>`).join('')}<button id="clear">Reset readings</button></div>
   <p>${order.join(' → ')||'Choose at least one reading'}</p>
   ${order.length?more('Public release preview · inspect for spoilers',readings(order)):''}
   <button id="publish" class="primary">Seal private route</button>
   ${book?`<p>Ready. Keep this tab offline through reveal. Losing the private opening invalidates this round.</p><button id="publication">Save public file</button> <button id="table">Take to Duet →</button>${more('Inspect public bytes before sharing',book.public)}`:''}
   <label>Blind public check<input id="checkDesign" type="file"></label><div id="inspected"></div></section></div>`
   const set=q=>{validate(q);strategy(q);draft=q;order=[];gold=0;book=null;draw()}
   const plan=strategy(draft)
   $('#bound').textContent='Smallest guaranteed set '+plan.worst+' · worst price '+plan.cost+' · '+plan.nodes+' policy states. Truth remains separate.'
   on('#original',()=>set(originalCase()))
   on('#emptyCase',()=>{const q=originalCase();q.worlds=q.worlds.slice(0,2);q.title='Untitled';q.brief='Edit these two alternatives.';q.probes=q.probes.slice(0,1);set(q)})
   on('#use',()=>set(structuredClone(c)))
   on('#validate',()=>{set(readJSON($('#spec').value));notice('Public design accepted')})
   const current=()=>check(JSON.stringify(readJSON($('#spec').value))===JSON.stringify(draft),'Validate your edits first')
   on('#outDesign',()=>{current();save('design',draft)})
   $('#inDesign').onchange=async e=>set(await file(e))
   $('#gold').onchange=e=>{current();gold=+e.target.value;book=null;draw()}
   function readings(ids){const es=[];for(const id of ids)es.push(sample(draft,es,id,gold));return es}
   for(const el of $$('[data-add]'))on('[data-add="'+el.dataset.add+'"]',()=>{current();readings([...order,el.dataset.add]);order.push(el.dataset.add);book=null;draw()})
   on('#clear',()=>{order=[];book=null;draw()})
   on('#publish',async()=>{current();check(order.length,'Choose a release');book=await publish(draft,readings(order),gold);draw();$('#publication').focus()})
   on('#publication',()=>save('public-case',book.public))
   on('#table',()=>openPage('partners'))
   on('#practice',()=>{current();begin(-1,0,draft);openPage('campaign')})
   $('#checkDesign').onchange=async e=>{
     const p=await file(e);blind(p)
     $('#inspected').innerHTML='<p>Structure consistent. Authorship and opening pending.</p>'+more('Read public case',p)+'<button id="toLog">Explore on Lab Bench</button>'
     on('#toLog',()=>{trial=bench(p.case,p.events);cursor=null;lens='';openPage('log')})
   }
 }
 let lens='',cursor=null
 function log(){
   const x=trial,shot=x?.case
   if(!x){
     main.innerHTML='<h1>Lab Bench</h1><p>Complete a crossing, inspect a public case or import a record.</p><button id="start">Solo</button> <button id="old">Survey bench</button>'
   }else{
     const time=cursor??x.events.length,s=inspect(shot,x.events,Math.min(time,x.events.length))
     const b=bench(shot,s.log),pair=s.ids.slice(0,2),sight=unique(shot.probes.map(p=>p.tool))
     const plan=strategy(shot,s.log)
     const choices=s.menu.filter(v=>!lens||v.p.tool===lens)
     const worlds=shot.worlds.map((w,i)=>[i,w.name])
     main.innerHTML=`<small>Lab Bench / Replay · turn ${s.log.length}</small><h1>${h(shot.title)}</h1>
     <p>Trace one investigation across its instruments. Your original record stays fixed. Explore only the prefix up to the selected turn.</p>
     <div class="row"><button id="old">Survey bench</button><button id="outBench">Export complete record</button><button id="start">Solo</button></div>
     <label>As observed<input type="range" id="asAt" min="0" max="${x.events.length}" value="${s.log.length}"></label>
     ${passage(shot,s)}
     <p>Turns above, surviving routes below. Dashed ends mark eliminated histories. Coral columns quarantine suspect reports. The gold columns are copies.</p>
     ${table(['Evidence','Instrument','Root','Remaining','Routes','Bits'],b.series.map(e=>[e.reading,e.tool,e.root,e.remaining,keys(e.worlds),e.bits.toFixed(3)]))}
     <div class="spread"><section><h2>${s.ids.length} histories remain</h2>
     ${table(['Variable','Compatible values','Bits'],b.axes.map(a=>[a.name,a.values.join(', '),a.uncertainty.toFixed(3)]))}
     ${shot.axes.join('|')==='Source|Cause|Mirror|Operation|Closure|Recognition|Binding'&&shot.worlds.every(w=>w.state[1]<=3&&w.state[4]<=2)?`<p>Hours after the fictional event. Registration 8. Closure 0 open, 1 faithful, 2 unobserved. Recognition 255 means missing. Turn order measures observation only.</p>${table(['Cause','Operation','Π','Closure','Recognition'],unique(s.ids.map(i=>shot.worlds[i].state[1])).map(k=>{const a=shot.worlds[s.ids.find(i=>shot.worlds[i].state[1]===k)].state;return [['Break','Latency','Clock change','Incomplete'][k],a[3],8-a[3],['Open','Faithful','Missing'][a[4]],a[5]===255?'Unknown':a[5]]}))}`:''}
     ${pair.length===2?`<h3>Separate two routes</h3>${pair.map((v,i)=>`<label>Route ${i+1}<select id="pair${i}">${options(worlds.filter(([k])=>s.ids.includes(k)),v)}</select></label>`).join('')}<button id="diff">Find the cheapest test</button><p id="difference"></p>`:''}</section>
     <section><h2>What would change?</h2><p>${plan.id?'Start with '+h(plan.id):'Stop'} · guaranteed set ${plan.worst} · price ${plan.cost}. Each reading is conditioned on the same surviving worlds.</p>
     <div class="row">${['',...sight].map(t=>`<button data-lens="${t}" aria-pressed="${lens===t}">${t||'All'}</button>`).join('')}</div>
     ${table(['Reading','Cost','Gain','Partitions'],choices.map(x=>[x.p.title,x.p.cost,x.gain.toFixed(3),x.groups.map(([v,g])=>v+' → '+keys(g)).join(' / ')]))}
     <h3>Predictive closure</h3><p>How many pairs can each reading split? A zero in the first pair alone can conceal a later split.</p>
     ${table(['Probe','Split pairs','Witness','First gap','Full span'],b.closure.map(r=>[r.id,r.separatedPairs,r.witness?keys(r.witness):'None',r.firstPairOnly,r.diameter]))}
     <p>Pair counts survive renaming. Numeric spans use the declared codes.</p><h3>Exposure of ${h(shot.axes[0])}</h3>
     ${table(['Release','Added bits','Smallest support'],b.exposures.map(r=>[r.id,r.increment.toFixed(3),r.minimum]))}
     ${more('Acquisition alternatives',b.counterfactuals)}${s.log.length===x.events.length?more('Recomputed reconstruction',x.assessment):''}</section></div>`
     on('#outBench',()=>save('replay',x))
     $('#asAt').onchange=e=>{cursor=+e.target.value;draw('#asAt')}
     $$('[data-lens]').forEach(el=>el.onclick=()=>{lens=el.dataset.lens;draw()})
     on('#diff',()=>{const d=twins(shot,s,+$('#pair0').value,+$('#pair1').value);$('#difference').textContent=d?d.path.join(' → ')+' costs '+d.price+'. Forecasts '+d.predictions.join(' vs '):'No affordable, reliable sequence separates this pair.'})
   }
   main.insertAdjacentHTML('beforeend','<label>Import replay<input type="file" id="readBench"></label>')
   $('#readBench').onchange=async e=>{trial=restoreBench(await file(e));cursor=null;lens='';draw()}
   on('#start',()=>openPage('campaign'));on('#old',()=>openPage('bench'))
 }
 return {campaign,foundry,log,partners:place.partners,port:place.port,fromTexts:texts=>{begin(-1,0,editionsCase(texts));openPage('campaign')}}
}
