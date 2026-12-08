#!/usr/bin/env python3
"""Exact-head V6.1 prismatic typography continuity; never modify main."""
import hashlib, json, shutil, subprocess, tempfile, zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
PUB=ROOT/"app/wild-field/the-same-floor-twice"
ZIP="The_Same_Floor_Twice_AIx_Companion_v6.1.0.zip"
BASE="77c2ba9b32485ec52e6c8f0b9d811ac5721a48e8aa2f17e542a91c27439ab859"
SOURCE="4a97eb97a412cd1a73f2e496ea3da9ef2b6c2b5d8332b0c8b46faf930e230e45"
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
        swap(typography,"        g.textContent = ch;","""        g.textContent = ch;
        const gleam = document.createElement('span');
        gleam.className = 'tau-gleam';
        gleam.setAttribute('aria-hidden', 'true');
        g.appendChild(gleam);""")
        s=typography.read_text(encoding="utf-8")
        start=s.index("  let lastRegime = '';")
        end=s.index("\n  return {",start)
        replacement="""  let lastRegime = '';
  let lastRegister = '';
  let lastGlyph = null;
  let lastFrameBucket = null;
  let lastScarKey = '';
  // Stable font metrics: ambient shape is composited, not variable-font re-layout.
  // The existing host clock remains the only animation driver.
  function sync(state, snap, { stateChanged = false } = {}) {
    if (!shellEl || !titleEl) return;
    const regime = resolveRegime(state, snap);
    const regimeChanged = regime !== lastRegime;
    const glyphChanged = lastGlyph !== glyphEls[0];
    const registerChanged = lastRegister !== state.register;
    lastGlyph = glyphEls[0];
    lastRegister = state.register;
    lastRegime = regime;
    if (regimeChanged) shellEl.setAttribute('data-typo-regime', regime);

    const isRave = state.register === 'WILD_RAVE';
    const isStill = regime === 'STILL';
    const isReturned = regime === 'RETURNED' || regime === 'ORIGIN';
    const t = snap?.domains?.ambient ?? 0;
    const scarKey = state.cumulativeFlips + ':' + state.floor.digest;
    const scarsChanged = glyphChanged || scarKey !== lastScarKey;
    if (scarsChanged) {
      lastScarKey = scarKey;
      if (state.cumulativeFlips > 0 && glyphEls.length > 0) {
        const targetScars = Math.min(glyphEls.length, Math.max(2, Math.ceil(Math.log2(1 + state.cumulativeFlips) * 2.1)));
        const seed = parseInt(state.floor.digest.slice(0, 6), 16) || 13;
        for (let k = 0; k < targetScars; k++) scarredBuckets.add((seed + k * 7) % glyphEls.length);
      } else if (state.cumulativeFlips === 0) scarredBuckets.clear();
      for (let i = 0; i < glyphEls.length; i++) {
        const g = glyphEls[i], value = scarredBuckets.has(i) ? '1' : '0';
        if (g.getAttribute('data-scar') !== value) g.setAttribute('data-scar', value);
      }
    }
    const metricsChanged = registerChanged || glyphChanged;
    if (metricsChanged) {
      shellEl.style.setProperty('--tau-tracking', '0.035em');
      for (const g of glyphEls) g.style.fontVariationSettings = isRave ? '"wght" 660' : '"wght" 520';
    }
    const bucket = Math.floor(t * 60);
    if (!regimeChanged && !metricsChanged && !stateChanged && (isStill || bucket === lastFrameBucket)) return;
    lastFrameBucket = bucket;
    const [sx, sy] = TG.sigmaActual(state.sigma);
    const radius = Math.hypot(sx, sy);
    const angle = (Math.atan2(sy, sx) + Math.PI) / (2 * Math.PI);
    const gamma = Math.min(1.5, 0.36 + radius * 0.78);
    for (let i = 0; i < glyphEls.length; i++) {
      const g = glyphEls[i], gleam = g.lastElementChild;
      const u = Number(g.dataset.u) || 0;
      const wave = computePhasonicInterference(u * 0.85 + angle + t * 0.045, gamma);
      const lift = isStill || isReturned ? 0 : wave.interference * (isRave ? 3.2 : 1.6) * Math.min(1.2, 0.35 + radius);
      const scale = isStill ? 1 : 1 + wave.quasiperiodic_phi * (isRave ? 0.105 : 0.075);
      const transform = \x60translate3d(0, \x24{lift.toFixed(2)}px, 0) scaleX(\x24{scale.toFixed(4)})\x60;
      if (g.style.transform !== transform) g.style.transform = transform;
      // Optical under-gleam is always available. Actual event scars remain distinct.
      const opacity = isStill ? 0.72 : 0.62 + 0.30 * (0.5 + 0.5 * wave.quasiperiodic_phi);
      const o = opacity.toFixed(3);
      if (gleam.style.opacity !== o) gleam.style.opacity = o;
    }
  }
"""
        typography.write_text(s[:start]+replacement+s[end:],encoding="utf-8")
        css=w/"src/styles/exhibition.css"
        swap(css,"  transition: letter-spacing 260ms ease;\n","  padding-bottom: 5px;\n")
        swap(css,"  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), color 180ms ease, text-shadow 220ms ease;","  transform-origin: 50% 85%;\n  transition: none;")
        swap(css,"/* Kintsugi baseline scar on letters that witnessed boundary flips */","""/* Ambient prism is optical; data-scar exclusively records actual boundary flips. */
.tau-gleam {
  position:absolute; left:5%; right:5%; bottom:-3px; height:2px;
  border-radius:1px; pointer-events:none;
  background:linear-gradient(90deg, transparent 0%, var(--teal) 20%, #fff5cf 48%, var(--gold) 70%, transparent 100%);
  box-shadow:0 0 3px var(--teal);
  opacity:.76; will-change:opacity;
}
/* Kintsugi baseline scar on letters that witnessed boundary flips */""")
        swap(css,"  bottom: -2px;\n  height: 1.5px;\n  background: linear-gradient(90deg, transparent, var(--teal), var(--gold), transparent);\n  opacity: 0.72;","  bottom: -3px;\n  height: 3px;\n  background: linear-gradient(90deg, transparent, var(--teal), #fff5cf, var(--gold), transparent);\n  opacity: 1;\n  box-shadow: 0 0 5px var(--gold);")
        swap(css,"  height: 2px;\n  opacity: 0.95;\n  box-shadow: 0 0 8px var(--teal);","  height: 3px;\n  opacity: 1;\n  box-shadow: 0 0 6px var(--teal);")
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
        note.write_text("# V6.1 prismatic typography continuity candidate\n\nStable variable-font metrics with phasonic composited glyph deformation, ambient prismatic under-gleams distinguished from actual boundary-flip scars, and immediate motion lock. Exact origin/return vertical baseline and mobile repairs preserved. Human visual acceptance remains separate.\n\nExact source "+after["source_edition_sha256"]+"; hosted "+new["hosted_html_sha256"]+"; companion "+new["companion_zip_sha256"]+"; offline "+new["offline_html_sha256"]+".\n\n---\n\n"+note.read_text())
        print(json.dumps(new,indent=2))
if __name__=="__main__":main()
