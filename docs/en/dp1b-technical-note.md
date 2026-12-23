---
title: "DP-1b: Sanitising a Polling-Station Scanner's 0/1 Proofs with a Second Device"
subtitle: "Technical note, version 1.0 (December 2026), WitnessCount project"
---

# DP-1b: sanitising a polling-station scanner's 0/1 proofs with a second device

**Technical note, version 1.0, December 2026. WitnessCount project.**
Licence: CC BY 4.0. Code and models referred to here: Apache-2.0, folder `models/` of the project repository.

> **Status and use of AI — please read first.**
> This note was prepared by the project's author(s) with the help of an AI system (Claude, Anthropic). The AI played the role of an interdisciplinary review group and also did the analysis, the proofs and the machine checks described below. **No human cryptographer has reviewed this note.** Wherever we write "proved", read "proved by us, not yet reviewed". We publish the note precisely to obtain independent review; we would rather learn of an error than keep the construction unchanged. Comments: see `CONTRIBUTING.md` in the repository.
>
> **What this note does not claim.** We do not claim that DP-1b is new as a cryptographic technique: it is, in our assessment, an application of *cryptographic reverse firewalls* for malleable sigma protocols (Mironov–Stephens-Davidowitz 2015; Ganesh–Magri–Venturi 2020) to a specific election setting. We do not claim that any covert channel is "impossible": the refusal channel (§6.3) remains and is quantified.
>
> **Where DP-1b fits.** DP-1b is proposed as an optional **extension for ElectionGuard-style deployments**, not as part of a rival system: the published record keeps the ElectionGuard 2.1 format and, under a stated profile (two-sided identifier, deterministic encrypted ballot nonce, no contest data, coarse time stamps, no published order), is meant to be accepted by an unchanged verifier. ElectionGuard's designers themselves note that a corrupted encrypting device could leak its nonces and that the key holders cannot prevent this (Benaloh et al., USENIX Security 2024). DP-1b closes only the channel through **published data**; the scanner still sees every vote and could store it, which only physical measures counter.

Labels: **[F]** fact with a source opened during this work; **[E]** our estimate; **[P]** our proposal.

---

## 1. Problem

A polling-station kit consists of two devices **from different manufacturers**: a scanner-encryptor S and a control module M. S reads the hand-marked paper ballot, encrypts the mark for each option with exponential ElGamal under the election key, and attaches a non-interactive proof that each ciphertext encrypts 0 or 1 (a disjunctive Chaum–Pedersen proof made non-interactive with Fiat–Shamir, as in ElectionGuard). Ciphertexts are added homomorphically and never decrypted individually. The official result in the overall system is a hand count of the paper, checked by a risk-limiting audit; the encrypted record is an independent second channel that anyone can verify.

**Threat.** Either device may contain a backdoor. The scanner knows the vote. The module does not know the vote, but it does know the order of ballots, the time, and a ballot identifier printed on the paper in invisible ink. If either device can hide what it knows inside **published** numbers, whoever knows the backdoor's secret can link votes to people (for example by combining the published order with someone watching the queue). The classic formulation of this "subliminal channel" problem for voting machines is in Karlof–Sastry–Wagner (2005) and Feldman–Benaloh (2009) [F].

A single honest prover has free choices in the proof: the encryption randomness r, the commitment randomness t, and the simulated branch's challenge share c_σ and response z_σ. A backdoored scanner can, for instance, put the vote into the low bit of c_σ. A standard verifier cannot notice this, because a backdoored transcript looks like an honest one.

**Goal.** Neither device alone can carry information out through the published record; the module does not learn the vote; the published proof remains sound and is checked by the **unchanged** standard verifier (under the profile of §4.1). The idea is a reverse firewall (Mironov–Stephens-Davidowitz, EUROCRYPT 2015 [F]) for malleable sigma protocols (Ganesh–Magri–Venturi, ICALP 2020 [F]): the module re-randomises the scanner's messages without knowing its witness.

## 2. Notation

