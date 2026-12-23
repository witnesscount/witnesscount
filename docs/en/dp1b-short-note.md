---
title: "DP-1b in Brief: Two Devices That Keep Each Other from Leaking Votes"
subtitle: "Short technical note for reviewers, version 1.0 (December 2026), WitnessCount project"
---

# DP-1b in brief: two devices that keep each other from leaking votes

**Short technical note for reviewers, version 1.0, December 2026. WitnessCount project.**
Licence: CC BY 4.0. About 7 pages. This is a condensed version of the full note `docs/en/dp1b-technical-note.md` (12 pages), which contains the complete proofs, the original flawed protocol DP-1 and all references. Models and scripts: folder `models/` of the repository (Apache-2.0).

> **Status and use of AI — please read first.** This note was prepared by the project's author(s) with the help of an AI system (Claude, Anthropic), which also did the analysis, the proof sketches and the machine checks. **No human cryptographer has reviewed it.** "Proved" below means "proved by us, not yet reviewed". We are asking for review precisely because we would rather learn of an error than keep the construction.
>
> **What we do not claim.** DP-1b is not presented as a new cryptographic technique. In our assessment it is an application of *cryptographic reverse firewalls* for malleable sigma protocols (Mironov–Stephens-Davidowitz 2015; Ganesh–Magri–Venturi 2020) to one election setting. We do not claim that covert channels are "impossible": a refusal channel remains and is quantified (§5).
>
> **Where DP-1b fits.** DP-1b is proposed as an optional **extension for ElectionGuard-style deployments**, not as part of a rival system: the published record keeps the ElectionGuard 2.1 format and, under a stated profile (two-sided identifier, deterministic encrypted ballot nonce, no contest data, coarse time stamps, no published order), is meant to be accepted by an unchanged verifier. ElectionGuard's designers themselves note that a corrupted encrypting device could leak its nonces and that the key holders cannot prevent this (Benaloh et al., USENIX Security 2024). DP-1b closes only the channel through **published data**; the scanner still sees every vote and could store it, which only physical measures counter.

**The one question we most want answered:** *is there a fatal error in the argument of §4 (sanitisation in both directions), or a missing condition in §6?*

---

## 1. Setting and problem

A polling station uses hand-marked paper ballots. The paper is the official record and is hand-counted and checked by a risk-limiting audit. In addition, a kit of **two devices from different manufacturers** produces an independent **encrypted record** that anyone can verify:

- the **scanner-encryptor S** reads the ballot, encrypts each option's mark (0 or 1) with exponential ElGamal under the election key, and proves that each ciphertext encrypts 0 or 1 (disjunctive Chaum–Pedersen proof with Fiat–Shamir, as in ElectionGuard);
- the **control module M** never sees the vote, but knows the order of ballots, the time and an identifier printed on the ballot in invisible ink.

Ciphertexts are added homomorphically; individual ballots are never decrypted.

**Threat.** Either device may be backdoored. A single prover has free choices — encryption randomness r, commitment randomness t, the simulated branch's challenge share c_σ and response z_σ — and can hide data in them, for example the vote in a low bit of c_σ. A standard verifier cannot see this. This is the *subliminal channel* problem for voting machines (Karlof–Sastry–Wagner 2005; Feldman–Benaloh 2009). Symmetrically, M could hide the ballot's queue position in the published numbers; together with a person watching the queue, that links voters to votes.

**Goal.** (i) Neither device alone can carry information out through the published record; (ii) M does not learn the vote; (iii) the published proof is sound and is checked by the **unchanged** standard verifier.

## 2. Notation

- G: subgroup of prime order q of Z_p^*, generator g. Election key K = g^s, threshold-shared and assumed honest here.
- Ciphertext of v ∈ {0,1}: (α, β) = (g^r, g^v·K^r).
- 0/1 proof: for each branch j ∈ {0,1}, (A_j, B_j, c_j, z_j) with
  g^{z_j} = A_j·α^{c_j},  K^{z_j} = B_j·(β/g^j)^{c_j},  c_0 + c_1 = H(ctx, α, β, A_0, B_0, A_1, B_1),
  where ctx is the ElectionGuard 2.1 hash key H_I = H(H_E; 0x20, id_B) with contest and selection indices (strong Fiat–Shamir: H_E = H(H_B; 0x14, K, K̂) covers parameters, manifest, vote key K and ballot-data key K̂). ElectionGuard 2.1 writes responses as v = u − c·ξ; this note uses z = −v, which changes no argument. ctx_0 is the internal context of both devices (election, key, station, kit, epoch, option); it is not published.

