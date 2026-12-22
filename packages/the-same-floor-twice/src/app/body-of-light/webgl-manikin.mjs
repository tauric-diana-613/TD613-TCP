/**
 * ◆ V5 WEBGL2 Z-BUFFERED 3D MANIKIN ENGINE (`TSFT-32`, `TSFT-36`, `TSFT-38`, `TSFT-41`)
 *
 * Refinements over proving ground:
 *   - Opaline: Seamless Venetian dichroic crystal glass (no horizontal slice bands!), deep Beer-Lambert
 *              absorption tint, crisp `(1 - |N·V|)^3.2` Fresnel rims, RGB screen-space refraction.
 *   - Cuirass: Contrasting hammered champagne gold, rose-bronze edge chamfers, & obsidian-cobalt recesses
 *              via `dFdx/dFdy` faceted origami normals + brass-girdled titanium joint spheres.
 *   - Mesh:    WebGL2 `DEPTH_TEST` 3D shaded triangular ribbon fiber meshes (`meshRibbonData`) over dark
 *              smoked-glass core silhouette (`DARK_CORE`).
 *   - Swarm:   Pinpoint diamond/star-bokeh `gl.POINTS` radial glow particles + 39 hero carriers.
 *   - Silver Hold (`u_silverHold`): Shimmering molten-silver Fresnel contour aura whenever frozen (`TSFT-38`).
 */

import {
  OPTICS,
  V3_CAUSTIC_FRAGMENT_SHADER,
  V2_CAUSTIC_FRAGMENT_SHADER,
  SIGNED_PSI_FRAGMENT_SHADER,
  VS_QUAD
} from './optical-field.mjs';

const BLIT_FS = `#version 300 es
precision highp float;
uniform sampler2D u_bgTex;
uniform vec2 u_res;
out vec4 fragColor;
void main() {
  vec2 uv = gl_FragCoord.xy / max(vec2(1.0), u_res);
  fragColor = texture(u_bgTex, uv);
}`;

const SHADOW_VS = `#version 300 es
in vec2 a_pos;
uniform mat3 u_camMat;
uniform vec3 u_groundOrigin;
uniform vec2 u_res;
out vec2 v_local;
out vec2 v_worldXZ;
void main() {
  v_local = a_pos;
  vec3 w = vec3(a_pos.x * 1.18, u_groundOrigin.y, a_pos.y * 1.18);
  v_worldXZ = w.xz;
  vec3 v = u_camMat * w;
  float minD = max(1.0, min(u_res.x, u_res.y));
  float persp = 4.2 / max(1.1, 4.2 - v.z);
  vec2 px = vec2(v.x, -v.y) * (minD * 0.42 * persp);
  gl_Position = vec4(px / (0.5 * max(vec2(1.0), u_res)), clamp(-v.z * 0.30, -0.95, 0.95), 1.0);
}`;

const SHADOW_FS = `#version 300 es
precision highp float;
in vec2 v_local;
in vec2 v_worldXZ;
uniform vec2 u_pelvisXZ;
uniform float u_time;
uniform float u_regIdx;
uniform float u_silverHold;
uniform float u_floorAstrolabe;
out vec4 fragColor;
void main() {
  float rWorld = length(v_worldXZ);
  if (rWorld > 1.16) discard;
  float fadeEdge = 1.0 - smoothstep(0.82, 1.16, rWorld);
  float isLight = step(1.5, u_regIdx);
  float showAst = step(0.5, u_floorAstrolabe);

  // Traveling caustic foot pool centered beneath pelvisXZ
  float rFoot = length(v_worldXZ - u_pelvisXZ);
  float causticPool = exp(-rFoot * rFoot * 9.5) * 0.42 + exp(-pow((rFoot - 0.24) * 18.0, 2.0)) * 0.22;

  // 3 concentric engraved astrolabe observatory rings + 8 azimuth hairlines
  float ring1 = exp(-pow((rWorld - 0.34) * 85.0, 2.0)) * 0.34;
  float ring2 = exp(-pow((rWorld - 0.68) * 78.0, 2.0)) * 0.48;
  float ring3 = exp(-pow((rWorld - 0.98) * 72.0, 2.0)) * 0.28;
  float ang = atan(v_worldXZ.y, v_worldXZ.x);
  float spokes = pow(abs(cos(ang * 4.0)), 44.0) * (1.0 - step(rWorld, 0.18)) * 0.22;

  // Etched Gerono-lemniscate infinity dance track: x = 0.72*sin(s), z = 0.34*sin(2s)
  float nx = v_worldXZ.x / 0.72;
  float nz = v_worldXZ.y / 0.34;
  float fLem = nz * nz - 4.0 * nx * nx * (1.0 - nx * nx);
  float gLem = max(length(vec2(-8.0 * nx + 16.0 * nx * nx * nx, 2.0 * nz)), 0.22);
  float dLem = abs(fLem) / gLem;
  float lemMask = 1.0 - smoothstep(1.00, 1.06, abs(nx));
  float lemLine = exp(-pow(dLem * 24.0, 2.0)) * 0.68 * lemMask;

  // Orbiting phase bead traveling along the Gerono-lemniscate curve
  float beadT = u_time * 0.42;
  vec2 beadXZ = vec2(sin(beadT) * 0.72, sin(beadT * 2.0) * 0.34);
  float beadGlow = exp(-dot(v_worldXZ - beadXZ, v_worldXZ - beadXZ) * 42.0) * 0.72;

  vec3 tealCol = u_silverHold > 0.5 ? vec3(0.86, 0.93, 1.0) : (isLight > 0.5 ? vec3(0.06, 0.36, 0.42) : vec3(0.0, 0.94, 0.84));
  vec3 goldCol = u_silverHold > 0.5 ? vec3(0.92, 0.96, 1.0) : (isLight > 0.5 ? vec3(0.55, 0.38, 0.14) : vec3(1.0, 0.78, 0.36));
  vec3 poolBase = isLight > 0.5 ? vec3(0.18, 0.22, 0.28) : vec3(0.01, 0.03, 0.08);

  float lineEnergy = clamp(ring1 + ring2 + ring3 + spokes + lemLine + beadGlow, 0.0, 1.0) * showAst;
  vec3 lineCol = mix(tealCol, goldCol, clamp(ring2 * 0.8 + lemLine * 0.7 + beadGlow, 0.0, 1.0));
  vec3 col = mix(poolBase, lineCol, clamp(lineEnergy + causticPool * 0.45, 0.0, 1.0));
  float alpha = clamp((causticPool * 0.56 + lineEnergy * 0.76) * fadeEdge, 0.0, 0.88);
  if (u_regIdx == 1. && u_silverHold < .5) col = mix(vec3(.16,.21,.42),vec3(.86,.78,.63),col.r);
  fragColor = vec4(col, alpha);
}`;

