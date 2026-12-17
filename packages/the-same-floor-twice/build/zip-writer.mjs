/**
 * Zero-Dependency POSIX Forward-Slash ZIP Writer (`TSFT-05`)
 *
 * Uses Node `node:zlib` raw deflate + IEEE 802.3 CRC32 + UTF-8 flag bit 11 (`0x0800`).
 * Strictly rejects backslashes (`\`), leading slashes, empty names, `..` traversal,
 * and duplicate archive paths so archives extract cleanly on macOS, Linux, and Windows.
 */
import zlib from 'node:zlib';

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    table[i] = c >>> 0;
  }
  return table;
})();

export function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function toDosTimeDate(mtime = new Date()) {
  const yr = Math.max(1980, Math.min(2107, mtime.getUTCFullYear()));
  const mo = mtime.getUTCMonth() + 1;
  const da = mtime.getUTCDate();
  const hr = mtime.getUTCHours();
  const mi = mtime.getUTCMinutes();
  const sc = Math.floor(mtime.getUTCSeconds() / 2);
  const dosTime = ((hr & 0x1f) << 11) | ((mi & 0x3f) << 5) | (sc & 0x1f);
  const dosDate = (((yr - 1980) & 0x7f) << 9) | ((mo & 0x0f) << 5) | (da & 0x1f);
  return { dosTime, dosDate };
}

export function buildZipBuffer(entries) {
  const seen = new Set();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const item of entries) {
    const name = String(item.name || '');
    if (!name || name.includes('\\') || name.startsWith('/') || name.includes('..') || /[\u0000-\u001f]/.test(name)) {
      throw new Error(`INVALID_POSIX_ZIP_ENTRY_NAME:${name}`);
    }
    if (seen.has(name)) throw new Error(`DUPLICATE_ZIP_ENTRY_NAME:${name}`);
    seen.add(name);

    const raw = Buffer.isBuffer(item.data) ? item.data : Buffer.from(item.data);
    const nameBuf = Buffer.from(name, 'utf8');
    const crc = crc32(raw);
    const deflated = zlib.deflateRawSync(raw, { level: 6 });
    const useDeflate = deflated.length < raw.length;
    const payload = useDeflate ? deflated : raw;
    const method = useDeflate ? 8 : 0;
    const { dosTime, dosDate } = toDosTimeDate(item.mtime instanceof Date ? item.mtime : new Date());

    // Local File Header (30 bytes + name + payload)
    const lfh = Buffer.alloc(30);
    lfh.writeUInt32LE(0x04034b50, 0);
    lfh.writeUInt16LE(20, 4);        // version needed 2.0
    lfh.writeUInt16LE(0x0800, 6);    // UTF-8 filename flag
    lfh.writeUInt16LE(method, 8);
    lfh.writeUInt16LE(dosTime, 10);
    lfh.writeUInt16LE(dosDate, 12);
    lfh.writeUInt32LE(crc, 14);
    lfh.writeUInt32LE(payload.length, 18);
    lfh.writeUInt32LE(raw.length, 22);
    lfh.writeUInt16LE(nameBuf.length, 26);
    lfh.writeUInt16LE(0, 28);

    // Central Directory Header (46 bytes + name)
    const cdh = Buffer.alloc(46);
    cdh.writeUInt32LE(0x02014b50, 0);
    cdh.writeUInt16LE((3 << 8) | 20, 4); // Unix creator + 2.0
    cdh.writeUInt16LE(20, 6);
    cdh.writeUInt16LE(0x0800, 8);        // UTF-8 filename flag
    cdh.writeUInt16LE(method, 10);
    cdh.writeUInt16LE(dosTime, 12);
    cdh.writeUInt16LE(dosDate, 14);
    cdh.writeUInt32LE(crc, 16);
    cdh.writeUInt32LE(payload.length, 20);
    cdh.writeUInt32LE(raw.length, 24);
    cdh.writeUInt16LE(nameBuf.length, 28);
    cdh.writeUInt16LE(0, 30);
    cdh.writeUInt16LE(0, 32);
    cdh.writeUInt16LE(0, 34);
    cdh.writeUInt16LE(0, 36);
    cdh.writeUInt32LE((0o100644 << 16) >>> 0, 38); // regular file rw-r--r--
    cdh.writeUInt32LE(offset, 42);

    localParts.push(lfh, nameBuf, payload);
    centralParts.push(cdh, nameBuf);
    offset += lfh.length + nameBuf.length + payload.length;
  }

  const centralBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralBuf, eocd]);
}
