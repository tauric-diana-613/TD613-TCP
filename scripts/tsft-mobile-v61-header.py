#!/usr/bin/env python3
"""Exact-head V6.1 mobile header and reset repair; never modify main."""
import hashlib, json, shutil, subprocess, tempfile, zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
PUB=ROOT/"app/wild-field/the-same-floor-twice"
ZIP="The_Same_Floor_Twice_AIx_Companion_v6.1.0.zip"
BASE="c5c99f619a5bdfde8914381fd69922f112bf09a8fdef964bea64f104d8da2d8e"
SOURCE="700d4308d120d60cd71e5705afa9e3eb67f39ab5a6bdf9d5b3dfea873c5a36d4"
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
        main=w/"src/app/main.mjs"
        swap(main,"  const clockBarEl = mountEl.querySelector('[data-el=\"clockBar\"]');", """  const clockBarEl = mountEl.querySelector('[data-el="clockBar"]');
  // Use actual header height, including wrapped controls and font changes.
  const mobileHud = mountEl.querySelector('.hud-top');
  let mobileSeal = null;
  const mobileHeaderQuery = window.matchMedia('(max-width: 820px)');
  function syncMobileHeader() {
    if (!mobileHeaderQuery.matches) return;
    const hudEnd = Math.ceil(mobileHud.getBoundingClientRect().bottom);
    const put = (name, px) => {
      const value = px + 'px';
      if (shellEl.style.getPropertyValue(name) !== value) shellEl.style.setProperty(name, value);
    };
    put('--tsft-hud-end', hudEnd);
    const sealEnd = mobileSeal ? Math.ceil(mobileSeal.getBoundingClientRect().bottom) : hudEnd;
    put('--tsft-seal-end', sealEnd);
  }
  const mobileHeaderObserver = new ResizeObserver(syncMobileHeader);
  mobileHeaderObserver.observe(mobileHud);
  mobileHeaderQuery.addEventListener('change', syncMobileHeader);
  window.visualViewport?.addEventListener('resize', syncMobileHeader);
  function bindMobileSeal() {
    if (mobileSeal) mobileHeaderObserver.unobserve(mobileSeal);
    mobileSeal = stageEl.querySelector('.floating-seal');
    if (mobileSeal) mobileHeaderObserver.observe(mobileSeal);
    syncMobileHeader();
  }""")
        swap(main,"    activeInstance.mount(stageEl);","    activeInstance.mount(stageEl);\n    bindMobileSeal();")
        room=w/"src/rooms/room-tawanna-amari.mjs"
        swap(room,'data-geom="cuirass" aria-pressed="false">Cuirass</button>','data-geom="cuirass" aria-pressed="false">Cuirass</button><button type="button" class="pill tsft-mobile-reset" data-act="mobileResetRoom" aria-label="Reset everything in Room III" title="Reset full Room III playground">↺</button>')
        swap(room,"    q('[data-act=\"resetRoom\"]').addEventListener('click', () => {","    const resetWholeRoom = () => {")
        swap(room,"{ pushHistory: true, resyncPhysics: true });\n    });\n    q('[data-act=\"harmonicRing\"]')","{ pushHistory: true, resyncPhysics: true });\n    };\n    q('[data-act=\"resetRoom\"]').addEventListener('click', resetWholeRoom);\n    q('[data-act=\"mobileResetRoom\"]').addEventListener('click', resetWholeRoom);\n    q('[data-act=\"harmonicRing\"]')")
        css=w/"src/styles/exhibition.css"
        with css.open("a",encoding="utf-8") as f:f.write("""
/* V6.1: measured mobile chrome clearance; quick full Room III reset. */
.foundry-room .tsft-mobile-reset {display:none;}
@media(max-width:820px){
  .exhibition-shell .fullbleed-room:has(.floating-seal) .floating-seal {
    top:calc(var(--tsft-hud-end,148px) + 6px);
    left:12px;right:12px;max-width:none;
  }
  .exhibition-shell .fullbleed-room:has([data-el="floorCanvas"]),
  .exhibition-shell .foundry-room,
  .exhibition-shell .fullbleed-room:has([data-el="orreryCanvas"]) {
    --tsft-stage-top:calc(var(--tsft-seal-end,190px) + 8px);
  }
  .exhibition-shell .fullbleed-room:has([data-el="floorCanvas"]) .cupola-focus-bar {
    top:calc(var(--tsft-seal-end,190px) + 8px);
  }
  .exhibition-shell .editorial-room,
  .exhibition-shell .chamber-room {
    padding-top:max(154px,calc(var(--tsft-hud-end,148px) + 8px));
  }
  .exhibition-shell .fullbleed-room .archive-overlay {
    top:calc(var(--tsft-seal-end,var(--tsft-hud-end,148px)) + 8px);
  }
  .foundry-room .foundry-material-bank .foundry-group-controls {
    display:flex;flex-wrap:nowrap;gap:2px;min-width:0;
  }
  .foundry-room .foundry-material-bank .foundry-group-controls .pill {
    min-width:0;flex:0 1 auto;padding:4px 3px;font-size:clamp(8px,2.55vw,10px);
  }
  .foundry-room .foundry-material-bank .foundry-group-controls .tsft-mobile-reset {
    display:inline-flex;align-items:center;justify-content:center;
    flex:0 0 34px;min-height:40px;font-size:20px;color:var(--gold);
  }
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
        note.write_text("# V6.1 mobile header clearance and quick reset candidate\n\nMeasured mobile HUD/seal clearance replaces fixed header assumptions; mobile Room III quick reset uses the existing full-room reset handler. Desktop and mathematical state contracts preserved. Physical iPhone reinspection remains separate.\n\nExact source "+after["source_edition_sha256"]+"; hosted "+new["hosted_html_sha256"]+"; companion "+new["companion_zip_sha256"]+"; offline "+new["offline_html_sha256"]+".\n\n---\n\n"+note.read_text())
        print(json.dumps(new,indent=2))
if __name__=="__main__":main()
