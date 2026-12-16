import {survey,custom,stock,replay,policy,toBench,range,bit,ablate,check} from '../../../engine/recon-salon-v3/astra/field.js'
import {plate,chime,wav,readPlate,readChime,relativePlate,relativeChime} from '../../../engine/recon-salon-v3/astra/tide.js'
import {admit,acquirePublic,roots,study,trajectory,bridge} from '../../../engine/recon-salon-v3/astra/archive.js'
import {obstruction,observer,frontier} from '../../../engine/recon-salon-v3/astra/inverse.js'
import {keyring,createSeat,modes,authentic} from '../../../engine/recon-salon-v3/astra/exchange.js'
import {importAndQualifyReconIRBundle,sha256Hex} from '../../../engine/recon-salon-v3/recon-ir.js'
import {chart,folio,braid} from './chart.js'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const h=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const fmt=n=>Number(n.toFixed(3))
const dump=v=>`<pre>${h(JSON.stringify(v,null,2))}</pre>`
const more=(name,v)=>`<details><summary>${h(name)}</summary>${dump(v)}</details>`
const options=(a,selected)=>a.map(([v,t])=>`<option value="${h(v)}" ${String(v)===String(selected)?'selected':''}>${h(t)}</option>`).join('')
const table=(head,rows)=>`<div class="scroll"><table><thead><tr>${head.map(x=>'<th>'+h(x)+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map(x=>'<td>'+h(x)+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`
const title=(a,b)=>`<div class="intro"><small>Recon Salon &nbsp; / &nbsp; Astra</small><h1>${a}</h1><p>${b}</p></div>`
const save=(name,data)=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
const notice=s=>$('#notice').textContent=s
const random=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n
let page='play',rest=matchMedia('(prefers-reduced-motion: reduce)').matches,phase=0,timer,mediaURL
const main=$('#main')
function motion(){
  cancelAnimationFrame(timer)
  $('#rest').setAttribute('aria-pressed',rest)
  $('#rest').textContent=rest?'▷ Resume':'𝄐 Rest'
  if($('audio')){
    if(rest)$('audio').pause()
    $('audio').controls=!rest
  }
  const dial=$('#dial')
  if(!dial)return
  dial.setAttribute('transform','rotate('+phase+' 320 224)')
  let last=performance.now()
  function tick(now){
    if(now-last>=45){phase=(phase+Math.min(100,now-last)*.003)%360;last=now;dial.setAttribute('transform','rotate('+phase+' 320 224)')}
    timer=requestAnimationFrame(tick)
  }
  if(!rest&&!document.hidden) timer=requestAnimationFrame(tick)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)$('audio')?.pause();motion()})
