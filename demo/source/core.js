// ===================== CORE: cryptography and data of the demonstrator =====================
// Implements (for teaching) the project specification: exponential ElGamal, protocol DP-1b (scanner C4 + control module C4K),
// threshold keys 2 of 3 (Feldman), partial decryptions with Chaum–Pedersen proofs,
// Schnorr signatures of the devices, a log on a Merkle tree (RFC 9162), station closing report, witnesses, triggers.

// ---------- SHA-256 (synchronous implementation, so as not to depend on WebCrypto in loops) ----------
const SHA256 = (() => {
  const K = new Uint32Array([0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2]);
  return function (msg) {
    const l = msg.length, bitLen = l * 8;
    const withPad = ((l + 9 + 63) >> 6) << 6;
    const buf = new Uint8Array(withPad); buf.set(msg); buf[l] = 0x80;
    const dv = new DataView(buf.buffer);
    dv.setUint32(withPad - 4, bitLen >>> 0); dv.setUint32(withPad - 8, Math.floor(bitLen / 4294967296));
    let h0=0x6a09e667,h1=0xbb67ae85,h2=0x3c6ef372,h3=0xa54ff53a,h4=0x510e527f,h5=0x9b05688c,h6=0x1f83d9ab,h7=0x5be0cd19;
    const w = new Uint32Array(64);
    for (let off = 0; off < withPad; off += 64) {
      for (let i = 0; i < 16; i++) w[i] = dv.getUint32(off + i * 4);
      for (let i = 16; i < 64; i++) {
        const a = w[i-15], b = w[i-2];
        const s0 = ((a>>>7)|(a<<25)) ^ ((a>>>18)|(a<<14)) ^ (a>>>3);
        const s1 = ((b>>>17)|(b<<15)) ^ ((b>>>19)|(b<<13)) ^ (b>>>10);
        w[i] = (w[i-16] + s0 + w[i-7] + s1) | 0;
      }
      let a=h0,b=h1,c=h2,d=h3,e=h4,f=h5,g=h6,h=h7;
      for (let i = 0; i < 64; i++) {
        const S1 = ((e>>>6)|(e<<26)) ^ ((e>>>11)|(e<<21)) ^ ((e>>>25)|(e<<7));
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + K[i] + w[i]) | 0;
        const S0 = ((a>>>2)|(a<<30)) ^ ((a>>>13)|(a<<19)) ^ ((a>>>22)|(a<<10));
        const mj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + mj) | 0;
        h=g; g=f; f=e; e=(d+t1)|0; d=c; c=b; b=a; a=(t1+t2)|0;
      }
      h0=(h0+a)|0; h1=(h1+b)|0; h2=(h2+c)|0; h3=(h3+d)|0; h4=(h4+e)|0; h5=(h5+f)|0; h6=(h6+g)|0; h7=(h7+h)|0;
    }
    const out = new Uint8Array(32), odv = new DataView(out.buffer);
    [h0,h1,h2,h3,h4,h5,h6,h7].forEach((x, i) => odv.setUint32(i * 4, x >>> 0));
    return out;
  };
})();

const TE = new TextEncoder();
const utf8 = s => TE.encode(s);
const bytesToHex = b => Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
const hexToBytes = h => { if (h.length % 2) h = '0' + h; const o = new Uint8Array(h.length / 2); for (let i = 0; i < o.length; i++) o[i] = parseInt(h.substr(i * 2, 2), 16); return o; };
const big = h => BigInt('0x' + (h || '0'));
const hx = x => x.toString(16);
function concatBytes(arrs) { let n = 0; for (const a of arrs) n += a.length; const o = new Uint8Array(n); let k = 0; for (const a of arrs) { o.set(a, k); k += a.length; } return o; }
function sha256hex(bytes) { return bytesToHex(SHA256(bytes)); }

// Encoding for hashing: integer -> 0x01 | length(4) | big-endian; string -> 0x02 | length(4) | utf8
function encItem(x) {
  let tag, b;
  if (typeof x === 'bigint') { tag = 1; b = x === 0n ? new Uint8Array([0]) : hexToBytes(x.toString(16)); }
  else if (typeof x === 'number') { tag = 1; b = x === 0 ? new Uint8Array([0]) : hexToBytes(x.toString(16)); }
  else { tag = 2; b = utf8(String(x)); }
  const h = new Uint8Array(5); h[0] = tag; new DataView(h.buffer).setUint32(1, b.length);
  return concatBytes([h, b]);
}
function Hbytes(tag, ...items) { return SHA256(concatBytes([encItem(tag), ...items.map(encItem)])); }
function Hint(tag, ...items) { return big(bytesToHex(Hbytes(tag, ...items))); }

// Canonical JSON (keys sorted, no spaces) — matches json.dumps(sort_keys=True, separators=(',',':'), ensure_ascii=False)
function canon(o) {
  if (o === null) return 'null';
  if (Array.isArray(o)) return '[' + o.map(canon).join(',') + ']';
  if (typeof o === 'object') return '{' + Object.keys(o).sort().map(k => JSON.stringify(k) + ':' + canon(o[k])).join(',') + '}';
  if (typeof o === 'string') return JSON.stringify(o);
  if (typeof o === 'number') { if (!Number.isInteger(o)) throw new Error('integers only'); return String(o); }
  if (typeof o === 'boolean') return o ? 'true' : 'false';
  throw new Error('unsupported type ' + typeof o);
}
const digestInt = o => big(sha256hex(utf8(canon(o))));

