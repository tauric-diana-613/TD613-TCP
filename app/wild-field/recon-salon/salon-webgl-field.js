/**
 * Recon Salon — Layer 0 Full-Bleed WebGL2 Anisotropic Optical Field
 *
 * Inherited computational rendering vocabulary from The Same Floor Twice
 * (GLSL ES 3.00 interference & caustic fields, zero reversed-edge smoothstep,
 * pointer-probe coupling, clean Rest (𝄐) freeze, and graceful Canvas2D fallback),
 * rewritten with Recon Salon's own forensic anisotropic chromatic chemistry.
 */

const VERTEX_SHADER = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
void main() {
  gl_Position = vec4(POS[gl_VertexID], 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;
precision highp int;

uniform vec2 u_res;
uniform vec2 u_probe;
uniform float u_time;
uniform int u_chamber;
uniform int u_register;
uniform vec4 u_metrics; // x: energy, y: anisotropy, z: displacement, w: symmetry

out vec4 fragColor;

#define PI 3.14159265358979323846264

float anisoWave(vec2 p, float phase, float aniso) {
  float s = 0.0;
  float stretch = 1.0 + aniso * 0.85;
  for (int i = 0; i < 6; i++) {
    float a = float(i) * (PI / 6.0) + phase * 0.07;
    vec2 dir = vec2(cos(a) * stretch, sin(a) / max(0.55, stretch));
    float k = 3.1 + float(i) * 0.42;
    s += cos(dot(p, dir) * k + phase * (0.45 + 0.12 * float(i)) + sin(float(i) * 1.6180339));
  }
  return s / 6.0;
}

float quotientLattice(vec2 p, float t, float disp) {
  vec2 q = p * (3.2 + disp * 1.4);
  float a = sin(q.x + 0.35 * sin(q.y * 1.4 - t * 0.4));
  float b = cos(q.y * 0.92 - 0.35 * cos(q.x * 1.3 + t * 0.32));
  float c = sin((q.x - q.y) * 0.72 + t * 0.25);
  return (a * b + 0.55 * c) * 0.65;
}

float bilateralSeam(vec2 p, float t) {
  float seam = p.x - 0.07 * sin(p.y * 3.8 + t * 0.7) - 0.03 * cos(p.y * 7.2 - t * 0.5);
  float leftWave = sin(p.y * 7.5 + p.x * 4.2 + t * 0.6) * cos(p.x * 6.0 - t * 0.3);
  float rightWave = cos(p.y * 6.4 - p.x * 5.1 - t * 0.5) * sin(p.y * 4.2 + t * 0.4);
  float side = smoothstep(-0.08, 0.08, seam);
  float glow = exp(-abs(seam) * 14.0);
  return mix(leftWave, rightWave, side) * 0.55 + glow * 0.95;
}

void main() {
  float minD = max(1.0, min(u_res.x, u_res.y));
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / (minD * 0.5);
  vec2 probeUV = (u_probe - 0.5 * u_res) / (minD * 0.5);
  float t = u_time;
  float energy = clamp(u_metrics.x, 0.1, 1.5);
  float aniso = clamp(u_metrics.y, 0.0, 1.5);
  float disp = clamp(u_metrics.z, 0.0, 1.5);

  // Pointer probe caustic ripple
  float dProbe = length(uv - probeUV);
  float ripple = exp(-dProbe * 3.1) * cos(dProbe * 15.0 - t * 2.4) * 0.26;

  float field = 0.0;
  float ridge = 0.0;
  float r = length(uv);
  float ang = atan(uv.y, uv.x);

  if (u_chamber == 0) {
    // I · Gates A-H Observatory: 8-fold radial dual-digest rings
    float rings = cos(r * 13.5 - t * 0.55) * 0.5 + 0.5;
    float sectors = cos(ang * 8.0 + t * 0.18) * 0.5 + 0.5;
    field = anisoWave(uv * 1.1, t * 0.45, 0.35) * 0.55 + rings * sectors * 0.38;
    ridge = smoothstep(0.52, 0.96, abs(sin(r * 9.0 - t * 0.35)) * (0.4 + 0.6 * sectors));
  } else if (u_chamber == 1) {
    // II · Latifa's Dance Floor & Open Psi(X): luminous lemniscate & caustic silk
    vec2 swirl = vec2(
      uv.x * cos(r * 0.45 - t * 0.22) - uv.y * sin(r * 0.45 - t * 0.22),
      uv.x * sin(r * 0.45 - t * 0.22) + uv.y * cos(r * 0.45 - t * 0.22)
    );
    float w1 = anisoWave(swirl * 1.15, t * 0.72, 0.45 + aniso * 0.5);
    float w2 = quotientLattice(uv * 0.9, t * 0.6, disp);
    float floorRing = exp(-abs(r - 0.72 - 0.04 * sin(ang * 3.0 + t * 0.8)) * 9.0);
    field = w1 * 0.52 + w2 * 0.32 + floorRing * 0.42;
    ridge = smoothstep(0.42, 0.92, abs(w1 - w2) + floorRing * 0.55);
  } else if (u_chamber == 2) {
    // III · Finite Worlds & S3 Lag: 6-fold braided permutation strata
    float braid = sin(uv.x * 5.0 + sin(uv.y * 4.0 + t * 0.55) * 1.3) * cos(uv.y * 4.5 - t * 0.3);
    field = braid * 0.5 + quotientLattice(uv, t * 0.5, 0.4) * 0.45;
    ridge = smoothstep(0.48, 0.94, abs(braid));
  } else if (u_chamber == 3) {
    // IV · Hush Perturbation Delta Phi: 24-spoked polar displacement ripples
    float spokes = cos(ang * 24.0 + disp * 2.2 * sin(r * 4.0 - t * 0.6));
    float shell = exp(-abs(r - 0.55 - disp * 0.18) * 6.5);
    field = anisoWave(uv * (1.0 + disp * 0.35), t * 0.5, 0.6 + disp * 0.4) * 0.55 + spokes * shell * 0.35;
    ridge = smoothstep(0.45, 0.95, shell + abs(spokes) * 0.35);
  } else if (u_chamber == 4) {
    // V · Information Geometry & Aperture SVD: strong anisotropic contour geodesics
    vec2 scaled = vec2(uv.x * 0.72, uv.y * (1.85 + aniso * 0.6));
    float eDist = length(scaled);
    float contours = sin(eDist * 14.0 - t * 0.45);
    field = anisoWave(scaled, t * 0.4, 1.1) * 0.5 + contours * 0.35;
    ridge = smoothstep(0.55, 0.96, abs(contours) * exp(-eDist * 0.55));
  } else if (u_chamber == 5) {
    // VI · Philology, Loom & Rupture: bilateral relational seam
    float s = bilateralSeam(uv, t);
    field = s * 0.65 + anisoWave(uv, t * 0.35, 0.3) * 0.25;
    ridge = smoothstep(0.46, 0.94, abs(s));
  } else {
    // VII · Reciprocal Salon Custody Astrolabe: 7-fold cryptographic seal rings
    float hept = cos(ang * 7.0 - t * 0.24) * exp(-abs(r - 0.68) * 5.0);
    float inner = sin(r * 16.0 - t * 0.5) * exp(-r * 1.1);
    field = anisoWave(uv * 0.95, t * 0.38, 0.25) * 0.45 + hept * 0.5 + inner * 0.28;
    ridge = smoothstep(0.45, 0.95, abs(hept) + abs(inner) * 0.5);
  }

  float f = clamp(field * 0.5 + 0.5 + ripple, 0.0, 1.0);
  float caustic = pow(clamp(ridge + max(0.0, ripple) * 0.9, 0.0, 1.0), 1.8) * energy;

  vec3 baseCol;
  vec3 midCol;
  vec3 primaryCol;
  vec3 accentCol;

  if (u_register == 1) {
    // LATIFA_VELVET: Deep plum-indigo ballroom, electric aqua & coral-rose silk caustics
    baseCol    = vec3(0.036, 0.018, 0.072);
    midCol     = vec3(0.115, 0.048, 0.195);
    primaryCol = vec3(0.24, 0.94, 0.85);
    accentCol  = vec3(1.00, 0.44, 0.58);
  } else if (u_register == 2) {
    // ARCHIVAL_PARCHMENT: Cool archival linen with subtle Prussian blueprint & verdigris contour washes
    baseCol    = vec3(0.953, 0.941, 0.910);
    midCol     = vec3(0.896, 0.884, 0.848);
    primaryCol = vec3(0.07, 0.48, 0.41);
    accentCol  = vec3(0.62, 0.35, 0.10);
    vec3 col = mix(baseCol, midCol, f * 0.62);
    col = mix(col, primaryCol, caustic * 0.11);
    col = mix(col, accentCol, smoothstep(0.65, 0.98, f) * 0.08);
    fragColor = vec4(col, 1.0);
    return;
  } else {
    // SALON_NOCTURNE: Midnight sapphire slate, veridian aperture caustics & burnished copper
    baseCol    = vec3(0.019, 0.031, 0.068);
    midCol     = vec3(0.048, 0.086, 0.165);
    primaryCol = vec3(0.21, 0.90, 0.78);
    accentCol  = vec3(0.91, 0.70, 0.45);
  }

  vec3 col = mix(baseCol, midCol, smoothstep(0.18, 0.88, f));
  col += primaryCol * caustic * 0.24;
  col += accentCol * smoothstep(0.62, 0.98, f) * (0.12 + 0.08 * energy);

  // Subtle geometric observatory grid harmonics
  vec2 grid = abs(fract(uv * 2.5 + 0.5) - 0.5);
  float line = 1.0 - smoothstep(0.004, 0.022, min(grid.x, grid.y));
  col += primaryCol * line * 0.042;

  fragColor = vec4(col, 1.0);
}
`;

export function createSalonWebGLField(canvas) {
  let gl = null;
  let program = null;
  let uniforms = null;
  let fallbackCtx = null;
  let width = 1;
  let height = 1;
  let mode = 'fallback';

  try {
    gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    if (gl) {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
      program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(program) || 'WebGL2 link failed');
      }
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      uniforms = {
        res: gl.getUniformLocation(program, 'u_res'),
        probe: gl.getUniformLocation(program, 'u_probe'),
        time: gl.getUniformLocation(program, 'u_time'),
        chamber: gl.getUniformLocation(program, 'u_chamber'),
        register: gl.getUniformLocation(program, 'u_register'),
        metrics: gl.getUniformLocation(program, 'u_metrics'),
      };
      mode = 'webgl2';
    }
  } catch {
    gl = null;
    program = null;
  }

  if (!gl) {
    fallbackCtx = canvas.getContext('2d');
    mode = 'canvas2d-fallback';
  }

  function resize(cssW, cssH) {
    // Atmospheric optical caustics scale cleanly at <= 0.55x CSS resolution (10x+ faster fill,
    // silky bilinear interpolation, zero software-WebGL main-thread starvation!)
    const maxW = 768;
    const maxH = 480;
    const scale = Math.min(0.55, maxW / Math.max(1, cssW), maxH / Math.max(1, cssH));
    const w = Math.max(1, Math.round(cssW * scale));
    const h = Math.max(1, Math.round(cssH * scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    width = w;
    height = h;
    if (gl) gl.viewport(0, 0, w, h);
  }

  function render({ time = 0, chamberIndex = 1, registerIndex = 0, probeX = 0.5, probeY = 0.5, metrics = [0.75, 0.5, 0.3, 0.5] }) {
    if (gl && program && uniforms) {
      gl.useProgram(program);
      gl.uniform2f(uniforms.res, width, height);
      gl.uniform2f(uniforms.probe, probeX * width, (1 - probeY) * height);
      gl.uniform1f(uniforms.time, time);
      gl.uniform1i(uniforms.chamber, chamberIndex);
      gl.uniform1i(uniforms.register, registerIndex);
      gl.uniform4f(uniforms.metrics, metrics[0], metrics[1], metrics[2], metrics[3]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return;
    }
    if (fallbackCtx) {
      const ctx = fallbackCtx;
      const g = ctx.createRadialGradient(
        width * probeX,
        height * probeY,
        Math.min(width, height) * 0.05,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.78,
      );
      if (registerIndex === 1) {
        g.addColorStop(0, '#2a1242');
        g.addColorStop(0.55, '#120824');
        g.addColorStop(1, '#090412');
      } else if (registerIndex === 2) {
        g.addColorStop(0, '#faf8f2');
        g.addColorStop(0.65, '#f0ece1');
        g.addColorStop(1, '#e6e0d2');
      } else {
        g.addColorStop(0, '#10213c');
        g.addColorStop(0.55, '#081022');
        g.addColorStop(1, '#040710');
      }
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
    }
  }

  return { mode, resize, render };
}

function compileShader(gl, type, source) {
  const s = gl.createShader(type);
  gl.shaderSource(s, source);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(s);
    gl.deleteShader(s);
    throw new Error(log || 'Shader compile error');
  }
  return s;
}
