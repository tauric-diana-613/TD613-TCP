/**
 * ◆ SUCCESSOR V3 · GPU-Resident 3D/6D Penrose Floor, Depth-Cued Cupola & Zero-Reflow Stage
 * (`TSFT-15`, `TSFT-16`)
 *
 * V3 Architectural Upgrades:
 *   1. True GPU-Resident WebGL2 Underlight (`glCanvas`):
 *      - Renders directly onto a dedicated `<canvas class="fullbleed-gl-under">` behind the
 *        transparent 2D overlay canvas, eliminating synchronous WebGL2 -> 2D `drawImage()`
 *        readback stalls (falls back seamlessly when `glCanvas` is omitted).
 *   2. Zero-Reflow `observeCanvasSize` & Quantized Bucket Batching (`TSFT-15`):
 *      - Penrose P3 rhombi are quantized into 6–12 sheen buckets so 450+ tiles render in
 *        8–12 Canvas2D fill/stroke batches per frame instead of 450 individual state switches.
 *      - Respects `state.performanceTier` (`AUTO` / `FULL` / `FLUID` / `CALM`) + `reducedMotion`.
 *   3. Calibrated Cupola 6D Focus Mode (`TSFT-16`):
 *      - Smoothly interpolates `camera.pivotZ` to the Cupola center `(0, 0, cupZ)`.
 *      - Depth-sorted rhombic faces + front/back hemisphere strut attenuation (`z < 0` vs `z >= 0`)
 *        eliminate Necker-cube ambiguity.
 *      - Direct 6D vertex picking (`m ∈ Z⁶`) with `(B_par·m)`, `(B_perp·m)`, boundary margin,
 *        and a 3D `E_parallel` coordinate triad.
 */
import { normalizeViewport } from '../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/core/viewport-bounds.mjs';
import { createFoundryRenderer, OPTICS } from '../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/fields/foundry-renderer.mjs';
import { FOUNDRY_FRAGMENT_SHADER } from '../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/fields/foundry-frag-source.mjs';
import { measureCoutureBeats } from '../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/fields/beat-radiometry.mjs';
import { computeSwarmComposition } from '../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/geometry/swarm-composition.mjs';
import * as TG from '../tau-gate/index.mjs';
import { createArcballCamera, attachCameraInput } from './camera-3d.mjs';
import { observeCanvasSize, detectSoftwareRasterizer, createGlowSpriteBank, drawGlowSprite } from './canvas-utils.mjs';

const AXIS6_COLORS = ['#00f5d4', '#ff3d9a', '#ffe066', '#9d6cff', '#38bdf8', '#ff7b54'];
const hexToRgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
const AXIS6_RGB = AXIS6_COLORS.map(hexToRgb);
const FAIRY_COLORS = [
  [0, 245, 212], [255, 61, 154], [255, 224, 102],
  [157, 108, 255], [56, 189, 248], [255, 123, 84]
];

const CUP_SCALE = 3.15;
const CUP_Z = 5.2;

function hslToRgba(h, s, l, a, out, idx = 0) {
  const hn = ((((h % 360) + 360) % 360) / 360);
  const sn = Math.max(0, Math.min(1, s / 100));
  const ln = Math.max(0, Math.min(1, l / 100));
  if (sn === 0) {
    out[idx] = ln; out[idx + 1] = ln; out[idx + 2] = ln; out[idx + 3] = a;
    return out;
  }
  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  const hue2rgb = (t) => {
    let x = t;
    if (x < 0) x += 1;
    if (x > 1) x -= 1;
    if (x < 1 / 6) return p + (q - p) * 6 * x;
    if (x < 0.5) return q;
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
    return p;
  };
  out[idx] = hue2rgb(hn + 1 / 3);
  out[idx + 1] = hue2rgb(hn);
  out[idx + 2] = hue2rgb(hn - 1 / 3);
  out[idx + 3] = a;
  return out;
}

class FloatVertexStream {
  constructor(initialVerts = 4096) {
    this.data = new Float32Array(initialVerts * 6);
    this.verts = 0;
  }
  reset() { this.verts = 0; }
  ensure(extraVerts) {
    const needed = (this.verts + extraVerts) * 6;
    if (needed <= this.data.length) return;
    let next = this.data.length * 2;
    while (next < needed) next *= 2;
    const buf = new Float32Array(next);
    buf.set(this.data.subarray(0, this.verts * 6));
    this.data = buf;
  }
  pushQuad(p0, p1, p2, p3, r, g, b, a) {
    this.ensure(6);
    const d = this.data;
    let o = this.verts * 6;
    d[o] = p0.x; d[o + 1] = p0.y; d[o + 2] = r; d[o + 3] = g; d[o + 4] = b; d[o + 5] = a;
    o += 6;
    d[o] = p1.x; d[o + 1] = p1.y; d[o + 2] = r; d[o + 3] = g; d[o + 4] = b; d[o + 5] = a;
    o += 6;
    d[o] = p2.x; d[o + 1] = p2.y; d[o + 2] = r; d[o + 3] = g; d[o + 4] = b; d[o + 5] = a;
    o += 6;
    d[o] = p0.x; d[o + 1] = p0.y; d[o + 2] = r; d[o + 3] = g; d[o + 4] = b; d[o + 5] = a;
    o += 6;
    d[o] = p2.x; d[o + 1] = p2.y; d[o + 2] = r; d[o + 3] = g; d[o + 4] = b; d[o + 5] = a;
    o += 6;
    d[o] = p3.x; d[o + 1] = p3.y; d[o + 2] = r; d[o + 3] = g; d[o + 4] = b; d[o + 5] = a;
    this.verts += 6;
  }
  pushLine(a, b, r, g, bl, al) {
    this.ensure(2);
    const d = this.data;
    let o = this.verts * 6;
    d[o] = a.x; d[o + 1] = a.y; d[o + 2] = r; d[o + 3] = g; d[o + 4] = bl; d[o + 5] = al;
    o += 6;
    d[o] = b.x; d[o + 1] = b.y; d[o + 2] = r; d[o + 3] = g; d[o + 4] = bl; d[o + 5] = al;
    this.verts += 2;
  }
}

