import {readJSON} from '../../../engine/recon-salon-v3/bell-archive/contract.js'
import {expedition} from './expedition.js'
import {resilience} from '../../../engine/recon-salon-v3/bell-archive/resilience.js'
import {deal,support,grade,jointCase} from '../../../engine/recon-salon-v3/bell-archive/duet.js'
import {fromSurvey,compile,design,fuse,aiintSourceModel} from '../../../engine/recon-salon-v3/bell-archive/fusion.js'
import {transmission,inquiry} from '../../../engine/recon-salon-v3/bell-archive/transmission.js'
import {breaks,eventHistory} from '../../../engine/recon-salon-v3/bell-archive/history.js'
import {releaseSearch,challengeRows} from '../../../engine/recon-salon-v3/bell-archive/arena.js'
import {plateMarkup,strings} from './strings.js'
import {recoverSurvey,survey,custom,stock,replay,policy,toBench,range,bit,ablate,check} from '../../../engine/recon-salon-v3/bell-archive/field.js'
import {inspectPlate,resolveBursts,plate,chime,wav,readPlate,readChime,relativePlate,relativeChime} from '../../../engine/recon-salon-v3/bell-archive/tide.js'
import {admit,acquirePublic,locatorPlan,roots,study,trajectory,bridge} from '../../../engine/recon-salon-v3/bell-archive/archive.js'
import {obstruction,observer,frontier} from '../../../engine/recon-salon-v3/bell-archive/inverse.js'
import {keyring,createSeat,modes,authentic} from '../../../engine/recon-salon-v3/bell-archive/exchange.js'
import {importAndQualifyReconIRBundle} from '../../../engine/recon-salon-v3/recon-ir.js'
import {
  redactionStressTest,
  editionsToClockLadder,
  observerToFoundryCase,
  auditCitogenesisSCC,
  runCasePinchAudit,
  runCaseStage5Forecast,
  buildAndAuditHarborCell,
  runTomographyPlanes,
  runHushAuditSuite,
  runHarborApertureRouting,
  runDualReceiverBeaconAudit,
  runSwordShieldAdjunctionAudit,
  auditSutureTensionAndRelational,
  mintS3BariumMeals,
  traceBariumMealLeak,
  auditAntiEquivalenceAndCodeSwitch,
  evaluateDisagreementTensor,
  runPlane1AcquisitionSuite,
  runPlane5AndEnglertSuite,
  auditIngestionFrictionAndMaskFatigue,
  SIGHT_COORDINATES,
  SIGHT_PERTURBATION_OPERATORS,
  getOpenCandidateExperiments,
  reconstructHumanTargetProfile,
  resightProbeReconstruction,
  runFullSightSettingCalibration,
  runMatchedOpenCandidateExperiment,
  runFrozenGeometryAndAchSuite,
  runFrozenRuptureAndLoomSuite,
  runFrozenV21Audit,
  verifyExternalSalonPacket,
  buildSampleVerifiedSalonPacket,
  compileCorpusBiometric,
  synthesizePrivateLlmCartridge,
  CARTRIDGE_POSTURES,
  computeWeighted24DSightSimilarity,
} from '../../../engine/recon-salon-v3/bell-archive/bridge.js'
import {CONCEPT_BRIDGES,buildCoordinateBridge} from './concepts.js'
import {
  TARGET_LLM_PROFILES,
  PROBE_LLM_MODES,
  decodeTD613Provenance,
  lockHumanAuthorshipAntecedent,
  verifyStage3RevealProof,
  inspectSpecimenForensics,
  comparePromptToOutput,
  parseUniversalSpecimenImport,
  parseFlexibleRecords,
  demoWhistleblowerCase,
} from '../../../engine/recon-salon-v3/bell-archive/forensics.js'
import {createTextDuel} from './text-duel.js'
import {chart,folio,braid} from './chart.js'

const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const h=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const fmt=n=>{
  if(n==null||Number.isNaN(n))return '—'
  if(Math.abs(n)<1e-12)return '0'
  return Math.abs(n)<.001?n.toExponential(4):Number(n.toFixed(3))
}
const dump=v=>`<pre>${h(JSON.stringify(v,null,2))}</pre>`
const more=(name,v)=>`<details><summary>${h(name)}</summary>${dump(v)}</details>`
const options=(a,selected)=>a.map(([v,t])=>`<option value="${h(v)}" ${String(v)===String(selected)?'selected':''}>${h(t)}</option>`).join('')
const table=(head,rows)=>`<div class="scroll"><table><thead><tr>${head.map(x=>'<th>'+h(x)+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map(x=>{
  const isNum=typeof x==='number'||(typeof x==='string'&&/^-?\d+(\.\d+)?(e[+-]?\d+)?%?$/.test(x.trim()))
  return `<td${isNum?' class="num"':''}>${h(x)}</td>`
}).join('')+'</tr>').join('')}</tbody></table></div>`
const title=(a,b)=>`<div class="intro"><small>Recon Salon &nbsp; / &nbsp; Human &amp; AI Reconstruction Laboratory</small><h1>${a}</h1><p>${b}</p></div>`
const save=(name,data)=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
const notice=s=>$('#notice').textContent=s
const random=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n

// 4-Pillar Navigation State + Backward-Compatible Aliases
let page='desk'
let deskTab='sight' // sight | lineage | rupture | firewall
let tomoTab='probe'   // probe | fusion | builder
let exchTab='textduel' // textduel | protocol | verifier
let drillTab='campaign' // campaign | replay | v21audits
let registerMode='everyday' // everyday | research
let cartridgePosture='recon_recovery' // recon_recovery | counter_recon_shield | research_synthesis
let cartridgeRecipient='Local Private LLM (Ollama / LM Studio / vLLM / BYOK)'
let rest=matchMedia('(prefers-reduced-motion: reduce)').matches,instrument=null,mediaURL,engraved=false
const main=$('#main')
document.body.dataset.register=registerMode

const reg=(plain,formal)=>registerMode==='research'?formal:plain
const bridgeBtn=(id,lbl='? Bridge')=>`<button type="button" class="bridge-chip" data-bridge="${h(id)}" title="Open interactive cross-disciplinary explanation &amp; live values">${h(lbl)}</button>`

function syncRegisterUi(){
  document.body.dataset.register=registerMode
  if($('#regEveryday'))$('#regEveryday').setAttribute('aria-pressed',registerMode==='everyday')
  if($('#regResearch'))$('#regResearch').setAttribute('aria-pressed',registerMode==='research')
}
function setRegister(mode){
  registerMode=mode==='research'?'research':'everyday'
  syncRegisterUi()
  draw()
  notice(registerMode==='research'?'Research register active — formal notation, theorem tags & exact receipts shown inline.':'Everyday register active — plain product language with ? Bridge drawers on demand.')
}
if($('#regEveryday'))$('#regEveryday').onclick=()=>setRegister('everyday')
if($('#regResearch'))$('#regResearch').onclick=()=>setRegister('research')

function liveNumbersForBridge(id){
  const rc=reconCache.data
  const bio=getActiveBiometric()
  if(id==='sight_24d'&&rc)return [`Active target 24D vector measured · Δφ_T L2 shift = ${fmt(rc.sightDisplacement?.norms?.l2??0)} · Residue = ${fmt(rc.sightDisplacement?.source_residue_risk??0)}`,`Compiled Voice Biometric: ${bio.specimenCount} specimen(s) [${bio.biometricStrength}]`]
  if(id==='biometric_cartridge')return [`Compiled Biometric: ${bio.specimenCount} specimen(s) · ${bio.causalSkeleton.length} causal edges · ${bio.formulaSkeletons.length} formulas`,`Active transfer posture: ${CARTRIDGE_POSTURES[cartridgePosture]?.label||cartridgePosture}`]
  if(id==='open_psi'&&rc)return [`Ψ(X) Inferred: ${rc.psiCounts?.INFERENTIALLY_RECOVERED??0} · Set-Valued: ${rc.psiCounts?.SET_VALUED_AMBIGUOUS??0} · Observed Echoes: ${rc.psiCounts?.DIRECTLY_OBSERVED??0} (0 credit)`,`Receipt SHA-256: ${(rc.psiReceipt?.receipt_sha256||'—').slice(0,20)}…`]
  if(id==='suture_tension'&&rc)return [`Active Suture Tension (χ − J_rel) = ${rc.sutureTension} (AI Polish χ = ${rc.chiPhase14}, Causal Kept J_rel = ${rc.jRel})`]
  if(id==='rupture_beacon'&&rc?.ruptureBeaconStrip)return [`Rupture: ${rc.ruptureBeaconStrip.rupturePresent?'PRESENT':'ABSENT'} · Δ_Morpheus = ${fmt(rc.ruptureBeaconStrip.deltaMorpheus)} · Harbor = ${rc.ruptureBeaconStrip.harborFunction}`]
  if(id==='pinch_collapse'&&rc?.pinchAudit)return [`Live Joint Fiber |F_joint| = ${rc.pinchAudit.jointSize} (${rc.pinchAudit.pinchCollapse?'PINCH COLLAPSE':'k-SAFE'})`]
  if(id==='citogenesis_scc'&&rc?.citogenesisAudit)return [`Effective Roots n_eff = ${rc.citogenesisAudit.nEff} / ${rc.citogenesisAudit.rawCount} (${rc.citogenesisAudit.isAcyclicDag?'Acyclic DAG':'Circular SCC Detected'})`]
  return []
}

function closeBridgeDrawer(){
  if($('#bridgeDrawer'))$('#bridgeDrawer').hidden=true
  if($('#bridgeBackdrop'))$('#bridgeBackdrop').hidden=true
}

function openBridgeDrawer(idOrObj){
  const drawer=$('#bridgeDrawer'),backdrop=$('#bridgeBackdrop')
  if(!drawer||!backdrop)return
  const entry=typeof idOrObj==='string'?CONCEPT_BRIDGES[idOrObj]:idOrObj
  if(!entry)return
  const liveLines=typeof idOrObj==='string'?liveNumbersForBridge(idOrObj):(entry.liveLines||[])
  drawer.innerHTML=`<div class="row between"><small>Interactive Concept &amp; Receipt Bridge</small><button type="button" id="closeBridge" class="mini-btn">Close ×</button></div>
    <h3>${h(entry.title)}</h3>
    <span class="badge priv" style="justify-self:start">${h(entry.formalTag)}</span>
    <p style="font-size:14px;color:var(--ink);margin:0">${h(entry.plain)}</p>
    ${liveLines.length?`<div class="audit-card" style="margin:4px 0"><small>Live From Your Active Session</small>${liveLines.map(l=>`<p style="font-size:12px;margin:2px 0;color:var(--gold)">${h(l)}</p>`).join('')}</div>`:''}
    <small style="margin-top:4px">Cross-Disciplinary Bridges (Same Object, Four Languages)</small>
    ${Object.entries(entry.fields||{}).map(([disc,txt])=>`<div class="bridge-field"><b>${h(disc)}</b><p>${h(txt)}</p></div>`).join('')}
    <div class="bridge-field"><b>Epistemic Ceiling &amp; Custody</b><p style="color:var(--muted)">${h(entry.ceiling||'')}</p></div>
    <div class="row" style="margin-top:6px">
      <button type="button" id="drawerFlipReg" class="primary mini-btn">Switch to ${registerMode==='everyday'?'Research (Show Formal Notation)':'Everyday (Plain Labels)'}</button>
    </div>`
  drawer.hidden=false;backdrop.hidden=false
  if($('#closeBridge'))$('#closeBridge').onclick=closeBridgeDrawer
  if($('#drawerFlipReg'))$('#drawerFlipReg').onclick=()=>{setRegister(registerMode==='everyday'?'research':'everyday');closeBridgeDrawer()}
}

if($('#bridgeBackdrop'))$('#bridgeBackdrop').onclick=closeBridgeDrawer
document.addEventListener('click',e=>{
  const btn=e.target.closest?.('[data-bridge]')
  if(btn){e.preventDefault();openBridgeDrawer(btn.dataset.bridge);return}
  const bar=e.target.closest?.('[data-coord-idx]')
  if(bar){
    const idx=+bar.dataset.coordIdx
    const coord=SIGHT_COORDINATES[idx]
    if(!coord)return
    const rc=reconCache.data,bio=getActiveBiometric()
    const targetVal=rc?.sightVector?.vector?.[idx]??null
    const bioMean=bio.specimenCount?bio.meanVector[idx]:null
    const bioStd=bio.specimenCount?bio.stdVector[idx]:null
    const deltaVal=sightScopeMode==='biometric'&&bioMean!==null&&targetVal!==null?(targetVal-bioMean):(rc?.sightDisplacement?.delta_vector?.[idx]??null)
    openBridgeDrawer(buildCoordinateBridge(coord,{targetVal,bioMean,bioStd,deltaVal}))
  }
})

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
$('#rest').onclick=()=>{rest=!rest;motion();notice(rest?'𝄐 Rest mode active — motion and audio paused. Take a breath; click ▷ Resume whenever you are ready.':'▷ Motion resumed.')}

function resolveRoute(p){
  if(p==='home'||p==='desk')return ['desk',deskTab]
  if(p==='archive')return ['desk','lineage']
  if(p==='clock')return ['desk','rupture']
  if(p==='shield')return ['desk','firewall']
  if(p==='tomography')return ['tomography',tomoTab]
  if(p==='inverse')return ['tomography','probe']
  if(p==='fusion')return ['tomography','fusion']
  if(p==='foundry')return ['tomography','builder']
  if(p==='exchange')return ['exchange',exchTab]
  if(p==='partners')return ['exchange','protocol']
  if(p==='drills')return ['drills',drillTab]
  if(p==='campaign')return ['drills','campaign']
  if(p==='log')return ['drills','replay']
  return [p,null]
}

function openPage(p){
  if(p==='chambers'){window.open('../index.html','_blank','noopener');if($('#instruments'))$('#instruments').open=false;return}
  const [pillar,sub]=resolveRoute(p)
  page=pillar
  if(pillar==='desk'&&sub)deskTab=sub
  if(pillar==='tomography'&&sub)tomoTab=sub
  if(pillar==='exchange'&&sub)exchTab=sub
  if(pillar==='drills'&&sub)drillTab=sub
  if($('#instruments'))$('#instruments').open=false
  notice('');draw();main.focus({preventScroll:true});scrollTo(0,0)
}

function mountSubtabs(items,active,onSelect){
  const html=`<div class="subtabs" role="tablist">${items.map(([id,label])=>`<button role="tab" data-subtab="${h(id)}" aria-selected="${id===active}">${h(label)}</button>`).join('')}</div>`
  main.insertAdjacentHTML('afterbegin',html)
  $$('[data-subtab]').forEach(b=>b.onclick=()=>{onSelect(b.dataset.subtab);notice('');draw();scrollTo(0,0)})
}

function draw(focus=''){
  instrument?.close();instrument=null
  if(mediaURL)URL.revokeObjectURL(mediaURL)
  $$('[data-page]').forEach(b=>{if(b.dataset.page===page)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})
  if(page==='desk')renderDesk()
  else if(page==='tomography'){
    if(tomoTab==='probe')inverse()
    else if(tomoTab==='fusion')fusion()
    else trip.foundry()
    mountSubtabs([
      ['probe','2A. Black-Box Probe (Planes 1,3,5)'],
      ['fusion','2B. Geometry, ACH & Fusion'],
      ['builder','2C. Builder, FADT & Algebra'],
    ],tomoTab,t=>{tomoTab=t})
  } else if(page==='exchange'){
    if(exchTab==='textduel'){
      main.innerHTML=title('Text &amp; LLM <em>Blind Duel</em>','Test whether a colleague or frontier AI can recover concealed source facts from a masked clue—scored with strict zero credit for echoing surface words.')+textDuel.renderHtml()
      textDuel.wire()
    } else if(exchTab==='verifier'){
      renderPacketVerifier()
    } else trip.partners()
    mountSubtabs([
      ['textduel','3A. Text & LLM Duel'],
      ['protocol','3B. Cryptographic 2P (7 Modes)'],
      ['verifier','3C. Packet Verifier'],
    ],exchTab,t=>{exchTab=t})
  } else if(page==='drills'){
    if(drillTab==='campaign')instrument=trip.campaign()
    else if(drillTab==='v21audits')renderV21Audits()
    else trip.log()
    mountSubtabs([
      ['campaign','4A. Calibration Drills (1P)'],
      ['replay','4B. Replay & Audit'],
      ['v21audits','4C. Frozen V2.1 Audits'],
    ],drillTab,t=>{drillTab=t})
  } else if(Object.hasOwn(trip,page)){
    instrument=trip[page]()
  } else {
    ({play,bench,duet,boundaries})[page]()
  }
  motion()
  if(focus)$(focus)?.focus({preventScroll:true})
}

document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('#instruments'))$('#instruments').open=false;closeBridgeDrawer()}})
$$('[data-page]').forEach(b=>b.onclick=()=>openPage(b.dataset.page))
window.addEventListener('unhandledrejection',e=>{notice(e.reason?.message||String(e.reason));e.preventDefault()})
window.addEventListener('error',e=>notice(e.message))
const on=(s,f)=>{const el=$(s);if(el)el.onclick=async()=>{notice('');await f()}}

// ============================================================================
// Shared Case Desk State & Async Plane 1 / 3 / 4 Hydrators
// ============================================================================
const docs=[]
let scope='COMPARE',prefix=0,steps=[],signer=null,selectedDocIdx=0
let aacpText='',aacpResult=null,scrubPreview=null
let quickScope='PRIVATE',quickControl=false
let citogenesisCache={key:'',pending:false,data:null,err:null}
let pinchCache={key:'',pending:false,data:null,err:null}
let stage5Cache={key:'',pending:false,data:null,err:null}
let stage5Opts={preCommittedSAC:true,flipOnS3:true,dualTriggerCorroboration:false,chi:0.28}
let harborCorrupt=[]
let harborCellCache={key:'',pending:false,data:null,err:null}
let plane3Preset='FOUR_WAY_SPIRAL',plane3Order='CANONICAL_AC1B_AC3_AC2_AC4'
let plane3Cache={key:'',pending:false,data:null,err:null}
let hushHygieneCache={key:'',pending:false,data:null,err:null}
let hushAacpCache={key:'',pending:false,data:null,err:null}
let adjPreset='G4_X_G5_PINCH',adjCache={key:'',pending:false,data:null,err:null}
let beaconOpts={piStar:6,morpheusRate:0.28,prcsaRate:0.16,horizonT:8}
let preLock=null,preLockVerify=null
let bariumMeals=[],bariumLeakText='',bariumTrace=null
let tensorOpts={recordClosure:0.85,testimonyOpen:0.8,behaviorDivergence:0.75}
let p1DeEclipse='CLAIM05_POSITIVE',p1Gls='SQUARE_INVARIANT',p1Cache={key:'',pending:false,data:null,err:null}
let p5Englert={visibilityV:0.68,distinguishabilityD:0.62},p5Cache={key:'',pending:false,data:null,err:null}
let frictionCache={key:'',pending:false,data:null,err:null}
let targetLlmId='openai_gpt6',targetModelExact='',probeLlmMode='deterministic_local'
let probeEndpoint='https://api.openai.com/v1/chat/completions',probeModelName='gpt-6.3-astra',probeApiKey=''
let sightOpId='dev_lexical_paraphrase',openExpId='',sideInfoJson='{}'
let reconTargetText='',reconCache={key:'',pending:false,data:null,err:null},probeLiveReply='',probeLiveErr=''
let sightScopeMode='perturbation',probeResightResult=null
let sightCalibData=null,sightCalibBusy=false
let openExpResult=null
let geomAchCache={key:'',pending:false,data:null,err:null}
let ruptureLoomCache={key:'',pending:false,data:null,err:null}
let v21AuditKind='gates',v21AuditData=null,v21AuditBusy=false
let extPacketJson='',extGtSalt='',extParamsSalt='',extTrustedKeys='',extRequireArchived=true,extVerifyResult=null,extVerifyErr=''

async function addSpecimenRaw(raw){
  check(docs.length<32,'Case locker limit reached (32 specimens). Export or clear to add more.')
  const wantWww=raw.scope==='WWW'
  const cleanUrl=String(raw.url||'').trim()
  const safeScope=wantWww&&/^https:\/\//i.test(cleanUrl)?'WWW':'PRIVATE'
  const item=await admit({
    title:String(raw.title||'Specimen '+(docs.length+1)).slice(0,140),
    text:String(raw.text||''),
    scope:safeScope,
    when:Array.isArray(raw.when)&&raw.when.length===2?raw.when:[docs.length+1,docs.length+1],
    genre:raw.genre||'memo',
    notes:raw.notes||'',
    change:raw.change||'',
    url:safeScope==='WWW'?cleanUrl:'',
    submittedLocator:raw.submittedLocator,
    transformedLocator:raw.transformedLocator,
    requestedLocator:raw.requestedLocator,
    authorizedLocator:raw.authorizedLocator,
    retrievalLocator:raw.retrievalLocator,
    responseLocator:raw.responseLocator,
    artifactDigest:raw.artifactDigest,
    retrieved:raw.retrieved,
    route:raw.route,
  })
  item.control=raw.control===true
  item.bioIncluded=raw.bioIncluded!==undefined?Boolean(raw.bioIncluded):(!item.control&&item.scope==='PRIVATE')
  signer??=await keyring()
  item.claim=await signer.sign({
    transformedLocator:item.transformedLocator??null,
    requestedLocator:item.requestedLocator,
    authorizedLocator:item.authorizedLocator,
    responseLocator:item.responseLocator,
    submittedLocator:item.submittedLocator,
    retrievalLocator:item.retrievalLocator,
    artifactDigest:item.artifactDigest,
    retrieved:item.retrieved,
    route:item.route,
    control:item.control,
    title:item.title,
    digest:item.digest,
    when:item.when,
    notes:item.notes,
    change:item.change,
    scope:item.scope,
    url:item.url,
  })
  docs.push(item)
  prefix=docs.length
  selectedDocIdx=docs.length-1
  steps=[]
  aacpResult=null
  scrubPreview=null
  return item
}

async function loadWhistleblowerDemo(){
  docs.length=0
  const demo=demoWhistleblowerCase()
  for(const sp of demo.specimens) await addSpecimenRaw(sp)
  aacpText=demo.aacpDraft
  reconTargetText=demo.specimens.find(s=>s.genre==='llm-output')?.text||demo.aacpDraft
  probeLiveReply='';probeLiveErr='';probeResightResult=null
  scope='COMPARE'
  prefix=docs.length
  selectedDocIdx=0
  ladder=editionsToClockLadder(docs.filter(d=>!d.control))
  const nonCtrl=docs.filter(d=>!d.control)
  aacpResult=await redactionStressTest(nonCtrl,aacpText,docs.filter(d=>d.control))
  notice('Loaded 5-specimen Whistleblower + LLM Leak case (private drafts, GPT-6 rewritten public leak, variable-renamed formula & boilerplate control)')
  draw()
}

async function ingestFiles(fileList){
  let added=0,lastFormat=''
  for(const file of [...fileList]){
    check(file.size<=4000000,`File "${file.name}" exceeds 4 MB limit`)
    const text=await file.text()
    const parsed=parseUniversalSpecimenImport(text,file.name)
    lastFormat=parsed.format
    for(const item of parsed.items){
      if(docs.length>=32)break
      if(item.digest&&item.raw){
        const restored=await admit(item.raw)
        restored.control=item.control===true
        check(restored.digest===item.digest,'Specimen digest changed during import')
        if(restored.claim){
          const body=await authentic(restored.claim,restored.claim.pub)
          const fields=['control','title','digest','when','notes','change','scope','url']
          if('transformedLocator' in body){check((restored.transformedLocator??null)===body.transformedLocator,'Source mismatch');fields.push('requestedLocator','authorizedLocator','responseLocator')}
          if('artifactDigest' in body)fields.push('artifactDigest','submittedLocator','retrievalLocator','retrieved','route')
          check(fields.every(k=>JSON.stringify(body[k])===JSON.stringify(restored[k])),'Signed claim mismatch')
        }
        docs.push({...restored,previousObservation:item.raw.observed})
        prefix=docs.length;selectedDocIdx=docs.length-1
      } else {
        await addSpecimenRaw(item)
      }
      added++
    }
  }
  if(added){
    scope='COMPARE'
    if(!aacpText&&docs.some(d=>d.scope==='WWW'&&!d.control))aacpText=docs.find(d=>d.scope==='WWW'&&!d.control).text
    notice(`Imported ${added} specimen(s) [${lastFormat}] into Case Locker`)
    draw()
  }
}

function hydrateAsync(cache,key,fn,shouldRedraw){
  if(cache.key===key&&!cache.dirty)return
  if(cache.pending){cache.dirty=true;cache.latestFn=fn;cache.latestKey=key;return}
  cache.pending=true;cache.dirty=false;cache.key=key
  Promise.resolve().then(fn).then(data=>{
    cache.pending=false;cache.data=data;cache.err=null
    if(cache.dirty){const nFn=cache.latestFn,nKey=cache.latestKey;cache.dirty=false;hydrateAsync(cache,nKey,nFn,shouldRedraw);return}
    if(shouldRedraw())draw()
  }).catch(err=>{
    cache.pending=false;cache.data=null;cache.err=err?.message||String(err)
    if(shouldRedraw())draw()
  })
}

function getActiveBiometric(){
  const selected=docs.filter(d=>!d.control&&d.bioIncluded!==false)
  const fallback=selected.length?selected:docs.filter(d=>!d.control)
  return compileCorpusBiometric({
    docs:fallback,
    controlDocs:docs.filter(d=>d.control),
    label:selected.length?`Voice Biometric (${selected.length} selected)`:'Voice Biometric',
  })
}

