/**
 * TD613 Portable Computational Rendering Apparatus — Thin-Waist Core
 * Host-Owned Multi-Domain Clock Scheduler.
 *
 * Enforces one host-owned animation pump (never hidden child RAF loops inside
 * rendering operators) while preserving four strictly distinct semantic clock
 * domains that must never collapse into one scalar:
 *   - ambient       (tau_ambiance):    optional perceptual drift; freezes on reducedMotion/rest
 *   - mathematical  (tau_theory):      explicit mathematical parameter/iteration coordinate
 *   - eventHistory  (tau_event):       discrete monotonic counter incremented only on recorded events
 *   - resynthesis   (tau_resynthesis): discrete epoch incremented only on explicit recomputation
 */

export const CLOCK_SCHEMA = 'td613.rendering-apparatus.host-clock/v1';

export const CLOCK_DOMAINS = Object.freeze({
  AMBIENT: 'ambient',
  MATHEMATICAL: 'mathematical',
  EVENT_HISTORY: 'eventHistory',
  RESYNTHESIS: 'resynthesis'
});

function finiteOr(v, fallback) {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
}

export class HostClockScheduler {
  constructor({
    maxFps = 30,
    reducedMotion = false,
    rest = false,
    initialAmbientSec = 0,
    initialMathParam = 0,
    requestFrame = null,
    cancelFrame = null,
    nowMs = () => Date.now()
  } = {}) {
    this.maxFps = Math.max(1, Math.min(120, finiteOr(maxFps, 30)));
    this.minFrameIntervalMs = 1000 / this.maxFps;
    this.reducedMotion = Boolean(reducedMotion);
    this.rest = Boolean(rest);
    this._requestFrame = typeof requestFrame === 'function'
      ? requestFrame
      : (typeof globalThis.requestAnimationFrame === 'function'
          ? (cb) => globalThis.requestAnimationFrame(cb)
          : null);
    this._cancelFrame = typeof cancelFrame === 'function'
      ? cancelFrame
      : (typeof globalThis.cancelAnimationFrame === 'function'
          ? (id) => globalThis.cancelAnimationFrame(id)
          : null);
    this._nowMs = nowMs;

    this._ambientSec = Math.max(0, finiteOr(initialAmbientSec, 0));
    this._mathParam = finiteOr(initialMathParam, 0);
    this._eventCount = 0;
    this._resynthesisEpoch = 0;
    this._lastEventTag = null;
    this._lastResynthesisTag = null;
    this._frameCount = 0;
    this._lastTickMs = null;
    this._rafId = null;
    this._running = false;
    this._listeners = new Set();
  }

  snapshot() {
    return Object.freeze({
      schema: CLOCK_SCHEMA,
      running: this._running,
      rest: this.rest,
      reducedMotion: this.reducedMotion,
      maxFps: this.maxFps,
      frameCount: this._frameCount,
      domains: Object.freeze({
        ambient: this._ambientSec,
        mathematical: this._mathParam,
        eventHistory: this._eventCount,
        resynthesis: this._resynthesisEpoch
      }),
      lastEventTag: this._lastEventTag,
      lastResynthesisTag: this._lastResynthesisTag,
      ambient_frozen: this.rest || this.reducedMotion,
      ambient_equals_event_history: false
    });
  }

  subscribe(fn) {
    if (typeof fn !== 'function') throw new TypeError('CLOCK_LISTENER_MUST_BE_FUNCTION');
    this._listeners.add(fn);
    return () => this._listeners.delete(fn);
  }

  _emit(reason) {
    const snap = this.snapshot();
    for (const fn of this._listeners) fn(snap, reason);
    return snap;
  }

  setReducedMotion(enabled) {
    this.reducedMotion = Boolean(enabled);
    if (this.reducedMotion) this._stopPump();
    return this._emit('REDUCED_MOTION_CHANGED');
  }

  setRest(enabled) {
    this.rest = Boolean(enabled);
    if (this.rest) this._stopPump();
    return this._emit('REST_STATE_CHANGED');
  }

  /**
   * Advances ambient time deterministically ONLY when not in rest or reducedMotion.
   * Never alters eventHistory or resynthesis epochs.
   */
  step(dtMs) {
    const dt = finiteOr(dtMs, 0);
    if (dt < 0) throw new RangeError('NEGATIVE_DT_NOT_ALLOWED');
    if (this.rest || this.reducedMotion) {
      return this._emit('STATIC_HOLD_FRAME');
    }
    this._ambientSec += dt / 1000;
    this._frameCount += 1;
    return this._emit('AMBIENT_STEP');
  }

  /**
   * Sets or advances the explicit mathematical coordinate (tau_theory).
   * Operates independently of ambient motion, rest, and reducedMotion.
   */
  setMathematical(value) {
    if (!Number.isFinite(value)) throw new RangeError('MATHEMATICAL_CLOCK_MUST_BE_FINITE');
    this._mathParam = value;
    return this._emit('MATHEMATICAL_UPDATE');
  }

  advanceMathematical(delta) {
    if (!Number.isFinite(delta)) throw new RangeError('MATHEMATICAL_DELTA_MUST_BE_FINITE');
    this._mathParam += delta;
    return this._emit('MATHEMATICAL_UPDATE');
  }

  /**
   * Monotonically increments the discrete event-history counter.
   * Never triggered by wall-clock animation frames.
   */
  recordEvent(tag = 'EVENT') {
    this._eventCount += 1;
    this._lastEventTag = String(tag || 'EVENT').slice(0, 120);
    return this._emit('EVENT_RECORDED');
  }

  /**
   * Monotonically increments the explicit resynthesis epoch.
   */
  markResynthesis(tag = 'RESYNTHESIS') {
    this._resynthesisEpoch += 1;
    this._lastResynthesisTag = String(tag || 'RESYNTHESIS').slice(0, 120);
    return this._emit('RESYNTHESIS_EPOCH');
  }

  start() {
    if (this._running) return this.snapshot();
    if (this.rest || this.reducedMotion) {
      this._running = false;
      return this._emit('START_HELD_STATIC');
    }
    if (!this._requestFrame) {
      this._running = false;
      return this._emit('NO_HOST_RAF_MANUAL_STEP_ONLY');
    }
    this._running = true;
    this._lastTickMs = null;
    const loop = (ts) => {
      if (!this._running || this.rest || this.reducedMotion) {
        this._stopPump();
        return;
      }
      const now = finiteOr(ts, this._nowMs());
      if (this._lastTickMs === null) {
        this._lastTickMs = now;
        this._frameCount += 1;
        this._emit('AMBIENT_FRAME');
      } else {
        const dt = Math.max(0, Math.min(250, now - this._lastTickMs));
        if (dt >= this.minFrameIntervalMs) {
          this._lastTickMs = now;
          this._ambientSec += dt / 1000;
          this._frameCount += 1;
          this._emit('AMBIENT_FRAME');
        }
      }
      if (this._running && !this.rest && !this.reducedMotion) {
        this._rafId = this._requestFrame(loop);
      }
    };
    this._rafId = this._requestFrame(loop);
    return this.snapshot();
  }

  stop() {
    this._stopPump();
    return this._emit('STOPPED');
  }

  _stopPump() {
    this._running = false;
    if (this._rafId !== null && this._cancelFrame) {
      this._cancelFrame(this._rafId);
    }
    this._rafId = null;
    this._lastTickMs = null;
  }

  dispose() {
    this._stopPump();
    this._listeners.clear();
  }
}

export function createHostClock(options = {}) {
  return new HostClockScheduler(options);
}