- G is a subgroup of prime order q of Z_p^*, generator g. Election key K = g^s; s is threshold-shared among key holders ("guardians") and is assumed honest in this note.
- Ciphertext of v ∈ {0,1}: (α, β) = (g^r, g^v·K^r).
- A 0/1 proof for (α, β) consists, for each branch j ∈ {0,1}, of (A_j, B_j, c_j, z_j) with
  g^{z_j} = A_j·α^{c_j},  K^{z_j} = B_j·(β/g^j)^{c_j},  c_0 + c_1 = H(ctx, α, β, A_0, B_0, A_1, B_1).
  ctx is a strict Fiat–Shamir context. In ElectionGuard 2.1 the challenge is H_q(H_I; 0x24, α, β, A_0, B_0, A_1, B_1) with the key H_I = H(H_E; 0x20, id_B), where H_E = H(H_B; 0x14, K, K̂) is the extended base hash (election parameters, manifest, vote key K and ballot-data key K̂) and id_B is a 256-bit ballot identifier (ElectionGuard 2.1 specification, eq. (30), (32), (41), pp. 28–34 [F]; contest and option indices are also hashed). We write ctx for this key and the indices. The polling station, kit and epoch enter only through id_B (§4.1).
- Sign convention. ElectionGuard 2.1 writes the response as v = u − c·ξ and checks a = g^v·α^c (eq. (43), (46), p. 34). This note writes z = t + c·r and g^z = A·α^c; the two are the same proof with v = −z and α^c on the other side. Translated into the 2.1 convention, the sanitised responses are v'_j = v_j − δ_j − r2·c_j, and every equation below carries over unchanged.
- ctx_0 denotes the internal context known to both devices before a ballot: election and manifest identifiers, K, polling station, kit, epoch and option number. It is not published.
- Honest prover with real branch v and simulated branch σ = 1 − v: pick random t, c_σ, z_σ; (A_v, B_v) = (g^t, K^t); compute (A_σ, B_σ) from the verification equations using c_σ, z_σ; after hashing, c_v = c − c_σ and z_v = t + c_v·r.
- The scanner's free values are r, t, c_σ, z_σ.

## 3. The original protocol DP-1 (kept for reference)

1. **S → M.** S picks r1 and encrypts (α, β) = (g^{r1}, g^v·K^{r1}); computes (a_j, b_j) as an honest prover would (with t, c_σ, z_σ); sends (α, β, a_0, b_0, a_1, b_1).
2. **M (sanitise before the challenge).** M picks random r2, δ_0, δ_1, ε and sets ε_0 = ε, ε_1 = −ε. It computes
   α' = α·g^{r2},  β' = β·K^{r2},
   A_j = a_j·g^{δ_j}·α'^{−ε_j},  B_j = b_j·K^{δ_j}·(β'/g^j)^{−ε_j},
   c' = H(ctx, α', β', A_0, B_0, A_1, B_1), and sends c'.
3. **S → M.** S answers c' as an honest prover for the *original* statement: (c_0, z_0, c_1, z_1) with c_0 + c_1 = c'.
4. **M (check and publish).** M checks c_0 + c_1 = c' and the verification equations for the original (α, β, a_j, b_j), then publishes (α', β') and {(A_j, B_j, c'_j, z'_j)} with c'_j = c_j + ε_j and z'_j = z_j + δ_j + r2·c_j.

Generalisations: a single-branch "sum = 1" proof is the same with ε = 0; a range 0…L uses L+1 branches and ε_0…ε_L with Σε_j = 0.

**DP-1 is flawed in the reverse direction** (§6.5): M sees α before choosing r2 and can grind r2. We keep it here only so that reviewers can see what was changed and why.

## 4. The corrected protocol DP-1b [P]

The fix: **the module commits to its randomness before it sees the scanner's message.**

