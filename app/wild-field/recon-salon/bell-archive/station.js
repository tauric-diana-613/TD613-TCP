import {readJSON,hex} from '../../../engine/recon-salon-v3/bell-archive/contract.js'
import {check} from '../../../engine/recon-salon-v3/bell-archive/field.js'
import {identity,offer,examine,roster,assignment,accept,move,outcome,fingerprint,forms,witness,anchor} from '../../../engine/recon-salon-v3/bell-archive/table.js'
import {bench} from '../../../engine/recon-salon-v3/bell-archive/voyage.js'
import {port as checkPort,submission,kitContract} from '../../../engine/recon-salon-v3/bell-archive/epoch.js'

const formHints=[
  'Compartmented Fusion: Analyst A holds Sensor 0 (sector) and Analyst B holds Sensor 1 (window). Both seal partial supports before disclosing, revealing the intersection without leaking single-side secrets.',
  'Mutual Blind Duel: Both analysts seal a custom Scenario Builder case first, then reconstruct each other’s hidden ground truth under blind commit-before-reveal.',
  'Poisoned-Feed Audit: Analyst A prepares a custom release containing both a suspect corrupted reading and a clean reference. Analyst B must quarantine the spoof and recover the valid support.',
  'Adversarial Hypothesis Duel: Both analysts defend rival reconstructions of the exact same evidence packet. Analyst A holds informed-author standing; signed dissent survives scoring.',
  'Black-Box Sensor Calibration: Analyst A releases an observer calibration case; Analyst B tests whether the underlying channel behavior can be uniquely reconstructed.',
  'Conditional Release Firewall: Analyst A chooses which projection channels to publish; Analyst B attempts to reconstruct the protected coordinate and prove exposure.',
  'Three-Key Witness Rehearsal: Standard signed exchange where an independent Witness C signs the roster digest before either analyst can seal. External independence remains unverified locally.'
]

async function openVault(){
  return new Promise((ok,fail)=>{
    const r=indexedDB.open('recon-local-synthetic-seat',2)
    r.onupgradeneeded=()=>{
      const db=r.result
      if(!db.objectStoreNames.contains('vault'))db.createObjectStore('vault')
    }
    r.onerror=()=>fail(r.error);r.onsuccess=()=>ok(r.result)
  })
}
async function listBackups(){
  const db=await openVault()
  try{
    return await new Promise((ok,fail)=>{
      const t=db.transaction('vault','readonly'),s=t.objectStore('vault')
      const reqK=s.getAllKeys(),reqV=s.getAll()
      t.oncomplete=()=>{
        const keys=reqK.result||[],vals=reqV.result||[]
        ok(keys.map((k,i)=>({key:String(k),...vals[i]})).sort((a,b)=>(b.savedAt||'').localeCompare(a.savedAt||'')))
      }
      t.onabort=()=>fail(t.error)
    })
  }finally{db.close()}
}
async function saveBackup(key,value){
  const db=await openVault()
  try{
    return await new Promise((ok,fail)=>{
      const t=db.transaction('vault','readwrite'),s=t.objectStore('vault')
      const r=s.put(value,key)
      t.oncomplete=()=>ok(r.result);t.onabort=()=>fail(t.error)
    })
  }finally{db.close()}
}
async function deleteBackup(key){
  const db=await openVault()
  try{
    return await new Promise((ok,fail)=>{
      const t=db.transaction('vault','readwrite'),s=t.objectStore('vault')
      const r=key?s.delete(key):s.clear()
      t.oncomplete=()=>ok(r.result);t.onabort=()=>fail(t.error)
    })
  }finally{db.close()}
}
function bytes(name,raw){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}))
  a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