$('#rest').onclick=()=>{rest=!rest;motion()}
function openPage(p){
  page=p;notice('');draw();main.focus({preventScroll:true});scrollTo(0,0)
}
function draw(focus=''){
  if(mediaURL)URL.revokeObjectURL(mediaURL)
  $$('[data-page]').forEach(b=>{if(b.dataset.page===page)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})
  ;({play,bench,archive,clock,inverse,shield,duet})[page]()
  motion()
  if(focus)$(focus)?.focus({preventScroll:true})
}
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
function play(){
  const s=replay(q,events), remain=q.ops.filter(o=>valid(o,s))
  const live=decision==null
  const sources=events.filter(e=>e.key.startsWith('slip')).map(e=>e.transform)
  const c=roots(sources)
  main.innerHTML=`<div class="row between intro"><div class="title"><h1>Astra <em>⁄</em> ${h(q.title)}</h1><i>№ ${folio(q.variant??0)}</i></div>
  <div class="row"><select id="case" aria-label="Casebook">${options([...Object.entries(stock).map(([k,v],i)=>[k,folio(i)+'  '+v[0]]),['custom','✧ Compose a case']],q.kind)}</select><button id="new">New case</button></div></div>
  <div class="split"><section class="survey">
  <div class="row between"><small>01 &nbsp; / &nbsp; The possibility chart</small><span class="plain">${fmt(s.frames.at(-1).bits)} bits · ${s.ids.length} / ${q.prior.length} worlds</span></div>
  <figure>${chart(q,s,pin,peek)}
  <figcaption class="legend">○ 0 &nbsp; ● 1 &nbsp; / &nbsp; Centre outward &nbsp; ${h(q.axes.join(' → '))}<br>Mint lobes survive · strikes excluded · side marks show probe / price</figcaption></figure>
  <div class="readout"><div class="row between"><strong id="selected">${pin===null?'Select a numbered world to inspect it.':'№ '+folio(pin)+' · '+h(world(pin))}</strong>
  ${live?`<select id="choose" aria-label="Inspect world"><option value="">Inspect a world</option>${options(range(q.prior.length).map(i=>[i,folio(i)+" · "+world(i)+(s.ids.includes(i)?"":" · excluded")]),pin)}</select><button id="lock" ${pin===null||pending?'disabled':''}>Commit finding</button>`:''}</div></div>
  <div class="row"><button class="tab" id="help">Ask for a hint</button><button class="tab" id="lab">Replay in Lab Bench</button>${live?'<button class="tab" id="reveal">Reveal</button>':''}</div>
  ${hint?'<aside>'+h(hint)+'</aside>':''}
  <details><summary>Inspect the observation table</summary><p>Rows predict the result of each instrument under one possible world. A dash marks untrusted testimony.</p>${table(['№',...q.ops.map(o=>o.name)],range(q.prior.length).map(i=>[folio(i),...q.ops.map(o=>o.suspect?'—':o.labels[o.values[i]])]))}</details>
  </section><section id="next" tabindex="-1">
  <div class="row between"><small>02 &nbsp; / &nbsp; Fieldwork</small><span class="credit">${s.budget} <small>of ${q.budget} turns</small></span></div>
  <h2>${decision?'The tide turns':pending?'Make a reading':events.length?'Follow the evidence':'Take a reading'}</h2>
  <p>${h(q.brief)} ${q.signal==='attenuated'?'Dim plate and quiet audio. Compare both thresholds. ':''}Each reading spends turns. Select a world and commit when ready.</p>
  ${decision?`<aside><h3>${decision.result}</h3><p>Sealed world ${folio(decision.truth)} · ${h(world(decision.truth))}</p><strong>${h(decision.mode)}</strong><p>${s.ids.length===1&&s.ids[0]===decision.truth?'Unique support under the recorded model.':'Inspect unresolved alternatives and transcription errors on the bench.'}</p><button id="transfer" class="primary">Open on Lab Bench</button> <button id="again">Next case</button></aside>`:''}
  <div id="reading"></div>
  ${live&&!pending?q.ops.map((o,j)=>`<div class="action"><div><small>${folio(j)} / ${h(o.channel)} · ${o.cost} turn${o.cost===1?'':'s'}</small><h3>${h(o.name)}</h3><p>${h(o.note)}</p></div>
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
  on('#new',fresh)
  if($('#choose'))$('#choose').onchange=e=>{pin=e.target.value===''?null:+e.target.value;draw('#choose')}
  on('#create',()=>{start(custom(JSON.parse($('#grammar').value)));openPage('play')})
  $$('[data-world]').forEach(g=>{
    g.onclick=()=>{pin=+g.dataset.world;draw('[data-world="'+pin+'"]')}
    g.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();g.onclick()}}
  })
  $$('[data-key]').forEach(b=>{
    const o=op(b.dataset.key)
    const preview=()=>{if(peek!==o.key){peek=o.key;const svg=$('#map')
      const markup=chart(q,s,pin,peek)
      const temp=document.createElement('div');temp.innerHTML=markup
      const paths=temp.querySelectorAll('#map > path[opacity]')
      $$('#map > path[opacity]').forEach(p=>p.remove())
      paths.forEach(p=>svg.insertBefore(p,svg.querySelector('.world')))
    }}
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
    else $('canvas').getContext('2d')?.putImageData(new ImageData(data,320,144),0,0)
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
  if(q.kind==='wager'&&live){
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
function bench(){
  if(!decision&&!assistance.includes('bench'))assistance.push('bench')
  const s=replay(q,events,asOf),plan=policy(q,s,{objective,target}),short=policy(q,s,{objective,target,depth:1})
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
  <button id="return">Back to fieldwork</button></section></div>`
  $('#at').oninput=e=>{asOf=+e.target.value;draw('#at')}
  $('#objective').onchange=e=>{objective=e.target.value;draw('#objective')}
  $('#target').onchange=e=>{target=e.target.value==='all'?null:+e.target.value;draw('#target')}
  on('#return',()=>openPage('play'))
  on('#addReview',()=>{if($('#review').value.trim()){reviews.push({text:$('#review').value,time:new Date().toISOString(),standing:'local statement'});draw()}})
  on('#export',async()=>{
    bundle=await toBench(q,structuredClone(events),decision,structuredClone(assistance),structuredClone(reviews))
    report=await importAndQualifyReconIRBundle(bundle)
    check(report.valid,report.errors.join(' '))
    notice(report.verified_node_count+' nodes verified · synthetic credit only')
    save('Astra_ReconIR',bundle)
  })
  $('#verify').onchange=async e=>{
    const f=e.target.files[0];check(f&&f.size<2000000,'Choose a receipt under 2 MB')
    $('#verified').innerHTML=dump(await importAndQualifyReconIRBundle(await f.text()))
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
  main.innerHTML=title('The <em>stemma</em>','Register editions in observation order. Use the same artifact title for successive versions. Text stays in this tab. Export deliberately before closing.')+
  `<div class="row"><select id="sight" aria-label="Sight">${options([['PRIVATE','Private'],['WWW','Public documents'],['COMPARE','Compare both locally']],scope)}</select><button id="sample">Load fictional folios</button></div>
  <div class="spread"><section><h2>Register an edition</h2>
  ${scope==='COMPARE'?'<p>Combined local comparison. Switch to a single collection to add material.</p>':`<form id="entry">
  <label>Artifact title<input name="title" required maxlength="140"></label>
  ${scope==='WWW'?'<label>Selected public document URL<input required type="url" name="url" placeholder="https://…"></label><p>Only Fetch requests the selected URL. Use a public, authorized UTF-8 text document. CORS and a 64 KB limit apply. You can paste an edition if retrieval fails.</p>':''}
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
  ${scope==='WWW'?'<button id="rescan">Prepare rescan</button>':''}
  <p>${n.count} structural features. ${n.continuity?'Previous edition '+n.continuity.earlier+' · '+n.continuity.retained+' / '+n.continuity.total+' retained · '+(n.continuity.changed?'text changed':'same text'):'First strictly dated edition in this series.'}</p>
  ${table(['Possible sources','Edit score','Gains','Losses'],n.paths.map(p=>[p.from.join(' + ')||'independent',p.cost,p.gainCount,p.lossCount]))}
  <p>Overlapping dates leave ${n.unordered.length} orderings open. Scores penalize each parent by 2, gain by 1 and loss by ¼. Shared templates and an unseen common source remain possible.</p>
  ${more('Innovations and same-genre collision controls',n.features)}
  ${more('Competing edits and possible mixture',n.paths)}
  ${more('Dependence and copy edges',g.roots)}
  ${more('Signed or declared provenance',d)}
  <h3>Reconstruct a missing leaf</h3><p>A fictional follow-up on these paths. A late entry flips the intermediate mark. An inverted lens flips its reading. Test hypothetical evidence without changing the archive.</p>
  <aside>${b.possible.length} histories · ${b.sources.length} source options · ${b.lenses.length} lens states<br>Suggested test · ${h(b.q.ops.find(o=>o.key===b.policy.key)?.name??'stop')}</aside>
  ${b.q.ops.filter(o=>valid(o,b.state)).map(o=>`<div class="action"><div>${o.name}<br><select aria-label="${o.name}" id="v${o.key}">${options(o.labels.map((l,i)=>[i,l]))}</select></div><button data-probe="${o.key}">Simulate</button></div>`).join('')}
  <button id="undo">Undo reading</button> ${more('Possible histories',b.possible)}`:'<p>Try the fictional folios to investigate mixed descent.</p>'}
  </section></div>`
  on('#sample',example)
  $('#sight').onchange=e=>{scope=e.target.value;steps=[];draw('#sight')}
  $('#prefix').oninput=e=>{prefix=+e.target.value;steps=[];draw('#prefix')}
  $$('[data-probe]').forEach(el=>el.onclick=()=>{const key=el.dataset.probe;steps.push({key,value:+$('#v'+key).value});draw('#undo')})
  on('#undo',()=>{steps.pop();draw('#undo')})
  on('#rescan',()=>{const f=$('#entry').elements;f.title.value=d.title;f.url.value=d.url;f.genre.value=d.genre;f.url.focus()})
  if($('#entry'))$('#entry').onsubmit=async e=>{
    e.preventDefault()
    const values=Object.fromEntries(new FormData(e.target)),collection=scope
    const input=e.submitter.value==='fetch'?await acquirePublic(values.url):{}
    const item=await admit({...values,...input,scope:collection,when:[+values.start,+values.end]})
    signer??=await keyring()
    item.control=values.role!=='Edition'
    item.claim=await signer.sign({control:item.control,title:item.title,digest:item.digest,when:item.when,notes:item.notes,change:item.change,scope:item.scope,url:item.url})
    check(docs.length<32,'Study limit reached')
    docs.push(item);prefix=docs.length;steps=[];draw();notice('Edition registered locally')
  }
  on('#keep',()=>save('Astra_Estates',{schema:'astra.estate/1',observations:g.visible}))
  on('#preserve',()=>save('Astra_Custody_Request',{status:'proposal only',authority:'none transferred',digests:g.docs.map(e=>e.digest)}))
  $('#restore').onchange=async e=>{
    const file=e.target.files[0];check(file&&file.size<=3500000,'Select a collection under 3.5 MB')
    const incoming=JSON.parse(await file.text())
    check(incoming.schema==='astra.estate/1'&&Array.isArray(incoming.observations)&&docs.length+incoming.observations.length<=32,'Up to 32 items')
    const loaded=[]
    for(const raw of incoming.observations){
      const item=await admit(raw)
      item.control=raw.control===true
      check(item.digest===raw.digest,'Edition changed')
      if(item.claim){
        const body=await authentic(item.claim,item.claim.pub)
        check(['control','title','digest','when','notes','change','scope','url'].every(k=>JSON.stringify(body[k])===JSON.stringify(item[k])),'Claim mismatch')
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
function clock(){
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
  ${more('Inspect transitions',r)}</section></div>`
  on('#runClock',()=>{const a=$('#ladder').value.trim().split('\n').map(t=>JSON.parse(t));trajectory(a);ladder=a;draw()})
  on('#delay',()=>{ladder=ladder.map(row=>({...row,inst:[8,9],closure:1,faithful:[8,9]}));draw()})
  on('#broken',()=>{ladder=ladder.map((row,j)=>({...row,closure:.4,faithful:null,condition:j%2?'B':'A'}));draw()})
  on('#clockExport',()=>save('Astra_Clocks',{ladder,trajectory:r}))
}
const trial=(x,prev,clock,sensor)=>({x,prev,clock,sensor})
let rows=[-2,-1,0,1,2].map((x,i)=>({...trial(x,x-1,i,0),y:x*x}))
const probes=range(6).flatMap(j=>[0,1].flatMap(sensor=>[-1,1].map(dir=>trial(j-3,j-3+dir,6+j,sensor))))
function inverse(){
  const result=observer(rows,probes),test=result.test
  main.innerHTML=title('Observe the <em>observer</em>','Fit short equations to measurements. Coefficients come from your data. Models with matching forecasts across the experiment grid share a class.')+
  `<div class="spread"><section><small>${result.tested} fits / ${result.classes.length} forecast classes</small><h2>${h(result.status)}</h2>
  <p>Best candidate · <b>${h(result.best.formula)}</b> · maximal residual ${fmt(result.best.error)}. A fit can depend on the receiver, prior input or a switch in time.</p>
  ${test?`<aside><h3>Discriminate the classes</h3>${dump(test.probe)}
  <p>Worst remaining class count ${test.worst} · ${fmt(test.bits)} bits under equal class weights.</p>
  <button id="try">Measure synthetic receiver</button></aside>`:'<p>Expand the experiment grid or model vocabulary if uncertainty remains.</p>'}
  <p>The synthetic receiver reads x² plus twice the receiver index. Try a second instrument on the same input before changing the event model.</p>
  ${more('All surviving equations and forecasts',result.classes)}
  ${more('Best residuals and ranked intervention',result.best)}</section>
  <section><h3>Trial book</h3><p>Each line holds input, previous input, tick, receiver and measured output. Edit or append a measurement to challenge the fit.</p>
  <textarea rows="12" id="trials" aria-label="Trial book">${h(rows.map(r=>JSON.stringify(r)).join('\n'))}</textarea>
  <button class="primary" id="fit">Refit equations</button> <button id="swap">Switch receiver</button> <button id="outlier">Inject outlier</button></section></div>`
  on('#fit',()=>{const a=$('#trials').value.trim().split('\n').map(t=>JSON.parse(t));observer(a,probes);rows=a;draw()})
  const take=p=>{check(rows.length<128,'Trial limit reached');rows.push({...p,y:p.x**2+2*p.sensor});draw()}
  on('#try',()=>take(test.probe))
  on('#swap',()=>take({...rows[0],sensor:1-rows[0].sensor}))
  on('#outlier',()=>{check(rows.length<128,'Trial limit reached');rows.push({...rows[0],y:rows[0].y+1});draw()})
}
let bias=.5,budget=2,mask=7
function shield(){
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
  ${more('All policies',f.rows)}</section></div>`
  $$('[data-mask]').forEach(b=>b.onchange=()=>{mask^=1<<+b.dataset.mask;draw('[data-mask="'+b.dataset.mask+'"]')})
  $('#bias').oninput=e=>{bias=+e.target.value;draw('#bias')}
  $('#budget').oninput=e=>{budget=+e.target.value;draw('#budget')}
}
let seat=null,outgoing=null
const prompts=[
 'Privately observe a fresh bit each. A holds the berth and B the watch. Each lock a partial reconstruction. Two openings identify one of four worlds.',
 'A writes a case and seals the answer. B locks a reconstruction before learning it.',
 'Use the same public puzzle. Each seal an independently reasoned solution, then compare residual alternatives.',
 'Write two questions in the invitation. A solves the second and seals the key for the first. B reverses roles.',
 'A states a release mask and the visible readings. Shield locks the fictional secret and Sword locks a prediction. Compare on opening.'
]
let draftShare=null
function duet(){
  const s=seat?.status(),mode=s?.intro.mode??modes[0]
  main.innerHTML=title('Two <em>keepers</em>','Use two separate tabs or devices. Exchange small signed JSON files. Keep each tab open until the exchange ends. Keys live in memory.')+
  `<div class="spread"><section>${!s?`<h2>Start a table</h2><label>Configuration<select id="mode">${options(modes.map(m=>[m,m]))}</select></label>
  <p id="prompt">${prompts[0]}</p><label>Public case and agreed exchange boundary<textarea id="puzzle" rows="4" placeholder="Include only the observations both may see."></textarea></label>
  <button id="invite" class="primary">Create invitation</button>`:
  `<small>Seat ${s.seat} · ${h(mode)}</small><h2>${s.other&&s.opened?'Open table':!s.roster?'Await acceptance':!s.commit?'Lock your finding':!s.theirs?'Await peer lock':'Exchange openings'}</h2>
  <p>${prompts[modes.indexOf(mode)]}</p><aside>${h(s.intro.puzzle)}</aside>
  ${s.roster?'<p>Compare this roster fingerprint independently before locking.</p><code>'+h(s.roster)+'</code>':''}
  ${s.roster&&!s.commit?`<label>Participation<select id="who">${options(['Human','External AI-assisted','Local model','Custom model'].map(m=>[m,m]))}</select></label>
  <label>Private ${mode===modes[0]?(s.seat==='A'?'berth':'watch')+' bit':'observation or key'}<input id="share" value="${mode===modes[0]?draftShare:''}" ${mode===modes[0]?'readonly':''}></label>
  <label>My finding<textarea id="guess" rows="3"></textarea></label><button class="primary" id="submit">Lock submission</button>`:''}
  ${s.commit&&s.theirs&&!s.opened?'<button class="primary" id="open">Authorize opening</button>':''}
  ${s.opened&&s.other?`<h3>${mode===modes[0]?'Joint world '+folio(seat.fusion()):'Compare findings'}</h3>
  ${dump([s.opened.body.secret.answer,s.other.body.secret.answer])}
  <label>Adjudication<textarea id="opinion"></textarea></label><button id="adjudicate">Sign review</button> <button id="receipt">Export table</button>
  ${more('Independent reviews · '+s.reviews.length,s.reviews)}`:''}`}
  </section><section><small>Exchange desk</small>
  <label>Receive ${!s?'invitation':!s.roster?'acceptance':'lock, opening or review'}<input type="file" accept=".json" id="receive"></label>
  ${outgoing?`<button class="primary" id="send">Save ${outgoing.body.type} file</button>`:''}
  ${s?`<p>My lock · ${s.commit?'sealed':'pending'} &nbsp; Peer lock · ${s.theirs?'received':'pending'}</p><div class="row">${[seat.welcome,s.commit,s.opened].filter(Boolean).map(p=>`<button data-resend="${p.body.type}">Save ${p.body.type} again</button>`).join('')}</div>`:''}
  <p>Send the invitation, return acceptance, exchange both locks, then both openings. Reviews can disagree. A signed lock binds the submission to one table. An opening discloses it to the recipient immediately.</p>
  <p>Separate custody, real identity, fair simultaneous opening and an independent clock require outside evidence. Participation labels make zero model calls. Restarting loses unsaved keys.</p>
  </section></div>`
  if(!s)$('#mode').onchange=e=>$('#prompt').textContent=prompts[e.target.selectedIndex]
  on('#invite',async()=>{seat=await createSeat(null,$('#mode').value,$('#puzzle').value);draftShare=random(2);outgoing=seat.welcome;draw()})
  $('#receive').onchange=async e=>{
    const file=e.target.files[0];check(file&&file.size<100000,'Use a small exchange file')
    const packet=JSON.parse(await file.text())
    if(!seat){seat=await createSeat(packet);draftShare=random(2);outgoing=seat.welcome}
    else if(!s.roster)await seat.pair(packet)
    else await seat.act('receive',packet)
    draw();notice('Packet verified locally')
  }
  on('#submit',async()=>{outgoing=await seat.act('lock',{share:$('#share').value,guess:$('#guess').value,participation:$('#who').value});draw()})
  on('#open',async()=>{outgoing=await seat.act('open');draw()})
  on('#adjudicate',async()=>{outgoing=await seat.act('review',$('#opinion').value);draw()})
  on('#receipt',()=>save('Astra_Table',s))
  on('#send',()=>save('Astra_'+outgoing.body.type,outgoing))
  $$('[data-resend]').forEach(b=>b.onclick=()=>save('Astra_'+b.dataset.resend,[seat.welcome,s.commit,s.opened].find(p=>p?.body.type===b.dataset.resend)))
}
draw()