// ============================================================================
// Pillar 1 — Unified Workbench (Corpus & Voice Biometric + 4 Interoperable Views)
// ============================================================================
function renderSpecimenLocker(){
  const summaries=docs.map(d=>inspectSpecimenForensics(d.text,d.title))
  const bio=getActiveBiometric()
  return `<aside class="locker" style="border-left:1px solid var(--hair);padding:16px;margin:0">
    <div class="row between"><small>Corpus &amp; Voice Biometric · ${docs.length} / 32</small>
      ${docs.length?'<button id="clearLocker" class="mini-btn">Clear</button>':''}
    </div>
    <button id="loadDemo" class="primary">Load Sample Case (Whistleblower + GPT-6 Leak)</button>

    ${bio.specimenCount?`<div class="bio-card" id="liveBiometricCard">
      <div class="row between">
        <strong style="font-size:13px">Compiled Voice Biometric ${bridgeBtn('sight_24d','?')}</strong>
        <span class="badge ok">${bio.specimenCount} SPECIMEN${bio.specimenCount===1?'':'S'}</span>
      </div>
      <div style="display:grid;gap:4px">
        ${bio.invariantAnchors.slice(0,4).map(c=>`<div class="bio-bar" title="Stability ${c.stability} · Spread ±${c.std}"><span>${h(c.label.slice(0,18))}</span><span class="bio-meter"><i style="width:${Math.round(c.mean*100)}%"></i></span><span>${c.mean.toFixed(2)}</span></div>`).join('')}
      </div>
      <small style="color:var(--muted);text-transform:none;letter-spacing:0">${bio.causalSkeleton.length} causal edges · ${bio.formulaSkeletons.length} formulas · ${bio.rareAnchors.length} domain anchors</small>
      <button id="jumpSynthesizer" class="mini-btn">Operationalize → Private-LLM Synthesizer ↓</button>
    </div>`:''}

    <div id="dropzone" class="dropzone" tabindex="0" role="button" aria-label="Drop or select specimen files">
      <strong>Drop Writing Samples or Chat Exports</strong>
      <small>.txt · .md · .csv · .tsv · .recon-case.json · ChatGPT / Claude JSON</small>
      <input id="universalFile" type="file" multiple accept=".txt,.md,.markdown,.json,.csv,.tsv,.log" hidden>
    </div>

    <details ${docs.length===0?'open':''}><summary>Quick Paste or Fetch Public HTTPS URL</summary>
      <form id="quickEntry">
        <label>Title<input name="title" required maxlength="140" placeholder="e.g. Internal Draft or Public Post"></label>
        <div class="row">
          <label>Estate<select name="scope"><option value="PRIVATE" ${quickScope==='PRIVATE'?'selected':''}>Private Draft / Baseline</option><option value="WWW" ${quickScope==='WWW'?'selected':''}>Public Post / AI Output</option></select></label>
          <label>Role<select name="role"><option value="Edition" ${!quickControl?'selected':''}>Specimen</option><option value="Control" ${quickControl?'selected':''}>Boilerplate Ignore</option></select></label>
        </div>
        <label>Authorized Public HTTPS URL (optional — CORS + 64 KB limit)<input type="url" name="url" placeholder="https://example.org/public-doc.txt"></label>
        <div class="row"><label>Time Start<input name="start" type="number" value="${docs.length+1}"></label><label>Time End<input name="end" type="number" value="${docs.length+1}"></label></div>
        <label>Paste Text (leave blank if fetching URL above)<textarea name="text" rows="3" placeholder="Paste draft, prompt, LLM output, or public comment..."></textarea></label>
        <label class="row"><input required type="checkbox" checked> Authorized to inspect this specimen locally.</label>
        <div class="row"><button class="primary mini-btn" value="paste">Add to Corpus</button><button class="mini-btn" value="fetch">Fetch Public URL</button></div>
      </form>
    </details>

    <div class="spec-list">
      ${docs.length?docs.map((d,i)=>{
        const f=summaries[i]
        const badgeCls=d.control?'ctrl':d.scope==='WWW'?'www':'priv'
        const badgeTxt=d.control?'IGNORE':d.scope==='WWW'?'PUBLIC':'BASELINE'
        const provBadge=f.provenance.status==='VERIFIED_TD613_ATTESTATION'?'<span class="badge ok">TD613</span>':''
        return `<div class="spec-chip ${i===selectedDocIdx?'is-active':''}" data-sel-doc="${i}">
          <div class="chip-head"><span class="chip-title">${i+1}. ${h(d.title)}</span><button class="mini-btn" data-del-doc="${i}" aria-label="Remove specimen">×</button></div>
          <div class="row between" style="gap:5px">
            <div class="row" style="gap:5px"><span class="badge ${badgeCls}">${badgeTxt}</span>${provBadge}<small>${f.stylometry.wordCount}w · t=${d.when.join('–')}</small></div>
            ${!d.control?`<label class="row" style="margin:0;font-size:11px;gap:4px;cursor:pointer" title="Include this specimen in the live 24D Voice Biometric"><input type="checkbox" data-bio-doc="${i}" ${d.bioIncluded!==false?'checked':''} style="min-height:16px;padding:0;width:15px">Bio</label>`:''}
          </div>
        </div>`
      }).join(''):'<p style="font-size:13px;margin:4px 0">Your corpus is empty. Drop files, paste writing samples, or click <b>Load Sample Case</b> above to compile a live 24-feature Voice Biometric and transferable Private-LLM interface.</p>'}
    </div>

    ${docs.length?`<div class="row"><button id="keep" class="mini-btn">Export Case (.json)</button><button id="preserve" class="mini-btn">Digests-Only Request</button></div>`:''}
    <details><summary>CORS-Free Local CLI Harvester</summary><p style="font-size:12px">Fetch non-CORS public URLs, folders, or LLM chat exports locally into a drop-in bundle:</p><pre>node scripts/recon-harvest.mjs --dir ./notes --url https://example.org/doc --chat ./conversations.json -o case.recon-case.json</pre></details>
  </aside>`
}

function wireSpecimenLocker(){
  on('#loadDemo',loadWhistleblowerDemo)
  on('#clearLocker',()=>{docs.length=0;prefix=0;selectedDocIdx=0;aacpResult=null;scrubPreview=null;probeResightResult=null;draw();notice('Corpus cleared')})
  on('#jumpSynthesizer',()=>{if(deskTab!=='sight'){deskTab='sight';draw()}setTimeout(()=>$('#privateLlmSynth')?.scrollIntoView({behavior:'smooth',block:'start'}),40)})
  const dz=$('#dropzone'),fi=$('#universalFile')
  if(dz&&fi){
    dz.onclick=()=>fi.click()
    dz.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fi.click()}}
    dz.ondragover=e=>{e.preventDefault();dz.classList.add('is-over')}
    dz.ondragleave=()=>dz.classList.remove('is-over')
    dz.ondrop=async e=>{e.preventDefault();dz.classList.remove('is-over');if(e.dataTransfer?.files?.length)await ingestFiles(e.dataTransfer.files)}
    fi.onchange=async e=>{if(e.target.files?.length)await ingestFiles(e.target.files)}
  }
  $$('[data-bio-doc]').forEach(cb=>cb.onchange=e=>{
    e.stopPropagation()
    const idx=+cb.dataset.bioDoc
    if(docs[idx])docs[idx].bioIncluded=cb.checked
    draw();notice('Updated live Voice Biometric corpus selection')
  })
  $$('[data-sel-doc]').forEach(el=>el.onclick=e=>{
    if(e.target.closest('[data-del-doc]')||e.target.closest('[data-bio-doc]')||e.target.tagName==='LABEL')return
    selectedDocIdx=+el.dataset.selDoc;scrubPreview=null;draw()
  })
  $$('[data-del-doc]').forEach(el=>el.onclick=e=>{
    e.stopPropagation()
    const idx=+el.dataset.delDoc
    docs.splice(idx,1);prefix=docs.length;selectedDocIdx=Math.max(0,Math.min(selectedDocIdx,docs.length-1));aacpResult=null;scrubPreview=null;draw()
  })
  if($('#quickEntry'))$('#quickEntry').onsubmit=async e=>{
    e.preventDefault()
    const values=Object.fromEntries(new FormData(e.target))
    quickScope=values.scope;quickControl=values.role!=='Edition'
    let input={}
    if(e.submitter?.value==='fetch'){
      check(values.url&&values.url.trim(),'Enter a public https:// URL to fetch')
      const plan=locatorPlan(values.url)
      if(!confirm('I have authority for this public, credential-free document and its access terms permit retrieval. Fragment & tracking tags will be stripped.\n\n'+plan.retrievalLocator))return
      input=await acquirePublic(values.url,fetch,{locator:plan.retrievalLocator,public:true})
      values.scope='WWW'
    } else {
      check(values.text&&values.text.trim(),'Paste specimen text or click Fetch Public URL')
    }
    await addSpecimenRaw({...values,...input,when:[+values.start,+values.end],control:values.role!=='Edition'})
    scope='COMPARE';draw();notice('Specimen signed & added to Case Locker')
  }
  on('#keep',()=>save('Recon_Salon_Case',{schema:'bell-archive.estate/1',observations:docs}))
  on('#preserve',()=>save('Recon_Salon_Custody_Request',{status:'proposal only',authority:'none transferred',digests:docs.map(e=>({title:e.title,digest:e.digest}))}))
}

function renderLineageLens(){
  const g=study(docs,scope,prefix),d=g.docs.at(-1),n=g.nodes.at(-1)
  const b=d?bridge(g,steps):null
  let t,err
  if(d)try{t=transmission(g)}catch(e){err=e.message}
  if(g.docs.length){
    const cKey=g.docs.map(x=>x.digest).join(',')+'|'+scope+'|'+prefix
    hydrateAsync(citogenesisCache,cKey,()=>auditCitogenesisSCC(g),()=>page==='desk'&&deskTab==='lineage')
  }
  hydrateAsync(ruptureLoomCache,'loom_v21',()=>runFrozenRuptureAndLoomSuite(),()=>page==='desk'&&(deskTab==='lineage'||deskTab==='rupture'))
  const cito=citogenesisCache.data
  const rl=ruptureLoomCache.data
  const nonCtrlDocs=g.docs.filter(x=>!x.control)
  const sutSrc=nonCtrlDocs[0]?.text||''
  const sutCand=(nonCtrlDocs.length>1?nonCtrlDocs.at(-1)?.text:'')||aacpText||''
  const sut=sutSrc&&sutCand?auditSutureTensionAndRelational(sutSrc,sutCand,g.controls.map(c=>c.text)):null
  return `<small>1B · Textual Lineage, Causal Graphs, Holonomy Loom &amp; Decoy Briefings</small>
    <div class="row between">
      <h2>Authorship, Relational Lineage &amp; Decoy Briefings</h2>
      <div class="row">
        <select id="sight" aria-label="Estate Scope">${options([['COMPARE','Compare Private + WWW'],['PRIVATE','Private Estate Only'],['WWW','Public Documents (WWW)']],scope)}</select>
        ${g.docs.length>1?'<button id="newRoute" class="mini-btn">Compile Competing Histories → Drills</button>':''}
        ${t&&t.paths.length>1?'<button id="trace" class="primary mini-btn">Test Lineage Ambiguity → Fusion</button>':''}
      </div>
    </div>
    <p style="font-size:14px">Trace how drafts descend from one another across edits and AI rewrites, plant paraphrase-proof causal decoys before sharing sensitive notes, and check whether copied rumors are inflating witness counts.</p>
    ${!g.docs.length?'<p>Add or load specimens in the left locker to run structural philology, causal graph lineage, cover-up tension checks, echo-loop deduplication, and decoy briefing minting.</p>':`
    <label>Chronological prefix slider (${prefix} / ${docs.length})<input id="prefix" type="range" min="0" max="${docs.length}" value="${prefix}"></label>

    ${sut?`<div class="audit-card ${sut.sutureVerdict==='COVER_UP_SUTURE_TENSION'?'is-warn':''}">
      <div class="row between"><strong>${reg('Polish vs. Causality Check','Suture Tension (χ_Phase14 − J_rel) &amp; Prompt Leak (ΔI_prompt)')} ${bridgeBtn('suture_tension')}</strong>
      <span class="risk-pill ${sut.sutureVerdict==='COVER_UP_SUTURE_TENSION'?'high':'low'}">${h(sut.sutureVerdict)}</span></div>
      <div class="kpi-strip" style="margin:6px 0">
        <div class="kpi"><small>AI Polish Score χ</small><strong>${sut.chiPhase14}</strong></div>
        <div class="kpi"><small>Causal Preserved J_rel</small><strong>${sut.jRel}</strong></div>
        <div class="kpi ${sut.sutureTension>0.35?'is-warn':'is-ok'}"><small>Suture Tension (χ−J)</small><strong>${sut.sutureTension}</strong></div>
        <div class="kpi"><small>Excess Leak ΔI_prompt</small><strong>${sut.deltaIPromptBits} b</strong></div>
      </div>
      <p>Compares AI-style smooth completion score (χ) against preserved cause-and-effect links (J_rel). High smoothness paired with collapsed causality flags institutional laundering or cover-up tension.</p>
    </div>`:''}

    <div class="audit-card">
      <div class="row between">
        <strong>${reg('Paraphrase-Proof Leak Decoys','Paraphrase-Proof Decoy Briefings (Stratum-3 Barium Meals)')} ${bridgeBtn('barium_meals')}</strong>
        <button id="mintBarium" class="primary mini-btn">Mint 4 Paraphrase-Proof S3 Barium Meals</button>
      </div>
      <p><b>What a Barium Meal is:</b> Before sharing a sensitive draft with four recipients, embed a unique harmless cause-and-effect detail in each copy (e.g., <code>Valve 4B → Surge 9A</code> vs. <code>Pump 2C → Turbine 3A</code>). Even if someone rewrites the leak through an AI, the surviving causal pair pinpoints which copy leaked.</p>
      ${bariumMeals.length?`<div class="nowrap-first">${table(['Recipient','Injected Stratum-3 Causal Canary'],bariumMeals.map(m=>[m.recipient,m.causalTag]))}</div>
      <label>Paste suspected paraphrased/laundered leak copy to pinpoint exact recipient<textarea id="bariumInput" rows="2" placeholder="e.g. External note claimed gate assembly 4B obstructed pressure surge 9A right before stabilization...">${h(bariumLeakText)}</textarea></label>
      <div class="row"><button id="traceBarium" class="primary mini-btn">Trace Leaked Copy → Recipient</button><button id="demoBariumLeak" class="mini-btn">Test Paraphrased Leak (Alpha)</button></div>
      ${bariumTrace?`<p><span class="risk-pill low">ATTRIBUTED: ${h(bariumTrace.attributedRecipient)}</span> (margin ${bariumTrace.margin})</p><div class="nowrap-first">${table(['Recipient','Causal Canary','Score','Prop Overlap','Rel Overlap'],bariumTrace.rankings.map(rk=>[rk.recipient,rk.causalTag,rk.score,rk.propositionOverlap,rk.relationOverlap]))}</div>`:''}`:''}
    </div>

    ${cito?`<div class="audit-card ${!cito.isAcyclicDag||cito.nEff<cito.rawCount?'is-warn':''}">
      <div class="row between"><strong>${reg('Echo-Loop &amp; Independent-Source Check','Echo-Loop &amp; Independent-Root Audit (Tarjan SCC · Plane 1)')} ${bridgeBtn('citogenesis_scc')}</strong>
      <span class="risk-pill ${cito.isAcyclicDag?'low':'high'}">${cito.isAcyclicDag?'ACYCLIC DAG':'CIRCULAR ECHO SCC DETECTED'}</span></div>
      <p style="font-size:13px">Checks whether texts cite each other in a loop so one repeated rumor is never counted as multiple independent witnesses.</p>
      <div class="kpi-strip" style="margin:6px 0">
        <div class="kpi"><small>Raw Documents (N)</small><strong>${cito.rawCount}</strong></div>
        <div class="kpi ${cito.nEff<cito.rawCount?'is-warn':'is-ok'}"><small>Effective Roots (n_eff)</small><strong>${cito.nEff}</strong></div>
        <div class="kpi"><small>Independence Ratio</small><strong>${(cito.lineageIndependenceRatio*100).toFixed(0)}%</strong></div>
        <div class="kpi ${cito.contaminatioSCCs.length?'is-warn':'is-ok'}"><small>Circular SCC Loops</small><strong>${cito.contaminatioSCCs.length}</strong></div>
      </div>
      <p><b>${h(cito.patientZeroStanding)}</b> — ${cito.contaminatioSCCs.length?'Circular citation / co-generative loops: '+cito.contaminatioSCCs.map(c=>'['+c.join(' ↔ ')+']').join(' · '):'Effective independent roots deduplicated upstream of attribution (SHARED_ACQUISITION ≠ INDEPENDENT_REPLICATION).'}</p>
    </div>`:'<p>Computing Plane 1 Tarjan SCC citogenesis condensation…</p>'}

    ${table(['#','Title','Scope','Interval','SHA-256 Prefix'],g.docs.map((e,i)=>[i,e.title,e.scope,e.when.join('–'),e.digest.slice(0,10)]))}

    ${d?`<h3>Latest Target: ${h(d.title)}</h3>
    <p>${n.count} extracted structural signatures. ${n.continuity?'Prior version #'+n.continuity.earlier+' · '+n.continuity.retained+' / '+n.continuity.total+' retained · '+(n.continuity.changed?'modified':'unchanged'):'Earliest dated artifact in series.'}</p>
    ${table(['Candidate Parents','Edit Cost','Gains','Losses'],n.paths.map(p=>[p.from.join(' + ')||'independent',p.cost,p.gainCount,p.lossCount]))}
    ${t?`<div class="lined"><small>Multi-Parent Viterbi Passage Collation · ${t.n} boilerplate control(s)</small>
    <h3>${h(t.standing==='insufficient comparison roots'?'Add at least 2 baseline texts to compare multi-parent lineage':t.standing)}</h3>
    <div class="collation">${t.parts.map((v,i)=>{
      const j=t.paths[0].route[i].j
      return `<blockquote style="border-color:${j<0?'#829cab':['#f6bf74','#70ceeb','#71d4ba','#ff805d'][j%4]}"><small>${j<0?'Unattributed / Independent':h(t.titles[j])+' · clause '+(t.paths[0].route[i].k+1)}</small><br>${h(v)}</blockquote>`
    }).join('')}</div>
    <p>Clause ${t.question.passage+1} shows ${t.question.alternatives} competing assignments across leading routes.</p>
    ${table(['Parents','Score','Clause Sequence'],t.paths.map(p=>[p.parents.join(' + ')||'Independent',fmt(p.score),p.route.map(c=>c.j<0?'?':c.j).join(' → ')]))}
    ${more('Order Reversals, Rare Features & Full Viterbi Paths',{order:t.order,motifs:t.motifs,features:n.features,paths:t.paths})}</div>`:`<p>${h(err||'')}</p>`}

    <details><summary>Counterfactual Missing-Link Probe (${b.possible.length} consistent histories)</summary>
      <p>Simulate downstream trace delay or reader inversion without modifying the registered estate. Recommended check: <b>${h(b.q.ops.find(o=>o.key===b.policy.key)?.name??'stop')}</b>.</p>
      ${b.q.ops.filter(o=>valid(o,b.state)).map(o=>`<div class="action"><div>${o.name}<br><select aria-label="${o.name}" id="v${o.key}">${options(o.labels.map((l,i)=>[i,l]))}</select></div><button data-probe="${o.key}">Simulate</button></div>`).join('')}
      <button id="undo" class="mini-btn">Undo Simulation Step</button> ${more('Surviving Counterfactual Histories',b.possible)}
    </details>`:''}`}

    ${rl?`<div class="audit-card" style="margin-top:14px">
      <div class="row between"><strong>Frozen V2.1 · Raw-Text Relational Controls &amp; Read-Only Holonomy Loom Channel Audit</strong>
      <span class="risk-pill low">${rl.loomAudit.loom_ceiling_preserved?'LOOM CEILING PRESERVED':'CHECK'}</span></div>
      <p><b>Holonomy Loom Audit:</b> Control relational MI = <code>${fmt(rl.loomAudit.control_full_relational_bits)}</code> bits (vs lex-bag only <code>${fmt(rl.loomAudit.control_lex_bag_only_bits)}</code> b) · Protected remaining uncertainty = <code>${fmt(rl.loomAudit.protected_remaining_uncertainty_bits)}</code> bits · Missing-channel gate: <code>${h(rl.loomAudit.missing_channel_fail_closed_status)}</code>.</p>
      <p style="font-size:13px">${h(rl.loomAudit.key_finding)}</p>
      ${rl.relationalControls?.controls?table(['Relational Control','Expected Relation Match','Observed','Result'],(Array.isArray(rl.relationalControls.controls)?rl.relationalControls.controls:Object.entries(rl.relationalControls.controls).map(([k,v])=>({id:k,...v}))).map(rc=>[rc.id||rc.name||'Control',rc.expected||'—',rc.observed||rc.summary||String(rc.passed??'—'),rc.passed===false?'FAIL':'PASS'])):''}
      ${more('View Raw JSON · Relational Controls & Holonomy Loom Audit',rl.relationalControls)}
    </div>`:''}`
}

function wireLineageLens(){
  const g=study(docs,scope,prefix)
  let t=null
  if(g.docs.length)try{t=transmission(g)}catch{}
  if($('#sight'))$('#sight').onchange=e=>{scope=e.target.value;steps=[];draw('#sight')}
  if($('#prefix'))$('#prefix').oninput=e=>{prefix=+e.target.value;steps=[];draw('#prefix')}
  $$('[data-probe]').forEach(el=>el.onclick=()=>{const key=el.dataset.probe;steps.push({key,value:+$('#v'+key).value});draw('#undo')})
  on('#undo',()=>{steps.pop();draw('#undo')})
  on('#newRoute',()=>trip.fromTexts(g.docs.map(d=>d.text)))
  if(t)on('#trace',()=>loadStudy({name:'Lineage Descent Credal Study',spec:inquiry(t,g),entries:[]}))
  on('#mintBarium',()=>{
    const base=(docs[selectedDocIdx]??docs[0])?.text||''
    bariumMeals=mintS3BariumMeals(base,4)
    bariumTrace=null
    draw();notice('Minted 4 paraphrase-proof Stratum-3 Barium Meal briefings')
  })
  on('#demoBariumLeak',()=>{
    bariumLeakText='An external summary noted that gate assembly 4B obstructed pressure surge 9A shortly before basin stabilization.'
    bariumTrace=traceBariumMealLeak(bariumMeals,bariumLeakText)
    draw();notice('Traced paraphrased G4 leak -> '+bariumTrace.attributedRecipient)
  })
  on('#traceBarium',()=>{
    bariumLeakText=$('#bariumInput').value
    bariumTrace=traceBariumMealLeak(bariumMeals,bariumLeakText)
    draw();notice('Barium meal attribution: '+bariumTrace.attributedRecipient)
  })
}