const MANIKIN_VS = `#version 300 es
layout(location = 0) in vec3 a_pos;
layout(location = 1) in vec3 a_norm;
layout(location = 2) in vec3 a_meta;

uniform mat3 u_camMat;
uniform vec2 u_res;

out vec3 v_viewPos;
out vec3 v_viewPosUp;
out vec3 v_normV;
out vec3 v_meta;
out vec2 v_screenUV;

void main() {
  vec3 v = u_camMat * a_pos;
  vec3 n = normalize(u_camMat * a_norm);
  float minD = max(1.0, min(u_res.x, u_res.y));
  float persp = 4.2 / max(1.1, 4.2 - v.z);
  vec2 px = vec2(v.x, -v.y) * (minD * 0.42 * persp);
  vec2 ndc = px / (0.5 * max(vec2(1.0), u_res));
  float depth = clamp(-v.z * 0.32, -0.95, 0.95);

  v_viewPos = v;
  v_viewPosUp = vec3(v.x, -v.y, v.z);
  v_normV = n;
  v_meta = a_meta;
  v_screenUV = ndc * 0.5 + 0.5;
  gl_Position = vec4(ndc, depth, 1.0);
}`;

const MANIKIN_OPALINE_FS = `#version 300 es
precision highp float;
in vec3 v_viewPos;
in vec3 v_viewPosUp;
in vec3 v_normV;
in vec3 v_meta;
in vec2 v_screenUV;

uniform sampler2D u_bgTex;
uniform float u_time;
uniform float u_gain;
uniform float u_dispersion;
uniform float u_silverHold;

uniform float u_regIdx;
out vec4 fragColor;

void main() {
  vec3 N = normalize(v_normV);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(vec3(0.0, 0.0, 4.2) - v_viewPos);
  vec3 Vup = vec3(V.x, -V.y, V.z);
  vec3 Nup = vec3(N.x, -N.y, N.z);

  float ndotv = clamp(abs(dot(Nup, Vup)), 0.0, 1.0);
  float fresnel = pow(1.0 - ndotv, 3.1);

  // Clean Venetian blown-glass chromatic refraction through background texture (zero wireframe bands!)
  float ior = (0.032 + u_dispersion * 0.062) * (0.40 + 0.60 * fresnel);
  vec2 uvG = clamp(v_screenUV + Nup.xy * ior, vec2(0.002), vec2(0.998));
  vec2 uvR = clamp(v_screenUV + Nup.xy * (ior * 1.32), vec2(0.002), vec2(0.998));
  vec2 uvB = clamp(v_screenUV + Nup.xy * (ior * 0.68), vec2(0.002), vec2(0.998));
  vec3 refrBg = vec3(
    texture(u_bgTex, uvR).r,
    texture(u_bgTex, uvG).g,
    texture(u_bgTex, uvB).b
  );

  // Subtle internal diamond-cut [111] caustic veins without horizontal stripes
  float veil = 0.5 + 0.5 * sin(Nup.x * 9.0 + Nup.y * 7.0 + u_time * 0.55);
  vec3 L1 = normalize(vec3(-0.55, 0.68, 0.72));
  vec3 L2 = normalize(vec3(0.75, -0.25, 0.35));
  vec3 H1 = normalize(L1 + Vup);
  vec3 H2 = normalize(L2 + Vup);
  float diff = max(0.0, dot(Nup, L1)) * 0.65 + max(0.0, dot(Nup, L2)) * 0.28;
  float spec = pow(max(0.0, dot(Nup, H1)), 76.0) * 1.35 + pow(max(0.0, dot(Nup, H2)), 32.0) * 0.42;

  float filmPhase = ndotv * 7.5 + veil * 2.1 + u_time * 0.30;
  vec3 irid = vec3(
    0.5 + 0.5 * cos(filmPhase),
    0.5 + 0.5 * cos(filmPhase + 2.094),
    0.5 + 0.5 * cos(filmPhase + 4.188)
  );

  float isSphere = step(0.5, v_meta.z) * (1.0 - step(1.5, v_meta.z));
  vec3 glassTint = mix(vec3(0.72, 0.94, 1.0), irid, 0.48 + u_dispersion * 0.30);
  // Richer deep thickness attenuation along thicker center core vs crystal clear thin rims
  vec3 interior = mix(refrBg * (1.10 + diff * 0.28), glassTint * (0.24 + diff * 0.44), 0.24 + isSphere * 0.34);
  vec3 col = interior + fresnel * mix(vec3(0.28, 0.96, 0.94), vec3(1.0, 0.64, 0.94), irid.r) * (0.85 + u_gain * 0.35);
  col += vec3(1.0, 0.98, 0.96) * spec;

  if (u_regIdx == 1.0) {
    vec3 pearl = mix(vec3(.07,.29,.38), vec3(.44,.23,.65),irid.g);
    col = refrBg*.34 + pearl*(.14+.67*diff+fresnel) + vec3(.85,.91,1.)*spec;
  } else if (u_regIdx == 2.0) {
    vec3 shell = mix(vec3(.46,.70,.65), vec3(.90,.63,.60), irid.r);
    col = mix(refrBg, shell, .53) * (.76+diff*.44) + spec*.56;
    col = mix(col, vec3(.09,.19,.25), smoothstep(.33,.93,fresnel));
  }
  if (u_silverHold > 0.5) {
    float scan = 0.7 + 0.3 * sin(v_viewPosUp.y * 14.0 - u_time * 3.0);
    col = mix(col, vec3(0.90, 0.95, 1.0), fresnel * 0.92 * scan);
    col += vec3(0.88, 0.94, 1.0) * pow(fresnel, 1.4) * 0.55;
  }
  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

const MANIKIN_CUIRASS_FS = `#version 300 es
precision highp float;
in vec3 v_viewPos;
in vec3 v_viewPosUp;
in vec3 v_normV;
in vec3 v_meta;
in vec2 v_screenUV;

uniform float u_time;
uniform float u_gain;
uniform float u_twist;
uniform float u_silverHold;

uniform float u_regIdx;
out vec4 fragColor;

