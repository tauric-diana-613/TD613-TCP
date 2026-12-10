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
    # Room I uses a worker-side packed raster and isolated immutable tiles.
    # No main-thread per-glyph allocation/copy; native fallback stays exact.
    s=swap(s,"  let lightStrategy=false;","""  let lightStrategy=false,roomIAtlas=false;
  let atlasEpoch=0,atlasPending=false,atlasDisabled=false,atlasHits=0,atlasAdmissions=0,atlasBytes=0,atlasAdmittedCells=0;
  const atlasEntries=new Map(),atlasPages=[];
  const ATLAS_LIMIT=48*1024*1024;
  function clearAtlas(){
    ++atlasEpoch;atlasPending=false;atlasDisabled=false;atlasEntries.clear();
    for(const p of atlasPages)for(const tile of p.tiles)tile.close();atlasPages.length=0;atlasBytes=0;
  }
  function setRoomIAtlas(next){next=Boolean(next);if(roomIAtlas!==next){clearAtlas();roomIAtlas=next;}}
  """)
    s=swap(s,"        if(d.kind==='sprites'){","""        if(d.kind==='atlas'){
          const {size,family,line,dpr,color}=d.style,margin=5,limit=2048,gap=2;
          let x=gap,y=gap,rowH=0,width=1;const entries=[];
          for(const g of d.requests){
            const cw=Math.ceil(Math.ceil(g.advance+margin*2+4)*dpr),cellH=Math.ceil(Math.ceil(line+margin*2+4)*dpr);
            if(cw+gap*2>limit||cellH+gap*2>limit)throw Error('ATLAS_CELL_BOUNDS');
            if(x+cw+gap>limit){x=gap;y+=rowH+gap;rowH=0;}
            if(y+cellH+gap>limit)break;
            if(typeof g.ch!=='string'||g.key!==g.ch+'|'+g.weight+'|'+color)throw Error('ATLAS_GLYPH_IDENTITY');
            entries.push({...g,x,y,cw,cellH,w:cw/dpr,h:cellH/dpr,margin});
            x+=cw+gap;rowH=Math.max(rowH,cellH);width=Math.max(width,x);
          }
          if(!entries.length)throw Error('ATLAS_EMPTY');
          const height=y+rowH+gap,atlas=new OffscreenCanvas(width,height),p=atlas.getContext('2d');
          p.textBaseline='alphabetic';p.textAlign='left';p.fillStyle=color;
          for(const g of entries){
            p.save();p.setTransform(1,0,0,1,0,0);p.beginPath();p.rect(g.x,g.y,g.cw,g.cellH);p.clip();
            p.setTransform(dpr,0,0,dpr,g.x,g.y);p.font=g.weight+' '+size+'px '+family;
            p.fillText(g.ch,margin,margin+g.baseline);p.restore();
          }
          const bitmap=atlas.transferToImageBitmap(),tiles=[];
          try{
            // Same integer-coordinate isolated copy as the 432/432 qualified
            // predecessor, performed entirely off the main thread.
            for(const g of entries){
              const tile=new OffscreenCanvas(g.cw,g.cellH);
              tile.getContext('2d').drawImage(bitmap,g.x,g.y,g.cw,g.cellH,0,0,g.cw,g.cellH);
              const image=tile.transferToImageBitmap();tiles.push(image);g.bitmap=image;
            }
            self.postMessage({kind:'atlas',id:d.id,atlasEpoch:d.atlasEpoch,color,entries,width,height},tiles);
          }catch(e){for(const tile of tiles)tile.close();throw e;}finally{bitmap.close();}
          return;
        }
        if(d.kind==='sprites'){""")
    s=swap(s,"self.postMessage({id:d.id,kind:d.kind,error:String(e)});","self.postMessage({id:d.id,kind:d.kind,atlasEpoch:d.atlasEpoch,error:String(e)});")
    s=swap(s,"metricWorker.onmessage=e=>e.data.kind==='sprites'?admitWarmSprites(e.data):admitMetricTable(e.data);","metricWorker.onmessage=e=>e.data.kind==='atlas'?admitAtlas(e.data):e.data.kind==='sprites'?admitWarmSprites(e.data):admitMetricTable(e.data);")
    s=swap(s,"  function metricStatus(){return {","""  function scheduleAtlas(items,regime){
    if(!roomIAtlas||atlasDisabled||atlasPending||!metricTable||!metricWorker||!bitmapCapable||!dims||regime==='ABYSS'||regime==='SUPERNOVA')return;
    const requests=new Map(),color=style.color;
    const enqueue=(g,weight)=>{
      const i=tableOffset(g.ch,weight),key=g.ch+'|'+weight+'|'+color;
      if(i<0||atlasEntries.has(key)||requests.has(key)||requests.size>=96)return;
      requests.set(key,{key,ch:g.ch,weight,advance:metricTable[i],baseline:style.line/2+(metricTable[i+1]-metricTable[i+2])/2});
    };
    // Exact integer-axis tiles amortize the raster work and transfer over
    // multiple frames. First priority is the currently requested glyph set.
    for(const g of items)enqueue(g,g.weight);
    if(!requests.size)return;
    for(const offset of [1,-1,2,-2,3,-3,4,-4])for(const g of items)enqueue(g,g.weight+offset);
    atlasPending=true;
    try{metricWorker.postMessage({id:metricEpoch,atlasEpoch,kind:'atlas',requests:[...requests.values()],style:{size:style.size,family:style.family,line:style.line,dpr:dims.dpr,color}});}
    catch{atlasPending=false;atlasDisabled=true;}
  }
  function admitAtlas(d){
    const entries=Array.isArray(d.entries)?d.entries:[];
    const discard=()=>{for(const g of entries)g.bitmap?.close();};
    if(destroyed||!roomIAtlas||d.id!==metricEpoch||d.atlasEpoch!==atlasEpoch){discard();return;}
    atlasPending=false;
    if(d.error||!entries.length||!style||d.color!==style.color){discard();if(d.error)atlasDisabled=true;return;}
    let bytes=0;
    const seen=new Set();
    for(const g of entries){
      const i=tableOffset(g.ch,g.weight),margin=5;
      if(typeof g.ch!=='string'||g.key!==g.ch+'|'+g.weight+'|'+d.color||seen.has(g.key)||i<0||!metricTable||
         g.advance!==metricTable[i]||g.baseline!==style.line/2+(metricTable[i+1]-metricTable[i+2])/2||
         g.margin!==margin||g.cw!==Math.ceil(Math.ceil(g.advance+margin*2+4)*dims.dpr)||
         g.cellH!==Math.ceil(Math.ceil(style.line+margin*2+4)*dims.dpr)||
         g.w!==g.cw/dims.dpr||g.h!==g.cellH/dims.dpr||
         !(g.bitmap instanceof ImageBitmap)||g.bitmap.width!==g.cw||g.bitmap.height!==g.cellH){
        discard();atlasDisabled=true;return;
      }
      seen.add(g.key);bytes+=g.cw*g.cellH*4;
    }
    if(bytes>ATLAS_LIMIT){discard();atlasDisabled=true;return;}
    // Native sentinel verifies worker-transferred isolated pixels, not the
    // packed page. The full independent frame witness remains authoritative.
    try{
      const g=entries[0],native=makeNativeSprite(g,{advance:g.advance,baseline:g.baseline},d.color);
      const probe=new OffscreenCanvas(g.cw,g.cellH),p=probe.getContext('2d',{willReadFrequently:true});
      p.drawImage(native.canvas,0,0);const a=p.getImageData(0,0,g.cw,g.cellH).data;
      p.clearRect(0,0,g.cw,g.cellH);p.drawImage(g.bitmap,0,0);
      const b=p.getImageData(0,0,g.cw,g.cellH).data;native.canvas.close?.();
      if(!a.every((v,i)=>v===b[i]))throw Error('ATLAS_PIXEL_MISMATCH');
    }catch{discard();atlasDisabled=true;return;}
    while(atlasBytes+bytes>ATLAS_LIMIT&&atlasPages.length){
      const page=atlasPages.shift();for(const key of page.keys)if(atlasEntries.get(key)?.page===page)atlasEntries.delete(key);
      atlasBytes-=page.bytes;for(const tile of page.tiles)tile.close();
    }
    const keys=[],tiles=[],page={keys,tiles,bytes:0};
    for(const g of entries){
      if(atlasEntries.has(g.key)){g.bitmap.close();continue;}
      keys.push(g.key);tiles.push(g.bitmap);page.bytes+=g.cw*g.cellH*4;
      atlasEntries.set(g.key,{canvas:g.bitmap,page,w:g.w,h:g.h,margin:g.margin});
    }
    if(!keys.length)return;
    atlasPages.push(page);atlasBytes+=page.bytes;atlasAdmissions++;atlasAdmittedCells+=keys.length;
    canvas.dataset.atlasAdmissions=String(atlasAdmissions);canvas.dataset.atlasAdmittedCells=String(atlasAdmittedCells);
  }
  function metricStatus(){return {atlasPending,atlasDisabled,atlasHits,atlasAdmissions,atlasBytes,atlasAdmittedCells,roomIAtlas,""")
    s=swap(s,"const resetCaches=()=>{lastRasterSignature=null;","const resetCaches=()=>{clearAtlas();lastRasterSignature=null;")
    s=swap(s,"values=next;lastRegime=regime;scheduleWarmSprites(next.items,regime);","values=next;lastRegime=regime;scheduleWarmSprites(next.items,regime);scheduleAtlas(next.items,regime);")
    s=swap(s,"function sprite(g,m,color){const k=g.ch+'|'+g.weight+'|'+color;let q=sprites.get(k);","function sprite(g,m,color){const k=g.ch+'|'+g.weight+'|'+color;if(roomIAtlas){const a=atlasEntries.get(k);if(a){atlasHits++;return a;}}let q=sprites.get(k);")
    s=swap(s,"if(repaint)lastRasterSignature=signature;","if(repaint)lastRasterSignature=signature;if(roomIAtlas&&canvas.dataset.atlasHits!==String(atlasHits))canvas.dataset.atlasHits=String(atlasHits);")
    s=swap(s,"return {set,draw,destroy,refresh,metricStatus,setLightStrategy};","return {set,draw,destroy,refresh,metricStatus,setLightStrategy,setRoomIAtlas};")
    s=swap(s,"    raster?.setLightStrategy(state.activeRoom==='chamber'||state.activeRoom==='fitting');","    raster?.setLightStrategy(state.activeRoom==='chamber'||state.activeRoom==='fitting');\n    raster?.setRoomIAtlas(state.activeRoom==='featured');")
    p.write_text(s)
    after=stage(w);out=w/'public-publication-candidate/wild-field/the-same-floor-twice'
    m=json.loads((PUB/'manifest.json').read_text());newsrc=json.loads((out/'manifest.json').read_text())['source_edition_sha256']
    new=(newsrc,after['hosted_html_sha256'],after['companion_zip_sha256'],after['offline_html_sha256'])
    assert all(x!=y for x,y in zip(OLD,new))
    assert sha(out/'index.html')==new[1] and sha(out/ZIP)==new[2]
    oldhtml=(PUB/'index.html').read_text();newhtml=(out/'index.html').read_text()
    def extract(h,a,b):return h[h.index(a):h.index(b,h.index(a))]
    assert extract(oldhtml,'<style>','</style>')==extract(newhtml,'<style>','</style>')
    assert extract(oldhtml,'function createTauTypography(','const REGISTER_JEWEL_META')==extract(newhtml,'function createTauTypography(','const REGISTER_JEWEL_META').replace("    raster?.setRoomIAtlas(state.activeRoom==='featured');\n",'')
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
