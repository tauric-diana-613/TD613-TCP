#!/usr/bin/env python3
"""Bounded TSFT V6.1 mobile source migration; rebuild the exact portable edition."""
import hashlib, json, shutil, subprocess, tempfile, zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
PUB=ROOT/"app/wild-field/the-same-floor-twice"
ZIP="The_Same_Floor_Twice_AIx_Companion_v6.1.0.zip"
BASE="c8981b9e3cca310c771cc66076704d34feb1afab3e9fae1a65349ce3f7371f86"
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def swap(p,old,new):
    s=p.read_text(encoding="utf-8")
    if s.count(old)!=1: raise RuntimeError(f"{p}: expected one match, found {s.count(old)}: {old[:100]}")
    p.write_text(s.replace(old,new,1),encoding="utf-8")
def node(w,script):
    return json.loads(subprocess.check_output(["node",script],cwd=w,text=True,encoding="utf-8"))
def main():
    if sha(PUB/ZIP)!=BASE:
        print("Mobile migration already materialized; validate committed edition instead.")
        return
    with tempfile.TemporaryDirectory(prefix="tsft-mobile-") as d:
        w=Path(d)
        with zipfile.ZipFile(PUB/ZIP) as z: z.extractall(w)
        old=node(w,"build/stage-publication.mjs")
        assert old["companion_zip_sha256"]==BASE and old["hosted_html_sha256"]==sha(PUB/"index.html")
        css=w/"src/styles/exhibition.css"
        with css.open("a",encoding="utf-8") as f: f.write("\n/* TSFT V6.1 mobile interaction rehabilitation. Desktop remains unchanged. */\n.tsft-mobile-controls {display:none;}\n@media (max-width:820px) {\n  .hud-top {padding:8px 12px;gap:4px;}\n  .hud-right {gap:4px;min-width:0;}\n  .constellation-row {max-width:100%;gap:4px;}\n  .constellation-nav {padding:3px 5px;gap:2px;}\n  .nav-dot {padding:5px 9px;min-height:30px;box-sizing:border-box;}\n  .whisper-actions {flex-wrap:wrap;gap:3px;}\n  .whisper-actions .whisper-btn {min-height:32px;}\n  .fullbleed-room {height:100dvh;}\n  .fullbleed-room:has([data-el=\"floorCanvas\"]) .astrarium-dock {display:none;}\n  .fullbleed-room:has([data-el=\"floorCanvas\"]) :is(.fullbleed-canvas,.fullbleed-gl-under),\n  .foundry-room :is(.fullbleed-canvas,.fullbleed-gl-under),\n  .fullbleed-room:has([data-el=\"orreryCanvas\"]) .fullbleed-canvas {\n    inset:var(--tsft-stage-top,185px) 0 auto; width:100%;\n    height:calc(100% - var(--tsft-stage-top,185px) - var(--tsft-stage-bottom,105px));\n    min-height:0; touch-action:none;\n  }\n  .fullbleed-room:has([data-el=\"floorCanvas\"]) {--tsft-stage-bottom:156px;--tsft-stage-top:190px;}\n  .foundry-room {--tsft-stage-top:165px;--tsft-stage-bottom:88px;}\n  .fullbleed-room:has([data-el=\"orreryCanvas\"]) {--tsft-stage-top:185px;--tsft-stage-bottom:130px;}\n  .fullbleed-room:has([data-el=\"floorCanvas\"]) .floating-seal,\n  .foundry-room:has(.foundry-field-dock) .floating-seal,\n  .fullbleed-room:has([data-el=\"orreryCanvas\"]) .floating-seal {top:120px;left:12px;right:12px;max-width:none;padding-left:8px;}\n  .fullbleed-room .floating-seal .seal-title {font-size:15px;}\n  .fullbleed-room .floating-seal :is(.seal-sub,.seal-echo) {font-size:9px;line-height:1.35;overflow-wrap:anywhere;}\n  .fullbleed-room:has([data-el=\"floorCanvas\"]) .floating-horizon {left:8px;right:108px;bottom:max(8px,env(safe-area-inset-bottom));max-width:none;z-index:30;}\n  .fullbleed-room:has([data-el=\"floorCanvas\"]) .floating-dock {padding:4px;gap:2px;clip-path:none;justify-content:flex-start;}\n  .fullbleed-room:has([data-el=\"floorCanvas\"]) .floating-dock .pill {font-size:10px;letter-spacing:.02em;padding:4px 6px;min-height:32px;clip-path:none;}\n  .fullbleed-room:has([data-el=\"floorCanvas\"]) .floating-dock .dock-divider {display:none;}\n  .fullbleed-room:has([data-el=\"floorCanvas\"]) .floating-astrolabe {right:8px;bottom:max(8px,env(safe-area-inset-bottom));width:94px;gap:3px;}\n  .fullbleed-room:has([data-el=\"floorCanvas\"]) :is(.astrolabe-ring,.dial-canvas) {width:84px;height:84px;}\n  .fullbleed-room:has([data-el=\"floorCanvas\"]) .astrolabe-actions {display:grid;grid-template-columns:1fr 1fr;padding:2px;gap:1px;width:100%;clip-path:none;}\n  .fullbleed-room:has([data-el=\"floorCanvas\"]) .astrolabe-actions .pill {font-size:9px;min-height:30px;padding:2px;letter-spacing:0;clip-path:none;}\n  .fullbleed-room:has([data-el=\"floorCanvas\"]) .cupola-focus-bar {top:170px;z-index:29;}\n  .fullbleed-room .glass-drawer {left:8px;right:8px;width:auto;box-sizing:border-box;max-height:min(55dvh,420px);bottom:142px;overflow:auto;overscroll-behavior:contain;}\n  .foundry-room .foundry-dock {position:fixed;left:8px;right:8px;bottom:max(8px,env(safe-area-inset-bottom));margin:0;width:auto;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:end;gap:4px;pointer-events:none;max-height:none;overflow:visible;}\n  .foundry-room .foundry-material-bank {grid-column:1;width:100%;justify-self:stretch;min-width:0;}\n  .foundry-room .foundry-material-bank .foundry-group-controls {gap:2px;}\n  .foundry-room .foundry-material-bank .pill {min-height:34px;padding:3px 5px;font-size:10px;}\n  .foundry-room .foundry-dock > :is(.foundry-field-dock,.foundry-action-bank,.foundry-edit-disclosure) {display:none;}\n  .foundry-room .tsft-mobile-controls {display:block;grid-column:2;grid-row:1;pointer-events:auto;min-height:44px;padding:6px 9px;clip-path:none;background:var(--surface-elev);border:1px solid var(--gold);color:var(--gold);}\n  .foundry-room[data-mobile-controls=\"open\"] .foundry-dock {grid-template-columns:minmax(0,1fr) auto;max-height:min(48dvh,360px);overflow:auto;overscroll-behavior:contain;pointer-events:auto;background:var(--surface-solid);padding:5px;box-sizing:border-box;align-items:start;}\n  .foundry-room[data-mobile-controls=\"open\"] .foundry-dock > :is(.foundry-field-dock,.foundry-action-bank,.foundry-edit-disclosure) {display:grid;grid-column:1/-1;position:static;max-width:100%;width:100%;box-sizing:border-box;}\n  .foundry-room[data-mobile-controls=\"open\"] .foundry-edit-disclosure[open] .foundry-edit-bank {position:static;width:100%;max-height:none;box-sizing:border-box;margin:4px 0 0;}\n  .foundry-room .foundry-dock :is(button,summary,select) {min-height:36px;touch-action:manipulation;}\n  .foundry-room .foundry-shuffle {left:14px;bottom:92px;width:58px;height:58px;}\n  .foundry-room .foundry-instrument-drawer {bottom:80px;max-height:55dvh;}\n  .fullbleed-room:has([data-el=\"orreryCanvas\"]) .center-dock {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;padding:6px;box-sizing:border-box;clip-path:none;}\n  .fullbleed-room:has([data-el=\"orreryCanvas\"]) .center-dock .dock-divider {display:none;}\n  .fullbleed-room:has([data-el=\"orreryCanvas\"]) .center-dock label {grid-row:2;display:flex;flex-direction:column;align-items:stretch;gap:1px;min-width:0;}\n  .fullbleed-room:has([data-el=\"orreryCanvas\"]) .center-dock input[type=\"range\"] {width:100%;min-height:32px;margin:0;touch-action:pan-y;}\n  .fullbleed-room:has([data-el=\"orreryCanvas\"]) .center-dock .pill {min-height:36px;padding:4px;font-size:10px;letter-spacing:0;clip-path:none;}\n  .fullbleed-room .archive-overlay {inset:116px 8px 12px;padding:12px;overscroll-behavior:contain;}\n}\n@media (max-width:820px) and (max-height:620px) {\n  .fullbleed-room:has([data-el=\"floorCanvas\"]) {--tsft-stage-top:164px;--tsft-stage-bottom:156px;}\n  .foundry-room {--tsft-stage-top:153px;--tsft-stage-bottom:80px;}\n  .fullbleed-room:has([data-el=\"orreryCanvas\"]) {--tsft-stage-top:162px;--tsft-stage-bottom:105px;}\n}\n")
        # Dial raster coordinates must agree with its actual CSS diameter, including mobile.
        p=w/"src/app"
        # Find the exact implementation by content, without guessing its filename.
        dial=[x for x in p.glob("*.mjs") if "Math.max(176, Math.min(280, Math.round(rect.width || 224)))" in x.read_text(encoding="utf-8")]
        assert len(dial)==1
        swap(dial[0],"Math.max(176, Math.min(280, Math.round(rect.width || 224)))","Math.max(64, Math.min(280, Math.round(rect.width || 224)))")
        # Camera already supports multi-pointer zoom/pan; CSS restores ownership.
        found=w/"src/rooms/room-tawanna-amari.mjs"
        swap(found,'      <div class="foundry-dock" aria-label="Room III instrument controls">','      <div class="foundry-dock" aria-label="Room III instrument controls">\n        <button type="button" class="pill tsft-mobile-controls" data-act="mobileControls" aria-expanded="false">Controls ⌃</button>')
        swap(found,"    // Controls wiring\n    els.shuffleBtn",'''    // The mobile console is opt-in; the physical stage retains its size.
    const mobileControls=q('[data-act="mobileControls"]');
    mobileControls.addEventListener('click', () => {
      const open=root.dataset.mobileControls!=='open';
      root.dataset.mobileControls=open?'open':'closed';
      mobileControls.setAttribute('aria-expanded',String(open));
      mobileControls.textContent=open?'Close controls ⌄':'Controls ⌃';
    });
    // Controls wiring
    els.shuffleBtn''')
        swap(found,"const opts={viewYaw:fs.viewYaw,viewPitch:fs.viewPitch,width:m.width,height:m.height};","const opts={viewYaw:fs.viewYaw,viewPitch:fs.viewPitch,width:m.width,height:m.height,hitRadius:ev.pointerType==='touch'?18:8};")
        swap(found,"{viewYaw:fs.viewYaw,viewPitch:fs.viewPitch,width:m.width,height:m.height}):{kind:'NONE'};\n          if(hit.kind", "{viewYaw:fs.viewYaw,viewPitch:fs.viewPitch,width:m.width,height:m.height,hitRadius:ev.pointerType==='touch'?18:8}):{kind:'NONE'};\n          if(hit.kind")
        rig=p/"body-of-light/rig-3d.mjs"
        swap(rig,"function pickDynamicManikinAnchor(fk, sx, sy, options = {}) {\n  const {viewYaw=0,viewPitch=0,width=960,height=640}=options;","function pickDynamicManikinAnchor(fk, sx, sy, options = {}) {\n  const {viewYaw=0,viewPitch=0,width=960,height=640,hitRadius=8}=options;")
        swap(rig,"if(d<=8&&d<jdist&&(!best||p.z>=best.depthZ-.075))","if(d<=hitRadius&&d<jdist&&(!best||p.z>=best.depthZ-.075))")
        phoenix=w/"src/rooms/room-phoenix.mjs"
        swap(phoenix,"  const onWinUp = () => { dragging = false; };","  let scrubPointer = null;\n  const onWinUp = (e) => { if(e.pointerId!==scrubPointer)return; dragging=false; scrubPointer=null; };")
        swap(phoenix,"    els.orreryCanvas.addEventListener('pointerdown', (e) => { dragging = true; scrubCanvas(e); });\n    els.orreryCanvas.addEventListener('pointermove', (e) => { if (dragging) scrubCanvas(e); });\n    window.addEventListener('pointerup', onWinUp);",'''    els.orreryCanvas.addEventListener('pointerdown', (e) => {
      if(scrubPointer!==null||e.button!==0)return;
      scrubPointer=e.pointerId;dragging=true;
      try{els.orreryCanvas.setPointerCapture(e.pointerId);}catch{}
      scrubCanvas(e);
    });
    els.orreryCanvas.addEventListener('pointermove', (e) => { if(dragging&&e.pointerId===scrubPointer)scrubCanvas(e); });
    for(const name of ['pointerup','pointercancel','lostpointercapture'])els.orreryCanvas.addEventListener(name,onWinUp);''')
        swap(phoenix,"    window.removeEventListener('pointerup', onWinUp);","    dragging=false; scrubPointer=null;")
        new=node(w,"build/stage-publication.mjs")
        out=w/"public-publication-candidate/wild-field/the-same-floor-twice"
        before=json.loads((PUB/"manifest.json").read_text())
        after=json.loads((out/"manifest.json").read_text())
        with zipfile.ZipFile(out/ZIP) as z: entries=len(z.infolist())
        before["source_edition_sha256"]=after["source_edition_sha256"]
        assert sha(out/"index.html")==new["hosted_html_sha256"]
        assert sha(out/ZIP)==new["companion_zip_sha256"]
        before["artifacts"]["hosted_html"].update(bytes=(out/"index.html").stat().st_size,sha256=new["hosted_html_sha256"])
        before["artifacts"]["companion_zip"].update(bytes=(out/ZIP).stat().st_size,sha256=new["companion_zip_sha256"],entries=entries)
        (PUB/"manifest.json").write_text(json.dumps(before,indent=2)+"\n")
        for n in ("index.html",ZIP):
            shutil.copyfile(out/n,PUB/n)
        (PUB/(ZIP+".sha256")).write_text(new["companion_zip_sha256"]+"  "+ZIP+"\n",encoding="utf-8")
        replacements={
            BASE:new["companion_zip_sha256"],
            old["hosted_html_sha256"]:new["hosted_html_sha256"],
            old["offline_html_sha256"]:new["offline_html_sha256"],
            "e1a9e5c3e404dfaad4a4195c029d6d89ffdd4851ddcca59fcedd4499a8c6b366":after["source_edition_sha256"],
        }
        test=ROOT/"tests/tsft-publication.test.py"
        discovery=PUB/"llms.txt"
        for target in (test,discovery):
            s=target.read_text()
            for a,b in replacements.items():s=s.replace(a,b)
            if target==discovery:s=s.replace("1306744 bytes",str(before["artifacts"]["companion_zip"]["bytes"])+" bytes")
            if target==test:s=s.replace('self.assertEqual(report["entries"],147)',f'self.assertEqual(report["entries"],{entries})')
            target.write_text(s)
        note=ROOT/"docs/research/wild-field/tsft-publication/START_HERE.md"
        note.write_text("# V6.1 mobile interaction candidate\n\nMobile stage and gesture rehabilitation; desktop presentation retained. Browser and operator acceptance remain separately witnessed.\n\nExact source "+after["source_edition_sha256"]+"; hosted "+new["hosted_html_sha256"]+"; companion "+new["companion_zip_sha256"]+"; offline "+new["offline_html_sha256"]+".\n\n---\n\n"+note.read_text())
        print(json.dumps(new,indent=2))
if __name__=="__main__": main()