0. **M → S (commit).** M picks a fresh 256-bit seed σ_M and sends h_M = H("dp1b-commit", ctx_0, σ_M). The commitment must be **hiding** (S must learn nothing about σ_M from h_M) and **binding** (M cannot open it to another seed); with a 256-bit fresh seed and H modelled as a random oracle both hold.
1. **S → M.** As in DP-1, step 1, plus a fresh 256-bit contribution b_S to the ballot identifier (§4.1).
2. **M → S (open).** M sends σ_M. Both sides derive id_B = H("dp1b-id", ctx_0, b_S, σ_M) and (r2, δ_0, δ_1, ε) = KDF(σ_M, ctx_0), and compute α', β', A_j, B_j and c' with the DP-1 formulas, using ctx built from id_B.
3. **S (check and answer).** S checks h_M and recomputes c' itself. On mismatch it refuses (the refusal is counted, see §7). Otherwise it answers (c_0, z_0, c_1, z_1) **once** and erases t, c_σ, z_σ. It keeps r1 only until the voter decides to cast or challenge (§4.3).
4. **M (check).** As in DP-1, step 4.
5. **Publish.** Both sides compute the same published record, including the fields of §4.1; **both** devices sign it with unique (deterministic, verifiably unique) signatures (§7, T-4, T-5). The receipt code (ElectionGuard confirmation code H_C, eq. (71)) is computed from the final, re-randomised ciphertexts, i.e. only after M's step. The standard verifier checks the record as in §4.4.

Cost: one extra message and one hash; for the scanner about 8 extra exponentiations per option (recomputing A_j, B_j).

### 4.1 Fields of the ElectionGuard record that are not proofs (DP-1b profile)

We compared the record format with the primary text of the ElectionGuard 2.1 specification (23 December 2026). Besides ciphertexts and proofs, a 2.1 ballot contains the following fields whose content the encrypting device can choose. Each is a free channel of the kind DP-1b is meant to close, so the **DP-1b profile** fixes a rule for each:

| Field (2.1 specification) | Freedom of the device | Rule in the DP-1b profile |
|---|---|---|
| Ballot identifier id_B (256 bits, "chosen uniformly at random", p. 29) | Any 256-bit value | Two-sided: id_B = H("dp1b-id", ctx_0, b_S, σ_M). S fixes b_S before it sees σ_M (the commitment hides σ_M); M fixed σ_M before it saw b_S (the commitment binds it). The verifier only checks uniqueness and H_I (Verification 5), which a hash output satisfies |
| Encrypted ballot nonce C_ξB = (α_B, C1, Schnorr proof) under the ballot-data key K̂, present in every ballot (§3.3.4, p. 30) | Random ξ̂_B, 32 bytes C1, commitment u_B | Computed deterministically from both seeds: ξ_B, ξ̂_B and u_B are derived from H(ctx_0, b_S, σ_M). In this profile ξ_B is **not** the source of the encryption randomness (see §4.3), so it carries no vote information; it is kept only for format compatibility. No standard verification step checks C_ξB for cast ballots |
| Contest data field (optional, §3.3.10, pp. 39–41) | Arbitrary data of fixed length, plus nonce and proof | Disabled. The specification allows implementations not to support it (p. 38) |
| Date and time of encryption; ordered list of ballots per device (election record, p. 56) | Low-order digits of the time stamp; order links ballots to the queue of voters | Time published coarsely (date, or hour); ballots published without order (sorted by id_B). This also protects ballot secrecy when only one device is used: order and time together with the turnout log would link a ballot to a voter |
| Chaining field B_C and device information hash (pp. 42–44) | None: deterministic in both chaining modes | Unchanged |

The general rule of the specification applies to any further field: a published value that is not computed from other public values must be two-sided or fixed.

### 4.2 Proofs over sums (selection limit) [P]

Besides a 0/1 proof for every option, an ElectionGuard record contains a proof that the sum of a contest's options lies in 0…L (the selection limit). Its ciphertext is the product of the option ciphertexts, so after DP-1b its randomness is Σ(r1_i + r2_i): the shift Σr2_i is forced by the per-option shifts and is not a new free value. The proof itself has L+1 branches and the same free values as a 0/1 proof (commitments, challenge shares and responses of the simulated branches). DP-1b sanitises it in the same way: fresh δ_0…δ_L and challenge shifts ε_0…ε_L with Σε_j = 0, derived from the same committed seed. The correctness algebra and the bijection argument of §6.3 and §6.5 carry over branch by branch, but **we have not written out the proof or machine-checked this case**; it is listed as open in §11. Until then the claim "DP-1b closes the channel through published data" holds only for the per-option 0/1 proofs.

### 4.3 Challenge (spoiled ballot) and audits

