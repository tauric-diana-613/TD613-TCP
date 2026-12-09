#!/usr/bin/env python3
"""Exact-head V6.1 title-local metric containment."""
import hashlib, json, shutil, subprocess, tempfile, zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
PUB=ROOT/"app/wild-field/the-same-floor-twice"
ZIP="The_Same_Floor_Twice_AIx_Companion_v6.1.0.zip"
BASE="3da6b62532b5714a062012514c7e132470ecae5b86030dcf4efb66660d94e1ca"
SOURCE="e5239b685f749d16cfa5c5d9d0efe813c63ab61982ffa58c800b03798f1c7be5"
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
        swap(typography,"    if (titleEl.style.getPropertyValue('--tau-tracking') !== tracking) titleEl.style.setProperty('--tau-tracking', tracking);\n    if (titleEl.style.getPropertyValue('--tau-tension') !== tension) titleEl.style.setProperty('--tau-tension', tension);","""    // Only the actual animated run inherits live font metrics. The static
    // sizing run, h1, HUD and exhibition shell never receive them.
    const run = glyphEls[0].closest('.tau-title-run');
    if (run.style.getPropertyValue('--tau-tracking') !== tracking) run.style.setProperty('--tau-tracking', tracking);
    if (run.style.getPropertyValue('--tau-tension') !== tension) run.style.setProperty('--tau-tension', tension);""")
        css=w/"src/styles/exhibition.css"
        swap(css,"  letter-spacing: var(--tau-tracking);","  letter-spacing: 0.035em;")
        swap(css,"  transition: letter-spacing 260ms ease;\n  position: relative;","  position: relative;")
        swap(css,"  position:absolute; inset:0; pointer-events:none; overflow:visible;","""  position:absolute; inset:-8px 0 -8px; padding:8px 0;
  pointer-events:none;
  /* Independent bounded layout/paint root. Extra vertical area includes
     full original lift and scar, including the returned glow. */
  contain:strict;
  letter-spacing:var(--tau-tracking);
  transition:letter-spacing 260ms ease;""")
        with css.open("a",encoding="utf-8") as f:f.write("""
[data-register="OBSIDIAN_CAUSTIC"] .brand-title .tau-title-run,
[data-register="VELLUM_FOLIO"] .brand-title .tau-title-run { letter-spacing:.04em; }
[data-typo-regime="STILL"] .tau-title-run { transition:none; }
@media (prefers-reduced-motion:reduce) { .tau-title-run { transition:none!important; } }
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
        note.write_text("# V6.1 isolated title instrument candidate\n\nOperator reference SHA256 5d474118961574afe23ad1c4a1e716b4abbe95c5268c2111b1bb4fd45dd6b1a0. Exact approved typography law and easing at original 30 Hz. The default title-local orbit uses exact Penrose membership and real local flips (not exhibition history); explicit floor interactions use the actual floor and its scars. Fixed title sizing envelope and strictly contained live run prevent animated font metrics from propagating through the HUD. Original tracking easing is applied on that run rather than the static h1. Human visual acceptance remains separate.\n\nExact source "+after["source_edition_sha256"]+"; hosted "+new["hosted_html_sha256"]+"; companion "+new["companion_zip_sha256"]+"; offline "+new["offline_html_sha256"]+".\n\n---\n\n"+note.read_text())
        print(json.dumps(new,indent=2))
if __name__=="__main__":main()