## 3. The protocol DP-1b [proposal]

0. **M → S (commit).** M picks a fresh 256-bit seed σ_M and sends h_M = H("dp1b-commit", ctx_0, σ_M). The commitment must hide σ_M and bind M to it (H modelled as a random oracle).
1. **S → M.** S encrypts: (α, β) = (g^{r1}, g^v·K^{r1}); computes the first proof messages (a_j, b_j) as an honest prover (with t, c_σ, z_σ); sends (α, β, a_0, b_0, a_1, b_1) and a fresh contribution b_S to the ballot identifier.
2. **M → S (open).** M sends σ_M. Both derive the ElectionGuard ballot identifier id_B = H("dp1b-id", ctx_0, b_S, σ_M) — in ElectionGuard itself a free random choice of the device, here two-sided — and (r2, δ_0, δ_1, ε) = KDF(σ_M, ctx_0), set ε_0 = ε, ε_1 = −ε, and compute
   α' = α·g^{r2},  β' = β·K^{r2},
   A_j = a_j·g^{δ_j}·α'^{−ε_j},  B_j = b_j·K^{δ_j}·(β'/g^j)^{−ε_j},
   c' = H(ctx, α', β', A_0, B_0, A_1, B_1).
3. **S (check and answer once).** S checks h_M and recomputes c'. On mismatch it refuses. Otherwise it answers (c_0, z_0, c_1, z_1) for the **original** statement with c_0 + c_1 = c', **once**, and erases t, c_σ, z_σ; it keeps r1 only until the voter casts (then erased) or challenges (then only r = r1 + r2 is published for the spoiled ballot).
4. **M (check).** M checks c_0 + c_1 = c' and the verification equations for (α, β, a_j, b_j).
5. **Publish.** The record is (α', β') and {(A_j, B_j, c'_j, z'_j)} with c'_j = c_j + ε_j, z'_j = z_j + δ_j + r2·c_j. **Both** devices sign it with verifiably unique signatures.

**ElectionGuard 2.1 profile.** We compared the format with the primary 2.1 specification. Besides id_B, three fields can be chosen by the encrypting device: the encrypted ballot nonce C_ξB present in every ballot (§3.3.4 of the specification), the optional contest data field (§3.3.10), and the time stamp and per-device order of ballots in the election record. In the DP-1b profile C_ξB is computed deterministically from both seeds (in 2.1 all nonces are derived from ξ_B; after DP-1b they are r1 + r2, so ξ_B is not the source of randomness), contest data are disabled, time is published coarsely and ballots without order. Challenged ballots are opened by publishing r = r1 + r2 as the nonces (standard Verification 13); audited cast ballots only by threshold decryption. The receipt code is computed from the re-randomised ciphertexts. Details: full note §4.1, §4.3, §4.4.

**Selection-limit proof.** The contest proof "sum in 0…L" is sanitised the same way, branch by branch, with Σε_j = 0 from the same seed; this case is described in the full note (§4.2) but **not yet proved or machine-checked**.