// Base32 (RFC 4648) of the first 100 bits -> 20 characters
function code20(hexStr) {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = ''; for (const ch of hexStr.slice(0, 26)) bits += parseInt(ch, 16).toString(2).padStart(4, '0');
  let s = ''; for (let i = 0; i < 20; i++) s += A[parseInt(bits.substr(i * 5, 5), 2)];
  return s;
}
const fmtCode = c => c.replace(/(.{5})/g, '$1 ').trim();

// ---------- Group ----------
function modpow(b, e, m) { let r = 1n; b %= m; if (b < 0n) b += m; while (e > 0n) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; }
const Q_EG = (1n << 256n) - 189n; // q from ElectionGuard 2.1
function deriveR(seed, counter, rbits) {
  let out = []; let i = 0; let total = 0;
  while (total * 8 < rbits) { const d = SHA256(utf8(seed + '|' + counter + '|' + i)); out.push(d); total += 32; i++; }
  let r = big(bytesToHex(concatBytes(out))) >> BigInt(total * 8 - rbits);
  r |= (3n << BigInt(rbits - 2)); r -= r % 2n; return r;
}
function makeGroup(P) { // P = {bits, seed, counter, p, g}
  const p = big(P.p), g = big(P.g), q = Q_EG;
  const G = { name: P.name || '', bits: P.bits, seed: P.seed, counter: P.counter, p, q, g };
  G.ginv = modpow(g, q - 1n, p);
  G.pw = (b, e) => modpow(b, ((e % q) + q) % q, p);
  G.mul = (a, b) => a * b % p;
  G.rnd = () => { const a = new Uint8Array(48); crypto.getRandomValues(a); return big(bytesToHex(a)) % q; };
  G.Hq = (tag, ...items) => Hint(tag, ...items) % q;
  return G;
}
function isProbablePrime(n, rounds) {
  for (const sp of [3n,5n,7n,11n,13n,17n,19n,23n,29n,31n,37n]) if (n % sp === 0n) return n === sp;
  let d = n - 1n, s = 0; while (d % 2n === 0n) { d /= 2n; s++; }
  for (let i = 0; i < rounds; i++) {
    const a = 2n + Hint('mr', i, n) % (n - 3n);
    let x = modpow(a, d, n); if (x === 1n || x === n - 1n) continue;
    let ok = false; for (let j = 0; j < s - 1; j++) { x = x * x % n; if (x === n - 1n) { ok = true; break; } }
    if (!ok) return false;
  }
  return true;
}
// Parameter check: p is derived from a public seed (nothing up my sleeve), p and q are prime, g has order q
function checkGroupParams(P, rounds = 8) {
  const q = Q_EG, p = big(P.p), g = big(P.g);
  const r = deriveR(P.seed, P.counter, P.bits - 256);
  const res = [];
  res.push(['p = q·r + 1, where r is derived from the public seed “' + P.seed + '“ and counter ' + P.counter, p === q * r + 1n]);
  res.push(['p has ' + P.bits + ' bits', p.toString(2).length === P.bits]);
  res.push(['g = 2^r mod p and g ≠ 1', g === modpow(2n, r, p) && g !== 1n]);
  res.push(['g^q = 1 (the order of g is q)', modpow(g, q, p) === 1n]);
  res.push(['p is prime (Miller–Rabin test, ' + rounds + ' rounds)', isProbablePrime(p, rounds)]);
  return res;
}

// ---------- Schnorr signatures (keys of the devices and the log operator) ----------
function keygen(G) { const x = G.rnd(); return { sk: hx(x), pk: hx(G.pw(G.g, x)) }; }
function sign(G, skHex, obj) {
  const x = big(skHex), pk = G.pw(G.g, x), k = G.rnd(), R = G.pw(G.g, k);
  const e = G.Hq('sig', pk, R, digestInt(obj));
  return { e: hx(e), s: hx((k + e * x) % G.q) };
}
function verifySig(G, pkHex, obj, sig) {
  try {
    const pk = big(pkHex), e = big(sig.e), s = big(sig.s);
    const R = G.mul(G.pw(G.g, s), G.pw(pk, G.q - e));
    return G.Hq('sig', pk, R, digestInt(obj)) === e;
  } catch (_) { return false; }
}