function createDirectFoundryGl(canvas) {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: false
  });
  if (!gl || typeof gl.createShader !== 'function') return null;
  const vsSrc = '#version 300 es\nprecision highp float;\nvoid main(){vec2 v=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(v*2.-1.,0.,1.);}';
  const blitVsSrc = '#version 300 es\nprecision highp float;\nout vec2 v_uv;\nvoid main(){vec2 v=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));v_uv=v;gl_Position=vec4(v*2.-1.,0.,1.);}';
  const blitFsSrc = [
    '#version 300 es',
    'precision highp float;',
    'in vec2 v_uv;',
    'uniform sampler2D u_tex;',
    'uniform vec3 u_bg;',
    'uniform float u_texAlpha;',
    'uniform float u_focusDim;',
    'out vec4 fragColor;',
    'void main(){',
    '  vec3 bg=u_bg;',
    '  if(u_texAlpha>0.001){',
    '    vec3 tex=texture(u_tex,v_uv).rgb;',
    '    bg=mix(u_bg,tex,u_texAlpha);',
    '  }',
    '  if(u_focusDim>0.001){',
    '    bg=mix(bg,vec3(0.0157,0.0235,0.0510),u_focusDim);',
    '  }',
    '  fragColor=vec4(bg,1.0);',
    '}'
  ].join('\n');
  const geoVsSrc = [
    '#version 300 es',
    'precision highp float;',
    'layout(location=0) in vec2 a_pos;',
    'layout(location=1) in vec4 a_color;',
    'uniform vec2 u_stage;',
    'out vec4 v_color;',
    'void main(){',
    '  vec2 ndc=(a_pos/u_stage)*2.0-1.0;',
    '  gl_Position=vec4(ndc.x,-ndc.y,0.0,1.0);',
    '  v_color=a_color;',
    '}'
  ].join('\n');
  const geoFsSrc = [
    '#version 300 es',
    'precision highp float;',
    'in vec4 v_color;',
    'out vec4 fragColor;',
    'void main(){fragColor=v_color;}'
  ].join('\n');
  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { gl.deleteShader(s); return null; }
    return s;
  };
  const link = (vShader, fShader) => {
    if (!vShader || !fShader) return null;
    const p = gl.createProgram();
    gl.attachShader(p, vShader);
    gl.attachShader(p, fShader);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { gl.deleteProgram(p); return null; }
    return p;
  };
  const blitVs = compile(gl.VERTEX_SHADER, blitVsSrc);
  const blitFs = compile(gl.FRAGMENT_SHADER, blitFsSrc);
  const blitProg = link(blitVs, blitFs);
  const geoVs = compile(gl.VERTEX_SHADER, geoVsSrc);
  const geoFs = compile(gl.FRAGMENT_SHADER, geoFsSrc);
  const geoProg = link(geoVs, geoFs);
  if (!blitProg || !geoProg) return null;

  const parallelExt = gl.getExtension('KHR_parallel_shader_compile');
  let vs = null, fs = null, prog = null, u = null;
  let progStarted = false, progReady = false, progFailed = false, progTimer = null;
  const startFoundryProg = () => {
    if (progStarted || progFailed) return;
    progStarted = true;
    vs = gl.createShader(gl.VERTEX_SHADER);
    gl.shaderSource(vs, vsSrc);
    gl.compileShader(vs);
    fs = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(fs, FOUNDRY_FRAGMENT_SHADER);
    gl.compileShader(fs);
    prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
  };
  const ensureFoundryProg = () => {
    if (progReady) return true;
    if (progFailed) return false;
    if (!progStarted) {
      if (parallelExt) startFoundryProg();
      else {
        if (!progTimer) progTimer = setTimeout(() => { progTimer = null; startFoundryProg(); }, 35);
        return false;
      }
    }
    if (parallelExt && !gl.getProgramParameter(prog, parallelExt.COMPLETION_STATUS_KHR)) return false;
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      progFailed = true;
      return false;
    }
    u = Object.fromEntries(['u_res', 'u_probe', 'u_model', 'u_time', 'u_optic'].map((k) => [k, gl.getUniformLocation(prog, k)]));
    progReady = true;
    return true;
  };
  if (parallelExt) startFoundryProg();

  const vao = gl.createVertexArray();
  const setupGeoVao = (buf) => {
    const v = gl.createVertexArray();
    gl.bindVertexArray(v);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 24, 8);
    gl.bindVertexArray(null);
    return v;
  };
  const triBuf = gl.createBuffer();
  const lineBuf = gl.createBuffer();
  const triVao = setupGeoVao(triBuf);
  const lineVao = setupGeoVao(lineBuf);

  const fbo = gl.createFramebuffer();
  const fboTex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, fboTex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.bindTexture(gl.TEXTURE_2D, null);
  let fboW = 0, fboH = 0;

  const ensureFboSize = (w, h) => {
    const total = Math.max(1, w * h);
    const scale = total > 180000 ? Math.sqrt(180000 / total) : 1;
    const tw = Math.max(1, Math.round(w * scale));
    const th = Math.max(1, Math.round(h * scale));
    if (tw === fboW && th === fboH) return;
    fboW = tw; fboH = th;
    gl.bindTexture(gl.TEXTURE_2D, fboTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, fboW, fboH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fboTex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, null);
  };

  const bu = Object.fromEntries(['u_tex', 'u_bg', 'u_texAlpha', 'u_focusDim'].map((k) => [k, gl.getUniformLocation(blitProg, k)]));
  const gu = { u_stage: gl.getUniformLocation(geoProg, 'u_stage') };
  const clamp = (n, a, b) => Math.max(a, Math.min(b, Number.isFinite(+n) ? +n : a));
  const isSoftware = detectSoftwareRasterizer(gl);
  return {
    gl,
    backend: 'WEBGL2_DIRECT_GPU_RESIDENT',
    isSoftware,
    paint({ optic = 'GRADIENT_CAUSTIC', model = {}, pointer = { x: 0, y: 0 }, time = 0 }) {
      if (!ensureFoundryProg()) return false;
      const w = canvas.width || 320, h = canvas.height || 240;
      if (isSoftware) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, w, h);
        gl.disable(gl.BLEND);
        gl.useProgram(prog);
        gl.bindVertexArray(vao);
        gl.uniform2f(u.u_res, w, h);
        gl.uniform2f(u.u_probe, clamp(pointer.x, -1, 1), clamp(pointer.y, -1, 1));
        gl.uniform4f(u.u_model, clamp(model.gain, 0, 1), clamp(model.witness, 0, 1), clamp(model.voltage, 0, 1), clamp(model.twist, 0, 1));
        gl.uniform1f(u.u_time, Number.isFinite(time) ? time : 0);
        gl.uniform1i(u.u_optic, Math.max(0, OPTICS.indexOf(optic)));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        return true;
      }
      ensureFboSize(w, h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.viewport(0, 0, fboW, fboH);
      gl.disable(gl.BLEND);
      gl.useProgram(prog);
      gl.bindVertexArray(vao);
      gl.uniform2f(u.u_res, fboW, fboH);
      gl.uniform2f(u.u_probe, clamp(pointer.x, -1, 1), clamp(pointer.y, -1, 1));
      gl.uniform4f(u.u_model, clamp(model.gain, 0, 1), clamp(model.witness, 0, 1), clamp(model.voltage, 0, 1), clamp(model.twist, 0, 1));
      gl.uniform1f(u.u_time, Number.isFinite(time) ? time : 0);
      gl.uniform1i(u.u_optic, Math.max(0, OPTICS.indexOf(optic)));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return true;
    },
    drawScene({
      bg = [0.0392, 0.0549, 0.0863],
      texAlpha = 0,
      focusDim = 0,
      stageW = 1,
      stageH = 1,
      tris = null,
      triVerts = 0,
      lines = null,
      lineVerts = 0,
      addTris = null,
      addTriVerts = 0,
      addLines = null,
      addLineVerts = 0
    }) {
      const w = canvas.width || 1, h = canvas.height || 1;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, w, h);
      gl.disable(gl.BLEND);
      gl.useProgram(blitProg);
      gl.bindVertexArray(vao);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, fboTex);
      gl.uniform1i(bu.u_tex, 0);
      gl.uniform3f(bu.u_bg, bg[0], bg[1], bg[2]);
      gl.uniform1f(bu.u_texAlpha, texAlpha);
      gl.uniform1f(bu.u_focusDim, focusDim);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.enable(gl.BLEND);
      gl.useProgram(geoProg);
      gl.uniform2f(gu.u_stage, Math.max(1, stageW), Math.max(1, stageH));
      const drawBatch = (vaoObj, bufObj, mode, arr, count) => {
        if (!arr || count <= 0) return;
        gl.bindVertexArray(vaoObj);
        gl.bindBuffer(gl.ARRAY_BUFFER, bufObj);
        gl.bufferData(gl.ARRAY_BUFFER, arr.subarray(0, count * 6), gl.STREAM_DRAW);
        gl.drawArrays(mode, 0, count);
      };
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      drawBatch(triVao, triBuf, gl.TRIANGLES, tris, triVerts);
      drawBatch(lineVao, lineBuf, gl.LINES, lines, lineVerts);
      if (addTriVerts > 0 || addLineVerts > 0) {
        gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE);
        drawBatch(triVao, triBuf, gl.TRIANGLES, addTris, addTriVerts);
        drawBatch(lineVao, lineBuf, gl.LINES, addLines, addLineVerts);
      }
      gl.bindVertexArray(null);
      gl.disable(gl.BLEND);
    },
    resize() {},
    status: () => ({ backend: 'WEBGL2_DIRECT_GPU_RESIDENT' }),
    dispose() {
      if (progTimer) clearTimeout(progTimer);
      gl.deleteVertexArray(vao);
      gl.deleteVertexArray(triVao);
      gl.deleteVertexArray(lineVao);
      gl.deleteBuffer(triBuf);
      gl.deleteBuffer(lineBuf);
      gl.deleteFramebuffer(fbo);
      gl.deleteTexture(fboTex);
      if (prog) gl.deleteProgram(prog);
      gl.deleteProgram(blitProg);
      gl.deleteProgram(geoProg);
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      gl.deleteShader(blitVs);
      gl.deleteShader(blitFs);
      gl.deleteShader(geoVs);
      gl.deleteShader(geoFs);
    }
  };
}

