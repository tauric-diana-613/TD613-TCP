#!/usr/bin/env python3
"""Exact-head V6.1 isolated title instrument restoration."""
import hashlib, json, shutil, subprocess, tempfile, zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
PUB=ROOT/"app/wild-field/the-same-floor-twice"
ZIP="The_Same_Floor_Twice_AIx_Companion_v6.1.0.zip"
BASE="62d39213cdaaa7b17491f0798b2a2dbd3e9bed6ba700d77136f6a7f19104c630"
SOURCE="73c2e81e5ad0f5e1f327455a2233f7c4cb7885b0943e1eb8d934372779a12910"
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
        swap(typography,"    glyphEls = [];\n\n    const words", """    glyphEls = [];
    const run = document.createElement('span');
    run.className = 'tau-title-run';
    run.setAttribute('aria-hidden', 'true');

    const words""")
        swap(typography,"        titleEl.appendChild(sp);","        run.appendChild(sp);")
        swap(typography,"      titleEl.appendChild(wordSpan);\n    }\n  }","""      run.appendChild(wordSpan);
    }
    // A static max-weight sizing run reserves the title's layout. The live
    // glyphs are out of flow: animation cannot resize the mobile HUD or stage.
    const sizing = run.cloneNode(true);
    sizing.className = 'tau-title-sizer';
    for (const g of sizing.querySelectorAll('.tau-glyph')) {
      g.className = 'tau-size-glyph';
      g.removeAttribute('data-u');
      g.removeAttribute('data-idx');
    }
    titleEl.append(sizing, run);
  }""")
        s=typography.read_text(encoding="utf-8")
        start=s.index("  let lastRegime = '';")
        end=s.index("\n  return {",start)
        replacement="""  let lastRegime = '';
  let lastRegister = '';
  let lastGlyph = null;
  let lastBucket = null;
  let lastScarKey = '';
  let lastScope = '';
  let titleOrbit = null;
  let actualScarredBuckets = new Set();
  let localScarredBuckets = new Set();
  let titleScope = 'EXHIBITION_FLOOR';
  // Original 30Hz typography; original every-fourth-frame orbit (7.5Hz).
  // The title-only orbit uses the same exact acceptance predicate and digest,
  // without building edges, rhombi, integrity, Cupola or mutating room history.
  // It is a separate mathematical display instrument, never floor evidence.
  function titleState(state, snap) {
    const frozen = Boolean(snap?.ambient_frozen || state.clock.rest || state.clock.reducedMotion);
    const t = snap?.domains?.ambient ?? 0;
    const eligible = state.stepCount === 0 && state.cumulativeFlips === 0 &&
      state.floor.digest === state.startFloor.digest && state.floor.tieMode === 'APPROACH' &&
      !state.layers.autoOrbit && !state.burstPlayback.active && !state.loopPlayback.active;
    if (!eligible) {
      titleScope = 'EXHIBITION_FLOOR';
      return state;
    }
    if (!titleOrbit || titleOrbit.start !== state.startFloor || titleOrbit.field !== state.field) {
      titleOrbit = {start:state.startFloor,field:state.field,sigma:state.sigma,
        keys:state.floor.keys.slice(),digest:state.floor.digest,flips:0,last:t,
        candidates:state.field.list.filter(c=>c.inDisk).sort((a,b)=>a.key-b.key)};
      localScarredBuckets.clear();
    }
    const o = titleOrbit;
    if (!frozen && state.register === 'WILD_RAVE' && state.activeRoom === 'featured' &&
        !state.cupolaFocus && t - o.last >= 4/30) {
      const a = t * 0.42;
      const r = 0.28 + 0.46 * (0.5 + 0.5 * Math.sin(a * 1.618034));
      const sigma = TG.sigmaFromActual(r*Math.cos(a),r*Math.sin(a+0.35*Math.sin(a*2)));
      const approach = TG.approachVector(o.sigma,sigma);
      const keys = [];
      for (const c of o.candidates) if (TG.decide(c,sigma,approach,'APPROACH') & 1) keys.push(c.key);
      let i=0,j=0,flips=0;
      while(i<o.keys.length && j<keys.length) {
        if(o.keys[i]===keys[j]){i++;j++;}
        else if(o.keys[i]<keys[j]){i++;flips++;}
        else{j++;flips++;}
      }
      flips += o.keys.length-i+keys.length-j;
      if(flips) o.digest=TG.sha256Hex(\x60\x24{TG.TAU_GATE_SCHEMA}|R=\x24{o.field.radius}|\x24{keys.join(',')}\x60);
      o.keys=keys; o.sigma=sigma; o.flips+=flips; o.last=t;
    } else if (frozen || state.activeRoom !== 'featured' || state.register !== 'WILD_RAVE' || state.cupolaFocus) {
      o.last=t;
    }
    titleScope = 'TITLE_LOCAL_EXACT_ORBIT';
    return { ...state,sigma:o.sigma,floor:{digest:o.digest,tieMode:'APPROACH'},cumulativeFlips:o.flips };
  }

  function sync(state, snap, { stateChanged = false } = {}) {
    if (!shellEl || !titleEl || !glyphEls.length || !state.floor || !state.startFloor) return;
    const model = titleState(state,snap);
    const regime = resolveRegime(model, snap);
    const regimeChanged = regime !== lastRegime;
    const glyphChanged = lastGlyph !== glyphEls[0];
    const registerChanged = lastRegister !== model.register;
    const scopeChanged = titleScope !== lastScope;
    lastGlyph = glyphEls[0];
    lastRegister = model.register;
    lastRegime = regime;
    lastScope = titleScope;
    if (regimeChanged) shellEl.setAttribute('data-typo-regime', regime);

    const isRave = model.register === 'WILD_RAVE';
    const isStill = regime === 'STILL';
    const isReturned = regime === 'RETURNED' || regime === 'ORIGIN';
    const t = snap?.domains?.ambient ?? 0;
    const scarKey = titleScope + ':' + model.cumulativeFlips + ':' + model.floor.digest;
    const scarsChanged = glyphChanged || scopeChanged || scarKey !== lastScarKey;
    if (scarsChanged) {
      lastScarKey = scarKey;
      const buckets = titleScope === 'TITLE_LOCAL_EXACT_ORBIT' ? localScarredBuckets : actualScarredBuckets;
      if (model.cumulativeFlips > 0 && glyphEls.length > 0) {
        const targetScars = Math.min(glyphEls.length, Math.max(2, Math.ceil(Math.log2(1 + model.cumulativeFlips) * 2.1)));
        const seed = parseInt(model.floor.digest.slice(0, 6), 16) || 13;
        for (let k = 0; k < targetScars; k++) buckets.add((seed + k * 7) % glyphEls.length);
      } else if (model.cumulativeFlips === 0) buckets.clear();
      scarredBuckets.clear();
      for(const k of buckets) scarredBuckets.add(k);
      for (let i = 0; i < glyphEls.length; i++) {
        const g = glyphEls[i], value = scarredBuckets.has(i) ? '1' : '0';
        if (g.getAttribute('data-scar') !== value) g.setAttribute('data-scar', value);
      }
    }
    const bucket = Math.floor(t * 30);
    if (!regimeChanged && !registerChanged && !glyphChanged && !scarsChanged && !stateChanged && (isStill || bucket === lastBucket)) return;
    lastBucket = bucket;

    // Literal approved title formulas, precision and easing; no weight
    // quantization, scaleX, decorative substitute scars or shell-wide writes.
    const [sx, sy] = TG.sigmaActual(model.sigma);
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
      const transform = isStill ? 'translate3d(0, 0, 0)' : \x60translate3d(0, \x24{lift.toFixed(2)}px, 0)\x60;
      const weight = \x60"wght" \x24{wght}\x60;
      if (g.style.transform !== transform) g.style.transform = transform;
      if (g.style.fontVariationSettings !== weight) g.style.fontVariationSettings = weight;
    }
  }
"""
        typography.write_text(s[:start]+replacement+s[end:],encoding="utf-8")
        swap(typography,"      scarredGlyphs: scarredBuckets.size,\n      regime:","""      scarredGlyphs: scarredBuckets.size,
      scarScope: titleScope,
      localOrbit: titleOrbit ? {digest:titleOrbit.digest,cumulativeFlips:titleOrbit.flips,sigma:TG.sigmaActual(titleOrbit.sigma),empirical_credit:0} : null,
      regime:""")
        css=w/"src/styles/exhibition.css"
        swap(css,"  /* Continuous tracking transitions force layout on every display frame. */\n  contain: layout style;","  transition: letter-spacing 260ms ease;\n  position: relative;\n  min-width: 0;\n  contain: layout style;")
        swap(css,"  transition: color 180ms ease, text-shadow 220ms ease;","  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), color 180ms ease, text-shadow 220ms ease;")
        with css.open("a",encoding="utf-8") as f:f.write("""
/* Fixed layout envelope: live typography cannot change room canvas geometry. */
.brand-title .tau-title-sizer, .brand-title .tau-title-run {
  display:flex; flex-wrap:inherit; align-items:baseline; min-width:0;
}
.brand-title .tau-title-sizer {
  visibility:hidden; font-variation-settings:'wght' 800;
  letter-spacing:.10em; padding-bottom:4px;
}
.brand-title .tau-title-run {
  position:absolute; inset:0; pointer-events:none; overflow:visible;
}
.tau-size-glyph { display:inline-block; }
@media (max-width:820px) {
  .hud-brand {min-width:0;}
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
        note.write_text("# V6.1 isolated title instrument candidate\n\nOperator reference SHA256 5d474118961574afe23ad1c4a1e716b4abbe95c5268c2111b1bb4fd45dd6b1a0. Exact approved typography law and easing at original 30 Hz. The default title-local orbit uses exact Penrose membership and real local flips (not exhibition history); explicit floor interactions use the actual floor and its scars. Fixed title sizing envelope prevents animated font metrics from resizing the HUD. Human visual acceptance remains separate.\n\nExact source "+after["source_edition_sha256"]+"; hosted "+new["hosted_html_sha256"]+"; companion "+new["companion_zip_sha256"]+"; offline "+new["offline_html_sha256"]+".\n\n---\n\n"+note.read_text())
        print(json.dumps(new,indent=2))
if __name__=="__main__":main()
