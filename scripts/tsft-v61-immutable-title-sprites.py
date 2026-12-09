#!/usr/bin/env python3
"""Optimize exact operator-approved raster without aesthetic changes."""
import hashlib, json, shutil, subprocess, tempfile, zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
PUB=ROOT/"app/wild-field/the-same-floor-twice"
ZIP="The_Same_Floor_Twice_AIx_Companion_v6.1.0.zip"
BASE="80fcc2af39a11ac00c056d65abd6da990db06382b260614dc0a6f21c42485323"
SOURCE="bee32caf09d222db5b4620b4c1e602ba79f201b36e3263f34e1e60a097c1c4b8"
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
        # Immutable sprite images eliminate repeat canvas-source synchronization.
        swap(typography,"const c=document.createElement('canvas');c.width=Math.ceil(w*d);c.height=Math.ceil(h*d);const p=c.getContext('2d');","const bitmapCapable=typeof OffscreenCanvas==='function'&&typeof OffscreenCanvas.prototype.transferToImageBitmap==='function';const c=bitmapCapable?new OffscreenCanvas(Math.ceil(w*d),Math.ceil(h*d)):document.createElement('canvas');if(!bitmapCapable){c.width=Math.ceil(w*d);c.height=Math.ceil(h*d);}const p=c.getContext('2d');")
        swap(typography,"q={canvas:c,w:c.width/d,h:c.height/d,margin,bytes:c.width*c.height*4}","q={canvas:bitmapCapable?c.transferToImageBitmap():c,w:c.width/d,h:c.height/d,margin,bytes:c.width*c.height*4}")
        swap(typography,"const resetCaches=()=>{cache.clear();sprites.clear();spriteBytes=0;}","const resetCaches=()=>{cache.clear();for(const q of sprites.values())q.canvas.close?.();sprites.clear();spriteBytes=0;}")
        swap(typography,"spriteBytes-=sprites.get(first).bytes;sprites.delete(first);","spriteBytes-=sprites.get(first).bytes;sprites.get(first).canvas.close?.();sprites.delete(first);")
        swap(typography,"function destroy(){ro.disconnect();canvas.remove();scars.remove();}","function destroy(){ro.disconnect();resetCaches();canvas.remove();scars.remove();}")
        # No visual or optical changes. Preserve the native canvas fallback.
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
        note.write_text("# V6.1 immutable title sprite successor\n\nImmutable ImageBitmap sprites avoid repeated canvas-source synchronization, with a bounded resource cache, explicit close on eviction and native canvas fallback. No CSS, optical equations, cadence, geometry or room changes.\n\nExact source "+after["source_edition_sha256"]+"; hosted "+new["hosted_html_sha256"]+"; companion "+new["companion_zip_sha256"]+".\n\n---\n\n"+note.read_text())
        print(json.dumps(new,indent=2))
if __name__=="__main__":main()