void main() {
  vec3 dX = dFdx(v_viewPosUp);
  vec3 dY = dFdy(v_viewPosUp);
  vec3 flatN = normalize(cross(dX, dY));
  if (flatN.z < 0.0) flatN = -flatN;

  vec3 smoothN = vec3(normalize(v_normV).x, -normalize(v_normV).y, normalize(v_normV).z);
  float isSphere = step(0.5, v_meta.z) * (1.0 - step(1.5, v_meta.z));
  vec3 N = mix(flatN, smoothN, isSphere * 0.88);

  vec3 V = normalize(vec3(0.0, 0.0, 4.2) - v_viewPos);
  vec3 Vup = vec3(V.x, -V.y, V.z);
  vec3 L1 = normalize(vec3(-0.62, 0.68, 0.68));
  vec3 L2 = normalize(vec3(0.72, -0.35, 0.42));
  vec3 H1 = normalize(L1 + Vup);
  vec3 H2 = normalize(L2 + Vup);

  float diff1 = max(0.0, dot(N, L1));
  float diff2 = max(0.0, dot(N, L2));
  float spec1 = pow(max(0.0, dot(N, H1)), mix(32.0, 72.0, 1.0 - isSphere));
  float spec2 = pow(max(0.0, dot(N, H2)), 24.0);
  float fresnel = pow(1.0 - clamp(abs(dot(N, Vup)), 0.0, 1.0), 2.8);

  // Contrasting Couture Armor Plates: hammered champagne gold vs deep obsidian-cobalt metal bevels
  float facetId = floor(v_meta.x * 8.0) + floor(v_meta.y * 10.0);
  float isCobaltPanel = step(0.62, fract(facetId * 0.38196 + u_twist * 0.5));
  vec3 champagneGold = mix(vec3(0.38, 0.25, 0.10), vec3(0.98, 0.82, 0.44), smoothstep(0.14, 0.88, diff1));
  vec3 roseCopper = mix(vec3(0.28, 0.14, 0.12), vec3(0.92, 0.56, 0.42), smoothstep(0.18, 0.90, diff1));
  vec3 obsidianCobalt = mix(vec3(0.05, 0.08, 0.15), vec3(0.24, 0.36, 0.52), smoothstep(0.10, 0.88, diff2 + diff1 * 0.45));
  vec3 armorCol = mix(mix(champagneGold, roseCopper, 0.28 * step(0.45, fract(v_meta.x * 5.0))), obsidianCobalt, isCobaltPanel * 0.72);

  if (isSphere > 0.5) {
    // Precision titanium orb with bright equatorial brass gimbal belt
    float gimbal = exp(-pow((v_meta.x - 0.5) * 18.0, 2.0));
    vec3 orbBody = mix(vec3(0.06, 0.08, 0.12), vec3(0.42, 0.48, 0.58), smoothstep(0.08, 0.90, diff1));
    vec3 brassRing = mix(vec3(0.48, 0.32, 0.10), vec3(1.0, 0.86, 0.45), smoothstep(0.10, 0.90, diff1));
    armorCol = mix(orbBody, brassRing, gimbal * 0.92);
  } else if (v_meta.z >= 2.8 && v_meta.z <= 3.2) {
    // Spun champagne-gold & cyan-chamfered astrolabe diadem
    armorCol = mix(vec3(0.45, 0.32, 0.12), vec3(1.0, 0.88, 0.52), smoothstep(0.08, 0.88, diff1 + 0.22));
  } else if (v_meta.z >= 4.5) {
    // Burnished gold sash, spine meridian & couture hem piping
    armorCol = mix(vec3(0.54, 0.36, 0.14), vec3(1.0, 0.90, 0.58), smoothstep(0.10, 0.90, diff1 + 0.18));
  } else if (v_meta.z >= 2.35 && v_meta.z <= 2.65) {
    // Fluted metallic corset paneling on sculpted bodice
    float flute = step(0.5, fract(v_meta.x * 12.0));
    armorCol = mix(obsidianCobalt * 1.18, mix(champagneGold, roseCopper, 0.32), 0.38 + 0.62 * flute);
  } else if (v_meta.z >= 1.9 && v_meta.z <= 2.2) {
    // Alternating origami pleats along the 12-pleat metallic couture skirt
    float pleatBand = step(0.5, fract(v_meta.x * 12.0));
    armorCol = mix(obsidianCobalt * 1.15, mix(champagneGold, roseCopper, 0.35), pleatBand);
  }

  vec3 col = armorCol + vec3(1.0, 0.94, 0.78) * spec1 * (0.95 + u_gain * 0.45) + vec3(0.42, 0.82, 0.96) * spec2 * 0.36;
  col += vec3(0.98, 0.78, 0.38) * fresnel * 0.38;

  // View-dependent film on the plates, with metallic gimbals and trim.
  if (u_regIdx > .5) {
    float turn = .5+.5*cos(6.*N.x+3.*N.y+u_time*.46);
    vec2 edge = abs(fract(v_meta.xy*vec2(8.,10.))-.5);
    float bevel = smoothstep(.425,.495,max(edge.x,edge.y));
    float trim = isSphere > .5 ? 1.-smoothstep(.025,.09,abs(v_meta.x-.5))
      : (v_meta.z >= 2.8 ? 1. : 0.);
    if (u_regIdx == 1.) {
      vec3 film = mix(vec3(.055,.23,.49),vec3(.39,.18,.58),turn);
      col = vec3(.018,.026,.052)+film*(.12+.58*diff1+.34*diff2+.36*fresnel);
      col *= 1.-.44*isCobaltPanel;
      col += vec3(.73,.80,.94)*(bevel*(.17+.38*diff1)+.46*fresnel);
      col = mix(col,champagneGold,trim*.94);
    } else {
      col = mix(vec3(.44,.53,.55),vec3(1.,.958,.83),.23+.75*diff1);
      col = mix(col, roseCopper, bevel*.85);
      col = mix(col, champagneGold, trim);
      col *= 1.-.66*fresnel;
    }
    col += vec3(.90,.94,1.)*(spec1*(.88+u_gain*.42)+spec2*.56);
  }
  if (u_silverHold > 0.5) {
    float scan = 0.72 + 0.28 * sin(v_viewPosUp.y * 14.0 - u_time * 3.0);
    col = mix(col, vec3(0.92, 0.96, 1.0), pow(fresnel, 0.75) * 0.90 * scan);
  }
  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

const COUTURE_SILK_FS = `#version 300 es
precision highp float;
in vec3 v_viewPos;
in vec3 v_viewPosUp;
in vec3 v_normV;
in vec3 v_meta;
in vec2 v_screenUV;

uniform sampler2D u_bgTex;
uniform float u_time;
uniform float u_gain;
uniform float u_twist;
uniform float u_dispersion;
uniform float u_silverHold;
uniform float u_modeTag; // 0 = opaline organza, 1 = swarm nocturne silk, 2 = mesh ghost veil
uniform float u_regIdx;

out vec4 fragColor;

void main() {
  vec3 N = normalize(v_normV);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(vec3(0.0, 0.0, 4.2) - v_viewPos);
  vec3 Vup = vec3(V.x, -V.y, V.z);
  vec3 Nup = vec3(N.x, -N.y, N.z);

  float ndotv = clamp(abs(dot(Nup, Vup)), 0.0, 1.0);
  float fresnel = pow(1.0 - ndotv, 2.45);
  float isLight = step(1.5, u_regIdx);

  // Optical-field-coupled chromatic silk refraction through live FBO caustics
  float ior = (0.022 + u_dispersion * 0.048) * (0.35 + 0.65 * fresnel);
  vec2 uvG = clamp(v_screenUV + Nup.xy * ior, vec2(0.002), vec2(0.998));
  vec2 uvR = clamp(v_screenUV + Nup.xy * (ior * 1.28), vec2(0.002), vec2(0.998));
  vec2 uvB = clamp(v_screenUV + Nup.xy * (ior * 0.72), vec2(0.002), vec2(0.998));
  vec3 refrBg = vec3(texture(u_bgTex, uvR).r, texture(u_bgTex, uvG).g, texture(u_bgTex, uvB).b);
  float fieldEnergy = clamp(dot(refrBg, vec3(0.28, 0.52, 0.20)), 0.0, 1.0);

  vec3 L1 = normalize(vec3(-0.56, 0.68, 0.72));
  vec3 L2 = normalize(vec3(0.74, -0.24, 0.38));
  vec3 H1 = normalize(L1 + Vup);
  float diff = max(0.0, dot(Nup, L1)) * 0.65 + max(0.0, dot(Nup, L2)) * 0.30;
  float spec = pow(max(0.0, dot(Nup, H1)), 54.0);

  // Pleat & geodesic iridescent color modulation
  float pleatWave = 0.5 + 0.5 * cos(v_meta.x * 75.39822 + v_meta.y * 2.2 + u_twist * 2.0);
  float filmPhase = ndotv * 5.2 + pleatWave * 2.1 + u_time * 0.28 + fieldEnergy * 2.4;
  vec3 irid = vec3(
    0.5 + 0.5 * cos(filmPhase),
    0.5 + 0.5 * cos(filmPhase + 2.094),
    0.5 + 0.5 * cos(filmPhase + 4.188)
  );

  vec3 tealSilk = isLight > 0.5 ? vec3(0.07, 0.34, 0.42) : vec3(0.08, 0.92, 0.86);
  vec3 roseGold = isLight > 0.5 ? vec3(0.46, 0.20, 0.28) : vec3(0.98, 0.56, 0.46);
  vec3 champagne = isLight > 0.5 ? vec3(0.52, 0.38, 0.14) : vec3(1.0, 0.86, 0.48);

  float kind = v_meta.z;
  vec3 col;
  float alpha;

  if (kind >= 2.8 && kind <= 3.2) {
    // 3D double-diadem astrolabe crown & finials
    col = mix(champagne, vec3(0.95, 0.98, 1.0), spec * 0.85 + fresnel * 0.35);
    col += tealSilk * (fieldEnergy * 0.28 + 0.14);
    alpha = u_modeTag > 1.5 ? 0.52 : 1.0;
  } else if (kind >= 4.5) {
    // Beveled waist sash, spine meridian & couture hem piping (champagne-pearl sheen)
    col = mix(mix(champagne, tealSilk, 0.24 + 0.20 * pleatWave), vec3(1.0, 0.97, 0.92), spec * 0.86 + fresnel * 0.28);
    col += irid * fresnel * 0.18;
    alpha = u_modeTag > 1.5 ? 0.50 : 0.78;
  } else if (kind >= 2.35 && kind <= 2.65) {
    // Translucent Venetian crystal-organza bodice (no opaque green tank fill!)
    float micro = 0.5 + 0.5 * sin((v_meta.x * 18.0 + v_meta.y * 8.0) * 3.14159);
    vec3 bodiceTint = mix(tealSilk * (0.42 + 0.40 * diff), mix(roseGold, irid, 0.45), micro * 0.45);
    col = mix(refrBg * (1.06 + diff * 0.26), bodiceTint, 0.26 + fresnel * 0.38);
    col += mix(tealSilk, champagne, fresnel) * (fresnel * 0.78 + spec * 0.88);
    alpha = clamp(u_modeTag > 1.5 ? (0.20 + fresnel * 0.24) : (0.34 + fresnel * 0.42), 0.16, 0.82);
  } else if (kind >= 3.8) {
    // Flowing translucent couture sleeve veils
    float edgeFade = 1.0 - smoothstep(0.58, 1.0, v_meta.y);
    vec3 silkHue = mix(tealSilk, roseGold, v_meta.x * 0.65 + 0.15);
    col = mix(refrBg * (0.95 + 0.35 * fieldEnergy), silkHue, 0.42 + fresnel * 0.38);
    col += champagne * spec * 0.55;
    float baseA = u_modeTag > 1.5 ? 0.14 : (u_modeTag > 0.5 ? 0.44 : 0.50);
    alpha = clamp((baseA + fresnel * 0.32) * (0.32 + 0.68 * edgeFade), 0.06, 0.84);
  } else {
    // Kinetic 12-pleat couture skirt (kind ≈ 2.0)
    float hemGlow = smoothstep(0.90, 0.99, v_meta.y);
    vec3 pleatCol = mix(tealSilk, roseGold, pleatWave * 0.68);
    if (u_modeTag < 0.5) {
      // Opaline: chromatic crystal organza refracting live FBO field
      col = mix(refrBg * (1.08 + diff * 0.28), mix(pleatCol, irid, 0.46), 0.30 + fresnel * 0.38);
    } else {
      // Swarm / Mesh: luminous nocturne silk holographic drapery
      col = mix(refrBg * 0.68, pleatCol * (0.58 + 0.42 * diff), 0.64);
    }
    col += mix(tealSilk, champagne, hemGlow * 0.68 + pleatWave * 0.32) * (fresnel * (0.76 + u_gain * 0.25) + hemGlow * 0.36);
    col += vec3(1.0, 0.98, 0.94) * spec * 0.65;
    float sheerV = 1.0 - smoothstep(0.76, 1.0, v_meta.y) * 0.22;
    float modeAlpha = u_modeTag > 1.5 ? 0.16 : (u_modeTag > 0.5 ? 0.44 : 0.46);
    alpha = clamp((modeAlpha + fresnel * 0.36 + hemGlow * 0.16) * sheerV, 0.10, 0.88);
  }

  if (u_regIdx == 1.) {
    float sheen = dot(col,vec3(.34,.46,.2));
    col = mix(vec3(.025,.037,.078),vec3(.33,.27,.60),sheen)
        + vec3(.45,.60,.72)*fresnel + vec3(1.,.8,.5)*spec*.58;
  } else if (u_regIdx == 2.) {
    col = mix(vec3(.11,.26,.30),vec3(.98,.88,.72),dot(col,vec3(.3,.5,.2))) + spec*.28;
  }
  if (u_silverHold > 0.5) {
    float scan = 0.72 + 0.28 * sin(v_viewPosUp.y * 14.0 - u_time * 3.0);
    col = mix(col, vec3(0.90, 0.95, 1.0), (0.35 + fresnel * 0.58) * scan);
    alpha = max(alpha, 0.36 + fresnel * 0.48);
  }
  fragColor = vec4(clamp(col, 0.0, 1.0), alpha);
}`;

const MANIKIN_DARK_CORE_FS = `#version 300 es
precision highp float;
in vec3 v_viewPos;
in vec3 v_viewPosUp;
in vec3 v_normV;
uniform float u_silverHold;
uniform float u_time;
uniform float u_regIdx;
out vec4 fragColor;
void main() {
  vec3 N = normalize(v_normV);
  vec3 V = normalize(vec3(0.0, 0.0, 4.2) - v_viewPos);
  float rim = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.8);
  vec3 rimCol = u_silverHold > 0.5 ? vec3(0.86, 0.93, 1.0) : vec3(0.04, 0.32, 0.42);
  float mult = u_silverHold > 0.5 ? (0.75 + 0.25 * sin(v_viewPosUp.y * 14.0 - u_time * 3.0)) : 1.0;
  vec3 col = vec3(0.025, 0.045, 0.095) + rimCol * rim * mult;
  if (u_regIdx == 2.) col = vec3(.91,.88,.79)-rim*vec3(.62,.51,.39);
  if (u_regIdx == 1.) col = vec3(.025,.03,.07)+rim*vec3(.38,.32,.66);
  fragColor = vec4(col, u_silverHold > 0.5 ? 0.74 : 0.62);
}`;

const RIBBONS_VS = `#version 300 es
layout(location = 0) in vec3 a_pos;
layout(location = 1) in vec3 a_norm;
layout(location = 2) in vec4 a_col;
uniform mat3 u_camMat;
uniform vec2 u_res;
out vec4 v_col;
out vec3 v_normV;
void main() {
  vec3 v = u_camMat * a_pos;
  v_normV = normalize(u_camMat * a_norm);
  float minD = max(1.0, min(u_res.x, u_res.y));
  float persp = 4.2 / max(1.1, 4.2 - v.z);
  vec2 px = vec2(v.x, -v.y) * (minD * 0.42 * persp);
  gl_Position = vec4(px / (0.5 * max(vec2(1.0), u_res)), clamp(-v.z * 0.32 - 0.005, -0.95, 0.95), 1.0);
  v_col = a_col;
}`;

const RIBBONS_FS = `#version 300 es
precision highp float;
in vec4 v_col;
in vec3 v_normV;
uniform float u_regIdx;
out vec4 fragColor;
void main() {
  float shade = 0.68 + 0.42 * abs(v_normV.z);
  vec3 thread = v_col.rgb;
  if (u_regIdx == 1.) thread = mix(vec3(.10,.15,.33),vec3(.85,.90,1.),abs(v_normV.z));
  if (u_regIdx == 2.) thread = mix(vec3(.045,.14,.20),vec3(.13,.36,.41),abs(v_normV.x));
  fragColor = vec4(thread * shade, v_col.a);
}`;

const POINTS_VS = `#version 300 es
layout(location = 0) in vec3 a_pos;
layout(location = 1) in vec4 a_col;
layout(location = 2) in float a_size;
uniform mat3 u_camMat;
uniform vec2 u_res;
out vec4 v_col;
void main() {
  vec3 v = u_camMat * a_pos;
  float minD = max(1.0, min(u_res.x, u_res.y));
  float persp = 4.2 / max(1.1, 4.2 - v.z);
  vec2 px = vec2(v.x, -v.y) * (minD * 0.42 * persp);
  gl_Position = vec4(px / (0.5 * max(vec2(1.0), u_res)), clamp(-v.z * 0.32, -0.95, 0.95), 1.0);
  gl_PointSize = clamp(a_size * persp * (minD / 720.0), 2.8, 46.0);
  v_col = a_col;
}`;

const POINTS_FS = `#version 300 es
precision highp float;
in vec4 v_col;
uniform float u_silverHold;
uniform float u_regIdx;
out vec4 fragColor;
void main() {
  vec2 d = gl_PointCoord - vec2(0.5);
  float r2 = dot(d, d) * 4.0;
  if (r2 > 1.0) discard;
  // Pinpoint faceted diamond flare core + delicate outer mist halo
  float star = exp(-r2 * 6.0) + exp(-abs(d.x) * 16.0 - abs(d.y) * 3.0) * 0.28 + exp(-abs(d.y) * 16.0 - abs(d.x) * 3.0) * 0.28;
  float halo = (1.0 - smoothstep(0.05, 1.0, sqrt(r2))) * 0.55;
  vec3 base = u_silverHold > 0.5 ? mix(v_col.rgb, vec3(0.92, 0.96, 1.0), 0.75) : v_col.rgb;
  vec3 col = mix(base, vec3(1.0), clamp(star * 0.72, 0.0, 1.0));
  if (u_regIdx == 1.) col = mix(vec3(.19,.28,.49),vec3(.91,.89,.82),star);
  if (u_regIdx == 2.) col = mix(vec3(.05,.16,.24),vec3(.76,.49,.16),step(.91,v_col.r));
  if (u_regIdx > .5 && u_silverHold > .5) col = mix(col,vec3(.58,.69,.81),.74);
  fragColor = vec4(col, clamp((star + halo * 0.52) * v_col.a, 0.0, 1.0));
}`;

export function createWebGLManikinRenderer(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: true, depth: true, stencil: false, preserveDrawingBuffer: false });
  if (!gl) return null;

  const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : String(gl.getParameter(gl.RENDERER) || '');
  const isSoftware = /swiftshader|llvmpipe|softpipe|software|mesa offscreen|microsoft basic render/i.test(renderer);

  const compile = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error('WebGL2 compile failure:', gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };

  const link = (vsSrc, fsSrc, uniformNames) => {
    const vs = compile(gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    const loc = Object.fromEntries(uniformNames.map((n) => [n, gl.getUniformLocation(prog, n)]));
    return { prog, vs, fs, loc };
  };

  const progs = {
    V3_CAUSTIC: link(VS_QUAD, V3_CAUSTIC_FRAGMENT_SHADER, ['u_res', 'u_probe', 'u_model', 'u_time', 'u_optic', 'u_fold', 'u_register', 'u_dispersion', 'u_emitterCount', 'u_emitters']),
    V2_CAUSTIC: link(VS_QUAD, V2_CAUSTIC_FRAGMENT_SHADER, ['u_res', 'u_probe', 'u_model', 'u_time', 'u_optic', 'u_register']),
    SIGNED_PSI: link(VS_QUAD, SIGNED_PSI_FRAGMENT_SHADER, ['u_res', 'u_model', 'u_time', 'u_optic', 'u_fold', 'u_register', 'u_emitterCount', 'u_emitters', 'u_emitterAmp']),
    BLIT: link(VS_QUAD, BLIT_FS, ['u_bgTex', 'u_res']),
    SHADOW: link(SHADOW_VS, SHADOW_FS, ['u_camMat', 'u_groundOrigin', 'u_pelvisXZ', 'u_res', 'u_time', 'u_regIdx', 'u_silverHold', 'u_floorAstrolabe']),
    OPALINE: link(MANIKIN_VS, MANIKIN_OPALINE_FS, ['u_regIdx', 'u_camMat', 'u_res', 'u_bgTex', 'u_time', 'u_gain', 'u_dispersion', 'u_silverHold']),
    COUTURE_SILK: link(MANIKIN_VS, COUTURE_SILK_FS, ['u_camMat', 'u_res', 'u_bgTex', 'u_time', 'u_gain', 'u_twist', 'u_dispersion', 'u_silverHold', 'u_modeTag', 'u_regIdx']),
    CUIRASS: link(MANIKIN_VS, MANIKIN_CUIRASS_FS, ['u_regIdx', 'u_camMat', 'u_res', 'u_time', 'u_gain', 'u_twist', 'u_silverHold']),
    DARK_CORE: link(MANIKIN_VS, MANIKIN_DARK_CORE_FS, ['u_regIdx', 'u_camMat', 'u_res', 'u_silverHold', 'u_time']),
    RIBBONS: link(RIBBONS_VS, RIBBONS_FS, ['u_regIdx', 'u_camMat', 'u_res']),
    POINTS: link(POINTS_VS, POINTS_FS, ['u_regIdx', 'u_camMat', 'u_res', 'u_silverHold'])
  };

  for (const [k, p] of Object.entries(progs)) {
    if (!p) { console.error('Failed linking WebGL2 program', k); return null; }
  }

  const quadBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  const meshBuf = gl.createBuffer();
  const coutureBuf = gl.createBuffer();
  const ribbonBuf = gl.createBuffer();
  const pointBuf = gl.createBuffer();

  const bgTex = gl.createTexture();
  const bgFbo = gl.createFramebuffer();
  let bgW = 0, bgH = 0;
  const fieldBudgets=isSoftware?[45000,75000,110000]:[120000,260000,480000];
  let fieldTier=fieldBudgets.length-1, lastTierChange=-Infinity, healthyFrames=0, submittedAt=0;
  const ensureBgFbo = (w, h) => {
    // Optical ray/caustic sampling is presentation work, not acquisition.
    // Bound fragment workload without changing aspect, shader or source law.
    const pixelBudget=fieldBudgets[fieldTier];
    const scale=Math.min(1,Math.sqrt(pixelBudget/Math.max(1,w*h)));
    const tw=Math.max(1,Math.round(w*scale)),th=Math.max(1,Math.round(h*scale));
    if (tw === bgW && th === bgH) return;
    bgW = tw; bgH = th;
    gl.bindTexture(gl.TEXTURE_2D, bgTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, tw, th, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, bgFbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, bgTex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };

  const drawQuad = (p) => {
    const aPos = gl.getAttribLocation(p.prog, 'a_pos');
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disableVertexAttribArray(aPos);
  };

  let lastBgTime = -999;
  let lastBgSig = '',lastControlSig='',lastFieldWall=-Infinity;
  let pendingFence=null,lastMeshRevision=null,lastMeshData=null,submitted=0,fieldPasses=0;
  const ready=()=>{
    if(gl.isContextLost())return false;
    if(!pendingFence)return true;
    const status=gl.clientWaitSync(pendingFence,0,0);
    const now=performance.now(),age=now-submittedAt;
    // Scale down the offscreen field if a GPU remains busy. Hysteresis avoids
    // oscillating texture allocations and does not change the actual shader.
    if(age>45){healthyFrames=0;if(fieldTier>0&&now-lastTierChange>1000){fieldTier--;lastTierChange=now;}}
    if(status===gl.TIMEOUT_EXPIRED)return false;
    if(age<24){healthyFrames++;if(healthyFrames>=120&&fieldTier<fieldBudgets.length-1&&now-lastTierChange>4000){fieldTier++;lastTierChange=now;healthyFrames=0;}}
    else healthyFrames=0;
    gl.deleteSync(pendingFence);pendingFence=null;
    return status!==gl.WAIT_FAILED;
  };
  const submit=()=>{if(pendingFence)gl.deleteSync(pendingFence);pendingFence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();submittedAt=performance.now();submitted++;};

  return {
    gl,
    isSoftware,
    renderer,
    ready,
    getDiagnostics:()=>({submitted,fieldPasses,fieldPixels:bgW*bgH,fieldTier,fieldPixelBudget:fieldBudgets[fieldTier],software:isSoftware,pending:Boolean(pendingFence)}),
    render({
      width,
      height,
      fieldMode = 'V3_CAUSTIC',
      optic = 'FOLD_SEAM',
      gain = 0.82,
      latticeCoupling = 0.36,
      dispersion = 0.42,
      twist = 0.46,
      fold = 10,
      regIdx = 0,
      probeX = 0.14,
      probeY = -0.09,
      sources = [],
      showManikin = true,
      geomMode = 'opaline',
      silverHold = false,
      camMat = [1, 0, 0, 0, 1, 0, 0, 0, 1],
      meshData = null,
      meshRevision = null,
      vertexCount = 0,
      coutureData = null,
      coutureDiademVerts = 0,
      coutureGownStart = 0,
      coutureGownVerts = 0,
      coutureVeilStart = 0,
      coutureVeilVerts = 0,
      groundOrigin = [0, 0.785, 0],
      pelvisXZ = [0, 0],
      floorAstrolabe = true,
      meshRibbonData = null,
      meshRibbonVerts = 0,
      swarmPointsData = null,
      swarmPointCount = 0,
      time = 0,
      bgTime = null
    }) {
      ensureBgFbo(width, height);
      const tField = bgTime !== null ? bgTime : time;

      // 1. Render background optical field into offscreen FBO texture
      const srcSig = sources.map((s) => `${s.x.toFixed(4)},${s.y.toFixed(4)}:${s.polarity}:${s.phase}:${s.amplitude}:${s.active}`).join(';');
      const controlSig=`${bgW}x${bgH}|${fieldMode}|${optic}|${fold}|${regIdx}|${gain}|${twist}|${dispersion}|${latticeCoupling}|${sources.map(s=>`${s.id}:${s.polarity}:${s.phase}:${s.amplitude}:${s.active}`).join(';')}|${bgTime??''}`;
      const bgSig=`${controlSig}|${srcSig}|${probeX}|${probeY}`;
      const now=performance.now(),interval=isSoftware?66:(fieldTier===0?50:32);
      if (controlSig!==lastControlSig || (now-lastFieldWall>=interval && (bgSig!==lastBgSig || (bgTime===null&&tField!==lastBgTime)))) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, bgFbo);
        gl.viewport(0, 0, bgW, bgH);
        gl.disable(gl.DEPTH_TEST);
        gl.disable(gl.BLEND);

        const fp = progs[fieldMode] || progs.V3_CAUSTIC;
        gl.useProgram(fp.prog);
        gl.uniform2f(fp.loc.u_res, bgW, bgH);
        gl.uniform1f(fp.loc.u_time, tField);
        gl.uniform1i(fp.loc.u_optic, Math.max(0, OPTICS.indexOf(optic)));
        gl.uniform1i(fp.loc.u_register, regIdx);

        if (fieldMode === 'V2_CAUSTIC') {
          gl.uniform2f(fp.loc.u_probe, probeX, -probeY);
          gl.uniform4f(fp.loc.u_model, gain, 0.85, 0.90, twist);
        } else if (fieldMode === 'SIGNED_PSI') {
          gl.uniform4f(fp.loc.u_model, gain, latticeCoupling, dispersion, twist);
          gl.uniform1i(fp.loc.u_fold, fold);
          const count = Math.min(13, sources.length);
          const posFlat = new Float32Array(52), ampFlat = new Float32Array(13);
          for (let i = 0; i < count; i++) {
            const s = sources[i];
            posFlat[i * 4] = s.x; posFlat[i * 4 + 1] = s.y; // Y-down
            posFlat[i * 4 + 2] = s.active === false ? 0 : (s.polarity >= 0 ? 1 : -1);
            posFlat[i * 4 + 3] = s.phase || 0;
            ampFlat[i] = s.amplitude ?? 1.0;
          }
          gl.uniform1i(fp.loc.u_emitterCount, count);
          gl.uniform4fv(fp.loc.u_emitters, posFlat);
          gl.uniform1fv(fp.loc.u_emitterAmp, ampFlat);
        } else {
          // Exact TSFT-36 registration (`stageUV` Y-up matching `gl_FragCoord.y`)
          gl.uniform2f(fp.loc.u_probe, probeX, -probeY);
          gl.uniform4f(fp.loc.u_model, gain, 0.85, 0.90, twist);
          gl.uniform1i(fp.loc.u_fold, fold);
          gl.uniform1f(fp.loc.u_dispersion, dispersion);
          const count = Math.min(13, sources.length);
          const flat = new Float32Array(52);
          for (let i = 0; i < count; i++) {
            const s = sources[i];
            flat[i * 4] = s.x; flat[i * 4 + 1] = -s.y; // Y-up!
            flat[i * 4 + 2] = s.active === false ? 0 : (s.polarity >= 0 ? 1 : -1);
            flat[i * 4 + 3] = s.phase || 0;
          }
          gl.uniform1i(fp.loc.u_emitterCount, count);
          gl.uniform4fv(fp.loc.u_emitters, flat);
        }
        drawQuad(fp);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        lastBgSig = bgSig;
        lastBgTime = tField;lastControlSig=controlSig;lastFieldWall=now;fieldPasses++;
      }

      // 2. Blit background FBO onto main full-res canvas
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, width, height);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      const bp = progs.BLIT;
      gl.useProgram(bp.prog);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, bgTex);
      gl.uniform1i(bp.loc.u_bgTex, 0);
      gl.uniform2f(bp.loc.u_res, width, height);
      drawQuad(bp);

      if (!showManikin) {submit();return;}

      const sFlag = silverHold ? 1.0 : 0.0;
      // 3. 3D Observatory Astrolabe & Gerono-Lemniscate Floor Disc
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.disable(gl.CULL_FACE);
      const sp = progs.SHADOW;
      gl.useProgram(sp.prog);
      gl.uniformMatrix3fv(sp.loc.u_camMat, false, new Float32Array(camMat));
      gl.uniform3f(sp.loc.u_groundOrigin, groundOrigin[0], groundOrigin[1], groundOrigin[2]);
      gl.uniform2f(sp.loc.u_pelvisXZ, pelvisXZ[0], pelvisXZ[1]);
      gl.uniform2f(sp.loc.u_res, width, height);
      gl.uniform1f(sp.loc.u_time, time);
      gl.uniform1f(sp.loc.u_regIdx, regIdx);
      gl.uniform1f(sp.loc.u_silverHold, sFlag);
      gl.uniform1f(sp.loc.u_floorAstrolabe, floorAstrolabe ? 1.0 : 0.0);
      drawQuad(sp);

      // 4. Clear Z-buffer & enable 3D Depth Test
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LESS);
      gl.depthMask(true);

      const bindMeshAttribs = () => {
        gl.bindBuffer(gl.ARRAY_BUFFER, meshBuf);
        if(lastMeshRevision!==meshRevision || lastMeshData!==meshData){
          if(lastMeshData?.length===meshData.length)gl.bufferSubData(gl.ARRAY_BUFFER,0,meshData);else gl.bufferData(gl.ARRAY_BUFFER,meshData,gl.DYNAMIC_DRAW);
          lastMeshRevision=meshRevision;lastMeshData=meshData;
        }
        const stride = 9 * 4;
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
        gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 3 * 4);
        gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, stride, 6 * 4);
      };
      const bindCoutureAttribs = () => {
        gl.bindBuffer(gl.ARRAY_BUFFER, coutureBuf);
        gl.bufferData(gl.ARRAY_BUFFER, coutureData, gl.DYNAMIC_DRAW);
        const stride = 9 * 4;
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
        gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 3 * 4);
        gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, stride, 6 * 4);
      };
      const unbindMeshAttribs = () => {
        gl.disableVertexAttribArray(0);
        gl.disableVertexAttribArray(1);
        gl.disableVertexAttribArray(2);
      };
      const drawCoutureSilk = (modeTag) => {
        if (!coutureData || (coutureDiademVerts + coutureGownVerts + coutureVeilVerts) <= 0) return;
        const cs = progs.COUTURE_SILK;
        gl.useProgram(cs.prog);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, bgTex);
        gl.uniform1i(cs.loc.u_bgTex, 0);
        gl.uniformMatrix3fv(cs.loc.u_camMat, false, camF32);
        gl.uniform2f(cs.loc.u_res, width, height);
        gl.uniform1f(cs.loc.u_time, time);
        gl.uniform1f(cs.loc.u_gain, gain);
        gl.uniform1f(cs.loc.u_twist, twist);
        gl.uniform1f(cs.loc.u_dispersion, dispersion);
        gl.uniform1f(cs.loc.u_silverHold, sFlag);
        gl.uniform1f(cs.loc.u_modeTag, modeTag);
        gl.uniform1f(cs.loc.u_regIdx, regIdx);
        bindCoutureAttribs();
        if (coutureDiademVerts > 0) {
          gl.depthMask(modeTag < 1.5);
          if (modeTag > 1.5) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); }
          else { gl.disable(gl.BLEND); }
          gl.drawArrays(gl.TRIANGLES, 0, coutureDiademVerts);
        }
        const sheerTotal = coutureGownVerts + coutureVeilVerts;
        if (sheerTotal > 0) {
          gl.depthMask(false);
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
          gl.drawArrays(gl.TRIANGLES, coutureGownStart, sheerTotal);
          gl.depthMask(true);
        }
        unbindMeshAttribs();
      };
      const camF32 = new Float32Array(camMat);

      if (geomMode === 'opaline' && meshData && vertexCount > 0) {
        gl.disable(gl.BLEND);
        const mp = progs.OPALINE;
        gl.useProgram(mp.prog);
        gl.uniform1f(mp.loc.u_regIdx, regIdx);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, bgTex);
        gl.uniform1i(mp.loc.u_bgTex, 0);
        gl.uniformMatrix3fv(mp.loc.u_camMat, false, camF32);
        gl.uniform2f(mp.loc.u_res, width, height);
        gl.uniform1f(mp.loc.u_time, time);
        gl.uniform1f(mp.loc.u_gain, gain);
        gl.uniform1f(mp.loc.u_dispersion, dispersion);
        gl.uniform1f(mp.loc.u_silverHold, sFlag);
        bindMeshAttribs();
        gl.drawArrays(gl.TRIANGLES, 0, vertexCount);
        unbindMeshAttribs();
        drawCoutureSilk(0.0);
      } else if (geomMode === 'cuirass' && meshData && vertexCount > 0) {
        gl.disable(gl.BLEND);
        const cp = progs.CUIRASS;
        gl.useProgram(cp.prog);
        gl.uniform1f(cp.loc.u_regIdx, regIdx);
        gl.uniformMatrix3fv(cp.loc.u_camMat, false, camF32);
        gl.uniform2f(cp.loc.u_res, width, height);
        gl.uniform1f(cp.loc.u_time, time);
        gl.uniform1f(cp.loc.u_gain, gain);
        gl.uniform1f(cp.loc.u_twist, twist);
        gl.uniform1f(cp.loc.u_silverHold, sFlag);
        bindMeshAttribs();
        gl.drawArrays(gl.TRIANGLES, 0, vertexCount);
        unbindMeshAttribs();
        if (coutureData && (coutureDiademVerts + coutureGownVerts) > 0) {
          bindCoutureAttribs();
          gl.drawArrays(gl.TRIANGLES, 0, coutureDiademVerts + coutureGownVerts);
          unbindMeshAttribs();
        }
        if (coutureData && coutureVeilVerts > 0) {
          const cs = progs.COUTURE_SILK;
          gl.useProgram(cs.prog);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, bgTex);
          gl.uniform1i(cs.loc.u_bgTex, 0);
          gl.uniformMatrix3fv(cs.loc.u_camMat, false, camF32);
          gl.uniform2f(cs.loc.u_res, width, height);
          gl.uniform1f(cs.loc.u_time, time);
          gl.uniform1f(cs.loc.u_gain, gain);
          gl.uniform1f(cs.loc.u_twist, twist);
          gl.uniform1f(cs.loc.u_dispersion, dispersion);
          gl.uniform1f(cs.loc.u_silverHold, sFlag);
          gl.uniform1f(cs.loc.u_modeTag, 0.0);
          gl.uniform1f(cs.loc.u_regIdx, regIdx);
          bindCoutureAttribs();
          gl.depthMask(false);
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
          gl.drawArrays(gl.TRIANGLES, coutureVeilStart, coutureVeilVerts);
          gl.depthMask(true);
          unbindMeshAttribs();
        }
      } else if (geomMode === 'mesh') {
        if (meshData && vertexCount > 0) {
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
          const dp = progs.DARK_CORE;
          gl.useProgram(dp.prog);
        gl.uniform1f(dp.loc.u_regIdx, regIdx);
          gl.uniformMatrix3fv(dp.loc.u_camMat, false, camF32);
          gl.uniform2f(dp.loc.u_res, width, height);
          gl.uniform1f(dp.loc.u_silverHold, sFlag);
          gl.uniform1f(dp.loc.u_time, time);
          bindMeshAttribs();
          gl.drawArrays(gl.TRIANGLES, 0, vertexCount);
          unbindMeshAttribs();
        }
        drawCoutureSilk(2.0);
        if (meshRibbonData && meshRibbonVerts > 0) {
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
          const rp = progs.RIBBONS;
          gl.useProgram(rp.prog);
        gl.uniform1f(rp.loc.u_regIdx, regIdx);
          gl.uniformMatrix3fv(rp.loc.u_camMat, false, camF32);
          gl.uniform2f(rp.loc.u_res, width, height);
          gl.bindBuffer(gl.ARRAY_BUFFER, ribbonBuf);
          gl.bufferData(gl.ARRAY_BUFFER, meshRibbonData, gl.DYNAMIC_DRAW);
          const stride = 10 * 4;
          gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
          gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 3 * 4);
          gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, stride, 6 * 4);
          gl.drawArrays(gl.TRIANGLES, 0, meshRibbonVerts);
          gl.disableVertexAttribArray(0);
          gl.disableVertexAttribArray(1);
          gl.disableVertexAttribArray(2);
        }
      } else if (geomMode === 'swarm' && swarmPointsData && swarmPointCount > 0) {
        // Pure iconic additive starlight glitter constellation (no DARK_CORE or solid shell!)
        gl.depthMask(false);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, regIdx === 0 ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
        const pp = progs.POINTS;
        gl.useProgram(pp.prog);
        gl.uniform1f(pp.loc.u_regIdx, regIdx);
        gl.uniformMatrix3fv(pp.loc.u_camMat, false, camF32);
        gl.uniform2f(pp.loc.u_res, width, height);
        gl.uniform1f(pp.loc.u_silverHold, sFlag);
        gl.bindBuffer(gl.ARRAY_BUFFER, pointBuf);
        gl.bufferData(gl.ARRAY_BUFFER, swarmPointsData, gl.DYNAMIC_DRAW);
        const stride = 8 * 4;
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
        gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, stride, 3 * 4);
        gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, stride, 7 * 4);
        gl.drawArrays(gl.POINTS, 0, swarmPointCount);
        gl.disableVertexAttribArray(0);
        gl.disableVertexAttribArray(1);
        gl.disableVertexAttribArray(2);
        gl.depthMask(true);
      }
      gl.disable(gl.DEPTH_TEST);submit();
    },
    dispose() {
      if(pendingFence){gl.deleteSync(pendingFence);pendingFence=null;}
      gl.deleteBuffer(quadBuf);
      gl.deleteBuffer(meshBuf);
      gl.deleteBuffer(coutureBuf);
      gl.deleteBuffer(ribbonBuf);
      gl.deleteBuffer(pointBuf);
      gl.deleteTexture(bgTex);
      gl.deleteFramebuffer(bgFbo);
      for (const p of Object.values(progs)) {
        if (!p) continue;
        gl.deleteProgram(p.prog);
        gl.deleteShader(p.vs);
        gl.deleteShader(p.fs);
      }
    }
  };
}
