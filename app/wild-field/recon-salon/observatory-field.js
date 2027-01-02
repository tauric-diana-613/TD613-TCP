// Bespoke Computational Field Renderer for Recon Salon · Wild Field Observatory
// Inherits TSFT's real-time WebGL2 shader / Canvas2D computational fluid & optical interference
// vocabulary while driving every wave, nullspace mode, pinch caustic, and pulse directly from
// live Observatory mathematical state (SVD conditioning, Pinch collapse, Beacon phase, Lock state).
// Zero theatrical avatars, zero museum chrome; honors prefers-reduced-motion and Ctrl-Rest freeze.

export const REGISTER_PALETTES = Object.freeze({
  'slate-brass': {
    id: 'slate-brass',
    label: 'Slate & Brass',
    bg0: [0.043, 0.055, 0.075],
    bg1: [0.075, 0.098, 0.133],
    accent: [0.855, 0.675, 0.345],
    signal: [0.353, 0.784, 0.718],
    cssBg: '#0b0e13',
  },
  'obsidian-cyan': {
    id: 'obsidian-cyan',
    label: 'Obsidian Cyan',
    bg0: [0.031, 0.047, 0.067],
    bg1: [0.055, 0.086, 0.125],
    accent: [0.341, 0.816, 0.902],
    signal: [0.588, 0.906, 0.678],
    cssBg: '#080c11',
  },
  'parchment-ink': {
    id: 'parchment-ink',
    label: 'Parchment Ink',
    bg0: [0.957, 0.937, 0.898],
    bg1: [0.906, 0.875, 0.824],
    accent: [0.545, 0.251, 0.180],
    signal: [0.118, 0.392, 0.435],
    cssBg: '#f4efe5',
  },
});

const VERT_SRC = `#version 300 es
in vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const FRAG_SRC = `#version 300 es
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_mode;      // 0 play, 1 spyglass, 2 beacon, 3 bench, 4 bridge
uniform float u_cond;      // normalized log10 condition / excitation [0..1]
uniform float u_pinch;     // 0 safe, 1 pinch
uniform float u_rupture;   // 0 quiet, 1 active rupture/phase
uniform vec3 u_bg0;
uniform vec3 u_bg1;
uniform vec3 u_accent;
uniform vec3 u_signal;
out vec4 outColor;

