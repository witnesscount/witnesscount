#!/usr/bin/env python3
"""
Exhaustive (exact) check of DP-1 sanitization claims in toy groups.
Stage 2 of the "verification and recognition" programme. Standard library only.

What is checked (all by full enumeration, no sampling unless stated):
 C1  Correctness: every DP-1 output verifies (all scanner + module randomness).
 C2  Forward sanitization (malicious scanner, honest module), DP-1 and DP-1b:
     for EVERY deterministic scanner strategy (r1, t, c_s, z_s) that passes the
     module's check, the distribution of the published transcript over the module's
     randomness equals the distribution of an honest single prover's proof
     for a fresh encryption of the same vote.
 C3  Reverse direction, DP-1 (current): a module that sees the scanner's
     ciphertext before choosing r2 can steer a public bit (here: a fixed
     "attacker predicate" of alpha') to any value it wants -> covert channel.
 C4  Reverse direction, DP-1b (fix): for EVERY fixed (committed) module randomness,
     the published transcript over the honest scanner's randomness has exactly
     the honest-prover distribution -> no steering possible (except abort).
 C5  Sensitivity control, DP-1b: with a commitment that does not hide the seed,
     a scanner that sees it first steers a public bit -> P3 for DP-1b is
     computational and rests on the hiding of the commitment.
 Note: C2 uses scanner strategies that do not depend on the module's commitment.
The hash H is replaced by an arbitrary fixed function; the algebraic claims
must hold for ANY H, so this is a stronger check than with a random oracle.
Toy groups: p = 2q+1 safe primes, g of order q.
"""
import itertools, sys
BROKEN = False
from collections import Counter

def setup(q):
    p = 2*q + 1
    for g in range(2, p):
        if pow(g, q, p) == 1 and g != 1:
            break
    s = 3 % q or 1                   # election secret key (any nonzero)
    K = pow(g, s, p)
    return p, g, K

def H(q, *xs):                       # arbitrary deterministic "hash" into Z_q
    h = 0x9E3779B1
    for x in xs:
        h = (h * 1000003 ^ (x + 0x7F4A7C15)) & 0xFFFFFFFFFFFF
    return h % q

def is_prime(n):
    return n > 1 and all(n % d for d in range(2, int(n**0.5) + 1))

