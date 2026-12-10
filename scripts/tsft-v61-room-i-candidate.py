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
    p=w/'src/app/floor-canvas.mjs';s=p.read_text()
    # Resident immutable sprite sources: never repeatedly flush mutable source
    # canvases to the compositor. Verify every bitmap byte on a scratch canvas
    # before admitting; fallback to the original canvas on any discrepancy.
    s=swap(s,"  const goldSprite = createGlowSpriteBank([[228, 182, 83]], 64)[0];",'''  let goldSprite = createGlowSpriteBank([[228, 182, 83]], 64)[0];
  let disposedSprites=false;
  let admittedGlowBitmaps=0;
  const ownedBitmaps=new Set();
  function admitGlowBitmap(source,install){
    if(typeof createImageBitmap!=='function')return;
    createImageBitmap(source).then(bitmap=>{
      if(disposedSprites){bitmap.close();return;}
      try{
        const probe=document.createElement('canvas');probe.width=source.width;probe.height=source.height;
        const context=probe.getContext('2d',{willReadFrequently:true});
        context.drawImage(bitmap,0,0);
        const a=source.getContext('2d').getImageData(0,0,source.width,source.height).data;
        const b=context.getImageData(0,0,probe.width,probe.height).data;
        if(a.length!==b.length||!a.every((x,i)=>x===b[i])){bitmap.close();return;}
        ownedBitmaps.add(bitmap);install(bitmap);admittedGlowBitmaps++;
      }catch{bitmap.close();}
    }).catch(()=>{});
  }
  glowSprites.forEach((source,i)=>admitGlowBitmap(source,b=>{glowSprites[i]=b;}));
  admitGlowBitmap(goldSprite,b=>{goldSprite=b;});
  const polarCache=new WeakMap();
  function polar(c){
    let v=polarCache.get(c);
    if(!v||!Object.is(v.x,c.x)||!Object.is(v.y,c.y)){
      v={x:c.x,y:c.y,rad:Math.hypot(c.x,c.y),ang:Math.atan2(c.y,c.x)};polarCache.set(c,v);
    }
    return v;
  }''')
    s=swap(s,"      const rad = Math.hypot(c.x, c.y);\n      const ang = Math.atan2(c.y, c.x);","      const {rad,ang}=polar(c);")
    s=swap(s,"    const rhombi = floor.rhombi;\n    for (let idx", "    const rhombi = floor.rhombi;\n    const sheenBuckets=new Map();\n    for (let idx")
    s=swap(s,"      const facetAngle = (r.i + r.j) * 0.6283 + (r.thick ? 0 : 0.5);\n      const sheen = 0.5 + 0.5 * Math.cos(facetAngle - sheenPhase);\n      const bIdx = Math.min(bucketCount - 1, Math.max(0, Math.floor(sheen * bucketCount)));",'''      const sum=r.i+r.j,key=sum*2+(r.thick?0:1);
      let bIdx=sheenBuckets.get(key);
      if(bIdx===undefined){
        const facetAngle = sum * 0.6283 + (r.thick ? 0 : 0.5);
        const sheen = 0.5 + 0.5 * Math.cos(facetAngle - sheenPhase);
        bIdx = Math.min(bucketCount - 1, Math.max(0, Math.floor(sheen * bucketCount)));
        sheenBuckets.set(key,bIdx);
      }''')
    s=swap(s,"      lastBeatReport\n    }),","      lastBeatReport,\n      admittedGlowBitmaps\n    }),")
    s=swap(s,"    dispose: () => {\n      if (camRafId", "    dispose: () => {\n      disposedSprites=true;for(const b of ownedBitmaps)b.close();ownedBitmaps.clear();\n      if (camRafId")
    p.write_text(s)
    after=stage(w);out=w/'public-publication-candidate/wild-field/the-same-floor-twice'
    m=json.loads((PUB/'manifest.json').read_text());newsrc=json.loads((out/'manifest.json').read_text())['source_edition_sha256']
    new=(newsrc,after['hosted_html_sha256'],after['companion_zip_sha256'],after['offline_html_sha256'])
    assert all(x!=y for x,y in zip(OLD,new))
    assert sha(out/'index.html')==new[1] and sha(out/ZIP)==new[2]
    oldhtml=(PUB/'index.html').read_text();newhtml=(out/'index.html').read_text()
    def extract(h,a,b):return h[h.index(a):h.index(b,h.index(a))]
    assert extract(oldhtml,'<style>','</style>')==extract(newhtml,'<style>','</style>')
    assert extract(oldhtml,'// Native browser variable-font rendering','const REGISTER_JEWEL_META')==extract(newhtml,'// Native browser variable-font rendering','const REGISTER_JEWEL_META')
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
