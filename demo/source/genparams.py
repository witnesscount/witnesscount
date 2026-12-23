import hashlib, sys
def is_prime(n, rounds=24):
    if n < 2: return False
    small = [x for x in range(3, 20000, 2) if all(x % d for d in range(3, int(x**0.5)+1, 2))]
    if n % 2 == 0: return n == 2
    for sp in small:
        if n % sp == 0: return n == sp
    d, s = n-1, 0
    while d % 2 == 0: d//=2; s+=1
    # deterministic bases derived from n for reproducibility
    for i in range(rounds):
        a = 2 + int.from_bytes(hashlib.sha256(b'mr' + i.to_bytes(4,'big') + n.to_bytes((n.bit_length()+7)//8,'big')).digest(),'big') % (n-3)
        x = pow(a, d, n)
        if x in (1, n-1): continue
        for _ in range(s-1):
            x = x*x % n
            if x == n-1: break
        else: return False
    return True
def expand(seed, ctr, bits):
    out = b''; i = 0
    while len(out)*8 < bits:
        out += hashlib.sha256(seed.encode() + b'|' + str(ctr).encode() + b'|' + str(i).encode()).digest(); i += 1
    return int.from_bytes(out, 'big') >> (len(out)*8 - bits)
q = 2**256 - 189
assert is_prime(q)
def gen(seed, pbits):
    rbits = pbits - 256
    ctr = 0
    while True:
        r = expand(seed, ctr, rbits) | (3 << (rbits-2)); r -= r % 2
        p = q*r + 1
        if p.bit_length() == pbits and is_prime(p):
            g = pow(2, r, p); assert g != 1 and pow(g, q, p) == 1
            return ctr, p, g
        ctr += 1
for seed, bits in [("Sistema golosovaniya / demonstrator / 2026 / main", 4096), ("Sistema golosovaniya / demonstrator / 2026 / lab", 1024)]:
    ctr, p, g = gen(seed, bits)
    print(bits, seed, ctr); print(hex(p)[2:]); print(hex(g)[2:])
