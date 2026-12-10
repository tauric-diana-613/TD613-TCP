#!/usr/bin/env python3
"""Trace-directed V6.1 title sprite contention repair."""
import hashlib,json,re,shutil,subprocess,tempfile,zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
PUB=ROOT/'app/wild-field/the-same-floor-twice'
ZIP='The_Same_Floor_Twice_AIx_Companion_v6.1.0.zip'
OLD=('2603f4429cc2de8b7ff18b190c788718060155ffa02ffc385b836cc9d17a16bd','c7e3af792142b5e258a5df611a0623b2295b4ae894d2b54f69a897283727cef3','d1dba204f0a88be8871b468b8b583fd8680213c5559c2a31072140d1158bb0e4','fcfb833e944df15f97cc1c0216f8c3dba2478c0b9ba0767c4c93f8f20a652a05')
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def stage(w):return json.loads(subprocess.check_output(['node','build/stage-publication.mjs'],cwd=w,text=True))
with tempfile.TemporaryDirectory(prefix='tsft-title-contention-') as tmp:
    w=Path(tmp)
    assert sha(PUB/ZIP)==OLD[2] and sha(PUB/'index.html')==OLD[1]
    with zipfile.ZipFile(PUB/ZIP) as z:z.extractall(w)
    before=stage(w)
    assert (before['hosted_html_sha256'],before['companion_zip_sha256'],before['offline_html_sha256'])==OLD[1:]
    p=w/'src/app/tau-typography.mjs';s=p.read_text()
    a=s.index('  function scheduleWarmSprites(items,regime){')
    b=s.index('  function admitWarmSprites(d){',a)
    s=s[:a]+s[b:]
    a=s.index('        if(d.kind===\'sprites\'){')
    b=s.index('        const {size,family,spacing}=d.style;',a)
    s=s[:a]+s[b:]
    a=s.index('  function admitWarmSprites(d){')
    b=s.index('  let lastRasterSignature=',a)
    s=s[:a]+s[b:]
    old="metricWorker.onmessage=e=>e.data.kind==='sprites'?admitWarmSprites(e.data):admitMetricTable(e.data);"
    assert s.count(old)==1;s=s.replace(old,"metricWorker.onmessage=e=>admitMetricTable(e.data);")
    old="scheduleWarmSprites(next.items,regime);"
    assert s.count(old)==1;s=s.replace(old,"")
    old="warmPending,warmDisabled,rasterPaints,rasterReuses"
    assert s.count(old)==1;s=s.replace(old,"warmPending,warmDisabled,rasterPaints,rasterReuses,spritePolicy:'NATIVE_DEMAND_ONLY'")
    # No speculative requests or worker bitmap transfers. Native raster creation,
    # glyph weights, exact metric worker, cache keys, scar logic and cadence unchanged.
    assert "kind:'sprites'" not in s and 'scheduleWarmSprites' not in s
    p.write_text(s)
    after=stage(w);out=w/'public-publication-candidate/wild-field/the-same-floor-twice'
    m=json.loads((PUB/'manifest.json').read_text());newsrc=json.loads((out/'manifest.json').read_text())['source_edition_sha256']
    new=(newsrc,after['hosted_html_sha256'],after['companion_zip_sha256'],after['offline_html_sha256'])
    assert all(x!=y for x,y in zip(OLD,new))
    assert sha(out/'index.html')==new[1] and sha(out/ZIP)==new[2]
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
    doc.write_text('# V6.1 critical-path restitution\n\nTrace-directed retirement of speculative glyph bitmap generation; exact native glyph cache and worker metrics retained. CSS, fixed-step physics and optical laws retained. Source '+new[0]+'; hosted '+new[1]+'; companion '+new[2]+'. Remote browser qualification pending. No release authority.\n\n---\n\n'+doc.read_text())
    print(json.dumps(dict(zip(['source','host','zip','offline'],new)),indent=2))
