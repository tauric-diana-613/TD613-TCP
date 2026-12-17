import {readJSON} from '../../../engine/recon-salon-v3/bell-archive/contract.js'
import {expedition} from './expedition.js'
import {resilience} from '../../../engine/recon-salon-v3/bell-archive/resilience.js'
import {deal,support,grade,jointCase} from '../../../engine/recon-salon-v3/bell-archive/duet.js'
import {fromSurvey,compile,design,fuse,tideModel} from '../../../engine/recon-salon-v3/bell-archive/fusion.js'
import {transmission,inquiry} from '../../../engine/recon-salon-v3/bell-archive/transmission.js'
import {breaks,eventHistory} from '../../../engine/recon-salon-v3/bell-archive/history.js'
import {releaseSearch,challengeRows} from '../../../engine/recon-salon-v3/bell-archive/arena.js'
import {plateMarkup,strings} from './strings.js'
import {recoverSurvey,survey,custom,stock,replay,policy,toBench,range,bit,ablate,check} from '../../../engine/recon-salon-v3/bell-archive/field.js'
import {inspectPlate,resolveBursts,plate,chime,wav,readPlate,readChime,relativePlate,relativeChime} from '../../../engine/recon-salon-v3/bell-archive/tide.js'
import {admit,acquirePublic,locatorPlan,roots,study,trajectory,bridge} from '../../../engine/recon-salon-v3/bell-archive/archive.js'
import {obstruction,observer,frontier} from '../../../engine/recon-salon-v3/bell-archive/inverse.js'
import {keyring,createSeat,modes,authentic} from '../../../engine/recon-salon-v3/bell-archive/exchange.js'
import {importAndQualifyReconIRBundle,sha256Hex} from '../../../engine/recon-salon-v3/recon-ir.js'
import {redactionStressTest,editionsToClockLadder,observerToFoundryCase} from '../../../engine/recon-salon-v3/bell-archive/bridge.js'
import {chart,folio,braid} from './chart.js'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const h=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const fmt=n=>Math.abs(n)>0&&Math.abs(n)<.001?n.toExponential(4):Number(n.toFixed(3))
const dump=v=>`<pre>${h(JSON.stringify(v,null,2))}</pre>`
const more=(name,v)=>`<details><summary>${h(name)}</summary>${dump(v)}</details>`
const options=(a,selected)=>a.map(([v,t])=>`<option value="${h(v)}" ${String(v)===String(selected)?'selected':''}>${h(t)}</option>`).join('')
const table=(head,rows)=>`<div class="scroll"><table><thead><tr>${head.map(x=>'<th>'+h(x)+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map(x=>'<td>'+h(x)+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`
const title=(a,b)=>`<div class="intro"><small>Recon Salon &nbsp; / &nbsp; AIINT · CI Laboratory</small><h1>${a}</h1><p>${b}</p></div>`
const save=(name,data)=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
const notice=s=>$('#notice').textContent=s
const random=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n
let page='home',rest=matchMedia('(prefers-reduced-motion: reduce)').matches,instrument=null,mediaURL,engraved=false
const main=$('#main')
function motion(){
  instrument?.motion(rest)
  $('#rest').setAttribute('aria-pressed',rest)
  $('#rest').textContent=rest?'▷ Resume':'𝄐 Rest'
  if($('audio')){
    if(rest)$('audio').pause()
    $('audio').controls=!rest
  }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)$('audio')?.pause();motion()})
