import {partition,unique,check,range,total,policy,replay} from './field.js'
import {sha256Hex} from '../../reconstruction-lab/types-and-custody.js'

const words=text=>text.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu)??[]
const grams=(a,n)=>a.slice(n-1).map((_,i)=>a.slice(i,i+n).join(' '))
const overlap=(a,b)=>a.filter(x=>b.has(x))
export function signatures(text) {
  const w=words(text), lines=text.split(/[.!?;\n]+/).map(words).filter(l=>l.length)
  const expressions=text.match(/[\p{L}\d]+\s*[=+*/^−-]\s*[\p{L}\d]+/gu)??[]
  const token=t=>/^\d+$/.test(t)?'#':t.length<4?t:'_'
  return unique([
    ...grams(w,3).map(s=>'phrase '+s),
    ...grams(w.map(token),5).map(s=>'syntax proxy '+s),
    ...lines.map(l=>'cadence '+l.length+'/'+l.map(t=>t.length).join('-')),
    ...lines.flatMap(l=>grams(l,3).map(s=>'arc '+s.split(' ').filter((_,i)=>i!==1).join('→'))),
    ...expressions.map(x=>'formula '+x.replace(/\s/g,'').replace(/\p{L}+/gu,'v')),
    ...grams(lines.map(l=>l[0]),2).map(s=>'order '+s)
  ])
}

// Conservative association hypotheses. Single-link bridges are disclosed, never used as proof of identity.
export function roots(texts) {
  const a=texts.map(t=>words(t)), sets=a.map(w=>new Set(grams(w,3)))
  const edges=[], labels=range(a.length)
  for(let i=0;i<a.length;i++) for(let j=0;j<i;j++) {
    const same=a[i].length>0&&a[i].join(' ')===a[j].join(' ')
    const match=overlap([...sets[i]],sets[j]).length
    const ratio=match/Math.max(1,Math.min(sets[i].size,sets[j].size))
    if(!same&&(match<3||ratio<.72)) continue
    edges.push({i,j,match,ratio,same})
    const old=labels[i]
    labels.forEach((v,k)=>{if(v===old)labels[k]=labels[j]})
  }
  return {edges,labels,clusters:unique(labels).length}
}

