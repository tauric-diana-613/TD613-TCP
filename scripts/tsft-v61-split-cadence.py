#!/usr/bin/env python3
"""Exact-head V6.1 split-cadence typography optimization."""
import hashlib, json, shutil, subprocess, tempfile, zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
PUB=ROOT/"app/wild-field/the-same-floor-twice"
ZIP="The_Same_Floor_Twice_AIx_Companion_v6.1.0.zip"
BASE="e7851131db84f34f9a976f1a080939119353a4562e1c5d287bfb6e8a45ed5de9"
SOURCE="9085a981183377f904be762757396bf8bfafcf8f74ad8899e7265ad07278b912"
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
        swap(typography,"  const TITLE_HZ = 24;","  const TITLE_HZ = 8;\n  let lastMotionBucket = null;")
        swap(typography,"""    if (!regimeChanged && !registerChanged && !glyphChanged && !scarsChanged && !stateChanged && (isStill || bucket === lastBucket)) return;
    lastBucket = bucket;""","""    const discrete = regimeChanged || registerChanged || glyphChanged || scarsChanged;
    const metricsChanged = discrete || (!isStill && bucket !== lastBucket);
    const motionBucket = Math.floor(t * 60);
    const motionChanged = discrete || (!isStill && motionBucket !== lastMotionBucket);
    if (!metricsChanged && !motionChanged) return;
    if (metricsChanged) lastBucket = bucket;
    if (motionChanged) lastMotionBucket = motionBucket;""")
        swap(typography,"""    const hCenter = computePhasonicInterference(angle + (isStill ? 0 : t * 0.03), gamma);""","""    if (metricsChanged) {
    const hCenter = computePhasonicInterference(angle + (isStill ? 0 : t * 0.03), gamma);""")
        swap(typography,"""    if (titleEl.style.getPropertyValue('--tau-tension') !== tension) titleEl.style.setProperty('--tau-tension', tension);""","""    if (titleEl.style.getPropertyValue('--tau-tension') !== tension) titleEl.style.setProperty('--tau-tension', tension);
    }""")
        swap(typography,"      if (g.style.transform !== transform) g.style.transform = transform;\n      if (g.style.fontVariationSettings !== weight) g.style.fontVariationSettings = weight;","      if (motionChanged && g.style.transform !== transform) g.style.transform = transform;\n      if (metricsChanged && g.style.fontVariationSettings !== weight) g.style.fontVariationSettings = weight;")
        css=w/"src/styles/exhibition.css"
        swap(css,"  transition: letter-spacing 260ms ease;\n  contain: layout style;","  /* Continuous tracking transitions force layout on every display frame. */\n  contain: layout style;")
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
        note.write_text("# V6.1 original typography restoration candidate\n\nOperator reference SHA256 5d474118961574afe23ad1c4a1e716b4abbe95c5268c2111b1bb4fd45dd6b1a0. Original glyph structure, variable-weight law, tracking, lift, glyph transitions and event scars restored. Local title variables, bounded 8Hz metric writes and frame-paced lift isolate animation overhead; no artificial scaleX, no decorative substitute scars. Human visual acceptance remains separate.\n\nExact source "+after["source_edition_sha256"]+"; hosted "+new["hosted_html_sha256"]+"; companion "+new["companion_zip_sha256"]+"; offline "+new["offline_html_sha256"]+".\n\n---\n\n"+note.read_text())
        print(json.dumps(new,indent=2))
if __name__=="__main__":main()
