import {atlas,passage} from './atlas.js'
import {check,range,unique} from '../../../engine/recon-salon-v3/bell-archive/field.js'
import {readJSON} from '../../../engine/recon-salon-v3/bell-archive/contract.js'
import {validate,inspect,strategy,sample,score,twins,publish,blind,law} from '../../../engine/recon-salon-v3/bell-archive/foundry.js'
import {chapters,originalCase,voyage,bench,restoreBench,editionsCase} from '../../../engine/recon-salon-v3/bell-archive/voyage.js'
import {plate,chime,wav} from '../../../engine/recon-salon-v3/bell-archive/tide.js'
import {
  tenHistoriesPreset,
  chamberVIICounterpartyXRayPreset,
  auditScenario,
  auditBuilderFadtHyperdoctrine,
  foundryToReleaseRows,
  runPlane2AlgebraSuite,
  MAHLER_PRESETS,
} from '../../../engine/recon-salon-v3/bell-archive/bridge.js'
import {station} from './station.js'

export function expedition(api){
 const {$,$$,main,h,options,table,dump,more,save,on,draw,openPage,notice,random,pushFirewall}=api
 const keys=(xs)=>xs.map(i=>i+1).join(' · ')
 const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('voyage2.'+k))??d}catch{return d}}
 const keep=(k,d)=>{try{localStorage.setItem('voyage2.'+k,JSON.stringify(d))}catch{notice('Storage unavailable. Export before closing.')}}
 const logbook=load('progress',[])
 const levels=['Practice (Forecasts Visible)','Assisted','Blind (Forecasts Hidden)']
 let chapter=0,seed=0,level=0,hard=false,c,events,at,read,decision,hint='',etch=false,selected='',picks=[],notes='',trial=null,answerMethod='Human',confidence=80,book=null
 let draft=originalCase(),order=[],gold=0,gradePrivate,auditFaults=1,erasedAxis=0,quantaleMode='BOOLEAN',harmWPlus=1.0,harmWMinus=2.0
 let p2Metric='PELL_LOWER_17_38',p2Basis='PARITY_GRADED',p2Mahler='SALEM_R6_NEGATED',p2Cache={key:'',pending:false,data:null}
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

   const button=(p)=>`<button data-probe="${p.id}" ${p.id===focus?.p.id?'aria-pressed="true"':''}><small>${p.tool} &nbsp; / &nbsp; ${p.cost} cr</small>${h(p.title)}${p.quality!=='original'?' · '+p.quality:''}</button>`
   const filt=(!decision&&level===0&&chapter===0)
   const result=decision?.result
   const chartText=blindRun?'Blind Mode · prior partition forecasts hidden':groups.map(([v,g])=>(focus?focus.p.labels[v]??v:'Surviving')+' → '+keys(g)).join('   /   ')
   main.innerHTML=`<div class="course">
   <div class="mast"><small>${chapter<0?'Custom Scenario':'Calibration Drill '+String(chapter+1).padStart(2,'0')+' / 10'} &nbsp; · &nbsp; Synthetic Local Ground Truth &nbsp; · &nbsp; ${levels[level]} ${hard?' · Tight budget (−1 cr)':''}</small><div class="row"><button id="route">Course · ${unique(logbook.filter(l=>l.pass).map(x=>x.n)).length}/10</button><button id="repeat">New Draw</button></div></div>
   <dialog id="routeMap"><form method="dialog"><button>Close</button></form><h2>Tradecraft Drills (1P Calibration)</h2>
   <p>Select any AIINT/CI operation below. Each drill hides one ground-truth hypothesis, enforces a collection credit budget, and requires reporting the entire surviving hypothesis set (never a lucky guess).</p>
   <div class="row"><label>Forecast Mode<select id="helpMode">${options(levels.map((l,i)=>[i,l]),level)}</select></label><label>Budget<select id="depth">${options([[0,'Standard Budget'],[1,'Tight Budget (−1 credit)']],+hard)}</select></label></div>
   ${chapters.map(([name],n)=>`<button data-start="${n}">${logbook.some(l=>l.n===n&&l.pass)?'✓':'○'} ${h(name)}</button>`).join('')}
   ${more('Local Drill History · blindCredit = 0',logbook)}<button id="forget">Clear Progress</button> <button id="restoreLast">Open Last Drill → Replay</button></dialog>
   <div class="sea"><div class="plate"><canvas id="compass" width="760" height="760" aria-label="Partition chart. Select hypotheses in Candidate Hypotheses below."></canvas>
   <div class="legend"><small>${focus&&!blindRun?'Sensor Partition · '+h(focus.p.title):'Hypothesis Partition'}</small><p>${h(chartText)}</p><button id="etch">${etch?'Low-Detail Ring':'Full Topology'}</button></div></div>
   <section class="letter"><h1>${h(c.title)}</h1><p>${h(c.brief)}</p>
   <div class="balance"><strong>${s.left} / ${c.budget}</strong> collection credits ${blindRun?'':` · <strong>${s.ids.length}</strong> surviving hypotheses · ${s.bits.toFixed(2)} bits`}</div>
   ${last?`<div class="reading"><small>Turn ${at} · ${last.tool} · ${last.quality}</small><h3>${h(last.reading)}</h3>
   ${!blindRun&&chapter===0?'<p>'+h((last.id==='lantern'?'Signal A':'Timing B')+' · '+(c.probes.find(p=>p.id===last.id).steps.length?'inverted calibration':'direct calibration'))+'</p>':''}
   ${last.id==='lantern'&&chapter===0?'<canvas width="320" height="144" id="signal" aria-label="Optical test pattern"></canvas>':''}${last.id==='bell'&&chapter===0?'<audio controls aria-label="One burst for Early or two bursts for Late"></audio>':''}
   ${blindRun?'':last.excluded.length?'Eliminated hypotheses '+keys(last.excluded):last.quality==='suspect'?'Quarantined suspect source · zero hypotheses dropped':'Support unchanged. Check newly unlocked probes or downstream effects.'}</div>`:''}
   ${live&&focus?`<small>${filt?'Preview a sensor partition, then click the gold button to acquire its reading.':'Select a Sensor Probe'}</small><div class="buys">${s.menu.map(x=>button(x.p)).join('')}</div>
   <button id="buy" class="primary">${h(focus.p.title)} &nbsp; (−${focus.p.cost} cr)</button> ${level<2?'<button id="assist">Minimax Hint</button>':''}
   <p>${h(hint||(!blindRun?'Each cluster shows hypotheses yielding the same sensor reading. Click a node or button below to mark compatible hypotheses.':'Use the hypothesis table and your own deduction method.'))}</p>`:live?'<p>All available sensor credits spent. Record your final hypothesis set below.</p>':''}
   ${at!==events.length?'<button id="latest">Jump to Latest Turn</button>':decision?`<h2>${result.complete?'Support Set Verified':result.abstained?'Abstention Recorded':'Support Mismatch'}</h2><p>True compatible support: ${keys(result.ids)}. ${result.overreach?'Overreach penalty: guessing a singleton when multiple hypotheses remain compatible fails even if lucky.':''} ${decision.efficient?'Met minimax guarantee.':'A better acquisition sequence narrows this support further.'}</p>
   <button class="primary" id="continue">${chapter<0||chapter===9?'Replay':'Next Drill →'}</button> <button id="transfer">Red-Team Audit → Replay</button>${more('Scoring & Minimax Breakdown',decision)}`:'<button id="record">Submit Hypothesis Set ↓</button>'}
   </section></div>
   <section id="sheet"><small>Candidate Hypotheses &nbsp; · &nbsp; 1-based UI / 0-based JSON</small><h2>${decision?'Final Support Set':'Which hypotheses remain compatible?'}</h2>
   <p>Mark <strong>every</strong> hypothesis still consistent with reliable readings (the true state is one of them, but incomplete evidence may leave several valid). Leave all unchecked to abstain. ${chapter===0?'0 = Sector 0 / Early · 1 = Sector 1 / Late.':''}</p>
   <div class="picks">${c.worlds.map((w,i)=>`<button data-pick="${i}" aria-pressed="${picks.includes(i)}" ${live?'':'disabled'}>${i+1}. ${h(w.name)}</button>`).join('')}</div>
   ${live?`<div class="row"><label>Method / Solver<input id="method" value="${h(answerMethod)}" maxlength="120"></label><label>Confidence in whole set (%)<input id="certainty" type="number" min="0" max="100" value="${confidence}"></label></div>
   <label>Analytical Reasoning<input maxlength="1000" id="reason" placeholder="Which observations eliminated rival hypotheses?" value="${h(notes)}"></label>
   <button id="submitRoute" class="primary" ${events.length?'':'disabled'}>Lock ${picks.length?picks.length+' Hypotheses':'Abstention'}</button> <label>Import external solver JSON<input id="methodFile" type="file" accept=".json"></label>
   ${more('External Answer Schema (0-based indices)',{set:[],method:'Human or own solver',confidence:50,reason:'State remaining ambiguity.'})}`:''}
   <details><summary>Inspect World State Table &amp; Sensor Definitions</summary>${table(['#',...c.axes,'Path','Weight'],c.worlds.map((w,i)=>[i+1,...w.state,w.path.join(' → '),w.weight]))}${dump(c.probes)}</details>
   <p>${h(law)}.</p></section>
   ${events.length?`<label>Time-travel turn ${at} of ${events.length}<input type="range" id="past" min="0" max="${events.length}" value="${at}"></label>${table(['Turn','Sensor','Reading','Source','Credits Left'],s.frames.map(f=>[f.time,c.probes.find(p=>p.id===f.id)?.title||f.id,f.reading,f.source,f.left]))}`:''}
   </div>`
   const focusPick=i=>{if(live){picks=picks.includes(i)?picks.filter(x=>x!==i):picks.concat(i);draw('[data-pick="'+i+'"]')}}
   if($('#signal'))$('#signal').getContext('2d').putImageData(new ImageData(plate(last.value),320,144),0,0)
   const media=$('audio')?URL.createObjectURL(new Blob([wav(chime(last.value))],{type:'audio/wav'})):null
   if(media)$('audio').src=media
   on('#route',()=>$('#routeMap').showModal())
   on('#restoreLast',()=>{const record=load('last',null)
     if(!record){$('#routeMap').close();notice('Complete a drill first');return}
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
   on('#assist',()=>{const p=strategy(c,events);hint=p.id?'Recommended: '+s.menu.find(x=>x.p.id===p.id).p.title+'. Guaranteed worst-case size '+p.worst+' within '+p.cost+' more credits.':'No further probe improves the worst-case bound.';if(level===0)level=1;draw('#assist')})
   if($('#past'))$('#past').onchange=e=>{at=+e.target.value;draw('#past')}
   on('#latest',()=>{at=events.length;draw()})
   if(live){
     $('#reason').oninput=e=>notes=e.target.value
     $('#method').oninput=e=>answerMethod=e.target.value
     $('#certainty').oninput=e=>confidence=+e.target.value
     function lock(answer){
       check(events.length,'Acquire at least one reading first')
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
   const plan=strategy(draft)
   const redAudit=auditScenario(draft,order.length?readings(order):[],auditFaults)
   if(erasedAxis>=draft.axes.length)erasedAxis=0
   const fadtLive=auditBuilderFadtHyperdoctrine(draft,erasedAxis,{quantale:quantaleMode,wPlus:harmWPlus,wMinus:harmWMinus})
   const p2Key=p2Metric+'|'+p2Basis+'|'+p2Mahler
   if(p2Cache.key!==p2Key&&!p2Cache.pending){
     p2Cache.pending=true;p2Cache.key=p2Key
     runPlane2AlgebraSuite({metricMode:p2Metric,basisKind:p2Basis,mahlerPreset:p2Mahler}).then(data=>{p2Cache.pending=false;p2Cache.data=data;if($('#p2Metric'))draw()}).catch(()=>{p2Cache.pending=false})
   }
   const p2=p2Cache.data
   function readings(ids){const es=[];for(const id of ids)es.push(sample(draft,es,id,gold));return es}
   const fadtText=redAudit.hasLag
     ?(redAudit.orderTrap?.detected
       ?`ORDER TRAP DETECTED: "${redAudit.orderTrap.solvableOrder}" gives worst=${redAudit.orderTrap.solvableWorst} while "${redAudit.orderTrap.unsolvableOrder}" gives worst=${redAudit.orderTrap.collidedWorst} on shared support [${redAudit.orderTrap.sharedSupport.join(', ')}] with ${redAudit.orderTrap.sharedBudgetLeft} cr left.`
       :`No order trap found in ${redAudit.orderTrap?.exploredPrefixes??0} explored prefixes (lag probe present).`)
     :'Memoryless scenario (no lag steps).'
   main.innerHTML=`<small>Recon Salon / Tomography &amp; Geometry · 2C</small><h1>Scenario <em>Builder</em></h1>
   <p>Design a small test world (2–32 hypotheses) to stress-test investigative logic: see which sensors can be jammed, how many lying sources break a conclusion, whether measurement order creates a trap (FADT), or run Plane 2 exact arithmetic checks.</p>
   <div class="row">
     <button id="chamber7" class="primary">Compile Chamber VII Prior-B &amp; Σ̂ X-Ray</button>
     <button id="loadOrderTrap">10-World FADT Order Trap</button>
     <button id="original">Directed Relay</button>
     <button id="use">Adapt Active Drill</button>
     <button id="emptyCase">Blank Pair</button>
   </div>
   <div class="spread"><div>
   <small>Validated Model · ${draft.worlds.length} Hypotheses</small><h2>${h(draft.title)}</h2><p id="bound"></p>
   <div class="audit-card ${redAudit.byzantineCollision||redAudit.orderTrap?.detected?'is-warn':''}">
   <div class="row between"><strong>Red-Team Structural Audit</strong><label class="row">Corrupted roots <select id="auditFaults">${options([[0,'0'],[1,'1'],[2,'2'],[3,'3']],auditFaults)}</select></label></div>
   <p><b>Minimal Jamming Cuts:</b> ${redAudit.cuts.length?redAudit.cuts.map(c=>c.join(' + ')).join(' &nbsp;|&nbsp; '):'Already ambiguous'}</p>
   <p><b>Minimal Sufficient Bases:</b> ${redAudit.bases.length?redAudit.bases.slice(0,6).map(b=>'['+b.join(', ')+']').join(' · '):'None (alias exists)'}</p>
   <p><b>Byzantine Fault Margin (${auditFaults} roots):</b> ${redAudit.byzantineMargin==null?'None (0-fault ceiling or tie)':redAudit.byzantineMargin} ${redAudit.byzantineCollision?`— COLLISION between ${redAudit.byzantineCollision.names.join(' and ')}`:'— Survives '+auditFaults+' faulty roots'}</p>
   <p><b>FADT Acquisition-Order Sensitivity:</b> ${h(fadtText)}</p></div>

   <div class="audit-card ${fadtLive.collidingBuckets?'is-warn':''}">
   <div class="row between"><strong>Variable-Erasure &amp; Repair Audit <button type="button" class="bridge-chip" data-bridge="fadt_quantales">? Bridge</button></strong>
   <div class="row">
     <label class="row">Erase <select id="erasedAxis">${options(draft.axes.map((a,i)=>[i,a]),erasedAxis)}</select></label>
     <label class="row">Quantale <select id="quantaleMode">${options([['BOOLEAN','Boolean FADT'],['COUNTING','Counting Pinch Multiplicity'],['TROPICAL','Tropical Min-Cost Crease']],quantaleMode)}</select></label>
   </div></div>
   <p style="font-size:13px">Erase one variable above to see whether the rule still holds cleanly or creates an ambiguous collision—and which single coordinate restores exactness.</p>
   <p><b>${h(fadtLive.quantale.label)}:</b> ${h(fadtLive.quantale.readout)}</p>
   <p><b>Reconnaissance Hull U_y (∃q):</b> <code>[${(fadtLive.worstBucket?.reconnaissanceHullU||[]).join(', ')}]</code> · <b>Sound Interior I_y (∀q):</b> <code>[${(fadtLive.worstBucket?.soundInteriorI||[]).join(', ')||'∅'}]</code> · <b>Irreducible Floor |Γ_y|:</b> <b>${fadtLive.worstBucket?.irreducibleFloorGamma??0}</b></p>
   <p><b>Consequence-Weighted Harm H(μ_y, w⁺=${harmWPlus}, w⁻=${harmWMinus}):</b> worst fiber = <b>${fadtLive.consequenceHarm.worstFiberHarm}</b> · mean = <b>${fadtLive.consequenceHarm.meanHarm}</b> · <b>Non-Submodular Repair:</b> <code>${h(fadtLive.recovery.status)}</code> ${fadtLive.recovery.best_extension?`→ Restore <code>[${fadtLive.recovery.best_extension.join(', ')}]</code>`:''}</p></div>

   <details><summary>Advanced: Edit / Import Scenario Schema JSON (salon.foundry/2)</summary>
   <textarea id="spec" rows="14" spellcheck="false">${h(JSON.stringify(draft,null,2))}</textarea>
   <div class="row"><button id="validate" class="primary mini-btn">Validate JSON Edits</button> <button id="outDesign" class="mini-btn">Export Design JSON</button><label>Import JSON<input type="file" id="inDesign"></label></div></details></div>

   <section><h3>Stage Blind Challenge → 2P Exchange or Firewall</h3>
   <div class="row"><button id="practice" class="mini-btn">Test Solo Draw</button><button id="toFirewall" class="mini-btn">Push → Release Firewall</button></div>
   <label>Private Ground-Truth Route (never enters public file)<select id="gold">${options(worlds,gold)}</select></label>
   <p>Click sensors in order to stage public observations:</p>
   <div class="row">${draft.probes.map(p=>`<button class="mini-btn" data-add="${p.id}">+ ${h(p.title)} (${p.cost})</button>`).join('')}<button id="clear" class="mini-btn">Reset</button></div>
   <p><b>Selected sequence:</b> ${order.join(' → ')||'Choose at least one reading'}</p>
   ${order.length?more('Preview generated public observations',readings(order)):''}
   <button id="publish" class="primary">Seal Private Ground Truth</button>
   ${book?`<p>Sealed cleanly. Keep this tab open until reveal.</p><button id="publication" class="mini-btn">Save Public Challenge File</button> <button id="table" class="primary mini-btn">Take to Exchange (2P) →</button>${more('Inspect public JSON before sharing',book.public)}`:''}
   <label>Verify Public Challenge File<input id="checkDesign" type="file"></label><div id="inspected"></div></section></div>

   <div class="lined">
   <small>Exact Arithmetic &amp; Stability Guards · Plane 2 (K₁ Repair-2A vs T₂ 2B · Mahler · E6 × e₆ Möbius)</small>
   <div class="spread" style="margin-top:8px">
     <section class="audit-card" style="margin:0">
       <h3>K₁ Rational Repair (2A) vs. Exact Minkowski T₂ (2B) <button type="button" class="bridge-chip" data-bridge="fadt_quantales">? Bridge</button></h3>
       <p style="font-size:13px">Compare exact integer-ratio distance metrics against canonical Minkowski geometry without floating-point rounding drift.</p>
       <div class="row">
         <label>Metric<select id="p2Metric">${options([
           ['PELL_LOWER_17_38','Pell Lower 17/38 (2A · dist 1.00035)'],
           ['PELL_UPPER_4_9','Pell Upper 4/9 (2A · dist 1.00623)'],
           ['T2_CANONICAL_QS5','Canonical Minkowski T₂ over ℚ(√5) (2B · 1.000×)'],
           ['EVELYN_1_2_5_11','Rational Floor (1,2,5,11) (dist 1.118×)'],
           ['NAIVE_INDEFINITE_TRACE','Withdrawn Indefinite Trace (12,4)'],
         ],p2Metric)}</select></label>
         <label>Basis<select id="p2Basis">${options([['PARITY_GRADED','ℤ/2ℤ Parity-Graded (Exact T₂ Match)'],['MIXED_PARITY','Mixed-Parity (1+α · Over-Capture)']],p2Basis)}</select></label>
       </div>
       ${p2?`<p><b>q-Normalized:</b> ${p2.k1.is_q_normalized?'YES':'NO'} · <b>Matches T₂ Over ℚ:</b> <code>${p2.k1.rational_projection_closure?.matches_canonical_T2_identically?'EXACT':'DIVERGES'}</code> · <b>Parity Over-Capture:</b> <code>${p2.k1.parity_over_capture_audit?.parity_split_overcaptures_unseen_tau_conjugate?'EXPOSED':'NONE'}</code> · <b>Floor Gate (1/4):</b> <code>${h(p2.floorCheck?.admissibility||'WITHDRAWN')}</code></p>
       <p style="font-size:12px">Encoder faithfulness remains uncertified by arithmetic exactness alone.</p>`:'<p>Computing exact BigInt K₁ projection…</p>'}
     </section>
     <section class="audit-card" style="margin:0">
       <h3>4-Valued BigInt Mahler Guard &amp; E6 × e₆ Path-Join Möbius</h3>
       <p style="font-size:13px">Select a polynomial witness to verify whether recurrence dynamics stay above the golden-ratio stability floor (φ) and inspect higher-order path joins.</p>
       <label>Polynomial Witness<select id="p2Mahler">${options(Object.entries(MAHLER_PRESETS).map(([k,v])=>[k,v.label]),p2Mahler)}</select></label>
       ${p2?`<p><span class="risk-pill ${p2.mahler.verdict==='CERTIFIED_BELOW_PHI_VIOLATION'?'high':p2.mahler.verdict==='UNRESOLVED_WITHIN_BUDGET'?'':'low'}">${h(p2.mahler.verdict)}</span> · Method: <code>${h(p2.mahler.method)}</code></p>
       <p><b>Smyth / Dobrowolski Split:</b> <code>${h(p2.reciprocitySplit.regime)}</code> (${h(p2.reciprocitySplit.floorConstant)}) · <b>Root-Free Landau Bound:</b> L(P) = √${h(p2.reciprocitySplit.landauSumSqExact)} ≈ <b>${p2.reciprocitySplit.landauUpperDisplay}</b></p>
       <p><b>E6 × e₆ Higher-Order Relational Path-Join Möbius:</b> <code>μ_rel = +${h(p2.mobius.relational_mobius_exact)}</code> vs Linear-Span Collapse <code>μ_lin = ${h(p2.mobius.linear_span_mobius_exact)}</code> (over <code>[A→B], [B→C], [C→D] ↦ A→D</code>).</p>`:'<p>Running BigInt Mahler &amp; Möbius engines…</p>'}
     </section>
   </div></div>`
   const set=q=>{validate(q);strategy(q);draft=q;order=[];gold=0;book=null;erasedAxis=0;draw()}
   $('#bound').textContent='Smallest guaranteed set '+plan.worst+' · worst price '+plan.cost+' · '+plan.nodes+' policy states. Ground truth stays separate.'
   on('#chamber7',()=>{set(chamberVIICounterpartyXRayPreset());notice('Loaded Chamber VII · Counterparty Prior-B & Σ̂ X-Ray preset')})
   on('#original',()=>set(originalCase()))
   on('#loadOrderTrap',()=>{set(tenHistoriesPreset());notice('Loaded FADT 10-world order-dependence witness (430 reachable states)')})
   on('#emptyCase',()=>{const q=originalCase();q.worlds=q.worlds.slice(0,2);q.title='Custom Binary Pair';q.brief='Edit these two rival hypotheses and probes.';q.probes=q.probes.slice(0,1);set(q)})
   on('#use',()=>set(structuredClone(c)))
   on('#validate',()=>{set(readJSON($('#spec').value));notice('Scenario accepted')})
   const current=()=>check(!$('#spec')||JSON.stringify(readJSON($('#spec').value))===JSON.stringify(draft),'Validate edits first')
   on('#outDesign',()=>{current();save('design',draft)})
   $('#inDesign').onchange=async e=>set(await file(e))
   $('#gold').onchange=e=>{current();gold=+e.target.value;book=null;draw()}
   $('#auditFaults').onchange=e=>{auditFaults=+e.target.value;draw('#auditFaults')}
   $('#erasedAxis').onchange=e=>{erasedAxis=+e.target.value;draw('#erasedAxis')}
   $('#quantaleMode').onchange=e=>{quantaleMode=e.target.value;draw('#quantaleMode')}
   $('#p2Metric').onchange=e=>{p2Metric=e.target.value;draw('#p2Metric')}
   $('#p2Basis').onchange=e=>{p2Basis=e.target.value;draw('#p2Basis')}
   $('#p2Mahler').onchange=e=>{p2Mahler=e.target.value;draw('#p2Mahler')}
   on('#toFirewall',()=>{current();pushFirewall(foundryToReleaseRows(draft))})
   for(const el of $$('[data-add]'))on('[data-add="'+el.dataset.add+'"]',()=>{current();readings([...order,el.dataset.add]);order.push(el.dataset.add);book=null;draw()})
   on('#clear',()=>{order=[];book=null;draw()})
   on('#publish',async()=>{current();check(order.length,'Choose at least one reading');book=await publish(draft,readings(order),gold);draw();$('#publication').focus()})
   on('#publication',()=>save('public-case',book.public))
   on('#table',()=>openPage('partners'))
   on('#practice',()=>{current();begin(-1,0,draft);openPage('campaign')})
   $('#checkDesign').onchange=async e=>{
     const p=await file(e);blind(p)
     $('#inspected').innerHTML='<p>Structure valid. Authorship and salt commitment verified pending reveal.</p>'+more('Read public challenge',p)+'<button id="toLog">Explore on Replay &amp; Audit</button>'
     on('#toLog',()=>{trial=bench(p.case,p.events);cursor=null;lens='';openPage('log')})
   }
 }
 let lens='',cursor=null
 function log(){
   const x=trial,shot=x?.case
   if(!x){
     main.innerHTML='<h1>Replay &amp; Counterfactual Audit</h1><p>Complete a Drill, inspect a Scenario Builder case, or import an exported replay file.</p><button id="start" class="primary">Open Drills (1P)</button> <button id="toBuilder">Open Scenario Builder</button> <button id="old">3D IR Audit</button>'
     on('#toBuilder',()=>openPage('foundry'))
   }else{
     const time=cursor??x.events.length,s=inspect(shot,x.events,Math.min(time,x.events.length))
     const b=bench(shot,s.log),pair=s.ids.slice(0,2),sight=unique(shot.probes.map(p=>p.tool))
     const plan=strategy(shot,s.log)
     const redAudit=auditScenario(shot,s.log,1)
     const choices=s.menu.filter(v=>!lens||v.p.tool===lens)
     const worlds=shot.worlds.map((w,i)=>[i,w.name])
     main.innerHTML=`<small>Replay &amp; Counterfactual Audit · turn ${s.log.length}</small><h1>${h(shot.title)}</h1>
     <p>Inspect turn-by-turn hypothesis elimination, pairwise separability, jamming cuts, and minimal separating sequences without altering the recorded log.</p>
     <div class="row"><button id="start">Drills (1P)</button><button id="toBuilder">Scenario Builder</button><button id="outBench">Export Replay JSON</button><button id="old">3D IR Audit</button></div>
     <label>Turn cursor (${s.log.length} / ${x.events.length})<input type="range" id="asAt" min="0" max="${x.events.length}" value="${s.log.length}"></label>
     ${passage(shot,s)}
     <p>Solid ribbons show surviving hypotheses; dashed ends mark eliminated hypotheses. Coral columns mark quarantined suspect sources; gold columns mark derivative copies.</p>
     ${table(['Reading','Module','Source Root','Credits Left','Surviving Set','Bits'],b.series.map(e=>[e.reading,e.tool,e.root,e.remaining,keys(e.worlds),e.bits.toFixed(3)]))}
     <div class="spread"><section><h2>${s.ids.length} hypotheses survive</h2>
     ${table(['Axis','Compatible Values','Bits'],b.axes.map(a=>[a.name,a.values.join(', '),a.uncertainty.toFixed(3)]))}
     ${shot.axes.join('|')==='Source|Cause|Mirror|Operation|Closure|Recognition|Binding'&&shot.worlds.every(w=>w.state[1]<=3&&w.state[4]<=2)?`<p>Clock Audit Grid (Registration = 8h, Closure 0 = Open, 1 = Faithful, 2 = Missing):</p>${table(['Cause','Operation','Π','Closure','Recognition'],unique(s.ids.map(i=>shot.worlds[i].state[1])).map(k=>{const a=shot.worlds[s.ids.find(i=>shot.worlds[i].state[1]===k)].state;return [['Break','Latency','Clock change','Incomplete'][k],a[3],8-a[3],['Open','Faithful','Missing'][a[4]],a[5]===255?'Unknown':a[5]]}))}`:''}
     ${pair.length===2?`<h3>Cheapest Separating Sequence (twins)</h3>${pair.map((v,i)=>`<label>Hypothesis ${i+1}<select id="pair${i}">${options(worlds.filter(([k])=>s.ids.includes(k)),v)}</select></label>`).join('')}<button id="diff">Compute Separating Probes</button><p id="difference"></p>`:''}
     <div class="audit-card"><p><b>Jamming Cuts at Turn ${s.log.length}:</b> ${redAudit.cuts.length?redAudit.cuts.map(c=>c.join(' + ')).join(' | '):'Already ambiguous'}</p><p><b>1-Fault Byzantine Margin:</b> ${redAudit.byzantineMargin==null?'None (0-fault ceiling or already narrowed)':redAudit.byzantineMargin}</p></div></section>
     <section><h2>Counterfactual Policy</h2><p>${plan.id?'Optimal next probe: '+h(plan.id):'Terminal state'} · guaranteed worst set ${plan.worst} · worst cost ${plan.cost}.</p>
     <div class="row">${['',...sight].map(t=>`<button data-lens="${t}" aria-pressed="${lens===t}">${t||'All Modules'}</button>`).join('')}</div>
     ${table(['Sensor','Cost','Bit Gain','Partitions'],choices.map(x=>[x.p.title,x.p.cost,x.gain.toFixed(3),x.groups.map(([v,g])=>v+' → '+keys(g)).join(' / ')]))}
     <h3>Predictive Closure &amp; Span</h3>
     ${table(['Probe','Pairs Split','Witness','First Gap','Span'],b.closure.map(r=>[r.id,r.separatedPairs,r.witness?keys(r.witness):'None',r.firstPairOnly,r.diameter]))}
     <h3>Coordinate Exposure (${h(shot.axes[0])})</h3>
     ${table(['Release','Leaked Bits','Min Support'],b.exposures.map(r=>[r.id,r.increment.toFixed(3),r.minimum]))}
     ${more('Counterfactual Turn Alternatives',b.counterfactuals)}${s.log.length===x.events.length?more('Recomputed Grading Record',x.assessment):''}</section></div>`
     on('#outBench',()=>save('replay',x))
     on('#toBuilder',()=>{draft=structuredClone(shot);openPage('foundry')})
     $('#asAt').onchange=e=>{cursor=+e.target.value;draw('#asAt')}
     $$('[data-lens]').forEach(el=>el.onclick=()=>{lens=el.dataset.lens;draw()})
     on('#diff',()=>{const d=twins(shot,s,+$('#pair0').value,+$('#pair1').value);$('#difference').textContent=d?d.path.join(' → ')+' costs '+d.price+' credits. Forecasts: '+d.predictions.join(' vs '):'No affordable reliable sequence separates this pair.'})
   }
   main.insertAdjacentHTML('beforeend','<label>Import Replay JSON<input type="file" id="readBench"></label>')
   $('#readBench').onchange=async e=>{trial=restoreBench(await file(e));cursor=null;lens='';draw()}
   on('#start',()=>openPage('campaign'));on('#old',()=>openPage('bench'))
 }
 return {
   campaign,foundry,log,partners:place.partners,port:place.port,
   fromTexts:texts=>{begin(-1,0,editionsCase(texts));openPage('campaign')},
   loadCustomScenario:q=>{validate(q);strategy(q);draft=q;order=[];gold=0;book=null;openPage('foundry')}
 }
}
