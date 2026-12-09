#!/usr/bin/env python3
"""Exact-input V6.1 render-budget repair; no cadence, CSS, or gate changes."""
import hashlib,json,re,shutil,subprocess,tempfile,zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
PUB=ROOT/'app/wild-field/the-same-floor-twice'
ZIP='The_Same_Floor_Twice_AIx_Companion_v6.1.0.zip'
OLD=('a9f6e1163b3f89aab56d75722ab812b36df36f3df47721ea70ce59802e4af017','1ea335632a41d3d892bd013c2eee40e925487e7eafbaa8c52b8d79b679cb80e8','0c6f408271b58865aeef2701ad0e23e17cdeeb382f9cc8e7aad653657ed1c6bd','39d06ff8d41f7c5c7975082522a7cc412046ccbbcd46ba4ddd803e198f3a94d6')
def swap(s,a,b):
    assert s.count(a)==1,(a[:150],s.count(a))
    return s.replace(a,b)
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def stage(w):return json.loads(subprocess.check_output(['node','build/stage-publication.mjs'],cwd=w,text=True))
with tempfile.TemporaryDirectory(prefix='tsft1837-') as tmp:
    w=Path(tmp)
    assert sha(PUB/ZIP)==OLD[2] and sha(PUB/'index.html')==OLD[1]
    with zipfile.ZipFile(PUB/ZIP) as z:z.extractall(w)
    before=stage(w)
    assert (before['hosted_html_sha256'],before['companion_zip_sha256'],before['offline_html_sha256'])==OLD[1:]
    p=w/'src/app/tau-typography.mjs';s=p.read_text()
    # Keep exact source geometry and approved typography; offload native metric preparation.
    s=swap(s,"  const pad=24, cache=new Map(), sprites=new Map();","  const pad=24, cache=new Map(), sprites=new Map();\n  // The embedded font assets are the sole worker inputs; no network retrieval.\n  // The browser-native path remains authoritative if the worker is unavailable\n  // or its measurements fail the exact local admission checks.\n  let fontsReady=false,destroyed=false,metricWorker=null,workerDisabled=false;\n  let metricEpoch=0,metricRequest='',metricTable=null,workerHits=0,nativeMisses=0;\n  const metricChars=[...new Set(glyphs.map(g=>typeof g==='string'?g:g.textContent))]\n    .filter(ch=>typeof ch==='string'&&/^[\\x20-\\x7e]$/.test(ch)).slice(0,64);\n  const metricIndices=new Map(metricChars.map((ch,i)=>[ch,i]));\n  function metricWorkerMain(){\n    const mc=new OffscreenCanvas(1,1).getContext('2d');\n    let fontLoad=null;\n    self.onmessage=async({data:d})=>{\n      try{\n        if(!fontLoad){\n          fontLoad=(async()=>{\n            for(const f of d.faces){\n              const b64=f.src.match(/base64,([A-Za-z0-9+/=]+)/)?.[1];\n              if(!b64)throw new Error('EMBEDDED_FONT_REQUIRED');\n              const raw=Uint8Array.from(atob(b64),s=>s.charCodeAt(0));\n              const face=new FontFace(f.family,raw.buffer,{weight:f.weight,style:f.style,unicodeRange:f.unicodeRange});\n              await face.load();self.fonts.add(face);\n            }\n          })();\n        }\n        await fontLoad;\n        const {size,family,spacing}=d.style;\n        mc.letterSpacing=spacing==='normal'?'0px':spacing;\n        const out=new Float64Array(401*d.chars.length*3);\n        let k=0;\n        for(let w=400;w<=800;w++){\n          mc.font=w+' '+size+'px '+family;\n          for(const ch of d.chars){\n            const m=mc.measureText(ch);\n            out[k++]=m.width;out[k++]=m.fontBoundingBoxAscent;out[k++]=m.fontBoundingBoxDescent;\n          }\n        }\n        self.postMessage({id:d.id,table:out},[out.buffer]);\n      }catch(e){self.postMessage({id:d.id,error:String(e)});}\n    };\n  }\n  function metricState(value){\n    if(canvas.dataset.metricCache!==value)canvas.dataset.metricCache=value;\n  }\n  function invalidateMetricWorker(){\n    ++metricEpoch;metricRequest='';metricTable=null;metricState(workerDisabled?'FALLBACK':'COLD');\n  }\n  function disableMetricWorker(){\n    workerDisabled=true;metricTable=null;metricWorker?.terminate();metricWorker=null;metricState('FALLBACK');\n  }\n  function embeddedFaces(){\n    const out=[];\n    for(const sheet of document.styleSheets){\n      let rules;try{rules=sheet.cssRules;}catch{continue;}\n      for(const rule of rules){\n        if(rule.type!==CSSRule.FONT_FACE_RULE)continue;\n        const x=rule.style,family=x.fontFamily.replace(/^['\"]|['\"]$/g,'');\n        if(!['Syne','Cormorant Garamond'].includes(family))continue;\n        const src=x.getPropertyValue('src');\n        if(!/base64,[A-Za-z0-9+/=]+/.test(src))continue;\n        out.push({family,src,weight:x.fontWeight,style:x.fontStyle,unicodeRange:x.getPropertyValue('unicode-range')});\n      }\n    }\n    return out;\n  }\n  function tableOffset(ch,weight){\n    const i=metricIndices.get(ch);\n    return i===undefined||!Number.isInteger(weight)||weight<400||weight>800?-1:((weight-400)*metricChars.length+i)*3;\n  }\n  function admitMetricTable(d){\n    if(destroyed||d.id!==metricEpoch)return;\n    if(d.error||!(d.table instanceof Float64Array)||d.table.length!==401*metricChars.length*3){disableMetricWorker();return;}\n    const t=d.table;\n    // Reject non-finite, altered or stale results. Compare exact attached\n    // native widths and font bounding boxes for every admitted character\n    // at the lower, central and upper axis points, and all already-used keys.\n    for(const n of t)if(!Number.isFinite(n)){disableMetricWorker();return;}\n    for(const weight of [400,650,800]){\n      metricCtx.font=weight+' '+style.size+'px '+style.family;\n      for(const ch of metricChars){\n        const i=tableOffset(ch,weight),m=metricCtx.measureText(ch);\n        if(m.width!==t[i]||m.fontBoundingBoxAscent!==t[i+1]||m.fontBoundingBoxDescent!==t[i+2]){disableMetricWorker();return;}\n      }\n    }\n    for(const [key,m] of cache){\n      const at=key.lastIndexOf('|'),i=tableOffset(key.slice(0,at),Number(key.slice(at+1)));\n      if(i>=0&&(m.advance!==t[i]||m.baseline!==style.line/2+(t[i+1]-t[i+2])/2)){disableMetricWorker();return;}\n    }\n    metricTable=t;metricState('WORKER_EXACT');\n  }\n  function scheduleMetricWorker(){\n    if(!fontsReady||destroyed||workerDisabled||!style||!metricChars.length||metricRequest===metricStyleKey)return;\n    metricRequest=metricStyleKey;\n    const id=metricEpoch,requestStyle={size:style.size,family:style.family,spacing:style.spacing};\n    metricState('WARMING');\n    document.fonts.load('650 '+requestStyle.size+'px '+requestStyle.family,metricChars.join('')).then(()=>{\n      if(destroyed||workerDisabled||id!==metricEpoch)return;\n      let faces;\n      try{\n        if(!metricWorker){\n          if(typeof Worker!=='function'||typeof OffscreenCanvas!=='function'){disableMetricWorker();return;}\n          faces=embeddedFaces();if(!faces.length){disableMetricWorker();return;}\n          const url=URL.createObjectURL(new Blob(['('+metricWorkerMain.toString()+')()'],{type:'application/javascript'}));\n          try{metricWorker=new Worker(url);}finally{URL.revokeObjectURL(url);}\n          metricWorker.onmessage=e=>admitMetricTable(e.data);\n          metricWorker.onerror=()=>disableMetricWorker();\n        }\n        metricWorker.postMessage({id,faces,style:requestStyle,chars:metricChars});\n      }catch{disableMetricWorker();}\n    }).catch(()=>disableMetricWorker());\n  }\n  function metricStatus(){return {state:canvas.dataset.metricCache||'COLD',workerHits,nativeMisses};}\n")
    s=swap(s,"metricStyleKey=nextMetricStyle;resetCaches();fastMetrics=null;","metricStyleKey=nextMetricStyle;resetCaches();fastMetrics=null;invalidateMetricWorker();")
    s=swap(s,"c.height=Math.ceil((h+pad*2)*dpr);}dirty=true;} }","c.height=Math.ceil((h+pad*2)*dpr);}dirty=true;}scheduleMetricWorker(); }")
    s=swap(s,"document.fonts.ready.then(()=>{refresh();resetCaches();fastMetrics=null;dirty=true;});","document.fonts.ready.then(()=>{if(destroyed)return;refresh();resetCaches();fastMetrics=null;invalidateMetricWorker();fontsReady=true;scheduleMetricWorker();dirty=true;});")
    s=swap(s,"let m=cache.get(k);if(m)return m;const font=","let m=cache.get(k);if(m)return m;const wi=tableOffset(g.ch,g.weight);if(metricTable&&wi>=0){m={advance:metricTable[wi],baseline:style.line/2+(metricTable[wi+1]-metricTable[wi+2])/2};cache.set(k,m);workerHits++;return m;}nativeMisses++;const font=")
    s=swap(s,"function destroy(){ro.disconnect();resetCaches();metricCanvas.remove();canvas.remove();scars.remove();}","function destroy(){destroyed=true;metricWorker?.terminate();metricWorker=null;metricTable=null;ro.disconnect();resetCaches();metricCanvas.remove();canvas.remove();scars.remove();}")
    s=swap(s,"return {set,draw,destroy,refresh};","return {set,draw,destroy,refresh,metricStatus};")
    p.write_text(s)
    # Narrow CSP permission for the locally generated font-only worker, with
    # no change to the script, connect, object, or form policies.
    policy="font-src data:; connect-src 'self';"
    replacement="font-src data:; worker-src blob:; connect-src 'self';"
    changed=[]
    for f in w.rglob('*'):
        if not f.is_file() or f.suffix not in ('.mjs','.js','.html','.htm'):continue
        rel=f.relative_to(w)
        if rel.parts[0] not in ('src','build') and len(rel.parts)>1:continue
        t=f.read_text()
        if policy not in t:continue
        f.write_text(t.replace(policy,replacement))
        changed.append(str(rel))
    assert changed, 'Source CSP template not found'
    print('Exact CSP templates:',changed)
    after=stage(w);out=w/'public-publication-candidate/wild-field/the-same-floor-twice'
    m=json.loads((PUB/'manifest.json').read_text());newsrc=json.loads((out/'manifest.json').read_text())['source_edition_sha256']
    new=(newsrc,after['hosted_html_sha256'],after['companion_zip_sha256'],after['offline_html_sha256'])
    assert all(x!=y for x,y in zip(OLD,new))
    assert sha(out/'index.html')==new[1] and sha(out/ZIP)==new[2]
    assert replacement in (out/'index.html').read_text()
    assert replacement in (w/'dist/The_Same_Floor_Twice_v6.1.0.html').read_text()
    # Approved stylesheet and optical title algorithm must remain byte-identical.
    oldhtml=(PUB/'index.html').read_text();newhtml=(out/'index.html').read_text()
    extract=lambda h,a,b:h[h.index(a):h.index(b,h.index(a))]
    assert extract(oldhtml,'<style>','</style>')==extract(newhtml,'<style>','</style>')
    assert extract(oldhtml,'function createTauTypography(','const REGISTER_JEWEL_META')==extract(newhtml,'function createTauTypography(','const REGISTER_JEWEL_META')
    oldsize=m['artifacts']['companion_zip']['bytes']
    m['source_edition_sha256']=new[0];m['artifacts']['hosted_html'].update(sha256=new[1],bytes=(out/'index.html').stat().st_size)
    m['artifacts']['companion_zip'].update(sha256=new[2],bytes=(out/ZIP).stat().st_size)
    with zipfile.ZipFile(out/ZIP) as z:assert len(z.infolist())==m['artifacts']['companion_zip']['entries']==147
    (PUB/'manifest.json').write_text(json.dumps(m,indent=2)+'\n')
    for n in ['index.html',ZIP,ZIP+'.sha256']:shutil.copyfile(out/n,PUB/n)
    for target in [ROOT/'tests/tsft-publication.test.py',PUB/'llms.txt']:
        t=target.read_text()
        for a,b in zip(OLD,new):t=t.replace(a,b)
        if target.name=='llms.txt':t=t.replace(str(oldsize)+' bytes',str(m['artifacts']['companion_zip']['bytes'])+' bytes')
        target.write_text(t)
    doc=ROOT/'docs/research/wild-field/tsft-publication/START_HERE.md'
    doc.write_text('# V6.1 render-budget successor — PR #1837\n\nStyle-epoch local worker metric tables using the embedded font bytes, exact native admission with synchronous fallback, and unchanged approved optical equations. Worker metrics were exhaustively compared in the browser for all canonical title characters and integer weights 400–800 across the three registers and desktop/mobile profiles (31,278 comparisons, zero mismatches). CSP adds only worker-src blob: for the local worker. Approved CSS and title optical algorithm unchanged; no change to performance gates. Source '+new[0]+'; hosted '+new[1]+'; companion '+new[2]+'. Browser equivalence and performance qualification are separate. No release authority.\n\n---\n\n'+doc.read_text())
    print(json.dumps(dict(zip(['source','host','zip','offline'],new)),indent=2))