// ---------- Key ceremony: t of n Shamir with Feldman commitments ----------
function ceremony(G, names, t) {
  const n = names.length, guardians = [], polys = [];
  for (let i = 1; i <= n; i++) {
    const coef = Array.from({ length: t }, () => G.rnd());
    polys.push(coef);
    const commitments = coef.map(a => G.pw(G.g, a));
    const pok = coef.map((a, k) => { const w = G.rnd(), R = G.pw(G.g, w); const c = G.Hq('pok', i, k, commitments[k], R); return { c: hx(c), u: hx((w + c * a) % G.q) }; });
    guardians.push({ index: i, name: names[i - 1], commitments: commitments.map(hx), pok });
  }
  const shares = [];
  for (let j = 1; j <= n; j++) {
    let s = 0n;
    for (const coef of polys) { let v = 0n, xp = 1n; for (const a of coef) { v = (v + a * xp) % G.q; xp = xp * BigInt(j) % G.q; } s = (s + v) % G.q; }
    shares.push(s);
  }
  let K = 1n; for (const gd of guardians) K = G.mul(K, big(gd.commitments[0]));
  return { pub: { n, t, guardians }, K: hx(K), shares: shares.map(hx) };
}
function guardianPublicShare(G, cer, j) { // K_j = Π_i Π_k C_ik^{j^k}
  let r = 1n;
  for (const gd of cer.guardians) { let jp = 1n; for (const C of gd.commitments) { r = G.mul(r, G.pw(big(C), jp)); jp = jp * BigInt(j) % G.q; } }
  return r;
}
function lagrange(G, j, set) { let num = 1n, den = 1n; for (const m of set) if (m !== j) { num = num * BigInt(m) % G.q; den = den * ((BigInt(m - j) % G.q + G.q) % G.q) % G.q; } return num * modpow(den, G.q - 2n, G.q) % G.q; }

// ---------- Protocol DP-1b: scanner (C4) ----------
// choices: [{id, options:[{id, v}]}]; mode: 'honest' | 'leak' (hides the vote in the “simulated” branch) | 'wrong' (encrypts a different option)
class Scanner {
  constructor(G, K, mode = 'honest', wrongRate = 0) { this.G = G; this.K = big(K); this.mode = mode; this.wrongRate = wrongRate; }
  commit(choices) {
    const G = this.G, K = this.K;
    this.wrongThis = this.mode === 'wrong' && Math.random() < this.wrongRate;
    let enc = choices;
    if (this.wrongThis) enc = choices.map(c => { // shift the choice to the next option in each contest
      const idx = c.options.findIndex(o => o.v === 1);
      return { id: c.id, options: c.options.map((o, k) => ({ id: o.id, v: k === (idx + 1) % c.options.length ? 1 : 0 })) };
    });
    this.sec = [];
    const pub = enc.map(c => {
      const sels = c.options.map(o => {
        const v = o.v, s = 1 - v, r1 = G.rnd();
        const alpha = G.pw(G.g, r1), beta = G.mul(v ? G.g : 1n, G.pw(K, r1));
        const c_s = this.mode === 'leak' ? (2n * G.Hq('leak', alpha) + BigInt(v)) % G.q : G.rnd();
        const z_s = G.rnd(), t = G.rnd();
        const bS = s ? G.mul(beta, G.ginv) : beta;
        const a = [0n, 0n], b = [0n, 0n];
        a[s] = G.mul(G.pw(G.g, z_s), G.pw(alpha, G.q - c_s)); b[s] = G.mul(G.pw(K, z_s), G.pw(bS, G.q - c_s));
        a[v] = G.pw(G.g, t); b[v] = G.pw(K, t);
        this.sec.push({ v, r1, c_s, z_s, t, alpha, beta });
        return { option: o.id, alpha, beta, a, b };
      });
      const tSum = G.rnd(); let R1 = 0n;
      for (let k = this.sec.length - sels.length; k < this.sec.length; k++) R1 = (R1 + this.sec[k].r1) % G.q;
      this.sec.push({ sum: true, tSum, R1 });
      return { id: c.id, sels, sumA: G.pw(G.g, tSum), sumB: G.pw(K, tSum) };
    });
    this.plain = enc; this.pub = pub; this.answered = false;
    return pub;
  }
  // DP-1b step 3: check the module's commitment and recompute the challenge; answer at most once (T-2)
  respondChecked(ctx, commitment, seedHex, chal) {
    if (this.answered) throw new Error('DP-1b: the scanner answers only once per first message');
    if (dp1bCommitment(ctx, seedHex) !== commitment) throw new Error('DP-1b: the module opened a different seed (refusal)');
    const mine = dp1bDerive(this.G, this.K, ctx, this.pub, seedHex).chal;
    const same = mine.length === chal.length && mine.every((c, i) => c.sum === chal[i].sum && c.sels.every((x, k) => x === chal[i].sels[k]));
    if (!same) throw new Error('DP-1b: the challenge does not match the committed seed (refusal)');
    this.answered = true;
    return this.respond(chal);
  }
  respond(chal) { // chal: [{id, sels:[c'], sum:c'}]
    const G = this.G; let k = 0;
    return chal.map(c => {
      const sels = c.sels.map(cp => {
        const x = this.sec[k++]; const v = x.v, s = 1 - v;
        const cc = [0n, 0n], zz = [0n, 0n];
        cc[s] = x.c_s; zz[s] = x.z_s;
        cc[v] = ((cp - x.c_s) % G.q + G.q) % G.q; zz[v] = (x.t + cc[v] * x.r1) % G.q;
        return { c: cc, z: zz };
      });
      const xs = this.sec[k++];
      return { sels, sumZ: (xs.tSum + c.sum * xs.R1) % G.q };
    });
  }
  revealR1() { return this.sec.filter(x => !x.sum).map(x => x.r1); }
}

