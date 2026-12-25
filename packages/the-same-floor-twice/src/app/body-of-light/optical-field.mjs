/**
 * ◆ V5 BODY OF LIGHT OPTICAL FIELDS & EXACT SOURCE REGISTRATION
 * (`wildfield.same-floor.optical-field/v2`, `TSFT-28`, `TSFT-29`, `TSFT-33`, `TSFT-36`)
 *
 *   1. Exact `TSFT-36` registration parity:
 *      V3 `foldedWave` preserves its historical normalized scale `(gl_FragCoord.xy - 0.5 * u_res) / minD`,
 *      while `emitterInterference` and `u_probe` evaluate against `stageUV = (gl_FragCoord.xy - 0.5 * u_res) / (minD * 0.42)`.
 *      JS passes projected screen-stage coords `(projX - cx)/stageScale, -(projY - cy)/stageScale`,
 *      eliminating the `1.85 * 0.42 = 0.777` scaling drift across V3 Caustic, V2 Baseline, and Signed Ψ!
 *
 *   2. Exact `TSFT-28` Reference Separation & 90° Quadrature Counterexample:
 *      Distinguishes Coherent Intensity `|Ψ|²`, Uncorrelated Incoherent Reference `Σ |E_j|²`,
 *      and Coherent-Amplitude Upper Bound `(Σ |E_j|)²`. Preserves strict separation between the
 *      rendered chromatic fields (`V3_CAUSTIC`, `V2_CAUSTIC`) and static CPU Phason acquisition `Ψ(t = 0)`.
 *
 *   3. Exact `TSFT-29` Portability: Zero reversed-edge `smoothstep(edge0 >= edge1)` anywhere.
 */

// Exact rendering-adapter subexpression reuse; inherited reference immutable.
const SAMPLE_PHI=(1+Math.sqrt(5))/2;
const SAMPLE_DIRS=[0,Math.PI/3,2*Math.PI/3];
const SAMPLE_QUASI=Array.from({length:10},(_,m)=>{const a=m*Math.PI/5;return [Math.cos(a),Math.sin(a),(m+1)*SAMPLE_PHI,m%2?1:SAMPLE_PHI/2];});
let sampleTheta, sampleTriDirs;
const samplePhaseCache=new Map();
export function triangular(x,y,{k=.036,theta=.055}={}){
  if(!Object.is(theta,sampleTheta)||!sampleTriDirs){
    sampleTheta=theta;
    sampleTriDirs=[0,theta].map(off=>SAMPLE_DIRS.map(a=>[Math.cos(a+off),Math.sin(a+off)]));
  }
  let a=0,b=0;
  for(const d of sampleTriDirs[0])a+=Math.cos(k*(d[0]*x+d[1]*y));
  for(const d of sampleTriDirs[1])b+=Math.cos(k*(d[0]*x+d[1]*y));
  return Math.round(((a/3+b/3)/2)*1e6)/1e6;
}
export function quasiperiodic(x,y,{kPhi=.026,phase=0}={}){
  let phases=samplePhaseCache.get(phase);
  if(!phases){phases=SAMPLE_QUASI.map(d=>Math.sin(d[2]+phase)*Math.PI);if(samplePhaseCache.size>=128)samplePhaseCache.clear();samplePhaseCache.set(phase,phases);}
  let total=0;
  for(let m=0;m<10;m++){const d=SAMPLE_QUASI[m];total+=Math.cos(kPhi*(d[0]*x+d[1]*y)*d[3]+phases[m]);}
  return Math.round((total/10)*1e6)/1e6;
}


export const OPTICS = Object.freeze([
  'CONTROL_PLANES', 'FIVE_CLOCKS', 'ALGEDONIC', 'COUTURE_111',
  'APERTURE_SVD', 'FOURIER', 'D3_MOIRE', 'PHI_QUASI', 'FOLD_SEAM',
  'GRADIENT_CAUSTIC', 'LOOM_39', 'HOLONOMY', 'GATE_256', 'TOROID',
  'TWIN_WORLD', 'WITNESS_EXT'
]);

export const FIELD_MODES = Object.freeze(['V3_CAUSTIC', 'V2_CAUSTIC', 'SIGNED_PSI']);