export function locatorPlan(s,strip=true){
  check(typeof s==='string'&&s.length<=8192&&/^https:\/\/[^/?#]+/i.test(s)&&!/[\\\s\u0000-\u001f\u007f]/.test(s)&&!/%(?![\da-f]{2})/i.test(s),'Invalid public locator')
  const u=new URL(s)
  check(!u.username&&!u.password&&!u.port&&!/^(localhost$|.*\.(?:local|localhost|internal|home|lan|onion|arpa)$|\[|[\d.]+$)/i.test(u.hostname.replace(/\.$/,''))&&u.hostname.includes('.')&&!u.hostname.endsWith('.'),'Select one public HTTPS document')
  const [base]=s.split('#'),idx=base.indexOf('?'),removed=[]
  const keep=idx<0?[]:base.slice(idx+1).split('&').filter((arg,i)=>{
    const k=decodeURIComponent(arg.split('=')[0])
    check(!/^(?:access_token|api[_-]?key|token|password|authorization|x-amz-credential)$/i.test(k),'Use a credential-free public locator')
    if(strip&&/^(utm_|mc_|fbclid$|gclid$|msclkid$|dclid$|igshid$|_ga$)/i.test(k)){removed.push(i);return false}
    return true
  })
  const transformedLocator=idx<0?base:base.slice(0,idx)+(keep.length?'?'+keep.join('&'):'')
  const retrievalLocator=new URL(transformedLocator).href
  return {submittedLocator:s,transformedLocator,removed,strip,retrievalLocator,normalized:retrievalLocator!==transformedLocator}
}
export const sourceURL=s=>locatorPlan(s).retrievalLocator
export async function acquirePublic(url,request=fetch,authorization=null) {
  const plan=locatorPlan(url,authorization?.strip??true),uri=plan.retrievalLocator
  check(authorization?authorization.locator===uri&&authorization.public===true:request!==fetch,'Authorize this exact public GET first')
  const r=await request(uri,{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',cache:'no-store',mode:'cors',signal:AbortSignal.timeout(10000)})
  check(r.ok&&/^(text\/(plain|html|markdown)|application\/json)\b/i.test(r.headers.get('content-type')||''),'Need a CORS-readable text edition')
  const reader=r.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true})
  let size=0, text=''
  try {
    while(true){
      const {done,value}=await reader.read()
      if(done)break
      size+=value.length
      check(size<=64000,'64 KB acquisition limit')
      text+=decoder.decode(value,{stream:true})
    }
    text+=decoder.decode()
  } finally {await reader.cancel()}
  check(!r.redirected&&(!r.url||r.url===uri),'Unexpected response locator')
  return {text,...plan,authorizedLocator:uri,requestedLocator:uri,responseLocator:r.url||null,url:uri,artifactDigest:await sha256Hex(text),byteCount:size,route:'operator GET',retrieved:new Date().toISOString()}
}
export async function admit({title,text,scope='PRIVATE',url='',submittedLocator=url,retrievalLocator,strip=true,transformedLocator,authorizedLocator=null,requestedLocator=null,responseLocator=null,artifactDigest,route='local admission',retrieved=null,when,genre='',notes='',claim=null,change=''}){
  check(['PRIVATE','WWW'].includes(scope)&&typeof text==='string'&&text.trim()&&text.length<=64000&&title.trim(),'Supply a title and up to 64k characters')
  check(Array.isArray(when)&&when.length===2&&when.every(Number.isFinite)&&when[0]<=when[1],'Give an ordered edition interval')
  const digest=await sha256Hex(text), isWeb=scope==='WWW'
  const plan=isWeb?locatorPlan(submittedLocator,strip):{}, locator=plan.retrievalLocator||''
  if(isWeb)check(typeof submittedLocator==='string'&&typeof strip==='boolean'&&locatorPlan(url,strip).retrievalLocator===locator&&(transformedLocator===undefined||transformedLocator===plan.transformedLocator)&&[authorizedLocator,requestedLocator,responseLocator].every(x=>x===null||x===locator)&&(!requestedLocator||authorizedLocator===locator)&&(!responseLocator||requestedLocator===locator)&&(!retrievalLocator||retrievalLocator===locator),'Locator mismatch')
  check(route!=='operator GET'||(isWeb&&requestedLocator===locator&&authorizedLocator===locator&&typeof retrieved==='string'&&Number.isFinite(Date.parse(retrieved))&&artifactDigest===digest),'Incomplete retrieval proof')
  check(artifactDigest===undefined||artifactDigest===digest,'Artifact bytes changed')
  return {title,text,scope,...plan,authorizedLocator:isWeb?authorizedLocator:null,requestedLocator:isWeb?requestedLocator:null,responseLocator:isWeb?responseLocator:null,url:locator,submittedLocator:isWeb?submittedLocator:'',retrievalLocator:locator,
    artifactDigest:digest,route,retrieved,when,genre,notes,claim,change,digest,observed:new Date().toISOString()}
}

// Time and access filters precede both vocabulary formation and population estimates.
export function stemma(entries,scope='PRIVATE',prefix=entries.length,controls=[]) {
  check(['PRIVATE','WWW','COMPARE'].includes(scope),'Choose sight')
  const allowed=e=>scope==='COMPARE'||e.scope===scope
  const docs=entries.slice(0,prefix).filter(allowed)
  check(docs.length<=32,'Use at most 32 editions per study')
  const rootsFound=roots(docs.map(d=>d.text))
  const sets=docs.map(d=>new Set(signatures(d.text)))
  const comparisons=controls.filter(allowed)
  const pop=comparisons.map(d=>new Set(signatures(d.text)))
  return {docs,roots:rootsFound,nodes:docs.map((e,i)=>{
    const previous=range(docs.length).filter(j=>i!==j&&docs[j].when[1]<e.when[0])
    const antecedents=roots(previous.map(j=>docs[j].text)).labels
    const unordered=range(docs.length).filter(j=>i!==j&&docs[j].when[1]>=e.when[0]&&e.when[1]>=docs[j].when[0])
    const sameGenre=pop.filter((_,k)=>comparisons[k].genre===e.genre)
    const features=[...sets[i]].map(f=>{
      const parents=previous.filter(j=>sets[j].has(f))
      const collisions=sameGenre.filter(s=>s.has(f)).length
      const p=(collisions+1)/(sameGenre.length+2)
      return {f,parents,collisions,n:sameGenre.length,collisionMean:p,
        sensitivityLR:sameGenre.length?[.4/p,.9/p]:null}
    }).sort((a,b)=>a.collisions-b.collisions||b.parents.length-a.parents.length)
    const plans=[[]]
    for(const j of previous) {
      plans.push([j])
      for(const k of previous.filter(k=>k<j&&antecedents[previous.indexOf(k)]!==antecedents[previous.indexOf(j)])) plans.push([k,j])
    }
    const paths=plans.map(from=>{
      const inherited=new Set(from.flatMap(j=>[...sets[j]]))
      const gains=features.filter(x=>!inherited.has(x.f)).map(x=>x.f)
      const losses=[...inherited].filter(x=>!sets[i].has(x))
      return {from,gains:gains.slice(0,8),losses:losses.slice(0,8),gainCount:gains.length,lossCount:losses.length,
        cost:2*from.length+gains.length+losses.length*.25}
    }).sort((a,b)=>a.cost-b.cost)
    const earlier=previous.filter(j=>docs[j].title===e.title&&docs[j].url===e.url&&docs[j].scope===e.scope).sort((a,b)=>docs[b].when[1]-docs[a].when[1])[0]
    const continuity=earlier==null?null:{earlier,changed:docs[earlier].digest!==e.digest,retained:overlap([...sets[earlier]],sets[i]).length,total:sets[earlier].size}
    return {i,unordered,features:features.slice(0,30),count:features.length,paths:paths.slice(0,6),continuity}
  })}
}

export function interval(rows) {
  if(!rows.length)return null
  const lo=Math.max(...rows.map(r=>r[0])),hi=Math.min(...rows.map(r=>r[1]))
  return lo>hi?'inconsistent':[lo,hi]
}
const delta=(b,a)=>a&&b?[b[0]-a[1],b[1]===null?null:b[1]-a[0]]:null
export function trajectory(rows) {
  let run=0, last=null, onset=null
  return rows.map((r,i)=>{
    for(const key of ['event','sense','model','op','inst','faithful','pub','pds','ire','observation']) {
      const v=r[key]
      check(v==null||(Array.isArray(v)&&v.length===2&&Number.isFinite(v[0])&&((v[1]===null&&key!=='observation')||(Number.isFinite(v[1])&&v[0]<=v[1]))),'Malformed clock '+key)
    }
    check(r.observation&&(!last||last.observation[0]<=r.observation[0])&&(r.closure==null||(Number.isFinite(r.closure)&&r.closure>=0&&r.closure<=1)),'Order by observation and give closure in [0,1]')
    check((r.variance==null||Number.isFinite(r.variance)&&r.variance>=0)&&(r.influence==null||Number.isFinite(r.influence)&&r.influence>=0&&r.influence<=1)&&(r.window==null||Number.isFinite(r.window)&&r.window>=0),'Invalid measurement')
    const rupture=r.closure===1?false:!r.op||r.op[1]===null||r.closure==null||r.op[1]>r.observation[0]?null:true
    const pi=delta(r.inst,r.op?.[1]!=null?r.op:null),faithGap=delta(r.faithful,r.op?.[1]!=null?r.op:null)
    // Paper II `3.3 uses two independently admitted clocks. No implicit anchor substitution.
    const nlf=delta(r.ire,r.pds?.[1]!=null?r.pds:null)
    const opposite=pi&&nlf?((pi[1]!=null&&pi[1]<0&&nlf[0]>0)||(nlf[1]!=null&&nlf[1]<0&&pi[0]>0)):null
    const zone=rupture===false||r.closure>=.75||(r.variance!=null&&r.variance<=.05)||pi?.[1]!=null&&pi[1]<=6?false:rupture&&pi&&pi[0]>6&&Number.isFinite(r.variance)?true:null
    const integral=r.influence==null||r.window==null?null:r.influence*r.window
    const beacon=rupture===false||integral!=null&&integral<=.75?false:rupture&&integral!=null?true:null
    const reset=!last||last.condition!==r.condition||last.observation[1]>=r.observation[0]||r.missing||last.missing
    run=rupture&&!r.missing?(reset?1:run+1):0
    if(run===1) onset=i
    last=r
    return {i,pi,nlf,opposite,faithGap,rupture,zone,integral,beacon,run,onset:run?onset:null,persistence:run>=3?'candidate':'unresolved',
      recognition:r.inst?.[1]!=null&&r.inst[1]<=r.observation[0]?true:null,missing:r.missing??null,observedAt:r.observation,publication:r.pub??null}
  })
}

// Enumerate intermediate states between surviving editions. Later observations only restrict future replays.
// For a recurring mark, delay and transcription flip are distinct explanations of an absent intermediate.
export function bridge(graph,steps=[],asOf=steps.length) {
  const node=graph.nodes.at(-1)
  check(node,'Admit an edition first')
  const prior=node.paths.map(p=>p.from)
  const options=prior.length>1?prior:[[],['unseen']]
  const histories=options.flatMap((parents,j)=>range(4).map(v=>({
    parents,source:j,delay:v&1,inverted:v>>1,middle:+(parents.length>0)^(v&1)
  })))
  const op=(key,name,f,labels=['0','1'])=>({key,name,channel:'counterfactual',authority:'fiction',cost:1,after:'',labels,values:histories.map(f)})
  const q={axes:[],budget:3,prior:histories.map(()=>1),ops:[
    op('trace','Inspect the missing leaf',h=>h.middle^h.inverted),
    op('date','Seek a dated intermediate',h=>h.delay,['early','late']),
    op('plate','Calibrate the reading lens',h=>h.inverted,['direct','reversed']),
    op('parent','Check a source receipt',h=>h.source,options.map(o=>o.join(' + ')||'independent'))
  ]}
  const state=replay(q,steps,asOf),possible=state.ids.map(i=>histories[i])
  return {q,possible,state,policy:policy(q,state),lenses:unique(possible.map(h=>h.inverted)),sources:unique(possible.map(h=>h.source))}
}

// Apply the observation boundary before separating controls and editions.
// Archive records acquired at different times can describe the same historical edition.
export function study(log,scope='PRIVATE',prefix=log.length) {
  check(Number.isInteger(prefix)&&prefix>=0&&prefix<=log.length,'Invalid observation boundary')
  const visible=log.slice(0,prefix).filter(e=>scope==='COMPARE'||e.scope===scope)
  const editions=visible.filter(e=>!e.control)
  const controls=visible.filter(e=>e.control)
  return {...stemma(editions,scope,editions.length,controls),controls,visible}
}