// ---------- Protocol DP-1b: control module (C4K) ----------
// DP-1b (programme stage 2): the module commits to a fresh seed BEFORE it sees the scanner's message;
// all its randomness (r2, delta, epsilon, dS) is derived from that seed, so it cannot grind its randomness.
function dp1bDerive(G, K, ctx, pub, seedHex) {
  const kdf = (...items) => G.Hq('dp1b-kdf', seedHex, ctx.Q, ...items);
  const st = pub.map(c => {
    let aS = 1n, bS = 1n, R2 = 0n;
    const sels = c.sels.map(x => {
      const r2 = kdf(c.id, x.option, 'r2'), d = [kdf(c.id, x.option, 'd0'), kdf(c.id, x.option, 'd1')], e = kdf(c.id, x.option, 'e'), eps = [e, (G.q - e) % G.q];
      const al = G.mul(x.alpha, G.pw(G.g, r2)), be = G.mul(x.beta, G.pw(K, r2));
      const A = [0, 1].map(j => G.mul(G.mul(x.a[j], G.pw(G.g, d[j])), G.pw(al, G.q - eps[j])));
      const B = [0, 1].map(j => G.mul(G.mul(x.b[j], G.pw(K, d[j])), G.pw(j ? G.mul(be, G.ginv) : be, G.q - eps[j])));
      const cp = G.Hq('sel', ctx.Q, c.id, x.option, al, be, A[0], B[0], A[1], B[1]);
      aS = G.mul(aS, al); bS = G.mul(bS, be); R2 = (R2 + r2) % G.q;
      return { orig: x, r2, d, eps, al, be, cp };
    });
    const dS = kdf(c.id, 'sum');
    const SA = G.mul(c.sumA, G.pw(G.g, dS)), SB = G.mul(c.sumB, G.pw(K, dS));
    const cpS = G.Hq('sum', ctx.Q, c.id, aS, bS, SA, SB);
    return { id: c.id, sels, R2, dS, cpS, orig: c };
  });
  return { st, chal: st.map(c => ({ id: c.id, sels: c.sels.map(s => s.cp), sum: c.cpS })) };
}
function dp1bCommitment(ctx, seedHex) { return bytesToHex(Hbytes('dp1b-commit', ctx.Q, seedHex)); }
class ControlModule {
  constructor(G, K) { this.G = G; this.K = big(K); }
  commitSeed(ctx) { // step 0: commitment before the scanner's message
    const a = new Uint8Array(32); crypto.getRandomValues(a); this.seed = bytesToHex(a);
    return dp1bCommitment(ctx, this.seed);
  }
  sanitize(ctx, pub) { // step 2: open the seed and compute the shared challenge
    if (!this.seed) throw new Error('DP-1b: the module has not committed to a seed');
    const { st, chal } = dp1bDerive(this.G, this.K, ctx, pub, this.seed);
    this.st = st; return chal;
  }
  finalize(ctx, resp) {
    const G = this.G, K = this.K;
    const contests = this.st.map((c, ci) => {
      const r = resp[ci];
      let aO = 1n, bO = 1n;
      const sels = c.sels.map((s, si) => {
        const { c: cc, z: zz } = r.sels[si], x = s.orig;
        if ((cc[0] + cc[1]) % G.q !== s.cp) throw new Error('scanner: the sum of challenges does not match');
        for (const j of [0, 1]) {
          const bj = j ? G.mul(x.beta, G.ginv) : x.beta;
          if (G.pw(G.g, zz[j]) !== G.mul(x.a[j], G.pw(x.alpha, cc[j])) || G.pw(K, zz[j]) !== G.mul(x.b[j], G.pw(bj, cc[j]))) throw new Error('the scanner gave an invalid proof');
        }
        aO = G.mul(aO, x.alpha); bO = G.mul(bO, x.beta);
        return { option: x.option, alpha: hx(s.al), beta: hx(s.be),
          c0: hx((cc[0] + s.eps[0]) % G.q), c1: hx((cc[1] + s.eps[1]) % G.q),
          z0: hx((zz[0] + s.d[0] + s.r2 * cc[0]) % G.q), z1: hx((zz[1] + s.d[1] + s.r2 * cc[1]) % G.q) };
      });
      // check the scanner’s answer for the sum
      if (G.pw(G.g, r.sumZ) !== G.mul(c.orig.sumA, G.pw(aO, c.cpS)) || G.pw(K, r.sumZ) !== G.mul(c.orig.sumB, G.pw(G.mul(bO, G.ginv), c.cpS))) throw new Error('the scanner gave an invalid proof for the sum');
      return { id: c.id, selections: sels, sum: { c: hx(c.cpS), z: hx((r.sumZ + c.dS + c.cpS * c.R2) % G.q) } };
    });
    return contests;
  }
  revealR2() { const o = []; for (const c of this.st) for (const s of c.sels) o.push(s.r2); return o; }
}