$('#rest').onclick=()=>{rest=!rest;motion()}
function openPage(p){
  page=p;$('#instruments').open=false;notice('');draw();main.focus({preventScroll:true});scrollTo(0,0)
}
function draw(focus=''){
  instrument?.close();instrument=null
  if(mediaURL)URL.revokeObjectURL(mediaURL)
  $$('[data-page]').forEach(b=>{if(b.dataset.page===page)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})
  if(Object.hasOwn(trip,page))instrument=trip[page]()
  else ({home,play,bench,fusion,archive,clock,inverse,shield,duet})[page]()
  motion()
  if(focus)$(focus)?.focus({preventScroll:true})
}
function home(){
  main.innerHTML=title('AIINT / CI <em>Operations Lab</em>','Offline-first surveillance, counter-surveillance, and inverse-reconstruction workbench paired with a blind 1-player and 2-player testing arena. Nothing leaves this browser unless you explicitly authorize a public HTTPS GET in Authorship.')+
  `<div class="ops-grid">
    <section class="ops-card"><small>Workbench 01 · Philology &amp; AACP</small><h3>Authorship &amp; Redaction</h3><p>Cross-estate stemmatic lineage, variable-renamed formula detection, boilerplate discounting, and live redaction stress-testing (AACP).</p><button class="primary" data-jump="archive">Open Authorship Lab</button></section>
    <section class="ops-card"><small>Workbench 02 · Paper II &amp; Aperture</small><h3>Rupture &amp; Delay Clocks</h3><p>Separate ordinary bureaucratic delay from open closure, clock resets, opposite-sign Π/NLF inversion, and selective cohort censoring.</p><button class="primary" data-jump="clock">Open Rupture Clocks</button></section>
    <section class="ops-card"><small>Workbench 03 · Inverse Tomography</small><h3>Black-Box Observer Probe</h3><p>Deduce hidden rules, receiver biases, precision traps (1e-5), and stateful hysteresis relays from query-response traces.</p><button class="primary" data-jump="inverse">Open Black-Box Probe</button></section>
    <section class="ops-card"><small>Workbench 04 · Defensive Partition</small><h3>Release Firewall</h3><p>Compute exact utility vs. adaptive attacker leakage frontiers across cross-surface releases and exportable training/held datasets.</p><button class="primary" data-jump="shield">Open Release Firewall</button></section>
    <section class="ops-card"><small>Workbench 05 · Citogenesis Defense</small><h3>Correlated Source Fusion</h3><p>Collapse derivative copy chains to one root vote and inspect credal probability bounds instead of naive Bayesian bit inflation.</p><button class="primary" data-jump="fusion">Open Source Fusion</button></section>
    <section class="ops-card"><small>Arena · Blind &amp; Adversarial</small><h3>Drills (1P), Exchange (2P) &amp; Builder</h3><p>Train on 10 budgeted AIINT/CI drills, run signed 2-player commit-before-reveal duels across devices, or audit custom models for jamming cuts &amp; FADT order traps.</p><div class="row"><button data-jump="campaign">1P Drills</button><button data-jump="partners">2P Exchange</button><button data-jump="foundry">Scenario Builder</button></div></section>
  </div>
  <details><summary>Epistemic Boundaries &amp; Claim Ceilings (Click to inspect)</summary>
  <p><b>1. Local execution is not external custody:</b> Browser clocks and local JSON can be inspected or rewritten by the host operator. Formal custody requires an external chronology anchor and isolated custody vaults.<br>
  <b>2. Structural overlap is not authorship proof:</b> Formula/syntax matches in Authorship remain hypothesis rankings alongside common-form convergence.<br>
  <b>3. Late registration is not rupture:</b> Rupture requires finite operation and incomplete closure (<code>closure &lt; 1</code>), never long latency alone.<br>
  <b>4. Held Research Gates:</b> Hosted Frontier, physical-device trials, empirical human transfer, and Western Horizon remain held; final closure belongs to the human investigator.</p></details>`
  $$('[data-jump]').forEach(b=>b.onclick=()=>openPage(b.dataset.jump))
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#instruments').open=false})
$$('[data-page]').forEach(b=>b.onclick=()=>openPage(b.dataset.page))
window.addEventListener('unhandledrejection',e=>{notice(e.reason.message);e.preventDefault()})
window.addEventListener('error',e=>notice(e.message))
const on=(s,f)=>{const el=$(s);if(el)el.onclick=async()=>{notice('');await f()}}
const defaultCase={axes:['mark','shift','copy'],budget:3,values:[['Lantern',1,'01010101'],['Anchor',1,'00110011'],['Register',1,'00001111']]}
let q,read,finish,events,pin,peek,decision,assistance,pending,hint,asOf,reviews,bundle,report,objective='expected',target=null
function start(next) {
  q=next
  const hidden=random(q.prior.length)
  read=key=>q.ops.find(o=>o.key===key).values[hidden]
  finish=()=>hidden
  events=[];pin=null;peek='';decision=null;assistance=[];pending=null;hint='';asOf=0;reviews=[];bundle=null;report=null;target=null
}
start(survey('pilot'))
const op=k=>q.ops.find(o=>o.key===k)
const world=i=>q.axes.map((a,j)=>a+' '+bit(i,j)).join('  ·  ')
const valid=(o,s)=>!s.used.includes(o.key)&&o.cost<=s.budget&&(!o.after||s.used.includes(o.after))
function observe(o,value,method) {
  const before=replay(q,events)
  const e={key:o.key,value,method,artifact:q.kind,edition:q.variant??'custom',authority:o.authority,channel:o.channel,
    interval:[events.length,events.length+1],cost:o.cost,corruption:o.suspect?'untrusted':'unassessed',remaining:before.budget-o.cost,
    derivedFrom:o.after?[o.after]:[],alternatives:o.labels,transform:o.note}
  const after=replay(q,[...events,e])
  events.push(e);asOf=events.length;pending=null;hint='';peek=''
  notice(o.name+' · '+o.labels[value]+' · '+after.ids.length+' compatible')
  draw('#next')
}
let tiltFlip=-1
function glyph(channel){
  let lines=range(8).map(i=>'<ellipse cx="24" cy="24" rx="18" ry="8" transform="rotate('+(i*22.5)+' 24 24)"/>').join('')
  if(channel==='visual')lines='<path d="M2 24Q24 -5 46 24Q24 53 2 24Z"/><circle cx="24" cy="24" r="12"/><circle cx="24" cy="24" r="6"/>'
  if(channel==='acoustic')lines=range(13).map(i=>{const y=2+Math.abs(15*Math.sin(i*Math.PI/6)*Math.cos(i*.9));return '<path d="M'+(3+i*3.5)+' '+(24-y)+'v'+2*y+'"/>'}).join('')
  return '<svg viewBox="0 0 48 48" stroke="currentColor" fill="none" stroke-width="1.2">'+lines+'</svg>'
}
function play(){
  const s=replay(q,events), remain=q.ops.filter(o=>valid(o,s))
  const live=decision==null
  const sources=events.filter(e=>e.key.startsWith('slip')).map(e=>e.transform)
  const c=roots(sources)
  main.innerHTML=`<div class="split proscenium"><section class="survey">
  <div class="axis"><small>Fig. ${folio(Object.keys(stock).indexOf(q.kind))} &nbsp; / &nbsp; observation space</small><span class="plain">${fmt(s.frames.at(-1).bits)} bits &nbsp; · &nbsp; ${s.ids.length} of ${q.prior.length} worlds</span></div>
  <figure>${plateMarkup(q,s,pin)}
  <figcaption class="row between"><div class="row rotation"><button id="left" aria-label="Rotate left">↶</button><button id="right" aria-label="Rotate right">↷</button><button id="tilt" aria-label="Tilt viewpoint">⤢</button><button id="swapView">${engraved?'Sculpture':'Etching'}</button></div>
  <span class="legend">Drag to turn · Select a number</span></figcaption></figure>
  <div class="readout"><div class="row between"><strong id="selected">${pin===null?'Each ribbon traces a possible world.':'№ '+folio(pin)+' · '+h(world(pin))}</strong>
  ${live?`<select id="choose" aria-label="Inspect world"><option value="">Inspect a world</option>${options(range(q.prior.length).map(i=>[i,folio(i)+" · "+world(i)+(s.ids.includes(i)?"":" · excluded")]),pin)}</select><button id="lock" ${pin===null||pending?'disabled':''}>Commit finding</button>`:''}</div></div>
  <div class="row"><button class="tab" id="help">Ask for a hint</button><button class="tab" id="lab">Replay in Lab Bench</button>${live?'<button class="tab" id="reveal">Reveal</button>':''}</div>
  ${hint?'<aside>'+h(hint)+'</aside>':''}
  <details><summary>Inspect the observation table</summary><p>Rows predict the result of each instrument under one possible world. A dash marks untrusted testimony.</p>${table(['№',...q.ops.map(o=>o.name)],range(q.prior.length).map(i=>[folio(i),...q.ops.map(o=>o.suspect?'—':o.labels[o.values[i]])]))}</details>
  </section><section id="next" tabindex="-1">
  <div class="row between picker"><select id="case" aria-label="Casebook">${options([...Object.entries(stock).map(([k,v],i)=>[k,folio(i)+'  '+v[0]]),['custom','Compose a case']],q.kind)}</select><button id="new">New case &nbsp; ＋</button></div>
  <div class="row between"><small>The Bell Archive &nbsp; / &nbsp; ${folio(q.variant??0)}</small><div class="turns" aria-label="${s.budget} turns left">${range(q.budget).map(i=>'<i class="'+(i<s.budget?'remaining':'')+'"></i>').join('')}<span>${s.budget} turns</span></div></div>
  <h1>${h(q.title)}</h1>
  <h2 class="assist">${decision?'The tide turns':pending?'Make a reading':events.length?'Follow the evidence':'Take a reading'}</h2>
  <p>${h(q.brief)} ${q.signal==='attenuated'?'Dim plate and quiet audio. Compare both thresholds. ':''}Spend a turn to acquire evidence. Commit when ready.</p>
  ${decision?`<aside><h3>${decision.result}</h3><p>Sealed world ${folio(decision.truth)} · ${h(world(decision.truth))}</p><strong>${h(decision.mode)}</strong><p>${s.ids.length===1&&s.ids[0]===decision.truth?'Unique support under the recorded model.':'Inspect unresolved alternatives and transcription errors on the bench.'}</p><button id="transfer" class="primary">Open on Lab Bench</button> <button id="again">Next case</button></aside>`:''}
  <div id="reading"></div>
  ${live&&!pending?q.ops.map((o,j)=>`<div class="action"><div class="motif" aria-hidden="true">${glyph(o.channel)}</div><div><small>${h(o.channel)} · ${o.cost} turn${o.cost===1?'':'s'}</small><h3>${h(o.name)}</h3><p>${h(o.note)}</p></div>
  <button data-key="${o.key}" ${valid(o,s)?'':'disabled'} class="${o===remain[0]?'primary':''}">${s.used.includes(o.key)?h(o.labels[events.find(e=>e.key===o.key).value]):o.after&&!s.used.includes(o.after)?'Locked':o.cost>s.budget?'Spent':'Acquire'}</button></div>`).join(''):''}
  ${!remain.length&&live&&!pending?'<aside>Budget closed. Inspect a world on the chart to commit your finding.</aside>':''}
  <div class="lined"><small>Observation log &nbsp; / &nbsp; ${events.length}</small>
  ${events.length?'<ol>'+events.map(e=>`<li>${h(op(e.key).name)} · <b>${h(op(e.key).labels[e.value])}</b> · ${h(e.method)}${op(e.key).suspect?' · held':''}</li>`).join('')+'</ol>':'<p>Start with any available instrument. A west mark or one strike reads 0. East or two strikes reads 1.</p>'}
  ${sources.length>1?`<aside>${sources.length} slips · ${c.clusters} possible source cluster(s) by text. Repeats add zero independent weight.</aside>`:''}</div>
  </section></div>
  <details id="maker"><summary>Compose an original case</summary><p>Set 1–4 binary coordinates, a budget, then a name, price and prediction string for each probe. The first coordinate switches fastest. The bench checks for unresolved pairs.</p>
  <textarea aria-label="Case grammar" rows="6" id="grammar">${h(JSON.stringify(defaultCase,null,1))}</textarea><button id="create">Deal a hidden world</button></details>`
  function fresh(){const kind=$('#case').value;if(kind==='custom'){$('#maker').open=true;$('#grammar').focus();return}
    start(survey(kind,random(8)));openPage('play')}
  instrument=strings(q,s,pin,peek,engraved)
  on('#left',()=>instrument.change(-.3,0,1))
  on('#right',()=>instrument.change(.3,0,1))
  $('#tilt').onclick=()=>{instrument.change(0,tiltFlip*1.1,1);tiltFlip*=-1}
  on('#swapView',()=>{engraved=!engraved;draw('#swapView')})
  on('#new',fresh)
  if($('#choose'))$('#choose').onchange=e=>{pin=e.target.value===''?null:+e.target.value;draw('#choose')}
  on('#create',()=>{start(custom(JSON.parse($('#grammar').value)));openPage('play')})
  $$('[data-world]').forEach(g=>{
    g.onclick=()=>{pin=+g.dataset.world;draw('[data-world="'+pin+'"]')}
    g.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();g.onclick()}}
  })
  $$('[data-key]').forEach(b=>{
    const o=op(b.dataset.key)
    const preview=()=>{if(!b.disabled){peek=o.key;instrument.preview(peek)}}
    const clear=()=>{peek='';instrument?.preview('')}
    b.onblur=clear;b.onpointerleave=clear
    b.onfocus=preview;b.onpointerenter=preview
    b.onclick=()=>{
      if(pending||decision||!valid(o,replay(q,events)))return
      const v=read(o.key)
      if(o.key==='bell'||o.key==='plate'){
        const data=o.key==='bell'?chime(v):plate(v)
        if(q.signal==='attenuated') {
          if(o.key==='bell')for(let i=0;i<data.length;i++)data[i]=Math.round(data[i]/16)
          else for(let i=0;i<data.length;i++)if(i%4!==3)data[i]=Math.round(data[i]*.62)
        }
        pending={o,data}
        draw('#next')
      } else observe(o,v,'direct')
    }
  })
  if(pending){
    const {o,data}=pending,audio=o.key==='bell'
    $('#reading').innerHTML=`<aside><small>${h(o.name)} · ${o.cost} turn reserved</small>
    ${audio?'<audio controls aria-label="Count the chimes"></audio>':'<canvas width="320" height="144" aria-label="Locate the bright disk. Accessible reading below."></canvas>'}
    <p>${audio?'Count the strikes':'Locate the bright disk'}. Record your observation or use the accessible instrument.</p>
    <div class="row"><button id="zero">${o.labels[0]} · 0</button><button id="one">${o.labels[1]} · 1</button><button id="auto">Read for me</button><button id="absolute">Try fixed threshold</button></div></aside>`
    if(audio){mediaURL=URL.createObjectURL(wav(data));$('audio').src=mediaURL}
    else $('#reading canvas').getContext('2d')?.putImageData(new ImageData(data,320,144),0,0)
    on('#zero',()=>observe(o,0,'manual'));on('#one',()=>observe(o,1,'manual'))
    function decode(fixed){
      const result=audio?(fixed?readChime(data):relativeChime(data)):(fixed?readPlate(data,320):relativePlate(data,320))
      const method=fixed?'fixed threshold':'relative threshold'
      assistance.push(method)
      if(result===null){notice('The instrument abstained. Try another reading method.');return}
      observe(o,result,method)
    }
    on('#auto',()=>decode(false));on('#absolute',()=>decode(true))
  }
  on('#help',()=>{
    assistance.push('guide')
    const p=policy(q,s),k=p.key
    hint=pending?'Use the instrument to read this channel. Other coordinates can remain unresolved.':k?op(k).name+' · '+(p.choices[0].separates.join(', ')||'opens a later distinction')+'. Expected remaining uncertainty after the plan '+fmt(p.loss)+' bits.':s.ids.length===1?'Read the remaining world’s coordinates from the centre outward.':'The evidence cannot settle the remaining alternatives on this budget.'
    draw('#help')
  })
  function close(reveal){
    const truth=finish()
    decision={truth,finding:reveal?null:pin,mode:reveal?'revealed':assistance.includes('guide')?'guided':assistance.length?'assisted':'independent',
      result:reveal?'Answer revealed':truth===pin?(s.ids.length===1&&s.ids[0]===truth?'Reconstruction supported':'Correct guess · support incomplete'):'A different world survived'}
    pending=null;draw('#transfer')
  }
  if(q.kind==='wager'&&live&&!pending){
    const hold=document.createElement('button')
    hold.textContent='Submit remaining set'
    hold.onclick=()=>{
      const truth=finish()
      decision={truth,finding:s.ids,mode:assistance.length?'assisted':'independent',result:s.ids.length+' worlds retained · optimum worst bound 5'}
      draw('#transfer')
    }
    $('#next').append(hold)
  }
  on('#lock',()=>close(false));on('#reveal',()=>close(true))
  on('#again',()=>{const keys=Object.keys(stock);start(survey(keys[(keys.indexOf(q.kind)+1)%keys.length],random(8)));openPage('play')})
  on('#lab',()=>openPage('bench'));on('#transfer',()=>openPage('bench'))
}
let faultLimit=1
function bench(){
  if(!decision&&!assistance.includes('bench'))assistance.push('bench')
  const s=replay(q,events,asOf),plan=policy(q,s,{objective,target}),short=policy(q,s,{objective,target,depth:1})
  const robust=resilience(q,events.slice(0,asOf),faultLimit,target)
  const proof=obstruction(q,s.ids,target===null?i=>i:i=>bit(i,target))
  const myopic=plan.choices.find(c=>c.key===short.key)
  const unit=objective==='worst'?' alternatives':' bits'
  const near=short.key?op(short.key).name:'Stop'
  main.innerHTML=title('Lab <em>Bench</em>','Replay '+h(q.title)+' using only the observations available by the selected turn. Dashed branches end when a reading excludes that world.')+
  `<div class="spread"><section><small>Surviving worlds · turn ${asOf} / ${events.length}</small>${braid(s.frames,q.prior.length)}
  <label>As of turn ${asOf}<input type="range" id="at" min="0" max="${events.length}" value="${asOf}"></label>
  ${table(['Turn','Instrument','Turns left','Worlds','Bits'],s.frames.map((f,j)=>[j,j?op(events[j-1].key).name:'Start',f.budget,f.ids.map(folio).join(', '),fmt(f.bits)]))}
  <p>${s.ids.length?'Compatible worlds follow the recorded readings.':'Contradiction. Recheck the transcriptions.'}</p>
  ${more('Reading provenance',events.slice(0,asOf))}
  <div class="lined"><small>Challenge the observer</small>
  <h3>What if a whole source fails?</h3>
  <label>Faulty source allowance<select id="faults">${options([0,1,2,3].map(n=>[n,n]),faultLimit)}</select></label>
  <p>${robust.candidates.length} compatible worlds. ${!robust.candidates.length?'Review the fault model.':robust.plan.key?'Try '+h(op(robust.plan.key).name)+'.':'Stop.'} At worst ${robust.plan.worst} target values survive after spending up to ${robust.plan.cost} more turns. Each faulty source can change all of its readings.</p>
  ${robust.obstruction?`<aside>Worlds ${robust.obstruction.pair.map(folio).join(' and ')} can give the same answers even if every remaining instrument is free. The two explanations can blame different sources.</aside>`:''}
  ${more('Collision witness and next contingent step',robust)}</div>
  ${asOf===events.length?`<h3>${decision?h(decision.result):'In progress'}</h3><p>${h(decision?.mode??'Local investigation')} · export includes all turns through the present.</p>
  <label>Independent adjudication<textarea id="review" rows="2"></textarea></label><button id="addReview">Retain review</button> <button id="export">Verify &amp; export ReconIR</button>
  ${more(reviews.length+' review(s)',reviews)}`:''}
  <label>Check a saved ReconIR receipt<input type="file" id="verify" accept=".json"></label><div id="verified"></div>
  </section><section><small>Sequential experiment design</small><h2>${h(plan.key?op(plan.key).name:'Stop here')}</h2>
  <div class="row"><label>Criterion<select id="objective">${options([['expected','Expected entropy'],['worst','Worst remaining count'],['robust','Robust entropy']],objective)}</select></label>
  <label>Target<select id="target">${options([['all','Whole world'],...q.axes.map((a,i)=>[i,a])],target??'all')}</select></label></div>
  <p>${objective==='robust'?'At each step compare uniform weights with a 12× tilt toward world 01. ':''}The one-step choice is <b>${h(near)}</b>. Planning through the budget leaves ${fmt(plan.loss)}${unit}. Starting with the one-step choice costs ${fmt(Math.max(0,(myopic?.risk??plan.stopLoss)-plan.loss))}${unit} in regret. ${plan.nodes} states evaluated.</p>
  ${table(['Start','Final risk','Mean cost','Settles now'],plan.choices.map(c=>[op(c.key).name,fmt(c.risk),fmt(c.expectedCost),c.separates.join(', ')||'—']))}
  ${more('Next action for each possible reading',plan.choices)}
  <h3>What would make recovery impossible?</h3><p>Each row gives a smallest-by-inclusion set of instruments whose removal defeats recovery, ignoring price. An empty set means the ambiguity already exists.</p>
  ${table(['Minimal cuts'],proof.cuts.map(c=>[c.map(k=>op(k).name).join(' + ')||'Already ambiguous']))}
  ${more('Sufficient sets and indistinguishable pair',proof)}
  ${more('All channel ablations · observational only',ablate(q,s.ids,target))}
  <button id="remodel" class="primary">Examine this turn in Fusion</button> <p>Transfer only the visible history. Edit error rates to test sensitivity.</p>
  <button id="return">Back to fieldwork</button></section></div>`
  $('#faults').onchange=e=>{faultLimit=+e.target.value;draw('#faults')}
  $('#at').oninput=e=>{asOf=+e.target.value;draw('#at')}
  $('#objective').onchange=e=>{objective=e.target.value;draw('#objective')}
  $('#target').onchange=e=>{target=e.target.value==='all'?null:+e.target.value;draw('#target')}
  on('#remodel',()=>loadStudy(fromSurvey(q,events,asOf)))
  on('#return',()=>openPage('play'))
  on('#addReview',()=>{if($('#review').value.trim()){reviews.push({text:$('#review').value,time:new Date().toISOString(),standing:'local statement'});draw()}})
  on('#export',async()=>{
    bundle=await toBench(q,structuredClone(events),decision,structuredClone(assistance),structuredClone(reviews))
    report=await importAndQualifyReconIRBundle(bundle)
    check(report.valid,report.errors.join(' '))
    notice(report.verified_node_count+' nodes verified · synthetic credit only')
    save('Recon_Salon_ReconIR',bundle)
  })
  $('#verify').onchange=async e=>{
    const f=e.target.files[0];check(f&&f.size<2000000,'Choose a receipt under 2 MB')
    const raw=await f.text(),checked=await importAndQualifyReconIRBundle(raw)
    $('#verified').innerHTML=dump(checked)
    if(!checked.valid)return
    const restored=await recoverSurvey(JSON.parse(raw))
    $('#verified').insertAdjacentHTML('beforeend',`<p>${h(restored.assessment)} · ${h(restored.standing)}</p><button id="reloadStudy">Replay this case in Fusion</button>`)
    on('#reloadStudy',()=>loadStudy(fromSurvey(restored.q,restored.events)))
  }
}
const docs=[]
let scope='PRIVATE',prefix=0,steps=[],signer=null,aacpText='',aacpResult=null
const examples=[
 ['Internal Technical Draft','Signal threshold obeys a = b + b when night shift logs anomalous carrier drift. Preserve raw calibration hashes before closure.','memo'],
 ['Public Press Brief','Compliance review confirmed standard filing windows across all regional offices. Routine schedule checks remained nominal.','memo'],
 ['Laundered Composite Memo','External briefing noted that threshold obeys x = y + y when night shift logs anomalous carrier drift. Routine schedule checks remained nominal.','memo']
]
async function example(){
  check(docs.length<=28,'Open a new study before loading more examples')
  for(const [i,[name,text,genre]] of examples.entries()) docs.push(await admit({title:name,text,when:[i+1,i+1],genre,notes:'synthetic tradecraft control'}))
  docs.push({...await admit({title:'Stock Legal Disclaimer',text:'Compliance review confirmed standard filing windows. All regional offices followed guideline protocol.',when:[0,0],genre:'memo'}),control:true})
  if(!aacpText)aacpText='Oversight memo confirms threshold obeys x = y + y when night shift logs anomalous carrier drift.'
  scope='PRIVATE';prefix=docs.length;steps=[];aacpResult=null;draw()
}
function archive(){
  const g=study(docs,scope,prefix),d=g.docs.at(-1),n=g.nodes.at(-1)
  const b=d?bridge(g,steps):null
  let t,err
  if(d)try{t=transmission(g)}catch(e){err=e.message}
  main.innerHTML=title('Authorship &amp; <em>AACP Stemma</em>','Analyze cross-estate text lineage, variable-renamed algebraic signatures, boilerplate discounting, and counter-philology redaction survival (AACP). Private and public estates stay separate until you switch Sight to Compare.')+
  `<div class="row"><select id="sight" aria-label="Sight">${options([['PRIVATE','Private Estate'],['WWW','Public Documents (WWW)'],['COMPARE','Compare Both Locally']],scope)}</select><button id="sample" class="primary">Load Synthetic Leak Corpus</button>${g.docs.length?'<button id="toClocks">Send Timeline → Rupture Clocks</button>':''}</div>
  <div class="spread"><section><h2>Register Document / Edition</h2>
  ${scope==='COMPARE'?'<p>Combined local comparison mode. Switch Sight back to Private Estate or Public Documents to ingest more texts.</p>':`<form id="entry">
  <label>Artifact title (reuse exact title for later revisions)<input name="title" required maxlength="140"></label>
  ${scope==='WWW'?'<label>Public HTTPS Document URL<input required type="url" name="url" placeholder="https://…"></label><p>Strips fragments and tracking tags while preserving raw query spelling and blocking local/private hosts or redirects. CORS + 64 KB UTF-8 limit apply.</p>':''}
  <div class="row"><label>Earliest time<input name="start" type="number" required value="${docs.length+1}"></label><label>Latest time<input name="end" type="number" required value="${docs.length+1}"></label></div>
  <label>Genre or template family<input name="genre" value="memo"></label>
  <label>Document text<textarea name="text" rows="4"></textarea></label>
  <label>Source provenance / notes<input name="notes" placeholder="Authoring context"></label>
  <label>Declared transformation since antecedent<input name="change"></label>
  <label>Role<select name="role"><option>Edition</option><option>Comparison control</option></select></label>
  <label class="row"><input required type="checkbox"> I have authority to inspect this document.</label>
  <button class="primary" value="paste">Sign &amp; Register Locally</button> ${scope==='WWW'?'<button value="fetch">Fetch Public URL &amp; Register</button>':''}</form>`}
  <div class="audit-card"><h3>AACP Redaction Stress Test</h3>
  <p>Paste a candidate redacted/paraphrased release below to test whether this suite can still link it back to your registered non-control documents via 3-gram phrases, syntax proxies, skip-arcs, or variable-invariant formulas (<code>a=b+b ↔ x=y+y</code>).</p>
  <label>Candidate release draft<textarea id="aacpDraft" rows="3" placeholder="Paste candidate outgoing text to test for authorship leakage...">${h(aacpText)}</textarea></label>
  <button id="runAacp" class="primary">Run AACP Exposure Audit</button>
  ${aacpResult?`<div id="aacpReport"><span class="risk-pill ${aacpResult.exposureLevel==='HIGH'?'high':aacpResult.exposureLevel==='UNLINKED_WITHIN_VOCABULARY'?'low':''}">EXPOSURE: ${h(aacpResult.exposureLevel)}</span>
  <p><b>Top Attribution Route:</b> ${aacpResult.topRouteParents.length?h(aacpResult.topRouteParents.join(' + ')):'Independent Convergence'} (score ${aacpResult.topScore}, margin over convergence ${aacpResult.attributionMargin})</p>
  ${aacpResult.leakingMotifs.length?`<p><b>Surviving Non-Boilerplate Signatures (${aacpResult.leakingMotifs.length}):</b> ${aacpResult.leakingMotifs.slice(0,8).map(m=>'<code>'+h(m.motif)+'</code>').join(' · ')}</p>`:'<p>Zero surviving rare signatures detected within this vocabulary.</p>'}
  ${aacpResult.matchedClauses.length?table(['Clause','Matched Doc','Score','Uncommon Motifs'],aacpResult.matchedClauses.map(c=>[c.clauseIndex,c.matchedDoc,c.score,c.uncommonMotifs.slice(0,3).join(', ')])):''}</div>`:''}</div>
  <div class="row"><button id="keep">Export Visible Collection</button><button id="preserve">Export Digests-Only Custody Request</button></div>
  <label>Import Saved Collection<input id="restore" type="file" accept=".json"></label></section>
  <section><small>${g.docs.length} documents · ${g.controls.length} controls · ${g.roots.clusters} text-overlap clusters</small>
  <label>Chronological prefix slider (${prefix} / ${docs.length})<input id="prefix" type="range" min="0" max="${docs.length}" value="${prefix}"></label>
  ${table(['ID','Title','Interval','SHA-256 Prefix'],g.docs.map((e,i)=>[i,e.title,e.when.join('–'),e.digest.slice(0,10)]))}
  ${d?`<h2>${h(d.title)}</h2>
  ${g.docs.length>1?'<button id="newRoute">Compile Competing Histories → Drills (1P)</button>':''}
  ${scope==='WWW'?'<button id="rescan">Prefill URL Rescan</button>':''}
  <p>${n.count} extracted structural signatures. ${n.continuity?'Prior version #'+n.continuity.earlier+' · '+n.continuity.retained+' / '+n.continuity.total+' retained · '+(n.continuity.changed?'modified':'unchanged'):'Earliest dated artifact in series.'}</p>
  ${table(['Candidate Parents','Edit Cost','Gains','Losses'],n.paths.map(p=>[p.from.join(' + ')||'independent',p.cost,p.gainCount,p.lossCount]))}
  ${t?`<div class="lined"><small>Viterbi Passage Collation · ${t.n} control root(s)</small>
  <h3>${h(t.standing)}</h3>
  <div class="collation">${t.parts.map((v,i)=>{
    const j=t.paths[0].route[i].j
    return `<blockquote style="border-color:${j<0?'#829cab':['#f6bf74','#70ceeb','#71d4ba','#ff805d'][j%4]}"><small>${j<0?'Unattributed / Independent':h(t.titles[j])+' · clause '+(t.paths[0].route[i].k+1)}</small><br>${h(v)}</blockquote>`
  }).join('')}</div>
  <p>Clause ${t.question.passage+1} shows ${t.question.alternatives} competing assignments across leading routes.</p>
  ${table(['Parents','Score','Clause Sequence'],t.paths.map(p=>[p.parents.join(' + ')||'Independent',fmt(p.score),p.route.map(c=>c.j<0?'?':c.j).join(' → ')]))}
  ${t.paths.length>1?'<button id="trace" class="primary">Test Lineage Ambiguity in Source Fusion</button>':''}
  ${more('Order reversals & high-signal motifs',{order:t.order,motifs:t.motifs})}
  ${more('Full Viterbi candidate paths',t.paths)}</div>`:h(err)}
  ${more('Rare features & negative-control collision rates',n.features)}
  ${more('Edit paths & multi-parent hypotheses',n.paths)}
  ${more('Copy-cluster edges',g.roots)}
  ${more('Signed local metadata',d)}
  <h3>Counterfactual Missing-Link Probe</h3><p>Simulate downstream trace delay or reader inversion without modifying the registered estate.</p>
  <aside>${b.possible.length} consistent histories · ${b.sources.length} source states · ${b.lenses.length} reader states<br>Recommended check: ${h(b.q.ops.find(o=>o.key===b.policy.key)?.name??'stop')}</aside>
  ${b.q.ops.filter(o=>valid(o,b.state)).map(o=>`<div class="action"><div>${o.name}<br><select aria-label="${o.name}" id="v${o.key}">${options(o.labels.map((l,i)=>[i,l]))}</select></div><button data-probe="${o.key}">Simulate</button></div>`).join('')}
  <button id="undo">Undo Simulation Step</button> ${more('Surviving counterfactual histories',b.possible)}`:'<p>Register documents on the left or load the Synthetic Leak Corpus above to begin lineage &amp; AACP testing.</p>'}
  </section></div>`
  on('#runAacp',async()=>{
    aacpText=$('#aacpDraft').value
    const nonCtrl=g.docs.filter(x=>!x.control)
    check(nonCtrl.length>0,'Load or register at least one non-control document first')
    aacpResult=await redactionStressTest(nonCtrl,aacpText,g.controls)
    draw('#runAacp');notice('AACP exposure audit complete: '+aacpResult.exposureLevel)
  })
  on('#toClocks',()=>{ladder=editionsToClockLadder(g.docs);openPage('clock');notice('Imported dated timeline into Rupture Clocks')})
  on('#trace',()=>loadStudy({name:'Lineage Descent Credal Study',spec:inquiry(t,g),entries:[]}))
  on('#sample',example)
  $('#sight').onchange=e=>{scope=e.target.value;steps=[];draw('#sight')}
  $('#prefix').oninput=e=>{prefix=+e.target.value;steps=[];draw('#prefix')}
  $$('[data-probe]').forEach(el=>el.onclick=()=>{const key=el.dataset.probe;steps.push({key,value:+$('#v'+key).value});draw('#undo')})
  on('#undo',()=>{steps.pop();draw('#undo')})
  on('#newRoute',()=>trip.fromTexts(g.docs.map(d=>d.text)))
  on('#rescan',()=>{const f=$('#entry').elements;f.title.value=d.title;f.url.value=d.submittedLocator||d.url;f.genre.value=d.genre;f.url.focus()})
  if($('#entry'))$('#entry').onsubmit=async e=>{
    e.preventDefault()
    const values=Object.fromEntries(new FormData(e.target)),collection=scope
    let input={}
    if(e.submitter.value==='fetch'){
      const plan=locatorPlan(values.url)
      if(!confirm('I have authority for this public, credential-free document and its access terms permit retrieval. Remove the fragment and listed tracking fields. Signed links may break. Only the following URL will be requested.\n\n'+plan.retrievalLocator+'\n\nRemoved query positions (zero based) '+plan.removed.join(', ')+' · browser normalization '+plan.normalized))return
      input=await acquirePublic(values.url,fetch,{locator:plan.retrievalLocator,public:true})
    }
    const item=await admit({...values,...input,scope:collection,when:[+values.start,+values.end]})
    signer??=await keyring()
    item.control=values.role!=='Edition'
    item.claim=await signer.sign({transformedLocator:item.transformedLocator??null,requestedLocator:item.requestedLocator,authorizedLocator:item.authorizedLocator,responseLocator:item.responseLocator,submittedLocator:item.submittedLocator,retrievalLocator:item.retrievalLocator,artifactDigest:item.artifactDigest,retrieved:item.retrieved,route:item.route,control:item.control,title:item.title,digest:item.digest,when:item.when,notes:item.notes,change:item.change,scope:item.scope,url:item.url})
    check(docs.length<32,'Study limit reached')
    docs.push(item);prefix=docs.length;steps=[];draw();notice('Edition registered locally')
  }
  on('#keep',()=>save('Recon_Salon_Estates',{schema:'bell-archive.estate/1',observations:g.visible}))
  on('#preserve',()=>save('Recon_Salon_Custody_Request',{status:'proposal only',authority:'none transferred',digests:g.docs.map(e=>e.digest)}))
  $('#restore').onchange=async e=>{
    const file=e.target.files[0];check(file&&file.size<=3500000,'Select a collection under 3.5 MB')
    const incoming=readJSON(await file.text(),3500000)
    check(['bell-archive.estate/1','astra.estate/1'].includes(incoming.schema)&&Array.isArray(incoming.observations)&&docs.length+incoming.observations.length<=32,'Up to 32 items')
    const loaded=[]
    for(const raw of incoming.observations){
      const item=await admit(raw)
      item.control=raw.control===true
      check(item.digest===raw.digest,'Edition changed')
      if(item.claim){
        const body=await authentic(item.claim,item.claim.pub)
        const fields=['control','title','digest','when','notes','change','scope','url']
        if('transformedLocator' in body){check((item.transformedLocator??null)===body.transformedLocator,'Source mismatch');fields.push('requestedLocator','authorizedLocator','responseLocator')}
        if('artifactDigest' in body)fields.push('artifactDigest','submittedLocator','retrievalLocator','retrieved','route')
        else item.locatorStanding='Legacy locator and retrieval fields lack signed provenance'
        check(fields.every(k=>JSON.stringify(body[k])===JSON.stringify(item[k])),'Claim mismatch')
      }
      loaded.push({...item,previousObservation:raw.observed})
    }
    docs.push(...loaded)
    prefix=docs.length;steps=[];draw();notice('Restored as fresh observations. Prior timestamps remain declarations.')
  }
}
let ladder=[10,12,15].map(t=>({event:[0,1],pds:[7,8],ire:[5,6],sense:[1,2],model:[2,3],op:[3,3],inst:[5,6],faithful:[t,null],pub:null,observation:[t,t],closure:.4,variance:.1,influence:.5,window:t-9,condition:'A'}))
const span=a=>a?a[0]+'…'+(a[1]??'open'):'unknown'
const status=b=>b==null?'unknown':b?'present':'absent'
let cohort=[{id:'a',lo:1,hi:3,cause:'closure'},{id:'b',lo:2,hi:4,cause:'registration'},
  {id:'c',lo:3,hi:null},{id:'d',lo:0,hi:null,missing:true},{id:'e',lo:4,hi:4,cause:'registration'}]