export function createFloorCanvas(canvas, {
  glCanvas = null,
  camera: externalCamera = null,
  autoRotate = true,
  ambientDrift = true,
  tilted = true,
  onPickCandidate,
  onPickCupolaVertex,
  inspecting = () => false,
  onCameraInteraction
} = {}) {
  const camera = externalCamera || createArcballCamera({ autoRotate, ambientDrift, tilted });
  const ctx = (canvas && typeof canvas.getContext === 'function') ? canvas.getContext('2d') : null;
  let disposed = false;

  if (!ctx) {
    return {
      paint: () => false,
      paintCameraOnly: () => false,
      camera,
      resize: () => ({ width: 0, height: 0, dpr: 1, cx: 0, cy: 0, scale: 1 }),
      setFocusMode: () => {},
      getBreathingTelemetry: () => ({ breathTime: 0, breathScale: 1, breathLiftZ: 0, cupolaDigest: null }),
      getSelectedCupolaVertex: () => null,
      clearSelectedCupolaVertex: () => {},
      status: () => ({
        overlayBackend: 'UNAVAILABLE',
        foundryBackend: 'UNAVAILABLE',
        foundryState: disposed ? 'DISPOSED' : 'UNAVAILABLE',
        foundryReady: false,
        rendererHardwareClass: 'UNAVAILABLE',
        hasDedicatedGl: false,
        underCanvasSize: 0,
        layerStatus: {
          overlay: disposed ? 'DISPOSED' : 'UNAVAILABLE',
          underlight: disposed ? 'DISPOSED' : 'UNAVAILABLE'
        },
        cameraState: camera.getState(),
        breathing: { breathTime: 0, breathScale: 1, breathLiftZ: 0, cupolaDigest: null },
        lastBeatReport: null,
        disposed
      }),
      dispose: () => { disposed = true; }
    };
  }

  const glowSprites = createGlowSpriteBank(FAIRY_COLORS, 64);
  const goldSprite = createGlowSpriteBank([[228, 182, 83]], 64)[0];

  const hasDedicatedGl = Boolean(glCanvas && glCanvas !== canvas);
  let compositeSeparatedGl = hasDedicatedGl;
  const canCreateCanvas = typeof document !== 'undefined' && typeof document.createElement === 'function';
  const underCanvas = hasDedicatedGl ? glCanvas : (canCreateCanvas ? document.createElement('canvas') : null);
  let underCache2D = canCreateCanvas ? document.createElement('canvas') : null;
  if (underCache2D) {
    underCache2D.width = 160;
    underCache2D.height = 100;
  }
  let underCacheCtx = (underCache2D && typeof underCache2D.getContext === 'function')
    ? underCache2D.getContext('2d')
    : null;
  if (!hasDedicatedGl && underCanvas) {
    underCanvas.width = 160;
    underCanvas.height = 100;
  }

  let underCacheValid = false;
  let foundry = null;
  let foundryReady = false;
  let foundryBackend = underCanvas ? 'INITIALIZING' : 'NONE_2D_ONLY';
  let foundryState = underCanvas ? 'PENDING' : 'UNAVAILABLE';
  let rendererHardwareClass = underCanvas ? 'UNKNOWN' : 'CANVAS_2D_ONLY';
  let isSoftwareRenderer = false;
  let underCanvasSize = 160;
  let lastUnderPaintTime = -999;
  let lastOpticRendered = '';
  let lastUnderCacheKey = '';
  let lastLayerStatus = {
    overlay: 'IDLE',
    underlight: underCanvas ? 'PENDING' : 'UNAVAILABLE'
  };
  let lastGlOpacity = '';
  let glMetrics = null;

  if (hasDedicatedGl && underCanvas) {
    const direct = createDirectFoundryGl(underCanvas);
    if (direct) {
      foundry = direct;
      foundryBackend = direct.backend;
      foundryState = 'READY';
      isSoftwareRenderer = direct.isSoftware;
      rendererHardwareClass = isSoftwareRenderer ? 'SOFTWARE_RASTERIZER' : 'HARDWARE_OR_NATIVE';
      compositeSeparatedGl = !isSoftwareRenderer;
      if (isSoftwareRenderer) {
        // Avoid full-viewport multi-layer WebGL2-over-Skia compositor stalls on software SwiftShader
        if (underCanvas.style) underCanvas.style.display = 'none';
        underCanvas.width = 160;
        underCanvas.height = 100;
        underCanvasSize = 160;
      } else {
        glMetrics = observeCanvasSize(underCanvas, {
          maxDpr: 2.0,
          minDpr: 0.25,
          maxPixels: 2000000,
          minWidth: 260,
          minHeight: 90,
          onResize: () => { underCacheValid = false; }
        });
        const m = glMetrics.syncNow();
        underCanvasSize = Math.max(m.backingW, m.backingH);
      }
      foundryReady = true;
    } else {
      glMetrics = observeCanvasSize(underCanvas, {
        maxDpr: 0.5,
        minDpr: 0.16,
        maxPixels: 42000,
        minWidth: 320,
        minHeight: 240,
        onResize: () => { underCacheValid = false; }
      });
      createFoundryRenderer(underCanvas, { preferGPU: true }).then((inst) => {
        if (disposed) { inst?.dispose?.(); return; }
        foundry = inst;
        const st = inst?.status?.() || {};
        foundryBackend = st.backend || 'READY';
        const hasGl = /webgl/i.test(String(foundryBackend));
        if (!hasGl || foundryBackend === 'UNAVAILABLE') {
          foundryReady = foundryBackend !== 'UNAVAILABLE';
          foundryState = foundryBackend === 'UNAVAILABLE' ? 'UNAVAILABLE' : 'READY';
          rendererHardwareClass = foundryBackend === 'UNAVAILABLE' ? 'UNAVAILABLE' : 'FALLBACK_2D';
        } else {
          foundryState = 'READY';
          rendererHardwareClass = 'FALLBACK_2D';
          foundryReady = true;
        }
        underCanvasSize = Math.max(underCanvas.width, underCanvas.height);
        underCacheValid = false;
        if (lastState && lastClockSnap) scheduleCameraPaint();
      }).catch(() => {
        if (disposed) return;
        foundryReady = false;
        foundryBackend = 'UNAVAILABLE';
        foundryState = 'UNAVAILABLE';
      });
    }
  } else if (underCanvas) {
    createFoundryRenderer(underCanvas, { preferGPU: true }).then((inst) => {
      if (disposed) { inst?.dispose?.(); return; }
      foundry = inst;
      const st = inst?.status?.() || {};
      foundryBackend = st.backend || 'READY';
      if (foundryBackend === 'UNAVAILABLE') {
        foundryReady = false;
        foundryState = 'UNAVAILABLE';
        rendererHardwareClass = 'UNAVAILABLE';
        return;
      }
      let gl = null;
      if (/webgl/i.test(String(foundryBackend)) && typeof underCanvas.getContext === 'function') {
        try {
          gl = underCanvas.getContext('webgl2') || underCanvas.getContext('webgl');
        } catch {
          gl = null;
        }
      }
      isSoftwareRenderer = detectSoftwareRasterizer(gl);
      rendererHardwareClass = /webgl/i.test(String(foundryBackend))
        ? (isSoftwareRenderer ? 'SOFTWARE_RASTERIZER' : 'HARDWARE_OR_NATIVE')
        : 'FALLBACK_2D';
      underCanvasSize = isSoftwareRenderer ? 144 : 192;
      underCanvas.width = underCanvasSize;
      underCanvas.height = underCanvasSize;
      if (underCache2D) {
        underCache2D.width = underCanvasSize;
        underCache2D.height = underCanvasSize;
      }
      foundry.resize?.(underCanvasSize, underCanvasSize);
      underCacheValid = false;
      foundryReady = true;
      foundryState = 'READY';
      if (lastState && lastClockSnap) scheduleCameraPaint();
    }).catch(() => {
      if (disposed) return;
      foundryReady = false;
      foundryBackend = 'UNAVAILABLE';
      foundryState = 'UNAVAILABLE';
    });
  }

  const fairies = Array.from({ length: 48 }, (_, i) => {
    const phi = 1.6180339887;
    return {
      r: 2.2 + ((i * phi) % 1) * 9.8,
      ang0: i * 2.399963,
      speed: (i % 2 === 0 ? 1 : -1) * (0.18 + ((i * 0.37) % 0.45)),
      zBase: 0.4 + ((i * 0.618) % 1) * 4.8,
      bobFreq: 1.2 + (i % 7) * 0.35,
      phase: i * 1.13,
      size: 1.5 + (i % 4) * 0.78,
      spriteIdx: i % FAIRY_COLORS.length
    };
  });

  const comet = [];
  let lastState = null;
  let lastClockSnap = null;
  let lastFloor = null;
  let lastCupola = null;
  let cachedCupolaDigest = '';
  let cachedCupolaOrder = { beamKeys: [], faces: [], edges: [] };
  let shadowFloor = null, lostKeys;
  let lastProjMap = new Map();
  let lastCupolaProj = new Map();
  let hoveredKey = null;
  let hoveredCupolaKey = null;
  let selectedCupolaKey = null;
  let lastBeatReport = null;
  let lastBeatTime = -999;
  let lastAmbientT = null;
  let breathTime = 0;
  let lastBreathTelemetry = { breathTime: 0, breathScale: 1, breathLiftZ: 0, cupolaDigest: null };
  let cachedSwarm = [];
  let lastSwarmTime = -999;
  const glTris = new FloatVertexStream(8192);
  const glLines = new FloatVertexStream(4096);
  const glAddTris = new FloatVertexStream(2048);
  const glAddLines = new FloatVertexStream(4096);
  const bucketRgbaScratch = new Float32Array(24 * 4);
  const edgeRgbaScratch = new Float32Array(4);

  function ensureCupolaOrder(cup) {
    if (!cup) { cachedCupolaDigest = ''; cachedCupolaOrder = { beamKeys: [], faces: [], edges: [] }; return cachedCupolaOrder; }
    if (cup.digest === cachedCupolaDigest) return cachedCupolaOrder;
    cachedCupolaDigest = cup.digest;
    const vDist = (k) => {
      const v = cup.vertices.get(k);
      return v ? (v.x * v.x + v.y * v.y + v.z * v.z) : 999;
    };
    const beamKeys = cup.keys.slice().sort((a, b) => vDist(a) - vDist(b));
    // Deterministically spaced radial selection of up to 10 anchor tethers without index-modulus jumps
    const stepB = Math.max(1, Math.floor(beamKeys.length / 10));
    const stableBeams = [];
    for (let i = 0; i < beamKeys.length && stableBeams.length < 10; i += stepB) stableBeams.push(beamKeys[i]);

    const faces = cup.faces.slice().sort((fa, fb) => {
      const va = cup.vertices.get(fa.k0), vb = cup.vertices.get(fb.k0);
      const da = va ? (va.x * va.x + va.y * va.y + va.z * va.z) : 999;
      const db = vb ? (vb.x * vb.x + vb.y * vb.y + vb.z * vb.z) : 999;
      return da - db;
    });
    const edges = cup.edges.slice().sort((ea, eb) => {
      const va = cup.vertices.get(ea.a), vb = cup.vertices.get(eb.a);
      const da = va ? (va.x * va.x + va.y * va.y + va.z * va.z) : 999;
      const db = vb ? (vb.x * vb.x + vb.y * vb.y + vb.z * vb.z) : 999;
      return da - db;
    });
    cachedCupolaOrder = { beamKeys: stableBeams, faces, edges };
    return cachedCupolaOrder;
  }

  // Cached stage layout from ResizeObserver (zero per-frame getBoundingClientRect!)
  let canvasLeft = 0;
  let canvasTop = 0;
  let layout = { width: 960, height: 680, dpr: 1, cx: 480, cy: 360, scale: 28 };
  const stageMetrics = observeCanvasSize(canvas, {
    maxDpr: 2,
    maxPixels: 1250000,
    minWidth: 260,
    minHeight: 90,
    onResize: () => {
      try {
        const rect = canvas.getBoundingClientRect();
        canvasLeft = rect.left;
        canvasTop = rect.top;
      } catch {}
      if (lastState && lastClockSnap) scheduleCameraPaint();
    }
  });

  function refreshOffsetRect() {
    try {
      const rect = canvas.getBoundingClientRect();
      canvasLeft = rect.left;
      canvasTop = rect.top;
    } catch {}
  }

  let camRafId = null;
  let lastCamStepTs = 0;

  function scheduleCameraPaint() {
    if (disposed || !lastState || !lastClockSnap) return;
    if (typeof requestAnimationFrame !== 'function') {
      paint(lastState, lastClockSnap, { cameraOnly: true });
      return;
    }
    if (camRafId !== null) return;
    camRafId = requestAnimationFrame(() => {
      camRafId = null;
      if (!disposed && lastState && lastClockSnap) paint(lastState, lastClockSnap, { cameraOnly: true });
    });
  }

  function resize(floorRadius = 11) {
    const m = stageMetrics.get();
    const vp = normalizeViewport({
      width: m.width,
      height: m.height,
      dpr: m.dpr,
      maxDpr: 2,
      maxPixels: 2000000
    });
    const bw = Math.round(vp.width * vp.dpr);
    const bh = Math.round(vp.height * vp.dpr);
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
    }
    const r = Math.min(vp.width, vp.height) * 0.44 * camera.zoom;
    const minD = Math.min(vp.width, vp.height);
    layout = {
      width: vp.width,
      height: vp.height,
      dpr: vp.dpr,
      cx: vp.width * 0.5 + camera.panX * minD,
      cy: vp.height * 0.54 + camera.panY * minD,
      scale: r / floorRadius
    };
    return layout;
  }

  const budgets = {
    stage: { FULL: [260, 540], FLUID: [140, 300], CALM: [110, 200] },
    focus: { FULL: [Infinity, Infinity], FLUID: [240, 520], CALM: [125, 240] }
  };
  function pace(state) {
    const tier = resolveEffectiveTier(state, state.clock.snapshot());
    const [faces, edges] = budgets[state.cupolaFocus ? 'focus' : 'stage'][tier];
    const dome = state.layers.cupola6d && state.cupola;
    return { tier, faces: dome ? Math.min(dome.faces.length, faces) : 0, edges: dome ? Math.min(dome.edges.length, edges) : 0 };
  }

  function resolveEffectiveTier(state, clockSnap) {
    if (state?.clock?.reducedMotion || clockSnap?.reduced_motion) return 'CALM';
    const pref = state?.performanceTier || 'AUTO';
    if (pref === 'FULL' || pref === 'FLUID' || pref === 'CALM') return pref;
    return isSoftwareRenderer ? 'FLUID' : 'FULL';
  }

  function nearestFloorCandidate(sx, sy) {
    if (!lastFloor) return null;
    let best = null, bestD2 = 18 * 18;
    for (const [k, pt] of lastProjMap) {
      const dx = pt.x - sx, dy = pt.y - sy;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestD2) { bestD2 = d2; best = k; }
    }
    return best !== null
      ? (lastFloor.vertices.get(best) || lastFloor.phantoms.find((c) => c.key === best) || lastFloor.ties.find((c) => c.key === best))
      : null;
  }

  function nearestCupolaCandidate(sx, sy, radius = 17) {
    if (!lastCupola || lastCupolaProj.size === 0) return null;
    let best = null, bestScore = Infinity;
    const r2 = radius * radius;
    for (const [k, pt] of lastCupolaProj) {
      const dx = pt.x - sx, dy = pt.y - sy;
      const d2 = dx * dx + dy * dy;
      if (d2 < r2) {
        // Favor closer front hemisphere nodes slightly on overlaps
        const score = d2 + Math.max(-25, Math.min(40, pt.z * 2.2));
        if (score < bestScore) { bestScore = score; best = k; }
      }
    }
    return best !== null ? (lastCupola.vertices.get(best) || null) : null;
  }

  function pickAtClient(clientX, clientY) {
    if (clientX === null || clientX === undefined) return { kind: null, item: null };
    refreshOffsetRect();
    const sx = clientX - canvasLeft;
    const sy = clientY - canvasTop;
    const inFocus = Boolean(lastState?.cupolaFocus);
    if (inFocus) {
      const cv = nearestCupolaCandidate(sx, sy, 26);
      return cv ? { kind: 'cupola', item: cv } : { kind: null, item: null };
    }
    if (inspecting()) {
      const point = nearestCupolaCandidate(sx, sy, 15);
      if (point) return { kind: 'cupola', item: point };
    }
    const fv = nearestFloorCandidate(sx, sy);
    if (fv) return { kind: 'floor', item: fv };
    const cv = nearestCupolaCandidate(sx, sy, 17);
    if (cv) return { kind: 'cupola', item: cv };
    return { kind: null, item: null };
  }

  canvas.tabIndex = 0;
  if (canvas.style) canvas.style.cursor = 'grab';
  const detachInput = attachCameraInput(canvas, camera, {
    is3DEnabled: () => Boolean(lastState?.layers?.tilt3d),
    isFrozen: () => Boolean(lastClockSnap?.ambient_frozen),
    onCameraChange: () => {
      scheduleCameraPaint();
      if (typeof onCameraInteraction === 'function') onCameraInteraction(camera.getState());
    },
    onPickCandidate: (cx, cy) => {
      const hit = pickAtClient(cx, cy);
      if (hit.kind === 'cupola' && hit.item) {
        selectedCupolaKey = hit.item.key;
        if (typeof onPickCupolaVertex === 'function') onPickCupolaVertex(hit.item);
        scheduleCameraPaint();
      } else if (hit.kind === 'floor' && hit.item && typeof onPickCandidate === 'function') {
        onPickCandidate(hit.item);
      }
    },
    onDoubleClick: () => {
      if (lastState?.cupolaFocus) {
        camera.animateTo({ panX: 0, panY: 0, zoom: 1.55, pivotZ: CUP_Z, durationSec: 0.34 });
      } else {
        camera.recenter({ zoom: 1.0, durationSec: 0.32 });
      }
      scheduleCameraPaint();
      if (typeof onCameraInteraction === 'function') onCameraInteraction(camera.getState());
    },
    onHover: (cx, cy) => {
      const hit = pickAtClient(cx, cy);
      const nextFloorKey = hit.kind === 'floor' ? hit.item.key : null;
      const nextCupKey = hit.kind === 'cupola' ? hit.item.key : null;
      if (nextFloorKey !== hoveredKey || nextCupKey !== hoveredCupolaKey) {
        hoveredKey = nextFloorKey;
        hoveredCupolaKey = nextCupKey;
        if (canvas.style) canvas.style.cursor = hit.item ? 'pointer' : 'grab';
        scheduleCameraPaint();
      }
    },
    onPointerTrail: (cx, cy, ev) => {
      const sx = typeof ev?.offsetX === 'number' && ev.target === canvas ? ev.offsetX : (cx - canvasLeft);
      const sy = typeof ev?.offsetY === 'number' && ev.target === canvas ? ev.offsetY : (cy - canvasTop);
      comet.push({
        x: sx, y: sy,
        vx: (Math.random() - 0.5) * 1.2, vy: -0.5 - Math.random() * 1.0,
        life: 1.0, spriteIdx: Math.floor(Math.random() * glowSprites.length)
      });
      if (comet.length > 26) comet.shift();
    }
  });

  function setFocusMode(enabled, { durationSec = 0.44 } = {}) {
    const on = Boolean(enabled);
    if (on) {
      camera.setAuto(false);
      camera.animateTo({
        pivotZ: CUP_Z,
        zoom: Math.max(camera.zoom, 1.55),
        panX: 0,
        panY: 0,
        autoRotate: false,
        durationSec
      });
    } else {
      camera.animateTo({
        pivotZ: 0,
        zoom: 1.0,
        panX: 0,
        panY: 0,
        durationSec
      });
    }
    scheduleCameraPaint();
  }

  // Use the same projections and ambient clock as the floor. A replay never
  // visits the solver or edits the mathematical route.
  let entrance = null;
  const silver = createGlowSpriteBank([[184,201,255]],64)[0];
  function illuminate(state) {
    const snap = state.clock.snapshot();
    entrance = snap.ambient_frozen ? null : { floor: state.floor, start: snap.domains.ambient,
      duration: state.burstPlayback.active ? 0.88 : 2.35 };
  }

  function paint(state, clockSnap, { cameraOnly = false } = {}) {
    if (disposed || !ctx) return false;
    // The host-clock paint incorporates pending pointer/resize camera state.
    // Avoid a second full raster in the same animation-frame batch.
    if(!cameraOnly && camRafId!==null){cancelAnimationFrame(camRafId);camRafId=null;}
    lastState = state;
    lastClockSnap = clockSnap;
    const floor = state.floor;
    lastFloor = floor;
    lastCupola = state.cupola || null;

    const nowMs = performance.now();
    const realDt = lastCamStepTs ? Math.max(0, Math.min(0.08, (nowMs - lastCamStepTs) / 1000)) : 0;
    lastCamStepTs = nowMs;

    const { width: W, height: H, dpr, cx, cy, scale } = resize(floor.radius);
    const t = clockSnap.domains.ambient;
    const [sigX, sigY] = TG.sigmaActual(state.sigma);
    const rave = state.register === 'WILD_RAVE';
    const vellum = state.register === 'VELLUM_FOLIO';
    const is3d = Boolean(state.layers.tilt3d);
    const inFocus = Boolean(state.cupolaFocus);
    const tier = resolveEffectiveTier(state, clockSnap);

    // Advance monotonic breathing clock & camera state without phase jumps or cross-talk (`TSFT-24`)
    if (!cameraOnly) {
      const dt = (lastAmbientT === null || clockSnap.ambient_frozen)
        ? 0
        : Math.max(0, Math.min(0.1, t - lastAmbientT));
      lastAmbientT = t;
      if (!clockSnap.ambient_frozen && dt > 0) {
        breathTime += dt;
        if (is3d) camera.step(dt);
      }
    } else if (is3d) {
      camera.step(realDt || 0.016);
    }

    const M = camera.matrix();
    const fov = 36;
    const stageCy = cy;
    const pivotZ = is3d ? camera.pivotZ : 0;

    function project3D(wx, wy, wz = 0) {
      if (!is3d) return { x: cx + wx * scale, y: stageCy - wy * scale, z: wz, s: 1 };
      const vz = wz - pivotZ;
      const rx = M[0] * wx + M[1] * wy + M[2] * vz;
      const ry = M[3] * wx + M[4] * wy + M[5] * vz;
      const rz = M[6] * wx + M[7] * wy + M[8] * vz;
      const persp = fov / Math.max(8, fov + rz * 0.52);
      return {
        x: cx + rx * scale * persp,
        y: stageCy - ry * scale * persp,
        z: rz,
        s: persp
      };
    }

    const isImpossibleInclude = floor.tieMode === 'INCLUDE_ALL' && floor.stats.ties > 0;
    const isImpossibleExclude = floor.tieMode === 'EXCLUDE_ALL' && floor.stats.ties > 0;

    // 1. GPU-resident WebGL2 underlight (dedicated layer on GPU; low-rate cached underlay on SwiftShader)
    // Invalidate cache explicitly on optical parameter, sigma, register, floor digest, or surface changes (`R4-01`).
    const desiredOptic = state.layers.underlightOptic || 'GRADIENT_CAUSTIC';
    if (!state.layers.underlight) {
      underCacheValid = false;
      lastUnderCacheKey = '';
      if (underCacheCtx && underCache2D) underCacheCtx.clearRect(0, 0, underCache2D.width, underCache2D.height);
      lastLayerStatus.underlight = 'DISABLED';
    } else if (foundry && foundryReady) {
      const refreshInterval = tier === 'CALM' ? 0.55 : (isSoftwareRenderer ? 0.45 : 0.05);
      const buildUnderKey = () => `${desiredOptic}|${state.register || ''}|${sigX.toFixed(6)},${sigY.toFixed(6)}|${floor.digest || ''}|${underCanvas?.width || 0}x${underCanvas?.height || 0}`;
      const underKey = buildUnderKey();
      const explicitOpticalChanged = !underCacheValid || underKey !== lastUnderCacheKey;
      if (explicitOpticalChanged || (!cameraOnly && !clockSnap.ambient_frozen && Math.abs(t - lastUnderPaintTime) >= refreshInterval)) {
        let paintedUnder = false;
        try {
          paintedUnder = foundry.paint({
            optic: desiredOptic,
            model: {
              gain: (rave ? 0.88 : 0.68) + 0.14 * Math.min(1, Math.hypot(sigX, sigY)),
              witness: rave ? 0.88 : 0.72,
              voltage: rave ? 0.95 : 0.82,
              twist: 0.35 + 0.35 * Math.sin(t * 0.28 + Math.atan2(sigY, sigX))
            },
            pointer: { x: sigX * 0.75, y: sigY * 0.75 },
            time: t * (rave ? 1.15 : 0.65)
          });
        } catch {
          paintedUnder = false;
          foundryReady = false;
          foundryBackend = 'UNAVAILABLE';
          foundryState = 'UNAVAILABLE';
          rendererHardwareClass = 'CANVAS_2D_ONLY';
          if (typeof foundry?.dispose === 'function') {
            try { foundry.dispose(); } catch {}
          }
          foundry = null;
        }
        if (paintedUnder !== false && foundry) {
          lastUnderPaintTime = t;
          lastOpticRendered = desiredOptic;
          lastUnderCacheKey = buildUnderKey();
          if (!compositeSeparatedGl && underCacheCtx) {
            underCacheCtx.clearRect(0, 0, underCache2D.width, underCache2D.height);
            underCacheCtx.drawImage(underCanvas, 0, 0, underCache2D.width, underCache2D.height);
          }
          underCacheValid = true;
          lastLayerStatus.underlight = /webgl/i.test(String(foundryBackend)) ? 'PAINTED_WEBGL' : 'PAINTED_CPU_FALLBACK';
        } else {
          underCacheValid = false;
          lastUnderCacheKey = '';
          if (underCacheCtx && underCache2D) underCacheCtx.clearRect(0, 0, underCache2D.width, underCache2D.height);
          lastLayerStatus.underlight = 'UNAVAILABLE';
        }
      } else {
        lastLayerStatus.underlight = 'CACHE_HIT';
      }
    } else {
      if (!underCacheValid && underCacheCtx && underCache2D) {
        underCacheCtx.clearRect(0, 0, underCache2D.width, underCache2D.height);
      }
      lastLayerStatus.underlight = foundryState === 'PENDING' ? 'PENDING' : 'UNAVAILABLE';
    }
    const useGlScene = Boolean(compositeSeparatedGl && foundry && foundry.drawScene);
    if (useGlScene) {
      glTris.reset();
      glLines.reset();
      glAddTris.reset();
      glAddLines.reset();
      if (lastGlOpacity !== '1') {
        lastGlOpacity = '1';
        if (underCanvas?.style) underCanvas.style.opacity = '1';
      }
    } else if (compositeSeparatedGl) {
      const nextOp = !state.layers.underlight
        ? '0'
        : (inFocus ? '0.18' : (vellum ? '0.18' : (rave ? (isImpossibleExclude ? '0.78' : '0.52') : (isImpossibleExclude ? '0.19' : '0.065'))));
      if (nextOp !== lastGlOpacity) {
        lastGlOpacity = nextOp;
        if (underCanvas?.style) underCanvas.style.opacity = nextOp;
      }
    }

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 2. Stage Backdrop (rendered in WebGL2 scene pass when useGlScene is active; 2D fallback otherwise)
    if (useGlScene) {
      ctx.clearRect(0, 0, W, H);
    } else if (compositeSeparatedGl) {
      ctx.clearRect(0, 0, W, H);
      if (vellum) {
        ctx.fillStyle = state.layers.underlight ? 'rgba(244, 239, 229, 0.82)' : '#f4efe5';
        ctx.fillRect(0, 0, W, H);
      } else if (inFocus) {
        ctx.fillStyle = 'rgba(4, 6, 13, 0.56)';
        ctx.fillRect(0, 0, W, H);
      } else if (!state.layers.underlight) {
        ctx.fillStyle = rave ? '#070816' : '#0a0e16';
        ctx.fillRect(0, 0, W, H);
      }
    } else {
      ctx.fillStyle = vellum ? '#f4efe5' : (rave ? '#070816' : '#0a0e16');
      ctx.fillRect(0, 0, W, H);
      if (state.layers.underlight && underCacheValid && underCache2D) {
        ctx.save();
        ctx.beginPath();
        for (let i = 0; i <= 32; i++) {
          const a = (i / 32) * Math.PI * 2;
          const p = project3D(Math.cos(a) * (floor.radius + 0.18), Math.sin(a) * (floor.radius + 0.18), -0.35);
          if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
        }
        ctx.closePath();
        ctx.clip();
        const diskR = floor.radius * scale;
        ctx.globalAlpha = vellum ? 0.22 : (inFocus ? 0.20 : (rave ? (isImpossibleExclude ? .8 : .62) : (isImpossibleExclude ? .19 : .065)));
        if (rave) ctx.globalCompositeOperation = 'screen';
        ctx.drawImage(underCache2D, cx - diskR * 1.12, stageCy - diskR * 1.04, diskR * 2.24, diskR * 2.08);
        ctx.restore();
      }
    }

    const floorFade = inFocus ? 0.24 : 1.0;

    // 3. Engraved Astrolabe Ring projected with shared quaternion
    ctx.save();
    ctx.globalAlpha = floorFade;
    for (const rOff of [0.18, 0.72]) {
      ctx.beginPath();
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        const p = project3D(Math.cos(a) * (floor.radius + rOff), Math.sin(a) * (floor.radius + rOff), 0);
        if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
      }
      ctx.closePath();
      ctx.strokeStyle = rave
        ? (rOff < 0.4 ? 'rgba(0, 245, 212, 0.44)' : 'rgba(255, 61, 154, 0.26)')
        : (vellum ? 'rgba(26, 37, 56, 0.22)' : 'rgba(224, 179, 84, 0.26)');
      ctx.lineWidth = rOff < 0.4 ? 1.25 : 0.8;
      ctx.stroke();
    }
    ctx.beginPath();
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      const major = i % 4 === 0;
      const p0 = project3D(Math.cos(a) * (floor.radius + 0.18), Math.sin(a) * (floor.radius + 0.18), 0);
      const p1 = project3D(Math.cos(a) * (floor.radius + (major ? 0.95 : 0.55)), Math.sin(a) * (floor.radius + (major ? 0.95 : 0.55)), 0);
      ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y);
    }
    ctx.strokeStyle = rave ? 'rgba(255, 224, 102, 0.42)' : 'rgba(224, 179, 84, 0.3)';
    ctx.lineWidth = 0.85;
    ctx.stroke();
    ctx.restore();

    // 4. Precompute 3D levitating elevation & screen projection for every exact Z[tau] vertex
    const verts = floor.vertices;
    lastProjMap = new Map();
    const waveZ = (c) => {
      if (!is3d) return 0;
      const rad = Math.hypot(c.x, c.y);
      const ang = Math.atan2(c.y, c.x);
      const d3Wave = Math.cos(rad * 0.55 - t * (rave ? 2.2 : 0.85)) * 0.40;
      const phiWave = Math.sin(5 * ang + t * (rave ? 1.3 : 0.5) + c.k * 0.8) * 0.26;
      const layerLift = (c.k - 2.5) * 0.17;
      return (rave ? 1.0 : 0.55) * (d3Wave + phiWave + layerLift);
    };
    for (const c of verts.values()) lastProjMap.set(c.key, project3D(c.x, c.y, waveZ(c)));
    for (const c of floor.phantoms) if (!lastProjMap.has(c.key)) lastProjMap.set(c.key, project3D(c.x, c.y, waveZ(c)));
    for (const c of floor.ties) if (!lastProjMap.has(c.key)) lastProjMap.set(c.key, project3D(c.x, c.y, waveZ(c)));

    // 5. Quantized-Bucket Batched 3D Exact Penrose P3 Rhombi (GPU WebGL2 geometry or Canvas2D fallback)
    const bucketCount = tier === 'CALM' ? 5 : (tier === 'FLUID' ? 6 : 12);
    const sheenPhase = rave ? t*.85 : vellum ? t*.12 : t*.36 + (is3d ? Math.atan2(M[3], M[0]) : 0);
    const rhombi = floor.rhombi;

    if (useGlScene) {
      for (let g = 0; g < 2; g++) {
        const isThick = g === 0;
        const baseSlot = g * 12;
        for (let b = 0; b < bucketCount; b++) {
          const sheen = (b + 0.5) / bucketCount;
          const off = (baseSlot + b) * 4;
          if (rave) {
            if (isImpossibleInclude) {
              hslToRgba(350 + sheen * 24, 90, 40 + sheen * 18, 0.34 * floorFade, bucketRgbaScratch, off);
            } else {
              const hue = (isThick ? 285 : 185) + sheen * 54 + Math.sin(t * 0.5 + b) * 18;
              hslToRgba(hue, isThick ? 68 : 60, 13 + sheen * 15, (isImpossibleExclude ? 0.7 : 0.55) * floorFade, bucketRgbaScratch, off);
            }
          } else if (!vellum) {
            const band = sheen ** 4;
            hslToRgba(213 + 52 * band + (isThick ? 0 : 12), 48, 4 + 28 * band,
              (isImpossibleInclude ? .67 : .9) * floorFade, bucketRgbaScratch, off);
          } else {
            bucketRgbaScratch[off] = (isThick ? 248 : 226) / 255;
            bucketRgbaScratch[off + 1] = (isThick ? 243 : 216) / 255;
            bucketRgbaScratch[off + 2] = (isThick ? 232 : 197) / 255;
            bucketRgbaScratch[off + 3] = ((isThick ? 0.78 : 0.74) + sheen * 0.1) * floorFade;
          }
        }
      }
      for (let idx = 0; idx < rhombi.length; idx++) {
        const r = rhombi[idx];
        const p0 = lastProjMap.get(r.key), p1 = lastProjMap.get(r.k1), p2 = lastProjMap.get(r.k3), p3 = lastProjMap.get(r.k2);
        if (!p0 || !p1 || !p2 || !p3) continue;
        const facetAngle = (r.i + r.j) * 0.6283 + (r.thick ? 0 : 0.5);
        const sheen = 0.5 + 0.5 * Math.cos(facetAngle - sheenPhase);
        const bIdx = Math.min(bucketCount - 1, Math.max(0, Math.floor(sheen * bucketCount)));
        const off = ((r.thick ? 0 : 12) + bIdx) * 4;
        glTris.pushQuad(
          p0, p1, p2, p3,
          bucketRgbaScratch[off], bucketRgbaScratch[off + 1], bucketRgbaScratch[off + 2], bucketRgbaScratch[off + 3]
        );
      }
      if (rave) {
        if (isImpossibleInclude) hslToRgba(27, 100, 68, 0.78 * floorFade, edgeRgbaScratch, 0);
        else hslToRgba(235, 95, 66, 0.52 * floorFade, edgeRgbaScratch, 0);
      } else if (!vellum) {
        hslToRgba(isImpossibleInclude ? 261 : 219, 54, 78, .53 * floorFade, edgeRgbaScratch, 0);
      } else {
        if (isImpossibleInclude) {
          edgeRgbaScratch[0] = 148 / 255; edgeRgbaScratch[1] = 48 / 255; edgeRgbaScratch[2] = 34 / 255; edgeRgbaScratch[3] = 0.56 * floorFade;
        } else {
          edgeRgbaScratch[0] = 26 / 255; edgeRgbaScratch[1] = 37 / 255; edgeRgbaScratch[2] = 56 / 255; edgeRgbaScratch[3] = 0.55 * floorFade;
        }
      }
      const er = edgeRgbaScratch[0], eg = edgeRgbaScratch[1], eb = edgeRgbaScratch[2], ea = edgeRgbaScratch[3];
      for (let i = 0; i < floor.edges.length; i++) {
        const e = floor.edges[i];
        const a = lastProjMap.get(e.a), b = lastProjMap.get(e.b);
        if (!a || !b) continue;
        glLines.pushLine(a, b, er, eg, eb, ea);
      }
    } else {
      const thickBuckets = Array.from({ length: bucketCount }, () => []);
      const thinBuckets = Array.from({ length: bucketCount }, () => []);
      for (let idx = 0; idx < rhombi.length; idx++) {
        const r = rhombi[idx];
        const p0 = lastProjMap.get(r.key), p1 = lastProjMap.get(r.k1), p2 = lastProjMap.get(r.k3), p3 = lastProjMap.get(r.k2);
        if (!p0 || !p1 || !p2 || !p3) continue;
        const facetAngle = (r.i + r.j) * 0.6283 + (r.thick ? 0 : 0.5);
        const sheen = 0.5 + 0.5 * Math.cos(facetAngle - sheenPhase);
        const bIdx = Math.min(bucketCount - 1, Math.max(0, Math.floor(sheen * bucketCount)));
        (r.thick ? thickBuckets : thinBuckets)[bIdx].push(p0, p1, p2, p3);
      }

      ctx.save();
      ctx.globalAlpha = floorFade;
      ctx.lineJoin = 'bevel';
      ctx.lineWidth = 0.9;
      for (const [isThick, groups] of [[true, thickBuckets], [false, thinBuckets]]) {
        for (let b = 0; b < bucketCount; b++) {
          const pts = groups[b];
          if (pts.length === 0) continue;
          const sheen = (b + 0.5) / bucketCount;
          ctx.beginPath();
          for (let i = 0; i < pts.length; i += 4) {
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
            ctx.lineTo(pts[i + 2].x, pts[i + 2].y);
            ctx.lineTo(pts[i + 3].x, pts[i + 3].y);
            ctx.closePath();
          }
          if (rave) {
            if (isImpossibleInclude) {
              ctx.fillStyle = `hsla(${350 + sheen * 24}, 90%, ${40 + sheen * 18}%, 0.34)`;
              ctx.strokeStyle = `hsla(${15 + sheen * 28}, 100%, 68%, 0.78)`;
            } else {
              const hue = (isThick ? 285 : 185) + sheen * 54 + Math.sin(t * 0.5 + b) * 18;
              ctx.fillStyle = `hsla(${hue % 360}, ${isThick ? 68 : 60}%, ${13 + sheen * 15}%, ${isImpossibleExclude ? 0.7 : 0.55})`;
              ctx.strokeStyle = `hsla(${(hue + 35) % 360}, 95%, ${56 + sheen * 20}%, ${(0.36 + sheen * 0.42).toFixed(2)})`;
            }
          } else if (!vellum) {
            const band = sheen ** 4;
            ctx.fillStyle = `hsla(${213 + 52*band + (isThick ? 0 : 12)},48%,${4+28*band}%,.9)`;
            ctx.strokeStyle = '#c5cfdf';
          } else {
            ctx.fillStyle = isThick ? `rgba(248, 243, 232, ${(0.78 + sheen * 0.1).toFixed(2)})` : `rgba(226, 216, 197, ${(0.74 + sheen * 0.1).toFixed(2)})`;
            ctx.strokeStyle = isImpossibleInclude ? 'rgba(148, 48, 34, 0.56)' : 'rgba(26, 37, 56, 0.55)';
          }
          ctx.fill();
        }
      }
      ctx.beginPath();
      for (let i = 0; i < floor.edges.length; i++) {
        const e = floor.edges[i];
        const a = lastProjMap.get(e.a), b = lastProjMap.get(e.b);
        if (!a || !b) continue;
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
      }
      ctx.strokeStyle = rave
        ? (isImpossibleInclude ? 'hsla(27, 100%, 68%, 0.78)' : 'hsla(235, 95%, 66%, 0.52)')
        : (!vellum
          ? (isImpossibleInclude ? 'rgba(184, 159, 242, 0.67)' : 'rgba(180, 200, 244, 0.54)')
          : (isImpossibleInclude ? 'rgba(148, 48, 34, 0.56)' : 'rgba(26, 37, 56, 0.55)'));
      ctx.stroke();
      ctx.restore();
    }

    // 6. Batched Molten Kintsugi Flip Scars
    if (state.layers.scars && state.edgeScars.size > 0) {
      ctx.save();
      ctx.globalAlpha = floorFade;
      ctx.lineCap = 'round';
      if (rave) ctx.globalCompositeOperation = 'lighter';
      ctx.beginPath();
      const hotSegs = [];
      for (const e of floor.edges) {
        const hits = state.edgeScars.get(e.ek);
        if (!hits) continue;
        const a = lastProjMap.get(e.a), b = lastProjMap.get(e.b);
        if (!a || !b) continue;
        if (rave && hits >= 3) hotSegs.push([a, b]);
        else { ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); }
      }
      ctx.strokeStyle = rave ? 'rgba(0, 245, 212, 0.62)' : (vellum ? 'rgba(35, 114, 126, 0.72)' : 'rgba(224, 190, 126, 0.64)');
      ctx.lineWidth = rave ? 2.1 : vellum ? 1.7 : 1.05;
      ctx.stroke();
      if (hotSegs.length) {
        ctx.beginPath();
        for (const [a, b] of hotSegs) { ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); }
        ctx.strokeStyle = 'rgba(255, 61, 154, 0.84)';
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }
      ctx.restore();
    }

    // A moving front traces real edges. Supernova catches only SAT-confirmed
    // overlaps. Abyss lifts pigment from the rejected boundary candidates.
    if (clockSnap.ambient_frozen || entrance?.floor !== floor) entrance = null;
    const phase = entrance ? (t - entrance.start) / entrance.duration : 1;
    if (phase >= 1) entrance = null;
    if (entrance || (state.loopPlayback?.active && !clockSnap.ambient_frozen)) {
      const loop = !entrance;
      const u = loop ? state.loopPlayback.progress : phase;
      const fade = loop ? 1 : Math.min(1, (1-u)*5);
      const inward = isImpossibleExclude && !loop;
      const front = (inward ? 1-u : u) * 1.25 - 0.09;
      const ink = vellum ? (inward ? '#562c49' : '#174762') : rave ? '#27ffef' : '#729aff';
      const flash = vellum ? '#b45b1b' : rave ? '#ff835c' : '#d5c0ff';
      ctx.save();
      if (!vellum) ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (let pass=0; pass<2; pass++) {
        ctx.beginPath();
        for (const e of floor.edges) {
          if (loop && (!state.layers.scars || !state.edgeScars.has(e.ek))) continue;
          const c = verts.get(e.a);
          const d = loop ? (Math.atan2(c.y,c.x)+Math.PI)/(2*Math.PI) : Math.hypot(c.x,c.y)/floor.radius;
          if (Math.abs(d - front) > (pass ? .055 : .15)) continue;
          const a = lastProjMap.get(e.a), b = lastProjMap.get(e.b);
          ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y);
        }
        ctx.lineWidth = pass ? 1.65 : 5;
        ctx.strokeStyle = pass ? (vellum ? '#d59a27' : '#ffe8af') : (isImpossibleInclude ? flash : ink);
        ctx.globalAlpha = fade * (pass ? .94 : .42);
        ctx.stroke();
      }
      if (isImpossibleInclude && !loop) {
        ctx.fillStyle = flash;
        ctx.beginPath();
        for (const i of state.integrity.overlapTiles || []) {
          const r = rhombi[i], c = verts.get(r.key);
          if (Math.abs(Math.hypot(c.x,c.y)/floor.radius - front) > .21) continue;
          const a = lastProjMap.get(r.key), b = lastProjMap.get(r.k3);
          const x = (a.x+b.x)/2, y = (a.y+b.y)/2;
          ctx.moveTo(x+3,y); ctx.arc(x,y,3,0,Math.PI*2);
        }
        ctx.globalAlpha = .85*fade;
        ctx.fill();
      }
      if (!loop) for (const c of floor.ties) {
        const d = Math.hypot(c.x,c.y)/floor.radius;
        const strength = 1 - Math.abs(d-front)*3.5;
        if (strength <= 0 || (!inward && !verts.has(c.key))) continue;
        const p = inward ? project3D(c.x*(1-u*.55), c.y*(1-u*.55), 4*u) : lastProjMap.get(c.key);
        drawGlowSprite(ctx, rave ? glowSprites[isImpossibleInclude ? 1 : 0] : vellum ? goldSprite : silver,
          p.x,p.y,8+strength*14,strength*fade);
        ctx.globalAlpha = strength*fade;
        ctx.fillStyle = vellum ? ink : '#fff9de';
        ctx.fillRect(p.x-1,p.y-1,2.4,3.4);
      }
      ctx.restore();
    }

    // 7. Expanding Flip Shockwave Rings
    if (!clockSnap.ambient_frozen && state.shockwaves.length > 0) {
      ctx.save();
      if (!vellum) ctx.globalCompositeOperation = 'lighter';
      for (let i = state.shockwaves.length - 1; i >= 0; i--) {
        const sw = state.shockwaves[i];
        const age = t - sw.bornAt;
        if (age < 0 || age > 1.6) continue;
        const frac = age / 1.6;
        const p = project3D(sw.x, sw.y, 0.35 + frac * 1.4);
        const rad = (8 + frac * 54) * p.s;
        ctx.strokeStyle = rave ? sw.color : vellum ? '#a1671b' : '#b1c9ff';
        ctx.globalAlpha = (1 - frac) * 0.82 * floorFade;
        ctx.lineWidth = 2.0 * (1 - frac * 0.6);
        ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }

    // 8. RGI15 Pre-Paint Constructive Beat Blooms
    if (state.layers.beatGlints && floor.keys.length > 0 && !inFocus) {
      if (!lastBeatReport || cameraOnly || Math.abs(t - lastBeatTime) >= 0.045) {
        const sampleCap = tier === 'CALM' ? 16 : (tier === 'FLUID' ? 32 : 56);
        const samplePoints = [];
        const stride = Math.max(1, Math.floor(floor.keys.length / sampleCap));
        for (let i = 0; i < floor.keys.length; i += stride) {
          const pt = lastProjMap.get(floor.keys[i]);
          if (pt) samplePoints.push({ x: pt.x, y: pt.y });
        }
        lastBeatReport = measureCoutureBeats({
          width: W, height: H, devicePixelRatio: dpr,
          time: t * (rave ? 1.4 : 0.8), seed: 613, samplePoints
        });
        lastBeatTime = t;
      }
      ctx.save();
      if (rave) ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < lastBeatReport.peaks.length; i++) {
        const pk = lastBeatReport.peaks[i];
        const rad = (rave ? 8 : 5) + pk.energy * (rave ? 18 : 11);
        const spr = rave ? glowSprites[i % glowSprites.length] : goldSprite;
        drawGlowSprite(ctx, spr, pk.x, pk.y, rad, pk.energy * (rave ? 0.78 : 0.52));
      }
      ctx.restore();
    }

    // 9. Sprite-Accelerated Swarm + 3D Fairy Orbs + Pointer Comet
    if (state.layers.fairyLights) {
      ctx.save();
      if (!vellum) ctx.globalCompositeOperation = 'lighter';
      const orbFade = inFocus ? 0.25 : 1.0;

      if (!inFocus && (tier === 'FULL' || !isSoftwareRenderer) && !cameraOnly && (lastSwarmTime < 0 || Math.abs(t - lastSwarmTime) >= 0.09)) {
        lastSwarmTime = t;
        const swarm = computeSwarmComposition({
          width: W, height: H, sourceIds: ['TAU', 'CUPOLA-6D', 'FOUNDRY'],
          phase: t * 0.65 + Math.hypot(sigX, sigY) * 2, iterations: 6
        });
        cachedSwarm = swarm.agents || swarm.particles || [];
      }
      if (!inFocus) {
        const swarmStride = tier === 'CALM' ? 3 : (tier === 'FLUID' ? 2 : 1);
        for (let i = 0; i < cachedSwarm.length; i += swarmStride) {
          const ag = cachedSwarm[i];
          const sx = ag.x ?? (W * 0.5), sy = ag.y ?? (H * 0.5);
          const spr = rave ? glowSprites[i % glowSprites.length] : vellum ? goldSprite : silver;
          drawGlowSprite(ctx, spr, sx, sy, rave ? 10 : 6.5, (rave ? 0.52 : 0.26) * orbFade);
        }
      }

      const fairyCap = tier === 'CALM' ? 14 : (tier === 'FLUID' ? 26 : fairies.length);
      for (let i = 0; i < fairyCap; i++) {
        const f = fairies[i];
        const ang = f.ang0 + t * f.speed;
        const wx = Math.cos(ang) * f.r;
        const wy = Math.sin(ang) * f.r;
        const wz = f.zBase + Math.sin(t * f.bobFreq + f.phase) * 0.85;
        const p = project3D(wx, wy, wz);
        const twinkle = 0.45 + 0.55 * Math.sin(t * 4.2 + f.phase);
        const rad = f.size * (rave ? 4.4 : 2.8) * p.s * (0.7 + twinkle * 0.55);
        const spr = rave ? glowSprites[f.spriteIdx] : (vellum || i%3===0 ? goldSprite : silver);
        if (vellum) {
          ctx.fillStyle = i%2 ? '#9b5518' : '#275660';
          ctx.globalAlpha = orbFade * (.48 + .4*twinkle);
          ctx.fillRect(p.x-1,p.y-1,1.8,3);
          ctx.globalAlpha = 1;
        }
        drawGlowSprite(ctx, spr, p.x, p.y, rad, (rave ? 0.88 : 0.48) * twinkle * orbFade);
      }

      if (!clockSnap.ambient_frozen && comet.length > 0) {
        for (let i = comet.length - 1; i >= 0; i--) {
          const sp = comet[i];
          if (!cameraOnly) {
            sp.x += sp.vx; sp.y += sp.vy; sp.life -= 0.048;
          }
          if (sp.life <= 0) { comet.splice(i, 1); continue; }
          drawGlowSprite(ctx, rave ? glowSprites[sp.spriteIdx] : vellum ? goldSprite : silver, sp.x, sp.y, 5 + sp.life * 9, sp.life * 0.72);
        }
      }
      ctx.restore();
    }

    // 10. EXACT 6D -> 3D ICOSAHEDRAL CUPOLA (Continuous Quasiperiodic Breathing + Stable Depth-Cued Struts, `TSFT-24`)
    lastCupolaProj = new Map();
    if (state.layers.cupola6d && state.cupola) {
      const cup = state.cupola;
      const ordered = ensureCupolaOrder(cup);
      const cupZ = is3d ? CUP_Z : 0;

      // Incommensurable golden-ratio frequencies (ω1=0.29, ω1/φ, ω1/√2, ω1/√3):
      // Strictly non-repeating ambient breath that NEVER modifies mathematical membership or exact digest!
      const bScale = clockSnap.reduced_motion
        ? 1.0
        : 1.0 + 0.024 * Math.sin(breathTime * 0.29) + 0.015 * Math.sin(breathTime * 0.17923 + 1.1) + 0.009 * Math.cos(breathTime * 0.20506 + 2.4);
      const bLiftZ = clockSnap.reduced_motion
        ? 0.0
        : 0.18 * Math.sin(breathTime * 0.17923 + 0.5) + 0.11 * Math.cos(breathTime * 0.16743 + 1.9);
      lastBreathTelemetry = {
        breathTime: +breathTime.toFixed(4),
        breathScale: +bScale.toFixed(6),
        breathLiftZ: +bLiftZ.toFixed(6),
        cupolaDigest: cup.digest
      };

      const effCupScale = CUP_SCALE * bScale;
      const effCupZ = cupZ + bLiftZ;

      for (const v of cup.vertices.values()) {
        lastCupolaProj.set(v.key, project3D(v.x * effCupScale, v.y * effCupScale, effCupZ + v.z * effCupScale));
      }

      ctx.save();
      if (!vellum) ctx.globalCompositeOperation = 'lighter';

      const [faceCap, edgeCap] = budgets[inFocus ? 'focus' : 'stage'][tier];
      const fLim = Math.min(ordered.faces.length, faceCap);
      const eLim = Math.min(ordered.edges.length, edgeCap);

      if (useGlScene) {
        const cupTris = vellum ? glTris : glAddTris;
        const cupLines = vellum ? glLines : glAddLines;

        if (is3d) {
          const beamKeys = ordered.beamKeys;
          const tr = rave ? 1 : 224 / 255;
          const tg = rave ? 224 / 255 : 179 / 255;
          const tb = rave ? 102 / 255 : 84 / 255;
          const ta = (rave ? 0.22 : 0.16) * (inFocus ? 0.18 : 1.0);
          for (let i = 0; i < beamKeys.length; i++) {
            const v = cup.vertices.get(beamKeys[i]);
            const top = lastCupolaProj.get(beamKeys[i]);
            const bot = project3D(v.x * CUP_SCALE, v.y * CUP_SCALE, 0);
            cupLines.pushLine(top, bot, tr, tg, tb, ta);
          }
        }

        const br = rave ? 56 / 255 : (vellum ? 110 / 255 : 138 / 255);
        const bgC = rave ? 189 / 255 : (vellum ? 80 / 255 : 107 / 255);
        const bb = rave ? 248 / 255 : (vellum ? 24 / 255 : 46 / 255);
        const ba = inFocus ? 0.045 : 0.025;
        const fr = rave ? 157 / 255 : (vellum ? 184 / 255 : 224 / 255);
        const fg = rave ? 108 / 255 : (vellum ? 134 / 255 : 179 / 255);
        const fb = rave ? 1 : (vellum ? 40 / 255 : 84 / 255);
        const fa = inFocus ? 0.11 : (rave ? 0.055 : 0.042);

        for (let pass = 0; pass < 2; pass++) {
          const wantBack = pass === 0;
          const cr = wantBack ? br : fr;
          const cg = wantBack ? bgC : fg;
          const cb = wantBack ? bb : fb;
          const ca = wantBack ? ba : fa;
          for (let idx = 0; idx < fLim; idx++) {
            const f = ordered.faces[idx];
            const a = lastCupolaProj.get(f.k0), b = lastCupolaProj.get(f.k1), c = lastCupolaProj.get(f.k3), d = lastCupolaProj.get(f.k2);
            if (!a || !b || !c || !d) continue;
            const zAvg = (a.z + b.z + c.z + d.z) * 0.25;
            if ((zAvg >= 0) === wantBack) cupTris.pushQuad(a, b, c, d, cr, cg, cb, ca);
          }
        }

        const backAlpha = inFocus ? 0.19 : 0.16;
        const backR = vellum ? 75 / 255 : 156 / 255;
        const backG = vellum ? 85 / 255 : 125 / 255;
        const backB = vellum ? 99 / 255 : 60 / 255;
        for (let idx = 0; idx < eLim; idx++) {
          const e = ordered.edges[idx];
          const a = lastCupolaProj.get(e.a), b = lastCupolaProj.get(e.b);
          if (!a || !b || (a.z + b.z) * 0.5 < 0) continue;
          const rgb = rave ? AXIS6_RGB[e.j] : null;
          cupLines.pushLine(a, b, rgb ? rgb[0] : backR, rgb ? rgb[1] : backG, rgb ? rgb[2] : backB, backAlpha);
        }

        const frontBaseAlpha = inFocus ? 0.88 : (rave ? 0.56 : 0.44);
        const frontR = vellum ? 26 / 255 : .74;
        const frontG = vellum ? 37 / 255 : .81;
        const frontB = vellum ? 56 / 255 : .98;
        for (let axis = 0; axis < 6; axis++) {
          const axisShimmer = clockSnap.reduced_motion
            ? 1.0
            : 0.86 + 0.14 * Math.sin(breathTime * (0.21 + axis * 0.076) + axis * 1.0472);
          const aAlpha = frontBaseAlpha * axisShimmer;
          const rgb = rave ? AXIS6_RGB[axis] : null;
          const sr = rgb ? rgb[0] : frontR;
          const sg = rgb ? rgb[1] : frontG;
          const sb = rgb ? rgb[2] : frontB;
          for (let idx = 0; idx < eLim; idx++) {
            const e = ordered.edges[idx];
            if (e.j !== axis) continue;
            const a = lastCupolaProj.get(e.a), b = lastCupolaProj.get(e.b);
            if (!a || !b || (a.z + b.z) * 0.5 >= 0) continue;
            cupLines.pushLine(a, b, sr, sg, sb, aAlpha);
          }
        }
      } else {
        if (is3d) {
          const beamKeys = ordered.beamKeys;
          ctx.strokeStyle = rave ? 'rgba(255, 224, 102, 0.22)' : 'rgba(224, 179, 84, 0.16)';
          ctx.globalAlpha = inFocus ? 0.18 : 1.0;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          for (let i = 0; i < beamKeys.length; i++) {
            const v = cup.vertices.get(beamKeys[i]);
            const top = lastCupolaProj.get(beamKeys[i]);
            const bot = project3D(v.x * CUP_SCALE, v.y * CUP_SCALE, 0);
            ctx.moveTo(top.x, top.y); ctx.lineTo(bot.x, bot.y);
          }
          ctx.stroke();
        }

        // Deterministic radially ordered rhombic crystal faces split cleanly into back vs front hemisphere batches
        const backFaces = [];
        const frontFaces = [];
        for (let idx = 0; idx < fLim; idx++) {
          const f = ordered.faces[idx];
          const a = lastCupolaProj.get(f.k0), b = lastCupolaProj.get(f.k1), c = lastCupolaProj.get(f.k3), d = lastCupolaProj.get(f.k2);
          if (!a || !b || !c || !d) continue;
          const zAvg = (a.z + b.z + c.z + d.z) * 0.25;
          (zAvg >= 0 ? backFaces : frontFaces).push(a, b, c, d);
        }

        if (backFaces.length) {
          ctx.beginPath();
          for (let i = 0; i < backFaces.length; i += 4) {
            ctx.moveTo(backFaces[i].x, backFaces[i].y);
            ctx.lineTo(backFaces[i + 1].x, backFaces[i + 1].y);
            ctx.lineTo(backFaces[i + 2].x, backFaces[i + 2].y);
            ctx.lineTo(backFaces[i + 3].x, backFaces[i + 3].y);
            ctx.closePath();
          }
          ctx.globalAlpha = inFocus ? 0.045 : 0.025;
          ctx.fillStyle = rave ? '#38bdf8' : (vellum ? '#6e5018' : '#8a6b2e');
          ctx.fill();
        }
        if (frontFaces.length) {
          ctx.beginPath();
          for (let i = 0; i < frontFaces.length; i += 4) {
            ctx.moveTo(frontFaces[i].x, frontFaces[i].y);
            ctx.lineTo(frontFaces[i + 1].x, frontFaces[i + 1].y);
            ctx.lineTo(frontFaces[i + 2].x, frontFaces[i + 2].y);
            ctx.lineTo(frontFaces[i + 3].x, frontFaces[i + 3].y);
            ctx.closePath();
          }
          ctx.globalAlpha = inFocus ? 0.11 : (rave ? 0.055 : 0.042);
          ctx.fillStyle = rave ? '#9d6cff' : (vellum ? '#b88628' : '#e0b354');
          ctx.fill();
        }

        // Deterministic radially ordered 6-axis struts: attenuated back hemisphere (`z >= 0`) vs crisp front hemisphere (`z < 0`)
        const backAxisPaths = Array.from({ length: 6 }, () => []);
        const frontAxisPaths = Array.from({ length: 6 }, () => []);
        for (let idx = 0; idx < eLim; idx++) {
          const e = ordered.edges[idx];
          const a = lastCupolaProj.get(e.a), b = lastCupolaProj.get(e.b);
          if (!a || !b) continue;
          ((a.z + b.z) * 0.5 >= 0 ? backAxisPaths : frontAxisPaths)[e.j].push(a, b);
        }

        // Back struts
        ctx.globalAlpha = inFocus ? 0.19 : 0.16;
        ctx.lineWidth = inFocus ? 0.72 : 0.65;
        for (let axis = 0; axis < 6; axis++) {
          const pts = backAxisPaths[axis];
          if (!pts.length) continue;
          ctx.beginPath();
          for (let i = 0; i < pts.length; i += 2) {
            ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
          }
          ctx.strokeStyle = rave ? AXIS6_COLORS[axis] : (vellum ? '#4b5563' : '#756da6');
          ctx.stroke();
        }
        // Front struts with subtle irrational quasiperiodic shimmer per icosahedral axis family
        ctx.lineWidth = inFocus ? 1.45 : (rave ? 1.05 : 0.88);
        for (let axis = 0; axis < 6; axis++) {
          const pts = frontAxisPaths[axis];
          if (!pts.length) continue;
          const axisShimmer = clockSnap.reduced_motion
            ? 1.0
            : 0.86 + 0.14 * Math.sin(breathTime * (0.21 + axis * 0.076) + axis * 1.0472);
          ctx.globalAlpha = (inFocus ? 0.88 : (rave ? 0.56 : 0.44)) * axisShimmer;
          ctx.beginPath();
          for (let i = 0; i < pts.length; i += 2) {
            ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
          }
          ctx.strokeStyle = rave ? AXIS6_COLORS[axis] : (vellum ? '#1a2538' : '#c5cfdf');
          ctx.stroke();
        }
      }

      // Cupola vertices (size & glow scaled cleanly by depth in front vs back)
      ctx.globalAlpha = inFocus ? 0.92 : (rave ? 0.8 : 0.55);
      ctx.fillStyle = rave ? '#ffe066' : (vellum ? '#1a2538' : '#c5cfdf');
      ctx.beginPath();
      const vStride = inFocus ? 1 : 2;
      for (let idx = 0; idx < cup.keys.length; idx += vStride) {
        const p = lastCupolaProj.get(cup.keys[idx]);
        if (!p) continue;
        const depthBoost = p.z < 0 ? 1.25 : 0.72;
        const r = (inFocus ? 2.1 : 1.65) * p.s * depthBoost;
        ctx.moveTo(p.x + r, p.y);
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      }
      ctx.fill();

      // Active / hovered Cupola 6D vertex reticle + adjacent 6D bonds
      const activeCupKey = selectedCupolaKey ?? hoveredCupolaKey;
      if (activeCupKey !== null && lastCupolaProj.has(activeCupKey)) {
        const cv = cup.vertices.get(activeCupKey);
        const cp = lastCupolaProj.get(activeCupKey);
        if (cv && cp) {
          ctx.globalAlpha = 0.95;
          ctx.strokeStyle = '#00f5d4';
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          for (const e of cup.edges) {
            if (e.a !== activeCupKey && e.b !== activeCupKey) continue;
            const other = lastCupolaProj.get(e.a === activeCupKey ? e.b : e.a);
            if (other) { ctx.moveTo(cp.x, cp.y); ctx.lineTo(other.x, other.y); }
          }
          ctx.stroke();

          ctx.fillStyle = '#00f5d4';
          ctx.beginPath(); ctx.arc(cp.x, cp.y, 4.5, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#ffe066';
          ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.arc(cp.x, cp.y, 11, 0, Math.PI * 2); ctx.stroke();

          ctx.fillStyle = vellum ? '#1a2538' : '#efe9dc';
          ctx.font = '600 11px "JetBrains Mono", monospace';
          if (!inspecting()) ctx.fillText(
            `m=[${cv.m.join(',')}] · E∥(${cv.x.toFixed(2)},${cv.y.toFixed(2)},${cv.z.toFixed(2)})`,
            Math.max(16, Math.min(W - 290, cp.x + 14)),
            Math.max(22, cp.y - 10)
          );
        }
      }
      ctx.restore();
    }

    if (useGlScene) {
      const bgRgb = vellum
        ? [244 / 255, 239 / 255, 229 / 255]
        : (rave ? [7 / 255, 8 / 255, 22 / 255] : [10 / 255, 14 / 255, 22 / 255]);
      const texAlpha = (!state.layers.underlight || !underCacheValid)
        ? 0
        : (vellum ? 0.14 : (inFocus ? 0.18 : (isImpossibleExclude ? (rave ? .78 : .19) : (rave ? 0.52 : 0.065))));
      foundry.drawScene({
        bg: bgRgb,
        texAlpha,
        focusDim: (!vellum && inFocus) ? 0.56 : 0,
        stageW: W,
        stageH: H,
        tris: glTris.data,
        triVerts: glTris.verts,
        lines: glLines.data,
        lineVerts: glLines.verts,
        addTris: glAddTris.data,
        addTriVerts: glAddTris.verts,
        addLines: glAddLines.data,
        addLineVerts: glAddLines.verts
      });
    }

    // 11. 3D Orientation Triad in Cupola Focus Mode (confirms camera axis tracking visually!)
    if (inFocus && is3d) {
      const triadCx = W - 46;
      const triadCy = Math.max(94, H * 0.2);
      const len = 22;
      const axes = [
        { name: 'X∥', vx: M[0], vy: M[3], color: '#ff3d9a' },
        { name: 'Y∥', vx: M[1], vy: M[4], color: '#00f5d4' },
        { name: 'Z∥', vx: M[2], vy: M[5], color: '#ffe066' }
      ];
      ctx.save();
      ctx.font = '600 10px "JetBrains Mono", monospace';
      for (const a of axes) {
        const tx = triadCx + a.vx * len;
        const ty = triadCy - a.vy * len;
        ctx.strokeStyle = a.color;
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(triadCx, triadCy); ctx.lineTo(tx, ty); ctx.stroke();
        ctx.fillStyle = a.color;
        ctx.fillText(a.name, tx + 3, ty + 3);
      }
      ctx.restore();
    }

    // 12. True boundary ties, illegal outlier stars, Float64 shadow & floor hover reticle
    if (floor.ties.length > 0) {
      ctx.save();
      ctx.globalAlpha = floorFade;
      ctx.fillStyle = rave ? '#ffe066' : '#e0b354';
      ctx.beginPath();
      for (const c of floor.ties) {
        const p = lastProjMap.get(c.key);
        if (!p) continue;
        const r = 2.7 * p.s;
        ctx.moveTo(p.x + r, p.y);
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.restore();
    }
    if (isImpossibleInclude) {
      ctx.strokeStyle = rave ? '#ff3d9a' : vellum ? '#883a27' : '#dac3ff';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      for (const k of floor.keys) {
        const c = verts.get(k);
        if (Math.hypot(c.x, c.y) < floor.radius - 2 && TG.vertexTypeName(floor.accepted, k) === 'outlier') {
          const p = lastProjMap.get(k);
          if (p) {
            const r = 6 * p.s;
            ctx.moveTo(p.x + r, p.y);
            ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          }
        }
      }
      ctx.stroke();
    }
    if (state.layers.floatShadow && !inFocus) {
      // Trace the naive accepted set, including agreement. Only the actual
      // disagreement sets below get warning shapes. No second floor solve.
      ctx.save();
      ctx.strokeStyle = vellum ? '#952d21' : '#ff847a';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      if (shadowFloor !== floor) {
        shadowFloor = floor;
        lostKeys = new Set(floor.contested.map(c => c.key));
      }
      for (const [key, p] of lastProjMap) {
        if (!verts.has(key) || lostKeys.has(key)) continue;
        ctx.moveTo(p.x + 2.6, p.y);
        ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2);
      }
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = '#ff5c47';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      for (const c of floor.phantoms) {
        const p = lastProjMap.get(c.key);
        if (p) {
          const r = 6 * p.s;
          ctx.moveTo(p.x + r, p.y);
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        }
      }
      ctx.stroke();
      ctx.fillStyle = '#ffe066';
      ctx.beginPath();
      for (const c of floor.contested) {
        const p = lastProjMap.get(c.key);
        if (p) {
          const r = 5.4 * p.s;
          ctx.moveTo(p.x, p.y - r); ctx.lineTo(p.x + r, p.y); ctx.lineTo(p.x, p.y + r); ctx.lineTo(p.x - r, p.y); ctx.closePath();
        }
      }
      ctx.fill();
    }

    const focusKey = inspecting() ? state.inspectedKey ?? hoveredKey : hoveredKey ?? state.inspectedKey;
    if (focusKey !== null && lastProjMap.has(focusKey) && !inFocus) {
      const p = lastProjMap.get(focusKey);
      const c = state.field.byKey.get(focusKey);
      ctx.strokeStyle = vellum ? '#1a2538' : '#00f5d4';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(p.x, p.y, 10, 0, Math.PI * 2); ctx.stroke();
      if (c) {
        ctx.fillStyle = vellum ? '#1a2538' : '#efe9dc';
        ctx.font = '500 10.5px "JetBrains Mono", monospace';
        if (!inspecting()) ctx.fillText(`n=[${c.n.join(',')}] k=${c.k}`, Math.min(W - 150, p.x + 14), Math.max(18, p.y - 8));
      }
    }

    ctx.restore();

    const camNow = camera.getState();
    lastLayerStatus.overlay = 'PAINTED';
    if (!disposed && (camNow.animating || camNow.joystickActive)) scheduleCameraPaint();
    return true;
  }

  return {
    paint,
    illuminate,
    paintCameraOnly: scheduleCameraPaint,
    camera,
    resize,
    pace,
    resetInstrument() {
      entrance = null;
      hoveredKey = selectedCupolaKey = hoveredCupolaKey = null;
      camera.resetInstrument();
    },
    setFocusMode,
    getBreathingTelemetry: () => ({ ...lastBreathTelemetry }),
    getSelectedCupolaVertex: () => (selectedCupolaKey !== null && lastCupola ? (lastCupola.vertices.get(selectedCupolaKey) || null) : null),
    clearSelectedCupolaVertex: () => { selectedCupolaKey = null; hoveredCupolaKey = null; scheduleCameraPaint(); },
    status: () => ({
      overlayBackend: disposed ? 'DISPOSED' : 'canvas2d',
      foundryBackend: disposed ? 'DISPOSED' : foundryBackend,
      foundryState: disposed ? 'DISPOSED' : foundryState,
      foundryReady: Boolean(!disposed && foundryReady),
      rendererHardwareClass: disposed ? 'DISPOSED' : rendererHardwareClass,
      hasDedicatedGl,
      underCanvasSize,
      layerStatus: disposed ? { overlay: 'DISPOSED', underlight: 'DISPOSED' } : { ...lastLayerStatus },
      cameraState: camera.getState(),
      breathing: lastBreathTelemetry,
      lastBeatReport,
      disposed
    }),
    dispose: () => {
      if (disposed) return;
      disposed = true;
      foundryReady = false;
      foundryState = 'DISPOSED';
      underCacheValid = false;
      lastUnderCacheKey = '';
      lastLayerStatus = { overlay: 'DISPOSED', underlight: 'DISPOSED' };
      if (camRafId !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(camRafId);
        camRafId = null;
      }
      stageMetrics.dispose();
      if (glMetrics) glMetrics.dispose();
      detachInput();
      if (foundry && typeof foundry.dispose === 'function') foundry.dispose();
      foundry = null;
    }
  };
}
