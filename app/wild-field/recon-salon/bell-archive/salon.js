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
import {chart,folio,braid} from './chart.js'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const h=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const fmt=n=>Math.abs(n)>0&&Math.abs(n)<.001?n.toExponential(4):Number(n.toFixed(3))
const dump=v=>`<pre>${h(JSON.stringify(v,null,2))}</pre>`
const more=(name,v)=>`<details><summary>${h(name)}</summary>${dump(v)}</details>`
const options=(a,selected)=>a.map(([v,t])=>`<option value="${h(v)}" ${String(v)===String(selected)?'selected':''}>${h(t)}</option>`).join('')
const table=(head,rows)=>`<div class="scroll"><table><thead><tr>${head.map(x=>'<th>'+h(x)+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map(x=>'<td>'+h(x)+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`
const title=(a,b)=>`<div class="intro"><small>Recon Salon &nbsp; / &nbsp; The Bell Archive</small><h1>${a}</h1><p>${b}</p></div>`
const save=(name,data)=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
const notice=s=>$('#notice').textContent=s
const random=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n
let page='campaign',rest=matchMedia('(prefers-reduced-motion: reduce)').matches,instrument=null,mediaURL,engraved=false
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
  else ({play,bench,fusion,archive,clock,inverse,shield,duet})[page]()
  motion()
  if(focus)$(focus)?.focus({preventScroll:true})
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
let scope='PRIVATE',prefix=0,steps=[],signer=null
const examples=[
 ['Quay notebook','Amber glass marks the quay. Hold the copper key. A tide returns.','local'],
 ['North index','Wick and water. Red ink above the fold. Rain crossed the seal.','local'],
 ['Composite leaf','Amber glass marks the quay. Hold the copper key. Red ink above the fold. Rain crossed the seal.','local']
]
async function example(){
  check(docs.length<=28,'Open a new study before loading more examples')
  for(const [i,[name,text]] of examples.entries()) docs.push(await admit({title:name,text,when:[i+1,i+1],genre:'folio',notes:'fictional control'}))
  docs.push({...await admit({title:'Boilerplate',text:'Hold the copper key. Hold the copper key.',when:[0,0],genre:'folio'}),control:true})
  scope='PRIVATE';prefix=docs.length;steps=[];draw()
}
function archive(){
  const g=study(docs,scope,prefix),d=g.docs.at(-1),n=g.nodes.at(-1)
  const b=d?bridge(g,steps):null
  let t,err
  if(d)try{t=transmission(g)}catch(e){err=e.message}
  main.innerHTML=title('The <em>stemma</em>','Register editions in observation order. Use the same artifact title for successive versions. Text stays in this tab. Export deliberately before closing.')+
  `<div class="row"><select id="sight" aria-label="Sight">${options([['PRIVATE','Private'],['WWW','Public documents'],['COMPARE','Compare both locally']],scope)}</select><button id="sample">Load fictional folios</button></div>
  <div class="spread"><section><h2>Register an edition</h2>
  ${scope==='COMPARE'?'<p>Combined local comparison. Switch to a single collection to add material.</p>':`<form id="entry">
  <label>Artifact title<input name="title" required maxlength="140"></label>
  ${scope==='WWW'?'<label>Selected public document URL<input required type="url" name="url" placeholder="https://…"></label><p>The original locator, including any fragment or tracking values, stays in the local receipt and its export. Only Fetch contacts the sanitized retrieval URL. Use a public, authorized UTF-8 text document. CORS and a 64 KB limit apply. You can paste an edition if retrieval fails.</p>':''}
  <div class="row"><label>Earliest hour<input name="start" type="number" required value="${docs.length+1}"></label><label>Latest hour<input name="end" type="number" required value="${docs.length+1}"></label></div>
  <label>Genre or template family<input name="genre" value="folio"></label>
  <label>Edition text<textarea name="text" rows="4"></textarea></label>
  <label>Annotation, authority and contribution record<input name="notes" placeholder="Source and permission"></label>
  <label>Transformation since antecedent<input name="change"></label>
  <label>Use as<select name="role"><option>Edition</option><option>Comparison control</option></select></label>
  <label class="row"><input required type="checkbox"> I have authority to examine this artifact.</label>
  <button class="primary" value="paste">Sign &amp; register locally</button> ${scope==='WWW'?'<button value="fetch">Fetch &amp; register</button>':''}</form>`}
  <p>Signatures bind the text digest to this session’s key and claim. Identity, contribution, authorship and descent require separate evidence.</p>
  <div class="row"><button id="keep">Export visible collection</button><button id="preserve">Prepare custody request</button></div>
  <label>Restore local collection<input id="restore" type="file" accept=".json"></label>
  <p>Custody requests contain digests only. Preservation, escalation and disclosure stay separate.</p></section>
  <section><small>${g.docs.length} editions · ${g.controls.length} controls · ${g.roots.clusters} candidate roots</small>
  <label>Observed through entry ${prefix} / ${docs.length}<input id="prefix" type="range" min="0" max="${docs.length}" value="${prefix}"></label>
  ${table(['ID','Artifact','Edition interval','Digest'],g.docs.map((e,i)=>[i,e.title,e.when.join('–'),e.digest.slice(0,10)]))}
  ${d?`<h2>${h(d.title)}</h2>
  ${g.docs.length>1?'<button id="newRoute">Simulate rival histories → Solo</button>':''}
  ${scope==='WWW'?'<button id="rescan">Prepare rescan</button>':''}
  <p>${n.count} structural features. ${n.continuity?'Previous edition '+n.continuity.earlier+' · '+n.continuity.retained+' / '+n.continuity.total+' retained · '+(n.continuity.changed?'text changed':'same text'):'First strictly dated edition in this series.'}</p>
  ${table(['Possible sources','Edit score','Gains','Losses'],n.paths.map(p=>[p.from.join(' + ')||'independent',p.cost,p.gainCount,p.lossCount]))}
  <p>Overlapping dates leave ${n.unordered.length} orderings open. Scores penalize each parent by 2, gain by 1 and loss by ¼. Shared templates and an unseen common source remain possible.</p>
  ${t?`<div class="lined"><small>Passage by passage · ${t.n} control roots</small>
  <h3>${h(t.standing)}</h3>
  <div class="collation">${t.parts.map((v,i)=>{
    const j=t.paths[0].route[i].j
    return `<blockquote style="border-color:${j<0?'#829cab':['#f6bf74','#70ceeb','#71d4ba','#ff805d'][j%4]}"><small>${j<0?'Unresolved':h(t.titles[j])+' · '+(t.paths[0].route[i].k+1)}</small><br>${h(v)}</blockquote>`
  }).join('')}</div>
  <p>Passage ${t.question.passage+1} has ${t.question.alternatives} proposed assignments among leading routes. Is there a strictly earlier dated copy with the same mark?</p>
  ${table(['Parents','Route score','Sequence'],t.paths.map(p=>[p.parents.join(' + ')||'Independent',fmt(p.score),p.route.map(c=>c.j<0?'?':c.j).join(' → ')]))}
  <p>Scores rank alignments by motif coverage and word order with switching and parent penalties. Controls discount common motifs. Repeated editions share history. Collision and persistence intervals are descriptive. Shared inheritance remains possible.</p>
  ${t.paths.length>1?'<button id="trace" class="primary">Test competing paths in Fusion</button>':''}
  ${more('Reordering, persistence and control collisions',{order:t.order,motifs:t.motifs})}
  ${more('Shared marks and template exclusions',t.paths)}</div>`:h(err)}
  ${more('Innovations and same-genre collision controls',n.features)}
  ${more('Competing edits and possible mixture',n.paths)}
  ${more('Dependence and copy edges',g.roots)}
  ${more('Signed or declared provenance',d)}
  <h3>Reconstruct a missing leaf</h3><p>A fictional follow-up on these paths. A late entry flips the intermediate mark. An inverted lens flips its reading. Test hypothetical evidence without changing the archive.</p>
  <aside>${b.possible.length} histories · ${b.sources.length} source options · ${b.lenses.length} lens states<br>Suggested test · ${h(b.q.ops.find(o=>o.key===b.policy.key)?.name??'stop')}</aside>
  ${b.q.ops.filter(o=>valid(o,b.state)).map(o=>`<div class="action"><div>${o.name}<br><select aria-label="${o.name}" id="v${o.key}">${options(o.labels.map((l,i)=>[i,l]))}</select></div><button data-probe="${o.key}">Simulate</button></div>`).join('')}
  <button id="undo">Undo reading</button> ${more('Possible histories',b.possible)}`:'<p>Try the fictional folios to investigate mixed descent.</p>'}
  </section></div>`
  on('#trace',()=>loadStudy({name:'Hypothetical passage study',spec:inquiry(t,g),entries:[]}))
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
  main.innerHTML=title('Rupture <em>observatory</em>','A clock study in hours. A registered event can still await faithful closure. Read each row at its own observation time.')+
  `<div class="spread"><section><small>Longitudinal candidate · controlled study</small>
  <h2>${r.at(-1)?.persistence??'Awaiting evidence'}</h2>
  ${table(['Observed','Π','NLF','Faith gap','Rupture','High Π zone','Beacon','Run'],r.map(t=>[span(t.observedAt),span(t.pi),span(t.nlf),span(t.faithGap),status(t.rupture),status(t.zone),status(t.beacon),t.run]))}
  <p>Paper II measures narrative lag (NLF) from a qualifying public detection signal (pds) to institutional recognition (ire). These clocks need their own evidence.</p>
  ${r.some(t=>t.opposite)?'<aside>The two lags have opposite signs. Check when public evidence crossed the detection threshold and when the action took effect.</aside>':''}
  <p>Π subtracts operation from registration. The faithful gap uses faithful closure instead. Finite operation and closure below 1 establish the modeled predicate. The zone also requires Π over 6 hours, closure below .75 and variance above .05.</p>
  <p>A beacon requires rupture and influence × window above .75. Three separate, comparable observations flag a candidate here. Missing rows, overlapping windows or a new measurement condition break the run. Six display frames have no longitudinal weight. Missing records may be selective.</p>
  ${shared?`<aside>Possible recurrence · ${h(shared.f)}. ${paths.length} competing paths. Seek a dated antecedent and a separate closure record before drawing conclusions. This recurrence contributes zero predicate weight.</aside>`:''}
  <button id="delay">Try ordinary delay</button> <button id="broken">Change receiver</button> <button id="clockExport">Export trajectory</button></section>
  <section><h3>Observation ladder</h3><p>Use [early, late], [last known, null] for right censoring, or null for missing. Retain event, sense, model, operation, registration, faithful closure, publication, public detection, recognition and observation separately.</p>
  <textarea id="ladder" rows="15" aria-label="Clock observations">${h(ladder.map(row=>JSON.stringify(row)).join('\n'))}</textarea><button id="runClock" class="primary">Recompute trajectory</button>
  ${more('Inspect transitions',r)}${more('Maximum split contrast and exact permutation check',changes)}
  <button id="regime">Try a sustained shift</button></section></div>
  <div class="spread"><section><small>Separate cohort · first transitions</small><h2>When did the record change?</h2>
  <p>One row per distinct case. Use a closed interval, an open upper bound for a right-censored record, or missing for a wholly unobserved case. Select a cause only when observed.</p>
  <textarea id="cohort" aria-label="Independent events" rows="8">${h(cohort.map(v=>JSON.stringify(v)).join('\n'))}</textarea>
  <button class="primary" id="estimate">Estimate incidence</button></section><section>
  <h3>${history.missing} missing · ${history.converged?'converged':'iteration limit'}</h3>
  <p>The fitted cumulative shares assume ignorable coarsening on this grid. The range lets selective absence hide any outcome. Repeated readings of one event belong in the ladder above.</p>
  ${table(['Hour','Any','Range','Closure','Registration'],history.curve.map(c=>[c.time,fmt(c.all.fraction),c.all.bounds.map(fmt).join(' – '),fmt(c.causes.closure.fraction),fmt(c.causes.registration.fraction)]))}
  ${more('Support, cause bounds and likelihood',history)}</section></div>`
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
  main.innerHTML=title('Observe the <em>observer</em>','Fit short equations to measurements. Coefficients come from your data. Stored forecasts share a class only when identical across the grid. A measurement with error can cover several classes.')+
  `<div class="spread"><section><small>${result.tested} fits / ${result.classes.length} forecast classes</small><h2>${h(result.status)}</h2>
  <p>Best candidate · <b>${h(result.best.formula)}</b> · maximal residual ${fmt(result.best.error)}. A fit can depend on the receiver, prior input or a switch in time.</p>
  ${test?`<aside><h3>Discriminate the classes</h3>${dump(test.probe)}
  <p>At most ${test.worst} classes fit one reading with error ±${radius}. ${test.separated} pairs have disjoint intervals.</p>
  <button id="try">Measure synthetic receiver</button></aside>`:'<p>Expand the experiment grid or model vocabulary if uncertainty remains.</p>'}
  <p>The synthetic receiver reads x² plus twice the receiver index. Try a second instrument on the same input before changing the event model.</p>
  <h3>What escapes this grid?</h3><p>${h(result.openFamily.status)}. An interpolating polynomial can shift arbitrarily at a fresh input while preserving every measured knot when the samples are single-valued.</p>
  ${more('Construct the indistinguishable family',result.openFamily)}
  <h3>${result.memory.length} stateful relay fits</h3><p>Check ordered, two-level trials for hysteresis. Each test starts from the same last state.</p>
  ${more('Threshold candidates',result.memory)}
  ${more('All surviving equations and forecasts',result.classes)}
  ${more('Best residuals and ranked intervention',result.best)}</section>
  <section><h3>Trial book</h3><p>Each line holds input, previous input, tick, receiver and measured output. Edit or append a measurement to challenge the fit.</p>
  <textarea rows="12" id="trials" aria-label="Trial book">${h(rows.map(r=>JSON.stringify(r)).join('\n'))}</textarea>
  <div class="row"><label>Fit tolerance<input id="tol" type="number" min="0" step="any" value="${tolerance}"></label><label>Measurement radius<input id="radius" type="number" min="0" step="any" value="${radius}"></label></div>
  <label>Proposed measurements<textarea id="grid" rows="5">${h(probes.map(p=>JSON.stringify(p)).join('\n'))}</textarea></label>
  <button id="small">Try HQ’s precision test</button> <button id="relay">Try a relay</button>
  <button class="primary" id="fit">Refit equations</button> <button id="swap">Switch receiver</button> <button id="outlier">Inject outlier</button></section></div>`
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
let bias=.5,budget=2,mask=7
let estate={training:challengeRows(),held:challengeRows(32)},limit=2
function shield(){
  const menu=releaseSearch(estate.training,estate.held,limit)
  const f=frontier(bias,budget),r=f.rows[mask]
  main.innerHTML=title('Sword <em>&amp;</em> Shield','Two independent fair masks A and B hide a fictional bit S. Keep the pair useful while an adaptive solver tries to guess S.')+
  `<div class="spread"><section><small>Shield · release set</small>
  ${f.rows[31].names.map((name,i)=>`<label class="row"><input type="checkbox" data-mask="${i}" ${bit(mask,i)?'checked':''}>${name}</label>`).join('')}
  <label>Prior P(S = 1) · ${bias}<input type="range" id="bias" min=".1" max=".9" step=".1" value="${bias}"></label>
  <label>Sword query budget · ${budget}<input type="range" id="budget" min="0" max="5" value="${budget}"></label>
  <h3>What can the solver recover?</h3>
  ${table(['Prior','Adaptive','All releases','Worst cell','Utility'],[[f.base,r.adaptive.success,r.joint,r.worst,r.util].map(fmt)])}
  <p>Utility weights optimal pair recovery twice and recovery of the braided release once. Leakage gain is the increase in success on S. The solver receives projections only. The local scorer holds the target column.</p>
  ${more('Optimal adaptive branch',r.adaptive)}
  </section><section><h2>32 release policies</h2>
  <svg class="chart" viewBox="0 0 530 310" role="img" aria-label="Utility and leakage, selected policy in gold">
  <path d="M50 25V260H505" fill="none" stroke="#96b6ab"/>
  ${f.rows.map(a=>`<circle cx="${50+430*a.util}" cy="${260-420*a.gain}" r="${4+a.names.length}" fill="none" stroke="${f.pareto.includes(a)?'#98e6cf':'#db9584'}"/>`).join('')}
  <circle cx="${50+430*r.util}" cy="${260-420*r.gain}" r="13" stroke="#f5c47d" stroke-width="3" fill="none"/>
  <text x="14" y="23">+.5</text><text x="65" y="25">leakage gain ↑</text><text x="25" y="264">0</text><text x="245" y="290">utility →</text><text x="478" y="283">1</text></svg>
  <p>Gold marks your selection. Mint marks the Pareto frontier. Equal scores occupy the same position.</p>
  ${table(['Minimal revealing combinations','Gain'],f.minimal.map(a=>[a.names.join(' / '),fmt(a.gain)]))}
  ${more('All policies',f.rows)}</section></div>
  <div class="spread"><section><small>Experimental design · synthetic tables</small>
  <h2>Find a better release</h2><p>Each row contains observations x, a utility target use and a protected category hidden. A solver learns adaptive trees from training rows. Held rows score the frozen rules. The default repeat covers the same sixteen inputs twice.</p>
  <label>Query budget<select id="limit">${options(range(4).map(j=>[j,j]),limit)}</select></label>
  <label>Training and withheld cases<textarea id="estate" rows="10">${h(JSON.stringify(estate))}</textarea></label>
  <button class="primary" id="search">Run search</button> <button id="shift">Try a regime reversal</button> <button id="resetMenu">Reset</button></section>
  <section><small>${menu.results.length} transformations · ${menu.frontier.length} on training frontier</small>
  <h3>Held prior success ${fmt(menu.baseline)}</h3>
  <p>Columns start at zero. Parity releases only the sum modulo two. A negative gain indicates that the learned rule underperformed its prior.</p>
  ${table(['Training frontier','Use','Held use','Held gain','Worst fit cell'],menu.results.filter(a=>menu.frontier.includes(a.name)).map(a=>[a.name,fmt(a.fit.use),fmt(a.held.use),fmt(a.held.gain),fmt(a.fit.worst)]))}
  ${more('Inspect every tree and held result',menu.results)}
  <button id="saveMenu">Export the experiment</button></section></div>`
  on('#search',()=>{const data=JSON.parse($('#estate').value),n=+$('#limit').value;releaseSearch(data.training,data.held,n);estate=data;limit=n;draw('#search')})
  on('#shift',()=>{estate={training:challengeRows(),held:challengeRows(32).map(r=>({...r,hidden:1-r.hidden}))};draw('#shift')})
  on('#resetMenu',()=>{estate={training:challengeRows(),held:challengeRows(32)};draw('#resetMenu')})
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
  main.innerHTML=title('Two <em>keepers</em>','Use two separate tabs or devices. Exchange small signed JSON files. Keep each tab open until the exchange ends. Keys live in memory.')+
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
const demoStudy=()=>({name:'The quay dispatch',spec:tideModel(),entries:[]})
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
  main.innerHTML=title('Evidence <em>fusion</em>','Record a reading, then trace how a change of source or instrument changes the inference. Each trial uses only the local model.')+
  `<div class="spread"><section><small>${h(name)} · ${s.left} credits left</small>
  <h2>${s.mixture?s.mixture.filter(x=>x>0).length+' viable states':'Check for conflict'}</h2>
  ${spec.axisNames?'<p>'+spec.axisNames.map((v,i)=>(i+1)+' · '+h(v)).join(' / ')+'</p>':''}
  ${spec.edition?'<aside>Hypothetical trace tests from Editions. A positive passage mark flips for each late clock or reversed reader. Check the dated threshold in the model. Scores carry zero prior weight.</aside>':''}
  <p>${s.roots.length} candidate roots · ${s.distributions.length} compatible source choices · ${s.contradictoryBranches} conflicts. Bars span marginal probabilities across source choices.</p>
  <div class="mass">${rows.map(([k,l,r])=>`<div><span>${h(k)} · ${h(l)}</span><span class="rail">${r?`<i style="width:${100*r[1]}%"></i><b style="width:${100*r[0]}%"></b>`:''}</span><span>${r?[...new Set(r.map(x=>decimal(100*x)+'%'))].join(' – '):'—'}</span></div>`).join('')}</div>
  <label>As of reading ${at}<input type="range" min="0" max="${entries.length}" id="asof" value="${at}"></label>
  ${table(['Turn','Channel','Seen','Roots','Bits','Naive bits'],timeline)}
  <p>Naive bits multiply every likelihood. The working estimate gives aligned copies one vote and averages competing source choices equally. Matching text alone can also group independent reports. The planner assumes fresh sources.</p>
  ${more('Root groups, copy links and first-branch removal effects',{groups:s.roots,links:s.links,matched:s.association,variation:s.influence})}
  <button id="journal">Export this prefix</button> <button id="copies">Try copied dispatches</button> <button id="clean">New quay study</button>
  </section><section><small>Next experiment · ${h(m.target??'all coordinates')}</small>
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
  on('#copies',()=>loadStudy({...demoStudy(),entries:['ledger','reprint'].map((key,sequence)=>({id:'r'+sequence,sequence,key,value:'1',source:sequence?'BLUE quay north.':'Blue quay NORTH!',parents:[]}))}))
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
const trip=expedition({$,$$,main,h,options,table,dump,more,save,on,draw,openPage,notice,random})
draw()
