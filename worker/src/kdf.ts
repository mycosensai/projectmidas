// Standard PBKDF2-HMAC-SHA256. Cloudflare WebCrypto rejects more than 100,000
// iterations in production, so fall back to an equivalent implementation.
const te = new TextEncoder();

export function hex(b: Uint8Array): string {
  let s = "";
  for (let i = 0; i < b.length; i++) s += b[i].toString(16).padStart(2, "0");
  return s;
}
export function unhex(s: string): Uint8Array {
  const out = new Uint8Array(s.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(s.slice(i * 2, i * 2 + 2), 16);
  return out;
}

const K = new Uint32Array([0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0xfc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x6ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2]);

export function pbkdf2Fallback(password: string, salt: Uint8Array, iterations: number): Uint8Array {
  const w = new Uint32Array(64);
  const rr = (x: number, n: number) => (x >>> n) | (x << (32 - n));
  function compress(h: Uint32Array, blk: Uint32Array): void {
    for (let i = 0; i < 16; i++) w[i] = blk[i];
    for (let i = 16; i < 64; i++) {
      const x = w[i - 15], y = w[i - 2];
      w[i] = (w[i - 16] + (rr(x, 7) ^ rr(x, 18) ^ (x >>> 3)) + w[i - 7] + (rr(y, 17) ^ rr(y, 19) ^ (y >>> 10))) >>> 0;
    }
    let a=h[0],b=h[1],c=h[2],d=h[3],e=h[4],f=h[5],g=h[6],hh=h[7];
    for (let i = 0; i < 64; i++) {
      const t1 = (hh + (rr(e,6)^rr(e,11)^rr(e,25)) + ((e&f)^(~e&g)) + K[i] + w[i]) >>> 0;
      const t2 = ((rr(a,2)^rr(a,13)^rr(a,22)) + ((a&b)^(a&c)^(b&c))) >>> 0;
      hh=g; g=f; f=e; e=(d+t1)>>>0; d=c; c=b; b=a; a=(t1+t2)>>>0;
    }
    h[0]+=a; h[1]+=b; h[2]+=c; h[3]+=d; h[4]+=e; h[5]+=f; h[6]+=g; h[7]+=hh;
  }
  const initial = () => new Uint32Array([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]);
  function padded(data: Uint8Array, prefixBytes: number): Uint32Array[] {
    const total = Math.ceil((data.length + 9) / 64) * 64;
    const buf = new Uint8Array(total);
    buf.set(data);
    buf[data.length] = 0x80;
    const dv = new DataView(buf.buffer);
    const bits = (prefixBytes + data.length) * 8;
    dv.setUint32(total - 8, Math.floor(bits / 4294967296));
    dv.setUint32(total - 4, bits >>> 0);
    const blocks: Uint32Array[] = [];
    for (let o = 0; o < total; o += 64) {
      const b = new Uint32Array(16);
      for (let j = 0; j < 16; j++) b[j] = dv.getUint32(o + j * 4);
      blocks.push(b);
    }
    return blocks;
  }
  function wordsToBytes(h: Uint32Array): Uint8Array {
    const out = new Uint8Array(32);
    const dv = new DataView(out.buffer);
    for (let i = 0; i < 8; i++) dv.setUint32(i * 4, h[i]);
    return out;
  }
  let key = te.encode(password);
  if (key.length > 64) {
    const h = initial();
    for (const b of padded(key, 0)) compress(h, b);
    key = wordsToBytes(h);
  }
  const ik = new Uint8Array(64), ok = new Uint8Array(64);
  for (let i = 0; i < 64; i++) { const v = key[i] || 0; ik[i] = v ^ 0x36; ok[i] = v ^ 0x5c; }
  function blockOf(x: Uint8Array): Uint32Array {
    const dv = new DataView(x.buffer, x.byteOffset, x.byteLength);
    const b = new Uint32Array(16);
    for (let i = 0; i < 16; i++) b[i] = dv.getUint32(i * 4);
    return b;
  }
  const inner = initial(); compress(inner, blockOf(ik));
  const outer = initial(); compress(outer, blockOf(ok));

  const first = new Uint8Array(salt.length + 4);
  first.set(salt); first[salt.length + 3] = 1;
  let ih = inner.slice();
  for (const b of padded(first, 64)) compress(ih, b);

  const ib = new Uint32Array(16), ob = new Uint32Array(16);
  ib[8] = ob[8] = 0x80000000;
  ib[15] = ob[15] = (64 + 32) * 8;
  ob.set(ih, 0);
  let u = outer.slice(); compress(u, ob);
  const result = u.slice();
  for (let n = 1; n < iterations; n++) {
    ib.set(u, 0);
    const t1 = inner.slice(); compress(t1, ib);
    ob.set(t1, 0);
    u = outer.slice(); compress(u, ob);
    for (let j = 0; j < 8; j++) result[j] ^= u[j];
  }
  return wordsToBytes(result);
}

export async function deriveAdmin(password: string, salt: Uint8Array, iterations: number): Promise<Uint8Array> {
  try {
    const key = await crypto.subtle.importKey("raw", te.encode(password), { name: "PBKDF2" }, false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: salt as Uint8Array<ArrayBuffer>, iterations, hash: "SHA-256" }, key, 256);
    return new Uint8Array(bits);
  } catch (e: any) {
    if (e && (e.name === "NotSupportedError" || /iteration/i.test(String(e.message || e)))) {
      return pbkdf2Fallback(password, salt, iterations);
    }
    throw e;
  }
}