// “Scanner alone” mode (as before the control module / with the module switched off) — for the lab
function scannerAlone(G, ctx, scanner, choices) {
  const pub = scanner.commit(choices);
  const chal = pub.map(c => {
    let aS = 1n, bS = 1n; for (const x of c.sels) { aS = G.mul(aS, x.alpha); bS = G.mul(bS, x.beta); }
    return { id: c.id, sels: c.sels.map(x => G.Hq('sel', ctx.Q, c.id, x.option, x.alpha, x.beta, x.a[0], x.b[0], x.a[1], x.b[1])), sum: G.Hq('sum', ctx.Q, c.id, aS, bS, c.sumA, c.sumB) };
  });
  const resp = scanner.respond(chal);
  return pub.map((c, ci) => ({ id: c.id, selections: c.sels.map((x, si) => ({ option: x.option, alpha: hx(x.alpha), beta: hx(x.beta),
    c0: hx(resp[ci].sels[si].c[0]), c1: hx(resp[ci].sels[si].c[1]), z0: hx(resp[ci].sels[si].z[0]), z1: hx(resp[ci].sels[si].z[1]) })),
    sum: { c: hx(chal[ci].sum), z: hx(resp[ci].sumZ) } }));
}

function ballotCode(G, ctx, contests, epoch) {
  const items = [];
  for (const c of contests) { items.push(c.id); for (const s of c.selections) items.push(s.option, big(s.alpha), big(s.beta), big(s.c0), big(s.c1), big(s.z0), big(s.z1)); items.push(big(c.sum.c), big(c.sum.z)); }
  return bytesToHex(Hbytes('code', ctx.Q, ctx.precinct, ctx.kit, epoch, ...items));
}

// Full cycle of one ballot through two devices (DP-1b). Returns the record body (without signatures), secrets for “challenge” and what the scanner saw.
function processBallot(G, ctx, scanner, control, choices) {
  const commitment = control.commitSeed(ctx);               // DP-1b step 0
  const pub = scanner.commit(choices);                       // step 1
  const chal = control.sanitize(ctx, pub);                   // step 2
  const resp = scanner.respondChecked(ctx, commitment, control.seed, chal); // step 3
  const contests = control.finalize(ctx, resp);              // step 4
  const code = ballotCode(G, ctx, contests, 1);
  return { contests, code, r1: scanner.revealR1(), r2: control.revealR2(), encryptedPlain: scanner.plain, wrong: scanner.wrongThis };
}

// ---------- Verification of one ballot ----------
function inGroup(G, x) { return x > 0n && x < G.p && G.pw(x, G.q) === 1n; }
function verifyBallotProofs(G, ctx, rec) {
  const K = big(ctx.K);
  for (const c of rec.contests) {
    let aS = 1n, bS = 1n;
    for (const s of c.selections) {
      const al = big(s.alpha), be = big(s.beta), cc = [big(s.c0), big(s.c1)], zz = [big(s.z0), big(s.z1)];
      if (!inGroup(G, al) || !inGroup(G, be)) return 'ciphertext outside the group';
      const A = [0, 1].map(j => G.mul(G.pw(G.g, zz[j]), G.pw(al, G.q - cc[j])));
      const B = [0, 1].map(j => G.mul(G.pw(K, zz[j]), G.pw(j ? G.mul(be, G.ginv) : be, G.q - cc[j])));
      if ((cc[0] + cc[1]) % G.q !== G.Hq('sel', ctx.Q, c.id, s.option, al, be, A[0], B[0], A[1], B[1])) return 'proof “0 or 1” does not verify (contest ' + c.id + ', option ' + s.option + ')';
      aS = G.mul(aS, al); bS = G.mul(bS, be);
    }
    const cS = big(c.sum.c), zS = big(c.sum.z);
    const SA = G.mul(G.pw(G.g, zS), G.pw(aS, G.q - cS)), SB = G.mul(G.pw(K, zS), G.pw(G.mul(bS, G.ginv), G.q - cS));
    if (cS !== G.Hq('sum', ctx.Q, c.id, aS, bS, SA, SB)) return 'proof “exactly one option selected” does not verify (contest ' + c.id + ')';
  }
  return null;
}
function verifyReveal(G, ctx, rec) { // for a challenged ballot: ciphertexts match the revealed choice
  const K = big(ctx.K); let k = 0; const plain = [];
  for (const c of rec.contests) for (const s of c.selections) {
    const rv = rec.reveal[k++]; const r = (big(rv.r1) + big(rv.r2)) % G.q;
    if (rv.contest !== c.id || rv.option !== s.option) return { err: 'the opening does not match the order of options' };
    if (G.pw(G.g, r) !== big(s.alpha) || G.mul(rv.v ? G.g : 1n, G.pw(K, r)) !== big(s.beta)) return { err: 'the revealed random numbers do not give the published ciphertext (contest ' + c.id + ', option ' + s.option + ')' };
    if (rv.v === 1) plain.push([c.id, s.option]);
  }
  return { plain };
}

