#!/usr/bin/env python3
"""Exact-input V6.1 render-budget repair; no cadence, CSS, or gate changes."""
import hashlib,json,re,shutil,subprocess,tempfile,zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
PUB=ROOT/'app/wild-field/the-same-floor-twice'
ZIP='The_Same_Floor_Twice_AIx_Companion_v6.1.0.zip'
OLD=('e7708f12714e07c999fc8ad0bf49076f81f792cd9847d6cc069334c7dceb6edd','29373c9a2f47480f04bf3268987577175a320b4bfd8519a0c22dcb3c1368c514','5ef0dca292aa46194f6ff82406bc1ea6dcd407e054178d5f8b01e244c1a99d94','7a0a7d922e20358eaa4d841e47951287ecd19b42ce4efe094cb7306f9165ec92')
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
    # Separate measurement context from the visible title canvas; avoid repeatedly
    # flushing the visible render stream for a synchronous font-metrics query.
    s=swap(s,"const ctx=canvas.getContext('2d');","const ctx=canvas.getContext('2d');\n  const metricCanvas=document.createElement('canvas');metricCanvas.hidden=true;run.append(metricCanvas);const metricCtx=metricCanvas.getContext('2d');")
    s=swap(s,"ctx.font=`${g.weight} ${style.size}px ${style.family}`;const x=ctx.measureText(g.ch);","metricCtx.font=`${g.weight} ${style.size}px ${style.family}`;const x=metricCtx.measureText(g.ch);")
    # Cached images remain immutable. Reuse the scratch drawing surface rather than
    # allocating a fresh canvas and 2D context for every changing font weight.
    s=swap(s,"let spriteBytes=0; const MAX_SPRITE_BYTES=24*1024*1024;","let spriteBytes=0; const MAX_SPRITE_BYTES=24*1024*1024;\n  const bitmapCapable=typeof OffscreenCanvas==='function'&&typeof OffscreenCanvas.prototype.transferToImageBitmap==='function';\n  const scratch=bitmapCapable?new OffscreenCanvas(1,1):null;")
    s=swap(s,"const bitmapCapable=typeof OffscreenCanvas==='function'&&typeof OffscreenCanvas.prototype.transferToImageBitmap==='function';const c=bitmapCapable?new OffscreenCanvas(Math.ceil(w*d),Math.ceil(h*d)):document.createElement('canvas');if(!bitmapCapable){c.width=Math.ceil(w*d);c.height=Math.ceil(h*d);}const p=c.getContext('2d');","const c=scratch||document.createElement('canvas');c.width=Math.ceil(w*d);c.height=Math.ceil(h*d);const p=c.getContext('2d');")
    # Shared sprite content is independent of the ordinary optical regime.
    s=swap(s,"g.ch+'|'+g.weight+'|'+color+'|'+lastRegime","g.ch+'|'+g.weight+'|'+color")
    # Only avoid idempotent writes; all computed values and event timing stay exact.
    s=swap(s,"ch.style.fontVariationSettings = '\"wght\" 600';\n        ch.style.transform = 'translate3d(0, 0, 0)';","if(ch.style.fontVariationSettings !== '\"wght\" 600') ch.style.fontVariationSettings = '\"wght\" 600';\n        if(ch.style.transform !== 'translate3d(0, 0, 0)') ch.style.transform = 'translate3d(0, 0, 0)';")
    s=swap(s,"ch.style.fontVariationSettings = '\"wght\" 680';\n        ch.style.transform = 'translate3d(0, 0, 0)';","if(ch.style.fontVariationSettings !== '\"wght\" 680') ch.style.fontVariationSettings = '\"wght\" 680';\n        if(ch.style.transform !== 'translate3d(0, 0, 0)') ch.style.transform = 'translate3d(0, 0, 0)';")
    s=swap(s,"function destroy(){ro.disconnect();resetCaches();canvas.remove();scars.remove();}","function destroy(){ro.disconnect();resetCaches();metricCanvas.remove();canvas.remove();scars.remove();}")
    p.write_text(s)
    # Astrarium emits exactly the same attribute/text values, but no longer
    # destroys/recreates text nodes or invalidates SVG when a rounded value is unchanged.
    p=w/'src/app/astrarium.mjs';s=p.read_text()
    start=s.index('  function sync(exhState = controller?.state) {');end=s.index('\n  function dispose()',start)
    part=s[start:end]
    part=re.sub(r'(\b\w+)\.setAttribute\(',r'putAttr(\1, ',part)
    part=re.sub(r'(\b[\w.]+)\.textContent = ([^;\n]+);',r'putText(\1, \2);',part)
    part=part.replace('updateSlotLabels();','updateSlotLabels();')
    s=s[:start]+"""  const putAttr=(el,key,value)=>{if(el.getAttribute(key)!==value)el.setAttribute(key,value);};
  const putText=(el,value)=>{if(el.textContent!==value)el.textContent=value;};
"""+part+s[end:]
    s=swap(s,"btn.textContent = s ? `V${idx + 1} · ${s.tag}` : `V${idx + 1} · Empty`;","const label=s ? `V${idx + 1} · ${s.tag}` : `V${idx + 1} · Empty`;if(btn.textContent!==label)btn.textContent=label;")
    p.write_text(s)
    # Reuse exact primary interference samples and the immutable floor path in
    # Room IV. Keep every coordinate, stroke, fill, and compositing order.
    p=w/'src/rooms/room-phoenix.mjs';s=p.read_text()
    s=swap(s,"  let sizeObs = null;","  let sizeObs = null;\n  let coreCache=null;")
    a=s.index('    for (const isThick of [true, false]) {');b=s.index('      ctx.fillStyle = isThick',a)
    prior=s[a:b]
    assert 'floor.rhombi' in prior
    pth=prior.replace('    for (const isThick of [true, false]) {','      const paths=[true,false].map(isThick=>{').replace('      ctx.beginPath();','      const path=new Path2D();').replace('ctx.moveTo','path.moveTo').replace('ctx.lineTo','path.lineTo').replace('ctx.closePath','path.closePath')
    pth+='      return path;});\n      coreCache={floor,scale:coreSc,paths};\n    }\n    for(const [index,isThick] of [true,false].entries()){\n      const path=coreCache.paths[index];\n'
    s=s[:a]+'    if(!coreCache||coreCache.floor!==floor||coreCache.scale!==coreSc){\n'+pth+s[b:]
    a=s.index('      ctx.fillStyle = isThick',a);b=s.index('    // 5. Sedgwickian',a)
    part=s[a:b].replace('ctx.fill();','ctx.fill(path);').replace('ctx.stroke();','ctx.stroke(path);')
    s=s[:a]+part+s[b:]
    s=swap(s,"    const N = 110;\n    const buildCurve", "    const N = 110;\n    const samples=new Map();\n    const buildCurve")
    s=swap(s,"        const s = computePhasonicInterference(u + ph + drift + phDelta, g);","        let sample=samples.get(phDelta);if(!sample){sample=[];samples.set(phDelta,sample);}\n        const s=sample[i]||(sample[i]=computePhasonicInterference(u + ph + drift + phDelta, g));")
    p.write_text(s)
    after=stage(w);out=w/'public-publication-candidate/wild-field/the-same-floor-twice'
    m=json.loads((PUB/'manifest.json').read_text());newsrc=json.loads((out/'manifest.json').read_text())['source_edition_sha256']
    new=(newsrc,after['hosted_html_sha256'],after['companion_zip_sha256'],after['offline_html_sha256'])
    assert all(x!=y for x,y in zip(OLD,new))
    assert sha(out/'index.html')==new[1] and sha(out/ZIP)==new[2]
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
    doc.write_text('# V6.1 render-budget successor — PR #1837\n\nStyle-inherited isolated font measurement and original title raster; reusable immutable sprite scratch; idempotent Astrarium and register DOM updates; exact cached Room IV floor paths and repeated harmonic samples. Approved CSS and title optical algorithm unchanged; no change to performance gates. Source '+new[0]+'; hosted '+new[1]+'; companion '+new[2]+'. Browser equivalence and performance qualification are separate. No release authority.\n\n---\n\n'+doc.read_text())
    print(json.dumps(dict(zip(['source','host','zip','offline'],new)),indent=2))
