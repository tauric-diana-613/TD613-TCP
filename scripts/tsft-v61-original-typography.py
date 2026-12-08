#!/usr/bin/env python3
"""Exact-head V6.1 original typography restoration; never modify main."""
import hashlib, json, shutil, subprocess, tempfile, zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
PUB=ROOT/"app/wild-field/the-same-floor-twice"
ZIP="The_Same_Floor_Twice_AIx_Companion_v6.1.0.zip"
BASE="af704e580b40a330c235945a78cdf417c199b74b3d02e148800629f6705f92c8"
SOURCE="2de5c248fba41a5cd5433d28ef99e65c9f9efed2eb72054c54c8882ee0c4629c"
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
        swap(typography,"""        const gleam = document.createElement('span');
        gleam.className = 'tau-gleam';
        gleam.setAttribute('aria-hidden', 'true');
        g.appendChild(gleam);
""","")
        s=typography.read_text(encoding="utf-8")
        start=s.index("  let lastRegime = '';")
        end=s.index("\n  return {",start)
        replacement="""  let lastRegime = '';
  let lastRegister = '';
  let lastGlyph = null;
  let lastBucket = null;
  let lastScarKey = '';
  // Source: operator's The_Same_Floor_Twice(2).html, SHA256
  // 5d474118961574afe23ad1c4a1e716b4abbe95c5268c2111b1bb4fd45dd6b1a0.
  // Original variable font law, not a scaleX approximation. Keep inherited
  // style changes local to the title; no ambient writes to the exhibition shell.
  const TITLE_HZ = 24;
  function sync(state, snap, { stateChanged = false } = {}) {
    if (!shellEl || !titleEl || !glyphEls.length) return;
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
    const bucket = Math.floor(t * TITLE_HZ);
    if (!regimeChanged && !registerChanged && !glyphChanged && !scarsChanged && !stateChanged && (isStill || bucket === lastBucket)) return;
    lastBucket = bucket;

    const [sx, sy] = TG.sigmaActual(state.sigma);
    const radius = Math.hypot(sx, sy);
    const angle = (Math.atan2(sy, sx) + Math.PI) / (2 * Math.PI);
    const gamma = Math.min(1.5, 0.36 + radius * 0.78);
    const hCenter = computePhasonicInterference(angle + (isStill ? 0 : t * 0.03), gamma);
    const trackingEm = isStill ? 0.035 : (0.03 + Math.abs(hCenter.interference) * (isRave ? 0.045 : 0.02));
    const tracking = \x60\x24{trackingEm.toFixed(4)}em\x60;
    const tension = Math.min(1, Math.abs(hCenter.interference)).toFixed(3);
    if (titleEl.style.getPropertyValue('--tau-tracking') !== tracking) titleEl.style.setProperty('--tau-tracking', tracking);
    if (titleEl.style.getPropertyValue('--tau-tension') !== tension) titleEl.style.setProperty('--tau-tension', tension);

    for (let i = 0; i < glyphEls.length; i++) {
      const g = glyphEls[i];
      const u = Number(g.dataset.u) || 0;
      const scarred = scarredBuckets.has(i);
      const wave = computePhasonicInterference(u * 0.85 + angle + t * 0.045, gamma);
      const lift = isStill || isReturned ? 0 : (wave.interference * (isRave ? 3.2 : 1.6) * Math.min(1.2, 0.35 + radius));
      const wghtBase = isRave ? 660 : 520;
      const wghtSpan = 140;
      const wght = isStill ? (isRave ? 720 : 600) : Math.round(Math.max(400, Math.min(800, wghtBase + wave.quasiperiodic_phi * wghtSpan + (scarred ? 45 : 0))));
      const transform = \x60translate3d(0, \x24{lift.toFixed(2)}px, 0)\x60;
      const weight = \x60"wght" \x24{wght}\x60;
      if (g.style.transform !== transform) g.style.transform = transform;
      if (g.style.fontVariationSettings !== weight) g.style.fontVariationSettings = weight;
    }
  }
"""
        typography.write_text(s[:start]+replacement+s[end:],encoding="utf-8")
        css=w/"src/styles/exhibition.css"
        s=css.read_text(encoding="utf-8")
        start=s.index(".brand-title {")
        end=s.index("/* Impossible Over-Tiled Supernova",start)
        original=""" .brand-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(20px, 2.05vw, 28px);
  font-weight: 700;
  letter-spacing: var(--tau-tracking);
  line-height: 1.08;
  display: flex;
  flex-wrap: nowrap;
  align-items: baseline;
  transition: letter-spacing 260ms ease;
  contain: layout style;
}
[data-register="OBSIDIAN_CAUSTIC"] .brand-title,
[data-register="VELLUM_FOLIO"] .brand-title {
  font-size: clamp(26px, 2.75vw, 36px);
  font-weight: 600;
  letter-spacing: 0.04em;
}

.tau-word { display: inline-flex; white-space: nowrap; }
.tau-space { display: inline-block; width: 0.34em; }
.tau-glyph {
  position: relative;
  display: inline-block;
  will-change: transform;
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), color 180ms ease, text-shadow 220ms ease;
}

/* Kintsugi baseline scar on letters that witnessed boundary flips */
.tau-glyph[data-scar="1"]::after {
  content: '';
  position: absolute;
  left: 8%;
  right: 8%;
  bottom: -2px;
  height: 1.5px;
  background: linear-gradient(90deg, transparent, var(--teal), var(--gold), transparent);
  opacity: 0.72;
  pointer-events: none;
}
[data-typo-regime="RETURNED"] .tau-glyph[data-scar="1"]::after {
  height: 2px;
  opacity: 0.95;
  box-shadow: 0 0 8px var(--teal);
}

"""
        css.write_text(s[:start]+original.lstrip()+s[end:],encoding="utf-8")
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
        note.write_text("# V6.1 original typography restoration candidate\n\nOperator reference SHA256 5d474118961574afe23ad1c4a1e716b4abbe95c5268c2111b1bb4fd45dd6b1a0. Original glyph structure, variable-weight law, tracking, lift, transitions and event scars restored. Local title variables and bounded 24Hz writes isolate animation overhead; no artificial scaleX, no decorative substitute scars. Human visual acceptance remains separate.\n\nExact source "+after["source_edition_sha256"]+"; hosted "+new["hosted_html_sha256"]+"; companion "+new["companion_zip_sha256"]+"; offline "+new["offline_html_sha256"]+".\n\n---\n\n"+note.read_text())
        print(json.dumps(new,indent=2))
if __name__=="__main__":main()