// ---------- Log: Merkle tree per RFC 9162 ----------
function leafHash(obj) { return SHA256(concatBytes([new Uint8Array([0]), utf8(canon(obj))])); }
function nodeHash(l, r) { return SHA256(concatBytes([new Uint8Array([1]), l, r])); }
function mth(leaves) { // leaves: array of leaf hashes
  const n = leaves.length;
  if (n === 0) return SHA256(new Uint8Array(0));
  if (n === 1) return leaves[0];
  let k = 1; while (k * 2 < n) k *= 2;
  return nodeHash(mth(leaves.slice(0, k)), mth(leaves.slice(k)));
}
function auditPath(leaves, m) { // inclusion path of leaf m (RFC 9162 §2.1.3)
  const n = leaves.length; if (n <= 1) return [];
  let k = 1; while (k * 2 < n) k *= 2;
  if (m < k) return [...auditPath(leaves.slice(0, k), m), { side: 'R', hash: mth(leaves.slice(k)) }];
  return [...auditPath(leaves.slice(k), m - k), { side: 'L', hash: mth(leaves.slice(0, k)) }];
}
const merkleRootHex = objs => bytesToHex(mth(objs.map(leafHash)));

// Order of log entries (identical in both verifier implementations)
function logEntries(R) {
  const e = [
    { kind: 'manifest', manifest: R.manifest },
    { kind: 'ceremony', group: R.group, ceremony: R.ceremony, K: R.K, Q: R.Q },
    { kind: 'devices', devices: R.devices },
    { kind: 'lottery', lottery: R.lottery },
  ];
  for (const r of R.records) e.push({ kind: 'record', record: r });
  e.push({ kind: 'closing_report', report: R.closing_report });
  for (const w of R.witness_statements) e.push({ kind: 'witness', statement: w });
  if (R.tally) e.push({ kind: 'tally', tally: R.tally });
  return e;
}

// ---------- Drawing lots: the hash of all contributions selects the numbers ----------
function drawLots(contributions, N, k, tag) {
  const seed = sha256hex(utf8(canon({ tag, contributions })));
  const chosen = []; let i = 0;
  while (chosen.length < Math.min(k, N)) { const x = Number(big(sha256hex(utf8(seed + '|' + i))) % BigInt(N)) + 1; if (!chosen.includes(x)) chosen.push(x); i++; }
  return { seed, chosen };
}

// ---------- Results, witnessing, triggers ----------
function fingerprint(report) { return code20(sha256hex(utf8(canon(report)))); }
function witnessStatus(R) {
  const rep = R.closing_report; if (!rep) return { witnessed: false, reason: 'no closing report' };
  const fp = fingerprint(rep), cast = rep.body.counters.cast;
  const tol = Math.max(1, Math.round(cast * 0.02));
  const details = R.witness_statements.map(w => {
    const okFp = w.report_fingerprint === fp, okPresence = w.present_open && w.present_close, diff = Math.abs(w.turnout_count - cast);
    return { w, okFp, okPresence, diff, ok: okFp && okPresence && diff <= tol };
  });
  return { witnessed: details.some(d => d.ok), details, fp, tol };
}
function evaluateTriggers(R, mirrorHead) {
  const T = []; const rep = R.closing_report && R.closing_report.body;
  if (!rep) return T;
  const N = rep.counters.cast;
  const a = 2, bshare = 0.005; const lim = Math.max(a, Math.ceil(bshare * N));
  const K = {}; if (R.tally) for (const c of R.tally.contests) { K[c.id] = {}; for (const o of c.options) K[c.id][o.id] = o.result; }
  let t1 = [], t3 = [];
  for (const c of R.manifest.contests) for (const o of c.options) {
    const P = rep.manual_P[c.id][o.id], S = rep.scanner_S[c.id][o.id];
    if (Math.abs(P - S) > lim) t1.push(o.title + ': H=' + P + ', S=' + S);
    if (R.tally && K[c.id][o.id] !== S) t3.push(o.title + ': S=' + S + ', C=' + K[c.id][o.id]);
  }
  T.push({ code: 'T1', title: 'Hand count (H) differs from machine count (S) by more than max(2; 0.5%)', fired: t1.length > 0, detail: t1.join('; ') });
  const castRecs = R.records.filter(r => r.state === 'CAST').length;
  T.push({ code: 'T2', title: 'Number of records ≠ number of ballots in the box', fired: castRecs !== rep.ballots_in_box, detail: '“cast” records: ' + castRecs + ', ballots in the box: ' + rep.ballots_in_box });
  if (R.tally) T.push({ code: 'T3', title: 'Machine result (S) ≠ cryptographic result (C)', fired: t3.length > 0, detail: t3.join('; ') });
  const ws = witnessStatus(R);
  const badFp = R.witness_statements.filter(w => w.report_fingerprint !== ws.fp);
  T.push({ code: 'T4', title: 'Report fingerprint held by a witness ≠ published report', fired: badFp.length > 0, detail: badFp.map(w => 'witness no.' + w.witness + ': ' + w.report_fingerprint + ' ≠ ' + ws.fp).join('; ') });
  // T15: votes of an unwitnessed station ≥ margin
  const t15 = [];
  if (!ws.witnessed) for (const c of R.manifest.contests) {
    const vals = c.options.map(o => rep.manual_P[c.id][o.id]).sort((x, y) => y - x);
    const margin = vals[0] - (vals[1] || 0);
    if (N >= margin) t15.push(c.title + ': unwitnessed votes ' + N + ' ≥ margin ' + margin);
  }
  T.push({ code: 'T15', title: 'Outcome not witnessed (votes without an independent witness ≥ margin)', fired: t15.length > 0, detail: t15.join('; ') });
  const codes = R.records.map(r => r.code); const dup = codes.filter((c, i) => codes.indexOf(c) !== i);
  T.push({ code: 'T19', title: 'Two identical record codes (receipt cloning)', fired: dup.length > 0, detail: dup.map(c => code20(c)).join(', ') });
  const ref = rep.counters.refusals || 0, passes = rep.counters.cast + rep.counters.challenged;
  T.push({ code: 'T21', title: 'Device refusals above 1% (possible channel through refusals)', fired: passes > 0 && ref / passes > 0.01, detail: 'refusals: ' + ref + ' of ' + passes });
  if (mirrorHead) {
    const same = mirrorHead.size === R.log.head.size && mirrorHead.root === R.log.head.root;
    T.push({ code: 'T12', title: 'Log “heads” differ between copies (mirrors)', fired: !same, detail: same ? 'copies match' : 'mirror: size ' + mirrorHead.size + ', root ' + mirrorHead.root.slice(0, 16) + '…; record being checked: size ' + R.log.head.size + ', root ' + R.log.head.root.slice(0, 16) + '…' });
  }
  return T;
}