In ElectionGuard 2.1 all encryption nonces of a ballot are derived from one secret ballot nonce: ξ_{i,j} = H_q(H_I; 0x21, i, j, ξ_B) (eq. (33), p. 29), and challenged or audited ballots are normally opened by the key holders decrypting ξ_B (§3.6.7, pp. 51–52). After DP-1b the randomness of each ciphertext is r1 + r2 and is **not** derived from ξ_B, so this path is not used. The specification itself states that nonces inconsistent with the recorded encryptions only show that the ballot-nonce encryption was wrong, not that the votes are (p. 53); verification of cast ballots is unaffected.

The receipt code is shown before the voter decides. If the voter casts, S erases r1 and M erases r2. If the voter challenges, the ballot is spoiled and never counted; the devices publish, for each ciphertext, only the total randomness r = r1 + r2 (as the nonces ξ_{i,j}) and the plaintext shown to the voter. Standard Verification 13 (p. 54) recomputes the ciphertexts, contest hashes and confirmation code from exactly these values. Ballots sampled for a post-election audit of cast ballots are opened only by threshold decryption of their ciphertexts by the key holders (allowed by §3.6.7), because r has been erased. No second challenge c' is answered, so the "answer once" rule (T-2) is not affected. The teaching demonstrator currently publishes r1 and r2 separately; for a spoiled ballot this reveals nothing about any counted vote, but the specification requires only the sum.


### 4.4 What the standard verifier checks

For a record produced under the profile of §4.1 and §4.3, the standard ElectionGuard 2.1 verification steps 5 (identifiers), 6 (0/1 or range proofs), 7 (selection limits), 8 (confirmation codes) and 13 (challenged ballots) apply without change [E]. This is our reading of the specification text; we have not run a real ElectionGuard verifier on a DP-1b record, and the separate 2.1 serialization specification was not read.

## 5. Threat model and properties

The adversary fully controls one device (code, randomness, state) and sees all public data; the other device is honest. Collusion of both manufacturers is out of scope (it is an explicit assumption of the overall system, which also requires different chip suppliers in different jurisdictions). The election key is honest. Physical side channels (timing, sound, emissions) are out of scope: the devices are offline and time is not part of the published data.

Let Pub be the published record of one ballot (ciphertext and proof), and Hon(v) the distribution of the record produced by an honest single prover with fresh randomness for vote v.

- **P1 Correctness.** Under honest execution, Pub passes the standard verification.
- **P2 Soundness.** No party (including S and M together) can publish a passing record for a ciphertext whose plaintext is not in {0,1}, except with negligible probability.
- **P3 Sanitisation against the scanner (forward direction).** For any strategy of S and an honest M: conditioned on M not aborting, Pub is distributed exactly as Hon(v) (DP-1), or computationally indistinguishable from Hon(v) given a hiding commitment (DP-1b, §6.3). The abort (refusal) channel is assessed separately.
- **P4 Vote privacy against the module.** For an honest S and any strategy of M: M's view is computationally independent of v (beyond what follows from the ciphertext itself).
- **P5 Sanitisation against the module (reverse direction).** For an honest S and any non-aborting strategy of M: Pub is distributed as Hon(v), i.e. M cannot write its own information (order, time, ballot identifier) into Pub (given a binding commitment).

## 6. Status of the properties and proof sketches

| Property | DP-1 | DP-1b | Evidence |
|---|---|---|---|
| P1 Correctness | Proved (not reviewed) | Proved (not reviewed) | Algebra §6.1; exhaustive enumeration in toy groups; 1,000 runs at 1,024-bit p |
| P2 Soundness | Proved by reduction to a known theorem | Same | §6.2 |
| P3 Against the scanner | Proved (perfect indistinguishability, not reviewed) + refusal channel | **Computational:** perfect for any fixed scanner message, but S sees h_M first, so the property relies on the hiding of the commitment (random-oracle model) + refusal channel | §6.3; enumeration: 0 deviations in 1,250 strategies (q = 5) and 300 strategies (q = 11) for a scanner that ignores h_M; with a non-hiding commitment the scanner steers a public bit (check C5) |
| P4 Privacy against the module | Honest-but-curious: sketch; active module: **open** | **Sketch** (random-oracle model, DDH) | §6.4; Tamarin model ("answer once") |
| P5 Against the module | **Refuted** (grinding attack) | Proved for a fixed seed (perfect indistinguishability, not reviewed); that the seed is fixed relies on the binding of the commitment (computational) + module refusal channel | §6.5; enumeration; attack demonstration at 1,024 bits; Tamarin model |

