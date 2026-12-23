#!/usr/bin/env python3
"""
DP-1 / DP-1b: attack demonstrations at realistic exponent size (256-bit q).
Stage 2 of the "verification and recognition" programme. Standard library only.
Usage: python3 dp1_attacks.py [p_bits=1024] [N=200]

A1  Reverse direction (malicious control module, honest scanner).
    DP-1 (current): the module sees the scanner's ciphertext before choosing its
    re-randomizer r2 and "grinds" r2 until a keyed hash of the PUBLISHED alpha'
    carries k bits it wants to leak (here: the ballot's position in the queue).
    DP-1b (fix): the module commits to a seed before seeing anything; r2, delta, eps
    are derived from the seed; the scanner checks the derivation. Grinding is impossible.
A2  "Answer twice" (malicious module asks the scanner a second challenge for the
    same first message, e.g. disguised as a retry). The branch whose challenge share
    changes is the real one -> the vote leaks, and the scanner's randomness r1 is extracted.
    Requirement: the scanner answers at most one challenge per first message.
A3  Refusal channel (malicious scanner). (a) Targeted: refuse once iff vote = 1.
    (b) Rejection sampling: refuse until a keyed bit of the public challenge equals the vote.
    Both are visible as refusals; DP-1/DP-1b cannot remove them (no protocol can).
"""
import hashlib, hmac, secrets, sys, random, math

def is_prime(n, k=30):
    if n < 2: return False
    for sp in (2,3,5,7,11,13,17,19,23,29,31,37):
        if n % sp == 0: return n == sp
    d, s = n-1, 0
    while d % 2 == 0: d //= 2; s += 1
    for _ in range(k):
        a = random.randrange(2, n-1); x = pow(a, d, n)
        if x in (1, n-1): continue
        for _ in range(s-1):
            x = x*x % n
            if x == n-1: break
        else: return False
    return True

random.seed(1)
QB, PB = 256, int(sys.argv[1]) if len(sys.argv) > 1 else 1024
N = int(sys.argv[2]) if len(sys.argv) > 2 else 200
while True:
    q = random.getrandbits(QB) | (1 << (QB-1)) | 1
    if is_prime(q): break
while True:
    k = random.getrandbits(PB-QB) | (1 << (PB-QB-1)); k -= k % 2
    p = k*q + 1
    if p.bit_length() == PB and is_prime(p): break