// ---------- Full verifier (expert level) ----------
// onStep(name, ok, detail) is called as verification proceeds; yieldFn keeps the interface responsive
async function verifyAll(R, GROUPS, onStep, yieldFn = async () => {}, opts = {}) {
  let allOk = true;
  const step = (level, name, ok, detail) => { if (!ok) allOk = false; onStep({ level, name, ok, detail: detail || '' }); };
  const G = makeGroup(R.group);
  // 1. Parameters
  const known = Object.values(GROUPS).find(g => g.seed === R.group.seed && g.counter === R.group.counter && g.p === R.group.p && g.g === R.group.g);
  if (opts.fullParams) for (const [n, ok] of checkGroupParams(R.group, 8)) step(3, 'Parameters: ' + n, ok);
  else step(3, 'Group parameters match those published in the program (full primality check: button “Check the group parameters”)', !!known);
  await yieldFn();
  // 2. Manifest, ceremony, Q
  const cer = R.ceremony; let pokOk = true;
  for (const gd of cer.guardians) gd.commitments.forEach((C, k) => {
    const c = big(gd.pok[k].c), u = big(gd.pok[k].u), Rr = G.mul(G.pw(G.g, u), G.pw(big(C), G.q - c));
    if (G.Hq('pok', gd.index, k, big(C), Rr) !== c) pokOk = false;
  });
  step(3, 'Key ceremony: each holder proved knowledge of their coefficients (Schnorr proofs)', pokOk);
  let K = 1n; for (const gd of cer.guardians) K = G.mul(K, big(gd.commitments[0]));
  step(3, 'Election public key K = product of the holders’ contributions', hx(K) === R.K);
  const Q = G.Hq('Q', G.p, G.g, big(R.K), digestInt(R.manifest), digestInt(cer));
  step(3, 'Election base hash Q recomputed', hx(Q) === R.Q);
  const ctx = { Q, K: R.K, precinct: R.manifest.precinct, kit: R.manifest.kit };
  const lot = drawLots(R.lottery.contributions, R.lottery.participants, R.lottery.witnesses.length || 2, 'witness');
  step(2, 'Witness draw: numbers ' + R.lottery.witnesses.join(', ') + ' follow from the published contributions', canon(lot.chosen) === canon(R.lottery.witnesses));
  await yieldFn();
  // 3. Ballots
  let badSig = [], badProof = [], badCode = [], badReveal = [];
  for (let i = 0; i < R.records.length; i++) {
    const r = R.records[i]; const { sigs, ...body } = r;
    if (!verifySig(G, R.devices.scanner_pk, body, sigs.scanner) || !verifySig(G, R.devices.control_pk, body, sigs.control)) badSig.push(code20(r.code));
    if (ballotCode(G, ctx, r.contests, r.epoch) !== r.code) badCode.push(code20(r.code));
    const e = verifyBallotProofs(G, ctx, r); if (e) badProof.push(code20(r.code) + ' — ' + e);
    if (r.state === 'CHALLENGED') { const v = verifyReveal(G, ctx, r); if (v.err) badReveal.push(code20(r.code) + ' — ' + v.err); }
    if (opts.progress) opts.progress(i + 1, R.records.length);
    if (i % 2 === 1) await yieldFn();
  }
  step(3, 'Signatures of both devices (scanner and control module) on every record — ' + R.records.length + ' records', badSig.length === 0, badSig.length ? 'does not verify: ' + badSig.join(', ') : '');
  step(3, 'The code of each record recomputed from its contents', badCode.length === 0, badCode.join(', '));
  step(3, 'Proofs “0 or 1” and “exactly one option” for every ballot', badProof.length === 0, badProof.join('; '));
  step(1, 'Challenged ballots: revealed random numbers give the published ciphertexts', badReveal.length === 0, badReveal.join('; '));
  const codes = R.records.map(r => r.code); const dup = codes.filter((c, i) => codes.indexOf(c) !== i);
  step(1, 'No two identical codes', dup.length === 0, dup.map(code20).join(', '));
  const sorted = [...codes].sort(); step(3, 'Records are published in code order (the order of voting is not revealed)', canon(sorted) === canon(codes));
  // 4. Station closing report
  const rep = R.closing_report;
  step(3, 'The closing report is signed by both devices', verifySig(G, R.devices.scanner_pk, rep.body, rep.sigs.scanner) && verifySig(G, R.devices.control_pk, rep.body, rep.sigs.control));
  step(3, 'The root of the record tree equals the root in the signed report (records were not changed after closing)', merkleRootHex(R.records) === rep.body.records_root);
  const nCast = R.records.filter(r => r.state === 'CAST').length, nCh = R.records.filter(r => r.state === 'CHALLENGED').length;
  step(1, 'Report counters match the number of records (cast ' + nCast + ', challenged ' + nCh + ')', nCast === rep.body.counters.cast && nCh === rep.body.counters.challenged);
  await yieldFn();
  // 5. Log
  const entries = logEntries(R); const root = merkleRootHex(entries);
  step(3, 'Log: the tree root over ' + entries.length + ' records recomputed and matches the “head”', root === R.log.head.root && entries.length === R.log.head.size);
  step(3, 'The log “head” is signed by the operator', verifySig(G, R.devices.operator_pk, R.log.head, R.log.sig));
  // 6. Tally
  if (R.tally) {
    let prodOk = true, decOk = true, resOk = true; const used = R.tally.guardians_used;
    const Kj = {}; for (const j of used) Kj[j] = guardianPublicShare(G, cer, j);
    for (const c of R.tally.contests) for (const o of c.options) {
      let A = 1n, B = 1n;
      for (const r of R.records) if (r.state === 'CAST') { const s = r.contests.find(x => x.id === c.id).selections.find(x => x.option === o.id); A = G.mul(A, big(s.alpha)); B = G.mul(B, big(s.beta)); }
      if (hx(A) !== o.A || hx(B) !== o.B) prodOk = false;
      let denom = 1n;
      for (const pd of o.partials) {
        const M = big(pd.M), cc = big(pd.c), u = big(pd.u);
        const a1 = G.mul(G.pw(G.g, u), G.pw(Kj[pd.guardian], G.q - cc)), a2 = G.mul(G.pw(A, u), G.pw(M, G.q - cc));
        if (G.Hq('dec', Q, pd.guardian, A, M, a1, a2) !== cc) decOk = false;
        denom = G.mul(denom, G.pw(M, lagrange(G, pd.guardian, used)));
      }
      const gm = G.mul(B, G.pw(denom, G.q - 1n));
      let cur = 1n, found = -1; for (let t = 0; t <= R.records.length; t++) { if (cur === gm) { found = t; break; } cur = G.mul(cur, G.g); }
      if (found !== o.result) resOk = false;
      await yieldFn();
    }
    step(3, 'Encrypted sums = product of the ciphertexts of all cast ballots', prodOk);
    step(3, 'Partial decryptions of the key holders are proved (Chaum–Pedersen)', decOk);
    step(3, 'Result C follows from the partial decryptions', resOk);
  }
  // 7. Witnesses and triggers
  const ws = witnessStatus(R);
  step(1, ws.witnessed ? 'Station witnessed: the report fingerprint held by a witness matched, the turnout count agrees' : 'Station NOT witnessed', ws.witnessed,
    ws.details.map(d => 'witness no.' + d.w.witness + ': fingerprint ' + (d.okFp ? 'matched' : 'did NOT match') + ', turnout by the witness’s count ' + d.w.turnout_count + ' (difference ' + d.diff + ', tolerance ' + ws.tol + ')').join('; ') || 'no witness statements');
  for (const t of evaluateTriggers(R, opts.mirrorHead)) step(1, 'Trigger ' + t.code + (t.fired ? ' FIRED' : ' did not fire') + ' (condition: ' + t.title + ')', !t.fired, t.fired ? t.detail : '');
  return allOk;
}

if (typeof module !== 'undefined') module.exports = { SHA256, sha256hex, utf8, canon, code20, fmtCode, big, hx, makeGroup, modpow, checkGroupParams, keygen, sign, verifySig, ceremony, guardianPublicShare, lagrange, Scanner, ControlModule, dp1bDerive, dp1bCommitment, scannerAlone, processBallot, ballotCode, verifyBallotProofs, verifyReveal, merkleRootHex, mth, leafHash, auditPath, nodeHash, bytesToHex, logEntries, drawLots, fingerprint, witnessStatus, evaluateTriggers, verifyAll, digestInt, Hint, deriveR };