### 6.1 P1 — correctness

For branch j: g^{z'_j} = g^{z_j}·g^{δ_j}·g^{r2·c_j} = a_j·α^{c_j}·g^{δ_j}·g^{r2·c_j} = a_j·g^{δ_j}·α'^{c_j} = A_j·α'^{ε_j}·α'^{c_j} = A_j·α'^{c'_j}. The same holds for B_j because β'/g^j = (β/g^j)·K^{r2}. Challenges: c'_0 + c'_1 = c_0 + c_1 + ε − ε = c' = H(ctx, α', β', A, B). ∎

### 6.2 P2 — soundness

The published record is an **ordinary** non-interactive Chaum–Pedersen / Cramer–Damgård–Schoenmakers disjunctive proof, whose challenge is the hash of the statement and all commitments. Its soundness does not depend on how the record was produced: whoever publishes a passing record for a false statement breaks the soundness of this standard proof in the random-oracle model. P2 therefore holds **even if S and M collude**. The condition is strong Fiat–Shamir (hash the statement and all commitments); the weak variant breaks soundness (Bernhard–Pereira–Warinschi, ASIACRYPT 2012, [ePrint 2016/771](https://eprint.iacr.org/2016/771) [F]). ∎ (modulo the known result)

In addition, because M checks S's answer for the original statement against a challenge c' that S could not predict, a scanner encrypting "2 votes" is caught by M except with probability 1/q (special soundness).

### 6.3 P3 — sanitisation against the scanner

Fix any first message of S after which S passes M's check. The published record is uniquely determined by (α', β', A_0, A_1, c'_0): c'_1 = c' − c'_0 with c' = H(ctx, α', β', A, B); z'_j is determined by g^{z'_j} = A_j·α'^{c'_j}; B_j is determined by K^{z'_j} = B_j·(β'/g^j)^{c'_j} (both equations hold by §6.1 because S passed).

Over M's randomness: α' = α·g^{r2} is uniform in G and (α', β') is a fresh re-encryption of v; A_j = a_j·g^{δ_j}·α'^{−ε_j} is uniform and independent across j (because of δ_j); c'_0 = c_0 + ε_0 is uniform in Z_q (because of ε). For a fixed message of S the map (r2, δ_0, δ_1, ε) → (α', A_0, A_1, c'_0) is a bijection. Hon(v) has exactly the same distribution: there (r', t', c_σ', z_σ') → (α', A_v, A_σ, c'_0) is also a bijection onto uniform values. Hence **Pub ~ Hon(v) exactly**, for any strategy of S that fixes its first message independently of M's randomness. For DP-1 this is every strategy, and the argument does not use the random-oracle model: H can be any function. ∎

**DP-1b differs here.** In DP-1b S receives h_M = H("dp1b-commit", ctx_0, σ_M) **before** its first message, and M's randomness is derived from σ_M. If h_M revealed σ_M (for example, if H were the identity), S would know r2 in advance and could choose r1 so that α' = g^{r1+r2} carries chosen bits; check C5 in `dp1_exhaustive.py` demonstrates exactly this. P3 for DP-1b therefore holds **computationally**: if the commitment hides σ_M, S's first message is (computationally) independent of M's randomness, and the argument above applies. With a fresh 256-bit seed and H modelled as a random oracle, the advantage is negligible. This is the price of the commit-first step that fixes the reverse direction.

**Conditions (mandatory in an implementation):** (a) M checks that every group element received from S lies in G (x^q = 1); otherwise a small-order component passes through re-encryption unchanged and becomes a hidden bit; (b) S answers at most one challenge per first message.

**Refusal channel (residual; no protocol can remove it).** After S has seen c' (in DP-1b, the whole seed), it knows the published record and can refuse. Two forms:

- *Targeted:* "refuse once if the vote is 1". An observer in the room who sees whose ballot was refused learns that voter's vote at the cost of one visible refusal (0.5 refusals per target on average). Demonstration: `dp1_attacks.py`, A3a.
- *Selection:* refuse until a key bit of the published challenge equals the vote. This is readable from public data but costs about one refusal per ballot (A3b: 192 refusals for 200 ballots in the attached run) and immediately trips the system's refusal-rate trigger (> 1 % refusals).

Upper bound on leakage: at most the entropy of the observable refusal pattern. If it is visible *which* ballots were refused, at refusal rate ρ the leakage is at most h(ρ) bits per ballot, i.e. about log₂(1/ρ) + 1.44 bits **per refusal** (≈ 8 bits at ρ = 1 %). If only a per-kit counter is published, at most log₂(number of possible counter values) ≈ 3.5 bits per station of 1,000 ballots. (An earlier project document claimed "less than a fraction of a bit per refusal"; that claim was wrong and has been withdrawn.) The same residue exists for any polling-station scanner that can refuse, with or without DP-1b; Feldman–Benaloh (2009) reached a similar conclusion about an irreducible residue.

### 6.4 P4 — privacy against the module

M sees (α, β) — a ciphertext under K; (a_j, b_j); (c_0, c_1) with free split; (z_0, z_1).

- **Honest-but-curious M** (challenge = hash of fresh random values): M's view is a sigma-protocol transcript with a random challenge. By special honest-verifier zero knowledge it can be simulated from (α, β) alone; so M learns about v no more than from the ciphertext, which is protected by ElGamal security (DDH). Sketch.
- **Active M in DP-1** can send **any** c' as a function of (α, β, a, b). Standard witness-indistinguishability results for disjunctive proofs do not apply directly here (the "0 or 1" statement has a single witness). We found neither an attack nor a proof. **Open.**
- **Active M in DP-1b:** c' is fixed by a seed committed **before** S's message and by a hash of S's message. In the random-oracle model, a simulator extracts σ_M from the oracle query behind the commitment, chooses (c', c_0, c_1, z_0, z_1) in advance, builds (a_j, b_j) from the verification equations and programs H at (ctx, α', β', A, B). Sketch.
- **Mandatory condition (both variants):** S answers **at most one** challenge per first message. Two answers to different challenges reveal the vote (the simulated branch's challenge share does not change) and r1 (special soundness). This is easy to violate if "retry after an error" is implemented as a repeated request against the same state. Demonstration: A2 — 200 of 200 votes and 200 of 200 values of r1 recovered; the Tamarin model confirms it (§8).

### 6.5 P5 — sanitisation against the module

**DP-1: refuted.** M receives α before choosing r2. A malicious M grinds r2 until a key function of α' = α·g^{r2} yields k chosen bits (for example the ballot's position in the queue). Cost ≈ 2^k exponentiations per ballot; for k = 8 that is a few hundred operations, within the kit's time budget [E]. Demonstration (A1): 200 of 200 positions read from public data, about 240 attempts per ballot on average in the attached run. The same applies to δ, ε (through A_j and c') and to the re-encryption of the encrypted ballot identifier. Consequence: queue position in the public record + an observer of the queue + access to the paper (identifier readable under UV light during an audit or seizure) link a voter to a paper vote.

