import {readJSON,hex} from '../../../engine/recon-salon-v3/bell-archive/contract.js'
import {check} from '../../../engine/recon-salon-v3/bell-archive/field.js'
import {identity,offer,examine,roster,assignment,accept,move,outcome,fingerprint,forms,witness,anchor} from '../../../engine/recon-salon-v3/bell-archive/table.js'
import {bench} from '../../../engine/recon-salon-v3/bell-archive/voyage.js'
import {port as checkPort,submission,kitContract} from '../../../engine/recon-salon-v3/bell-archive/epoch.js'

async function offline(value){
  const db=await new Promise((ok,fail)=>{
    const r=indexedDB.open('recon-local-synthetic-seat',1)
    r.onupgradeneeded=()=>r.result.createObjectStore('vault')
    r.onerror=()=>fail(r.error);r.onsuccess=()=>ok(r.result)
  })
  try{
    return await new Promise((ok,fail)=>{
      const t=db.transaction('vault',value===undefined?'readonly':'readwrite')
      const s=t.objectStore('vault'),r=value===undefined?s.get('me'):value?s.put(value,'me'):s.delete('me')
      t.oncomplete=()=>ok(r.result)
      t.onabort=()=>fail(t.error)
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
  let state=null,mode=0,prepared=null,packet=null,admission=null,external=null,busy=false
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
    const done=both('gold'),invalid=log.some(p=>p.body.phase==='invalidate')
    const pub=r&&assignment(r,seat),casework=pub?.case
    const book=getBook()
    const opening=prepared?.body
    const step=invalid?'Withdrawn':!s?'Choose a seat':!r?'Receive B’s reply':done?'Review':!both('seal')?'Seal answers':!both('disclose')?'Disclose answers':'Open author records'
    main.innerHTML=`<small>Duet · signed offline exchange · synthetic play only</small><h1>${step}</h1><p>Two devices or isolated profiles. Agree on one mode and deadline. Exchange only the signed turns. Read fingerprints to each other outside this app. Participation is voluntary. You may withdraw at any time.</p>
    <div class="row"><button id="classic">Legacy table</button><button id="cli">Epoch-01 port</button><button id="make">Challenge Foundry</button>
    ${s?'<button id="backup">Save this seat locally</button><button id="resetTable">Leave table</button>':'<button id="recover">Recover seat</button>'}<button id="erase">Erase local backup</button></div>
    <div class="spread"><section>
    ${!s?`<h2>${opening?'Join as B':'Open as A'}</h2>
    <label>Form<select id="form" ${opening?'disabled':''}>${options(forms.map((l,i)=>[i,l]),opening?.mode??mode)}</select></label>
    <p>${['Each seat declares one private bit. A holds the bank, B the watch. Seal the two routes that match your bit before sharing.','Both authors seal a different Foundry challenge and solve the other’s.','A sends a suspect and a reference. B audits the contamination.','Defend rival accounts of the same readings. A is the informed author.','A releases a fictional instrument trial. B tests its calibration.','A selects which ribbon readings to release. B reconstructs compatible routes and checks the mark.','Rehearsal only. A third offline witness signs the roster before either submission. External independence remains unverified.'][opening?.mode??mode]}</p>
    ${(opening?.mode??mode)!==0&&(!opening||opening.mode===1)?`<p>${book?'Ready · '+h(book.public.case.title):'Seal a case in Foundry first. You may return here.'}</p>`:''}
    ${opening?`<p>${h(forms[opening.mode])} · ${new Date(opening.deadline).toUTCString()}</p>${more('Read offer before joining',opening)}`:`<label>Phase one deadline (local time)<input type="datetime-local" id="deadline" value="${new Date(Date.now()+86400000-new Date().getTimezoneOffset()*60000).toISOString().slice(0,16)}"></label>`}
    <button id="host" class="primary">${opening?'Accept and sign reply':'Create signed offer'}</button>${opening?'<button id="cancel">Decline</button>':''}
    <details><summary>Third seat · witness a synthetic roster</summary><label>Roster digest received separately<input id="stampId"></label><button id="stamp">Issue clock declaration</button></details>`:
    `<small>Seat ${seat} · ${h(forms[s.first.body.mode])}</small><h2>${r?'The agreed record':'Offer prepared'}</h2><p>Phase 1 by ${new Date(s.first.body.deadline).toUTCString()}</p>
    <p>My fingerprint</p><pre>${s.pin}</pre>${r?`<p>Roster and scoring law</p><pre>${r.id}</pre><p>${h(r.offers.A.body.law)}</p>
    ${r.mode===6&&!r.witness?'<p>Give the roster digest to an outside witness. Import their signature and fingerprint before sealing.</p>':''}
    <h3>${h(casework.title)}</h3><p>${h(casework.brief)}</p>
    ${table(['Reading','Value','Condition'],pub.events.map(e=>{const p=casework.probes.find(p=>p.id===e.id);return [p.title,p.labels[e.value]??e.value,p.quality]}))}
    ${more('Inspect operator rules',casework)}
    ${!invalid&&!mine('seal')?`<div class="picks">${casework.worlds.map((w,i)=>`<label><input type="checkbox" name="route" value="${i}">${i+1} · ${h(w.name)}</label>`).join('')}</div>
    ${r.mode===0?`<label>Private ${seat==='A'?'bank (0 west, 1 east)':'watch (0 early, 1 late)'}<select id="shareBit"><option>0</option><option>1</option></select></label>`:''}
    <label>Method<input id="who2" value="Human"></label><label>Evidence and reasoning<input id="reason2"></label><label>Confidence (%)<input type="number" id="confidence2" value="80"></label>${actions('otherMethod','Or external report · set, method, reason, confidence')}
    <button id="seal2" class="primary">Seal my answer</button>`:''}
    ${!invalid&&both('seal')&&!mine('disclose')?'<button id="disclose2">Disclose my answer</button>':''}
    ${!invalid&&both('disclose')&&!mine('gold')?'<button id="gold2">Release opening or acknowledgement</button>':''}
    ${!invalid&&done?more('Joint result · inspect both claims',outcome(r,log))+'<button id="analysis2">Take evidence to Lab Bench</button>':''}
    ${!invalid?`<label>Judgment, dissent or withdrawal reason<input id="reason3"></label>${done?'<button id="judgment">Sign review</button>':''}<button id="withdraw">Invalidate</button>`:''}
    ${more('Public transcript · keep competing reviews',log)}<button id="transcript">Export public record</button>`:'<p>Send A’s offer. Import the signed reply and B’s independent fingerprint here.</p>'}`}
    </section><section><h2>Exchange</h2><p>${s?'Exchange files after each step. Both seats must send each phase.':'To join as B, receive A’s signed offer below.'}</p>
    ${packet?`<button id="send" class="primary">Save ${h(packet.body.phase??'witness')} file</button> <button id="copy">Copy turn</button>${more('Outgoing turn',packet)}`:''}
    ${actions('transferFile','Incoming turn')}<label>Or paste a signed turn<textarea rows="3" id="paste"></textarea></label>
    ${!r||r.mode===6&&!r.witness?'<label>Fingerprint received independently<input id="finger" autocomplete="off"></label>':''}
    <button id="receive2">Verify and receive</button><p>Backups are opt-in. Use only an unsynced private profile. A saved seat includes its non-exportable signing key and local openings. Re-save after each move. Local clocks can be wrong. Signatures cannot establish independent custody.</p></section></div>`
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
    on('#stamp',async()=>{const id=text('stampId');check(hex(id),'Paste roster ID');const k=await identity();send(await witness(k,id));notice('Read separately · '+await fingerprint(k.pub))})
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
    on('#backup',async()=>{await offline({s,packet});notice('Local snapshot saved')})
    on('#erase',async()=>{await offline(null);notice('Local backup erased')})
    on('#resetTable',()=>{state=prepared=packet=null;draw()})
    on('#recover',safe(async()=>{
      const x=await offline()
      check(x,'No saved seat')
      const z=x.s
      check(await fingerprint(z.k.pub)===z.pin,'Key mismatch')
      if(z.r){
        const copy=await roster(z.first,z.r.offers.B,z.pins)
        if(z.r.witness)copy.witness=await anchor(copy,z.r.witness.packet,z.r.witness.pin)
        let past=[]
        for(const m of z.log)past=await accept(copy,past,m)
        z.r=copy
      }else await examine(z.first,'A',z.pin)
      state=z;prepared=null;send(x.packet)
    }))
  }
  function port(){
    main.innerHTML=`<small>Local compatibility · synthetic rehearsal only</small><h1>Epoch-01 <em>port</em></h1>
    <p>Use the original standalone v1.1 kit and its frozen scoring contract. Only the synthetic ADMITTED stage is accepted. Keep the vault, gold and private keys offline. External methods are welcome. Read the trust details from a separate source.</p>
    <div class="spread"><section><h2>Verify a challenge</h2>${actions('admitted','Signed admission')}${actions('portable','Portable observation')}${actions('keys','Independent public keys')}
    ${['id','custodian','reader','anchor'].map((v,i)=>`<label>${['Challenge ID','Custodian ID','Aperture ID','Full signed witness label'][i]}<input id="${v}"></label>`).join('')}
    <button id="authenticate" class="primary">Check both signatures</button></section>
    <section><h2>${h(admission?.id??'Disclosure order')}</h2>
    ${admission?more('Verified evidence',admission.observation)+more('Original file hashes',admission.bytes)+'<button id="backA">Return admission</button> <button id="backP">Return portable</button>'+actions('external','External submission or CLI receipt')+'<button id="readSub">Validate submission</button>'+(external?more('Validated '+external.kind,readJSON(external.raw))+'<button id="returnSub">Return original bytes</button>':''):''}
    <p>Freeze the roster, trusted keys, deadline and scoring rules. Anchor the digests externally before admission. Verify evidence. Seal every response before disclosure. Open the vault only after all disclosures. Preserve disagreements and invalidate compromised rounds.</p>
    <p>Finish signing and scoring with the original CLI. The adapter verifies the two signed payloads. Other metadata and dates remain declarations. Formal execution held.</p><pre>${kitContract}</pre><button id="back2">Duet</button></section></div>`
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
