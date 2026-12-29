// TD613 · Recon Salon · Standalone offline engine — minimal Node-compatible Buffer for browsers.
// Installed only when globalThis.Buffer is absent. Covers the Buffer surface the House of Many
// Addresses crypto modules use (from/alloc/concat/isBuffer/toString/equals/copy/read+write ints).

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function bytesToB64(u8, url) {
  let out = '';
  for (let i = 0; i < u8.length; i += 3) {
    const a = u8[i];
    const b = i + 1 < u8.length ? u8[i + 1] : 0;
    const c = i + 2 < u8.length ? u8[i + 2] : 0;
    out += B64[a >> 2] + B64[((a & 3) << 4) | (b >> 4)];
    out += i + 1 < u8.length ? B64[((b & 15) << 2) | (c >> 6)] : '=';
    out += i + 2 < u8.length ? B64[c & 63] : '=';
  }
  return url ? out.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : out;
}

function b64ToBytes(str) {
  const raw = String(str).replace(/-/g, '+').replace(/_/g, '/');
  const eqIdx = raw.indexOf('=');
  const upToPad = eqIdx >= 0 ? raw.slice(0, eqIdx) : raw;
  const clean = upToPad.replace(/[^A-Za-z0-9+/]/g, '');
  const out = [];
  let bits = 0;
  let acc = 0;
  for (const ch of clean) {
    acc = (acc << 6) | B64.indexOf(ch);
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out.push((acc >> bits) & 255);
    }
  }
  return Uint8Array.from(out);
}

class BufferShim extends Uint8Array {
  static from(value, encodingOrOffset = 'utf8', length) {
    if (typeof value === 'string') {
      const e = String(encodingOrOffset || 'utf8').toLowerCase();
      let bytes;
      if (e === 'hex') {
        const cleanHex = value.trim().replace(/^0x/i, '');
        const n = Math.floor(cleanHex.length / 2);
        const tmp = [];
        for (let i = 0; i < n; i += 1) {
          const pair = cleanHex.slice(i * 2, i * 2 + 2);
          if (!/^[0-9a-fA-F]{2}$/.test(pair)) break;
          tmp.push(Number.parseInt(pair, 16));
        }
        bytes = Uint8Array.from(tmp);
      } else if (e === 'base64' || e === 'base64url') {
        bytes = b64ToBytes(value);
      } else if (e === 'ascii' || e === 'latin1' || e === 'binary') {
        bytes = Uint8Array.from([...value].map((c) => c.charCodeAt(0) & 255));
      } else {
        bytes = new TextEncoder().encode(value);
      }
      const b = new BufferShim(bytes.length);
      b.set(bytes);
      return b;
    }
    if (value instanceof ArrayBuffer) {
      const byteOffset = typeof encodingOrOffset === 'number' ? encodingOrOffset : 0;
      const viewLen = typeof length === 'number' ? length : Math.max(0, value.byteLength - byteOffset);
      return new BufferShim(value, byteOffset, viewLen);
    }
    if (ArrayBuffer.isView(value)) {
      if (value instanceof Uint8Array || value instanceof Uint8ClampedArray || value instanceof Int8Array || value instanceof DataView) {
        const arr = new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
        const b = new BufferShim(arr.length);
        b.set(arr);
        return b;
      }
      const b = new BufferShim(value.length);
      for (let i = 0; i < value.length; i += 1) b[i] = Number(value[i]) & 255;
      return b;
    }
    const arr = Uint8Array.from(value);
    const b = new BufferShim(arr.length);
    b.set(arr);
    return b;
  }

  static alloc(n, fill = 0, encoding = 'utf8') {
    const b = new BufferShim(n);
    if (n <= 0) return b;
    if (typeof fill === 'number') {
      if (fill !== 0) b.fill(fill & 255);
      return b;
    }
    if (typeof fill === 'string' && fill.length > 0) {
      const pattern = BufferShim.from(fill, encoding);
      if (pattern.length > 0) {
        for (let i = 0; i < n; i += 1) b[i] = pattern[i % pattern.length];
      }
      return b;
    }
    if (ArrayBuffer.isView(fill) && fill.byteLength > 0) {
      const pattern = new Uint8Array(fill.buffer, fill.byteOffset, fill.byteLength);
      for (let i = 0; i < n; i += 1) b[i] = pattern[i % pattern.length];
    }
    return b;
  }

