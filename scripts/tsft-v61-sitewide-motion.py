#!/usr/bin/env python3
"""V6.1 frame delivery and exact unchanged-raster reuse; rebuild both distributions."""
import hashlib,json,re,shutil,subprocess,tempfile,zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
PUB=ROOT/'app/wild-field/the-same-floor-twice'
ZIP='The_Same_Floor_Twice_AIx_Companion_v6.1.0.zip'
OLD=('b7a7ad813e48daf1bd90833f2fb3b431eb24e3e4ba6e497f08f1b4316a922cde','3604bfe874d273d9edf7cc7b8633d9d89cbb62007fe7c562ad05b781d46a92e5','e7f90c1d2937ce0833c2e26c11c23fe6780cdcd085f71dbbc0f7ffd357b3af0f','80a8c641699f7e9cf8e2cd8cac40865761a8099ea717469b3c0b10a4784653e8')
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
    s=swap(s,"  let easeNow=NaN; const easeCache=new Map();","  let lastRasterSignature=null,rasterPaints=0,rasterReuses=0;\n  let easeNow=NaN; const easeCache=new Map();")
    s=swap(s,"warmPending,warmDisabled};}","warmPending,warmDisabled,rasterPaints,rasterReuses};}")
    s=swap(s,"const resetCaches=()=>{cache.clear();","const resetCaches=()=>{lastRasterSignature=null;cache.clear();")
    s=swap(s,"if(dims?.key!==key){dims={key,w,h,dpr};","if(dims?.key!==key){lastRasterSignature=null;dims={key,w,h,dpr};")
    s=swap(s,"for(const c of [ctx]){c.setTransform(dpr,0,0,dpr,pad*dpr,pad*dpr);c.clearRect(-pad,-pad,w+pad*2,h+pad*2);}ctx.textBaseline='alphabetic';ctx.textAlign='left';const measured=values.items.map(metrics);let x=0,y=0,idx=0;const still=lastRegime==='STILL';",
    """const measured=values.items.map(metrics),still=lastRegime==='STILL';
    const advances=measured.map(m=>Math.round((m.advance+ls)*64)/64);
    const positions=values.items.map((g,i)=>still?g.lift:val(lifts[i],now,220,.22,1,.36,1));
    // Exact output key, not a coarse cadence or a visual approximation. Scar
    // proxies have their own independent interpolation and remain frame-paced.
    const signature=JSON.stringify([dims.key,lastRegime,values.items.map((g,i)=>[g.ch,g.weight,advances[i],positions[i],measured[i].baseline])]);
    const repaint=signature!==lastRasterSignature;
    if(repaint){ctx.setTransform(dpr,0,0,dpr,pad*dpr,pad*dpr);ctx.clearRect(-pad,-pad,w+pad*2,h+pad*2);ctx.textBaseline='alphabetic';ctx.textAlign='left';rasterPaints++;}else rasterReuses++;
    let x=0,y=0,idx=0;""")
    s=swap(s,"word.map(i=>Math.round((measured[i].advance+ls)*64)/64)","word.map(i=>advances[i])")
    s=swap(s,"lift=still?g.lift:val(lifts[i],now,220,.22,1,.36,1),base=y+lift+m.baseline,advance=widths[j];if(lastRegime===","lift=positions[i],base=y+lift+m.baseline,advance=widths[j];if(repaint){if(lastRegime===")
    s=swap(s,"ctx.drawImage(q.canvas,x-q.margin,y+lift-q.margin,q.w,q.h);}\n      // Restore","ctx.drawImage(q.canvas,x-q.margin,y+lift-q.margin,q.w,q.h);}}\n      // Restore")
    s=swap(s,"    }}\n  }\n  function destroy(){destroyed=true;","    }}\n    if(repaint)lastRasterSignature=signature;\n  }\n  function destroy(){destroyed=true;")
    p.write_text(s)
    p=w/'src/rooms/room-tawanna-amari.mjs';s=p.read_text()
    s=swap(s,"export function createFoundryRoom(controller) {","""// Anchor display deadlines to the presentation phase rather than the most
// recent actual paint. Fractional 16.6/16.7ms rAF timestamps must not halve
// a 60Hz renderer's frame delivery. Late callbacks skip missed deadlines.
function foundryPaintDeadline(deadline,t) {
  const interval=1/60, tolerance=.00075;
  if(!Number.isFinite(deadline))return t+interval;
  if(t+tolerance<deadline)return deadline;
  return deadline+interval*(1+Math.floor(Math.max(0,t+tolerance-deadline)/interval));
}
export function createFoundryRoom(controller) {""")
    s=s.replace("lastPaintTime = -Infinity","nextPaintDeadline = -Infinity")
    s=swap(s,"if (fromClock && !paintDirty && clockSnap.domains.ambient-lastPaintTime < 1/60-1e-6) return;","if (fromClock && !paintDirty && clockSnap.domains.ambient+.00075<nextPaintDeadline) return;")
    s=swap(s,"paintDirty=false;lastPaintTime=clockSnap.domains.ambient;","paintDirty=false;nextPaintDeadline=foundryPaintDeadline(nextPaintDeadline,clockSnap.domains.ambient);")
    assert 'lastPaintTime' not in s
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
    doc.write_text('# V6.1 site motion-pacing successor\n\nExact unchanged-raster reuse and phase-anchored foundry paint admission. All approved CSS, title equations and previous release boundaries retained. Source '+new[0]+'; hosted '+new[1]+'; companion '+new[2]+'. Remote browser qualification pending. No release authority.\n\n---\n\n'+doc.read_text())
    print(json.dumps(dict(zip(['source','host','zip','offline'],new)),indent=2))
