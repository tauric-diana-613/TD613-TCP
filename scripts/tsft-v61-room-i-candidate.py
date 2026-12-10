#!/usr/bin/env python3
"""Room I exact-source candidate; materialize only in a disposable CI checkout."""
import hashlib,json,shutil,subprocess,tempfile,zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
PUB=ROOT/'app/wild-field/the-same-floor-twice'
ZIP='The_Same_Floor_Twice_AIx_Companion_v6.1.0.zip'
OLD=('1a24c381a40b7e49cd81bfff86d75de2a639cd1eec93ce4f55399a280ec11805','0914d91510269b51488b87524de363ca32b922d5409fe63c8756cf50c0a7dc56','4cea5aef6c89a257beee52e7559804954f4300e1dd4331bc56e9d7226e2aed76','65b0e82ce24236bf4bbb073a09b8fbf5df044cd76003c60dc33f5d79ba063f6b')
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def stage(w):return json.loads(subprocess.check_output(['node','build/stage-publication.mjs'],cwd=w,text=True))
def swap(s,a,b):
    assert s.count(a)==1,(a,s.count(a))
    return s.replace(a,b)
with tempfile.TemporaryDirectory(prefix='tsft-room-i-') as tmp:
    w=Path(tmp)
    assert sha(PUB/ZIP)==OLD[2] and sha(PUB/'index.html')==OLD[1]
    ref=ROOT/'.tsft-room-i-base';ref.mkdir(exist_ok=True)
    shutil.copyfile(PUB/'index.html',ref/'index.html')
    with zipfile.ZipFile(PUB/ZIP) as z:z.extractall(w)
    before=stage(w)
    assert (before['hosted_html_sha256'],before['companion_zip_sha256'],before['offline_html_sha256'])==OLD[1:]
    p=w/'src/app/tau-typography.mjs';s=p.read_text()
    # Desktop-only native compositor restitution: reconstitute glyphs at exact measured CSS positions, not raster sprites.
    s=swap(s,"  let lightStrategy=false;","  let lightStrategy=false;\n  // Desktop compositor restitution. Mobile retains the exact published canvas pathway.\n  const desktopCompositor=typeof window!=='undefined'&&window.matchMedia?.('(min-width: 900px) and (pointer: fine)').matches&&!window.__TSFT_FORCE_NATIVE_OPTICS__;\n  let domInk=null,domGlyphs=[];")
    s=swap(s,"  run.append(canvas,scars);","  run.append(canvas,scars);\n  if(desktopCompositor){\n    domInk=document.createElement('span');\n    domInk.className='tau-desktop-ink';\n    Object.assign(domInk.style,{position:'absolute',inset:'0',pointerEvents:'none',whiteSpace:'pre',zIndex:'1'});\n    domGlyphs=glyphs.map(item=>{\n      const glyph=document.createElement('span');\n      glyph.className='tau-glyph tau-desktop-ink-glyph';\n      glyph.textContent=typeof item==='string'?item:item.textContent;\n      Object.assign(glyph.style,{position:'absolute',left:'0',top:'0',display:'block',transition:'none',whiteSpace:'pre',letterSpacing:'0px',willChange:'transform'});\n      domInk.append(glyph);\n      return glyph;\n    });\n    scars.style.zIndex='2';\n    run.append(domInk);\n    canvas.style.display='none';\n  }")
    s=swap(s,"function metricStatus(){return {state:","function metricStatus(){return {desktopCompositor,state:")
    s=swap(s,"scheduleMetricWorker(); }","if(domInk){\n      domInk.style.fontFamily=style.family;\n      domInk.style.fontSize=style.size+'px';\n      domInk.style.lineHeight=style.line+'px';\n      domInk.style.color=style.color;\n      domInk.style.filter=title.closest('[data-register=\"VELLUM_FOLIO\"]')?'none':'drop-shadow(0 3px 11px rgba(0,0,0,.8))';\n    }\n    scheduleMetricWorker(); }")
    s=swap(s,"if(repaint){ctx.setTransform(dpr,0,0,dpr,pad*dpr,pad*dpr);ctx.clearRect(-pad,-pad,w+pad*2,h+pad*2);ctx.textBaseline='alphabetic';ctx.textAlign='left';rasterPaints++;}else rasterReuses++;","if(repaint){if(!desktopCompositor){ctx.setTransform(dpr,0,0,dpr,pad*dpr,pad*dpr);ctx.clearRect(-pad,-pad,w+pad*2,h+pad*2);ctx.textBaseline='alphabetic';ctx.textAlign='left';}rasterPaints++;}else rasterReuses++;")
    s=swap(s,"if(repaint){if(lastRegime==='SUPERNOVA'){","if(repaint){if(desktopCompositor){\n        const el=domGlyphs[i];\n        const transform='translate3d('+x+'px, '+(y+lift)+'px, 0px)';\n        const axis='\"wght\" '+g.weight;\n        if(el.style.transform!==transform)el.style.transform=transform;\n        if(el.style.fontVariationSettings!==axis)el.style.fontVariationSettings=axis;\n      }else if(lastRegime==='SUPERNOVA'){")
    s=swap(s,"ro.disconnect();resetCaches();metricCanvas.remove();canvas.remove();scars.remove();","ro.disconnect();resetCaches();metricCanvas.remove();canvas.remove();domInk?.remove();scars.remove();")
    s=swap(s,"spritePolicy:canvas.dataset.spritePolicy};}","spritePolicy:canvas.dataset.spritePolicy};}\n  canvas.__tsftWorkerMetrics=metricStatus;")
    p.write_text(s)
    after=stage(w);out=w/'public-publication-candidate/wild-field/the-same-floor-twice'
    m=json.loads((PUB/'manifest.json').read_text());newsrc=json.loads((out/'manifest.json').read_text())['source_edition_sha256']
    new=(newsrc,after['hosted_html_sha256'],after['companion_zip_sha256'],after['offline_html_sha256'])
    assert all(x!=y for x,y in zip(OLD,new))
    assert sha(out/'index.html')==new[1] and sha(out/ZIP)==new[2]
    oldhtml=(PUB/'index.html').read_text();newhtml=(out/'index.html').read_text()
    def extract(h,a,b):return h[h.index(a):h.index(b,h.index(a))]
    assert extract(oldhtml,'<style>','</style>')==extract(newhtml,'<style>','</style>')
    assert extract(newhtml,'function createTauTypography(','const REGISTER_JEWEL_META')==extract(oldhtml,'function createTauTypography(','const REGISTER_JEWEL_META')
    assert extract(oldhtml,'function createFloorCanvas(','__exports.createFloorCanvas')==extract(newhtml,'function createFloorCanvas(','__exports.createFloorCanvas')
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
    print(json.dumps(dict(zip(['source','host','zip','offline'],new)),indent=2))
