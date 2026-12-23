#!/usr/bin/env python3
"""Independent verifier for the demonstrator’s election record (WitnessCount project).

A second implementation of verification, written separately from the browser one.
Python 3.8+ standard library only. Usage:

    python3 verify.py election_record.json [--mirror head_copy.json] [--params]

--params  — full check of the group parameters (primality of p, ~5–10 s)
--mirror  — a file with the log “head” saved by a participant (mirror), for comparison (trigger T12)
Exit code 0 — everything matches, 1 — violations found.
"""
import hashlib, json, sys, time

Q = 2**256 - 189  # q from ElectionGuard 2.1

# ---------- hash with field separation (matches the browser implementation) ----------
def _enc(x):
    if isinstance(x, int):
        b = x.to_bytes((x.bit_length() + 7) // 8, 'big') if x else b'\x00'
        return b'\x01' + len(b).to_bytes(4, 'big') + b
    b = str(x).encode('utf-8')
    return b'\x02' + len(b).to_bytes(4, 'big') + b

def H(tag, *items):
    return hashlib.sha256(_enc(tag) + b''.join(_enc(i) for i in items)).digest()

def Hq(tag, *items):
    return int.from_bytes(H(tag, *items), 'big') % Q

def canon(o):
    return json.dumps(o, sort_keys=True, separators=(',', ':'), ensure_ascii=False)

def digest_int(o):
    return int(hashlib.sha256(canon(o).encode('utf-8')).hexdigest(), 16)

def I(h):
    return int(h, 16)

def code20(hexstr):
    alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
    bits = bin(int(hexstr[:26], 16))[2:].zfill(104)
    return ''.join(alphabet[int(bits[i * 5:i * 5 + 5], 2)] for i in range(20))

# ---------- group ----------
class Group:
    def __init__(self, gp):
        self.p, self.g, self.q = I(gp['p']), I(gp['g']), Q
        self.ginv = pow(self.g, Q - 1, self.p)
    def pw(self, b, e):
        return pow(b, e % self.q, self.p)

def derive_r(seed, counter, rbits):
    out, i = b'', 0
    while len(out) * 8 < rbits:
        out += hashlib.sha256(f'{seed}|{counter}|{i}'.encode()).digest(); i += 1
    r = int.from_bytes(out, 'big') >> (len(out) * 8 - rbits)
    r |= 3 << (rbits - 2)
    return r - r % 2

def miller_rabin(n, rounds=12):
    for sp in (3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37):
        if n % sp == 0:
            return n == sp
    d, s = n - 1, 0
    while d % 2 == 0:
        d //= 2; s += 1
    for i in range(rounds):
        a = 2 + int.from_bytes(H('mr', i, n), 'big') % (n - 3)
        x = pow(a, d, n)
        if x in (1, n - 1):
            continue
        for _ in range(s - 1):
            x = x * x % n
            if x == n - 1:
                break
        else:
            return False
    return True

def verify_sig(G, pk_hex, obj, sig):
    try:
        pk, e, s = I(pk_hex), I(sig['e']), I(sig['s'])
        R = G.pw(G.g, s) * G.pw(pk, Q - e) % G.p
        return Hq('sig', pk, R, digest_int(obj)) == e
    except Exception:
        return False

# ---------- Merkle tree (RFC 9162) ----------
def leaf(o):
    return hashlib.sha256(b'\x00' + canon(o).encode('utf-8')).digest()

def mth(leaves):
    n = len(leaves)
    if n == 0:
        return hashlib.sha256(b'').digest()
    if n == 1:
        return leaves[0]
    k = 1
    while k * 2 < n:
        k *= 2
    return hashlib.sha256(b'\x01' + mth(leaves[:k]) + mth(leaves[k:])).digest()

def merkle_root(objs):
    return mth([leaf(o) for o in objs]).hex()

def log_entries(R):
    e = [{'kind': 'manifest', 'manifest': R['manifest']},
         {'kind': 'ceremony', 'group': R['group'], 'ceremony': R['ceremony'], 'K': R['K'], 'Q': R['Q']},
         {'kind': 'devices', 'devices': R['devices']},
         {'kind': 'lottery', 'lottery': R['lottery']}]
    e += [{'kind': 'record', 'record': r} for r in R['records']]
    e.append({'kind': 'closing_report', 'report': R['closing_report']})
    e += [{'kind': 'witness', 'statement': w} for w in R['witness_statements']]
    if R.get('tally'):
        e.append({'kind': 'tally', 'tally': R['tally']})
    return e

def draw_lots(contributions, N, k, tag):
    seed = hashlib.sha256(canon({'tag': tag, 'contributions': contributions}).encode()).hexdigest()
    chosen, i = [], 0
    while len(chosen) < min(k, N):
        x = int(hashlib.sha256(f'{seed}|{i}'.encode()).hexdigest(), 16) % N + 1
        if x not in chosen:
            chosen.append(x)
        i += 1
    return chosen

def fingerprint(report):
    return code20(hashlib.sha256(canon(report).encode('utf-8')).hexdigest())

# ---------- verification ----------
class Report:
    def __init__(self):
        self.ok = True; self.n = 0
    def step(self, name, ok, detail=''):
        self.n += 1
        if not ok:
            self.ok = False
        print(('  [OK]   ' if ok else '  [FAIL] ') + name + (('\n           ' + detail) if (detail and not ok) else ''))

def ballot_code(G, Qb, precinct, kit, rec):
    items = []
    for c in rec['contests']:
        items.append(c['id'])
        for s in c['selections']:
            items += [s['option'], I(s['alpha']), I(s['beta']), I(s['c0']), I(s['c1']), I(s['z0']), I(s['z1'])]
        items += [I(c['sum']['c']), I(c['sum']['z'])]
    return H('code', Qb, precinct, kit, rec['epoch'], *items).hex()

def check_ballot(G, Qb, K, rec):
    for c in rec['contests']:
        aS = bS = 1
        for s in c['selections']:
            al, be = I(s['alpha']), I(s['beta'])
            if not (0 < al < G.p and 0 < be < G.p and pow(al, Q, G.p) == 1 and pow(be, Q, G.p) == 1):
                return 'ciphertext outside the group'
            cc, zz = (I(s['c0']), I(s['c1'])), (I(s['z0']), I(s['z1']))
            A, B = [], []
            for j in (0, 1):
                bj = be * G.ginv % G.p if j else be
                A.append(G.pw(G.g, zz[j]) * G.pw(al, Q - cc[j]) % G.p)
                B.append(G.pw(K, zz[j]) * G.pw(bj, Q - cc[j]) % G.p)
            if (cc[0] + cc[1]) % Q != Hq('sel', Qb, c['id'], s['option'], al, be, A[0], B[0], A[1], B[1]):
                return f"proof “0 or 1” does not verify ({c['id']}/{s['option']})"
            aS, bS = aS * al % G.p, bS * be % G.p
        cs, zs = I(c['sum']['c']), I(c['sum']['z'])
        SA = G.pw(G.g, zs) * G.pw(aS, Q - cs) % G.p
        SB = G.pw(K, zs) * G.pw(bS * G.ginv % G.p, Q - cs) % G.p
        if cs != Hq('sum', Qb, c['id'], aS, bS, SA, SB):
            return f"proof “exactly one option” does not verify ({c['id']})"
    return None

def check_reveal(G, K, rec):
    k, plain = 0, []
    for c in rec['contests']:
        for s in c['selections']:
            rv = rec['reveal'][k]; k += 1
            r = (I(rv['r1']) + I(rv['r2'])) % Q
            if rv['contest'] != c['id'] or rv['option'] != s['option']:
                return None, 'the order of the opening does not match'
            if G.pw(G.g, r) != I(s['alpha']) or (G.g if rv['v'] else 1) * G.pw(K, r) % G.p != I(s['beta']):
                return None, f"the opening does not give the ciphertext ({c['id']}/{s['option']})"
            if rv['v'] == 1:
                plain.append((c['id'], s['option']))
    return plain, None

def lagrange(j, S):
    num = den = 1
    for m in S:
        if m != j:
            num = num * m % Q
            den = den * ((m - j) % Q) % Q
    return num * pow(den, Q - 2, Q) % Q

def main(argv):
    if len(argv) < 2:
        print(__doc__); return 2
    R = json.load(open(argv[1], encoding='utf-8'))
    mirror = None
    if '--mirror' in argv:
        mirror = json.load(open(argv[argv.index('--mirror') + 1], encoding='utf-8'))
        mirror = mirror.get('head', mirror)
    t0 = time.time(); rep = Report()
    G = Group(R['group']); m = R['manifest']
    titles = {c['id']: c['title'] for c in m['contests']}
    otitles = {(c['id'], o['id']): o['title'] for c in m['contests'] for o in c['options']}
    print(f"Verifying election record “{m['title']}“, station {m['precinct']}, group {R['group']['bits']} bits\n")

    print('1. Parameters and keys')
    gp = R['group']; bits = gp['bits']
    r = derive_r(gp['seed'], gp['counter'], bits - 256)
    rep.step(f"p = q·r + 1, r derived from the seed “{gp['seed']}“ (counter {gp['counter']})", G.p == Q * r + 1)
    rep.step('p has %d bits; g = 2^r mod p; g has order q' % bits, G.p.bit_length() == bits and G.g == pow(2, r, G.p) and pow(G.g, Q, G.p) == 1 and G.g != 1)
    if '--params' in argv:
        rep.step('p is prime (Miller–Rabin, 12 rounds)', miller_rabin(G.p))
    cer = R['ceremony']; pok_ok = True; Kp = 1
    for gd in cer['guardians']:
        for k, C in enumerate(gd['commitments']):
            c, u = I(gd['pok'][k]['c']), I(gd['pok'][k]['u'])
            Rr = G.pw(G.g, u) * G.pw(I(C), Q - c) % G.p
            pok_ok &= Hq('pok', gd['index'], k, I(C), Rr) == c
        Kp = Kp * I(gd['commitments'][0]) % G.p
    rep.step('Holders proved knowledge of their coefficients (Schnorr)', pok_ok)
    rep.step('K = product of the holders’ contributions', format(Kp, 'x') == R['K'])
    K = I(R['K'])
    Qb = Hq('Q', G.p, G.g, K, digest_int(m), digest_int(cer))
    rep.step('Election base hash Q', format(Qb, 'x') == R['Q'])
    lot = R['lottery']
    rep.step(f"Drawing witnesses {lot['witnesses']} reproduced from the contributions", draw_lots(lot['contributions'], lot['participants'], len(lot['witnesses']) or 2, 'witness') == lot['witnesses'])

    print('\n2. Ballots')
    bad_sig, bad_code, bad_proof, bad_rev, revealed = [], [], [], [], []
    for i, rec in enumerate(R['records']):
        body = {k: v for k, v in rec.items() if k != 'sigs'}
        if not (verify_sig(G, R['devices']['scanner_pk'], body, rec['sigs']['scanner']) and verify_sig(G, R['devices']['control_pk'], body, rec['sigs']['control'])):
            bad_sig.append(code20(rec['code']))
        if ballot_code(G, Qb, m['precinct'], m['kit'], rec) != rec['code']:
            bad_code.append(code20(rec['code']))
        e = check_ballot(G, Qb, K, rec)
        if e:
            bad_proof.append(code20(rec['code']) + ' — ' + e)
        if rec['state'] == 'CHALLENGED':
            plain, err = check_reveal(G, K, rec)
            if err:
                bad_rev.append(code20(rec['code']) + ' — ' + err)
            else:
                revealed.append((code20(rec['code']), plain))
        print(f"\r  ... {i + 1}/{len(R['records'])}", end='', flush=True)
    print('\r', end='')
    rep.step(f"Signatures of the scanner and control module on {len(R['records'])} records", not bad_sig, ', '.join(bad_sig))
    rep.step('Record codes recomputed', not bad_code, ', '.join(bad_code))
    rep.step('Proofs “0 or 1” and “exactly one option”', not bad_proof, '; '.join(bad_proof))
    rep.step('Challenged ballots: the opening matches', not bad_rev, '; '.join(bad_rev))
    for c, plain in revealed:
        print(f"           challenged {c[:5]} {c[5:10]} {c[10:15]} {c[15:]}: inside was — " + '; '.join(f"{titles[a]}: {otitles[(a, b)]}" for a, b in plain))
    codes = [r_['code'] for r_ in R['records']]
    rep.step('No identical codes (T19)', len(set(codes)) == len(codes))
    rep.step('Records are ordered by code', codes == sorted(codes))

    print('\n3. Station closing report and log')
    cr = R['closing_report']; body = cr['body']
    rep.step('Report signed by both devices', verify_sig(G, R['devices']['scanner_pk'], body, cr['sigs']['scanner']) and verify_sig(G, R['devices']['control_pk'], body, cr['sigs']['control']))
    rep.step('Root of the record tree = root in the signed report', merkle_root(R['records']) == body['records_root'])
    ncast = sum(1 for x in R['records'] if x['state'] == 'CAST'); nch = len(R['records']) - ncast
    rep.step(f'Report counters: cast {ncast}, challenged {nch}', body['counters']['cast'] == ncast and body['counters']['challenged'] == nch)
    ent = log_entries(R)
    rep.step(f'Log root ({len(ent)} records) matches the “head”', merkle_root(ent) == R['log']['head']['root'] and len(ent) == R['log']['head']['size'])
    rep.step('The log “head” is signed by the operator', verify_sig(G, R['devices']['operator_pk'], R['log']['head'], R['log']['sig']))
    if mirror:
        rep.step('T12: the “head” matches the mirror copy', mirror['size'] == R['log']['head']['size'] and mirror['root'] == R['log']['head']['root'],
                 f"mirror {mirror['root'][:16]}…, record {R['log']['head']['root'][:16]}…")

    K_res = {}
    if R.get('tally'):
        print('\n4. Tally')
        T = R['tally']; used = T['guardians_used']
        Kj = {}
        for j in used:
            acc = 1
            for gd in cer['guardians']:
                for k, C in enumerate(gd['commitments']):
                    acc = acc * pow(I(C), pow(j, k, Q), G.p) % G.p
            Kj[j] = acc
        prod_ok = dec_ok = res_ok = True
        for c in T['contests']:
            for o in c['options']:
                A = B = 1
                for rec in R['records']:
                    if rec['state'] != 'CAST':
                        continue
                    s = next(x for x in next(y for y in rec['contests'] if y['id'] == c['id'])['selections'] if x['option'] == o['id'])
                    A, B = A * I(s['alpha']) % G.p, B * I(s['beta']) % G.p
                prod_ok &= (format(A, 'x') == o['A'] and format(B, 'x') == o['B'])
                denom = 1
                for pd in o['partials']:
                    M, cc, u = I(pd['M']), I(pd['c']), I(pd['u'])
                    a1 = G.pw(G.g, u) * G.pw(Kj[pd['guardian']], Q - cc) % G.p
                    a2 = G.pw(A, u) * G.pw(M, Q - cc) % G.p
                    dec_ok &= Hq('dec', Qb, pd['guardian'], A, M, a1, a2) == cc
                    denom = denom * G.pw(M, lagrange(pd['guardian'], used)) % G.p
                gm = B * pow(denom, Q - 1, G.p) % G.p
                cur, found = 1, -1
                for t in range(len(R['records']) + 1):
                    if cur == gm:
                        found = t; break
                    cur = cur * G.g % G.p
                res_ok &= found == o['result']
                K_res[(c['id'], o['id'])] = found
        rep.step('Encrypted sums = product of cast ballots', prod_ok)
        rep.step(f'Partial decryptions of the holders {used} proved', dec_ok)
        rep.step('Result C obtained from the decryptions', res_ok)

    print('\n5. Three numbers for the station: H (hand count), S (scanner), C (cryptography)')
    for c in m['contests']:
        print(f"  {c['title']}")
        for o in c['options']:
            P_, S_ = body['manual_P'][c['id']][o['id']], body['scanner_S'][c['id']][o['id']]
            print(f"     {o['title']:<20} H={P_:<5} S={S_:<5} C={K_res.get((c['id'], o['id']), '—')}")

    print('\n6. Witnesses and triggers')
    fp = fingerprint(cr); cast = body['counters']['cast']; tol = max(1, round(cast * 0.02))
    witnessed = False
    for w in R['witness_statements']:
        ok = w['report_fingerprint'] == fp and w['present_open'] and w['present_close'] and abs(w['turnout_count'] - cast) <= tol
        witnessed |= ok
        print(f"  witness no.{w['witness']}: fingerprint {'matched' if w['report_fingerprint'] == fp else 'did NOT match'}, turnout count {w['turnout_count']} with {cast} cast (tolerance {tol})")
    rep.step('Station witnessed', witnessed, '' if witnessed else 'the station’s votes will be compared with the margin (T15)')
    lim = max(2, -(-cast * 5 // 1000))
    t1 = [otitles[(c['id'], o['id'])] for c in m['contests'] for o in c['options'] if abs(body['manual_P'][c['id']][o['id']] - body['scanner_S'][c['id']][o['id']]) > lim]
    rep.step('T1: |H − S| within max(2; 0.5%)', not t1, ', '.join(t1))
    rep.step('T2: number of records = number of ballots in the box', ncast == body['ballots_in_box'], f"records {ncast}, in the box {body['ballots_in_box']}")
    if K_res:
        t3 = [otitles[k] for k, v in K_res.items() if v != body['scanner_S'][k[0]][k[1]]]
        rep.step('T3: S = C', not t3, ', '.join(t3))
    rep.step('T4: fingerprint held by witnesses = published report', all(w['report_fingerprint'] == fp for w in R['witness_statements']))
    if not witnessed:
        t15 = []
        for c in m['contests']:
            v = sorted((body['manual_P'][c['id']][o['id']] for o in c['options']), reverse=True)
            if cast >= v[0] - (v[1] if len(v) > 1 else 0):
                t15.append(c['title'])
        rep.step('T15: outcome witnessed', not t15, 'outcome not witnessed: ' + ', '.join(t15))
    refusals = body['counters'].get('refusals', 0); passes = body['counters']['cast'] + body['counters']['challenged']
    rep.step('T21: device refusals ≤ 1%', passes == 0 or refusals / passes <= 0.01)

    print(f"\nResult: {'EVERYTHING MATCHES' if rep.ok else 'VIOLATIONS FOUND'} ({rep.n} checks, {time.time() - t0:.1f} s)")
    return 0 if rep.ok else 1

if __name__ == '__main__':
    sys.exit(main(sys.argv))