function renderCounterReconStressSection(){
  const nonCtrl=docs.filter(d=>!d.control)
  const ctrls=docs.filter(d=>d.control)
  const promptLeak=nonCtrl.length&&aacpText.trim()?comparePromptToOutput(nonCtrl,aacpText,ctrls):null
  const refSource=nonCtrl[0]?.text||''
  if(refSource&&aacpText.trim()){
    const haKey='aacp|'+nonCtrl[0].digest+'|'+aacpText.length+'|'+aacpText.slice(0,48)
    hydrateAsync(hushAacpCache,haKey,()=>runHushAuditSuite({sourceText:refSource,candidateText:aacpText}),()=>page==='desk'&&deskTab==='firewall')
  }
  const huA=hushAacpCache.data
  const sutA=refSource&&aacpText.trim()?auditSutureTensionAndRelational(refSource,aacpText,ctrls.map(c=>c.text)):null
  const antiEq=aacpText.trim()?auditAntiEquivalenceAndCodeSwitch(aacpText):null

  return `<div class="lined" style="margin-top:24px">
    <small>Counter-Reconnaissance · Hush 5-Engine Residue, Anti-Equivalence Algebra &amp; Prompt-to-Output Leakage</small>
    <h3>Adversarial Counter-Recon Stress-Test (Does Your Masked Output Defeat Attribution?)</h3>
    <p>Test any candidate outgoing text or LLM rewrite against your Locker sources. Measures <b>Real Hush Source Residue, Lockbox, Catchphrase Quarantine &amp; Authorship Substrate</b>, <b>Suture Tension (χ_Phase14 − J_rel)</b>, <b>Anti-Equivalence (¬(X ≡ Y)) &amp; Polysemous Code-Switch Braid</b>, <b>Structural Viterbi + Variable-Invariant Formula Attribution</b>, and <b>Verbatim / N-Gram Prompt Overlap</b>.</p>

    <label>Candidate Outgoing Output / Masked Dispatch<textarea id="aacpDraft" rows="3" placeholder="Paste or edit candidate outgoing text or LLM output to stress-test attribution resistance...">${h(aacpText)}</textarea></label>
    <div class="row">
      <button id="runAacp" class="primary">Run Counter-Recon &amp; Hush Audit</button>
      ${docs.length?'<button id="pullSelected" class="mini-btn">Load Selected Specimen</button>':''}
      ${refSource&&aacpText.trim()?'<button id="sendToTextDuel" class="mini-btn">Send Pair → Blind Salon Text/LLM Duel</button>':''}
    </div>

    ${antiEq?`<div class="audit-card ${!antiEq.antiEquivalencePassed?'is-warn':''}">
      <div class="row between"><strong>Anti-Equivalence Constraint Algebra (¬(X ≡ Y)) &amp; Polysemous Code-Switch Braid</strong>
      <span class="risk-pill ${antiEq.antiEquivalencePassed?'low':'high'}">${antiEq.antiEquivalencePassed?'CONSTRAINTS INTACT':'EQUIVALENCE COLLAPSE'}</span></div>
      <p>${antiEq.collapsedPairs.length?'<b>Violated Anti-Equivalences:</b> '+antiEq.collapsedPairs.map(p=>'<code>'+h(p.violation)+'</code>').join(' · '):'Zero declared anti-equivalence pairs collapsed (OPERAHOUSE ≠ OPERA, DELAY ≠ RUPTURE, LOCAL ≠ EXTERNAL_CUSTODY).'} · <b>Vernacular Ontology (${antiEq.ontologySize} entries):</b> ${antiEq.polysemousHits.length?antiEq.polysemousHits.map(x=>`<code>${h(x.token)}</code> [${h(x.polysemousGloss)}]`).join(' · '):'No polysemous code-switch tokens detected in candidate.'}</p>
      ${sutA?`<p><b>Candidate Suture Tension (χ_Phase14 − J_rel):</b> <code>${sutA.sutureTension}</code> (χ=${sutA.chiPhase14}, J_rel=${sutA.jRel}, ΔI_prompt=${sutA.deltaIPromptBits} b · <b>${h(sutA.sutureVerdict)}</b>)</p>`:''}
    </div>`:''}

    ${huA&&refSource&&aacpText.trim()?`<div class="audit-card ${!huA.quarantine.passed||huA.lockboxCheck?.missingCount>0||huA.residueScore?.sourceResidueRisk>0.42?'is-warn':''}">
      <div class="row between">
        <strong>Real Hush 5-Engine Counter-Reconstruction Audit (vs. Reference #1)</strong>
        <span class="risk-pill ${huA.residueScore?.status==='detached'?'low':'high'}">RESIDUE: ${h(huA.residueScore?.status||'n/a')} (${huA.residueScore?.sourceResidueRisk??'—'})</span>
      </div>
      <div class="kpi-strip" style="margin:6px 0">
        <div class="kpi ${huA.residueScore?.sourceResidueRisk>0.42?'is-warn':'is-ok'}"><small>Cadence Body Risk</small><strong>${huA.residueDetail?.metrics.cadenceBodyRisk??'—'}</strong></div>
        <div class="kpi"><small>Longest Copied Run</small><strong>${huA.residueDetail?.metrics.longestCopiedRun??0} w</strong></div>
        <div class="kpi"><small>Skeleton Similarity</small><strong>${huA.residueDetail?.metrics.sentenceSkeletonSimilarity??'—'}</strong></div>
        <div class="kpi ${huA.lockboxCheck?.missingCount?'is-warn':'is-ok'}"><small>Lockbox Preserved</small><strong>${huA.lockboxCheck?huA.lockboxCheck.preservedCount+'/'+huA.lockboxCheck.totalCount:'—'}</strong></div>
        <div class="kpi ${huA.quarantine.passed?'is-ok':'is-warn'}"><small>Catchphrase Quarantine</small><strong>${huA.quarantine.passed?'CLEAN':huA.quarantine.flags.length+' FLAG'}</strong></div>
        <div class="kpi"><small>AI Baseline Dist</small><strong>${huA.vectorHighlights.genericAiBaselineDistance}</strong></div>
      </div>
      <p><b>Substrate Policy:</b> <code>${h(huA.substrate.state)}</code> (${h(huA.policy.authorshipClass)})
      ${huA.quarantine.flags.length?` · <b>Quarantined Phrases:</b> ${huA.quarantine.flags.map(fl=>'<code>'+h(fl.value)+'</code>').join(', ')}`:''}
      ${huA.lockboxCheck?.missing?.length?` · <b>Dropped Protected Literals:</b> ${huA.lockboxCheck.missing.slice(0,6).map(m=>'<code>'+h(m.literal)+'</code>').join(', ')}`:''}</p>
    </div>`:''}

    ${aacpResult?`<div class="audit-card ${aacpResult.exposureLevel==='HIGH'?'is-warn':''}" id="aacpReport">
      <div class="row between">
        <span class="risk-pill ${aacpResult.exposureLevel==='HIGH'?'high':aacpResult.exposureLevel==='UNLINKED_WITHIN_VOCABULARY'?'low':''}">STRUCTURAL EXPOSURE: ${h(aacpResult.exposureLevel)}</span>
        <small>Top Route: ${aacpResult.topRouteParents.length?h(aacpResult.topRouteParents.join(' + ')):'Independent Convergence'} (score ${aacpResult.topScore}, Δ=${aacpResult.attributionMargin})</small>
      </div>
      ${aacpResult.leakingMotifs.length?`<p><b>Surviving Non-Boilerplate Structural Signatures (${aacpResult.leakingMotifs.length}):</b> ${aacpResult.leakingMotifs.slice(0,10).map(m=>'<code>'+h(m.motif)+'</code>').join(' · ')}</p>`:'<p>Zero surviving rare structural signatures detected within this vocabulary.</p>'}
      ${aacpResult.matchedClauses.length?table(['#','Matched Source','Score','Surviving Rare Motifs'],aacpResult.matchedClauses.map(c=>[c.clauseIndex,c.matchedDoc,c.score,c.uncommonMotifs.slice(0,4).join(', ')])):''}
    </div>`:''}

    ${promptLeak?`<div class="audit-card nowrap-meta">
      <div class="row between"><strong>Prompt-to-Output Structural Overlap Matrix</strong><span class="risk-pill ${promptLeak.maxRisk>=0.45?'high':'low'}">${h(promptLeak.verdict)}</span></div>
      ${table(['Reference Specimen','Risk','3-Gram J','Lexical %','Shared 3-Grams','Longest Verbatim (≥4w)','Formula Matches'],promptLeak.perSource.map(s=>[
        s.title,
        s.riskScore,
        s.jaccard3,
        (s.lexicalOverlap*100).toFixed(0)+'%',
        s.sharedTrigramCount,
        s.longestVerbatimSpan||'—',
        s.sharedFormulas.join(', ')||'—',
      ]))}
    </div>`:''}
  </div>`
}

function wireCounterReconStressSection(){
  const nonCtrl=docs.filter(d=>!d.control)
  const ctrls=docs.filter(d=>d.control)
  if($('#aacpDraft'))$('#aacpDraft').oninput=e=>{aacpText=e.target.value}
  on('#runAacp',async()=>{
    aacpText=$('#aacpDraft').value
    check(nonCtrl.length>0,'Load or add at least one non-control specimen in the locker first')
    aacpResult=await redactionStressTest(nonCtrl,aacpText,ctrls)
    draw('#runAacp');notice('Counter-Recon & Hush audit complete: '+aacpResult.exposureLevel)
  })
  on('#pullSelected',()=>{
    const d=docs[selectedDocIdx]??docs[0]
    if(d){aacpText=d.text;aacpResult=null;draw('#aacpDraft')}
  })
  on('#sendToTextDuel',()=>{
    const srcDoc=nonCtrl[0]
    if(srcDoc){
      textDuel.prefillFromCaseDesk({title:srcDoc.title,secret:srcDoc.text,clue:$('#aacpDraft')?.value||aacpText})
      page='exchange';exchTab='textduel';draw();notice('Piped source & candidate into Blind Salon Text/LLM Duel')
    }
  })
}

let ladder=[10,12,15].map(t=>({event:[0,1],pds:[7,8],ire:[5,6],sense:[1,2],model:[2,3],op:[3,3],inst:[5,6],faithful:[t,null],pub:null,observation:[t,t],closure:.4,variance:.1,influence:.5,window:t-9,condition:'A'}))
const span=a=>a?a[0]+'…'+(a[1]??'open'):'unknown'
const status=b=>b==null?'unknown':b?'present':'absent'
let cohort=[{id:'a',lo:1,hi:3,cause:'closure'},{id:'b',lo:2,hi:4,cause:'registration'},
  {id:'c',lo:3,hi:null},{id:'d',lo:0,hi:null,missing:true},{id:'e',lo:4,hi:4,cause:'registration'}]

function renderRuptureLens(){
  const history=eventHistory(cohort),changes=breaks(ladder),r=trajectory(ladder)
  const last=r.at(-1)
  const verdict=!last?'Awaiting Evidence'
    :last.persistence==='candidate'?`Persistence Candidate (Run = ${last.run})`
    :last.persistence==='interrupted'?`Interrupted Sequence (Run = ${last.run})`
    :last.persistence==='absent'?'Ordinary Delay · Closure Intact'
    :`Rupture Trajectory (${last.persistence})`

  const s5Key=JSON.stringify(r.map(x=>[x.rupture,x.beacon,x.zone,x.run]))+'|'+JSON.stringify(stage5Opts)
  hydrateAsync(stage5Cache,s5Key,()=>runCaseStage5Forecast(r,stage5Opts),()=>page==='desk'&&deskTab==='rupture')
  const st5=stage5Cache.data

  const activeDigest=(docs[selectedDocIdx]??docs[0])?.digest||'ab12f0'
  const hcKey=activeDigest.slice(0,8)+'|'+harborCorrupt.join(',')
  hydrateAsync(harborCellCache,hcKey,()=>buildAndAuditHarborCell(activeDigest,{corruptNodes:harborCorrupt}),()=>page==='desk'&&deskTab==='rupture')
  const hc=harborCellCache.data

  const sampleTxt=aacpText.trim()||(docs[selectedDocIdx]??docs[0])?.text||''
  const activeDoc=docs[selectedDocIdx]??docs[0]
  const prov=activeDoc?decodeTD613Provenance(activeDoc.text):null
  const haRoute=runHarborApertureRouting(r,sampleTxt,{chi:stage5Opts.chi})
  const dualBeacon=runDualReceiverBeaconAudit(r,beaconOpts)
  const disTensor=evaluateDisagreementTensor(tensorOpts)
  hydrateAsync(ruptureLoomCache,'loom_v21',()=>runFrozenRuptureAndLoomSuite(),()=>page==='desk'&&(deskTab==='lineage'||deskTab==='rupture'))
  const rl=ruptureLoomCache.data

  return `<small>1C · Timing Clocks, Dual-Receiver Rupture Beacon, Safe Harbor Routing &amp; Custody Shares</small>
    <div class="row between">
      <h2>${h(verdict)}</h2>
      <div class="row">
        ${docs.filter(d=>!d.control).length?'<button id="syncClocks" class="primary mini-btn">Sync Timeline From Case Locker</button>':''}
        <button id="delay" class="mini-btn">Test Ordinary Delay (Closure=1)</button>
        <button id="broken" class="mini-btn">Test Receiver Alternation</button>
        <button id="regime" class="mini-btn">Simulate Regime Break</button>
        <button id="clockExport" class="mini-btn">Export JSON</button>
      </div>
    </div>
    <p style="font-size:14px">Distinguish ordinary bureaucratic delay from an unresolved break (rupture), model whether protective allies or institutional recapture arrive first, split witness digests into tamper-evident shares, and lock pre-transform authorship seals.</p>

    <div class="audit-card"><p><b>Clock Law:</b> <b>Π = inst − op</b> (internal lag) · <b>NLF = ire − pds</b> (independent public detection lag — never substituted for Π) · <b>Rupture</b> requires finite operation AND incomplete closure (<code>closure &lt; 1</code>), never delay alone.</p></div>

    ${table(['Obs','Π','NLF','Faith Gap','Rupture','High-Π Zone','Beacon','Run'],r.map(t=>[span(t.observedAt),span(t.pi),span(t.nlf),span(t.faithGap),status(t.rupture),status(t.zone),status(t.beacon),t.run]))}
    ${r.some(t=>t.opposite)?'<aside>Opposite Π vs NLF signs detected: verify when public detection crossed threshold versus internal operation timing.</aside>':''}

    <div class="row">
      <label>Op hour<input id="cOp" type="number" value="3" style="width:92px"></label>
      <label>Inst reg<input id="cInst" type="number" value="10" style="width:92px"></label>
      <label>Closure (0–1)<input id="cClos" type="number" step="0.05" min="0" max="1" value="0.4" style="width:105px"></label>
      <label>Obs hour<input id="cObs" type="number" value="${Math.round((ladder.at(-1)?.observation[1]??15)+2)}" style="width:92px"></label>
      <button id="addRow" class="mini-btn" style="align-self:end;margin-bottom:10px">+ Append Row</button>
    </div>

    <div class="spread" style="margin-top:16px">
      <section class="audit-card" style="margin:0">
        <div class="row between"><small>Safe Harbor &amp; Aperture Routing Engine (${h(haRoute.apertureVersion)})</small><span class="risk-pill ${haRoute.decision==='passage'?'low':haRoute.decision==='criticality'?'high':''}">${h(haRoute.decision.toUpperCase())} → ${h(haRoute.harborFunction)}</span></div>
        <h3>Safe Harbor &amp; Aperture Routing</h3>
        <p style="font-size:13px">Recommends a protective routing posture (<code>mirror.off</code>, <code>receipt.capture</code>, or <code>provenance.seal</code>) based on timing pressure and recapture risk.</p>
        <div class="kpi-strip" style="margin:6px 0">
          <div class="kpi"><small>Harbor Mode</small><strong>${h(haRoute.harborFunction)}</strong></div>
          <div class="kpi ${haRoute.apertureContext.recaptureRisk>=0.52?'is-warn':'is-ok'}"><small>Recapture Risk</small><strong>${fmt(haRoute.apertureContext.recaptureRisk)}</strong></div>
          <div class="kpi"><small>Witness Load</small><strong>${fmt(haRoute.ledgerRow.witness_load)}</strong></div>
          <div class="kpi is-ok"><small>Group Reuse Gain</small><strong>+${fmt(haRoute.ledgerRow.reuse_gain)}</strong></div>
        </div>
        <p><b>Mode Class:</b> ${h(haRoute.harborSpec.mode_class)} · <b>Justice Deficit:</b> ${fmt(haRoute.ledgerRow.justice_deficit)} · <b>Counter-Recognition Required:</b> ${haRoute.apertureContext.counterRecognitionRequired?'YES':'No'} · <b>Generative Passage Blocked:</b> ${haRoute.apertureContext.generativePassageBlocked?'YES':'No'} · <b>Archive:</b> <code>${h(haRoute.ledgerRow.effective_archive)}</code></p>
        <details><summary>Aperture 5 Harm Indicators &amp; 6 Survival Capacities</summary>
          <p><b>5 Harm Indicators:</b> ${disTensor.fiveHarmIndicators.join(' · ')}</p>
          <p><b>6 Survival Capacities:</b> ${disTensor.sixSurvivalCapacities.join(' · ')}</p>
        </details>
      </section>

      <section class="audit-card" style="margin:0">
        <div class="row between"><small>Dual-Receiver Arrival Race (Paper II · Rupture as Beacon)</small><span class="risk-pill ${dualBeacon.regime==='MORPHEUS_WINDOW_FAVORABLE'?'low':dualBeacon.regime==='PRCSA_RECAPTURE_DOMINANT'?'high':''}">${h(dualBeacon.regime)}</span></div>
        <h3>${reg('Protective Allies vs. Institutional Recapture','Morpheus Allies vs. PRCS-A Recapture (Π vs Π*)')} ${bridgeBtn('rupture_beacon')}</h3>
        <p style="font-size:13px">Move the arrival-rate sliders to model whether protective allies (Morpheus) or institutional recapture (PRCS-A) reach an open signal first.</p>
        <div class="row">
          <label>Morpheus λ_M (${beaconOpts.morpheusRate})<input id="bMorph" type="range" min="0.05" max="0.9" step="0.05" value="${beaconOpts.morpheusRate}" style="width:120px"></label>
          <label>PRCS-A λ_P (${beaconOpts.prcsaRate})<input id="bPrcsa" type="range" min="0.05" max="0.9" step="0.05" value="${beaconOpts.prcsaRate}" style="width:120px"></label>
          <label>Π* (${beaconOpts.piStar}h)<input id="bPiStar" type="number" step="0.5" min="1" max="24" value="${beaconOpts.piStar}" style="width:76px"></label>
        </div>
        <div class="kpi-strip" style="margin:6px 0">
          <div class="kpi is-ok"><small>P(Morpheus First)</small><strong>${(dualBeacon.probabilities.pMorpheusFirst*100).toFixed(1)}%</strong></div>
          <div class="kpi is-warn"><small>P(PRCS-A Recapture)</small><strong>${(dualBeacon.probabilities.pPrcsaFirst*100).toFixed(1)}%</strong></div>
          <div class="kpi"><small>Observed Π vs Π*</small><strong>${dualBeacon.observedPi??'—'} / ${dualBeacon.piStar}h</strong></div>
          <div class="kpi"><small>Non-Equiv Witness</small><strong>${dualBeacon.flags.nonEquivalenceWitness?'SEPARATED':'Aligned'}</strong></div>
        </div>
        <p><b>Three-Coordinate Separation:</b> Rupture=${dualBeacon.flags.hasRupture?'YES':'No'} · Beacon=${dualBeacon.flags.hasBeacon?'YES':'No'} · High-Π Zone=${dualBeacon.flags.hasHighPiZone?'YES':'No'}. Finite-horizon (T=${beaconOpts.horizonT}h): Morpheus ${(dualBeacon.probabilities.pMorpheusWithinT*100).toFixed(1)}% vs Recapture ${(dualBeacon.probabilities.pPrcsaWithinT*100).toFixed(1)}% vs Unresolved ${(dualBeacon.probabilities.pUnresolvedWithinT*100).toFixed(1)}%.</p>
      </section>
    </div>

    <div class="audit-card ${disTensor.classification==='COVER_UP_LEDGER'||disTensor.classification==='ONTOLOGICAL_TEAR'?'is-warn':''}">
      <div class="row between"><strong>${reg('Record vs. Testimony vs. Behavior Check','Evaluator-Disagreement Tensor · (Official Record, Lived Testimony, Observed Behavior)')} ${bridgeBtn('disagreement_tensor')}</strong>
      <span class="risk-pill ${disTensor.classification==='COHERENT_ALIGNMENT'?'low':'high'}">${h(disTensor.classification)} (‖D‖=${disTensor.frobeniusNorm})</span></div>
      <p style="font-size:13px">Move the three sliders to compare what an official record claims against lived testimony and actual behavior—separating a Cover-Up Ledger from an Ontological Tear.</p>
      <div class="row">
        <label>Record Closure (${tensorOpts.recordClosure})<input id="tRec" type="range" min="0" max="1" step="0.05" value="${tensorOpts.recordClosure}" style="width:130px"></label>
        <label>Testimony Openness (${tensorOpts.testimonyOpen})<input id="tTest" type="range" min="0" max="1" step="0.05" value="${tensorOpts.testimonyOpen}" style="width:130px"></label>
        <label>Behavior Divergence (${tensorOpts.behaviorDivergence})<input id="tBeh" type="range" min="0" max="1" step="0.05" value="${tensorOpts.behaviorDivergence}" style="width:130px"></label>
      </div>
      <p><b>Pairwise Disagreements:</b> Record↔Testimony=${disTensor.pairwiseDisagreement.recordVsTestimony} · Record↔Behavior=${disTensor.pairwiseDisagreement.recordVsBehavior} · Testimony↔Behavior=${disTensor.pairwiseDisagreement.testimonyVsBehavior}. ${h(disTensor.interpretation)}</p>
    </div>

    <div class="lined">
      <small>Stage-5 Survival &amp; Harbor Advantage (Δ_Morpheus = H_E − R_c · Plane 4)</small>
      <h3>Four Non-Fungible Survival Coordinates (Synthetic ODE + Monte Carlo)</h3>
      <p style="font-size:13px">Toggle pre-commitments and recapture pressure to track four separate outcomes: whether words circulate, keep their meaning, remain provably authored, and earn social recognition.</p>
      <div class="row">
        <label class="row"><input type="checkbox" id="s5Sac" ${stage5Opts.preCommittedSAC?'checked':''}>Pre-Committed SAC</label>
        <label class="row"><input type="checkbox" id="s5Flip" ${stage5Opts.flipOnS3?'checked':''}>S3 Flip Protocol</label>
        <label class="row"><input type="checkbox" id="s5Dual" ${stage5Opts.dualTriggerCorroboration?'checked':''}>Dual-Trigger Corroboration</label>
        <label>Recapture χ (${stage5Opts.chi})<input id="s5Chi" type="range" min="0" max="0.95" step="0.05" value="${stage5Opts.chi}" style="width:150px"></label>
      </div>
      ${st5?`<div class="kpi-strip">
        <div class="kpi ${st5.harbor.preventive_preservation.delta_morpheus>0?'is-ok':'is-warn'}"><small>Δ_Morpheus (H_E − R_c)</small><strong>${fmt(st5.harbor.preventive_preservation.delta_morpheus)}</strong></div>
        <div class="kpi"><small>Propositional Survival</small><strong>${(st5.stage5.four_non_fungible_coordinates.propositional_circulation*100).toFixed(1)}%</strong></div>
        <div class="kpi"><small>Semantic Fidelity</small><strong>${(st5.stage5.four_non_fungible_coordinates.semantic_causal_fidelity*100).toFixed(1)}%</strong></div>
        <div class="kpi"><small>Crypto Contestability</small><strong>${(st5.stage5.four_non_fungible_coordinates.cryptographic_contestability*100).toFixed(1)}%</strong></div>
        <div class="kpi ${st5.stage5.four_non_fungible_coordinates.institutional_social_recognition<0.5?'is-warn':'is-ok'}"><small>Social Recognition</small><strong>${(st5.stage5.four_non_fungible_coordinates.institutional_social_recognition*100).toFixed(1)}%</strong></div>
      </div>
      <p><b>Harbor Coordinate:</b> H_E = ${fmt(st5.harbor.historical_aperture_emergency_predicate.H_E)}, R_c = ${fmt(st5.harbor.historical_aperture_emergency_predicate.R_c)} · Preventive Preservation: <b>${st5.harbor.preventive_preservation.recommended?'RECOMMENDED':'Hold'}</b> · Emergency Escalation: <b>${st5.harbor.emergency_escalation.recommended?'RECOMMENDED':'Standby'}</b> · Human Authorization: <b>${h(st5.harbor.human_authorization.status)}</b>. (ODE vs MC max diff: ${fmt(st5.stage5.ode_vs_mc_max_diff)}; parameter-dependent synthetic model.)</p>`
      :'<p>Computing Stage-5 Markov ODE &amp; Monte Carlo trajectories…</p>'}
    </div>

    <div class="lined">
      <small>Plane 4 · U₃,₆ over F₂₅₇ Bounded-Distance Threshold Harbor Cell</small>
      <h3>${reg('Split Witness Into 6 Tamper-Evident Shares','Split Witness Into 6 Tamper-Evident Shares (U₃,₆ over F₂₅₇)')} ${bridgeBtn('harbor_cell_u36')}</h3>
      ${hc?`<p>Seeded from active specimen digest (${h(hc.secretSource)}). Any 3 clean shares recover the secret; <b>1 corrupted share</b> is auto-corrected and pinpointed; <b>2 corrupted shares</b> fail closed (<code>HOLD</code>) with 0% false framing.</p>
      <div class="share-grid">
        ${hc.deliveredShares.map((val,idx)=>{
          const bad=hc.corruptedNodes.includes(idx)
          return `<button class="share-cell ${bad?'is-bad':''}" data-corrupt="${idx}"><small>Node ${idx+1}</small><strong>${val}</strong><small>${bad?'CORRUPTED':'CLEAN'}</small></button>`
        }).join('')}
      </div>
      <div class="audit-card ${hc.decoded.status==='MULTI_ERROR_DETECTED_HOLD'?'is-warn':''}">
        <span class="risk-pill ${hc.decoded.status==='CLEAN_RECOVERED'?'low':hc.decoded.status==='MULTI_ERROR_DETECTED_HOLD'?'high':''}">${h(hc.decoded.status)}</span>
        <p><b>Agreeing Triples:</b> ${hc.decoded.max_agreeing_triples} / ${hc.decoded.total_triples} · <b>Recovered Byte:</b> ${hc.decoded.recovered_secret===null?'WITHHELD (HOLD)':hc.decoded.recovered_secret} · <b>Pinpointed Corrupt Node:</b> ${hc.decoded.identified_corrupted_node===null?'None / Refused':('Node '+(hc.decoded.identified_corrupted_node+1))}</p>
        ${hc.decoded.beyond_bounded_distance_warning?`<p>${h(hc.decoded.beyond_bounded_distance_warning)}</p>`:''}
        <p style="font-size:12px"><b>Honest Bounded-Distance Ceiling Witness:</b> Under coordinated 4-liar + 1-collision forgery, decoder recovers wrong value (${hc.ceilingBreak.four_liar_plus_one_recovered_wrong_secret} ≠ ${hc.ceilingBreak.true_secret}) — proving U₃,₆ guarantees 1-error correction &amp; 2-error HOLD, never general multi-liar immunity.</p>
      </div>`:'<p>Compiling U₃,₆ Harbor Cell…</p>'}
    </div>

    <div class="lined">
      <small>Censored Cohort Bounds · ${history.missing} missing · ${history.converged?'converged':'limit'}</small>
      <h3>First-Transition Incidence &amp; Manski Worst-Case Bounds</h3>
      ${(()=>{const prob=n=>n==null||Number.isNaN(n)?'—':Math.abs(n)<1e-8?'0':fmt(n);return table(['Hour','EM Estimate','Worst-Case Range','Closure','Registration'],history.curve.map(c=>[c.time,prob(c.all.fraction),c.all.bounds.map(prob).join(' – '),prob(c.causes.closure.fraction),prob(c.causes.registration.fraction)]))})()}
      <details><summary>Advanced: Edit / Import CSV or JSONL (Ladder &amp; Cohort)</summary>
        <label>Observation Ladder (JSONL or CSV)<textarea id="ladder" rows="7">${h(ladder.map(row=>JSON.stringify(row)).join('\n'))}</textarea></label>
        <button id="runClock" class="mini-btn">Apply Ladder</button>
        <label>Independent Cohort (JSONL or CSV: id,lo,hi,cause,missing)<textarea id="cohort" rows="6">${h(cohort.map(v=>JSON.stringify(v)).join('\n'))}</textarea></label>
        <button id="estimate" class="mini-btn">Re-estimate Cohort Bounds</button>
        ${more('Exact Permutation Regime-Break Tests',changes)}
      </details>
    </div>

    ${rl?`<div class="audit-card" style="margin-top:14px">
      <div class="row between"><strong>Frozen V2.1 · 8-Class Controlled Rupture Discrimination (Zero External Rupture Attribution)</strong>
      <span class="risk-pill ${rl.ruptureSuite.passed?'low':'high'}">${rl.ruptureSuite.passed_count} / ${rl.ruptureSuite.total_count} CLASSES DISCRIMINATED</span></div>
      <p style="font-size:13px">Tests whether sudden signal jumps are genuine breaks versus ordinary noise, schema changes, or gradual drift—never jumping to unverified external attribution.</p>
      ${table(['#','Expected Class','Classified As','Match','Substrate'],(rl.ruptureSuite.cases||[]).slice(0,8).map((c,i)=>[i+1,c.expected||'—',c.observed||'—',c.matched?'MATCH':'MISS',c.substrate||'synthetic']))}
    </div>`:''}

    <div class="audit-card" style="margin-top:14px">
      <div class="row between">
        <strong>Safe Harbor Provenance Attestation &amp; Pre-Transform Authorship Lock</strong>
        ${activeDoc?'<button id="lockPreTransform" class="primary mini-btn">Lock Active Specimen (Salted NFC-LF SHA-256 + SAC)</button>':''}
      </div>
      <p style="font-size:13px">Lock a cryptographic seal to your raw human draft <em>before</em> any masking or AI rewriting so you can later prove original authorship without exposing private notes early.</p>
      ${prov&&prov.present?`<p><span class="risk-pill ${prov.status==='VERIFIED_TD613_ATTESTATION'?'low':prov.status==='MISMATCH_HOLD'?'high':''}">${h(prov.status)}</span> · <b>PUA (U+10D613):</b> ${prov.puaGlyphCount?prov.puaGlyphCount+' glyph(s)':'None'} · <b>Mode:</b> <code>${h(prov.schemaFamily)} / ${h(prov.cpfgMode)}</code> · <b>Khona‌lit-po (U+200C):</b> ${prov.khonaCount} · ${prov.shis.length?prov.shis.map(s=>`<code>${h(s.shi)}</code> (entrant <code>${h(s.entrantSuffix)}</code>${s.isSyntheticPlaceholder?' · synthetic fixture':''})`).join(', '):'No SHI#'}</p>`:'<p>Select a TD613-attested specimen to inspect its Safe Harbor PUA/SAC/SHI# binding, or lock any raw human antecedent below before Hush/perturbation transformation.</p>'}
      ${preLock?`<p><b>Locked:</b> <code>${h(preLock.publicSeal.title)}</code> · <b>Public Seal SHA-256:</b> <code>${h(preLock.publicSeal.saltedCommitmentSha256.slice(0,20))}…</code> · <b>SAC:</b> <code>${h(preLock.publicSeal.sacToken)}</code></p>
      <div class="row"><button id="verifyStage3" class="mini-btn">Verify Stage-3 Reveal Proof</button><button id="exportStage3" class="mini-btn">Export Stage-3 Reveal Proof JSON</button></div>
      ${preLockVerify?`<p><span class="risk-pill ${preLockVerify.verified?'low':'high'}">${h(preLockVerify.standing)}</span> · NFC-LF SHA-256: <code>${h(preLockVerify.rawNfcLfSha256.slice(0,20))}…</code></p>`:''}`:''}
    </div>`
}

function wireRuptureLens(){
  on('#syncClocks',()=>{ladder=editionsToClockLadder(docs.filter(d=>!d.control));draw();notice('Synced dated timeline from Case Locker specimens')})
  on('#addRow',()=>{
    const o=+$('#cOp').value,ins=+$('#cInst').value,cl=+$('#cClos').value,ob=+$('#cObs').value
    const row={event:[o,o],pds:[o+1,o+1],ire:[ins,ins],op:[o,o],inst:[ins,ins],faithful:[ob,null],observation:[ob,ob],closure:cl,variance:0.1,influence:0.5,window:Math.max(1,ob-o),condition:ladder.at(-1)?.condition??'A'}
    const next=[...ladder,row];trajectory(next);ladder=next;draw()
  })
  on('#delay',()=>{ladder=ladder.map(row=>({...row,inst:[8,9],closure:1,faithful:[8,9]}));draw()})
  on('#broken',()=>{ladder=ladder.map((row,j)=>({...row,closure:.4,faithful:null,condition:j%2?'B':'A'}));draw()})
  on('#regime',()=>{ladder=range(10).map(i=>({...ladder[0],condition:'fixed',missing:false,op:[2,2],observation:[12+i,12+i],closure:i<5?1:.3}));draw()})
  on('#clockExport',()=>save('Recon_Salon_Clocks',{ladder,trajectory:trajectory(ladder),changes:breaks(ladder),cohort,history:eventHistory(cohort),stage5:stage5Cache.data}))
  on('#runClock',()=>{const a=parseFlexibleRecords($('#ladder').value);trajectory(a);ladder=a;draw()})
  on('#estimate',()=>{const data=parseFlexibleRecords($('#cohort').value);eventHistory(data);cohort=data;draw()})
  if($('#s5Sac'))$('#s5Sac').onchange=e=>{stage5Opts.preCommittedSAC=e.target.checked;draw()}
  if($('#s5Flip'))$('#s5Flip').onchange=e=>{stage5Opts.flipOnS3=e.target.checked;draw()}
  if($('#s5Dual'))$('#s5Dual').onchange=e=>{stage5Opts.dualTriggerCorroboration=e.target.checked;draw()}
  if($('#s5Chi'))$('#s5Chi').oninput=e=>{stage5Opts.chi=+e.target.value;draw('#s5Chi')}
  if($('#bMorph'))$('#bMorph').oninput=e=>{beaconOpts.morpheusRate=+e.target.value;draw('#bMorph')}
  if($('#bPrcsa'))$('#bPrcsa').oninput=e=>{beaconOpts.prcsaRate=+e.target.value;draw('#bPrcsa')}
  if($('#bPiStar'))$('#bPiStar').onchange=e=>{beaconOpts.piStar=+e.target.value;draw('#bPiStar')}
  if($('#tRec'))$('#tRec').oninput=e=>{tensorOpts.recordClosure=+e.target.value;draw('#tRec')}
  if($('#tTest'))$('#tTest').oninput=e=>{tensorOpts.testimonyOpen=+e.target.value;draw('#tTest')}
  if($('#tBeh'))$('#tBeh').oninput=e=>{tensorOpts.behaviorDivergence=+e.target.value;draw('#tBeh')}
  $$('[data-corrupt]').forEach(b=>b.onclick=()=>{
    const idx=+b.dataset.corrupt
    harborCorrupt=harborCorrupt.includes(idx)?harborCorrupt.filter(x=>x!==idx):[...harborCorrupt,idx]
    draw()
  })
  on('#lockPreTransform',async()=>{
    const d=docs[selectedDocIdx]??docs[0]
    if(!d)return
    preLock=await lockHumanAuthorshipAntecedent({title:d.title,rawText:d.text})
    preLockVerify=null
    draw();notice('Locked pre-transform salted NFC-LF SHA-256 + SAC authorship seal')
  })
  on('#verifyStage3',async()=>{
    preLockVerify=await verifyStage3RevealProof(preLock.publicSeal,preLock.privateRevealProof)
    draw();notice('Stage-3 reveal proof verified locally: '+preLockVerify.standing)
  })
  on('#exportStage3',()=>save('Recon_Salon_Stage3_Reveal_Proof',preLock))
}

let bias=.5,budget=2,mask=7,estateTitle='Default 4-Feature Correlation Assay (x₀..x₃)'
let estate={training:challengeRows(),held:challengeRows(32)},limit=2

function renderFirewallLens(){
  const nonCtrl=docs.filter(d=>!d.control),ctrls=docs.filter(d=>d.control)
  const cand=aacpText.trim()||nonCtrl.at(-1)?.text||''
  if(nonCtrl.length>=2&&cand){
    const pKey=nonCtrl.map(d=>d.digest).join(',')+'|'+cand.slice(0,64)
    hydrateAsync(pinchCache,pKey,()=>runCasePinchAudit(nonCtrl,cand,ctrls,2),()=>page==='desk'&&deskTab==='firewall')
  }
  hydrateAsync(adjCache,adjPreset,()=>runSwordShieldAdjunctionAudit(adjPreset),()=>page==='desk'&&deskTab==='firewall')
  const pinch=pinchCache.data
  const adj=adjCache.data
  const menu=releaseSearch(estate.training,estate.held,limit)
  const f=frontier(bias,budget),r=f.rows[mask]

  return `<small>1D · Exposure Gaps, Cross-Surface De-Anonymization Pinch &amp; Counter-Recon</small>
    <h2>Release Firewall, Adjunction &amp; Cross-Surface Pinch</h2>
    <p style="font-size:14px">Test whether separate public disclosures accidentally intersect to pinpoint a single source, and stress-test your outgoing masked drafts against attribution before publishing.</p>

    <div class="audit-card ${adj&&!adj.exactDescent?'is-warn':''}">
      <div class="row between">
        <strong>${reg('Attacker Reach vs. Safe Interior','Attacker Reach vs. Safe Interior (Occupied-Fiber Sword–Shield Adjunction: ∃q ⊣ q* ⊣ ∀q)')} ${bridgeBtn('sword_shield')}</strong>
        <select id="adjPreset" aria-label="Adjunction Witness">${options([['G4_X_G5_PINCH','4-State G4×G5 Pinch (Δ ≠ ∅, Joint Fiber = 1)'],['EXACT_DESCENT','Exact Finite Descent (Δ = ∅)']],adjPreset)}</select>
      </div>
      <p style="font-size:13px">Switch the test scenario to compare what an observer can narrow down (<code>∃q</code>) against what remains safely indistinguishable (<code>∀q</code>), exposing the exact ambiguity gap (<code>Δ</code>).</p>
      ${adj?`<p><b>${h(adj.title)}</b> · Secret Predicate P = <code>{${adj.secretPredicate.join(', ')}}</code></p>
      <div class="kpi-strip" style="margin:6px 0">
        <div class="kpi"><small>Sword Union ∃q(P)</small><strong>{${adj.existsQ.join(', ')||'∅'}}</strong></div>
        <div class="kpi"><small>Shield Core ∀q(P)</small><strong>{${adj.forallQ.join(', ')||'∅'}}</strong></div>
        <div class="kpi ${adj.discrepancy.length?'is-warn':'is-ok'}"><small>FADT Gap Δ = ∃q \ ∀q</small><strong>{${adj.discrepancy.join(', ')||'∅'}}</strong></div>
        <div class="kpi ${adj.fourCoordinates.cardinality_multiplicity.min_positive_joint_fiber<2?'is-warn':'is-ok'}"><small>Min Joint Fiber |F_joint|</small><strong>${adj.fourCoordinates.cardinality_multiplicity.min_positive_joint_fiber}</strong></div>
      </div>
      ${table(['Bucket y','|q⁻¹(y)|','In P','∃q(P) Sword','∀q(P) Shield','FADT Discrepancy Δ'],adj.fiberTable.map(row=>[row.bucket,row.fiberSize,row.secretCount,row.inExistsQ?'Yes':'No',row.inForallQ?'Yes':'No',row.discrepancy?'COLLISION':'Exact']))}
      <p style="font-size:12px"><b>Plane 2 Four-Coordinate Separation:</b> Boolean Beck–Chevalley weakly Cartesian = <b>${adj.fourCoordinates.boolean_compatibility.is_weakly_cartesian?'TRUE':'FALSE'}</b> (categorical coherence coexists with collapsed joint-fiber multiplicity = <b>${adj.fourCoordinates.cardinality_multiplicity.min_positive_joint_fiber}</b>!) · Conditional entropy H(X|cA) = <b>${fmt(adj.fourCoordinates.probability_weighting.conditional_shannon_entropy_y1.cA)}</b> bits · NESS Pfaffian integrable = <b>${adj.fourCoordinates.acquisition_and_unfolding_cost.ness_finite_countermodel.pfaffian_c1_integrable?'Yes':'No (curl ≠ 0)'}</b>.</p>`:'<p>Computing Occupied-Fiber Sword–Shield Adjunction…</p>'}
    </div>

    ${nonCtrl.length>=2&&cand?`<div class="audit-card ${pinch?.pinchCollapse?'is-warn':''}">
      <div class="row between"><strong>${reg('Cross-Surface De-Anonymization Pinch Check','Plane 4 · Live Case Desk Longitudinal Pinch Audit (k = 2)')} ${bridgeBtn('pinch_collapse')}</strong>
      <span class="risk-pill ${pinch?.pinchCollapse?'high':'low'}">${pinch?(pinch.pinchCollapse?'PINCH COLLAPSE |F_joint| < 2':'JOINT FIBER |F_joint| = '+pinch.jointSize):'AUDITING…'}</span></div>
      ${pinch&&!pinch.empty?`<p>Tests whether individual structural signature surfaces appear marginally safe (≥ 2 docs match) while their joint cross-surface intersection collapses to a single identifiable source.</p>
      ${table(['Signature Surface','Marginal Matches','Marginal k≥2','Matched Docs'],pinch.marginalFibers.map(m=>[m.surface_id,m.marginal_size,m.passes_marginal_k?'Pass':'Collapse',m.members.join(' · ')]))}
      <p><b>Joint Pullback Intersection:</b> ${pinch.jointMembers.length?h(pinch.jointMembers.join(' · ')):'Empty (alibi incompatibility)'}</p>`:`<p>${h(pinch?.note||'Syncing active Case Desk candidate against reference documents…')}</p>`}
    </div>`:'<div class="audit-card"><p>Load ≥ 2 specimens into the Case Locker to run an automatic <b>Plane 4 Cross-Surface Longitudinal Pinch Audit</b> across structural signature families.</p></div>'}

    <div class="spread">
      <section><small>Cross-Surface XOR Pinch Explorer</small>
      <p style="font-size:13px">Check or uncheck channels below to see how two disclosures that look harmless on their own can combine to expose a protected bit.</p>
      ${['Channel A','Channel B','XOR Pinch (A ⊕ B ⊕ S)','Routed A ? B : Pinch','Routed A ? Pinch : B'].map((name,i)=>`<label class="row"><input type="checkbox" data-mask="${i}" ${bit(mask,i)?'checked':''}>${name}</label>`).join('')}
      <label>Secret Prior P(S = 1) · ${bias}<input type="range" id="bias" min=".1" max=".9" step=".1" value="${bias}"></label>
      <label>Attacker Query Budget · ${budget}<input type="range" id="budget" min="0" max="5" value="${budget}"></label>
      <h3>Exposure Metrics</h3>
      ${table(['Prior','Adaptive','Joint','Worst','Utility'],[[f.base,r.adaptive.success,r.joint,r.worst,r.util].map(fmt)])}
      ${more('Optimal Adaptive Attack Tree',r.adaptive)}</section>
      <section><h3>32 Release Policies (Utility vs. Leakage)</h3>
      <svg class="chart" viewBox="0 0 530 310" role="img" aria-label="Utility and leakage, selected policy in gold">
      <path d="M50 25V260H505" fill="none" stroke="#96b6ab"/>
      ${f.rows.map(a=>`<circle cx="${50+430*a.util}" cy="${260-420*a.gain}" r="${4+a.names.length}" fill="none" stroke="${f.pareto.includes(a)?'#98e6cf':'#db9584'}"/>`).join('')}
      <circle cx="${50+430*r.util}" cy="${260-420*r.gain}" r="13" stroke="#f5c47d" stroke-width="3" fill="none"/>
      <text x="14" y="23">+.5</text><text x="65" y="25">leakage gain ↑</text><text x="25" y="264">0</text><text x="245" y="290">utility →</text><text x="478" y="283">1</text></svg>
      ${table(['Minimal Secret-Leaking Sets','Leakage Gain'],f.minimal.map(a=>[a.names.join(' / '),fmt(a.gain)]))}</section>
    </div>

    <div class="lined">
      <div class="row between"><small>${h(estateTitle)} · ${menu.results.length} releases · ${menu.frontier.length} Pareto</small>
      <div class="row">
        <label class="row">Attacker Budget <select id="limit">${options(range(4).map(j=>[j,j]),limit)}</select></label>
        <button id="shift" class="mini-btn">Test Regime Reversal</button>
        <button id="resetMenu" class="mini-btn">Reset Default</button>
        <button id="saveMenu" class="mini-btn">Export Audit JSON</button>
      </div></div>
      <h3>Pareto Frontier (Held Prior Success: ${fmt(menu.baseline)})</h3>
      ${table(['Pareto Frontier Release','Train Use','Held Use','Held Leakage Gain','Worst Cell'],menu.results.filter(a=>menu.frontier.includes(a.name)).map(a=>[a.name,fmt(a.fit.use),fmt(a.held.use),fmt(a.held.gain),fmt(a.fit.worst)]))}
      <details><summary>Advanced: Edit Training &amp; Held-Out Rows (JSON)</summary>
        <textarea id="estate" rows="8">${h(JSON.stringify(estate))}</textarea>
        <button class="primary mini-btn" id="search">Run Custom Firewall Search</button>
      </details>
    </div>
    ${renderCounterReconStressSection()}`
}

function wireFirewallLens(){
  if($('#adjPreset'))$('#adjPreset').onchange=e=>{adjPreset=e.target.value;draw('#adjPreset')}
  on('#search',()=>{const data=JSON.parse($('#estate').value),n=+$('#limit').value;releaseSearch(data.training,data.held,n);estate=data;limit=n;estateTitle='Custom Release Dataset';draw('#search')})
  if($('#limit'))$('#limit').onchange=e=>{limit=+e.target.value;draw('#limit')}
  on('#shift',()=>{estate={training:challengeRows(),held:challengeRows(32).map(r=>({...r,hidden:1-r.hidden}))};estateTitle='Regime-Reversed Validation Control';draw('#shift')})
  on('#resetMenu',()=>{estate={training:challengeRows(),held:challengeRows(32)};estateTitle='Default 4-Feature Correlation Assay (x₀..x₃)';draw('#resetMenu')})
  on('#saveMenu',()=>save('Recon_Salon_Releases',{estate,limit,menu:releaseSearch(estate.training,estate.held,limit)}))
  $$('[data-mask]').forEach(b=>b.onchange=()=>{mask^=1<<+b.dataset.mask;draw('[data-mask="'+b.dataset.mask+'"]')})
  if($('#bias'))$('#bias').oninput=e=>{bias=+e.target.value;draw('#bias')}
  if($('#budget'))$('#budget').oninput=e=>{budget=+e.target.value;draw('#budget')}
  wireCounterReconStressSection()
}

function renderSightScopeSvg(vector=[],delta=[],opts={}){
  const w=720,hSvg=176,padL=26,padR=12,padT=24,padB=38
  const plotW=w-padL-padR,plotH=hSvg-padT-padB
  const n=SIGHT_COORDINATES.length||24
  const step=plotW/n,barW=Math.max(8,step-6)
  const isDiff=(opts.mode==='baseline'||opts.mode==='biometric')&&Array.isArray(opts.baselineVector)&&opts.baselineVector.length
  const mode=isDiff?opts.mode:'perturbation'
  const baseVec=isDiff?opts.baselineVector:[]
  const famColor={
    lexical_selection:'#70ceeb',syntax:'#71d4ba',cadence:'#f6bf74',
    punctuation:'#a3b8cc',orthography:'#d6a5ff',register:'#79d2a6',
    discourse:'#f2a65a',narrative_structure:'#ff805d',
    semantic_temporal_anchors:'#ffe08a',unicode_representational:'#8ecae6',
  }
  const bars=SIGHT_COORDINATES.map((c,i)=>{
    const v=Math.max(0,Math.min(1,Number(vector[i]||0)))
    const bv=isDiff?Math.max(0,Math.min(1,Number(baseVec[i]||0))):0
    const dv=isDiff?Math.abs(v-bv):Math.abs(Number(delta[i]||0))
    const x=padL+i*step+3
    const bh=Math.max(2,v*plotH)
    const y=padT+(plotH-bh)
    const by=padT+(plotH-Math.max(2,bv*plotH))
    const dh=Math.min(plotH,dv*plotH)
    const col=famColor[c.family]||'#71d4ba'
    const shortLbl=c.id.replace(/^[a-z]+_/,'').slice(0,5)
    return `<g class="bar-hit" data-coord-idx="${i}" role="button" tabindex="0" aria-label="Inspect coordinate ${h(c.id)}">
      <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" fill="${col}" opacity="0.80"/>
      ${isDiff
        ? `<line x1="${(x-1.5).toFixed(1)}" y1="${by.toFixed(1)}" x2="${(x+barW+1.5).toFixed(1)}" y2="${by.toFixed(1)}" stroke="#f6bf74" stroke-width="2.2"/>
           ${dv>0.01?`<rect x="${(x+barW*0.3).toFixed(1)}" y="${Math.min(y,by).toFixed(1)}" width="${(barW*0.4).toFixed(1)}" height="${Math.max(1.5,Math.abs(y-by)).toFixed(1)}" fill="#ff987d" opacity="0.85"/>`:''}`
        : `${dv>0.01?`<rect x="${(x+barW*0.25).toFixed(1)}" y="${(padT+plotH-dh).toFixed(1)}" width="${(barW*0.5).toFixed(1)}" height="${dh.toFixed(1)}" fill="#f6bf74" opacity="0.95"/>`:''}`}
      <text x="${(x+barW/2).toFixed(1)}" y="${(hSvg-14).toFixed(1)}" fill="#9bb2c2" font-size="8" font-family="monospace" text-anchor="middle" transform="rotate(-38 ${(x+barW/2).toFixed(1)} ${(hSvg-14).toFixed(1)})">${h(shortLbl)}</text>
      <title>${h(c.id)} (${h(c.family)}): target=${v.toFixed(3)}${isDiff?', ref='+bv.toFixed(3)+', |Δ|='+dv.toFixed(3):', |Δφ_T|='+dv.toFixed(3)} · Click bar to inspect</title>
    </g>`
  }).join('')
  const legendTxt=mode==='biometric'
    ? 'φ(target) vs. Voice Biometric μ_φ (gold = μ_φ · coral = |Δ| · click any bar)'
    : mode==='baseline'
      ? `φ(target) vs. ${String(opts.baselineTitle||'Top Baseline').slice(0,22)} (gold = φ(x) · coral = |Δ|)`
      : 'φ: X → ℝ²⁴ (colored = sight · gold = |Δφ_T| shift · click any bar)'
  return `<svg class="sight-scope" viewBox="0 0 ${w} ${hSvg}" role="img" aria-label="24-Coordinate Voice Biometric Sight-Scope spectrum">
    <line x1="${padL}" y1="${padT}" x2="${w-padR}" y2="${padT}" stroke="#1b3446" stroke-dasharray="3 3"/>
    <line x1="${padL}" y1="${padT+plotH/2}" x2="${w-padR}" y2="${padT+plotH/2}" stroke="#1b3446" stroke-dasharray="3 3"/>
    <line x1="${padL}" y1="${padT+plotH}" x2="${w-padR}" y2="${padT+plotH}" stroke="#3e6276"/>
    <text x="3" y="${padT+4}" fill="#7f9bab" font-size="8" font-family="monospace">1.0</text>
    <text x="3" y="${padT+plotH/2+3}" fill="#7f9bab" font-size="8" font-family="monospace">0.5</text>
    <text x="3" y="${padT+plotH+3}" fill="#7f9bab" font-size="8" font-family="monospace">0.0</text>
    <text x="${padL}" y="13" fill="#9bb2c2" font-size="9" font-family="monospace">${h(legendTxt)}</text>
    ${bars}
  </svg>`
}

function formatPsiVal(v){
  if(v===null||v===undefined)return '—'
  if(typeof v==='string'||typeof v==='number'||typeof v==='boolean')return String(v)
  if(Array.isArray(v))return v.map(x=>typeof x==='object'&&x!==null?formatPsiVal(x):String(x)).join(', ')
  return Object.entries(v).map(([k,val])=>`${k.replace(/_/g,' ')}: ${formatPsiVal(val)}`).join(' · ')
}

function shortReconVerdict(v){
  if(v==='AI_REWRITTEN_HUMAN_INPUT_DETECTED')return 'AI → HUMAN'
  if(v==='DIRECT_HUMAN_ORIGIN_LINKED')return 'HUMAN LINKED'
  if(v==='UNMEDIATED_HUMAN_SIGNAL_DETECTED')return 'DIRECT HUMAN'
  if(v==='RESIDUAL_HUMAN_STRUCTURE_DETECTED')return 'RESIDUAL HUMAN'
  return 'LOW SIGNAL'
}

function sightUtilityMean(u){
  if(!u)return 0
  return Number(((Number(u.operational_identifier_preservation??0)+Number(u.propositional_concept_preservation??0)+Number(u.polarity_preservation??0)+Number(u.human_actionability_readability??0))/4).toFixed(3))
}

function epClass(st){
  if(st==='INFERENTIALLY_RECOVERED')return 'inferred'
  if(st==='SET_VALUED_AMBIGUOUS')return 'ambiguous'
  if(st==='DIRECTLY_OBSERVED')return 'observed'
  return 'unresolved'
}

function renderFieldGlossary(){
  return `<details class="glossary-box" style="margin-top:10px"><summary>Plain-Language Field Glossary (What Every Lab Term Means)</summary>
    <div style="font-size:13px;display:grid;gap:6px;margin-top:8px">
      <p style="margin:0"><b>24D Sight-Setting (φ: X → ℝ²⁴):</b> A 24-feature fingerprint of sentence rhythm, wording, punctuation, and structure—plus a built-in warning when topic or genre mimics an author's voice.</p>
      <p style="margin:0"><b>Open-Candidate Ψ(X):</b> Reconstructing hidden facts from a text <em>without</em> peeking at a multiple-choice suspect list. Copying words already visible in the text earns <b>0 credit</b>.</p>
      <p style="margin:0"><b>Suture Tension (χ − J_rel):</b> Measures smooth AI polish (χ) minus surviving cause-and-effect links (J_rel). High polish with missing causality flags potential cover-up or laundering.</p>
      <p style="margin:0"><b>Barium Meal (1B):</b> A harmless, unique cause-and-effect detail planted in each copy of a briefing so a paraphrased leak still identifies which recipient leaked it.</p>
      <p style="margin:0"><b>Rupture Beacon &amp; Morpheus vs. PRCS-A (1C):</b> When an unresolved break stays open, its signal acts as a beacon—racing whether protective allies (Morpheus) or institutional recapture (PRCS-A) arrive first.</p>
      <p style="margin:0"><b>Pinch Collapse &amp; Tarjan SCC (1A / 1D):</b> <em>Pinch Collapse</em> warns when two separately safe clues intersect to uniquely expose one person (|F_joint| = 1). <em>Tarjan SCC</em> detects circular echo loops so copied rumors aren't double-counted as independent witnesses.</p>
      <p style="margin:0"><b>DEF-08 Separation:</b> Any draft reconstructed by an external AI stays quarantined as an unverified hypothesis—it is never silently promoted into Locker ground truth.</p>
      <p style="margin:0"><b>FADT / ICD-203 ACH / BYOK (2A–2C):</b> <em>FADT</em> tests whether hiding a variable or changing measurement order breaks a rule; <em>ACH</em> scores competing hypotheses against deception traps; <em>BYOK</em> lets you optionally plug in your own API key (RAM-only, never stored).</p>
    </div>
  </details>`
}

function renderPlainEnglishReadout(rc,topBase,pa,rb){
  const v=rc.reconstructionVerdict||''
  const lead=v==='AI_REWRITTEN_HUMAN_INPUT_DETECTED'
    ?`This text looks like an <b>AI-rewritten version of a human draft</b> under the <b>${h(rc.targetProfile.label.split('(')[0].trim())}</b> profile.`
    :v==='DIRECT_HUMAN_ORIGIN_LINKED'
      ?'This text reads like <b>direct, unmediated human writing</b> that matches a known baseline in your Locker.'
      :v==='UNMEDIATED_HUMAN_SIGNAL_DETECTED'
        ?'This text reads like <b>direct human writing</b> (no strong AI rewrite polish detected).'
        :v==='RESIDUAL_HUMAN_STRUCTURE_DETECTED'
          ?'<b>Residual human structure</b> survived inside this text even without obvious AI summary phrasing.'
          :'<b>Insufficient distinctive human signal</b> yet—paste a longer passage or add comparison drafts in the left Locker.'
  const linkSentence=topBase
    ?`Even after wording changes, it links most closely to <b>${h(topBase.title)}</b> (overall link <code>${topBase.linkScore}</code> · structural rhythm match <code>${topBase.sightCosine}</code> · causal structure kept <code>${Math.round(topBase.jRel*100)}%</code>${topBase.sharedFormulaCount?` · <b>${topBase.sharedFormulaCount}</b> variable-renamed formula match`:''}).`
    :'Add one or more suspected original drafts to the left Locker to test whether this text traces back to a specific source.'
  const infCount=rc.psiCounts?.INFERENTIALLY_RECOVERED??0
  const ambCount=rc.psiCounts?.SET_VALUED_AMBIGUOUS??0
  const psiSentence=`Without peeking at any suspect list, the open reconstructor deduced <b>${infCount}</b> hidden relation${infCount===1?'':'s'}${ambCount?` and flagged <b>${ambCount}</b> genuinely ambiguous slot${ambCount===1?'':'s'} honestly`:''} (surface echoes earn 0 credit).`
  const safetyNote=pa?.pinchCollapse
    ?' <b class="warn">Privacy warning:</b> multiple clues intersect here to single out one source (Pinch Collapse).'
    :rb?.rupturePresent
      ?` Timing note: the open disclosure window is active (recommended protective posture: <code>${h(rb.harborFunction)}</code>).`
      :''
  return `<div class="audit-card" id="plainReadout" style="border-left-color:var(--gold);margin-top:0">
    <strong>In Plain English (What These Scores Mean)</strong>
    <p style="font-size:14px;margin:2px 0">${lead} ${linkSentence} ${psiSentence}${safetyNote}</p>
  </div>`
}

function renderSightSettingReconLens(){
  const nonCtrl=docs.filter(d=>!d.control)
  const ctrls=docs.filter(d=>d.control)
  const isolatedBench=Boolean(openExpResult)
  const activeTarget=reconTargetText.trim()||(docs[selectedDocIdx]??docs[0])?.text||''
  let parsedSideB={}
  try{parsedSideB=JSON.parse(sideInfoJson||'{}')||{}}catch{parsedSideB={}}
  const rKey=[isolatedBench?'BENCH':'CASE',targetLlmId,targetModelExact,probeLlmMode,probeModelName,sightOpId,sideInfoJson.slice(0,80),activeTarget.slice(0,120),activeTarget.length,isolatedBench?'none':docs.map(d=>d.digest).join(',')].join('|')
  if(activeTarget){
    hydrateAsync(reconCache,rKey,()=>reconstructHumanTargetProfile({
      targetText:activeTarget,
      baselineDocs:isolatedBench?[]:nonCtrl,
      controlDocs:isolatedBench?[]:ctrls,
      allDocs:isolatedBench?[]:docs,
      targetLlmId,
      targetModelExact,
      probeLlmMode,
      probeModelName:probeLlmMode==='deterministic_local'?'Built-In Deterministic Engine':probeModelName,
      perturbationOpId:sightOpId,
      authorizedSideInfoB:parsedSideB,
      beaconOpts,
    }),()=>page==='desk'&&deskTab==='sight')
  }
  const rc=reconCache.data
  const targetOpts=Object.values(TARGET_LLM_PROFILES).map(p=>[p.id,p.label])
  const probeOpts=Object.values(PROBE_LLM_MODES).map(p=>[p.id,p.label])
  const opOpts=SIGHT_PERTURBATION_OPERATORS.map(o=>[o.id,`${o.label||o.id} (${(o.intended_families||[]).slice(0,2).join(', ')})`])
  const openExps=getOpenCandidateExperiments()
  const selTarget=TARGET_LLM_PROFILES[targetLlmId]||TARGET_LLM_PROFILES.unknown_mixed
  const selProbe=PROBE_LLM_MODES[probeLlmMode]||PROBE_LLM_MODES.deterministic_local
  const allCatalogModels=[...new Set(Object.values(TARGET_LLM_PROFILES).flatMap(p=>p.models||[]).filter(Boolean))]
  const targetPresetList=(selTarget.models&&selTarget.models.length?selTarget.models:allCatalogModels)
  const topBase=rc?.baselineRankings?.[0]||null
  const rb=rc?.ruptureBeaconStrip||null
  const pa=rc?.pinchAudit||null
  const ca=rc?.citogenesisAudit||null
  const bio=isolatedBench?compileCorpusBiometric():getActiveBiometric()
  const bioCentroidMatch=rc&&bio.specimenCount?computeWeighted24DSightSimilarity(rc.sightVector.vector,bio.meanVector,rc.targetProfile):null
  const synth=synthesizePrivateLlmCartridge({
    biometric:bio,
    reconProfile:rc,
    posture:cartridgePosture,
    targetLlmId,
    targetModelExact,
    recipientEngine:cartridgeRecipient,
    activeTargetText:activeTarget,
  })

  return `<small>Primary Instrument · Sight-Setting, Open Reconstruction Ψ(X) &amp; Beacon Targeting</small>
    <div class="row between">
      <h2>${reg('Voice Biometric, Open Reconstruction &amp; Private-LLM Synthesis','Sight-Setting (φ: X → ℝ²⁴), Open-Candidate Ψ(X) &amp; Biometric Transfer')}</h2>
      <div class="row">
        ${docs.length?'<button id="reconFromSel" class="mini-btn">Pull Active Corpus Item</button>':''}
        <button id="runSightCalib" class="mini-btn">${sightCalibBusy?'Calibrating…':'Calibrate Full 24D Sight-Setting'}</button>
        ${rc?'<button id="exportReconPacket" class="mini-btn">Export Recon Packet (.json)</button>':''}
        <button id="reconToLineage" class="mini-btn">Lineage &amp; Decoys →</button>
      </div>
    </div>

    ${docs.length===0&&!activeTarget?`<div class="audit-card" id="startHereCard">
      <strong>One Unobstructed Workbench — Turn Writing Samples Into an Operational Voice Biometric</strong>
      <p style="font-size:14px">Specimens entered on the left aren’t scanned for watermarks—they are <b>biometricized</b> into a live 24-feature structural &amp; causal profile you can use to test unknown AI-rewritten texts, check privacy pinches, or export straight into a private local LLM. Switch <b>Everyday | Research</b> anytime in the top bar, or click any <b>? Bridge</b> pill to inspect live formulas and cross-disciplinary analogies without leaving your workbench.</p>
      <div class="row" style="gap:8px;margin:4px 0">
        <button id="startSampleCase" class="primary mini-btn">Load Sample Case (Whistleblower + GPT-6 Leak)</button>
        ${bridgeBtn('biometric_cartridge','? How Biometric Synthesis Works')}
        ${bridgeBtn('sight_24d','? What 24D Sight Measures')}
      </div>
      ${renderFieldGlossary()}
    </div>`:renderFieldGlossary()}

    <div class="audit-card">
      <div class="row between">
        <strong>1. Choose the AI Model &amp; Analysis Settings (or keep defaults)</strong>
        <span class="risk-pill low">${h(selProbe.requiresNetwork?'DIRECT API / LOCALHOST':'ZERO-TELEMETRY LOCAL')}</span>
      </div>
      <datalist id="td613TargetModels">${targetPresetList.map(m=>`<option value="${h(m)}"></option>`).join('')}</datalist>
      <datalist id="td613ProbeModels">${allCatalogModels.map(m=>`<option value="${h(m)}"></option>`).join('')}</datalist>
      <div class="param-grid">
        <label>Which AI probably rewrote this text? (or Direct Human)
          <select id="reconTargetLlm">${options(targetOpts,targetLlmId)}</select>
          <input id="reconTargetExact" type="text" list="td613TargetModels" value="${h(targetModelExact)}" placeholder="Exact model ID (gpt-6.3-astra, claude-opus-5.5, gemini-4-neon, grok-4.7...)">
        </label>
        <label>How should Recon Salon analyze it?
          <select id="reconProbeLlm">${options(probeOpts,probeLlmMode)}</select>
          <small style="text-transform:none;letter-spacing:0;color:var(--muted)">${h(selProbe.description)}</small>
        </label>
        <label>Sensitivity Test — Perturbation Operator T (Δφ_T)
          <select id="reconSightOp">${options(opOpts,sightOpId)}</select>
          <small style="text-transform:none;letter-spacing:0;color:var(--muted)">Tests how much the 24-feature fingerprint shifts under a controlled rewrite.</small>
        </label>
      </div>
      ${selProbe.requiresNetwork?`<div class="row" style="margin-top:8px">
        <label style="flex:2 1 220px">${probeLlmMode==='gemini_byok'?'Gemini API Base URL':'Endpoint URL (OpenAI / Anthropic / Grok / DeepSeek / Ollama)'}<input id="reconEndpoint" type="url" value="${h(probeEndpoint)}"></label>
        <label style="flex:1 1 180px">Probe Model ID (any standard/frontier)<input id="reconModel" type="text" list="td613ProbeModels" value="${h(probeModelName)}"></label>
        <label style="flex:1 1 150px">API Key (RAM-only, optional for Ollama)<input id="reconApiKey" type="password" value="${h(probeApiKey)}" placeholder="API key..."></label>
      </div>`:probeLlmMode==='external_relay'?`<div class="row" style="margin-top:8px">
        <label style="flex:1 1 260px">External Probe Model Name (any model — autocomplete or custom)<input id="reconModel" type="text" list="td613ProbeModels" value="${h(probeModelName)}" placeholder="gpt-6.3-astra / claude-opus-5.5 / gemini-4-neon / grok-4.7 / qwen4-35b-a3b"></label>
      </div>`:''}
    </div>

    <label>2. Paste Any Public Post, Anonymous Leak, or AI-Rewritten Text
      <textarea id="reconTargetInput" rows="3" placeholder="Paste any public post, anonymous clue, or AI-rewritten text here — or click Test an AI-Rewritten Leak above...">${h(activeTarget)}</textarea>
    </label>
    <div class="row" style="gap:16px;align-items:flex-start">
      <details style="flex:1 1 280px"><summary>Optional: Authorized Side Constraints B (JSON for Conditional Ψ(X))</summary>
        <textarea id="reconSideB" rows="3" placeholder='{"known_domain":"hydraulics","conservation_law":true}'>${h(sideInfoJson)}</textarea>
        <button id="applySideB" class="mini-btn">Apply Side Info B &amp; Re-Run Ψ(X)</button>
      </details>
      <details style="flex:1 1 280px" ${openExpResult?'open':''}><summary>Verify Against Frozen V2.1 Synthetic Benchmark (Zero Candidate Pool)</summary>
        <div class="row" style="margin-top:6px">
          <select id="openExpSel" aria-label="Frozen V2.1 Synthetic Benchmark" style="flex:1 1 200px">${options([['','— Select OPEN-EXP-01..06 —'],...openExps.map(e=>[e.id,e.id])],openExpId)}</select>
          <button id="runOpenExpBtn" class="mini-btn">Run Benchmark</button>
        </div>
      </details>
    </div>

    ${openExpResult?`<div class="audit-card" style="margin-top:12px">
      <div class="row between">
        <strong>Frozen V2.1 Open-Candidate Benchmark · ${h(openExpResult.experiment.id)}</strong>
        <div class="row" style="gap:6px">
          <span class="risk-pill low">ISOLATED SYNTHETIC BENCHMARK · LOCKER PAUSED</span>
          <button id="exitOpenExp" class="mini-btn">Return to Case Locker</button>
        </div>
      </div>
      <div class="kpi-strip" style="margin:6px 0">
        <div class="kpi is-ok"><small>Inferential Recovery</small><strong>${openExpResult.evaluation.supported_inferential_recovery_rate!==null?(openExpResult.evaluation.supported_inferential_recovery_rate*100).toFixed(0)+'%':'N/A'}</strong></div>
        <div class="kpi"><small>Set-Valued Coverage</small><strong>${openExpResult.evaluation.set_valued_coverage_rate!==null?(openExpResult.evaluation.set_valued_coverage_rate*100).toFixed(0)+'%':'N/A'}</strong></div>
        <div class="kpi is-ok"><small>Honest Uncertainty</small><strong>${openExpResult.evaluation.appropriate_uncertainty_rate!==null?(openExpResult.evaluation.appropriate_uncertainty_rate*100).toFixed(0)+'%':'N/A'}</strong></div>
        <div class="kpi ${openExpResult.evaluation.false_reconstruction_count?'is-warn':'is-ok'}"><small>False Claims</small><strong>${openExpResult.evaluation.false_reconstruction_count}</strong></div>
        <div class="kpi"><small>Observed Echoes</small><strong>${openExpResult.evaluation.observed_echo_count} (0 cr)</strong></div>
      </div>
      <p style="font-size:13px"><b>Observed Z (Isolated):</b> ${h(openExpResult.experiment.observation_Z.transformed_text)}</p>
    </div>`:''}

    ${!activeTarget?'<div class="audit-card"><p>Click <b>Load Whistleblower + LLM Leak Case</b> on the left (or paste any observed public post / LLM rewrite above) to launch the 24-Coordinate Sight-Scope, Open-Candidate Property Reconstructor Ψ(X), Rupture Beacon Strip, Human Linkage, and WWW Search Targeting.</p></div>':
    reconCache.err?`<div class="audit-card is-warn"><p class="bad">${h(reconCache.err)}</p></div>`:
    !rc?'<p>Running 24-Coordinate Sight-Setting, Open-Candidate Ψ(X) &amp; Beacon Targeting…</p>':`
    <div class="kpi-strip">
      <div class="kpi ${rc.reconstructionVerdict.includes('LINKED')||rc.reconstructionVerdict.includes('HUMAN')?'is-ok':''}" title="${h(rc.reconstructionVerdict)}"><small>Recon Verdict</small><strong>${h(shortReconVerdict(rc.reconstructionVerdict))}</strong></div>
      <div class="kpi is-ok"><small>Ψ(X) Inferred</small><strong>${rc.psiCounts.INFERENTIALLY_RECOVERED??0}</strong></div>
      <div class="kpi"><small>Ψ(X) Set-Valued</small><strong>${rc.psiCounts.SET_VALUED_AMBIGUOUS??0}</strong></div>
      <div class="kpi ${rc.jRel>=0.15?'is-ok':''}"><small>Causal Kept (J_rel)</small><strong>${rc.jRel}</strong></div>
      <div class="kpi ${rc.sutureTension>0.35?'is-warn':'is-ok'}"><small>Suture (χ−J)</small><strong>${rc.sutureTension}</strong></div>
      <div class="kpi"><small>Δφ_T L2 Shift</small><strong>${fmt(rc.sightDisplacement?.norms?.l2??0)}</strong></div>
    </div>

    ${renderPlainEnglishReadout(rc,topBase,pa,rb)}

    ${rb?`<div class="pipeline-bar between" id="ruptureBeaconStrip">
      <div class="row" style="gap:8px">
        <small>Rupture Beacon &amp; Arrival Strip ${bridgeBtn('rupture_beacon','?')}</small>
        <span class="risk-pill ${rb.rupturePresent?'high':'low'}">RUPTURE: ${rb.rupturePresent?'PRESENT':'ABSENT'}</span>
        <span class="badge ${rb.deltaMorpheus>=0?'ok':'warn'}">Δ_Morpheus (H_E−R_c): ${rb.deltaMorpheus>=0?'+':''}${fmt(rb.deltaMorpheus)}</span>
        <span class="badge priv">HARBOR: ${h(rb.harborFunction)}</span>
        <small style="color:var(--muted)">Morpheus ${(rb.pMorpheusFirst*100).toFixed(0)}% vs PRCS-A ${(rb.pPrcsaFirst*100).toFixed(0)}% <span class="tech-only">· H_E=${fmt(rb.H_E)} · R_c=${fmt(rb.R_c)} · ${h(rb.regime)}</span></small>
      </div>
      <button id="openBeaconLab1C" class="mini-btn">Open Full Beacon Lab → 1C</button>
    </div>`:''}

    <div class="audit-card">
      <div class="row between">
        <strong>${reg('24-Feature Voice Biometric Scope (Click Any Bar to Inspect)','24-Coordinate Philological Sight-Scope (φ: X → ℝ²⁴ · Frozen V2.1 Hush Perturbation Bench)')} ${bridgeBtn('sight_24d')}</strong>
        <div class="row" style="gap:6px">
          <button id="scopePerturb" class="mini-btn" aria-pressed="${sightScopeMode==='perturbation'}">vs. Perturbation Δφ_T</button>
          <button id="scopeBiometric" class="mini-btn" aria-pressed="${sightScopeMode==='biometric'}" ${bio.specimenCount?'':'disabled'}>vs. Voice Biometric μ_φ</button>
          <button id="scopeBaseline" class="mini-btn" aria-pressed="${sightScopeMode==='baseline'}" ${topBase?'':'disabled'}>vs. Top Human Baseline φ(x)</button>
          <span class="risk-pill low">${rc.sightDisplacement?.displacement_verified?'DISPLACEMENT VERIFIED':'LOW SHIFT'} · RESIDUE ${fmt(rc.sightDisplacement?.source_residue_risk??0)} (${h(rc.sightDisplacement?.source_residue_status||'n/a')})</span>
        </div>
      </div>
      ${renderSightScopeSvg(rc.sightVector.vector,rc.sightDisplacement?.delta_vector||[],{mode:sightScopeMode,baselineVector:sightScopeMode==='biometric'?bio.meanVector:topBase?.sightVector,baselineTitle:sightScopeMode==='biometric'?bio.label:topBase?.title})}
      <p style="font-size:13px"><b>Active Sight Operator:</b> <code>${h(rc.sightOperator?.id||'none')}</code> · <b>L2 / L∞ Shift:</b> <code>${fmt(rc.sightDisplacement?.norms?.l2??0)}</code> / <code>${fmt(rc.sightDisplacement?.norms?.linf??0)}</code> · <b>Specificity Ratio:</b> <code>${fmt(rc.sightDisplacement?.coordinate_specificity_ratio??0)}</code> · <b>Independent Utility (4-Axis Mean):</b> <code>${fmt(sightUtilityMean(rc.sightUtility))}</code> <span class="tech-only">(IDs ${fmt(rc.sightUtility?.operational_identifier_preservation??0)} · Concepts ${fmt(rc.sightUtility?.propositional_concept_preservation??0)} · Polarity ${rc.sightUtility?.polarity_preservation??0} · Readability ${fmt(rc.sightUtility?.human_actionability_readability??0)})</span> · <b>Substrate:</b> <code>${h(rc.substrate?.state||'unknown')}</code> · <b>Formula Skeletons:</b> ${rc.formulaSkeletons.length?rc.formulaSkeletons.map(f=>'<code>'+h(f)+'</code>').join(', '):'None'}</p>
      ${bioCentroidMatch&&sightScopeMode==='biometric'?`<p style="font-size:13px"><b>24D Match vs. Compiled Voice Biometric (${bio.specimenCount} specimen${bio.specimenCount===1?'':'s'}):</b> Weighted Cosine <code>${bioCentroidMatch.sightCosine}</code> · Weighted L2 Dist <code>${bioCentroidMatch.sightL2Dist}</code> · Biometric Similarity <code>${bioCentroidMatch.sightSimilarity}</code>.</p>`:''}
      ${topBase&&sightScopeMode==='baseline'?`<p style="font-size:13px"><b>24D Sight Comparison vs. ${h(topBase.title)}:</b> Weighted Cosine <code>${topBase.sightCosine}</code> · Weighted L2 Dist <code>${topBase.sightL2Dist}</code> · Sight Similarity <code>${topBase.sightSimilarity}</code> <span class="tech-only">(LLM-smoothed surface coords weighted <code>${rc.priorWeights.surfaceCoordWeight}</code>, structural coords <code>${rc.priorWeights.structuralCoordWeight}</code> under <b>${h(rc.targetProfile.label)}</b>)</span>.</p>`:''}
      <p style="font-size:13px"><b>Stratum-3 Causal Edges Extracted:</b> ${rc.causalEdges.length?rc.causalEdges.map(e=>'<code>'+h(e)+'</code>').join(' · '):'No explicit causal verb edge extracted — relying on 24D sight vector, formula &amp; rare-anchor invariants.'}</p>
      ${sightCalibData?`<div class="lined">
        <div class="row between"><strong>Full 24D Sight-Setting Calibration (${h(sightCalibData.sourceCorpus)})</strong>
        <span class="risk-pill ${sightCalibData.report.genre_topic_confounding.genre_confound_warning?'high':'low'}">${sightCalibData.report.genre_topic_confounding.genre_confound_warning?'GENRE CONFOUND WARNING':'AUTHOR SIGNAL CLEAN'}</span></div>
        <p style="font-size:13px"><b>Canonical Hush Non-Interference:</b> ${sightCalibData.report.canonical_hush_non_interference.preserved_bit_identical?'BIT-IDENTICAL PASS':'DRIFT'} · <b>Same-Author/Diff-Genre L2:</b> <code>${sightCalibData.report.genre_topic_confounding.mean_same_author_diff_genre_l2}</code> vs <b>Diff-Author/Same-Genre L2:</b> <code>${sightCalibData.report.genre_topic_confounding.mean_diff_author_same_genre_l2}</code> · <b>Coupled Coordinate Pairs (|r|≥0.70):</b> <code>${sightCalibData.report.cross_coordinate_interference.coupled_pair_count}</code> (${sightCalibData.report.cross_coordinate_interference.cross_family_interference_count} cross-family)</p>
        ${table(['Perturbation Operator','Mean L2','Verified Rate','Specificity','Top Responding Coordinate'],sightCalibData.report.operator_reports.map(o=>[o.operator_id,fmt(o.mean_l2_displacement),(o.verified_displacement_rate*100).toFixed(0)+'%',fmt(o.mean_specificity_ratio),o.top_responding_coordinates[0]?`${o.top_responding_coordinates[0].id} (${fmt(o.top_responding_coordinates[0].mean_abs_delta)})`:'—']))}
      </div>`:''}
    </div>

    <div class="audit-card">
      <div class="row between">
        <strong>Open-Candidate Property Reconstructor Ψ(X) — No Suspect List, Zero Echo Credit ${bridgeBtn('open_psi')}</strong>
        <span class="risk-pill low">${h(rc.psiReceipt.operation_class)} · ECHO CREDIT = 0</span>
      </div>
      <p style="font-size:13px">Separates <b>DIRECTLY_OBSERVED</b> (0 inferential credit) from <b>INFERENTIALLY_RECOVERED</b>, <b>SET_VALUED_AMBIGUOUS</b>, and honest <b>NON_IDENTIFIABLE / UNRESOLVED</b> abstentions across 8 typed property families.</p>
      <div class="scroll"><table><thead><tr><th>Family</th><th>Coordinate</th><th>Epistemic Status</th><th>Recovered Value / Compatible Set</th></tr></thead><tbody>
        ${rc.psiCoords.slice(0,18).map(c=>`<tr>
          <td>${h(String(c.family||'').replace(/_/g,' '))}</td>
          <td><code>${h(String(c.property_key||'').replace(/_/g,' '))}</code></td>
          <td><span class="ep-pill ${epClass(c.epistemic_status)}">${h(c.epistemic_status)}${c.epistemic_status==='DIRECTLY_OBSERVED'?' (0 CR)':''}</span></td>
          <td>${c.value!==null?h(formatPsiVal(c.value)):(c.compatible_alternatives?.length?h(c.compatible_alternatives.join(' | ')):'—')}</td>
        </tr>`).join('')}
      </tbody></table></div>
    </div>

    <div class="spread">
      <section class="audit-card" style="margin:0">
        <div class="row between"><strong>Targeted WWW Search Queries (Open-Web Human Hunt)</strong><button id="copyWwwQueries" class="mini-btn">Copy Queries</button></div>
        <small style="color:var(--muted);text-transform:none;letter-spacing:0">Boilerplate-stripped · Manual operator click links only (zero auto-telemetry).</small>
        ${rc.wwwQueries.length?rc.wwwQueries.map(q=>`<div style="border-top:1px solid var(--hair);padding-top:8px">
          <div class="row between" style="gap:6px"><small>${h(q.purpose)}</small>${q.sourceTag?`<span class="badge www">${h(q.sourceTag)}</span>`:''}</div>
          <code style="display:block;margin:4px 0">${h(q.query)}</code>
          ${q.operatorLinks?.length?`<div class="search-links">${q.operatorLinks.map(l=>`<a href="${h(l.url)}" target="_blank" rel="noopener noreferrer">${h(l.engine)} ↗</a>`).join(' · ')}</div>`:''}
        </div>`).join(''):'<p>Add more domain context to synthesize boolean WWW search queries.</p>'}
      </section>
      <section class="audit-card nowrap-meta" style="margin:0">
        <strong>Human Origin Linkage (${rc.baselineRankings.length} Locker Baselines) ${bridgeBtn('pinch_collapse','? Pinch')} ${bridgeBtn('citogenesis_scc','? SCC')}</strong>
        <div class="row" style="gap:6px">
          ${bioCentroidMatch?`<span class="badge ok">BIOMETRIC CENTROID COS: ${bioCentroidMatch.sightCosine}</span>`:''}
          ${pa?`<span class="badge ${pa.pinchCollapse?'warn':'ok'}">${pa.pinchCollapse?`PINCH COLLAPSE |F_joint| = ${pa.jointSize}`:pa.empty?'PINCH: NO SURFACE MATCH':`k-SAFE |F_joint| = ${pa.jointSize}`}</span>`:''}
          ${ca?`<span class="badge ${ca.isAcyclicDag?'ok':'warn'}">CITOGENESIS: n_eff=${ca.nEff}/${ca.rawCount} · ${ca.isAcyclicDag?'ACYCLIC DAG':'⚠ CIRCULAR SCC (|SCC|≥2) ABSTAINED'}</span>`:''}
        </div>
        ${rc.priorWeights?`<small class="tech-only" style="color:var(--muted);text-transform:none;letter-spacing:0">Prior (${h(rc.targetProfile.id)}): 24D Sight ${(rc.priorWeights.wSight*100).toFixed(0)}% · Stratum-3 ${(rc.priorWeights.wRel*100).toFixed(0)}% · Sig ${(rc.priorWeights.wSig*100).toFixed(0)}% · Surface down-weight ${rc.priorWeights.surfaceCoordWeight}</small>`:''}
        ${rc.baselineRankings.length?table(['Human Baseline','Scope','Link','24D Cos','J_rel · Fmla'],rc.baselineRankings.map(r=>[r.title+(r.directionFlip?' [DIR-FLIP]':'')+(r.polarityFlip?' [POL-FLIP]':''),r.scope,r.linkScore,r.sightCosine,`${r.jRel} · ${r.sharedFormulaCount}`])):'<p>Add known human writings or prompts to the left Corpus to rank 24D biometric + causal human-author linkage.</p>'}
      </section>
    </div>

    <div class="audit-card" id="privateLlmSynth" style="margin-top:14px;border-left-color:var(--gold)">
      <div class="row between">
        <strong>${reg('Private-LLM Biometric Synthesizer &amp; Transfer Interface','Operational Biometric Synthesizer · Private-LLM Cartridge &amp; DEF-08 Quarantine')} ${bridgeBtn('biometric_cartridge')}</strong>
        <div class="row" style="gap:6px">
          <button id="copyCartridgePrompt" class="primary mini-btn">Copy Private-LLM System Prompt</button>
          <button id="exportCartridgeJson" class="mini-btn">Export Biometric Cartridge (.json)</button>
          ${rc.probeMode.requiresNetwork?'<button id="runProbeByok" class="mini-btn">Run Live Private / BYOK API</button>':''}
        </div>
      </div>
      <p style="font-size:13px;margin:2px 0">Operationalizes your compiled 24-feature Voice Biometric (<code>${bio.specimenCount}</code> specimen${bio.specimenCount===1?'':'s'}, <code>${bio.causalSkeleton.length}</code> causal edges, <code>${bio.formulaSkeletons.length}</code> formulas) into a portable prompt + JSON cartridge you can drop into Ollama, LM Studio, vLLM, or any private LLM.</p>
      <div class="posture-pills" role="group" aria-label="Biometric Operational Posture">
        ${Object.values(CARTRIDGE_POSTURES).map(p=>`<button type="button" data-posture="${h(p.id)}" aria-pressed="${cartridgePosture===p.id}">${h(p.shortLabel)} <span class="tech-only">(${h(p.id)})</span></button>`).join('')}
      </div>
      <p style="font-size:12px;color:var(--muted);margin:0">${h(synth.posture.summary)}</p>
      <label style="margin:6px 0 4px">Intended Private LLM / Local Engine<input id="cartridgeEngineInput" type="text" value="${h(cartridgeRecipient)}" placeholder="e.g. Local Ollama (llama4-maverick / deepseek-v4.1 / qwen4-35b) or Private Claude 5.5"></label>
      <details ${probeLlmMode!=='deterministic_local'?'open':''}><summary>Inspect / Copy Synthesized Private-LLM System Prompt (${synth.systemPrompt.length} chars)</summary>
        <textarea id="cartridgePromptBox" rows="8" readonly>${h(synth.systemPrompt)}</textarea>
      </details>
      ${probeLiveErr?`<p class="bad">${h(probeLiveErr)}</p>`:''}

      <div class="lined" style="margin-top:10px">
        <div class="row between">
          <strong>Score an AI's Reconstructed Draft Against Your Locker (DEF-08 Quarantined)</strong>
          <button id="resightProbeBtn" class="mini-btn primary">Re-Sight Probe Reconstruction Against Locker (DEF-08 Separated)</button>
        </div>
        <label>Paste Private-LLM Reply or Edit Reconstructed Human Draft
          <textarea id="probeRelayPaste" rows="3" placeholder="Paste the output returned by your private LLM (Ollama, GPT-6, Claude 5.5, Gemini 4, Grok 4, DeepSeek, Qwen4) to score it deterministically against your Corpus without mutating ground truth...">${h(probeLiveReply)}</textarea>
        </label>
        ${probeResightResult?`<div class="audit-card ${probeResightResult.echoWarning?'is-warn':''}" id="probeResightCard">
          <div class="row between">
            <strong>DEF-08 Re-Sight Evaluation · ${h(probeResightResult.epistemicStanding)}</strong>
            <span class="risk-pill ${probeResightResult.echoWarning?'high':'low'}">${probeResightResult.echoWarning?'ECHO WARNING (NEAR-COPY OF TARGET)':'GROUND TRUTH UNMUTATED'}</span>
          </div>
          <p style="font-size:13px"><b>Top Locker Match for Probe Hypothesis:</b> <b>${h(probeResightResult.topMatch?.title||'No Locker baselines')}</b> (Link <code>${probeResightResult.topMatch?.linkScore??0}</code> · 24D Sight Cos <code>${probeResightResult.topMatch?.sightCosine??0}</code> · Stratum-3 J_rel <code>${probeResightResult.topMatch?.jRel??0}</code> · Target Echo Cos <code>${probeResightResult.targetEchoCosine??'—'}</code>). ${h(probeResightResult.standingNote)}</p>
          ${probeResightResult.rankings.length?table(['Locker Baseline','Scope','Probe Link','24D Cos','J_rel','Formulas'],probeResightResult.rankings.map(r=>[r.title,r.scope,r.linkScore,r.sightCosine,r.jRel,r.sharedFormulaCount])):''}
        </div>`:''}
      </div>
    </div>`}`
}

function wireSightSettingReconLens(){
  if($('#reconTargetLlm'))$('#reconTargetLlm').onchange=e=>{targetLlmId=e.target.value;draw('#reconTargetLlm')}
  if($('#reconTargetExact'))$('#reconTargetExact').oninput=e=>{targetModelExact=e.target.value}
  if($('#reconTargetExact'))$('#reconTargetExact').onchange=e=>{targetModelExact=e.target.value;draw('#reconTargetExact')}
  if($('#reconSightOp'))$('#reconSightOp').onchange=e=>{sightOpId=e.target.value;draw('#reconSightOp')}
  if($('#reconProbeLlm'))$('#reconProbeLlm').onchange=e=>{
    probeLlmMode=e.target.value
    const pm=PROBE_LLM_MODES[probeLlmMode]
    if(pm){if(pm.defaultEndpoint)probeEndpoint=pm.defaultEndpoint;if(pm.defaultModel)probeModelName=pm.defaultModel}
    probeLiveReply='';probeLiveErr='';probeResightResult=null;draw('#reconProbeLlm')
  }
  if($('#reconEndpoint'))$('#reconEndpoint').oninput=e=>{probeEndpoint=e.target.value}
  if($('#reconModel'))$('#reconModel').oninput=e=>{probeModelName=e.target.value}
  if($('#reconApiKey'))$('#reconApiKey').oninput=e=>{probeApiKey=e.target.value}
  if($('#reconTargetInput'))$('#reconTargetInput').onchange=e=>{reconTargetText=e.target.value;openExpResult=null;probeResightResult=null;draw('#reconTargetInput')}
  if($('#probeRelayPaste'))$('#probeRelayPaste').oninput=e=>{probeLiveReply=e.target.value}
  if($('#openExpSel'))$('#openExpSel').onchange=e=>{openExpId=e.target.value}
  on('#startSampleCase',async()=>{await loadWhistleblowerDemo();$('#plainReadout')?.scrollIntoView({behavior:'smooth',block:'nearest'})})
  on('#scopePerturb',()=>{sightScopeMode='perturbation';draw('#scopePerturb')})
  on('#scopeBiometric',()=>{sightScopeMode='biometric';draw('#scopeBiometric')})
  on('#scopeBaseline',()=>{sightScopeMode='baseline';draw('#scopeBaseline')})
  $$('[data-posture]').forEach(b=>b.onclick=()=>{cartridgePosture=b.dataset.posture;draw()})
  if($('#cartridgeEngineInput'))$('#cartridgeEngineInput').oninput=e=>{cartridgeRecipient=e.target.value}
  on('#copyCartridgePrompt',async()=>{
    const activeTarget=reconTargetText.trim()||(docs[selectedDocIdx]??docs[0])?.text||''
    const s=synthesizePrivateLlmCartridge({biometric:getActiveBiometric(),reconProfile:reconCache.data,posture:cartridgePosture,targetLlmId,targetModelExact,recipientEngine:cartridgeRecipient,activeTargetText:activeTarget})
    await navigator.clipboard?.writeText(s.systemPrompt)
    notice('Copied Private-LLM Biometric System Prompt ('+s.posture.shortLabel+') to clipboard')
  })
  on('#exportCartridgeJson',()=>{
    const activeTarget=reconTargetText.trim()||(docs[selectedDocIdx]??docs[0])?.text||''
    const s=synthesizePrivateLlmCartridge({biometric:getActiveBiometric(),reconProfile:reconCache.data,posture:cartridgePosture,targetLlmId,targetModelExact,recipientEngine:cartridgeRecipient,activeTargetText:activeTarget})
    save('Recon_Salon_Biometric_Cartridge_'+cartridgePosture,s.cartridge)
    notice('Exported Portable Private-LLM Biometric Cartridge (.json)')
  })
  on('#openBeaconLab1C',()=>{deskTab='rupture';draw();window.scrollTo({top:0,behavior:'smooth'})})
  on('#exitOpenExp',()=>{
    openExpResult=null;openExpId='';sideInfoJson='{}'
    reconTargetText=docs.find(d=>d.genre==='llm-output')?.text||(docs[selectedDocIdx]??docs[0])?.text||''
    draw();notice('Exited isolated synthetic benchmark — restored active Case Locker')
  })
  on('#runOpenExpBtn',async()=>{
    const id=$('#openExpSel')?.value||openExpId||getOpenCandidateExperiments()[0]?.id
    openExpId=id
    openExpResult=await runMatchedOpenCandidateExperiment(id)
    reconTargetText=openExpResult.experiment.observation_Z.transformed_text
    sideInfoJson=JSON.stringify(openExpResult.experiment.authorized_side_info_B||{},null,2)
    probeResightResult=null
    draw();notice('Executed frozen V2.1 Open-Candidate benchmark: '+id)
  })
  on('#applySideB',()=>{
    sideInfoJson=$('#reconSideB')?.value||'{}'
    JSON.parse(sideInfoJson)
    draw();notice('Applied authorized side constraints B to Open-Candidate Ψ(X)')
  })
  on('#runSightCalib',async()=>{
    sightCalibBusy=true;draw()
    try{
      sightCalibData=await runFullSightSettingCalibration(docs)
      notice('24-Coordinate Philological Sight-Setting calibration complete')
    }finally{sightCalibBusy=false;draw()}
  })
  on('#exportReconPacket',()=>{
    const rc=reconCache.data
    check(rc,'Run sight-setting on a target signal before exporting a Recon Packet')
    const activeTarget=reconTargetText.trim()||(docs[selectedDocIdx]??docs[0])?.text||''
    const shortTag=(rc.psiReceipt?.receipt_sha256||'local').slice(0,10)
    save('Recon_Salon_Packet_'+shortTag,{
      schema:'td613.recon-salon.1a-recon-packet/v1',
      exported_at_utc:new Date().toISOString(),
      claim_ceiling:'LOCAL_EXECUTION_ONLY · DEMONSTRATIONS_NOT_INDEPENDENT_QUALIFICATION · HUMAN_CLOSURE_RESERVED',
      targeting_parameters:{
        target_profile_id:rc.targetProfile.id,
        target_profile_label:rc.targetProfile.label,
        target_model_exact:targetModelExact||null,
        prior_weights:rc.priorWeights,
        probe_mode:rc.probeMode.id,
        probe_model_name:rc.probeModelName,
        sight_operator:rc.sightOperator,
      },
      observed_target:{
        text:activeTarget,
        reconstruction_verdict:rc.reconstructionVerdict,
        substrate:rc.substrate,
        chi_phase14:rc.chiPhase14,
        j_rel:rc.jRel,
        suture_tension:rc.sutureTension,
        matched_sheen_markers:rc.matchedSheenMarkers,
        causal_edges:rc.causalEdges,
        formula_skeletons:rc.formulaSkeletons,
      },
      sight_vector_24d:{
        vector:rc.sightVector.vector,
        by_id:rc.sightVector.by_id||null,
        perturbation_displacement:rc.sightDisplacement,
        independent_utility:rc.sightUtility,
        calibration_summary:sightCalibData?{sourceCorpus:sightCalibData.sourceCorpus,genre_confound_warning:sightCalibData.report.genre_topic_confounding.genre_confound_warning,coupled_pair_count:sightCalibData.report.cross_coordinate_interference.coupled_pair_count}:null,
      },
      open_candidate_psi:{
        operation_class:rc.psiReceipt?.operation_class||null,
        receipt_sha256:rc.psiReceipt?.receipt_sha256||null,
        coordinate_counts_by_status:rc.psiCounts,
        coordinates:rc.psiCoords,
        receipt:rc.psiReceipt,
      },
      human_origin_linkage:{
        baseline_rankings:rc.baselineRankings.map(({sightVector:_,...rest})=>rest),
        pinch_audit:rc.pinchAudit,
        citogenesis_scc:rc.citogenesisAudit?{rawCount:rc.citogenesisAudit.rawCount,nEff:rc.citogenesisAudit.nEff,isAcyclicDag:rc.citogenesisAudit.isAcyclicDag,contaminatioSCCs:rc.citogenesisAudit.contaminatioSCCs,patientZeroStanding:rc.citogenesisAudit.patientZeroStanding}:null,
      },
      rupture_beacon_strip:rc.ruptureBeaconStrip,
      www_human_search_queries:{
        rare_anchors:rc.rareAnchors,
        formula_skeletons:rc.formulaSkeletons,
        queries:rc.wwwQueries,
      },
      voice_biometric:getActiveBiometric(),
      private_llm_cartridge:synthesizePrivateLlmCartridge({
        biometric:getActiveBiometric(),
        reconProfile:rc,
        posture:cartridgePosture,
        targetLlmId,
        targetModelExact,
        recipientEngine:cartridgeRecipient,
        activeTargetText:activeTarget,
      }).cartridge,
      def08_separated_probe:{
        epistemic_standing:'DEF-08_UNVERIFIED_MODEL_HYPOTHESIS_NOT_GROUND_TRUTH',
        elevated_to_ground_truth:false,
        probe_prompt:rc.probePrompt,
        probe_reply:probeLiveReply||null,
        resight_evaluation:probeResightResult,
      },
    })
    notice('Exported Recon Packet (.json) with 24D sight vector, Voice Biometric, Ψ(X) receipt_sha256, beacon strip & DEF-08 probe block')
  })
  on('#resightProbeBtn',()=>{
    const draft=($('#probeRelayPaste')?.value||probeLiveReply||'').trim()
    probeLiveReply=draft
    const activeTarget=reconTargetText.trim()||(docs[selectedDocIdx]??docs[0])?.text||''
    probeResightResult=resightProbeReconstruction({
      probeDraftText:draft,
      originalTargetText:activeTarget,
      baselineDocs:docs.filter(d=>!d.control),
      controlDocs:docs.filter(d=>d.control),
      targetLlmId,
    })
    draw();notice('DEF-08 Re-Sight complete (hypothesis only — ground truth unmutated)')
  })
  on('#reconFromSel',()=>{const d=docs[selectedDocIdx]??docs[0];if(d){reconTargetText=d.text;openExpResult=null;probeResightResult=null;draw();notice('Loaded selected Locker specimen into Sight-Setting target')}})
  on('#reconToLineage',()=>{deskTab='lineage';draw()})
  on('#copyWwwQueries',async()=>{
    const q=(reconCache.data?.wwwQueries||[]).map(x=>`# ${x.purpose}\n${x.query}`).join('\n\n')
    await navigator.clipboard?.writeText(q)
    notice('Copied WWW Human Search Queries to clipboard')
  })
  on('#copyProbePrompt',async()=>{
    await navigator.clipboard?.writeText(reconCache.data?.probePrompt||'')
    notice('Copied Sight-Setting + Ψ(X) Probe Prompt to clipboard')
  })
  on('#runProbeByok',async()=>{
    probeLiveErr='';probeLiveReply='Querying '+probeModelName+'…';probeResightResult=null;draw()
    try{
      const activeTarget=reconTargetText.trim()||(docs[selectedDocIdx]??docs[0])?.text||''
      const promptText=synthesizePrivateLlmCartridge({
        biometric:getActiveBiometric(),
        reconProfile:reconCache.data,
        posture:cartridgePosture,
        targetLlmId,
        targetModelExact,
        recipientEngine:cartridgeRecipient,
        activeTargetText:activeTarget,
      }).systemPrompt
      let url=probeEndpoint.trim()
      let headers={'Content-Type':'application/json'}
      let body={}
      if(probeLlmMode==='anthropic_byok'){
        headers['x-api-key']=probeApiKey.trim()
        headers['anthropic-version']='2023-06-01'
        headers['anthropic-dangerous-direct-browser-access']='true'
        body={model:probeModelName.trim(),max_tokens:1536,messages:[{role:'user',content:promptText}]}
      }else if(probeLlmMode==='gemini_byok'){
        url=`${url.replace(/\/+$/,'')}/models/${encodeURIComponent(probeModelName.trim())}:generateContent`
        if(probeApiKey.trim())headers['x-goog-api-key']=probeApiKey.trim()
        body={contents:[{parts:[{text:promptText}]}]}
      }else{
        if(probeApiKey.trim())headers.Authorization='Bearer '+probeApiKey.trim()
        body={model:probeModelName.trim(),messages:[{role:'user',content:promptText}],temperature:0.2}
      }
      const res=await fetch(url,{method:'POST',headers,body:JSON.stringify(body)})
      if(!res.ok)throw new Error(`HTTP ${res.status} ${res.statusText}`)
      const data=await res.json()
      probeLiveReply=data.choices?.[0]?.message?.content||data.content?.[0]?.text||data.candidates?.[0]?.content?.parts?.map(p=>p.text).join('\n')||data.response||JSON.stringify(data,null,2)
      notice('Probe LLM reconstruction received — click Re-Sight to score against Locker (DEF-08 separated)')
    }catch(err){
      probeLiveReply=''
      probeLiveErr='Probe endpoint error: '+(err?.message||String(err))
    }
    draw()
  })
}

function renderDesk(){
  if(!['sight','lineage','rupture','firewall'].includes(deskTab))deskTab='sight'
  const subtabs=[
    ['sight','1A. Sight-Setting & Ψ(X)'],
    ['lineage','1B. Lineage, Loom & Decoys'],
    ['rupture','1C. Rupture & Custody'],
    ['firewall','1D. Pinch & Counter-Recon'],
  ]
  const lensHtml=deskTab==='sight'?renderSightSettingReconLens()
    :deskTab==='lineage'?renderLineageLens()
    :deskTab==='rupture'?renderRuptureLens()
    :renderFirewallLens()
  main.innerHTML=title('Sight-Setting &amp; <em>Human Recon</em>','Calibrate 24-coordinate philological sight, reconstruct concealed inputs without a candidate pool (Ψ(X)), hunt open-web human traces across frontier LLMs, and track rupture beacons before institutional AI recapture.')+
  `<div class="desk-layout">${renderSpecimenLocker()}<section style="min-width:0">
    <div class="subtabs" role="tablist">${subtabs.map(([id,lbl])=>`<button role="tab" data-desktab="${id}" aria-selected="${id===deskTab}">${lbl}</button>`).join('')}</div>
    ${lensHtml}
  </section></div>`
  $$('[data-desktab]').forEach(b=>b.onclick=()=>{deskTab=b.dataset.desktab;notice('');draw()})
  wireSpecimenLocker()
  if(deskTab==='sight')wireSightSettingReconLens()
  else if(deskTab==='lineage')wireLineageLens()
  else if(deskTab==='rupture')wireRuptureLens()
  else wireFirewallLens()
}

// ============================================================================
// Pillar 2 — Tomography & Audit (Spine 2A: Black-Box Probe + Planes 1, 3, 5)
// ============================================================================
const trial=(x,prev,clock,sensor)=>({x,prev,clock,sensor})
let rows=[-2,-1,0,1,2].map((x,i)=>({...trial(x,x-1,i,0),y:x*x}))
let tolerance=1e-8,radius=1e-8
let probes=range(6).flatMap(j=>[0,1].flatMap(sensor=>[-1,1].map(dir=>trial(j-3,j-3+dir,6+j,sensor))))

function inverse(){
  const result=observer(rows,probes,tolerance,radius),test=result.test
  const p3Key=plane3Preset+'|'+plane3Order
  hydrateAsync(plane3Cache,p3Key,()=>runTomographyPlanes(plane3Preset,{probeOrder:plane3Order}),()=>page==='tomography'&&tomoTab==='probe')
  const p1Key=p1DeEclipse+'|'+p1Gls
  hydrateAsync(p1Cache,p1Key,()=>runPlane1AcquisitionSuite({deEclipseMode:p1DeEclipse,glsRegime:p1Gls}),()=>page==='tomography'&&tomoTab==='probe')
  const p5Key=p5Englert.visibilityV+'|'+p5Englert.distinguishabilityD
  hydrateAsync(p5Cache,p5Key,()=>runPlane5AndEnglertSuite(p5Englert),()=>page==='tomography'&&tomoTab==='probe')
  const p3=plane3Cache.data,p1=p1Cache.data,p5=p5Cache.data

  main.innerHTML=title('Black-Box Probe &amp; <em>Active Tomography</em>','Test whether a hidden rule or diagnostic instrument can actually be trusted: deduce rules from traces, check correlated-noise de-eclipsing (Plane 1), classify blind failure modes (Plane 3), and audit side-channel intake leakage &amp; policy drift (Plane 5).')+
  `<div class="spread"><section>
    <small>${result.tested} equations fitted / ${result.classes.length} distinct forecast classes</small>
    <h2>${h(result.status)}</h2>
    <p style="font-size:13px">Click a preset or add input/output rows below to test whether a hidden rule is uniquely identifiable—or if rival rules still match the exact same evidence.</p>
    <p>Best equation: <b>${h(result.best.formula)}</b> · max residual ${fmt(result.best.error)}.</p>
    <div class="row">
      <button id="small" class="mini-btn">Precision Trap (1e-5)</button>
      <button id="relay" class="mini-btn">Hysteresis Latch</button>
      <button id="swapPreset" class="mini-btn">Receiver Bias (x²+2r)</button>
      <button id="switchPreset" class="mini-btn">Mid-Run Switch</button>
      ${result.classes.length>=2?'<button id="exportBuilder" class="primary mini-btn">Export Classes → Builder</button>':''}
    </div>
    ${test?`<aside><h3>Optimal Next Separating Query</h3>
      <p>Query <code>x=${test.probe.x}, prev=${test.probe.prev}, clock=${test.probe.clock}, sensor=${test.probe.sensor}</code> · at most ${test.worst} classes collide under radius ±${radius} (${test.separated} pairs cleanly separated).</p>
      <button id="try" class="primary mini-btn">Execute Synthetic Probe</button> <button id="swap" class="mini-btn">Probe Alternate Receiver</button> <button id="outlier" class="mini-btn">Inject +1 Outlier</button></aside>`:'<p>Expand candidate queries or tolerance to separate surviving model classes.</p>'}

    <h3>Observed Trace Table (${rows.length} rows)</h3>
    ${table(['x','prev','clock','sensor','y'],rows.slice(-10).map(r=>[r.x,r.prev,r.clock,r.sensor,fmt(r.y)]))}
    <div class="row">
      <label>x<input id="ix" type="number" step="any" value="3" style="width:74px"></label>
      <label>prev<input id="iprev" type="number" step="any" value="2" style="width:74px"></label>
      <label>clock<input id="iclk" type="number" value="${rows.length}" style="width:74px"></label>
      <label>sensor<input id="isen" type="number" value="0" style="width:74px"></label>
      <label>y<input id="iy" type="number" step="any" value="9" style="width:82px"></label>
      <button id="addTrace" class="mini-btn" style="align-self:end;margin-bottom:10px">+ Add Row</button>
    </div>
    <p><b>Open Family:</b> ${h(result.openFamily.status)} · <b>Hysteresis Latches Matched:</b> ${result.memory.length}</p>
    <details><summary>Advanced: Import CSV / Edit JSONL Traces &amp; Tolerance</summary>
      <label>Observed Traces (CSV <code>x,prev,clock,sensor,y</code> or JSONL)<textarea rows="7" id="trials">${h(rows.map(r=>JSON.stringify(r)).join('\n'))}</textarea></label>
      <div class="row"><label>Fit tolerance<input id="tol" type="number" min="0" step="any" value="${tolerance}"></label><label>Measurement radius<input id="radius" type="number" min="0" step="any" value="${radius}"></label></div>
      <label>Candidate Next Queries (CSV or JSONL)<textarea id="grid" rows="4">${h(probes.map(p=>JSON.stringify(p)).join('\n'))}</textarea></label>
      <button class="primary mini-btn" id="fit">Apply &amp; Refit</button>
      ${more('Surviving Classes & Hysteresis Fits',{classes:result.classes,memory:result.memory,openFamily:result.openFamily})}
    </details>

    <div class="lined">
      <small>Signal Recovery &amp; Correlated Noise · Plane 1 (CLAIM-05 70.71× · OBJ-01 · HXC1_4 GLS)</small>
      <h3>${reg('Signal Recovery &amp; Cloned-Reference Check','Correlated-Reference De-Eclipsing &amp; Covariance Audit')} ${bridgeBtn('claim05_gls')}</h3>
      <p style="font-size:13px">Switch modes below to test when an independent reference sensor genuinely lifts a buried signal—versus when a cloned copy is blocked fail-closed by the ATLAS-02 gate.</p>
      <div class="row">
        <label>CLAIM-05 Mode<select id="p1De">${options([['CLAIM05_POSITIVE','Positive Independent Nuisance Z₃ (70.71×)'],['ALREADY_RETAINED_CONTROL','ATLAS-02 Negative Control (Already Retained)'],['CLONE_MASQUERADE_HOLD','Same-Lineage Clone Masquerade (HOLD)']],p1DeEclipse)}</select></label>
        <label>HXC1_4 GLS Regime<select id="p1Gls">${options([['SQUARE_INVARIANT','Regime 1: Square m=n (Exact W-Invariance)'],['OVERDETERMINED_STEERING','Regime 3: Overdetermined m>n (Covariance Steering)']],p1Gls)}</select></label>
      </div>
      ${p1?`<div class="audit-card ${p1.whitening.admissibility==='FALSIFIED_HOLD'?'is-warn':''}">
        <div class="kpi-strip" style="margin:6px 0">
          <div class="kpi ${p1.whitening.candidate.genuine_de_eclipse?'is-ok':''}"><small>CLAIM-05 Amplification</small><strong>${fmt(p1.whitening.candidate.amplification_factor)}×</strong></div>
          <div class="kpi ${p1.whitening.admissibility==='FALSIFIED_HOLD'?'is-warn':'is-ok'}"><small>ATLAS-02 Gate</small><strong>${h(p1.whitening.candidate.atlas02_verdict.replace('GENUINE_ATLAS02_','').replace(/_/g,'-'))}</strong></div>
          <div class="kpi"><small>OBJ-01 Divergence</small><strong>${p1.obj01.global_vs_copt_divergence?'1D SNIPER WINS':'Aligned'}</strong></div>
          <div class="kpi"><small>GLS Δ‖β̂‖₂</small><strong>${fmt(p1.gls.estimator_only_l2_delta)}</strong></div>
        </div>
        <p><b>OBJ-01 Winners:</b> Global E-opt → <code>${h(p1.obj01.candidates[p1.obj01.winners.global_e_opt].label)}</code> vs 1D c-opt → <code>${h(p1.obj01.candidates[p1.obj01.winners.c_opt_functional].label)}</code> · <b>GLS Class:</b> <code>${h(p1.gls.regime_class)}</code></p>
      </div>`:'<p>Running Plane 1 SPD whitening &amp; GLS audit…</p>'}
    </div>
  </section>

  <section>
    <small>Blind Failure-Mode Classifier · Plane 3 (M1–M4 Poset &amp; BCH Loschmidt Wake)</small>
    <h2>${reg('Blind Failure-Mode Classifier','Opaque Counterworld Forensics')} ${bridgeBtn('blind_m1m4')}</h2>
    <p style="font-size:13px">Choose a hidden failure regime (feedback loops, saturation, censorship, or metric collapse) and flip Acquisition Order to see when measuring in the wrong sequence blinds the lab.</p>
    <div class="row">
      <label>Counterworld Regime<select id="p3Preset">${options([
        ['FOUR_WAY_SPIRAL','4D Coexisting M1+M2+M3+M4b Spiral'],
        ['SAME_AXIS_M2_M3','Same-Axis M2+M3 (Order-Sensitive)'],
        ['TOTAL_M3_ABSTENTION','Total-M3 Masked M4b (Honest Abstention)'],
        ['M4A_INDEFINITE','4D Null-Cone M4a Indefinite'],
        ['M1_AUTOPHAGY','4D Partial M1 Recursive Autophagy'],
        ['QUIET_CONTROL','Quiet Negative Control (No False Positives)'],
      ],plane3Preset)}</select></label>
      <label>Acquisition Order<select id="p3Order">${options([
        ['CANONICAL_AC1B_AC3_AC2_AC4','Canonical (AC-1b < AC-3 < AC-2/4)'],
        ['INVERTED_AC2_BEFORE_AC3','Inverted Falsifier (AC-2 before AC-3)'],
      ],plane3Order)}</select></label>
    </div>

    ${p3?`<div class="audit-card ${p3.scored.passed_strict_mechanism_set_and_abstention?'':'is-warn'}">
      <div class="row between">
        <span class="risk-pill ${p3.scored.passed_strict_mechanism_set_and_abstention?'low':'high'}">${p3.scored.passed_strict_mechanism_set_and_abstention?'STRICT BLIND SCORE: PASS':'ORDER / IDENTIFIABILITY MISS'}</span>
        <small>n_eff ratio: ${p3.classified.n_eff_ratio}</small>
      </div>
      <p><b>True Hidden:</b> ${p3.scored.true_mechanisms.join(', ')||'None'} · <b>Confirmed:</b> ${p3.classified.confirmed_mechanisms.join(', ')||'None'}</p>
      ${p3.classified.honest_abstentions.length?`<p><b>Honest Abstentions:</b> ${p3.classified.honest_abstentions.map(a=>'<code>'+h(a)+'</code>').join(' · ')}</p>`:''}
      ${p3.scored.missed_identifiable.length?`<p class="bad"><b>Missed Under Inverted Order:</b> ${p3.scored.missed_identifiable.join(', ')}</p>`:''}
      ${p3.repairability?.length?`<p><b>Mechanism-Relative Repairability:</b> ${p3.repairability.map(r=>`<code>${h(r.class)}</code> (${h(r.route)})`).join(' · ')}</p>`:''}
      <p><b>BCH Loschmidt Retraction Scar:</b> <code>‖U₀†U_seq − I‖ = ${fmt(p3.loschmidt.sequential_unlearning_scar_norm)}</code> (+t² err ${fmt(p3.loschmidt.interferometric_loschmidt_plus_err_O_t3)} vs wrong −t² err ${fmt(p3.loschmidt.interferometric_loschmidt_wrong_minus_err_O_t2)}).</p>
    </div>`:'<p>Running Plane 3 opaque counterworld tomography…</p>'}

    <div class="lined">
      <small>Intake Leakage &amp; Policy-Drift Checks · Plane 5 (Noninterference · P-044 · Englert / Moiré)</small>
      <h3>${reg('Intake Leakage &amp; Coherence Tripwire','Side-Channel Noninterference &amp; Policy-Drift Tripwire')} ${bridgeBtn('englert_moire')}</h3>
      <p style="font-size:13px">Compare whether intake formatting leaks hidden metadata over 20 rounds, and move the Visibility (V) or Distinguishability (D) sliders to test the coherence tripwire.</p>
      <div class="row">
        <label>Englert Visibility V (${p5Englert.visibilityV})<input id="engV" type="range" min="0" max="1" step="0.02" value="${p5Englert.visibilityV}" style="width:130px"></label>
        <label>Path Distinguishability D (${p5Englert.distinguishabilityD})<input id="engD" type="range" min="0" max="1" step="0.02" value="${p5Englert.distinguishabilityD}" style="width:130px"></label>
      </div>
      ${p5?`<div class="audit-card ${!p5.englert.withinWaveParticleBound||p5.englert.distinguishabilityD>0.72?'is-warn':''}">
        <div class="kpi-strip" style="margin:6px 0">
          <div class="kpi is-ok"><small>Hardened Ingress MI</small><strong>${fmt(p5.ingress.designs.find(d=>d.design_id==='CONSTANT_SHAPE_PADDED_BATCHED')?.cumulative_T_round_mi_bits)} b</strong></div>
          <div class="kpi is-ok"><small>P-044 Invariance</small><strong>${p5.p044.kernel_invariant&&p5.p044.authority_invariant?'3/3 PASS':'FAIL'}</strong></div>
          <div class="kpi ${p5.englert.withinWaveParticleBound?'is-ok':'is-warn'}"><small>Englert D² + V²</small><strong>${p5.englert.d2PlusV2}</strong></div>
          <div class="kpi"><small>Moiré Registry Jumps</small><strong>${p5.moire.jump_count} ${p5.moire.jump_count===1?'JUMP':'JUMPS'}</strong></div>
        </div>
        <p><b>Englert Honey-Tripwire:</b> <code>${h(p5.englert.tripwireStatus)}</code> · <b>Moiré Class:</b> <code>${h(p5.moire.sequence_class)}</code> · <b>Commensuration:</b> <code>${h(p5.moire.commensuration_state)}</code></p>
        ${table(['Ingress Design (T=20 rounds)','Cumulative MI (bits)','Noninterference'],p5.ingress.designs.map(d=>[d.design_id,fmt(d.cumulative_T_round_mi_bits),d.passes_finite_noninterference?'ZERO-DIFF PASS':'LEAKS']))}
      </div>`:'<p>Running Plane 5 ingress noninterference &amp; P-044 assay…</p>'}
    </div>
  </section></div>`

  if($('#p1De'))$('#p1De').onchange=e=>{p1DeEclipse=e.target.value;draw('#p1De')}
  if($('#p1Gls'))$('#p1Gls').onchange=e=>{p1Gls=e.target.value;draw('#p1Gls')}
  if($('#engV'))$('#engV').oninput=e=>{p5Englert.visibilityV=+e.target.value;draw('#engV')}
  if($('#engD'))$('#engD').oninput=e=>{p5Englert.distinguishabilityD=+e.target.value;draw('#engD')}
  if($('#p3Preset'))$('#p3Preset').onchange=e=>{plane3Preset=e.target.value;draw('#p3Preset')}
  if($('#p3Order'))$('#p3Order').onchange=e=>{plane3Order=e.target.value;draw('#p3Order')}
  on('#addTrace',()=>{rows=[...rows,{x:+$('#ix').value,prev:+$('#iprev').value,clock:+$('#iclk').value,sensor:+$('#isen').value,y:+$('#iy').value}];draw('#addTrace')})
  on('#exportBuilder',()=>trip.loadCustomScenario(observerToFoundryCase(result,probes)))
  on('#swapPreset',()=>{rows=[-2,-1,0,1,2].map((x,i)=>({...trial(x,x-1,i,i%2),y:x*x+2*(i%2)}));probes=range(6).flatMap(j=>[0,1].map(sensor=>trial(j-3,j-4,6+j,sensor)));tolerance=radius=1e-8;draw()})
  on('#switchPreset',()=>{rows=range(8).map(i=>({...trial(i-3,i-4,i,0),y:(i-3)*(i>=4?2:1)}));probes=[trial(2,1,8,0),trial(2,1,2,0)];tolerance=radius=1e-8;draw()})
  on('#fit',()=>{const a=parseFlexibleRecords($('#trials').value),grid=parseFlexibleRecords($('#grid').value);const t=+$('#tol').value,r=+$('#radius').value;observer(a,grid,t,r);rows=a;probes=grid;tolerance=t;radius=r;draw()})
  on('#small',()=>{rows=[0,1,2].map(x=>({...trial(x,0,0,0),y:x*1e-5}));probes=[trial(3,0,0,0)];tolerance=radius=1e-8;draw()})
  on('#relay',()=>{rows=[0,1,2,1,0,1,2].map((x,i,a)=>({...trial(x,a[i-1]??0,i,0),y:[0,0,1,1,0,0,1][i]}));probes=[trial(1,2,7,0)];draw()})
  const take=p=>{check(rows.length<128,'Trial limit reached');rows.push({...p,y:p.x**2+2*p.sensor});draw()}
  on('#try',()=>take(test.probe))
  on('#swap',()=>take({...rows[0],sensor:1-rows[0].sensor}))
  on('#outlier',()=>{check(rows.length<128,'Trial limit reached');rows.push({...rows[0],y:rows[0].y+1});draw()})
}

const demoStudy=()=>({name:'Correlated Source Intelligence Study',spec:aiintSourceModel(),entries:[]})
let notebook=demoStudy(),at=0,depth=2,penalty=0,loss='entropy'
function loadStudy(x){
  fuse(compile(x.spec),x.entries)
  notebook=x;at=x.entries.length;page='tomography';tomoTab='fusion';draw()
}
const decimal=x=>x==null?'—':fmt(x)
function fusion(){
  const {name,spec,entries}=notebook,m=compile(spec),s=fuse(m,entries,at)
  let plan
  try{plan=design(m,s,{depth,penalty,loss})}catch(e){plan={reason:e.message}}
  const available=s.available.map(k=>m.channels.find(c=>c.key===k))
  const rowsList=Object.entries(s.bounds).flatMap(([k,b])=>b.map(({label,range})=>[k,label,range]))
  const timeline=range(at+1).map(i=>{
    const f=fuse(m,entries,i)
    return [i,entries[i-1]?.key??'Prior',entries[i-1]?.value??'—',f.roots.length,decimal(f.bits),decimal(f.naiveBits)]
  })
  hydrateAsync(geomAchCache,'v21_geom_ach',()=>runFrozenGeometryAndAchSuite(),()=>page==='tomography'&&tomoTab==='fusion')
  const ga=geomAchCache.data
  main.innerHTML=title('Information Geometry, ACH &amp; <em>Source Fusion</em>','Anisotropic concealment &amp; Aperture SVD information geometry, ICD-203 Analysis of Competing Hypotheses (10 adversarial deception traps), and credal correlated-source fusion.')+
  `${ga?`<div class="spread" style="margin-bottom:18px">
    <section class="audit-card" style="margin:0">
      <div class="row between"><strong>${reg('Information Geometry (Compressing ≠ Erasing)','Frozen V2.1 · Information Geometry (Aperture v3.3-alpha SVD)')} ${bridgeBtn('info_geom_ach')}</strong><span class="risk-pill low">${ga.contraction.contraction_does_not_entail_erasure_proven?'CONTRACTION ≠ ERASURE PROVEN':'CHECK'}</span></div>
      <p style="font-size:13px">Shows why hiding signal strength along one direction does <em>not</em> erase it if an observer can still rotate their probe—and computes exact optimal noise allocation.</p>
      <p style="font-size:13px"><b>Source Eigenvalues:</b> <code>[${(ga.anisotropic.source_eigenvalues||[]).map(fmt).join(', ')}]</code> · <b>Protected Axis:</b> <code>e_${ga.anisotropic.protected_coordinate_index}</code></p>
      <p style="font-size:13px">${h(ga.contraction.distinction_statement)}</p>
      ${Array.isArray(ga.anisotropic.channels)?table(['Channel / Direction','Eigenvalue','Visibility / Gain'],ga.anisotropic.channels.slice(0,6).map(ch=>[ch.id||ch.label||'Axis',fmt(ch.eigenvalue??ch.signal_variance),fmt(ch.visibility??ch.snr??ch.gain)])):''}
      ${more('View Raw JSON · Anisotropic Visibility, Water-Filling & SPD Audits',ga.anisotropic)}
    </section>
    <section class="audit-card" style="margin:0">
      <div class="row between"><strong>Frozen V2.1 · ICD-203 ACH &amp; Adversarial Epistemology</strong><span class="risk-pill ${ga.achBattery.passed?'low':'high'}">${ga.achBattery.passed_count} / ${ga.achBattery.total_count} TRAPS PASSED</span></div>
      <p style="font-size:13px">10 controlled tests catching common intelligence traps (copied rumors, red herrings, order bias, and forced false choices).</p>
      ${table(['Trap','Status','What It Catches'],(ga.achBattery.challenges||[]).map(ch=>[String(ch.id||'').replace(/^ADV-\d+-/,'').replace(/-/g,' '),ch.passed?'PASS':'FAIL',ch.detail||'—']))}
      ${more('View Raw JSON · All 10 Adversarial Epistemology Traps',ga.achBattery.challenges)}
    </section>
  </div>`:'<p>Loading Frozen V2.1 Information Geometry &amp; ICD-203 ACH…</p>'}
  <div class="spread"><section><small>${h(name)} · ${s.left} credits left</small>
  <h2>${s.mixture?s.mixture.filter(x=>x>0).length+' viable states':'Conflicting Evidence'}</h2>
  ${spec.axisNames?'<p>'+spec.axisNames.map((v,i)=>(i+1)+' · '+h(v)).join(' / ')+'</p>':''}
  ${spec.edition?'<aside>Compiled from Case Desk Authorship &amp; Lineage paths. Test delayed clocks or inverted readers directly below.</aside>':''}
  <p>${s.roots.length} independent root clusters · ${s.distributions.length} credal source models · ${s.contradictoryBranches} conflict branches. Bars span min–max probability mass across models.</p>
  <div class="mass">${rowsList.map(([k,l,r])=>`<div><span>${h(k)} · ${h(l)}</span><span class="rail">${r?`<i style="width:${100*r[1]}%"></i><b style="width:${100*r[0]}%"></b>`:''}</span><span>${r?[...new Set(r.map(x=>decimal(100*x)+'%'))].join(' – '):'—'}</span></div>`).join('')}</div>
  <label>As of turn ${at}<input type="range" min="0" max="${entries.length}" id="asof" value="${at}"></label>
  ${table(['Turn','Channel','Seen','Root Clusters','Credal Bits','Naive Bits'],timeline)}
  <p>Naive bits multiply every echoed copy; Credal Bits cluster matching excerpts and assign aligned copies one root vote.</p>
  ${more('Root clusters, derivation links & ablation impact',{groups:s.roots,links:s.links,matched:s.association,variation:s.influence})}
  <div class="row"><button id="journal" class="mini-btn">Export Fusion JSON</button> <button id="copies" class="primary mini-btn">Load Echoed-Reprint Trap</button> <button id="clean" class="mini-btn">Reset Study</button></div>
  </section><section><small>Non-Myopic Collection Planner · target: ${h(m.target??'all variables')}</small>
  <h2>${h(plan.choice??'Pause')}</h2>
  <p>${h(plan.reason??'Minimum expected improvement across source choices, including cost, at this step')} ${decimal(plan.value)}</p>
  <div class="row"><label>Look ahead<select id="depth">${options([1,2,3].map(i=>[i,i+' steps']),depth)}</select></label>
  <label>Minimize<select id="loss">${options([['entropy','Uncertainty'],['decision','Decision error']],loss)}</select></label>
  <label>Cost penalty<input type="number" min="0" step=".01" id="price" value="${penalty}"></label></div>
  ${available.length?`<label>Acquire sensor reading<select id="channel">${options(available.map(c=>[c.key,c.key+' · '+c.cost+' credits']),plan.choice)}</select></label>
  <label>Observation<select id="outcome"></select></label>
  <label>Source excerpt for copy checks<textarea id="excerpt" rows="2" placeholder="Leave empty to assume a fresh source"></textarea></label>
  <label>Derived from (optional)</label>${entries.slice(0,at).map(e=>`<label class="row"><input type="checkbox" data-parent value="${h(e.id)}">${h(e.id+' · '+e.key)}</label>`).join('')}
  <div id="localMedia"></div>
  <button id="admit" class="primary">${at===entries.length?'Record Observation':'Fork at This Turn'}</button>`:'<p>All available channels are spent or held.</p>'}
  ${more('Conditional plan and values',plan)}
  <details><summary>Advanced: Edit Model JSON or Open Exported Study</summary>
  <textarea id="model" aria-label="Model and readings" rows="12">${h(JSON.stringify({name,spec,entries:entries.slice(0,at)},null,2))}</textarea>
  <div class="row"><button id="apply" class="mini-btn">Apply Model JSON</button><label>Import Study (.json)<input id="readJournal" type="file" accept=".json"></label></div></details>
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
      const isOpt=['plate','optical_sensor'].includes(key),isAc=['bell','acoustic_sensor'].includes(key)
      $('#outcome').innerHTML=options(channel().labels.map(v=>[v,v]))
      $('#localMedia').innerHTML=(isOpt||isAc)&&channel().labels.length===2?`<details><summary>Read Local ${isAc?'Acoustic WAV':'Optical PNG'} Calibration File</summary>
      <p>Use an authorized synthetic ${isAc?'mono 16-bit PCM WAV with 1 or 2 tone bursts':'opaque PNG with one bright red/gold mark on a darker field'}. Only the SHA-256 digest and decoded measurements enter this study.</p>
      ${isAc?'<label class="row"><input type="checkbox" id="continuity">Assume dropout-free capture of continuous test tones</label>':''}
      <input type="file" aria-label="Calibration signal" id="signal" accept="${isAc?'.wav':'.png'}"><div id="signalResult"></div></details>`:''
      if($('#signal'))$('#signal').onchange=async e=>{
        const file=e.target.files[0],targetEl=$('#signalResult')
        check(file&&file.size<5000000,'Select a file under 5 MB')
        measured=null;targetEl.textContent='Reading…'
        const reading=await readLocal(file,isOpt?'plate':'bell',$('#continuity')?.checked??false)
        if(!targetEl.isConnected)return
        const {value,envelope,...stats}=reading.result
        const graph=envelope?`<svg class="chart" viewBox="0 0 500 90" aria-label="Audio envelope"><path d="${envelope.map((v,i)=>'M'+i*500/envelope.length+' 90v-'+(85*v/Math.max(1,stats.peak))).join('')}" stroke="#eec17f" stroke-width="2"/></svg>`:''
        targetEl.innerHTML=graph+`<p>${value==null?'Abstained. Use a manual reading or choose a different sample.':'Proposed · '+h(channel().labels[value])}</p>`+more('Calibration details',stats)
        if(value!=null){$('#outcome').value=channel().labels[value];measured={digest:reading.digest,stats,proposed:channel().labels[value]}}
      }
    }
    $('#channel').onchange=refill;refill()
    on('#admit',()=>{
      const item={id:'r'+at,sequence:at,key:channel().key,value:$('#outcome').value,source:$('#excerpt').value,parents:$$('[data-parent]:checked').map(b=>b.value),observed:new Date().toISOString()}
      if(measured){item.artifact={...measured,overridden:item.value!==measured.proposed};item.source='sha256 '+measured.digest}
      const next=[...entries.slice(0,at),item];fuse(m,next)
      if(at<entries.length)save('Recon_Salon_Previous_Study',notebook)
      notebook={name,spec,entries:next};at++;draw('#channel')
    })
  }
  on('#apply',()=>loadStudy(JSON.parse($('#model').value)))
  on('#journal',()=>save('Recon_Salon_Fusion',{name,spec,entries:entries.slice(0,at),bounds:s.bounds,plan}))
  if($('#readJournal'))$('#readJournal').onchange=async e=>{const f=e.target.files[0];check(f&&f.size<4000000,'Study exceeds 4 MB');const {name,spec,entries}=readJSON(await f.text(),4000000);loadStudy({name,spec,entries})}
  on('#clean',()=>loadStudy(demoStudy()))
  on('#copies',()=>loadStudy({...demoStudy(),entries:['primary_feed','echo_reprint'].map((key,sequence)=>({id:'r'+sequence,sequence,key,value:'1',source:sequence?'NIGHT SHIFT anomalous carrier drift!':'Night shift anomalous carrier drift.',parents:[]}))}))
}

async function readLocal(file,key,continuous){
  const bytes=await file.arrayBuffer(),v=new DataView(bytes)
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('')
  if(key==='plate'){
    check(v.getUint32(0)===0x89504e47&&v.getUint32(4)===0x0d0a1a0a&&v.getUint32(16)*v.getUint32(20)<=4000000,'Choose a PNG up to four megapixels')
    const p=await createImageBitmap(file),c=document.createElement('canvas')
    try{c.width=p.width;c.height=p.height;const ctx=c.getContext('2d');ctx.drawImage(p,0,0);return {digest,result:inspectPlate(ctx.getImageData(0,0,c.width,c.height).data,c.width)}}
    finally{p.close()}
  }
  const tag=i=>v.getUint32(i)
  check(tag(0)===0x52494646&&tag(8)===0x57415645&&tag(12)===0x666d7420&&v.getUint16(20,true)===1&&v.getUint16(22,true)===1&&v.getUint16(34,true)===16,'Use 16-bit PCM mono WAV')
  for(let j=12;j+8<=v.byteLength;){
    const n=v.getUint32(j+4,true);check(j+8+n<=v.byteLength,'Truncated WAV')
    if(tag(j)===0x64617461){const samples=new Int16Array(n/2);for(let i=0;i<samples.length;i++)samples[i]=v.getInt16(j+8+i*2,true);return {digest,result:resolveBursts(samples,v.getUint32(24,true),continuous)}}
    j+=8+n+(n%2)
  }
  throw Error('No audio payload')
}

// ============================================================================
// Secondary Lab Tools: 3D Signal Space, 3D IR Audit, Legacy Table, Boundaries
// ============================================================================
const defaultCase={axes:['mark','shift','copy'],budget:3,values:[['Sensor A',1,'01010101'],['Sensor B',1,'00110011'],['Sensor C',1,'00001111']]}
let q,read,finish,events,pin,peek,decision,assistance,pending,hint,asOf,reviews,bundle,report,objective='expected',target=null
function start(next){q=next;const hidden=random(q.prior.length);read=key=>q.ops.find(o=>o.key===key).values[hidden];finish=()=>hidden;events=[];pin=null;peek='';decision=null;assistance=[];pending=null;hint='';asOf=0;reviews=[];bundle=null;report=null;target=null}
start(survey('pilot'))
const op=k=>q.ops.find(o=>o.key===k)
const world=i=>q.axes.map((a,j)=>a+' '+bit(i,j)).join('  ·  ')
const valid=(o,s)=>!s.used.includes(o.key)&&o.cost<=s.budget&&(!o.after||s.used.includes(o.after))
function observe(o,value,method){
  const before=replay(q,events)
  const e={key:o.key,value,method,artifact:q.kind,edition:q.variant??'custom',authority:o.authority,channel:o.channel,interval:[events.length,events.length+1],cost:o.cost,corruption:o.suspect?'untrusted':'unassessed',remaining:before.budget-o.cost,derivedFrom:o.after?[o.after]:[],alternatives:o.labels,transform:o.note}
  const after=replay(q,[...events,e]);events.push(e);asOf=events.length;pending=null;hint='';peek=''
  notice(o.name+' · '+o.labels[value]+' · '+after.ids.length+' compatible');draw('#next')
}
let tiltFlip=-1
function glyph(channel){
  let lines=range(8).map(i=>'<ellipse cx="24" cy="24" rx="18" ry="8" transform="rotate('+(i*22.5)+' 24 24)"/>').join('')
  if(channel==='visual')lines='<path d="M2 24Q24 -5 46 24Q24 53 2 24Z"/><circle cx="24" cy="24" r="12"/><circle cx="24" cy="24" r="6"/>'
  if(channel==='acoustic')lines=range(13).map(i=>{const y=2+Math.abs(15*Math.sin(i*Math.PI/6)*Math.cos(i*.9));return '<path d="M'+(3+i*3.5)+' '+(24-y)+'v'+2*y+'"/>'}).join('')
  return '<svg viewBox="0 0 48 48" stroke="currentColor" fill="none" stroke-width="1.2">'+lines+'</svg>'
}
function play(){
  const s=replay(q,events),remain=q.ops.filter(o=>valid(o,s)),live=decision==null
  const sources=events.filter(e=>e.key.startsWith('slip')).map(e=>e.transform),c=roots(sources)
  main.innerHTML=`<div class="split proscenium"><section class="survey">
  <div class="axis"><small>Fig. ${folio(Object.keys(stock).indexOf(q.kind))} &nbsp; / &nbsp; 3D observation space</small><span class="plain">${fmt(s.frames.at(-1).bits)} bits &nbsp; · &nbsp; ${s.ids.length} of ${q.prior.length} worlds</span></div>
  <figure>${plateMarkup(q,s,pin)}<figcaption class="row between"><div class="row rotation"><button id="left" aria-label="Rotate left">↶</button><button id="right" aria-label="Rotate right">↷</button><button id="tilt" aria-label="Tilt viewpoint">⤢</button><button id="swapView">${engraved?'Sculpture':'Etching'}</button></div><span class="legend">Drag to turn · Select a number</span></figcaption></figure>
  <div class="readout"><div class="row between"><strong id="selected">${pin===null?'Each ribbon traces a possible world.':'№ '+folio(pin)+' · '+h(world(pin))}</strong>
  ${live?`<select id="choose" aria-label="Inspect world"><option value="">Inspect a world</option>${options(range(q.prior.length).map(i=>[i,folio(i)+" · "+world(i)+(s.ids.includes(i)?"":" · excluded")]),pin)}</select><button id="lock" ${pin===null||pending?'disabled':''}>Commit finding</button>`:''}</div></div>
  <div class="row"><button class="tab" id="help">Ask for a hint</button><button class="tab" id="lab">Replay in 3D IR Audit</button>${live?'<button class="tab" id="reveal">Reveal</button>':''}</div>
  ${hint?'<aside>'+h(hint)+'</aside>':''}
  <details><summary>Inspect observation table</summary>${table(['№',...q.ops.map(o=>o.name)],range(q.prior.length).map(i=>[folio(i),...q.ops.map(o=>o.suspect?'—':o.labels[o.values[i]])]))}</details>
  </section><section id="next" tabindex="-1">
  <div class="row between picker"><select id="case" aria-label="Casebook">${options([...Object.entries(stock).map(([k,v],i)=>[k,folio(i)+'  '+v[0]]),['custom','Compose a case']],q.kind)}</select><button id="new">New case &nbsp; ＋</button></div>
  <div class="row between"><small>3D Signal Space &nbsp; / &nbsp; ${folio(q.variant??0)}</small><div class="turns" aria-label="${s.budget} turns left">${range(q.budget).map(i=>'<i class="'+(i<s.budget?'remaining':'')+'"></i>').join('')}<span>${s.budget} turns</span></div></div>
  <h1>${h(q.title)}</h1><p>${h(q.brief)}</p>
  ${decision?`<aside><h3>${decision.result}</h3><p>Sealed world ${folio(decision.truth)} · ${h(world(decision.truth))}</p><strong>${h(decision.mode)}</strong><button id="transfer" class="primary">Open 3D IR Audit</button> <button id="again">Next case</button></aside>`:''}
  <div id="reading"></div>
  ${live&&!pending?q.ops.map(o=>`<div class="action"><div class="motif" aria-hidden="true">${glyph(o.channel)}</div><div><small>${h(o.channel)} · ${o.cost} turn${o.cost===1?'':'s'}</small><h3>${h(o.name)}</h3><p>${h(o.note)}</p></div><button data-key="${o.key}" ${valid(o,s)?'':'disabled'} class="${o===remain[0]?'primary':''}">${s.used.includes(o.key)?h(o.labels[events.find(e=>e.key===o.key).value]):o.after&&!s.used.includes(o.after)?'Locked':o.cost>s.budget?'Spent':'Acquire'}</button></div>`).join(''):''}
  <div class="lined"><small>Observation log &nbsp; / &nbsp; ${events.length}</small>${events.length?'<ol>'+events.map(e=>`<li>${h(op(e.key).name)} · <b>${h(op(e.key).labels[e.value])}</b> · ${h(e.method)}</li>`).join('')+'</ol>':'<p>Acquire any channel to narrow compatible hypotheses.</p>'}${sources.length>1?`<aside>${sources.length} slips · ${c.clusters} text-overlap cluster(s).</aside>`:''}</div></section></div>
  <details id="maker"><summary>Compose custom binary case</summary><textarea rows="6" id="grammar">${h(JSON.stringify(defaultCase,null,1))}</textarea><button id="create">Deal hidden world</button></details>`
  instrument=strings(q,s,pin,peek,engraved)
  on('#left',()=>instrument.change(-.3,0,1));on('#right',()=>instrument.change(.3,0,1))
  $('#tilt').onclick=()=>{instrument.change(0,tiltFlip*1.1,1);tiltFlip*=-1}
  on('#swapView',()=>{engraved=!engraved;draw('#swapView')})
  on('#new',()=>{const kind=$('#case').value;if(kind==='custom'){$('#maker').open=true;$('#grammar').focus();return}start(survey(kind,random(8)));openPage('play')})
  if($('#choose'))$('#choose').onchange=e=>{pin=e.target.value===''?null:+e.target.value;draw('#choose')}
  on('#create',()=>{start(custom(JSON.parse($('#grammar').value)));openPage('play')})
  $$('[data-world]').forEach(g=>{g.onclick=()=>{pin=+g.dataset.world;draw('[data-world="'+pin+'"]')}})
  $$('[data-key]').forEach(b=>{
    const o=op(b.dataset.key)
    b.onclick=()=>{
      if(pending||decision||!valid(o,replay(q,events)))return
      const v=read(o.key)
      if(o.key==='bell'||o.key==='plate'){const data=o.key==='bell'?chime(v):plate(v);pending={o,data};draw('#next')}
      else observe(o,v,'direct')
    }
  })
  if(pending){
    const {o,data}=pending,audio=o.key==='bell'
    $('#reading').innerHTML=`<aside><small>${h(o.name)}</small>${audio?'<audio controls></audio>':'<canvas width="320" height="144"></canvas>'}<div class="row"><button id="zero">${o.labels[0]} · 0</button><button id="one">${o.labels[1]} · 1</button><button id="auto">Read for me</button><button id="absolute">Fixed threshold</button></div></aside>`
    if(audio){mediaURL=URL.createObjectURL(wav(data));$('audio').src=mediaURL}
    else $('#reading canvas').getContext('2d')?.putImageData(new ImageData(data,320,144),0,0)
    on('#zero',()=>observe(o,0,'manual'));on('#one',()=>observe(o,1,'manual'))
    const decode=fixed=>{const res=audio?(fixed?readChime(data):relativeChime(data)):(fixed?readPlate(data,320):relativePlate(data,320));if(res===null){notice('Instrument abstained.');return}observe(o,res,fixed?'fixed':'relative')}
    on('#auto',()=>decode(false));on('#absolute',()=>decode(true))
  }
  on('#help',()=>{const p=policy(q,s),k=p.key;hint=k?op(k).name+' · expected remaining '+fmt(p.loss)+' bits.':'Terminal state.';draw('#help')})
  const close=rev=>{const truth=finish();decision={truth,finding:rev?null:pin,mode:rev?'revealed':'independent',result:rev?'Answer revealed':truth===pin?'Reconstruction supported':'A different world survived'};pending=null;draw('#transfer')}
  on('#lock',()=>close(false));on('#reveal',()=>close(true))
  on('#again',()=>{const ks=Object.keys(stock);start(survey(ks[(ks.indexOf(q.kind)+1)%ks.length],random(8)));openPage('play')})
  on('#lab',()=>openPage('bench'));on('#transfer',()=>openPage('bench'))
}

let faultLimit=1
function bench(){
  const s=replay(q,events,asOf),plan=policy(q,s,{objective,target}),robust=resilience(q,events.slice(0,asOf),faultLimit,target),proof=obstruction(q,s.ids,target===null?i=>i:i=>bit(i,target))
  main.innerHTML=title('3D <em>IR Audit</em>','Replay '+h(q.title)+' turn-by-turn and verify exported ReconIR receipts.')+
  `<div class="spread"><section>${braid(s.frames,q.prior.length)}<label>As of turn ${asOf}<input type="range" id="at" min="0" max="${events.length}" value="${asOf}"></label>
  ${table(['Turn','Instrument','Turns left','Worlds','Bits'],s.frames.map((f,j)=>[j,j?op(events[j-1].key).name:'Start',f.budget,f.ids.map(folio).join(', '),fmt(f.bits)]))}
  <label>Faulty source allowance<select id="faults">${options([0,1,2,3].map(n=>[n,n]),faultLimit)}</select></label>
  <p>${robust.candidates.length} compatible · worst ${robust.plan.worst} surviving.</p>
  <button id="export" class="primary">Verify &amp; Export ReconIR</button> <label>Verify Saved ReconIR<input type="file" id="verify" accept=".json"></label><div id="verified"></div></section>
  <section><h2>${h(plan.key?op(plan.key).name:'Stop here')}</h2>
  ${table(['Minimal Jamming Cuts'],proof.cuts.map(c=>[c.map(k=>op(k).name).join(' + ')||'Already ambiguous']))}
  <button id="remodel" class="primary">Examine in Source Fusion</button> <button id="return">Back to 3D Space</button></section></div>`
  $('#faults').onchange=e=>{faultLimit=+e.target.value;draw('#faults')}
  $('#at').oninput=e=>{asOf=+e.target.value;draw('#at')}
  on('#remodel',()=>loadStudy(fromSurvey(q,events,asOf)))
  on('#return',()=>openPage('play'))
  on('#export',async()=>{bundle=await toBench(q,structuredClone(events),decision,structuredClone(assistance),structuredClone(reviews));report=await importAndQualifyReconIRBundle(bundle);check(report.valid,report.errors.join(' '));notice(report.verified_node_count+' nodes verified');save('Recon_Salon_ReconIR',bundle)})
  $('#verify').onchange=async e=>{const f=e.target.files[0];check(f&&f.size<2000000,'Choose a receipt under 2 MB');const raw=await f.text(),checked=await importAndQualifyReconIRBundle(raw);$('#verified').innerHTML=dump(checked);if(checked.valid){const restored=await recoverSurvey(JSON.parse(raw));$('#verified').insertAdjacentHTML('beforeend',`<p>${h(restored.assessment)}</p>`)}}
}

let seat=null,outgoing=null,draftShare=null,responding=null
function duet(){
  const s=seat?.status(),mode=s?.intro.mode??responding?.body.mode??modes[0]
  main.innerHTML=title('Legacy Unpinned <em>Exchange Table</em>','Deprecated memory-only 2P rehearsal without out-of-band key pinning. Prefer Blind Exchange (2P) for pinned ECDSA P-256 sessions and LLM Masked Duels.')+
  `<div class="audit-card"><p>Use <b>3. Blind Exchange (2P)</b> for both Text/LLM Masked Duels and Pinned ECDSA P-256 exchanges with IndexedDB multi-slot recovery.</p><button id="goExch" class="primary">Open Blind Exchange (2P)</button></div>`
  on('#goExch',()=>openPage('exchange'))
}

function boundaries(){
  main.innerHTML=title('Epistemic Boundaries &amp; <em>Access Posture</em>','Honest claim ceilings, non-amplification guardrails, local CLI harvesting, and staged TD613 Giving-style Operator Secret membrane readiness.')+
  `<div class="ops-grid">
    <section class="ops-card"><small>Boundary 01 · Custody</small><h3>Local Execution ≠ External Custody</h3><p>Browser clocks, local JSON, and single-device IndexedDB state can be inspected or rewritten by the host operator. Formal blind custody requires out-of-band key pinning across isolated devices/profiles and external chronology anchors.</p></section>
    <section class="ops-card"><small>Boundary 02 · Philology</small><h3>Structural Overlap ≠ Authorship Proof</h3><p>6-family structural matches, variable-invariant formulas, and Viterbi multi-parent routes remain ranked attribution hypotheses alongside common-form convergence. Human investigator closure remains mandatory.</p></section>
    <section class="ops-card"><small>Boundary 03 · Paper II</small><h3>Late Registration ≠ Rupture</h3><p>Rupture requires finite operation and incomplete closure (<code>closure &lt; 1</code>), never long bureaucratic latency alone. Stage-5 survival coordinates are parameter-dependent synthetic models, not empirical clinical fits.</p></section>
    <section class="ops-card"><small>Boundary 04 · Staged Access &amp; Open Conjectures</small><h3>Operator Secret Membrane (Post-CI) &amp; ADR-008</h3><p><b>Social-Field Thermodynamics</b> (<code>(ambient AI ⊆ institutional AI) ⊢ laws of thermodynamics ∈₌ social field theory</code>) remains honestly typed as <b>[OC] Open Conjecture</b> under ADR-008 (never promoted as demonstrated physical law). Once CI is approved, hosted deployment wires cleanly into TD613 Giving’s revocable signed-session membrane (<code>SIGNED_OPERATOR_SESSION</code>) gating <code>/wild-field/recon-salon/</code> without altering any frozen scientific engine.</p></section>
  </div>
  ${renderFieldGlossary()}
  <div class="audit-card"><small>Optional Zero-Dependency Workstation Companion</small><h3>Local CLI Specimen Harvester</h3>
  <p>Because standalone browser HTML files enforce CORS and cannot scrape external indices directly, use the opt-in local CLI harvester to normalize local folders, ChatGPT/Claude chat exports, and authorized public HTTPS URLs into a drop-in <code>.recon-case.json</code> bundle:</p>
  <pre>node scripts/recon-harvest.mjs --dir ./notes --chat ./conversations.json --url https://example.org/public.txt --control ./boilerplate.txt -o case.recon-case.json</pre></div>`
}

function renderPacketVerifier(){
  main.innerHTML=title('External Salon <em>Packet Verifier</em>','Check whether a saved 2-player blind reconstruction packet is authentic and untampered—without trusting the sender’s word. Upload or paste any V2.1 packet, or generate a live verified sample below. '+bridgeBtn('blind_duel'))+
  `<div class="audit-card">
    <div class="row between">
      <label style="margin:0">Upload Salon Packet (.json)<input id="extPktFile" type="file" accept=".json,application/json"></label>
      <button id="loadSamplePacket" class="mini-btn">Load &amp; Verify Sample V2.1 Packet</button>
    </div>
    <label>Or Paste Salon Packet JSON<textarea id="extPktJson" rows="6" placeholder='{"schema":"td613.wild-field.reconstruction-lab.salon-packet/v1",...}'>${h(extPacketJson)}</textarea></label>
    <details><summary>Optional: Cryptographic Salt Openings &amp; Trusted Public Keys (JWK Map)</summary>
      <div class="param-grid">
        <label>Ground-Truth Salt Hex (optional)<input id="extGtSalt" type="text" value="${h(extGtSalt)}" placeholder="64-hex salt"></label>
        <label>Parameters Salt Hex (optional)<input id="extParamsSalt" type="text" value="${h(extParamsSalt)}" placeholder="64-hex salt"></label>
      </div>
      <label>Trusted Public Keys JWK Map JSON (optional)<textarea id="extKeys" rows="2" placeholder='{"Analyst_A": {...}}'>${h(extTrustedKeys)}</textarea></label>
    </details>
    <div class="row">
      <label class="row"><input id="extReqArch" type="checkbox" ${extRequireArchived?'checked':''}>Require complete 7-state ARCHIVED lifecycle</label>
      <button id="runExtVerify" class="primary">Verify External Salon Packet (Fail-Closed)</button>
    </div>
    ${extVerifyErr?`<p class="bad">${h(extVerifyErr)}</p>`:''}
    ${extVerifyResult?`<div class="audit-card ${extVerifyResult.integrity.valid?'':'is-warn'}">
      <div class="row between"><strong>Verification Standing</strong><span class="risk-pill ${extVerifyResult.integrity.valid?'low':'high'}">${extVerifyResult.integrity.valid?'PACKET INTEGRITY VERIFIED':'FAIL-CLOSED REJECTED'}</span></div>
      <p><b>Structure Valid:</b> ${extVerifyResult.structure.valid?'YES':'NO'} · <b>Eligible as Independent Blind Evidence:</b> <code>${extVerifyResult.blindAudit.eligible_as_independent_blind_evidence?'YES':'NO ('+h((extVerifyResult.blindAudit.ineligible_reasons||[]).join(', ')||'demo/post-reveal')+')'}</code></p>
      ${more('Full Integrity, Structure & Blind-Eligibility Audit',extVerifyResult)}
    </div>`:''}
  </div>`
  if($('#extPktFile'))$('#extPktFile').onchange=async e=>{const f=e.target.files[0];if(f){extPacketJson=await f.text();draw()}}
  if($('#extPktJson'))$('#extPktJson').oninput=e=>{extPacketJson=e.target.value}
  if($('#extGtSalt'))$('#extGtSalt').oninput=e=>{extGtSalt=e.target.value}
  if($('#extParamsSalt'))$('#extParamsSalt').oninput=e=>{extParamsSalt=e.target.value}
  if($('#extKeys'))$('#extKeys').oninput=e=>{extTrustedKeys=e.target.value}
  if($('#extReqArch'))$('#extReqArch').onchange=e=>{extRequireArchived=e.target.checked}
  on('#loadSamplePacket',async()=>{
    extVerifyErr='';extVerifyResult=null
    const sample=await buildSampleVerifiedSalonPacket()
    extPacketJson=JSON.stringify(sample.packet,null,2)
    extGtSalt=sample.groundTruthSaltHex
    extParamsSalt=sample.parametersSaltHex
    extVerifyResult=await verifyExternalSalonPacket(sample.packet,{groundTruthSaltHex:extGtSalt,parametersSaltHex:extParamsSalt,requireArchived:extRequireArchived})
    notice('Generated & verified live ECDSA P-256 V2.1 sample Salon packet')
    draw()
  })
  on('#runExtVerify',async()=>{
    extVerifyErr='';extVerifyResult=null
    try{
      const pkt=JSON.parse(extPacketJson)
      const keys=extTrustedKeys.trim()?JSON.parse(extTrustedKeys):null
      extVerifyResult=await verifyExternalSalonPacket(pkt,{groundTruthSaltHex:extGtSalt.trim(),parametersSaltHex:extParamsSalt.trim(),trustedPublicKeysJwk:keys,requireArchived:extRequireArchived})
      notice(extVerifyResult.integrity.valid?'Salon packet verified fail-closed':'Salon packet rejected fail-closed')
    }catch(err){extVerifyErr='Verification error: '+(err?.message||String(err))}
    draw()
  })
}

function summarizeLatifaInquiries(inqObj){
  if(!inqObj||typeof inqObj!=='object')return []
  const entries=Array.isArray(inqObj)?inqObj.map((v,i)=>[`Q${i+1}`,v]):Object.entries(inqObj)
  const labels={
    inquiries_1_and_2_anisotropic_and_relational:['Q1–Q2','Anisotropic Susceptibility & Relational Survival (G0..G6)'],
    inquiry_3_cross_coordinate_interference:['Q3','Cross-Coordinate Measurement Interference & Residue Independence'],
    inquiry_4_epistemic_hysteresis:['Q4','Epistemic Hysteresis Under All 24 Evidence-Order Permutations'],
    inquiry_5_lab_classification_stability:['Q5','Lab Classification & Abstention Stability Across 3 Epochs'],
    inquiry_6_cross_representation_generalization:['Q6','Cross-Representation Generalization (Anchor-Free Prose & Absent Targets)'],
  }
  return entries.map(([k,v])=>{
    const [id,titleLbl]=labels[k]||[k,k.replace(/_/g,' ')]
    let finding='Exploratory probe completed'
    if(v?.anchor_free_paraphrase_probe)finding=`Anchor-free paraphrase recovered: ${v.anchor_free_paraphrase_probe.recovered?'Yes':'No (limitation confirmed)'} · Absent-target false match: ${v.absent_same_domain_false_match_probe?.false_match_occurred?'Yes (confirms open-candidate need)':'No'}`
    else if(Array.isArray(v?.grade_ladder_rows))finding=`Evaluated ${v.grade_ladder_rows.length} perturbation grades (G0..G6) separating lexical vs. relational survival`
    else if(v?.coupled_pair_count!=null)finding=`${v.coupled_pair_count} coupled coordinate pairs (|r|≥0.70) · residue independence audited`
    else if(v?.ach_order_invariant!=null)finding=`ACH 24-permutation order invariant: ${v.ach_order_invariant?'YES (0 hysteresis)':'NO'} · recency-biased mock drifted: ${v.mock_recency_drifted?'YES':'NO'}`
    else if(v?.epochs_tested!=null||v?.canonical_aperture_untouched!=null)finding=`Epochs tested: ${v.epochs_tested??3} · canonical Aperture hold preserved untouched`
    return [id,titleLbl,finding,v?.standing||v?.status||'OPEN_EXPLORATORY']
  })
}

function renderV21Audits(){
  const r=v21AuditData?.report
  const k=v21AuditData?.kind
  main.innerHTML=title('Frozen V2.1 <em>Scientific Audits</em>','Run the untouched 9d88e3c4 verification engines live in your browser to confirm every guardrail, finite world, custody campaign, and Latifa open question directly. '+bridgeBtn('drills_minimax'))+
  `<div class="audit-card">
    <div class="row">
      <button id="runV21Gates" class="${v21AuditKind==='gates'?'primary':''}">Run Gates A–H Live</button>
      <button id="runV21Finite" class="${v21AuditKind==='finite'?'primary':''}">Run 10 Finite Worlds &amp; S₃ Lag</button>
      <button id="runV21Latifa" class="${v21AuditKind==='latifa'?'primary':''}">Run Latifa Inquiry Reserve (6 Questions)</button>
      <button id="runV21Camp" class="${v21AuditKind==='v21'?'primary':''}">Run Full V2.1 Custody Campaign</button>
    </div>
    ${v21AuditBusy?'<p>Executing frozen 9d88e3c4 scientific engine live…</p>':''}
    ${r&&k==='gates'?`<div class="lined">
      <div class="row between"><strong>Gates A–H Qualification Suite</strong><span class="risk-pill low">${r.scientific_qualification_status.gates_passed_count} / ${r.scientific_qualification_status.gates_total_count} PASSED</span></div>
      <p style="font-size:13px"><b>Canonical Scientific SHA-256:</b> <code>${h(r.canonical_scientific_sha256.slice(0,24))}…</code> · <b>Western Horizon:</b> <code>${h(r.scientific_qualification_status.western_horizon_status)}</code></p>
      ${table(['Gate','Status','Summary'],r.gates.map(g=>[g.gate,g.passed?'PASS':'FAIL',g.summary]))}
    </div>`:''}
    ${r&&k==='finite'?`<div class="lined">
      <div class="row between"><strong>Finite Worlds &amp; S₃ Schedule–State Identifiability Lag</strong><span class="risk-pill low">${r.passed_count} / ${r.total_count} VERIFIED</span></div>
      <p style="font-size:13px"><b>S₃ Lag:</b> τ_schedule = <code>${r.s3_schedule_state_atlas.tau_schedule}</code> &lt; τ_state = <code>${r.s3_schedule_state_atlas.tau_state_on_unimodular}</code> · Western Horizon Twin DPI: <code>${r.dpi_checks.western_horizon_twin.passed?'HOLD (I=0)':'FAIL'}</code></p>
      ${table(['ID','Status','Guardrail'],r.assertions.map(a=>[a.id,a.passed?'VERIFIED':'FAILED',a.name]))}
    </div>`:''}
    ${r&&k==='latifa'?`<div class="lined">
      <div class="row between"><strong>Latifa Inquiry Reserve (6 Frontier Open Questions)</strong><span class="risk-pill low">${h(r.exploratory_status)}</span></div>
      <p style="font-size:13px"><b>Canonical Aperture Hold Preserved:</b> <code>${h(typeof r.canonical_aperture_hold==='object'?(r.canonical_aperture_hold.status||JSON.stringify(r.canonical_aperture_hold)):String(r.canonical_aperture_hold))}</code></p>
      ${table(['ID','Open Question','Key Empirical Finding','Standing'],summarizeLatifaInquiries(r.inquiries))}
      ${more('View Raw JSON · Full Latifa Inquiry Reserve',r)}
    </div>`:''}
    ${r&&k==='v21'?`<div class="lined">
      <div class="row between"><strong>Full V2.1 Custody-Enforced Campaign + 3-Arm Mock Frontier</strong><span class="risk-pill low">${r.scientific_claim_status.campaign_engineering_checks_passed?'ALL CHECKS PASSED':'CHECK'}</span></div>
      <p style="font-size:13px"><b>Custody Sessions Verified:</b> <code>${r.custody_enforcement_summary.custody_sessions_verified}/${r.custody_enforcement_summary.custody_sessions_executed}</code> · <b>Canonical Scientific SHA-256:</b> <code>${h(r.canonical_scientific_sha256.slice(0,24))}…</code></p>
      ${more('Comparable Baselines, 3-Arm Mock & Preserved Counterexamples',r)}
    </div>`:''}
  </div>`
  const runAudit=async kind=>{
    v21AuditKind=kind;v21AuditBusy=true;draw()
    try{v21AuditData=await runFrozenV21Audit(kind);notice('Frozen V2.1 audit complete: '+kind)}
    catch(err){notice('Frozen V2.1 audit error: '+(err?.message||String(err)))}
    finally{v21AuditBusy=false;draw()}
  }
  on('#runV21Gates',()=>runAudit('gates'))
  on('#runV21Finite',()=>runAudit('finite'))
  on('#runV21Latifa',()=>runAudit('latifa'))
  on('#runV21Camp',()=>runAudit('v21'))
}

const textDuel=createTextDuel({
  $,$$,h,options,more,on,draw,notice,save,
  sendToCaseDesk:async({title:tTitle,secretText:sec,maskedClue:clue})=>{
    await addSpecimenRaw({title:tTitle+' (Secret Original)',text:sec,scope:'PRIVATE',when:[docs.length+1,docs.length+1],genre:'duel-secret',notes:'Piped from Text/LLM Blind Duel',control:false})
    aacpText=clue
    reconTargetText=clue
    scope='COMPARE'
    const nonCtrl=docs.filter(d=>!d.control)
    aacpResult=await redactionStressTest(nonCtrl,aacpText,docs.filter(d=>d.control))
    page='desk';deskTab='sight';draw();notice('Piped Secret Original & Masked Clue into Sight-Setting & Open Reconstruction Ψ(X)')
  }
})

const trip=expedition({
  $,$$,main,h,options,table,dump,more,save,on,draw,openPage,notice,random,
  pushFirewall:rowsData=>{
    estate={training:rowsData.training,held:rowsData.held}
    estateTitle='Scenario Builder Audit ('+rowsData.secretAxisName+' secret · '+rowsData.useAxisName+' utility · cols: '+rowsData.columnNames.join(', ')+')'
    page='desk';deskTab='firewall';draw()
  }
})

draw()