g = pow(2, (p-1)//q, p)
inv = lambda x: pow(x, p-2, p)
rnd = lambda: secrets.randbelow(q)
K = pow(g, rnd(), p)

def enc_int(x): b = x.to_bytes((x.bit_length()+7)//8 or 1, 'big'); return len(b).to_bytes(4, 'big') + b
def H(*xs):
    h = hashlib.sha256()
    for x in xs: h.update(enc_int(x))
    return int.from_bytes(h.digest(), 'big') % q
def prf(key, *xs):   # keyed hash known only to the attacker (backdoor key)
    return int.from_bytes(hmac.new(key, b''.join(enc_int(x) for x in xs), 'sha256').digest(), 'big')

def verify(al, be, pr):
    (A0,B0,c0,z0),(A1,B1,c1,z1) = pr
    if (c0+c1) % q != H(al, be, A0, B0, A1, B1): return False
    for j,(A,B,c,z) in enumerate(pr):
        if pow(g,z,p) != A*pow(al,c,p) % p: return False
        if pow(K,z,p) != B*pow(be*inv(pow(g,j,p)) % p, c, p) % p: return False
    return True

class Scanner:
    """Honest scanner by default. answer_once=True enforces the 'one challenge per first message' rule."""
    def __init__(self, answer_once=True): self.answer_once = answer_once
    def first(self, v):
        self.v, self.r1 = v, rnd(); s = 1 - v
        self.al, self.be = pow(g, self.r1, p), pow(g, v, p)*pow(K, self.r1, p) % p
        self.cs, self.zs, self.t = rnd(), rnd(), rnd()
        a, b = [0,0], [0,0]
        a[s] = pow(g, self.zs, p)*inv(pow(self.al, self.cs, p)) % p
        b[s] = pow(K, self.zs, p)*inv(pow(self.be*inv(pow(g, s, p)) % p, self.cs, p)) % p
        a[v], b[v] = pow(g, self.t, p), pow(K, self.t, p)
        self.a, self.b, self.answered = a, b, False
        return self.al, self.be, a, b
    def respond(self, cp):
        if self.answer_once and self.answered: return None      # refuses a second challenge
        self.answered = True
        v, s = self.v, 1 - self.v; c, z = [0,0], [0,0]
        c[s], z[s] = self.cs, self.zs
        c[v] = (cp - self.cs) % q; z[v] = (self.t + c[v]*self.r1) % q
        return c, z

def sanitize(al, be, a, b, r2, d, e):
    eps = [e, (-e) % q]
    al2, be2 = al*pow(g, r2, p) % p, be*pow(K, r2, p) % p
    A = [a[j]*pow(g, d[j], p)*inv(pow(al2, eps[j], p)) % p for j in (0,1)]
    B = [b[j]*pow(K, d[j], p)*inv(pow(be2*inv(pow(g, j, p)) % p, eps[j], p)) % p for j in (0,1)]
    return al2, be2, A, B, H(al2, be2, A[0], B[0], A[1], B[1]), eps

def publish(al2, be2, A, B, c, z, d, eps, r2):
    return al2, be2, [(A[j], B[j], (c[j]+eps[j]) % q, (z[j]+d[j]+r2*c[j]) % q) for j in (0,1)]

def derive(seed, idx):   # DP-1b: module randomness derived from a committed seed
    return [H(0xD1, seed, idx, i) for i in range(4)]     # r2, d0, d1, e

KEY = b'backdoor-key-known-to-attacker'
KBITS = 8
def leak_field(al2): return prf(KEY, al2) % (1 << KBITS)

def a1_dp1(N):
    """Malicious module in DP-1: grind r2 so that leak_field(alpha') = queue position mod 2^k."""
    sc = Scanner(); hit = tries = valid = 0
    for pos in range(N):
        v = secrets.randbelow(2)
        al, be, a, b = sc.first(v)
        target = pos % (1 << KBITS)
        while True:                       # grinding: needs only the scanner's alpha
            r2 = rnd(); tries += 1
            if leak_field(al*pow(g, r2, p) % p) == target: break
        d, e = [rnd(), rnd()], rnd()
        al2, be2, A, B, cp, eps = sanitize(al, be, a, b, r2, d, e)
        c, z = sc.respond(cp)
        out = publish(al2, be2, A, B, c, z, d, eps, r2)
        valid += verify(*out)
        hit += leak_field(out[0]) == target     # outside attacker reads public data only
    return valid, hit, tries / N

def a1_dp1b(N):
    """Malicious module in DP-1b: it must commit to its seed BEFORE the scanner's first message.
    Best it can do: pick the seed at random (it cannot predict alpha). Scanner checks derivation."""
    sc = Scanner(); hit = valid = 0
    for pos in range(N):
        v = secrets.randbelow(2)
        seed = secrets.randbits(256); hM = H(0xC0, seed)       # 1. module -> scanner: commitment
        al, be, a, b = sc.first(v)                             # 2. scanner -> module: first message
        r2, d0, d1, e = derive(seed, pos)                      # 3. module reveals seed; scanner re-derives
        assert H(0xC0, seed) == hM                             #    scanner's check of the commitment
        al2, be2, A, B, cp, eps = sanitize(al, be, a, b, r2, [d0, d1], e)
        # scanner recomputes cp itself from (al,be,a,b) and the derived values; refuses on mismatch
        assert cp == sanitize(al, be, a, b, r2, [d0, d1], e)[4]
        c, z = sc.respond(cp)
        out = publish(al2, be2, A, B, c, z, [d0, d1], eps, r2)
        valid += verify(*out)
        hit += leak_field(out[0]) == pos % (1 << KBITS)
    return valid, hit

def a2(N, answer_once):
    """Malicious module asks a second challenge for the same first message."""
    sc = Scanner(answer_once=answer_once); vote_hit = r1_hit = blocked = 0
    for _ in range(N):
        v = secrets.randbelow(2)
        al, be, a, b = sc.first(v)
        res1 = sc.respond(rnd()); res2 = sc.respond(rnd())
        if res2 is None:
            blocked += 1; vote_hit += secrets.randbelow(2) == v; continue
        (c, z), (c2, z2) = res1, res2
        real = 0 if c[0] != c2[0] else 1           # the simulated branch keeps its challenge share
        vote_hit += real == v
        r1 = (z[real]-z2[real]) * pow((c[real]-c2[real]) % q, -1, q) % q
        r1_hit += pow(g, r1, p) == al              # scanner's encryption randomness extracted
    return vote_hit, r1_hit, blocked

def a3(N):
    """Refusal channel of a malicious scanner (module honest, DP-1 or DP-1b alike)."""
    # (a) targeted: one designated ballot; refuse once iff v == 1; an observer sees the refusal.
    hit_a = 0
    for _ in range(N):
        v = secrets.randbelow(2); refused = (v == 1)
        hit_a += (1 if refused else 0) == v
    # (b) rejection sampling: refuse until keyed bit of the public challenge equals v.
    sc = Scanner(); hit_b = refusals = 0
    for _ in range(N):
        v = secrets.randbelow(2)
        while True:
            al, be, a, b = sc.first(v)
            r2, d, e = rnd(), [rnd(), rnd()], rnd()
            al2, be2, A, B, cp, eps = sanitize(al, be, a, b, r2, d, e)
            if prf(KEY, cp) % 2 == v: break      # scanner sees cp before answering
            refusals += 1                        # visible refusal; voter re-inserts; fresh run
        c, z = sc.respond(cp)
        out = publish(al2, be2, A, B, c, z, d, eps, r2)
        pub_c = (out[2][0][2] + out[2][1][2]) % q
        hit_b += prf(KEY, pub_c) % 2 == v
    return hit_a, hit_b, refusals

def h2(x): return 0 if x in (0, 1) else -x*math.log2(x) - (1-x)*math.log2(1-x)

if __name__ == '__main__':
    print(f"group: p={PB} bit, q={QB} bit; N={N} ballots per experiment; leaked field = {KBITS} bits")
    v1, h1, t1 = a1_dp1(N)
    print(f"A1 DP-1  (module grinds r2): proofs valid {v1}/{N}; outsider reads queue position from public data {h1}/{N}; avg grinding tries {t1:.0f} (~2^{KBITS})")
    v1b, h1b = a1_dp1b(N)
    print(f"A1 DP-1b (committed seed):   proofs valid {v1b}/{N}; outsider reads queue position {h1b}/{N} (chance ~ {N/2**KBITS:.1f})")
    vh, rh, bl = a2(N, answer_once=False)
    print(f"A2 scanner answers twice:     module learns vote {vh}/{N}; extracts scanner randomness r1 {rh}/{N}")
    vh, rh, bl = a2(N, answer_once=True)
    print(f"A2 scanner answers once:      second challenge refused {bl}/{N}; module guesses vote {vh}/{N} (~50%)")
    ha, hb, rf = a3(N)
    print(f"A3a targeted refusal:          observer learns targeted vote {ha}/{N} at cost of {N//2} expected refusals over {N} targets (1 per target with vote=1)")
    print(f"A3b rejection sampling:        outsider reads vote {hb}/{N}; refusals {rf} = {rf/N:.2f} per ballot (threshold T21 = 0.01)")
    for rho in (0.01, 0.003):
        print(f"    info bound if observers see WHICH ballots are refused, refusal rate {rho}: <= {h2(rho):.3f} bit/ballot = {h2(rho)/rho:.1f} bit per refusal; "
              f"if only the station counter is public: <= log2(#possible counts) ~ {math.log2(1000*rho+1):.1f} bits per 1000-ballot station")