Correctness is direct algebra: g^{z'_j} = a_j·α^{c_j}·g^{δ_j}·g^{r2·c_j} = A_j·α'^{c'_j}, likewise for B_j, and c'_0 + c'_1 = c'. Cost over a single prover: one message, one hash, about 8 exponentiations per option for S.

**Why "b".** The earlier version DP-1 had no step 0: M chose its randomness after seeing α. Our own self-check found that a malicious M can then *grind* r2 until a public function of α' encodes k chosen bits (≈ 2^k tries per ballot; 200 of 200 queue positions recovered in a 1,024-bit demonstration). Committing first removes that freedom.

## 4. Properties and their status

The adversary fully controls **one** device; the other is honest. Both manufacturers colluding is out of scope (an explicit system assumption). Physical side channels are out of scope (devices are offline; time is not published). Hon(v) denotes the distribution of a record made by one honest prover with fresh randomness.

| Property | Statement | Status |
|---|---|---|
| P1 Correctness | Honest run passes standard verification | Proved (algebra above) |
| P2 Soundness | No one, even S and M together, publishes a passing record for a plaintext ∉ {0,1} | Follows from soundness of the standard strong-Fiat–Shamir disjunctive proof (ROM); the record *is* such a proof |
| P3 Sanitisation against S | For any strategy of S and honest M, conditioned on no refusal: Pub ≈ Hon(v) | Proved, not reviewed. **Computational:** exact for any fixed first message of S, but S sees h_M first, so it rests on the hiding of the commitment (ROM) |
| P4 Privacy against M | Honest S, any M: M's view independent of v beyond the ciphertext | **Sketch** (ROM + DDH) |
| P5 Sanitisation against M | Honest S, any non-refusing M: Pub ~ Hon(v) | Proved for a fixed seed, not reviewed; fixing the seed rests on binding (computational). Refuted for DP-1 |

**P3 (idea).** Fix any first message of S after which S passes M's check. The record is determined by (α', A_0, A_1, c'_0): c'_1 follows from the hash, z'_j and B_j from the verification equations. Over M's randomness, (r2, δ_0, δ_1, ε) ↦ (α', A_0, A_1, c'_0) is a bijection onto uniform values; for an honest prover, (r', t', c_σ', z_σ') ↦ (α', A_v, A_σ, c'_0) is also a bijection onto uniform values. So the distributions coincide for any fixed first message — for DP-1 with *any* function H. In DP-1b, S chooses its message after seeing h_M; if h_M revealed the seed, S could pre-compute r2 and steer α' (shown by check C5 with a non-hiding commitment). P3 for DP-1b is therefore computational, given a hiding commitment. Conditions: M checks subgroup membership (x^q = 1) of everything it receives — otherwise a small-order component survives re-randomisation as a hidden bit; S answers at most one challenge.

**P5 (idea).** The seed is fixed before S's message (binding of the commitment). For a fixed seed, (r2, δ, ε) are constants and the honest S's (r1, t, c_σ, z_σ) are uniform; the map to (α', A_v, A_σ, c'_0) is a shift by constants, hence a bijection. So Pub ~ Hon(v) whatever seed M chose.

**P4 (sketch).** In the random-oracle model, a simulator extracts σ_M from the oracle query behind h_M, fixes (c', c_0, c_1, z_0, z_1) in advance, builds (a_j, b_j) from the verification equations and programs H at the point (ctx, α', β', A, B). M's view is then simulated from (α, β) alone, which hides v under DDH. **Critical condition:** two answers by S to different challenges for the same first message reveal the vote (the simulated branch's share does not change) and r1. A careless "retry after error" implementation does exactly this (demonstrated: 200 of 200 votes recovered).

## 5. The residual refusal channel

Either device can refuse after it knows what would be published. This cannot be removed by any protocol in which a device may abort; Feldman–Benaloh (2009) reached a similar conclusion. Two forms:

- **Targeted:** S refuses once "if the vote is 1"; an observer who sees whose ballot was refused learns that one vote, at the cost of one visible refusal.
- **Selection:** refuse until a public bit equals the vote — about one refusal per ballot (192 refusals for 200 ballots in our run), which immediately trips the system's refusal-rate trigger (> 1 %).

Upper bound: the entropy of the observable refusal pattern — about log₂(1/ρ) + 1.44 bits per refusal at refusal rate ρ (≈ 8 bits at 1 %) if refused ballots are identifiable; about 3.5 bits per station of 1,000 ballots if only a counter is published. (An earlier project claim of "less than a fraction of a bit per refusal" was wrong and was withdrawn.) M has the symmetric channel. Procedural measures: retry only on a *different* kit, or the ballot goes to a separately tallied hand-count box; a public statistical test of vote distribution among refused-then-recast ballots per manufacturer.

## 6. Conditions an implementation must meet

| No. | Requirement | Protects |
|---|---|---|
| T-1 | Commitment before S's message; fresh seed per ballot | P5 |
| T-2 | S answers at most one challenge per first message, then erases its state | P4 |
| T-3 | Subgroup check x^q = 1 on every received element (both devices and the public verifier) | P3, P5 |
| T-4 | Both devices sign the record | Otherwise S's check cannot block publication |
| T-5 | Signatures are verifiably unique: BLS with subgroup checks, or RSA-FDH with a public check gcd(e, φ(N)) = 1 (prime e > N, or e = 65537 with a proof of a well-formed modulus) | Otherwise the signature itself is a covert channel |
| T-6 | After a refusal, retry only on another kit or via a separately counted hand-count box | Selection attack |
| T-7 | Public test of refused-ballot statistics per manufacturer | Mass selective refusal |

## 7. Machine checks (evidence, not proof)

- `models/dp1_exhaustive.py`: exhaustive enumeration in toy groups (q = 5: all strategies; q = 11: 150 random strategies per vote value), with H replaced by an *arbitrary* fixed function. P1 holds in all runs; 0 scanner strategies and 0 DP-1b module strategies deviate from Hon(v); the DP-1 module sets a public bit at will in 100 % of cases. Sensitivity controls: removing ε is detected as leaking in 60 of 60 cases; with a non-hiding commitment a DP-1b scanner steers a public bit in 100 % of cases (C5).
- `models/dp1_attacks.py` (1,024-bit p): grinding attack on DP-1, double-answer attack, refusal channels.
- Tamarin 1.10 (`models/*.spthy`): vote secrecy against an active module verified under "answer once", attack found with repeated answers; "the module's seed does not depend on S's message" violated for DP-1, verified for DP-1b.

Symbolic models do not capture exponent algebra or probabilities; toy groups do not replace a proof. Instructions: `models/README.md`.

## 8. Relation to known work

- **Reverse firewalls:** Mironov–Stephens-Davidowitz (EUROCRYPT 2015); for interactive proofs from malleable sigma protocols, Ganesh–Magri–Venturi (ICALP 2020); Chakraborty–Ganesh–Sarkar (EUROCRYPT 2023). In our estimate, P3 is a special case carried over to a non-interactive setting where the firewall itself computes the Fiat–Shamir challenge. P5 ("the firewall must not leak either") is usually outside the firewall model; we have not done a targeted search for "mutual" firewalls.
- **Subliminal channels in voting machines:** Karlof–Sastry–Wagner (USENIX Security 2005); Feldman–Benaloh (EVT/WOTE 2009).
- **Re-randomisation by a second party in voting:** Lee et al. (ICISC 2003), BeleniosRF (CCS 2016) — against vote selling; BeleniosVS (CSF 2019) and the Swiss control components — second independent components.
- **Fiat–Shamir pitfalls:** Bernhard–Pereira–Warinschi (ASIACRYPT 2012).

## 9. Questions for the reader

1. Is there a fatal error in the P3 or P5 argument (§4), or a condition missing from T-1…T-3?
2. Do P3 and P5 follow from a general theorem of the reverse-firewall line, or is a separate statement needed when the firewall computes the challenge?
3. Is the P4 sketch sound, and is "answer once" the right condition?
4. Is our treatment of the refusal channel (§5) honest and adequate?

A one-line answer ("no fatal error that I can see" or "§4 fails because…") is already very valuable to us. Every comment will be answered publicly in `REVIEW_LOG.md` (comment → answer → what was changed); you are named there only with your explicit permission.

## 10. What is not verified

No human review of the proofs or models; P4 is a sketch; P3 and P5 for DP-1b are computational (hiding and binding of the commitment); the selection-limit proof is not proved or machine-checked; compatibility with an unchanged ElectionGuard 2.1 verifier is derived from the specification text (compared 23 Dec 2026), but no real verifier was run on a DP-1b record; performance on secure-element hardware is not measured; availability of certified secure elements with unique signatures is not checked; the full text of Ganesh–Magri–Venturi (2020) was not read by us.

## References

Benaloh, Naehrig, Pereira, Wallach, ElectionGuard, USENIX Security 2024 · ElectionGuard Design Specification 2.1 (2024), github.com/microsoft/electionguard/releases/tag/v2.1 · Bernhard, Pereira, Warinschi, ASIACRYPT 2012 (ePrint 2016/771) · Chaidos, Cortier, Fuchsbauer, Galindo, BeleniosRF, CCS 2016 (ePrint 2015/629) · Chakraborty, Ganesh, Sarkar, EUROCRYPT 2023 (ePrint 2022/1535) · Chaum, Pedersen, CRYPTO 1992 · Cortier, Filipiak, Lallemand, BeleniosVS, CSF 2019 · Cramer, Damgård, Schoenmakers, CRYPTO 1994 · Feldman, Benaloh, EVT/WOTE 2009 · Ganesh, Magri, Venturi, ICALP 2020 (ePrint 2020/204) · Karlof, Sastry, Wagner, USENIX Security 2005 · Lee et al., ICISC 2003 · Mironov, Stephens-Davidowitz, EUROCRYPT 2015 (ePrint 2014/758) · ElectionGuard specification 2.1, https://www.electionguard.vote/spec/