export const VS_QUAD = `#version 300 es
in vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

export const V3_CAUSTIC_FRAGMENT_SHADER = `#version 300 es
precision highp float;
uniform vec2 u_res;
uniform vec2 u_probe;        // stageScale Y-up normalized
uniform vec4 u_model;        // gain, witness, voltage, twist
uniform float u_time;
uniform int u_optic;
uniform int u_fold;
uniform int u_register;      // 0=RAVE, 1=OBSIDIAN, 2=VELLUM
uniform float u_dispersion;
uniform int u_emitterCount;
uniform vec4 u_emitters[13]; // x, y (stageScale Y-up normalized matching overlay markers), polarity, phase
out vec4 fragColor;

float foldedWave(vec2 p, float t, float twist, int fold) {
  float s = 0.0;
  float fn = float(max(3, fold));
  for (int m = 0; m < 10; m++) {
    if (m >= fold) break;
    float a = float(m) * (6.2831853 / fn) + twist * 0.7;
    vec2 d = vec2(cos(a), sin(a));
    s += cos(dot(p, d) * (5.6 + float(m) * 1.18) + t * (1.1 + 0.25 * float(m)));
  }
  return s / fn;
}

vec3 emitterInterference(vec2 stageUV, float t, float disp) {
  vec3 acc = vec3(0.0);
  for (int i = 0; i < 13; i++) {
    if (i >= u_emitterCount) break;
    vec4 em = u_emitters[i];
    if (abs(em.z) < 0.5) continue;
    float d = length(stageUV - em.xy);
    float freq = 14.0 + float(u_fold) * 1.1;
    float ph = d * freq - t * (3.2 * em.z) + em.w;
    float wR = cos(ph - disp * 1.2);
    float wG = cos(ph);
    float wB = cos(ph + disp * 1.2);
    float att = exp(-d * 1.65) * (0.65 + 0.35 * sin(em.w + t));
    vec3 w = pow(max(vec3(0.0), 0.5 + 0.5 * vec3(wR, wG, wB)), vec3(2.2));
    acc += (em.z >= 0.0 ? vec3(0.15, 0.96, 0.86) : vec3(1.0, 0.28, 0.62)) * w * att;
  }
  return acc;
}