  static allocUnsafe(n) {
    return new BufferShim(n);
  }

  static isBuffer(x) {
    return x instanceof BufferShim;
  }

  static byteLength(s, e) {
    if (typeof s === 'string') {
      const enc = String(e || 'utf8').toLowerCase();
      if (enc === 'hex') return s.trim().replace(/^0x/i, '').length >>> 1;
      if (enc === 'ascii' || enc === 'latin1' || enc === 'binary') return s.length;
      return BufferShim.from(s, e).length;
    }
    if (s instanceof ArrayBuffer || ArrayBuffer.isView(s)) return s.byteLength;
    return s.length;
  }

  static concat(list, total) {
    const len = total ?? list.reduce((n, b) => n + b.length, 0);
    const out = new BufferShim(len);
    let off = 0;
    for (const b of list) {
      if (off >= len) break;
      const part = off + b.length > len ? b.subarray(0, len - off) : b;
      out.set(part, off);
      off += b.length;
    }
    return out;
  }

  toString(encoding = 'utf8', start = 0, end = this.length) {
    const e = String(encoding || 'utf8').toLowerCase();
    const view = Uint8Array.prototype.subarray.call(this, start, end);
    if (e === 'hex') {
      let s = '';
      for (let i = 0; i < view.length; i += 1) s += view[i].toString(16).padStart(2, '0');
      return s;
    }
    if (e === 'base64') return bytesToB64(view, false);
    if (e === 'base64url') return bytesToB64(view, true);
    if (e === 'ascii' || e === 'latin1' || e === 'binary') {
      let s = '';
      for (let i = 0; i < view.length; i += 1) s += String.fromCharCode(e === 'ascii' ? view[i] & 127 : view[i]);
      return s;
    }
    return new TextDecoder('utf-8', { ignoreBOM: true }).decode(view);
  }

  equals(other) {
    if (!other || other.length !== this.length) return false;
    for (let i = 0; i < this.length; i += 1) if (this[i] !== other[i]) return false;
    return true;
  }

  copy(target, targetStart = 0, sourceStart = 0, sourceEnd = this.length) {
    const tStart = Math.max(0, Math.min(target.length, Number(targetStart) || 0));
    const sStart = Math.max(0, Math.min(this.length, Number(sourceStart) || 0));
    const sEnd = Math.max(sStart, Math.min(this.length, Number(sourceEnd ?? this.length)));
    const maxCopy = Math.max(0, target.length - tStart);
    const actualEnd = Math.min(sEnd, sStart + maxCopy);
    const part = Uint8Array.prototype.subarray.call(this, sStart, actualEnd);
    target.set(part, tStart);
    return part.length;
  }

  slice(s, e) {
    return this.subarray(s, e);
  }

  _dv() {
    return new DataView(this.buffer, this.byteOffset, this.byteLength);
  }

  writeUInt16BE(v, o = 0) { this._dv().setUint16(o, v & 0xffff, false); return o + 2; }
  writeUInt16LE(v, o = 0) { this._dv().setUint16(o, v & 0xffff, true); return o + 2; }
  readUInt16BE(o = 0) { return this._dv().getUint16(o, false); }
  readUInt16LE(o = 0) { return this._dv().getUint16(o, true); }
  writeUInt32BE(v, o = 0) { this._dv().setUint32(o, v >>> 0, false); return o + 4; }
  writeUInt32LE(v, o = 0) { this._dv().setUint32(o, v >>> 0, true); return o + 4; }
  writeInt32LE(v, o = 0) { this._dv().setInt32(o, v | 0, true); return o + 4; }
  readUInt32BE(o = 0) { return this._dv().getUint32(o, false); }
  readUInt32LE(o = 0) { return this._dv().getUint32(o, true); }
  readInt32LE(o = 0) { return this._dv().getInt32(o, true); }
}

if (typeof globalThis.Buffer === 'undefined') globalThis.Buffer = BufferShim;

export { BufferShim };
export default BufferShim;