**DP-1b: proved for a fixed seed (not reviewed); computational overall.** Fix any seed σ_M (committed before S's message; the binding property of the hash, i.e. collision resistance, prevents changing it — this step is computational). Then (r2, δ, ε) are fixed numbers and the honest S's randomness (r1, t, c_σ, z_σ) is uniform. For fixed (r2, δ, ε) the map (r1, t, c_σ, z_σ) → (α', A_v, A_σ, c'_0) is a bijection (shifts by constants), so Pub ~ Hon(v) exactly. ∎ The residue is the **module's refusal channel**: M can refuse after S's message and thus select outcomes (k bits ≈ 2^k − 1 refusals per ballot), which is visible in the refusal counter.

## 7. Implementation requirements [P]

| No. | Requirement | Why |
|---|---|---|
| T-1 | Module commitment before the scanner's message (DP-1b); a fresh seed for every ballot | P5; a reused seed links the shifts of different ballots |
| T-2 | The scanner answers at most one challenge per first message; state is erased after the answer; "retry" only with a new first message | P4 |
| T-3 | Subgroup membership check (x^q = 1) for every element received from the other side — by both devices and by the public verifier | P3, P5 |
| T-4 | The ballot record is signed by both devices with unique signatures | Without the scanner's signature its check in DP-1b cannot block publication |
| T-5 | Signature uniqueness is publicly checkable. BLS12-381: subgroup checks on key and signature. RSA-FDH: a public check that gcd(e, φ(N)) = 1 — either e is a prime larger than N, or e = 65537 with a non-interactive proof that the modulus is well formed. The choice depends on what certified secure elements support [?] | A maliciously chosen RSA key with gcd(e, φ(N)) > 1 admits several signatures per message — a covert channel |
| T-6 | After a refusal, retry only on a different kit, or the ballot goes to a hand-count box that is tallied separately at district level; retry on the same kit is forbidden | Removes selection (A3b); targeted refusal (A3a) remains |
| T-7 | Public statistical test: vote distribution among ballots that went through refusals versus all other ballots, aggregated over many kits of one manufacturer [P] | Detects mass selective refusal |

## 8. Machine checks

All files are in `models/` of the repository; instructions are in `models/README.md`.

1. **`dp1_exhaustive.py`** — exhaustive enumeration in toy groups (p = 11, q = 5: all strategies; p = 23, q = 11: 150 random strategies per vote value with full enumeration of the other side's randomness). The hash is replaced by an arbitrary fixed function: the claimed perfect properties must hold for any function. Result: P1 — all runs verify; P3 — 0 scanner strategies whose output distribution differs from honest (scanner strategies that do not depend on the module's commitment); P5 for DP-1 — the module sets a public bit to its chosen value in 100 % of cases; P5 for DP-1b — 0 deviating strategies. **Sensitivity controls:** a module without the ε shift is flagged as leaking in 60 of 60 cases (C0); with a **non-hiding** commitment (C5) a DP-1b scanner sets a public bit to its chosen value in 100 % of cases, which shows that P3 for DP-1b rests on the hiding of the commitment.
2. **`dp1_attacks.py`** — attacks with 1,024-bit p and 256-bit q: A1 (module grinding; DP-1 vs DP-1b), A2 (two answers), A3 (refusal channel).
3. **Tamarin 1.10** (symbolic model, Maude 3.4):
   - `dp1_answer_once.spthy`: vote secrecy against an active module **verified** under the "answer once" rule; with `-D=MANY` (repeated answer) **an attack is found** (7 steps).
   - `dp1b_commit_first.spthy`: "the module's seed does not contain the scanner's message" (subterm operator `<<`) — **violated** for DP-1, **verified** for DP-1b (`-D=DP1B`).

**What the machine checks do not give.** The symbolic model does not express probabilities or exponent algebra; enumeration in groups of order 5 and 11 does not replace a proof for large groups (although the proofs in §6.3 and §6.5 do not depend on group size); the enumerated strategies only use subgroup elements (non-subgroup elements are excluded by T-3); the hiding and binding of the commitment are assumed, not checked; the selection-limit proof (§4.2) is not modelled. This is evidence, not a substitute for review.

## 9. Relation to known work

- Ganesh–Magri–Venturi (2020) build firewalls for interactive proofs from malleable sigma protocols ([ePrint 2020/204](https://eprint.iacr.org/2020/204) [F]; abstract read, full text not read in this work). P3 for DP-1b is, in our estimate [E], a special case of their approach carried over to the non-interactive setting in which the firewall itself computes the challenge.
- In the reverse-firewall model the firewall is part of the adversary's channel, and "the firewall itself exfiltrates" is usually not considered [E]. Here the firewall is a device with valuable information of its own (order, time, ballot identifier), so P5 is needed. DP-1b is mutual sanitisation by "the second mover commits first". We do not know how new this is [?]: we did not run a targeted search for "mutual" firewalls.
- Re-encryption by a second party has been used in voting by Lee et al. (2003) and BeleniosRF (2016) [F] — against vote selling rather than against a backdoored machine.
- Related deployments of a second, independent component: the control components of the Swiss Post system; BeleniosVS (2019) [F].

## 10. Questions for reviewers

1. Are the proofs of P3 and P5 (§6.3, §6.5) correct, and is the list of conditions T-1…T-3 complete?
2. Does P4 hold for an active module in the original DP-1 (§6.4) — is there an attack, or a reference to a result?
3. Do P3 and P5 follow from general theorems of the Mironov–Stephens-Davidowitz / Ganesh–Magri–Venturi / Chakraborty–Ganesh–Sarkar line, or is a separate theorem needed for the non-interactive case where the firewall computes the challenge?
4. Is the treatment of the refusal channel (§6.3) and of measures T-6, T-7 adequate?
5. Requirement T-5: is "e is a prime larger than N" (or e = 65537 with a proof of a well-formed modulus) sufficient for RSA-FDH in a secure element?
6. Does the sanitisation of the selection-limit proof (§4.2) follow branch by branch, and is the DP-1b profile of §4.1 (two-sided identifier, deterministic encrypted ballot nonce, no contest data, coarse time, no order) complete for ElectionGuard 2.1?
7. Is it acceptable in an ElectionGuard deployment for the encrypted ballot nonce C_ξB to hold a value unrelated to the encryption randomness, or should the profile ask the ElectionGuard maintainers to make this field optional?

## 11. What is not verified

- No human cryptographer has reviewed this note, the proofs or the models.
- P4 for an active module is only a sketch for DP-1b and open for DP-1. P3 and P5 for DP-1b are computational: they rest on the hiding and binding of the commitment.
- The sanitisation of the selection-limit proof (§4.2) is described but not proved or machine-checked.
- Compatibility with an unchanged ElectionGuard 2.1 verifier (§4.4) is derived from the text of the specification (compared on 23 December 2026); no real verifier was run on a DP-1b record, and the 2.1 serialization specification was not read.
- Performance on target hardware (secure element, 25 options) is not measured; the teaching demonstrator runs on a laptop.
- Availability of certified secure elements supporting RSA-FDH or BLS12-381 unique signatures is not verified.
- The full text of Ganesh–Magri–Venturi (2020) was not read; whether DP-1b follows directly from their general theorem is open (question 3).

## References

- Ateniese, Magri, Venturi. Subversion-resilient signature schemes. ACM CCS 2015. ePrint 2015/517.
- Benaloh, Naehrig, Pereira, Wallach. ElectionGuard: a cryptographic toolkit to enable verifiable elections. USENIX Security 2024.
- Chakraborty, Ganesh, Sarkar. Reverse firewalls for oblivious transfer extension and applications to zero-knowledge. EUROCRYPT 2023. ePrint 2022/1535.
- Bernhard, Pereira, Warinschi. How not to prove yourself: pitfalls of the Fiat–Shamir heuristic and applications to Helios. ASIACRYPT 2012. ePrint 2016/771.
- Chaum, Pedersen. Wallet databases with observers. CRYPTO 1992.
- Chaidos, Cortier, Fuchsbauer, Galindo. BeleniosRF: a non-interactive receipt-free electronic voting scheme. ACM CCS 2016. ePrint 2015/629.
- Cortier, Filipiak, Lallemand. BeleniosVS: secrecy and verifiability against a corrupted voting device. IEEE CSF 2019.
- Cramer, Damgård, Schoenmakers. Proofs of partial knowledge and simplified design of witness hiding protocols. CRYPTO 1994.
- Feldman, Benaloh. On subliminal channels in encrypt-on-cast voting systems. EVT/WOTE 2009.
- Ganesh, Magri, Venturi. Cryptographic reverse firewalls for interactive proof systems. ICALP 2020. ePrint 2020/204.
- Karlof, Sastry, Wagner. Cryptographic voting protocols: a systems perspective. USENIX Security 2005.
- Lee, Boyd, Dawson, Kim, Yang, Yoo. Providing receipt-freeness in mixnet-based voting protocols. ICISC 2003, LNCS 2971.
- Mironov, Stephens-Davidowitz. Cryptographic reverse firewalls. EUROCRYPT 2015. ePrint 2014/758.
- ElectionGuard Design Specification, Version 2.1 (13 Aug 2024), https://github.com/microsoft/electionguard/releases/download/v2.1/EG_Spec_2_1.pdf (linked from https://www.electionguard.vote/spec/); compared with this note on 23 December 2026.