function clock(){
  const history=eventHistory(cohort),changes=breaks(ladder)
  const r=trajectory(ladder)
  const e=study(docs,scope,prefix)
  const shared=e.nodes.at(-1)?.features.find(f=>f.parents.length)
  const paths=e.nodes.at(-1)?.paths??[]
  main.innerHTML=title('Rupture &amp; <em>Delay Clocks</em>','Audit Paper II &amp; Aperture dual-clock intervals in hours. Late institutional registration alone never establishes rupture—both finite operation and incomplete closure (&lt; 1) are required.')+
  `<div class="audit-card"><p><b>Clock Metric Key:</b> <b>Π = inst − op</b> (internal lag from event operation to registration) · <b>NLF = ire − pds</b> (independent public detection to recognition lag — never substituted for Π) · <b>Faith gap = faithful − op</b> · <b>High-Π Zone</b> requires Π &gt; 6h, closure &lt; 0.75 &amp; variance &gt; 0.05 · <b>Beacon</b> requires rupture &amp; influence × window &gt; 0.75 across ≥ 3 non-interrupted observations.</p></div>
  <div class="spread"><section><small>Longitudinal candidate · controlled trajectory</small>
  <h2>${r.at(-1)?.persistence??'Awaiting evidence'}</h2>
  ${table(['Observed','Π','NLF','Faith gap','Rupture','High-Π Zone','Beacon','Run'],r.map(t=>[span(t.observedAt),span(t.pi),span(t.nlf),span(t.faithGap),status(t.rupture),status(t.zone),status(t.beacon),t.run]))}
  ${r.some(t=>t.opposite)?'<aside>Opposite Π vs NLF signs detected: verify when public detection crossed threshold versus internal operation timing.</aside>':''}
  <button id="delay">Test Ordinary Delay (Closure = 1)</button> <button id="broken">Test Receiver Alternation</button> <button id="clockExport">Export Clocks JSON</button></section>
  <section><h3>Append Observation Row</h3>
  <div class="row"><label>Op [lo,hi]<input id="cOp" value="3"></label><label>Inst reg<input id="cInst" value="10"></label><label>Closure (0–1)<input id="cClos" type="number" step="0.05" min="0" max="1" value="0.4"></label><label>Obs time<input id="cObs" type="number" value="${Math.round((ladder.at(-1)?.observation[1]??15)+2)}"></label></div>
  <button id="addRow">Append Row &amp; Recompute</button>
  <h3>Raw Observation Ladder (JSONL)</h3><p>Edit intervals directly: <code>[lo, hi]</code>, <code>[lo, null]</code> (right-censored), or <code>null</code>.</p>
  <textarea id="ladder" rows="11" aria-label="Clock observations">${h(ladder.map(row=>JSON.stringify(row)).join('\n'))}</textarea><button id="runClock" class="primary">Recompute Trajectory</button>
  ${more('Inspect Transitions',r)}${more('Max Split Contrast & Exact Permutation Test',changes)}
  <button id="regime">Simulate Regime Break (t = 17)</button></section></div>
  <div class="spread"><section><small>Separate Cohort · First-Transition Incidence</small><h2>Censored Cohort Bounds</h2>
  <p>One row per distinct case. Finite bounds, right-censored <code>hi: null</code>, or wholly missing (<code>missing: true</code>).</p>
  <textarea id="cohort" aria-label="Independent events" rows="8">${h(cohort.map(v=>JSON.stringify(v)).join('\n'))}</textarea>
  <button class="primary" id="estimate">Estimate Incidence &amp; Manski Bounds</button></section><section>
  <h3>${history.missing} missing · ${history.converged?'converged':'iteration limit'}</h3>
  <p>Cumulative fraction assumes ignorable coarsening; Worst-Case Range leaves selective omissions unconstrained.</p>
  ${table(['Hour','EM Estimate','Worst-Case Range','Closure','Registration'],history.curve.map(c=>[c.time,fmt(c.all.fraction),c.all.bounds.map(fmt).join(' – '),fmt(c.causes.closure.fraction),fmt(c.causes.registration.fraction)]))}
  ${more('Cohort Atoms & Likelihood',history)}</section></div>`
  on('#addRow',()=>{
    const o=+$('#cOp').value,ins=+$('#cInst').value,cl=+$('#cClos').value,ob=+$('#cObs').value
    const row={event:[o,o],pds:[o+1,o+1],ire:[ins,ins],op:[o,o],inst:[ins,ins],faithful:[ob,null],observation:[ob,ob],closure:cl,variance:0.1,influence:0.5,window:Math.max(1,ob-o),condition:ladder.at(-1)?.condition??'A'}
    const next=[...ladder,row];trajectory(next);ladder=next;draw()
  })
  on('#regime',()=>{ladder=range(10).map(i=>({...ladder[0],condition:'fixed',missing:false,op:[2,2],observation:[12+i,12+i],closure:i<5?1:.3}));draw()})
  on('#estimate',()=>{const data=$('#cohort').value.trim().split('\n').map(v=>JSON.parse(v));eventHistory(data);cohort=data;draw('#estimate')})
  on('#runClock',()=>{const a=$('#ladder').value.trim().split('\n').map(t=>JSON.parse(t));trajectory(a);ladder=a;draw()})
  on('#delay',()=>{ladder=ladder.map(row=>({...row,inst:[8,9],closure:1,faithful:[8,9]}));draw()})
  on('#broken',()=>{ladder=ladder.map((row,j)=>({...row,closure:.4,faithful:null,condition:j%2?'B':'A'}));draw()})
  on('#clockExport',()=>save('Recon_Salon_Clocks',{ladder,trajectory:r,changes,cohort,history}))
}
const trial=(x,prev,clock,sensor)=>({x,prev,clock,sensor})
let rows=[-2,-1,0,1,2].map((x,i)=>({...trial(x,x-1,i,0),y:x*x}))
let tolerance=1e-8,radius=1e-8
let probes=range(6).flatMap(j=>[0,1].flatMap(sensor=>[-1,1].map(dir=>trial(j-3,j-3+dir,6+j,sensor))))
function inverse(){
  const result=observer(rows,probes,tolerance,radius),test=result.test
  main.innerHTML=title('Black-Box <em>Observer Probe</em>','Infer hidden scoring rules, receiver-dependent bias, mid-run rule switches, and stateful hysteresis latches from query-response logs. Preserves every model class compatible within your measurement radius.')+
  `<div class="spread"><section><small>${result.tested} equations fitted / ${result.classes.length} distinct forecast classes</small><h2>${h(result.status)}</h2>
  <p>Best equation: <b>${h(result.best.formula)}</b> · max training residual ${fmt(result.best.error)}.</p>
  ${result.classes.length>=2?'<button id="exportBuilder" class="primary">Export Surviving Model Classes → Scenario Builder</button>':''}
  ${test?`<aside><h3>Optimal Next Separating Query</h3>${dump(test.probe)}
  <p>At most ${test.worst} classes collide under radius ±${radius}. ${test.separated} pairs have disjoint outcome intervals.</p>
  <button id="try">Execute Synthetic Probe</button></aside>`:'<p>Expand candidate queries or tolerance to separate surviving model classes.</p>'}
  <h3>Indistinguishable Open Family</h3><p>${h(result.openFamily.status)}. Matching every knot does not bound behavior at a fresh input unless you rule out higher-degree terms.</p>
  ${more('Construct Indistinguishable Polynomial Family',result.openFamily)}
  <h3>${result.memory.length} Stateful Hysteresis Latch Fits</h3>
  ${more('Matched Latch Thresholds',result.memory)}
  ${more('All Surviving Forecast Classes',result.classes)}
  ${more('Residual Details',result.best)}</section>
  <section><h3>Presets &amp; Query Trace Log</h3>
  <div class="row"><button id="small">Precision Trap (1e-5)</button><button id="relay">Hysteresis Latch</button><button id="swapPreset">Receiver Bias (x² + 2r)</button><button id="switchPreset">Mid-Run Switch</button></div>
  <label>Observed Traces (<code>{x, prev, clock, sensor, y}</code> JSONL)<textarea rows="10" id="trials" aria-label="Trial book">${h(rows.map(r=>JSON.stringify(r)).join('\n'))}</textarea></label>
  <div class="row"><label>Fit tolerance<input id="tol" type="number" min="0" step="any" value="${tolerance}"></label><label>Measurement radius<input id="radius" type="number" min="0" step="any" value="${radius}"></label></div>
  <label>Candidate Next Queries (JSONL)<textarea id="grid" rows="4">${h(probes.map(p=>JSON.stringify(p)).join('\n'))}</textarea></label>
  <button class="primary" id="fit">Refit Models</button> <button id="swap">Probe Alternate Receiver</button> <button id="outlier">Inject +1 Outlier</button></section></div>`
  on('#exportBuilder',()=>trip.loadCustomScenario(observerToFoundryCase(result,probes)))
  on('#swapPreset',()=>{rows=[-2,-1,0,1,2].map((x,i)=>({...trial(x,x-1,i,i%2),y:x*x+2*(i%2)}));probes=range(6).flatMap(j=>[0,1].map(sensor=>trial(j-3,j-4,6+j,sensor)));tolerance=radius=1e-8;draw()})
  on('#switchPreset',()=>{rows=range(8).map(i=>({...trial(i-3,i-4,i,0),y:(i-3)*(i>=4?2:1)}));probes=[trial(2,1,8,0),trial(2,1,2,0)];tolerance=radius=1e-8;draw()})
  on('#fit',()=>{const a=$('#trials').value.trim().split('\n').map(t=>JSON.parse(t));const grid=$('#grid').value.trim().split('\n').map(t=>JSON.parse(t))
    const t=+$('#tol').value,r=+$('#radius').value
    observer(a,grid,t,r);rows=a;probes=grid;tolerance=t;radius=r;draw()})
  on('#small',()=>{rows=[0,1,2].map(x=>({...trial(x,0,0,0),y:x*1e-5}));probes=[trial(3,0,0,0)];tolerance=radius=1e-8;draw()})
  on('#relay',()=>{rows=[0,1,2,1,0,1,2].map((x,i,a)=>({...trial(x,a[i-1]??0,i,0),y:[0,0,1,1,0,0,1][i]}));probes=[trial(1,2,7,0)];draw()})
  const take=p=>{check(rows.length<128,'Trial limit reached');rows.push({...p,y:p.x**2+2*p.sensor});draw()}
  on('#try',()=>take(test.probe))
  on('#swap',()=>take({...rows[0],sensor:1-rows[0].sensor}))
  on('#outlier',()=>{check(rows.length<128,'Trial limit reached');rows.push({...rows[0],y:rows[0].y+1});draw()})
}
let bias=.5,budget=2,mask=7,estateTitle='Default 4-Feature Correlation Assay (x₀..x₃)'
let estate={training:challengeRows(),held:challengeRows(32)},limit=2
function shield(){
  const menu=releaseSearch(estate.training,estate.held,limit)
  const f=frontier(bias,budget),r=f.rows[mask]
  main.innerHTML=title('Release <em>Firewall</em>','Maximize useful signal published to recipients while bounding what an adaptive adversary can reconstruct about your protected secret bit (S / hidden).')+
  `<div class="spread"><section><small>Cross-Surface XOR Pinch Explorer</small>
  ${['Channel A','Channel B','XOR Pinch (A ⊕ B ⊕ S)','Routed A ? B : Pinch','Routed A ? Pinch : B'].map((name,i)=>`<label class="row"><input type="checkbox" data-mask="${i}" ${bit(mask,i)?'checked':''}>${name}</label>`).join('')}
  <label>Secret Prior P(S = 1) · ${bias}<input type="range" id="bias" min=".1" max=".9" step=".1" value="${bias}"></label>
  <label>Attacker Query Budget · ${budget}<input type="range" id="budget" min="0" max="5" value="${budget}"></label>
  <h3>Exposure Metrics</h3>
  ${table(['Prior','Adaptive Attacker','Full Joint','Worst Cell','Published Utility'],[[f.base,r.adaptive.success,r.joint,r.worst,r.util].map(fmt)])}
  ${more('Optimal Adaptive Attack Tree',r.adaptive)}
  </section><section><h2>32 Release Policies (Utility vs. Leakage)</h2>
  <svg class="chart" viewBox="0 0 530 310" role="img" aria-label="Utility and leakage, selected policy in gold">
  <path d="M50 25V260H505" fill="none" stroke="#96b6ab"/>
  ${f.rows.map(a=>`<circle cx="${50+430*a.util}" cy="${260-420*a.gain}" r="${4+a.names.length}" fill="none" stroke="${f.pareto.includes(a)?'#98e6cf':'#db9584'}"/>`).join('')}
  <circle cx="${50+430*r.util}" cy="${260-420*r.gain}" r="13" stroke="#f5c47d" stroke-width="3" fill="none"/>
  <text x="14" y="23">+.5</text><text x="65" y="25">leakage gain ↑</text><text x="25" y="264">0</text><text x="245" y="290">utility →</text><text x="478" y="283">1</text></svg>
  <p>Gold marks your current release policy. Mint marks the Pareto optimal frontier.</p>
  ${table(['Minimal Secret-Leaking Sets','Leakage Gain'],f.minimal.map(a=>[a.names.join(' / '),fmt(a.gain)]))}
  ${more('All 32 Release Policies',f.rows)}</section></div>
  <div class="spread"><section><small>${h(estateTitle)}</small>
  <h2>Custom Feature Release Search</h2><p>Each row carries binary features <code>x</code>, a public target <code>use</code>, and a protected secret <code>hidden</code>. Attacker trees train on <code>training</code> only and are scored on <code>held</code>.</p>
  <label>Attacker Query Budget<select id="limit">${options(range(4).map(j=>[j,j]),limit)}</select></label>
  <label>Training &amp; Held-Out Rows (JSON)<textarea id="estate" rows="10">${h(JSON.stringify(estate))}</textarea></label>
  <button class="primary" id="search">Run Firewall Search</button> <button id="shift">Test Regime Reversal (Flip Held Secret)</button> <button id="resetMenu">Reset Default</button></section>
  <section><small>${menu.results.length} candidate releases · ${menu.frontier.length} on Pareto frontier</small>
  <h3>Held Prior Success: ${fmt(menu.baseline)}</h3>
  ${table(['Pareto Frontier Release','Use','Held Use','Held Leakage Gain','Worst Cell'],menu.results.filter(a=>menu.frontier.includes(a.name)).map(a=>[a.name,fmt(a.fit.use),fmt(a.held.use),fmt(a.held.gain),fmt(a.fit.worst)]))}
  ${more('All Candidate Trees & Held Metrics',menu.results)}
  <button id="saveMenu">Export Firewall Audit JSON</button></section></div>`
  on('#search',()=>{const data=JSON.parse($('#estate').value),n=+$('#limit').value;releaseSearch(data.training,data.held,n);estate=data;limit=n;estateTitle='Custom Release Dataset';draw('#search')})
  on('#shift',()=>{estate={training:challengeRows(),held:challengeRows(32).map(r=>({...r,hidden:1-r.hidden}))};estateTitle='Regime-Reversed Validation Control';draw('#shift')})
  on('#resetMenu',()=>{estate={training:challengeRows(),held:challengeRows(32)};estateTitle='Default 4-Feature Correlation Assay (x₀..x₃)';draw('#resetMenu')})
  on('#saveMenu',()=>save('Recon_Salon_Releases',{estate,limit,menu}))
  $$('[data-mask]').forEach(b=>b.onchange=()=>{mask^=1<<+b.dataset.mask;draw('[data-mask="'+b.dataset.mask+'"]')})
  $('#bias').oninput=e=>{bias=+e.target.value;draw('#bias')}
  $('#budget').oninput=e=>{budget=+e.target.value;draw('#budget')}
}
let seat=null,outgoing=null
const prompts=[
 'Privately observe a fresh bit each. A holds the berth and B the watch. Each lock a partial reconstruction. Two openings identify one of four worlds.',
 'A publishes selected readings with a sealed world. B reconstructs all worlds the readings support.',
 'Use the same public puzzle. Each seal an independently reasoned solution, then compare residual alternatives.',
 'Each seat selects a challenge and solves the other’s readings. The two cases are bound into the same exchange.',
 'Shield selects which strips to publish. Sword locks every possible secret bit. Check whether those releases gave away the secret.'
]
let draftShare=null,responding=null
function composition(kind){
  const a=survey(kind,0)
  return `<p>Select the readings to publish before the hidden world is drawn. Budget ${a.budget}.</p>${a.ops.filter(o=>!o.suspect).map((o,i)=>`<label class="row"><input type="checkbox" data-release="${o.key}" ${i===0?'checked':''}>${h(o.name)} · ${o.cost}</label>`).join('')}`
}
function evidence(pub,only,lockable){
  const a=survey(pub.kind,pub.variant)
  return `<h3>${h(a.title)}</h3>
  ${pub.events.map(({key,value})=>{const o=a.ops.find(o=>o.key===key);return `<p>${h(o.name)} · <b>${h(o.labels[value])}</b></p>`}).join('')}
  <details><summary>Inspect possible readings</summary>${table(['World',...a.axes,...a.ops.map(o=>o.name)],a.prior.map((_,i)=>[folio(i),...a.axes.map((_,j)=>bit(i,j)),...a.ops.map(o=>o.suspect?'—':o.labels[o.values[i]])]))}</details>
  ${lockable?`<p>Select every compatible ${only?'secret bit':'world'}. A lucky guess earns no evidence credit.</p>
  <div class="row">${range(only?2:a.prior.length).map(i=>`<label class="row"><input type="checkbox" data-finding="${i}">${only?i:folio(i)}</label>`).join('')}</div>`:''}`
}
function compareTable(s){
  const A=(s.seat==='A'?s.opened:s.other).body.secret.answer
  const B=(s.seat==='B'?s.opened:s.other).body.secret.answer
  const kind=s.intro.mode,only=kind===modes[4]
  const findings=[]
  for(const [name,answer,pub] of [['B',B,s.intro.publication],['A',A,s.reply??s.intro.publication]]){
    if(!pub||name==='A'&&![modes[2],modes[3]].includes(kind))continue
    const g=grade(support(pub,only),answer.finding)
    const list=a=>a.map(i=>only?i:folio(i)).join(', ')||'—'
    findings.push([name,g.complete?'Supported':'Revise',list(g.expected),list(g.omitted),list(g.unsupported)])
  }
  return findings.length?table(['Seat','Finding','Supported','Omitted','Excluded'],findings):''
}
function duet(){
  const s=seat?.status(),mode=s?.intro.mode??responding?.body.mode??modes[0]
  const release=s?.seat==='A'&&mode===modes[3]?s.reply:s?.intro.publication
  const solves=s?.seat==='B'||[modes[2],modes[3]].includes(mode)
  const joint=s?.other&&s?.opened&&mode===modes[0]?jointCase(seat.fusion()):null
  main.innerHTML=title('Legacy Unpinned <em>Exchange Table</em>','Deprecated memory-only 2-player rehearsal without out-of-band key pinning or IndexedDB persistence. Use Exchange (2P) for pinned fingerprints and recoverable seats.')+
  `<div class="spread"><section>${!s?`<h2>Start a table</h2><label>Configuration<select id="mode">${options(modes.map(m=>[m,m]))}</select></label>
  <p id="prompt">${prompts[0]}</p><div id="compose"></div><label>Public case and agreed exchange boundary<textarea id="puzzle" rows="4" placeholder="Include only the observations both may see."></textarea></label>
  <button id="invite" class="primary">Create invitation</button>`:
  `<small>Seat ${s.seat} · ${h(mode)}</small><h2>${s.other&&s.opened?'Open table':!s.roster?'Await acceptance':!s.commit?'Lock your finding':!s.theirs?'Await peer lock':'Exchange openings'}</h2>
  <p>${prompts[modes.indexOf(mode)]}</p><aside>${h(s.intro.puzzle)}</aside>
  ${release?evidence(release,mode===modes[4],solves&&s.roster&&!s.commit):''}
  ${s.roster?'<p>Compare this roster fingerprint independently before locking.</p><code>'+h(s.roster)+'</code>':''}
  ${s.roster&&!s.commit?`<label>Participation<select id="who">${options(['Human','External AI-assisted','Local model','Custom model'].map(m=>[m,m]))}</select></label>
  <label>${mode===modes[0]?'Private '+(s.seat==='A'?'berth':'watch')+' bit':'Optional note disclosed on opening'}<input id="share" value="${mode===modes[0]?draftShare:''}" ${mode===modes[0]?'readonly':''}></label>
  <label>My finding<textarea id="guess" rows="3"></textarea></label><button class="primary" id="submit">Lock submission</button>`:''}
  ${s.commit&&s.theirs&&!s.opened?'<button class="primary" id="open">Authorize opening</button>':''}
  ${s.opened&&s.other?`<h3>${mode===modes[0]?'Joint world '+folio(seat.fusion()):'Compare findings'}</h3>
  ${compareTable(s)}
  ${joint||s.intro.publication?'<button class="primary" id="duetBench">Replay joint evidence on Lab Bench</button>':''}
  ${s.reply?'<button id="otherBench">Replay the other challenge</button>':''}
  ${more('Both openings',[s.opened.body.secret.answer,s.other.body.secret.answer])}
  <label>Adjudication<textarea id="opinion"></textarea></label><button id="adjudicate">Sign review</button> <button id="receipt">Export table</button>
  ${more('Independent reviews · '+s.reviews.length,s.reviews)}`:''}`}
  </section><section><small>Exchange desk</small>
  <label>Receive ${!s?'invitation':!s.roster?'acceptance':'lock, opening or review'}<input type="file" accept=".json" id="receive"></label>
  ${outgoing?`<button class="primary" id="send">Save ${outgoing.body.type} file</button>`:''}
  ${s?`<p>My lock · ${s.commit?'sealed':'pending'} &nbsp; Peer lock · ${s.theirs?'received':'pending'}</p><div class="row">${[seat.welcome,s.commit,s.opened].filter(Boolean).map(p=>`<button data-resend="${p.body.type}">Save ${p.body.type} again</button>`).join('')}</div>`:''}
  <p>Send the invitation, return acceptance, exchange both locks, then both openings. Reviews can disagree. A signed lock binds the submission to one table. An opening discloses it to the recipient immediately.</p>
  <p>Separate custody, real identity, fair simultaneous opening and an independent clock require outside evidence. Participation labels make zero model calls. Restarting loses unsaved keys.</p>
  </section></div>`
  function transfer(pub){
    const casebook=survey(pub.kind,pub.variant)
    start(casebook);events=pub.events.map(e=>({...e,method:'verified table'}));asOf=events.length
    const ids=replay(q,events).ids
    decision={mode:'Duet · signed exchange',result:ids.length+' compatible from the table',truth:joint?seat.fusion():[s.opened,s.other].find(o=>o.body.seat===(pub===s.reply?'B':'A')).body.secret.answer.opening.world}
    reviews=s.reviews.map(r=>({signed:r}));openPage('bench')
  }
  on('#duetBench',()=>transfer(joint??release))
  on('#otherBench',()=>transfer(s.seat==='A'?s.intro.publication:s.reply))
  if(!s){
    function compose(){
      const m=$('#mode').value
      $('#prompt').textContent=prompts[modes.indexOf(m)]
      $('#compose').innerHTML=m===modes[0]?'':`<label>Challenge<select id="challenge">${options(Object.entries(stock).filter(([k])=>m!==modes[4]||k==='veil').map(([k,v])=>[k,v[0]]))}</select></label><div id="release"></div>`
      if($('#challenge')){
        const refresh=()=>$('#release').innerHTML=composition($('#challenge').value)
        $('#challenge').onchange=refresh;refresh()
      }
    }
    $('#mode').onchange=compose
    if(responding){
      $('#mode').value=modes[3];$('#mode').disabled=true
      $('#puzzle').value=responding.body.puzzle;$('#puzzle').readOnly=true
      $('#invite').textContent='Create counterchallenge and accept'
    }
    compose()
  }
  on('#invite',async()=>{
    const kind=$('#challenge')?.value
    const book=kind?await deal(kind,0,$$('[data-release]:checked').map(el=>el.dataset.release),random(survey(kind).prior.length)):null
    seat=await createSeat(responding,$('#mode').value,$('#puzzle').value,book)
    draftShare=random(2);outgoing=seat.welcome;responding=null;draw()
  })
  $('#receive').onchange=async e=>{
    const file=e.target.files[0];check(file&&file.size<100000,'Use a small exchange file')
    const packet=readJSON(await file.text())
    if(!seat&&packet.body?.mode===modes[3]&&packet.body.publication){
      await authentic(packet,packet.pub);support(packet.body.publication);responding=packet;draw();notice('Create your own challenge to accept.');return
    }
    if(!seat){seat=await createSeat(packet);draftShare=random(2);outgoing=seat.welcome}
    else if(!s.roster)await seat.pair(packet)
    else await seat.act('receive',packet)
    draw();notice('Packet verified locally')
  }
  on('#submit',async()=>{outgoing=await seat.act('lock',{finding:$$('[data-finding]:checked').map(x=>+x.dataset.finding),share:$('#share').value,guess:$('#guess').value,participation:$('#who').value});draw()})
  on('#open',async()=>{outgoing=await seat.act('open');draw()})
  on('#adjudicate',async()=>{outgoing=await seat.act('review',$('#opinion').value);draw()})
  on('#receipt',()=>save('Recon_Salon_Table',s))
  on('#send',()=>save('Recon_Salon_'+outgoing.body.type,outgoing))
  $$('[data-resend]').forEach(b=>b.onclick=()=>save('Recon_Salon_'+b.dataset.resend,[seat.welcome,s.commit,s.opened].find(p=>p?.body.type===b.dataset.resend)))
}
const demoStudy=()=>({name:'Correlated Field Dispatch',spec:tideModel(),entries:[]})
let notebook=demoStudy(),at=0,depth=2,penalty=0,loss='entropy'
function loadStudy(x){
  fuse(compile(x.spec),x.entries)
  notebook=x;at=x.entries.length;openPage('fusion')
}
const decimal=x=>x==null?'—':fmt(x)
function fusion(){
  const {name,spec,entries}=notebook,m=compile(spec),s=fuse(m,entries,at)
  let plan
  try{plan=design(m,s,{depth,penalty,loss})}catch(e){plan={reason:e.message}}
  const available=s.available.map(k=>m.channels.find(c=>c.key===k))
  const rows=Object.entries(s.bounds).flatMap(([k,b])=>b.map(({label,range})=>[k,label,range]))
  const timeline=range(at+1).map(i=>{
    const f=fuse(m,entries,i)
    return [i,entries[i-1]?.key??'Prior',entries[i-1]?.value??'—',f.roots.length,decimal(f.bits),decimal(f.naiveBits)]
  })
  main.innerHTML=title('Correlated <em>Source Fusion</em>','Collapse derivative copy chains (citogenesis) to one independent vote and bound posterior probabilities across rival source-attribution hypotheses rather than multiplying echoed likelihoods.')+
  `<div class="spread"><section><small>${h(name)} · ${s.left} credits left</small>
  <h2>${s.mixture?s.mixture.filter(x=>x>0).length+' viable states':'Conflicting Evidence'}</h2>
  ${spec.axisNames?'<p>'+spec.axisNames.map((v,i)=>(i+1)+' · '+h(v)).join(' / ')+'</p>':''}
  ${spec.edition?'<aside>Compiled from Authorship &amp; AACP Stemma lineage paths. Test delayed clocks or inverted readers directly below.</aside>':''}
  <p>${s.roots.length} independent root clusters · ${s.distributions.length} credal source models · ${s.contradictoryBranches} conflict branches. Bars span min–max probability mass across models.</p>
  <div class="mass">${rows.map(([k,l,r])=>`<div><span>${h(k)} · ${h(l)}</span><span class="rail">${r?`<i style="width:${100*r[1]}%"></i><b style="width:${100*r[0]}%"></b>`:''}</span><span>${r?[...new Set(r.map(x=>decimal(100*x)+'%'))].join(' – '):'—'}</span></div>`).join('')}</div>
  <label>As of turn ${at}<input type="range" min="0" max="${entries.length}" id="asof" value="${at}"></label>
  ${table(['Turn','Channel','Seen','Root Clusters','Credal Bits','Naive Bits'],timeline)}
  <p>Naive bits multiply every echoed copy; Credal Bits cluster matching excerpts and assign aligned copies one root vote.</p>
  ${more('Root clusters, derivation links & ablation impact',{groups:s.roots,links:s.links,matched:s.association,variation:s.influence})}
  <button id="journal">Export Fusion Audit JSON</button> <button id="copies" class="primary">Load Echoed-Reprint Trap</button> <button id="clean">Reset Study</button>
  </section><section><small>Non-Myopic Collection Planner · target: ${h(m.target??'all variables')}</small>
  <h2>${h(plan.choice??'Pause')}</h2>
  <p>${h(plan.reason??'Minimum expected improvement across source choices, including cost, at this step')} ${decimal(plan.value)}</p>
  <div class="row"><label>Look ahead<select id="depth">${options([1,2,3].map(i=>[i,i+' steps']),depth)}</select></label>
  <label>Minimize<select id="loss">${options([['entropy','Uncertainty'],['decision','Decision error']],loss)}</select></label>
  <label>Cost penalty<input type="number" min="0" step=".01" id="price" value="${penalty}"></label></div>
  ${available.length?`<label>Take a reading<select id="channel">${options(available.map(c=>[c.key,c.key+' · '+c.cost+' credits']),plan.choice)}</select></label>
  <label>Observation<select id="outcome"></select></label>
  <label>Source excerpt for copy checks<textarea id="excerpt" rows="2" placeholder="Leave empty to assume a fresh source"></textarea></label>
  <label>Derived from · select any</label>${entries.slice(0,at).map(e=>`<label class="row"><input type="checkbox" data-parent value="${h(e.id)}">${h(e.id+' · '+e.key)}</label>`).join('')}
  <div id="localMedia"></div>
  <button id="admit" class="primary">${at===entries.length?'Record observation':'Fork at this turn'}</button>`:'<p>All available channels are spent or held.</p>'}
  ${more('Conditional plan and values',plan)}
  <details><summary>Define a local experiment or replay an export</summary>
  <p>Use categorical variables, a credit budget and conditional tables. Each row gives outcome probabilities in label order. The final coordinate in scope varies fastest. Enter a target variable or null for the full state. Mark inaccessible channels held. Use distinct short letter-led names.</p>
  <textarea id="model" aria-label="Model and readings" rows="15">${h(JSON.stringify({name,spec,entries:entries.slice(0,at)},null,2))}</textarea><button id="apply">Use this model</button></details>
  <label>Open exported study<input id="readJournal" type="file" accept=".json"></label>
  </section></div>`
  $('#asof').oninput=e=>{at=+e.target.value;draw('#asof')}
  for(const id of ['price','depth','loss'])$('#'+id).onchange=()=>{
    const x=+$('#price').value;check(Number.isFinite(x)&&x>=0,'Invalid penalty')
    penalty=x;depth=+$('#depth').value;loss=$('#loss').value;draw('#'+id)
  }
  if($('#channel')){
    const channel=()=>available.find(c=>c.key===$('#channel').value)
    let measured=null
    const refill=()=>{
      measured=null
      const key=channel().key
      $('#outcome').innerHTML=options(channel().labels.map(v=>[v,v]))
      $('#localMedia').innerHTML=['plate','bell'].includes(key)&&channel().labels.length===2?`<details><summary>Read a local ${key==='bell'?'test recording':'calibration plate'}</summary>
      <p>Use an authorized synthetic ${key==='bell'?'mono PCM WAV with one or two distinct tone bursts':'opaque PNG with one bright red or gold mark on a darker field'}. The reader sets a proposed value. Inspect it before recording. Only the digest and measurements enter this study.</p>
      ${key==='bell'?'<label class="row"><input type="checkbox" id="continuity">Assume dropout-free capture of continuous test tones before choosing a file</label>':''}
      <input type="file" aria-label="Calibration signal" id="signal" accept="${key==='bell'?'.wav':'.png'}"><div id="signalResult"></div></details>`:''
      if($('#signal'))$('#signal').onchange=async e=>{
        const file=e.target.files[0],target=$('#signalResult')
        check(file&&file.size<5000000,'Select a file under 5 MB')
        measured=null;target.textContent='Reading…'
        const reading=await readLocal(file,key,$('#continuity')?.checked??false)
        if(!target.isConnected)return
        const {value,envelope,...stats}=reading.result
        const graph=envelope?`<svg class="chart" viewBox="0 0 500 90" aria-label="Ten millisecond audio envelope"><path d="${envelope.map((v,i)=>'M'+i*500/envelope.length+' 90v-'+(85*v/Math.max(1,stats.peak))).join('')}" stroke="#eec17f" stroke-width="2"/></svg>`:''
        target.innerHTML=graph+`<p>${value==null?'Abstained. Use a manual reading or choose a different sample.':'Proposed · '+h(channel().labels[value])}</p>`+more('Calibration details',stats)
        if(value!=null){
          $('#outcome').value=channel().labels[value]
          measured={digest:reading.digest,stats,proposed:channel().labels[value]}
        }
      }
    }
    $('#channel').onchange=refill;refill()
    on('#admit',()=>{
      const item={id:'r'+at,sequence:at,key:channel().key,value:$('#outcome').value,source:$('#excerpt').value,parents:$$('[data-parent]:checked').map(b=>b.value),observed:new Date().toISOString()}
      if(measured){
        item.artifact={...measured,overridden:item.value!==measured.proposed}
        item.source='sha256 '+measured.digest
      }
      const next=[...entries.slice(0,at),item]
      fuse(m,next)
      if(at<entries.length)save('Recon_Salon_Previous_Study',notebook)
      notebook={name,spec,entries:next};at++;draw('#channel')
    })
  }
  on('#apply',()=>loadStudy(JSON.parse($('#model').value)))
  on('#journal',()=>save('Recon_Salon_Fusion',{name,spec,entries:entries.slice(0,at),bounds:s.bounds,plan}))
  $('#readJournal').onchange=async e=>{
    const f=e.target.files[0];check(f&&f.size<4000000,'Study exceeds 4 MB')
    const {name,spec,entries}=readJSON(await f.text(),4000000);loadStudy({name,spec,entries})
  }
  on('#clean',()=>loadStudy(demoStudy()))
  on('#copies',()=>loadStudy({...demoStudy(),entries:['ledger','reprint'].map((key,sequence)=>({id:'r'+sequence,sequence,key,value:'1',source:sequence?'NIGHT SHIFT anomalous carrier drift!':'Night shift anomalous carrier drift.',parents:[]}))}))
}
async function readLocal(file,key,continuous){
  const bytes=await file.arrayBuffer(),v=new DataView(bytes)
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('')
  if(key==='plate'){
    check(v.getUint32(0)===0x89504e47&&v.getUint32(4)===0x0d0a1a0a&&v.getUint32(16)*v.getUint32(20)<=4000000,'Choose a PNG up to four megapixels')
    const p=await createImageBitmap(file),c=document.createElement('canvas')
    try{
      c.width=p.width;c.height=p.height
      const ctx=c.getContext('2d');ctx.drawImage(p,0,0)
      return {digest,result:inspectPlate(ctx.getImageData(0,0,c.width,c.height).data,c.width)}
    }finally{p.close()}
  }
  const tag=i=>v.getUint32(i)
  check(tag(0)===0x52494646&&tag(8)===0x57415645&&tag(12)===0x666d7420&&v.getUint16(20,true)===1&&v.getUint16(22,true)===1&&v.getUint16(34,true)===16,'Use 16-bit PCM mono WAV')
  for(let j=12;j+8<=v.byteLength;){
    const n=v.getUint32(j+4,true)
    check(j+8+n<=v.byteLength,'Truncated WAV')
    if(tag(j)===0x64617461){
      const samples=new Int16Array(n/2)
      for(let i=0;i<samples.length;i++)samples[i]=v.getInt16(j+8+i*2,true)
      return {digest,result:resolveBursts(samples,v.getUint32(24,true),continuous)}
    }
    j+=8+n+(n%2)
  }
  throw Error('No audio payload')
}
const trip=expedition({$,$$,main,h,options,table,dump,more,save,on,draw,openPage,notice,random,pushFirewall:rows=>{
  estate={training:rows.training,held:rows.held}
  estateTitle='Scenario Builder Audit ('+rows.secretAxisName+' secret · '+rows.useAxisName+' utility · cols: '+rows.columnNames.join(', ')+')'
  openPage('shield')
}})
draw()
