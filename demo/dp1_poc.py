# PoC: two-party (scanner C4 + control module C4K) disjunctive Chaum-Pedersen proof
# with reverse-firewall sanitization (protocol "DP-1"). Toy-size Schnorr group for speed.
import hashlib, secrets, sys, time, random

def is_prime(n, k=30):
    if n < 2: return False
    for sp in (2,3,5,7,11,13,17,19,23,29,31,37):
        if n % sp == 0: return n == sp
    d, s = n-1, 0
    while d % 2 == 0: d//=2; s+=1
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
while True:
    q = random.getrandbits(QB) | (1 << (QB-1)) | 1
    if is_prime(q): break
while True:
    k = random.getrandbits(PB-QB) | (1 << (PB-QB-1)); k -= k % 2
    p = k*q + 1
    if p.bit_length() == PB and is_prime(p): break
g = pow(2, (p-1)//q, p); assert g != 1 and pow(g, q, p) == 1

def H(*xs):
    h = hashlib.sha256()
    for x in xs:
        b = x.to_bytes((x.bit_length()+7)//8 or 1, 'big'); h.update(len(b).to_bytes(4,'big') + b)
    return int.from_bytes(h.digest(), 'big') % q
inv = lambda x: pow(x, p-2, p)
rnd = lambda: secrets.randbelow(q)
s = rnd(); K = pow(g, s, p)

def verify(alpha, beta, pr):
    (A0,B0,c0,z0),(A1,B1,c1,z1) = pr
    if (c0 + c1) % q != H(alpha, beta, A0, B0, A1, B1): return False
    for j,(A,B,c,z) in enumerate(pr):
        if pow(g,z,p) != A*pow(alpha,c,p) % p: return False
        if pow(K,z,p) != B*pow(beta*inv(pow(g,j,p)) % p, c, p) % p: return False
    return True

class Scanner:  # C4; if malicious, hides the vote in its free choice of the simulated challenge
    def __init__(self, malicious=False): self.mal = malicious
    def commit(self, v):
        self.v, self.r1 = v, rnd()
        self.alpha, self.beta = pow(g, self.r1, p), pow(g, v, p)*pow(K, self.r1, p) % p
        sim = 1 - v
        self.c_sim = (H(0xC0DE, self.alpha) * 2 + v) % q if self.mal else rnd()   # covert: low bit = vote
        self.z_sim = rnd(); self.t = rnd()
        a, b = [0,0], [0,0]
        a[sim] = pow(g, self.z_sim, p) * inv(pow(self.alpha, self.c_sim, p)) % p
        b[sim] = pow(K, self.z_sim, p) * inv(pow(self.beta*inv(pow(g,sim,p)) % p, self.c_sim, p)) % p
        a[v], b[v] = pow(g, self.t, p), pow(K, self.t, p)
        return self.alpha, self.beta, a, b
    def respond(self, cprime):
        v, sim = self.v, 1 - self.v
        c, z = [0,0], [0,0]
        c[sim], z[sim] = self.c_sim, self.z_sim
        c[v] = (cprime - self.c_sim) % q; z[v] = (self.t + c[v]*self.r1) % q
        return c, z
    def prove_alone(self, v):   # old one-party mode (spec v2.0 before stage 6)
        alpha, beta, a, b = self.commit(v)
        c, z = self.respond(H(alpha, beta, a[0], b[0], a[1], b[1]))
        return alpha, beta, [(a[j], b[j], c[j], z[j]) for j in (0,1)]

class ControlModule:  # C4K: never learns v
    def run(self, scanner, v):
        alpha, beta, a, b = scanner.commit(v)
        r2, d, e = rnd(), [rnd(), rnd()], rnd()
        eps = [e, (-e) % q]
        al2, be2 = alpha*pow(g,r2,p) % p, beta*pow(K,r2,p) % p
        A = [a[j]*pow(g,d[j],p)*inv(pow(al2,eps[j],p)) % p for j in (0,1)]
        B = [b[j]*pow(K,d[j],p)*inv(pow(be2*inv(pow(g,j,p)) % p, eps[j], p)) % p for j in (0,1)]
        cp = H(al2, be2, A[0], B[0], A[1], B[1])
        c, z = scanner.respond(cp)
        assert (c[0]+c[1]) % q == cp
        for j in (0,1):   # C4K checks scanner's transcript on the ORIGINAL statement
            assert pow(g,z[j],p) == a[j]*pow(alpha,c[j],p) % p
            assert pow(K,z[j],p) == b[j]*pow(beta*inv(pow(g,j,p)) % p, c[j], p) % p
        pr = [(A[j], B[j], (c[j]+eps[j]) % q, (z[j]+d[j]+r2*c[j]) % q) for j in (0,1)]
        return al2, be2, pr

def attacker_guess(alpha, pr):  # reads the covert bit: low bit of the challenge that is "simulated"
    # tries both branches: if c_j == 2*H(alpha)+ (1-j) then branch j was simulated and vote = 1-j
    for j in (0,1):
        if pr[j][2] == (H(0xC0DE, alpha)*2 + (1-j)) % q: return 1-j
    return random.getrandbits(1)

N = int(sys.argv[2]) if len(sys.argv) > 2 else 400
mal = Scanner(malicious=True); cm = ControlModule()
ok1 = ok2 = hit1 = hit2 = 0; t0 = time.time()
for i in range(N):
    v = secrets.randbelow(2)
    al, be, pr = mal.prove_alone(v); ok1 += verify(al, be, pr); hit1 += attacker_guess(al, pr) == v
    al, be, pr = cm.run(mal, v);     ok2 += verify(al, be, pr); hit2 += attacker_guess(al, pr) == v
dt = time.time() - t0
print(f"p={PB} bit, N={N}")
print(f"one-party (scanner alone): proofs valid {ok1}/{N}; attacker recovers vote {hit1}/{N}")
print(f"two-party DP-1 (scanner+module): proofs valid {ok2}/{N}; attacker recovers vote {hit2}/{N} (≈50% = guessing)")
print(f"time {dt:.1f}s")
