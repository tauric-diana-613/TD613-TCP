#!/usr/bin/env python3
"""Exact-head V6.1 mobile rendering continuity repair; never modify main."""
import hashlib, json, shutil, subprocess, tempfile, zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
PUB=ROOT/"app/wild-field/the-same-floor-twice"
ZIP="The_Same_Floor_Twice_AIx_Companion_v6.1.0.zip"
BASE="55a4a4d86b967a95e8728f93213eecd7b0dc89d144c8eebf9e23c9b78ea3eb27"
SOURCE="44c1ef38cf5c5076cb25459581bb0f71a269e5b8a18cb54d54a74595ba8dd327"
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
        renderer=w/"src/app/body-of-light/webgl-manikin.mjs"
        swap(renderer,"function createWebGLManikinRenderer(canvas) {","function createWebGLManikinRenderer(canvas, {preserveDrawingBuffer=false} = {}) {")
        swap(renderer,"preserveDrawingBuffer: false });","preserveDrawingBuffer });")
        swap(renderer,"getDiagnostics:()=>({submitted,fieldPasses,","getDiagnostics:()=>({preserveDrawingBuffer:gl.getContextAttributes()?.preserveDrawingBuffer===true,submitted,fieldPasses,")
        room=w/"src/rooms/room-tawanna-amari.mjs"
        swap(room,"    glPipe = createWebGLManikinRenderer(els.glCanvas);","    const mobileContext=()=>({preserveDrawingBuffer:window.matchMedia('(max-width:820px)').matches});\n    glPipe = createWebGLManikinRenderer(els.glCanvas,mobileContext());")
        swap(room,"glPipe=createWebGLManikinRenderer(els.glCanvas);cachedMeshPose","glPipe=createWebGLManikinRenderer(els.glCanvas,mobileContext());cachedMeshPose")
        swap(room,"      mobileControls.textContent=open?'Close controls ⌄':'Controls ⌃';","      mobileControls.textContent=open?'Close controls ⌄':'Controls ⌃';\n      // Keep the last submitted optical frame during DOM recomposition and request the next coordinated paint.\n      paintDirty=true;\n      paintFrame(controller.state.clock.snapshot());")
        css=w/"src/styles/exhibition.css"
        with css.open("a",encoding="utf-8") as f:f.write("""
/* TSFT V6.1 mobile console continuity; no desktop changes. */
@media(max-width:820px){
  .foundry-room .foundry-dock {transform:none;max-width:calc(100vw - 16px);}
  .foundry-room[data-mobile-controls="open"] .tsft-mobile-controls {position:sticky;top:0;z-index:3;align-self:start;}
  .foundry-room .fullbleed-gl-under {pointer-events:none;}
}
""")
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
        note.write_text("# V6.1 mobile rendering continuity candidate\n\nMobile Room III retains its last optical drawing buffer across console recomposition, preserves the desktop context policy, and keeps the close control reachable. Physical iPhone acceptance remains held.\n\nExact source "+after["source_edition_sha256"]+"; hosted "+new["hosted_html_sha256"]+"; companion "+new["companion_zip_sha256"]+"; offline "+new["offline_html_sha256"]+".\n\n---\n\n"+note.read_text())
        print(json.dumps(new,indent=2))
if __name__=="__main__":main()
