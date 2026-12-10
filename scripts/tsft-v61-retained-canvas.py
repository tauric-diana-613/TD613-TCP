#!/usr/bin/env python3
"""Witness-selected V6.1 retained OffscreenCanvas glyph repair."""
import hashlib,json,re,shutil,subprocess,tempfile,zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
PUB=ROOT/'app/wild-field/the-same-floor-twice'
ZIP='The_Same_Floor_Twice_AIx_Companion_v6.1.0.zip'
OLD=('43cea1adfa2d03f0e1a173356041844cf30a79c2f32ef0ee78db2eb117a2e1ae','09342240ef7f5c3e72b453f2b13996a88bd44566aa65776afe64a93a377a8099','0001b19100ecc5a363fa343987175ccf0afe6c304f0a8d6190f2aef6dbdcffdc','16a23525121d04035d5023af770860b08106254aceb402d4857d83391bc31d2b')
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def stage(w):return json.loads(subprocess.check_output(['node','build/stage-publication.mjs'],cwd=w,text=True))
with tempfile.TemporaryDirectory(prefix='tsft-title-contention-') as tmp:
    w=Path(tmp)
    assert sha(PUB/ZIP)==OLD[2] and sha(PUB/'index.html')==OLD[1]
    with zipfile.ZipFile(PUB/ZIP) as z:z.extractall(w)
    before=stage(w)
    assert (before['hosted_html_sha256'],before['companion_zip_sha256'],before['offline_html_sha256'])==OLD[1:]
    p=w/'src/app/tau-typography.mjs';s=p.read_text()
    # Exactly the retained_offscreen variant from run 48442647361.
    old="const c=scratch||document.createElement('canvas');"
    new="const c=bitmapCapable?new OffscreenCanvas(1,1):document.createElement('canvas');"
    assert s.count(old)==1;s=s.replace(old,new)
    old="canvas:bitmapCapable?c.transferToImageBitmap():c,"
    assert s.count(old)==1;s=s.replace(old,"canvas:c,")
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
    doc.write_text('# V6.1 critical-path restitution\n\nWitness-selected retained native OffscreenCanvas glyphs instead of bitmap transfer; exact glyph cache and worker metrics retained. CSS, fixed-step physics and optical laws retained. Source '+new[0]+'; hosted '+new[1]+'; companion '+new[2]+'. Remote browser qualification pending. No release authority.\n\n---\n\n'+doc.read_text())
    print(json.dumps(dict(zip(['source','host','zip','offline'],new)),indent=2))
