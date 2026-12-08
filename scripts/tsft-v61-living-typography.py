#!/usr/bin/env python3
"""Exact-head V6.1 living typography restitution; never modify main."""
import hashlib, json, shutil, subprocess, tempfile, zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
PUB=ROOT/"app/wild-field/the-same-floor-twice"
ZIP="The_Same_Floor_Twice_AIx_Companion_v6.1.0.zip"
BASE="42fd543cf1b2b78eb1114ff08a33409e2cd15a9f4cc27387f68fea7779386ac7"
SOURCE="11e4eed4ac945dce41e02060bbda1c747bf4d6e207a23f6496c5044050751230"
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
        swap(typography,"  let lastRegime = '';","""  let lastRegime = '';
  let lastRegister = '';
  let lastGlyph = null;
  let lastLayoutBucket = null;
  // Restore the original ambient phasonic weight/tracking law at a bounded 12 Hz.
  // Transforms retain their frame-driven path. No second animation clock.
  const TYPOGRAPHY_LAYOUT_HZ = 12;""")
        swap(typography,"    const shouldRecomputeLayoutProps = stateChanged || regimeChanged;","""    const glyphChanged = lastGlyph !== glyphEls[0];
    const registerChanged = lastRegister !== state.register;
    lastGlyph = glyphEls[0];
    lastRegister = state.register;
    const shouldRecomputeScars = stateChanged || regimeChanged || glyphChanged;""")
        swap(typography,"    if (shouldRecomputeLayoutProps) {\n      if (state.cumulativeFlips","    if (shouldRecomputeScars) {\n      if (state.cumulativeFlips")
        swap(typography,"    // Update root CSS vars & fontVariationSettings ONLY on discrete state/regime changes — zero 60fps reflow!\n    if (shouldRecomputeLayoutProps) {","""    const bucket = Math.floor(t * TYPOGRAPHY_LAYOUT_HZ);
    const layoutChanged = regimeChanged || registerChanged || glyphChanged || (!isStill && bucket !== lastLayoutBucket);
    if (layoutChanged) lastLayoutBucket = bucket;
    if (layoutChanged) {""")
        swap(typography,"      if (shouldRecomputeLayoutProps) {\n        g.setAttribute('data-scar', scarred ? '1' : '0');\n      }","""      if (shouldRecomputeScars) {
        const value = scarred ? '1' : '0';
        if (g.getAttribute('data-scar') !== value) g.setAttribute('data-scar', value);
      }""")
        swap(typography,"        if (shouldRecomputeLayoutProps) g.style.fontVariationSettings","        if (layoutChanged) g.style.fontVariationSettings")
        swap(typography,"      if (shouldRecomputeLayoutProps) {\n        const wghtBase","      if (layoutChanged) {\n        const wghtBase")
        swap(typography,'        g.style.fontVariationSettings = \x60"wght" \x24{wght}\x60;','        const weight = \x60"wght" \x24{wght}\x60;\n        if (g.style.fontVariationSettings !== weight) g.style.fontVariationSettings = weight;')
        css=w/"src/styles/exhibition.css"
        swap(css,"  align-items: baseline;\n}\n[data-register=\"OBSIDIAN_CAUSTIC\"] .brand-title,","  align-items: baseline;\n  transition: letter-spacing 260ms ease;\n}\n[data-register=\"OBSIDIAN_CAUSTIC\"] .brand-title,")
        swap(css,"  will-change: transform;\n}\n\n/* Kintsugi baseline scar","  will-change: transform;\n  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), color 180ms ease, text-shadow 220ms ease;\n}\n\n/* Kintsugi baseline scar")
        with css.open("a",encoding="utf-8") as f:f.write("""
/* V6.1 living typography restitution: preserve immediate Rest/OS motion lock. */
[data-typo-regime="STILL"] .brand-title,
[data-typo-regime="STILL"] .tau-glyph {transition:none;}
@media(prefers-reduced-motion:reduce){
  .brand-title,.tau-glyph {transition:none!important;}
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
        note.write_text("# V6.1 living typography restitution candidate\n\nRestores original ambient phasonic variable-font weight/tracking at bounded 12 Hz and original CSS transitions. Exact origin/return baseline, real flip scars, Rest/reduced motion, mobile header and reset remain preserved. Human visual acceptance remains separate.\n\nExact source "+after["source_edition_sha256"]+"; hosted "+new["hosted_html_sha256"]+"; companion "+new["companion_zip_sha256"]+"; offline "+new["offline_html_sha256"]+".\n\n---\n\n"+note.read_text())
        print(json.dumps(new,indent=2))
if __name__=="__main__":main()
