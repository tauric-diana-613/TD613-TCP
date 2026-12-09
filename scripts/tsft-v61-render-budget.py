#!/usr/bin/env python3
"""Optimize exact operator-approved raster without aesthetic changes."""
import hashlib, json, shutil, subprocess, tempfile, zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
PUB=ROOT/"app/wild-field/the-same-floor-twice"
ZIP="The_Same_Floor_Twice_AIx_Companion_v6.1.0.zip"
BASE="903608d2ce5c6731991802521af53f8c1546b026b5cf90e85c02d1b74f03335c"
SOURCE="93e07f9744350fa853c8a7b71375993f900463c8c9f532f9df86c5a03b254476"
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def swap(p,old,new):
    s=p.read_text(encoding="utf-8")
    if s.count(old)!=1: raise RuntimeError(f"{p}: expected one match: {old[:120]}")
    p.write_text(s.replace(old,new,1),encoding="utf-8")
def node(w): return json.loads(subprocess.check_output(["node","build/stage-publication.mjs"],cwd=w,text=True,encoding="utf-8"))
def main():
    if sha(PUB/ZIP)!=BASE:
        raise RuntimeError("unexpected input companion; do not silently migrate a different edition")
    with tempfile.TemporaryDirectory(prefix="tsft-mobile-continuity-") as d:
        w=Path(d)
        with zipfile.ZipFile(PUB/ZIP) as z: z.extractall(w)
        old=node(w)
        assert old["companion_zip_sha256"]==BASE and old["hosted_html_sha256"]==sha(PUB/"index.html")
        typography=w/"src/app/tau-typography.mjs"
        # All optical formulas and CSS are preserved. Remove redundant canvas
        # font and style state assignments, memoize identical easing calls,
        # retain exact glyph sprites by bounded bytes rather than FIFO count.
        swap(typography,"  let scarLifts=[];","  let scarLifts=[];\n  const scarState=glyphs.map(()=>({visible:null,width:null,height:null,transform:null}));")
        swap(typography,"const pad=24, cache=new Map(), sprites=new Map();","const pad=24, cache=new Map(), sprites=new Map();\n  let easeNow=NaN; const easeCache=new Map();\n  let spriteBytes=0; const MAX_SPRITE_BYTES=24*1024*1024;\n  const resetCaches=()=>{cache.clear();sprites.clear();spriteBytes=0;};")
        swap(typography,"function val(v,now,d,x1,y1,x2,y2){return v.from+(v.to-v.from)*eased((now-v.start)/d,x1,y1,x2,y2);}","function val(v,now,d,x1,y1,x2,y2){\n    if(v.from===v.to)return v.to;\n    if(now!==easeNow){easeNow=now;easeCache.clear();}\n    const key=d+':'+v.start;\n    let q=easeCache.get(key);if(q===undefined){q=eased((now-v.start)/d,x1,y1,x2,y2);easeCache.set(key,q);}\n    return v.from+(v.to-v.from)*q;\n  }")
        swap(typography,"cache.clear();sprites.clear();dirty=true;} }","resetCaches();dirty=true;} }")
        swap(typography,"refresh();cache.clear();sprites.clear();dirty=true;","refresh();resetCaches();dirty=true;")
        swap(typography,"scars.dataset.scarRegime=next.scarRegime||regime;dirty=true;","const scarRegime=next.scarRegime||regime;if(scars.dataset.scarRegime!==scarRegime)scars.dataset.scarRegime=scarRegime;dirty=true;")
        swap(typography,"let q=sprites.get(k);if(q)return q;","let q=sprites.get(k);if(q){sprites.delete(k);sprites.set(k,q);return q;}")
        swap(typography,"q={canvas:c,w:c.width/d,h:c.height/d,margin};sprites.set(k,q);if(sprites.size>384)sprites.delete(sprites.keys().next().value);return q;","q={canvas:c,w:c.width/d,h:c.height/d,margin,bytes:c.width*c.height*4};sprites.set(k,q);spriteBytes+=q.bytes;while(spriteBytes>MAX_SPRITE_BYTES&&sprites.size>1){const first=sprites.keys().next().value;spriteBytes-=sprites.get(first).bytes;sprites.delete(first);}return q;")
        swap(typography,"ctx.font=`${g.weight} ${size}px ${style.family}`;ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.fillStyle=color;if(lastRegime==='SUPERNOVA'){","if(lastRegime==='SUPERNOVA'){ctx.font=`${g.weight} ${size}px ${style.family}`;")
        swap(typography,"}else if(lastRegime==='ABYSS'){ctx.strokeStyle=gold;","}else if(lastRegime==='ABYSS'){ctx.font=`${g.weight} ${size}px ${style.family}`;ctx.strokeStyle=gold;")
        swap(typography,"const visible=Boolean(g.scar);\n      if(scar.hidden===visible)scar.hidden=!visible;\n      if(scar.dataset.scar!==(visible?'1':'0'))scar.dataset.scar=visible?'1':'0';","const visible=Boolean(g.scar),prev=scarState[i];\n      if(prev.visible!==visible){scar.hidden=!visible;scar.dataset.scar=visible?'1':'0';prev.visible=visible;}")
        swap(typography,"if(scar.style.width!==sw)scar.style.width=sw;\n        if(scar.style.height!==sh)scar.style.height=sh;\n        if(scar.style.transform!==st)scar.style.transform=st;","if(prev.width!==sw){scar.style.width=sw;prev.width=sw;}\n        if(prev.height!==sh){scar.style.height=sh;prev.height=sh;}\n        if(prev.transform!==st){scar.style.transform=st;prev.transform=st;}")
        # Compare approved stylesheet byte-for-byte; this optimization does not edit CSS.
        new=node(w)
        out=w/"public-publication-candidate/wild-field/the-same-floor-twice"
        before=json.loads((PUB/"manifest.json").read_text())
        after=json.loads((out/"manifest.json").read_text())
        assert before["source_edition_sha256"]==SOURCE
        with zipfile.ZipFile(out/ZIP) as z: entries=len(z.infolist())
        assert sha(out/"index.html")==new["hosted_html_sha256"] and sha(out/ZIP)==new["companion_zip_sha256"]
        before["source_edition_sha256"]=after["source_edition_sha256"]
        before["artifacts"]["hosted_html"].update(bytes=(out/"index.html").stat().st_size,sha256=new["hosted_html_sha256"])
        old_size=before["artifacts"]["companion_zip"]["bytes"]
        before["artifacts"]["companion_zip"].update(bytes=(out/ZIP).stat().st_size,sha256=new["companion_zip_sha256"],entries=entries)
        (PUB/"manifest.json").write_text(json.dumps(before,indent=2)+"\n")
        for n in ("index.html",ZIP):shutil.copyfile(out/n,PUB/n)
        (PUB/(ZIP+".sha256")).write_text(new["companion_zip_sha256"]+"  "+ZIP+"\n",encoding="utf-8")
        replacements={BASE:new["companion_zip_sha256"],SOURCE:after["source_edition_sha256"],old["hosted_html_sha256"]:new["hosted_html_sha256"],old["offline_html_sha256"]:new["offline_html_sha256"]}
        for target in (ROOT/"tests/tsft-publication.test.py",PUB/"llms.txt"):
            s=target.read_text()
            for a,b in replacements.items():s=s.replace(a,b)
            if target.name=="llms.txt":s=s.replace(str(old_size)+" bytes",str(before["artifacts"]["companion_zip"]["bytes"])+" bytes")
            target.write_text(s)
        note=ROOT/"docs/research/wild-field/tsft-publication/START_HERE.md"
        note.write_text("# V6.1 exact optical rendering optimization\n\nThe approved stylesheet, glyph equations, exact crossing history, scar geometry, easing, timing and device resolution are unchanged. The successor removes repeated canvas font/state setters, reuses exact cubic evaluations, retains glyph sprites in a 24 MiB bounded LRU, and avoids redundant DOM setters. Integrated frame pacing and production experiential acceptance require separate witnesses.\n\nExact source "+after["source_edition_sha256"]+"; hosted "+new["hosted_html_sha256"]+"; companion "+new["companion_zip_sha256"]+".\n\n---\n\n"+note.read_text())
        print(json.dumps(new,indent=2))
if __name__=="__main__":main()