async function rawFile(el){
  const f=el.files[0]
  check(f&&f.size<512000,'Select one JSON file under 512 KB')
  return new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(await f.arrayBuffer())
}
export function station(api,getBook,transfer){
  const {$,$$,main,h,options,more,save,on,draw,openPage,notice,table}=api
  let state=null,mode=0,prepared=null,packet=null,admission=null,external=null,busy=false,savedSlots=[]
  listBackups().then(rows=>{savedSlots=rows}).catch(()=>{})
  const safe=f=>async()=>{
    check(!busy,'Another operation is still running')
    busy=true
    try{await f()}finally{busy=false}
  }
  const text=id=>$('#'+id).value.trim()
  const actions=(id,label)=>`<label>${label}<input type="file" accept=".json" id="${id}"></label>`
  const pick=async()=>$('#transferFile').files[0]?readJSON(await rawFile($('#transferFile'))):readJSON(text('paste'))
  const send=x=>{packet=x;draw()}
  function partners(){
    const s=state,r=s?.r,seat=s?.seat,log=s?.log||[],mine=phase=>log.find(p=>p.body.phase===phase&&p.body.seat===seat)
    const both=phase=>log.filter(p=>p.body.phase===phase).length===2
    const done=both('gold'),disclosedBoth=both('disclose'),invalid=log.some(p=>p.body.phase==='invalidate')
    const pub=r&&assignment(r,seat),casework=pub?.case
    const book=getBook()
    const opening=prepared?.body
    const phaseIdx=!s||!r?0:!both('seal')?1:!disclosedBoth?2:3
    const step=invalid?'Withdrawn':!s?'2P Blind Exchange':!r?'Await Partner Reply':done?'Reveal & Adjudicate':!both('seal')?'Phase 1 · Blind Seal':!disclosedBoth?'Phase 2 · Disclose Openings':'Phase 3 · Release Gold & Score'
    const railLabels=['1. Pair & Pin Keys','2. Blind Seal','3. Disclose','4. Reveal & Audit']
    const rail='<div class="step-rail" aria-label="Exchange progress">'+railLabels.map((lbl,idx)=>`<span class="${idx<phaseIdx?'is-done':idx===phaseIdx?'is-now':''}">${lbl}</span>`).join('')+'</div>'
    const slotKey=s?((s.r?s.r.id.slice(0,12):'offer-'+s.pin.slice(0,10))+'-'+s.seat):''
    main.innerHTML=`<small>2-Player Offline Signed Protocol · Zero Central Server</small><h1>${step}</h1>
    <p>Run across two devices or isolated browser profiles with zero central server. Exchange signed JSON files over Signal/Slack/email, verify key fingerprints out-of-band, commit answers blind, then disclose and score.</p>
    ${rail}
    <div class="row"><small style="color:var(--muted)">Related tools:</small><button id="make" class="mini-btn">Scenario Builder (2C)</button><button id="cli" class="mini-btn">Epoch-01 Port</button><button id="classic" class="mini-btn">Legacy Table</button>
    ${s?'<button id="backup" class="mini-btn">Save Seat Snapshot</button><button id="resetTable" class="mini-btn">Leave Session</button>':''}</div>
    <div class="spread"><section>
    ${!s?`<h2>${opening?'Join Session as Analyst B':'Initialize Session as Analyst A'}</h2>
    <label>Operational Mode<select id="form" ${opening?'disabled':''}>${options(forms.map((l,i)=>[i,i===5?'Release Firewall Duel':l]),opening?.mode??mode)}</select></label>
    <p>${h(formHints[opening?.mode??mode])}</p>
    ${(opening?.mode??mode)!==0&&(!opening||opening.mode===1)?`<p>${book?'Prepared Scenario · <b>'+h(book.public.case.title)+'</b>':'Prepare and seal a scenario in Scenario Builder first, then return here.'}</p>`:''}
    ${opening?`<p>${h(forms[opening.mode])} · Deadline ${new Date(opening.deadline).toUTCString()}</p>${more('Inspect verified offer payload',opening)}`:`<label>Phase-1 sealing deadline (local clock)<input type="datetime-local" id="deadline" value="${new Date(Date.now()+86400000-new Date().getTimezoneOffset()*60000).toISOString().slice(0,16)}"></label>`}
    <button id="host" class="primary">${opening?'Accept & Sign Reply':'Create Signed Offer'}</button>${opening?'<button id="cancel">Decline Offer</button>':''}
    <div class="lined"><h3>Saved Local Seat Snapshots (${savedSlots.length})</h3>
    ${savedSlots.length?`<div class="row"><select id="slotSelect">${options(savedSlots.map(sl=>[sl.key,sl.label||sl.key]),savedSlots[0].key)}</select><button id="recover">Restore Selected</button><button id="erase">Delete Selected</button></div>`:'<p>No saved seats in this browser profile yet. Saving isolates keys per table ID and seat.</p>'}</div>
    <details><summary>Witness C · Sign 3-Key Rehearsal Roster</summary><label>Roster digest received out-of-band<input id="stampId"></label><button id="stamp">Sign Witness Declaration</button></details>`:
    `<small>Seat ${seat} · ${h(forms[s.first.body.mode])}</small><h2>${r?'Active Pinned Session':'Offer Signed — Send to Analyst B'}</h2><p>Phase-1 sealing deadline: ${new Date(s.first.body.deadline).toUTCString()}</p>
    <p>My key fingerprint (read aloud or send out-of-band)</p><pre>${s.pin}</pre>${r?`<p>Shared Roster Digest (confirm identical on both sides)</p><pre>${r.id}</pre><p>${h(r.offers.A.body.law)}</p>
    ${r.mode===6&&!r.witness?'<aside>Custody Rehearsal requires Witness C’s signature on this Roster Digest before sealing.</aside>':''}
    <h3>${h(casework.title)}</h3><p>${h(casework.brief)}</p>
    ${table(['Sensor','Reading','Reliability'],pub.events.map(e=>{const p=casework.probes.find(p=>p.id===e.id);return [p.title,p.labels[e.value]??e.value,p.quality]}))}
    ${more('Inspect scenario model & probes',casework)}
    ${!invalid&&!mine('seal')?`<div class="picks">${casework.worlds.map((w,i)=>`<label><input type="checkbox" name="route" value="${i}">${i+1} · ${h(w.name)}</label>`).join('')}</div>
    ${r.mode===0?`<label>Private observation (${seat==='A'?'Sector bit 0/1':'Window bit 0/1'})<select id="shareBit"><option>0</option><option>1</option></select></label>`:''}
    <label>Method / Solver<input id="who2" value="Human"></label><label>Analytical Reasoning<input id="reason2" placeholder="State which hypotheses survive and why"></label><label>Confidence in whole set (%)<input type="number" id="confidence2" value="80"></label>${actions('otherMethod','Or load external JSON report · {set, method, reason, confidence}')}
    <button id="seal2" class="primary">Seal My Answer (Blind Commit)</button>`:''}
    ${!invalid&&both('seal')&&!mine('disclose')?'<button id="disclose2" class="primary">Disclose My Sealed Answer</button>':''}
    ${!invalid&&disclosedBoth&&!mine('gold')?'<button id="gold2" class="primary">Release Gold Opening / Acknowledgement</button>':''}
    ${!invalid&&done?more('Joint Scoring & Coverage Audit',outcome(r,log))+'<button id="analysis2" class="primary">Replay Evidence on Replay & Audit</button>':''}
    ${!invalid?`<label>Signed Review, Dissent, or Pre-Disclosure Withdrawal Reason<input id="reason3" placeholder="Enter review notes or withdrawal cause"></label>${done?'<button id="judgment">Sign Append-Only Review</button>':''}${!disclosedBoth?'<button id="withdraw">Invalidate Session</button>':'<small>Post-disclosure outcome is locked against retroactive erasure. Record disputes via Signed Review.</small>'}`:''}
    ${more('Signed Transcript Log ('+log.length+' packets)',log)}<button id="transcript">Export Public Transcript</button>`:'<p>Send the outgoing offer file to Analyst B, then paste/upload B’s reply alongside B’s out-of-band fingerprint.</p>'}`}
    </section><section><h2>Exchange Desk</h2><p>${s?'After every move, send the newest signed packet to your partner and import theirs on the right.':'To join as Analyst B, import Analyst A’s signed offer file below along with A’s out-of-band fingerprint.'}</p>
    ${packet?`<button id="send" class="primary">Save ${h(packet.body.phase??'witness')} packet</button> <button id="copy">Copy JSON</button>${more('Outgoing signed packet',packet)}`:''}
    ${actions('transferFile','Import partner turn file (.json)')}<label>Or paste signed turn JSON<textarea rows="4" id="paste"></textarea></label>
    ${!r||r.mode===6&&!r.witness?'<label>Partner fingerprint received out-of-band (Voice/Signal)<input id="finger" autocomplete="off" placeholder="64-hex SHA-256 fingerprint"></label>':''}
    <button id="receive2">Verify &amp; Import Turn</button><p>Snapshots store non-exportable keys and private openings isolated by table ID in IndexedDB. Use separate browser profiles per analyst. Local clocks and signatures do not replace independent custody.</p></section></div>`
    on('#classic',()=>openPage('duet'));on('#make',()=>openPage('foundry'));on('#cli',()=>openPage('port'))
    if($('#form'))$('#form').onchange=e=>{mode=+e.target.value;draw()}
    on('#cancel',()=>{prepared=null;draw()})
    on('#host',safe(async()=>{
      const k=await identity(),pin=await fingerprint(k.pub),seat=opening?'B':'A'
      const type=opening?.mode??mode,source=type===1||!opening&&type!==0?book:null
      const mine=await offer(k,seat,type,opening?.deadline??Date.parse(text('deadline')),source,prepared)
      const first=prepared??mine
      const pins=opening?{A:await fingerprint(first.pub),B:pin}:{A:pin}
      state={k,seat,first,source,log:[],pin,pins,r:opening?await roster(first,mine,pins):null}
      prepared=null;send(mine)
    }))
    on('#stamp',async()=>{const id=text('stampId');check(hex(id),'Paste 64-hex Roster ID');const k=await identity();send(await witness(k,id));notice('Witness fingerprint · '+await fingerprint(k.pub))})
    on('#receive2',safe(async()=>{
      const p=await pick()
      if(!s){await examine(p,'A',text('finger'));prepared=p;packet=null}
      else if(!r){const pins={A:s.pin,B:text('finger')};s.r=await roster(s.first,p,pins);s.pins=pins}
      else if(r.mode===6&&!r.witness&&p.body.domain==='salon.witness/2')r.witness=await anchor(r,p,text('finger'))
      else s.log=await accept(r,log,p)
      draw();notice('Signature verified · '+(p.body.phase??'witness'))
    }))
    const act=async(phase,data)=>{
      const result=await move(r,s.k,log,phase,data)
      s.log=await accept(r,log,result.packet)
      if(result.opening)s.opening=result.opening
      send(result.packet)
    }
    on('#seal2',safe(async()=>act('seal',{share:r.mode===0?+text('shareBit'):null,report:$('#otherMethod').files.length?readJSON(await rawFile($('#otherMethod'))):{set:$$('[name=route]:checked').map(b=>+b.value),confidence:+text('confidence2'),method:text('who2'),reason:text('reason2')}})))
    on('#disclose2',safe(()=>act('disclose',s.opening)))
    on('#gold2',safe(()=>act('gold',s.source?.opening??null)))
    on('#withdraw',safe(()=>act('invalidate',text('reason3'))))
    on('#judgment',safe(()=>act('review',text('reason3'))))
    on('#analysis2',()=>transfer(bench(casework,r.mode===0?['A','B'].map((v,i)=>({id:casework.probes[i].id,value:log.find(x=>x.body.phase==='disclose'&&x.body.seat===v).body.payload.answer.share})):pub.events)))
    on('#send',()=>save('turn',packet))
    on('#copy',async()=>{await navigator.clipboard.writeText(JSON.stringify(packet));notice('Signed turn copied')})
    on('#transcript',()=>save('review',{r,log,blindCredit:0}))
    on('#backup',async()=>{
      const label=`${slotKey} (${forms[s.first.body.mode]}, ${new Date().toLocaleTimeString()})`
      await saveBackup(slotKey,{s,packet,label,savedAt:new Date().toISOString()})
      savedSlots=await listBackups()
      notice('Saved snapshot '+slotKey);draw()
    })
    on('#erase',async()=>{
      const k=$('#slotSelect')?.value
      await deleteBackup(k)
      savedSlots=await listBackups()
      notice('Snapshot erased');draw()
    })
    on('#resetTable',()=>{state=prepared=packet=null;draw()})
    on('#recover',safe(async()=>{
      const key=$('#slotSelect')?.value
      const all=await listBackups()
      const x=all.find(v=>v.key===key)||all[0]
      check(x,'No saved snapshot found')
      const z=x.s
      check(await fingerprint(z.k.pub)===z.pin,'Key mismatch')
      if(z.r){
        const copy=await roster(z.first,z.r.offers.B,z.pins,{live:false})
        if(z.r.witness)copy.witness=await anchor(copy,z.r.witness.packet,z.r.witness.pin,{live:false})
        let past=[]
        for(const m of z.log)past=await accept(copy,past,m,{live:false})
        z.r=copy
      }else await examine(z.first,'A',z.pin,null,{live:false})
      state=z;prepared=null;send(x.packet)
    }))
  }
  function port(){
    main.innerHTML=`<small>v1.1 Kit Interoperability · Local Rehearsal</small><h1>Epoch-01 <em>Port</em></h1>
    <p>Verify pre-disclosure signed v1.1 ADMITTED challenge packets and validate external solver receipts without altering packet bytes.</p>
    <div class="spread"><section><h2>Verify Admission & Portable Observation</h2>${actions('admitted','Signed admission (.json)')}${actions('portable','Portable observation (.json)')}${actions('keys','Independent public keys (.json)')}
    ${['id','custodian','reader','anchor'].map((v,i)=>`<label>${['Challenge ID','Custodian ID','Aperture ID','Full signed witness label'][i]}<input id="${v}"></label>`).join('')}
    <button id="authenticate" class="primary">Verify Both Signatures</button></section>
    <section><h2>${h(admission?.id??'Disclosure Order & Kit Contract')}</h2>
    ${admission?more('Verified evidence',admission.observation)+more('Original file hashes',admission.bytes)+'<button id="backA">Export Admission Bytes</button> <button id="backP">Export Portable Bytes</button>'+actions('external','External submission or CLI receipt')+'<button id="readSub">Validate Submission</button>'+(external?more('Validated '+external.kind,readJSON(external.raw))+'<button id="returnSub">Export Unchanged Bytes</button>':''):''}
    <p>Pin trusted keys and scoring contract externally before admission. Seal all answers before disclosure; open vaults only afterward. SCORING_CONTRACT SHA-256:</p><pre>${kitContract}</pre><button id="back2">Return to Exchange (2P)</button></section></div>`
    on('#authenticate',safe(async()=>{
      admission=external=null
      try{
        const keys=await rawFile($('#keys'))
        admission=await checkPort({admitted:await rawFile($('#admitted')),portable:await rawFile($('#portable'))},{keys,id:text('id'),custodian:text('custodian'),reader:text('reader'),anchor:text('anchor')})
      }finally{draw()}
    }))
    on('#backA',()=>bytes('admitted',admission.raw.admitted))
    on('#backP',()=>bytes('portable',admission.raw.portable))
    on('#readSub',safe(async()=>{external=null;try{external=await submission(admission,await rawFile($('#external')))}finally{draw()}}))
    on('#returnSub',()=>bytes(external.kind,external.raw))
    on('#back2',()=>openPage('partners'))
  }
  return {partners,port}
}