void main() {
  vec2 uv = gl_FragCoord.xy / max(u_res, vec2(1.0));
  vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
  vec2 m = (u_mouse - 0.5 * u_res) / min(u_res.x, u_res.y);
  float distM = length(p - m);

  float freq = 5.5 + u_mode * 1.4 + u_cond * 3.5;
  float waveA = sin(p.x * freq + u_time * 0.45 + cos(p.y * 4.2 - u_time * 0.25));
  float waveB = cos(length(p) * (7.0 + u_pinch * 5.0) - u_time * 0.55 - exp(-distM * 2.5) * 1.8);
  float lattice = 0.5 + 0.5 * waveA * waveB;

  float caustic = smoothstep(0.76, 0.99, lattice);
  float halo = exp(-distM * 2.8) * (0.18 + 0.12 * u_rupture);

  vec3 base = mix(u_bg0, u_bg1, clamp(uv.y * 0.75 + 0.15, 0.0, 1.0));
  vec3 tint = mix(u_signal, u_accent, clamp(0.35 + 0.45 * u_pinch + 0.25 * u_rupture, 0.0, 1.0));
  vec3 col = base + tint * (caustic * 0.085 + halo * 0.12);
  outColor = vec4(col, 1.0);
}`;

export function createObservatoryField(canvas, getState) {
  if (!canvas) {
    return { setPaused() {}, setRegister() {}, renderOnce() {}, destroy() {} };
  }

  const prefersReduced = typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let rafId = null;
  let paused = prefersReduced;
  let pointer = { x: 0, y: 0 };
  let startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
  let gl = null;
  let program = null;
  let uniforms = {};
  let ctx2d = null;

  try {
    gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' });
  } catch {
    gl = null;
  }

  if (gl) {
    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (vs && fs) {
      program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(program, 'a_pos');
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        ['u_res', 'u_time', 'u_mouse', 'u_mode', 'u_cond', 'u_pinch', 'u_rupture', 'u_bg0', 'u_bg1', 'u_accent', 'u_signal'].forEach((k) => {
          uniforms[k] = gl.getUniformLocation(program, k);
        });
      } else {
        gl = null;
      }
    } else {
      gl = null;
    }
  }

  if (!gl) {
    try {
      ctx2d = canvas.getContext('2d');
    } catch {
      ctx2d = null;
    }
  }

  function resize() {
    const cw = canvas.clientWidth || window.innerWidth || 1280;
    const ch = canvas.clientHeight || window.innerHeight || 720;
    const w = Math.max(320, Math.min(768, Math.floor(cw * 0.65)));
    const h = Math.max(240, Math.min(480, Math.floor(ch * 0.65)));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }

  let lastDraw = 0;

  function drawFrame(now, force = false) {
    if (rafId != null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (!force && !paused && lastDraw > 0 && now - lastDraw < 80) {
      rafId = typeof requestAnimationFrame === 'function' ? requestAnimationFrame((ts) => drawFrame(ts, false)) : null;
      return;
    }
    lastDraw = now;
    resize();
    const state = (typeof getState === 'function' ? getState() : {}) || {};
    const reg = REGISTER_PALETTES[state.registerTheme] || REGISTER_PALETTES['slate-brass'];
    const t = paused ? 1.25 : ((now - startTime) * 0.001);
    const roomIdx = ['play', 'spyglass', 'beacon', 'bench', 'bridge'].indexOf(state.room || 'play');
    const modeVal = roomIdx >= 0 ? roomIdx : 0;
    const condVal = Math.max(0, Math.min(1, Number(state.condNorm ?? 0.35)));
    const pinchVal = state.pinchCollapse ? 1.0 : 0.0;
    const rupVal = state.ruptureActive ? 1.0 : 0.0;

    if (gl && program) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(program);
      gl.uniform2f(uniforms.u_res, canvas.width, canvas.height);
      gl.uniform1f(uniforms.u_time, t);
      gl.uniform2f(uniforms.u_mouse, pointer.x || canvas.width * 0.5, canvas.height - (pointer.y || canvas.height * 0.4));
      gl.uniform1f(uniforms.u_mode, modeVal);
      gl.uniform1f(uniforms.u_cond, condVal);
      gl.uniform1f(uniforms.u_pinch, pinchVal);
      gl.uniform1f(uniforms.u_rupture, rupVal);
      gl.uniform3fv(uniforms.u_bg0, reg.bg0);
      gl.uniform3fv(uniforms.u_bg1, reg.bg1);
      gl.uniform3fv(uniforms.u_accent, reg.accent);
      gl.uniform3fv(uniforms.u_signal, reg.signal);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    } else if (ctx2d) {
      const w = canvas.width;
      const h = canvas.height;
      ctx2d.fillStyle = reg.cssBg;
      ctx2d.fillRect(0, 0, w, h);
      const rgb = (triplet, a) => `rgba(${Math.round(triplet[0] * 255)}, ${Math.round(triplet[1] * 255)}, ${Math.round(triplet[2] * 255)}, ${a})`;
      const isLight = state.registerTheme === 'parchment-ink';
      ctx2d.strokeStyle = rgb(reg.accent, isLight ? 0.10 : 0.09);
      ctx2d.lineWidth = 1;
      const step = 48;
      for (let x = 0; x < w; x += step) {
        const off = Math.sin(t * 0.6 + x * 0.015 + modeVal) * (6 + condVal * 12);
        ctx2d.beginPath();
        ctx2d.moveTo(x + off, 0);
        ctx2d.lineTo(x - off, h);
        ctx2d.stroke();
      }
      ctx2d.strokeStyle = rgb(reg.signal, isLight ? 0.09 : 0.08);
      for (let y = 0; y < h; y += step) {
        ctx2d.beginPath();
        ctx2d.moveTo(0, y);
        ctx2d.lineTo(w, y + Math.cos(t * 0.4 + y * 0.02) * (5 + pinchVal * 10));
        ctx2d.stroke();
      }
    }

    if (!paused) {
      rafId = typeof requestAnimationFrame === 'function' ? requestAnimationFrame((ts) => drawFrame(ts, false)) : null;
    }
  }

  function onMove(ev) {
    const cw = Math.max(1, canvas.clientWidth || window.innerWidth || 1280);
    const ch = Math.max(1, canvas.clientHeight || window.innerHeight || 720);
    pointer = { x: (ev.clientX / cw) * canvas.width, y: (ev.clientY / ch) * canvas.height };
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('pointermove', onMove, { passive: true });
  }

  drawFrame(startTime, true);

  return {
    setPaused(flag) {
      paused = Boolean(flag) || prefersReduced;
      if (paused && rafId != null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      drawFrame(typeof performance !== 'undefined' ? performance.now() : Date.now(), true);
    },
    renderOnce() {
      drawFrame(typeof performance !== 'undefined' ? performance.now() : Date.now(), true);
    },
    destroy() {
      if (rafId != null && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId);
      if (typeof window !== 'undefined') window.removeEventListener('pointermove', onMove);
    },
  };
}
