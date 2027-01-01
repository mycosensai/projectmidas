// Binary-safe BEP 3 Bencode encoder & decoder for Cloudflare Workers / Node / Browser
export type BencodeValue =
  | number
  | string
  | Uint8Array
  | BencodeValue[]
  | { [key: string]: BencodeValue };

const enc = new TextEncoder();
const dec = new TextDecoder("utf-8", { fatal: false });

function concatBytes(chunks: Uint8Array[]): Uint8Array {
  let total = 0;
  for (const c of chunks) total += c.length;
  const out = new Uint8Array(total);
  let off = 0;
  for (const c of chunks) {
    out.set(c, off);
    off += c.length;
  }
  return out;
}

export function bencode(val: BencodeValue): Uint8Array {
  const chunks: Uint8Array[] = [];
  function walk(v: BencodeValue): void {
    if (typeof v === "number") {
      if (!Number.isFinite(v)) throw new Error("Bencode integer must be finite");
      chunks.push(enc.encode("i" + Math.trunc(v) + "e"));
    } else if (typeof v === "string") {
      const b = enc.encode(v);
      chunks.push(enc.encode(b.length + ":"), b);
    } else if (v instanceof Uint8Array) {
      chunks.push(enc.encode(v.length + ":"), v);
    } else if (Array.isArray(v)) {
      chunks.push(enc.encode("l"));
      for (const item of v) walk(item);
      chunks.push(enc.encode("e"));
    } else if (v && typeof v === "object") {
      chunks.push(enc.encode("d"));
      const keys = Object.keys(v).sort((a, b) => {
        const ba = enc.encode(a);
        const bb = enc.encode(b);
        const n = Math.min(ba.length, bb.length);
        for (let i = 0; i < n; i++) {
          if (ba[i] !== bb[i]) return ba[i] - bb[i];
        }
        return ba.length - bb.length;
      });
      for (const k of keys) {
        if (v[k] === undefined) continue;
        const kb = enc.encode(k);
        chunks.push(enc.encode(kb.length + ":"), kb);
        walk(v[k]);
      }
      chunks.push(enc.encode("e"));
    } else {
      throw new Error("Unsupported bencode type: " + typeof v);
    }
  }
  walk(val);
  return concatBytes(chunks);
}

export function bdecode(buf: Uint8Array): BencodeValue {
  let pos = 0;
  function parse(): BencodeValue {
    if (pos >= buf.length) throw new Error("Unexpected EOF in bencode");
    const c = buf[pos];
    if (c === 0x69) { // 'i'
      pos++;
      const end = buf.indexOf(0x65, pos);
      if (end < 0) throw new Error("Unterminated bencode int");
      const numStr = dec.decode(buf.subarray(pos, end));
      pos = end + 1;
      return Number(numStr);
    }
    if (c === 0x6c) { // 'l'
      pos++;
      const list: BencodeValue[] = [];
      while (pos < buf.length && buf[pos] !== 0x65) list.push(parse());
      if (buf[pos] !== 0x65) throw new Error("Unterminated bencode list");
      pos++;
      return list;
    }
    if (c === 0x64) { // 'd'
      pos++;
      const dict: { [k: string]: BencodeValue } = {};
      while (pos < buf.length && buf[pos] !== 0x65) {
        const keyBytes = parseBytes();
        const key = dec.decode(keyBytes);
        dict[key] = parse();
      }
      if (buf[pos] !== 0x65) throw new Error("Unterminated bencode dict");
      pos++;
      return dict;
    }
    return parseBytes();
  }
  function parseBytes(): Uint8Array {
    const colon = buf.indexOf(0x3a, pos);
    if (colon < 0) throw new Error("Missing colon in bencode string");
    const len = Number(dec.decode(buf.subarray(pos, colon)));
    if (!Number.isInteger(len) || len < 0) throw new Error("Invalid bencode length");
    pos = colon + 1;
    const out = buf.subarray(pos, pos + len);
    pos += len;
    return out;
  }
  return parse();
}

export function bytesToHex(b: Uint8Array): string {
  let s = "";
  for (let i = 0; i < b.length; i++) s += b[i].toString(16).padStart(2, "0");
  return s;
}

export function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim().toLowerCase();
  if (clean.length % 2 !== 0) throw new Error("Invalid hex length");
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}