void main() {
  float minD = max(1.0, min(u_res.x, u_res.y));
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / minD;
  vec2 stageUV = (gl_FragCoord.xy - 0.5 * u_res) / (minD * 0.42);
  float r = length(uv);
  float a = atan(uv.y, uv.x);
  float sector = 6.2831853 / float(max(3, u_fold));
  float ka = abs(mod(a + u_time * 0.10, sector) - 0.5 * sector);
  vec2 kp = vec2(cos(ka), sin(ka)) * r * (2.2 + u_model.x * 2.4);

  float twist = u_model.w + float(u_optic) * 0.19;
  float t = u_time * (0.85 + u_model.z * 0.7);
  float disp = 0.10 + u_dispersion * 0.42;

  float cR = foldedWave(kp + vec2(disp * 0.08, 0.0), t, twist, u_fold);
  float cG = foldedWave(kp, t * 1.03, twist + disp * 0.25, u_fold);
  float cB = foldedWave(kp - vec2(disp * 0.08, disp * 0.04), t * 0.97, twist - disp * 0.25, u_fold);

  float causticR = pow(max(0.0, 0.5 + 0.5 * cR), 2.1);
  float causticG = pow(max(0.0, 0.5 + 0.5 * cG), 2.3);
  float causticB = pow(max(0.0, 0.5 + 0.5 * cB), 1.9);

  vec3 col = vec3(
    0.04 + causticR * 0.94 + causticB * 0.30,
    0.03 + causticG * 0.62 + causticR * 0.16,
    0.08 + causticB * 1.04 + causticR * 0.42
  );
  vec3 emGlow = emitterInterference(stageUV, t, disp) * 0.72;
  float probeGlow = exp(-9.0 * length(stageUV - u_probe));

  float falloff = 1.0 - smoothstep(0.08, 1.28, r);
  if (u_register == 2) {
    // Vellum Folio register: warm parchment base washed in deep Prussian teal & carmine caustics
    vec3 wash = mix(vec3(0.955, 0.935, 0.892), vec3(0.14, 0.42, 0.52) * causticB + vec3(0.68, 0.24, 0.22) * causticR * 0.45, 0.52 * falloff);
    col = wash - emGlow * 0.25;
  } else {
    vec3 raw = (col * 0.72 + emGlow * 0.85 + vec3(1.0, 0.88, 0.42) * probeGlow * 0.22) * falloff * (0.58 + 0.55 * u_model.z);
    col = raw / (vec3(1.0) + raw * 0.58);

  }
  if (u_register == 1) {
    float energy = dot(col, vec3(.34,.41,.25));
    vec3 wing = mix(vec3(.075,.24,.52),vec3(.38,.17,.55),smoothstep(-.32,.34,col.r-col.g));
    float glint = pow(max(0.,1.-abs(energy-.61)*8.),3.);
    col = vec3(.012,.016,.034) + wing*smoothstep(.08,.9,energy)*.75 + vec3(.39,.46,.62)*glint;
  }
  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

export const V2_CAUSTIC_FRAGMENT_SHADER = `#version 300 es
precision highp float;
uniform vec2 u_res;
uniform vec2 u_probe;
uniform vec4 u_model;
uniform float u_time;
uniform int u_optic;
uniform int u_register;
out vec4 fragColor;

float phiWave(vec2 p, float t, float twist) {
  float s = 0.0;
  for (int m = 0; m < 5; m++) {
    float a = float(m) * 1.25663706 + twist * 0.7;
    vec2 d = vec2(cos(a), sin(a));
    s += cos(dot(p, d) * (6.2 + float(m) * 1.618034) + t * (1.2 + 0.35 * float(m)));
  }
  return s * 0.2;
}

void main() {
  float minD = max(1.0, min(u_res.x, u_res.y));
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / minD;
  vec2 stageUV = (gl_FragCoord.xy - 0.5 * u_res) / (minD * 0.42);
  float r = length(uv);
  float a = atan(uv.y, uv.x);
  float sector = 0.62831853;
  float ka = abs(mod(a + u_time * 0.12, sector) - 0.5 * sector);
  vec2 kp = vec2(cos(ka), sin(ka)) * r * (2.2 + u_model.x * 2.4);

  float twist = u_model.w + float(u_optic) * 0.19;
  float t = u_time * (0.85 + u_model.z * 0.7);
  float cR = phiWave(kp + vec2(0.03, 0.0), t, twist);
  float cG = phiWave(kp, t * 1.04, twist + 0.14);
  float cB = phiWave(kp - vec2(0.03, 0.02), t * 0.96, twist - 0.14);

  float causticR = pow(max(0.0, 0.5 + 0.5 * cR), 2.2);
  float causticG = pow(max(0.0, 0.5 + 0.5 * cG), 2.4);
  float causticB = pow(max(0.0, 0.5 + 0.5 * cB), 1.9);

  vec3 col = vec3(
    0.04 + causticR * 0.98 + causticB * 0.32,
    0.03 + causticG * 0.65 + causticR * 0.18,
    0.09 + causticB * 1.08 + causticR * 0.45
  );
  float ring = exp(-14.0 * abs(r - 0.38 - 0.05 * sin(t + ka * 10.0)));
  col += vec3(0.0, 0.95, 0.85) * ring * 0.52;
  float probeGlow = exp(-9.0 * length(stageUV - u_probe));
  col += vec3(1.0, 0.88, 0.42) * probeGlow * 0.22;
  float falloff = 1.0 - smoothstep(0.10, 1.25, r);
  if (u_register == 2) {
    col = mix(vec3(0.955, 0.935, 0.892), mix(vec3(.12,.36,.42),vec3(.65,.17,.18),causticR), (.15+.42*causticB)*falloff);
  } else {
    col = col * falloff * (0.58 + 0.55 * u_model.z);
  }
  if (u_register == 1) {
    float energy = dot(col, vec3(.34,.41,.25));
    vec3 wing = mix(vec3(.075,.24,.52),vec3(.38,.17,.55),smoothstep(-.32,.34,col.r-col.g));
    float glint = pow(max(0.,1.-abs(energy-.61)*8.),3.);
    col = vec3(.012,.016,.034) + wing*smoothstep(.08,.9,energy)*.75 + vec3(.39,.46,.62)*glint;
  }
  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

export const SIGNED_PSI_FRAGMENT_SHADER = `#version 300 es
precision highp float;
uniform vec2 u_res;
uniform vec4 u_model;         // gain, latticeCoupling, dispersion, twist
uniform float u_time;
uniform int u_optic;
uniform int u_fold;
uniform int u_register;
uniform int u_emitterCount;
uniform vec4 u_emitters[13];  // x, y (stageScale Y-down normalized), polarity, phase
uniform float u_emitterAmp[13];
out vec4 fragColor;

vec2 cWave(float ph) { return vec2(cos(ph), sin(ph)); }

vec2 latticeComplex(vec2 uv, float t, float twist, int fold) {
  vec2 acc = vec2(0.0);
  float fn = float(max(3, fold));
  for (int m = 0; m < 10; m++) {
    if (m >= fold) break;
    float a = float(m) * (6.2831853 / fn) + twist * 0.75;
    vec2 d = vec2(cos(a), sin(a));
    float ph = dot(uv, d) * (8.5 + float(m) * 1.1) - t * (0.45 + 0.14 * float(m));
    acc += vec2(cos(ph), sin(ph));
  }
  return acc / fn;
}

void main() {
  float minD = max(1.0, min(u_res.x, u_res.y));
  float stageScale = minD * 0.42;
  vec2 stagePos = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y);
  vec2 uv = (stagePos - 0.5 * u_res) / stageScale;

  float kBase = 13.5 + float(u_fold) * 1.6;
  float omega = 2.4;
  float disp = u_model.z * 0.14;
  float gain = u_model.x;
  float betaLat = u_model.y * gain * 0.42;

  vec2 psiR = vec2(0.0), psiG = vec2(0.0), psiB = vec2(0.0);
  float polSumSigned = 0.0;

  for (int i = 0; i < 13; i++) {
    if (i >= u_emitterCount) break;
    vec4 rp = u_emitters[i];
    if (abs(rp.z) < 0.5) continue;
    float d = length(uv - rp.xy);
    float env = u_emitterAmp[i] * (exp(-1.45 * d) / sqrt(1.0 + d * d * 5.0));
    float wt = rp.z * env;
    float phG = kBase * d - omega * u_time + rp.w;
    float phR = kBase * (1.0 - disp) * d - omega * u_time + rp.w;
    float phB = kBase * (1.0 + disp) * d - omega * u_time + rp.w;
    psiR += wt * cWave(phR);
    psiG += wt * cWave(phG);
    psiB += wt * cWave(phB);
    polSumSigned += rp.z * exp(-2.8 * d);
  }

  vec2 lat = latticeComplex(uv, u_time + float(u_optic) * 0.23, u_model.w, u_fold) * betaLat;
  psiR += lat;
  psiG += vec2(lat.x * 0.92 - lat.y * 0.35, lat.y * 0.92 + lat.x * 0.35);
  psiB += vec2(-lat.y, lat.x);

  float IR = dot(psiR, psiR), IG = dot(psiG, psiG), IB = dot(psiB, psiB);
  float intensity = (IR + IG + IB) / 3.0;
  float lum = intensity / (0.62 + intensity);
  float nodal = exp(-intensity * 42.0) * (0.28 + 0.22 * cos(atan(psiG.y, psiG.x) * 2.0));
  vec3 tint = mix(vec3(0.98, 0.26, 0.60), vec3(0.08, 0.94, 0.85), 0.5 + 0.5 * clamp(polSumSigned, -1.0, 1.0));
  vec3 fringe = vec3(sqrt(max(0.0, IR / (0.62 + IR))), sqrt(max(0.0, IG / (0.62 + IG))), sqrt(max(0.0, IB / (0.62 + IB))));
  float vignette = 1.0 - smoothstep(0.15, 2.35, length(uv));

  vec3 col;
  if (u_register == 2) {
    vec3 ground = vec3(0.957, 0.937, 0.894);
    tint = mix(vec3(.63,.14,.22),vec3(.055,.33,.38),.5+.5*clamp(polSumSigned,-1.,1.));
    col = mix(ground, tint * 0.85 + fringe * 0.22, lum * 0.55 * vignette) - vec3(0.08, 0.10, 0.12) * nodal * vignette;
  } else {
    vec3 ground = u_register == 1 ? vec3(0.028, 0.035, 0.058) : vec3(0.020, 0.024, 0.055);
    col = ground + (fringe * 0.65 + tint * lum * 0.72) * gain * vignette + vec3(0.16, 0.22, 0.30) * nodal * vignette * 0.35;
  }
  if (u_register == 1) {
    float energy = dot(col, vec3(.34,.41,.25));
    vec3 wing = mix(vec3(.075,.24,.52),vec3(.38,.17,.55),smoothstep(-.32,.34,col.r-col.g));
    float glint = pow(max(0.,1.-abs(energy-.61)*8.),3.);
    col = vec3(.012,.016,.034) + wing*smoothstep(.08,.9,energy)*.75 + vec3(.39,.46,.62)*glint;
  }
  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

export function auditGlslSmoothstepEdges(shaderSource) {
  const issues = [];
  const re = /smoothstep\s*\(\s*([-+]?\d+(?:\.\d+)?)\s*,\s*([-+]?\d+(?:\.\d+)?)\s*,/g;
  let m;
  while ((m = re.exec(shaderSource)) !== null) {
    const e0 = Number(m[1]), e1 = Number(m[2]);
    if (e0 >= e1) issues.push({ edge0: e0, edge1: e1, snippet: m[0] });
  }
  return issues;
}

/**
 * Pure CPU Signed-Amplitude Optical Field Evaluator (`TSFT-28`).
 * Explicitly separates Coherent Intensity, Uncorrelated Incoherent Reference, and Amplitude-Sum Upper Bound.
 */
export function evaluateSignedPsiField({
  sources = [],
  symmetryFold = 10,
  twist = 0.46,
  gain = 0.82,
  latticeCoupling = 0.36
} = {}, x, y, time = 0) {
  const k = 13.5 + symmetryFold * 1.6;
  const omega = 2.4;
  const alpha = 1.45;
  let re = 0, im = 0;
  let amplitudeMagSum = 0;       // Σ |E_j|
  let uncorrelatedEnergySum = 0;   // Σ |E_j|²

  for (let i = 0; i < sources.length; i++) {
    const src = sources[i];
    if (!src || src.active === false) continue;
    const dx = x - src.x, dy = y - src.y;
    const dist = Math.hypot(dx, dy);
    const amp = src.amplitude ?? 1.0;
    const env = amp * (Math.exp(-alpha * dist) / Math.sqrt(1 + dist * dist * 5.0));
    const phase = k * dist - omega * time + (src.phase || 0);
    const s = (src.polarity >= 0 ? 1 : -1) * env;
    re += s * Math.cos(phase);
    im += s * Math.sin(phase);
    const absEnv = Math.abs(env);
    amplitudeMagSum += absEnv;
    uncorrelatedEnergySum += absEnv * absEnv;
  }

  if (latticeCoupling > 1e-6) {
    const px = x * 190, py = y * 190;
    const tri = triangular(px, py, { k: 0.036, theta: 0.04 + twist * 0.28 });
    const qph = quasiperiodic(px, py, { kPhi: 0.026, phase: twist * 4.2 + time * 0.12 });
    const lScale = latticeCoupling * gain * 0.42;
    re += lScale * (tri - qph);
    im += lScale * 0.55 * (tri + qph);
    const latAbs = lScale * (Math.abs(tri) + Math.abs(qph));
    amplitudeMagSum += latAbs;
    uncorrelatedEnergySum += latAbs * latAbs;
  }

  const intensity = re * re + im * im;
  return {
    re,
    im,
    intensity,
    signedAmplitude: re,
    phase: Math.atan2(im, re),
    amplitudeMagSum,
    coherentPeakUpperBound: amplitudeMagSum * amplitudeMagSum,
    uncorrelatedIncoherentRef: uncorrelatedEnergySum
  };
}

/**
 * Verifies exact 90-degree quadrature wave reference (`TSFT-28`):
 * Two unit waves orthogonal at 90° must yield coherent=2, incoherent=2, amplitude_sum_upper_bound=4.
 */
export function evaluateQuadratureReferenceCounterexample() {
  const waves = [{ amplitude: 1, phase: 0 }, { amplitude: 1, phase: Math.PI * 0.5 }];
  let re = 0, im = 0, incoherentRef = 0, ampSum = 0;
  for (const w of waves) {
    re += w.amplitude * Math.cos(w.phase);
    im += w.amplitude * Math.sin(w.phase);
    incoherentRef += w.amplitude * w.amplitude;
    ampSum += Math.abs(w.amplitude);
  }
  return {
    coherent_intensity: +(re * re + im * im).toFixed(6),
    incoherent_reference: +incoherentRef.toFixed(6),
    coherent_amplitude_upper_bound: +(ampSum * ampSum).toFixed(6)
  };
}

export function acquirePhasonMoment({
  sources = [],
  symmetryFold = 10,
  twist = 0.46,
  gain = 0.82,
  latticeCoupling = 0.36,
  acquisitionGain = 1.0,
  displayedGpuField = 'V3_CAUSTIC'
} = {}) {
  const gridN = 15, span = 0.90;
  let wSum = 0, cx = 0, cy = 0, dxSigned = 0, dySigned = 0;
  let ampWeightSum = 0, coherentBoundEnergy = 0, uncorrelatedEnergy = 0, peakIntensity = 0;

  for (let iy = 0; iy < gridN; iy++) {
    const gy = ((iy / (gridN - 1)) * 2 - 1) * span;
    for (let ix = 0; ix < gridN; ix++) {
      const gx = ((ix / (gridN - 1)) * 2 - 1) * span;
      const sample = evaluateSignedPsiField({ sources, symmetryFold, twist, gain, latticeCoupling }, gx, gy, 0);
      const I = sample.intensity;
      if (I > peakIntensity) peakIntensity = I;
      wSum += I; cx += I * gx; cy += I * gy;
      ampWeightSum += Math.abs(sample.re);
      dxSigned += sample.re * gx; dySigned += sample.re * gy;
      coherentBoundEnergy += sample.coherentPeakUpperBound;
      uncorrelatedEnergy += sample.uncorrelatedIncoherentRef;
    }
  }

  const normCenX = wSum > 1e-9 ? cx / wSum : 0;
  const normCenY = wSum > 1e-9 ? cy / wSum : 0;
  const dipX = ampWeightSum > 1e-9 ? dxSigned / ampWeightSum : 0;
  const dipY = ampWeightSum > 1e-9 ? dySigned / ampWeightSum : 0;
  const mx = 0.65 * normCenX + 0.35 * dipX;
  const my = -(0.65 * normCenY + 0.35 * dipY);
  const momentNorm = Math.hypot(mx, my);
  const maxRadius = 1.38;

  let sx = 0, sy = 0;
  if (momentNorm > 1e-9) {
    const scaled = maxRadius * Math.tanh(acquisitionGain * momentNorm);
    sx = +(scaled * (mx / momentNorm)).toFixed(4);
    sy = +(scaled * (my / momentNorm)).toFixed(4);
  }

  const boundSuppression = coherentBoundEnergy > 1e-9
    ? +Math.max(0, Math.min(1, 1 - wSum / coherentBoundEnergy)).toFixed(4)
    : 0;
  const incoherentSignedRatio = uncorrelatedEnergy > 1e-9
    ? +(wSum / uncorrelatedEnergy).toFixed(4)
    : 1;

  return {
    schema: 'wildfield.same-floor.body-acquisition/v3',
    sigmaActual: [sx, sy],
    metrics: {
      totalEnergy: +wSum.toFixed(4),
      coherent_peak_upper_bound: +coherentBoundEnergy.toFixed(4),
      uncorrelated_incoherent_reference: +uncorrelatedEnergy.toFixed(4),
      amplitude_sum_suppression_ratio: boundSuppression,
      energy_to_incoherent_ratio: incoherentSignedRatio,
      peakIntensity: +peakIntensity.toFixed(4),
      momentRaw: [+mx.toFixed(4), +my.toFixed(4)],
      momentNorm: +momentNorm.toFixed(4),
      activeSources: sources.filter((s) => s.active !== false).length
    },
    separationDeclaration: {
      cpu_acquisition_operator: 'evaluateSignedPsiField(t = 0) static complex superposition (15x15 quadrature)',
      displayed_gpu_field: displayedGpuField,
      distinct_from_caustic_shader: displayedGpuField !== 'SIGNED_PSI'
    }
  };
}