def run(q, sample=None, seed=1):
    import random
    rng = random.Random(seed)
    assert is_prime(q) and is_prime(2*q + 1), "need a safe prime p = 2q+1"
    p, g, K = setup(q)
    inv = lambda x: pow(x, p - 2, p)
    Z = range(q)

    def verify(al, be, pr):
        (A0, B0, c0, z0), (A1, B1, c1, z1) = pr
        if (c0 + c1) % q != H(q, al, be, A0, B0, A1, B1): return False
        for j, (A, B, c, z) in enumerate(pr):
            if pow(g, z, p) != A * pow(al, c, p) % p: return False
            if pow(K, z, p) != B * pow(be * inv(pow(g, j, p)) % p, c, p) % p: return False
        return True

    def scanner_first(v, r1, t, cs, zs):
        al, be = pow(g, r1, p), pow(g, v, p) * pow(K, r1, p) % p
        sim = 1 - v; a, b = [0, 0], [0, 0]
        a[sim] = pow(g, zs, p) * inv(pow(al, cs, p)) % p
        b[sim] = pow(K, zs, p) * inv(pow(be * inv(pow(g, sim, p)) % p, cs, p)) % p
        a[v], b[v] = pow(g, t, p), pow(K, t, p)
        return al, be, a, b

    def scanner_resp(v, r1, t, cs, zs, cp):
        sim = 1 - v; c, z = [0, 0], [0, 0]
        c[sim], z[sim] = cs, zs
        c[v] = (cp - cs) % q; z[v] = (t + c[v] * r1) % q
        return c, z

    def module(al, be, a, b, r2, d0, d1, e):
        if BROKEN: e = 0                 # negative control: no challenge-share shift
        d, eps = [d0, d1], [e, (-e) % q]
        al2, be2 = al * pow(g, r2, p) % p, be * pow(K, r2, p) % p
        A = [a[j] * pow(g, d[j], p) * inv(pow(al2, eps[j], p)) % p for j in (0, 1)]
        B = [b[j] * pow(K, d[j], p) * inv(pow(be2 * inv(pow(g, j, p)) % p, eps[j], p)) % p for j in (0, 1)]
        return al2, be2, A, B, H(q, al2, be2, A[0], B[0], A[1], B[1]), d, eps

    def finish(al2, be2, A, B, c, z, d, eps, r2):
        return (al2, be2, tuple((A[j], B[j], (c[j] + eps[j]) % q, (z[j] + d[j] + r2 * c[j]) % q) for j in (0, 1)))

    def dp1(v, s_rand, m_rand):
        r1, t, cs, zs = s_rand; r2, d0, d1, e = m_rand
        al, be, a, b = scanner_first(v, r1, t, cs, zs)
        al2, be2, A, B, cp, d, eps = module(al, be, a, b, r2, d0, d1, e)
        c, z = scanner_resp(v, r1, t, cs, zs, cp)
        for j in (0, 1):  # module's check on the ORIGINAL statement
            assert pow(g, z[j], p) == a[j] * pow(al, c[j], p) % p
            assert pow(K, z[j], p) == b[j] * pow(be * inv(pow(g, j, p)) % p, c[j], p) % p
        return finish(al2, be2, A, B, c, z, d, eps, r2)

    def honest_dist(v):   # honest single prover, fresh randomness r', t', c_s', z_s'
        D = Counter()
        for r, t, cs, zs in itertools.product(Z, repeat=4):
            al, be, a, b = scanner_first(v, r, t, cs, zs)
            c, z = scanner_resp(v, r, t, cs, zs, H(q, al, be, a[0], b[0], a[1], b[1]))
            D[(al, be, tuple((a[j], b[j], c[j], z[j]) for j in (0, 1)))] += 1
        return D

    global BROKEN
    res = {}
    # C0 negative control: a sanitizer WITHOUT the challenge-share shift must FAIL the C2 test
    BROKEN = True
    bad = 0; strats0 = list(itertools.product(Z, repeat=4))[:60]
    HD0 = honest_dist(0)
    for s_rand in strats0:
        D = Counter(dp1(0, s_rand, m) for m in itertools.product(Z, repeat=4))
        if D != HD0: bad += 1
    BROKEN = False
    res['C0 negative control (module without eps-shift): strategies flagged as leaking'] = f"{bad}/{len(strats0)}  (must be > 0: the test can detect a channel)"
    # C1 + C2: every scanner strategy, distribution over module randomness
    ok_all, mism, n_strat = True, 0, 0
    for v in (0, 1):
        HD = honest_dist(v)
        strats = list(itertools.product(Z, repeat=4))
        if sample: strats = rng.sample(strats, sample)
        for s_rand in strats:
            n_strat += 1
            D = Counter()
            for m_rand in itertools.product(Z, repeat=4):
                out = dp1(v, s_rand, m_rand)
                if not verify(*out): ok_all = False
                D[out] += 1
            if D != HD: mism += 1
    res['C1 correctness (all runs verify)'] = ok_all
    res['C2 forward sanitization: strategies checked'] = n_strat
    res['C2 strategies whose output distribution != honest'] = mism

    # C3: reverse direction, DP-1. Module wants public bit pred(alpha') == leak.
    pred = lambda x: x % 2
    steer_ok = 0; total = 0
    for v in (0, 1):
        for s_rand in itertools.product(Z, repeat=4):
            al = pow(g, s_rand[0], p)
            for leak in (0, 1):
                total += 1
                # module grinds r2 AFTER seeing alpha
                if any(pred(al * pow(g, r2, p) % p) == leak for r2 in Z):
                    steer_ok += 1
    res['C3 DP-1: module steers public bit to chosen value (cases)'] = f"{steer_ok}/{total}"

    # C4: DP-1b. Module randomness fixed (committed) BEFORE scanner message.
    mism_b, n_b = 0, 0
    for v in (0, 1):
        HD = honest_dist(v)
        mstrats = list(itertools.product(Z, repeat=4))
        if sample: mstrats = rng.sample(mstrats, sample)
        for m_rand in mstrats:
            n_b += 1
            D = Counter(dp1(v, s_rand, m_rand) for s_rand in itertools.product(Z, repeat=4))
            if D != HD: mism_b += 1
    res['C4 DP-1b: committed module strategies checked'] = n_b
    res['C4 committed module strategies whose output != honest'] = mism_b

    # C5 sensitivity control for DP-1b: if the commitment does NOT hide the seed
    # (e.g. h_M = seed), the scanner knows r2 before its first message and can
    # choose r1 so that a public bit of alpha' = g^(r1+r2) takes a chosen value.
    # Shows that P3 for DP-1b rests on the hiding of the commitment.
    steer5 = 0; total5 = 0
    mstrats = list(itertools.product(Z, repeat=4))
    if sample: mstrats = rng.sample(mstrats, sample)
    for v in (0, 1):
        for m_rand in mstrats:
            r2 = m_rand[0]
            for leak in (0, 1):
                total5 += 1
                for r1 in Z:
                    if pred(pow(g, (r1 + r2) % q, p)) == leak:
                        out = dp1(v, (r1, 1, 1, 1), m_rand)
                        if verify(*out) and pred(out[0]) == leak: steer5 += 1
                        break
    res['C5 DP-1b with NON-hiding commitment: scanner steers public bit (cases)'] = f"{steer5}/{total5}  (control: P3 for DP-1b needs a hiding commitment)"
    return p, g, res

if __name__ == '__main__':
    # usage: dp1_exhaustive.py [q [sample]]   default: q=5 full enumeration, then q=11 with 150 sampled strategies
    runs = [(int(sys.argv[1]), int(sys.argv[2]) if len(sys.argv) > 2 else None)] if len(sys.argv) > 1 else [(5, None), (11, 150)]
    for q, sample in runs:
        p, g, res = run(q, sample)
        print(f"== toy group p={p}, q={q}, g={g}")
        print("   mode:", "full enumeration of all strategies" if not sample else f"{sample} random strategies per vote value; module/scanner randomness still fully enumerated")
        for k, v in res.items():
            print(f"   {k}: {v}")
