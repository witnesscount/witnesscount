---
title: "WitnessCount Core: The Rules in Brief"
subtitle: "Short core document, version 1.0 (December 2026), WitnessCount project"
---

# WitnessCount core: the rules in brief

**Short core document, version 1.0, December 2026. WitnessCount project.**
Licence: CC BY 4.0. About 10 pages. This is the shortest complete description of the proposal. The white paper (`docs/en/white-paper.md`) gives the reasons, sources, costs and adoption paths; the DP-1b notes give the cryptography.

> **Status and use of AI — please read first.** This is a concept, not a deployed or certified system. It has never been used in a real election. The text was prepared by the project's author(s) with the help of an AI system (Claude, Anthropic), which also played the role of the review group. **No human specialist has reviewed it yet.** Section 9 lists what is not verified.

**Labels.** **[F]** fact with a source (in the white paper, Appendix B); **[E]** our estimate; **[P]** our proposal, to be tested, not taken on trust.

---

## 1. What WitnessCount is — and is not

**The problem.** After a close or contested election, the losing side often has no evidence of its own. It must trust the organiser, who may also be a competitor. This happens in established democracies, in transitional states and where the government runs the vote.

**The aim.** Give independent people evidence they hold themselves, and make every mismatch, delay or refusal a public event with a consequence written in advance.

**What WitnessCount is not.** It is **not a new cryptographic voting system** and it does not compete with existing ones. End-to-end verifiable systems such as ElectionGuard have already been used in real elections [F]; this proposal has not. Where open, tested tools exist, we use them.

**What it is: an open set of rules in three layers [P].**

| Layer | What it contains | Status |
|---|---|---|
| **1. Paper+** | Hand-marked paper, public hand count, witnesses by lot, certified copies and photos of the result sheet in independent mirrors, publication within 24 hours, a risk-limiting audit, triggers with defaults | Needs no new equipment. Most of what is new in this project is here: not the single elements, which all exist somewhere, but their assembly into one set of rules with numbers and deadlines |
| **2. Ready tools** | ElectionGuard (encrypted record, keys, verifiers), VotingWorks VxSuite (open polling-station scanner), Arlo / SHANGRLA (audit) | Existing open-source tools; optional; introduced gradually |
| **3. Proposed addition** | DP-1b: a second device from another maker that stops the encrypting scanner from hiding votes in published data | Our proposal; not yet reviewed by an independent cryptographer; offered as an extension to ElectionGuard |

**Three principles.**

1. **Paper decides.** The legal result is the sum of the public hand counts, corrected by the audit. If the cryptography fails, the election is not lost.
2. **Evidence in independent hands.** Every important number exists in copies that the organiser does not control.
3. **Consequences written in advance.** No discrepancy is left to anyone's discretion: each has a trigger, a responsible body, a deadline and a default that applies if the body does not act.

---

## 2. Guarantee levels

We never claim that fraud is "impossible" unless it can be proved. Every promise has a level.

| Level | Meaning | Example |
|---|---|---|
| **G0** | Impossible under standard mathematical assumptions | A wrong decryption of a total fails verification |
| **G1(p)** | Detected with probability at least p | A wrong machine count that changes the outcome is caught by the paper audit with p ≥ 95 % |
| **G2(N)** | Can be hidden only if N independent parties collude | Revealing an individual vote requires 7 of 11 key holders |
| **G3** | Partial protection, no number | Pressure on a voter who votes by post |
| **G4** | Only institutions protect | A captured court ignores evidence |

**What no technology here protects against (G4):** coercion and vote buying outside the booth; fictitious voters added before the rolls are published; courts that ignore evidence; a government willing to persecute thousands of citizen witnesses. In such cases the system makes the violation public, measurable and attributable, not impossible.

---

## 3. Layer 1: Paper+ — the rules

### 3.1 Before election day

1. **Election manifest.** Contests, polling stations, trigger parameters, responsible bodies and deadlines are published in machine-readable form. Rules changed less than a year before the election do not apply to it (Venice Commission, Code of Good Practice II.2.b [F]).
2. **Voter rolls.** Hashes of the rolls and of every change are published; parties may inspect named rolls without copying them; voters are notified of changes to their own entry.
3. **Drawing lots.** For every polling station: the chair and secretary are drawn from another district; **two witnesses and two substitutes** are drawn from registered voters — one from the municipality and one from another district. The draw uses a public randomness beacon, so anyone can check it. Witnesses are paid for one day, like jurors, and notified through two independent channels.
4. **Result-sheet forms** carry pre-registered serial numbers.

### 3.2 Election day

1. Paper ballot marked by hand in a booth.
2. Anyone may observe the polling station and the count without accreditation.
3. **Witnesses keep their own turnout count** and reconcile it with the commission every hour. Any excess of "ballots issued" over the witness count is recorded.
4. **One person, one ballot [P].** Each person has one entry in the voter roll. Every ballot issued before election day (post, early voting, special stations) is marked in the station's printed list before it opens; by default a voter can vote only at their own station, so no live connection is needed. Each ballot has a numbered tear-off stub, checked and removed before the ballot goes into the box, never linked to the voter's name; at closing, stubs must equal ballots cast plus spoiled (against chain voting). Issued ballots are recorded by the hour.

### 3.3 Closing and counting

1. **Public hand count** immediately after closing.
2. A **handwritten result sheet** on the serial-numbered form is signed by all commission members and witnesses. No electronic signing keys for chairs or witnesses.
3. Every witness, observer and party member present receives a **certified copy** on the spot.
4. **Photos** of the result sheet go to at least **two independent mirrors** within two hours. A mirror records the image's hash, the recognised numbers and the time. Mirrors are run by universities, observer groups, parties or citizens.

### 3.4 After election day

1. **Publication** of every polling station's data within 24 hours. A refusal to publish counts as a discrepancy.
2. **Risk-limiting audit** of the paper before certification: risk limit 5 % for elections and ordinary referendums, 1 % for constitutional questions [P]. The sample is drawn from the public beacon.
3. **Paper storage** under two locks held by different parties; an early opening is visible.
4. **Unwitnessed stations.** Where no independent witness was present, a random sample of 150 voters marked as having voted is asked, through a personal channel and by post to an independent statistics office, whether they voted [P]. Every voter can also check privately whether they are marked as having voted.
5. **Cross-check of marks [P].** Within 7 days, marks from all stations and channels are compared per voter-roll entry. The number of entries with two or more marks is published per station; each case is examined (most apparent double votes in a large US study turned out to be clerical errors [F]). Confirmed cases join the unverified votes published next to the margin; a station is never annulled automatically.

### 3.5 The citizen-led variant

Part of Paper+ works even **without** the organiser's consent [P]: independent observers photograph result sheets into independent mirrors (as KawalPemilu has done in Indonesia since 2014 [F]), count turnout outside polling stations and compare published numbers with these copies (parallel vote tabulation [F]). Without witnesses by lot, legal triggers and access to paper this gives less certainty, but it works where the authorities do not want to be checked, and it trains people and tools for the full version.

---

## 4. The main triggers and defaults

A trigger is a rule that produces a consequence from published data automatically. The working specification has 28 triggers (the last two, T27 and T28, were added against repeat voting); these ten carry most of the weight [P]. Thresholds are estimates to be calibrated in pilots [E].

| # | When | What follows |
|---|---|---|
| 1 | The hand count and the scanner count of a station differ beyond a small tolerance (only where scanners are used) | Recount on the spot; if the difference remains, the station joins the audit sample; the hand count applies legally |
| 2 | A copy of the result sheet held by a witness drawn by lot differs from the official numbers | The station is "unexplained" until a **public recount of the ballots themselves** (not of the commission's own sheet). The weight of a copy depends on the role of the person holding it, not on how many copies there are |
| 3 | A station's data are not published within 24 hours (+48 hours once, on technical failure) | All the station's votes become "unexplained" |
| 4 | "Unexplained" votes in a district reach the winning margin (or the distance to a seat or threshold) after attempted recounts | Escalation: witnessed reports and records are used to reconstruct the result; a repeat vote at affected stations only as a last resort |
| 5 | **Unverified votes**: votes from unwitnessed stations that failed the post-election check, plus ballots beyond the witnesses' turnout count, could change the outcome | Published as a number **next to the margin**, with the reason for each unwitnessed station; the result carries the status "outcome not witnessed" |
| 6 | The paper audit does not confirm the outcome | The sample grows up to a full hand count; its result is final |
| 7 | Turnout counted by the commission exceeds the witnesses' count systematically across a district (sign test) | Targeted audit sample and inquiry, even if each station is within tolerance |
| 8 | More people are marked as having voted than can plausibly exist (roll minus deaths minus those registered abroad) | Flag; post-election check of the station |
| 9 | Delivery of notifications to witnesses in an area is late or fails above the usual level | Unwitnessed stations there are published with this reason, so that the lack of witnesses cannot be blamed on voters |
| 10 | Encrypted layer only: the outcome by hand counts differs from the outcome by the encrypted record | Full hand recount of the contest |

**Defaults.** Every trigger names a responsible body and a deadline: publication 24 hours, audit by day +14, recount by day +21. If the body misses the deadline, a pre-defined default applies: anyone may upload the data package; an independent verification council publishes a "result according to the record" as an official document; the hand count of unrecounted stations stands. **No trigger can be stopped by inaction.**

**Status of the result.** Every result is published with a status: preliminary, confirmed by audit, audit not completed (a recount missed its deadline, so the original hand counts of those stations stand), contested (recount running), or outcome not witnessed. A status is a statement of evidence, not a political judgement.

---

## 5. Layer 2: the encrypted record on ready tools

The encrypted record is optional. It is a second, independent copy of every vote that anyone can verify with their own software. It is built on existing open tools [P]:

| Task | Ready tool | Status [F] |
|---|---|---|
| Encrypted record, key ceremony, threshold decryption, verifiers | **ElectionGuard** | Used about eight times since 2020; largest use with published figures 1,468 voters (College Park, Maryland, 2023) |
| Polling-station scanner | **VotingWorks VxSuite** | Version 4.0 certified to the US VVSG 2.0 standard in September 2026 |
| Risk-limiting audit | **Arlo / SHANGRLA** | Arlo used for statewide audits in seven US states |
| Link between paper ballots and records for the audit, without breaking secrecy | **SOBA, STAR-Vote; ElectionGuard in Inyo County, California, 2020** | Encrypted ballots published; only sampled ones decrypted and compared with paper |
| Verifiable mixing (fallback), randomness beacon | **Verificatum, drand** | Open source / public network |

**How it works.** The voter feeds the hand-marked ballot into the scanner, which encrypts it. The voter can **challenge** the device (the ballot is decrypted on the spot and spoiled — a random honesty test) or **cast** it and take a receipt code that does not reveal the choice. All encrypted ballots are published in an append-only, hash-linked record held by the operator and by at least five accredited mirrors (at least one abroad) and any number of citizen mirrors.

**Keys.** The key that opens totals (never individual votes) is shared among **11 holders, any 7 of whom** are needed; the governing side holds at most 4 seats, and 2 seats go to citizens drawn by lot. A lost key does not lose the election: the paper result stands.

**Three numbers per station.** **H** — hand count; **S** — scanner total, in a closing report signed by the devices; **C** — total decrypted from the public record. H vs S catches scanner misreads; S vs C catches records replaced between the station and the public record; C vs published totals catches rewriting during aggregation.

**What the encrypted layer adds over Paper+ [E].**

| Scenario | Paper+ alone | With the encrypted layer |
|---|---|---|
| Results rewritten during aggregation | Caught where a witness's copy reached a mirror | Caught at every station with a kit, regardless of witnesses |
| Ballot stuffing before the count | Witness turnout count; post-election check | Little extra |
| Repeat voting, voting in others' names, chain voting | One entry per person and a mark for every ballot issued; cross-check of marks after the vote; private self-check; numbered stubs | Nothing: encryption does not see who votes |
| Ballots replaced after the count | Copies expose changed totals, not changed ballots | The record fixed at casting exposes replaced ballots in the audit |
| Paper and records replaced together at unwitnessed stations | Weak | Helps only in proportion to voters who check codes (about 4–10 % in practice [F]) |
| Cost of the audit | Many ballots | Far fewer ballots (ballot-level comparison) |
| Assurance for an individual voter | Watching the count | Finding one's code; testing the device |

The layer roughly doubles the running cost of elections [E]. Where most stations have witnesses, Paper+ alone covers the main risks; the layer matters most where witness coverage is low, after the count, and for cheaper audits. Hence: optional and gradual.

---

## 6. Layer 3: the proposed addition (DP-1b)

**The problem.** A single scanner that encrypts the ballot also chooses all the random numbers in the published record. A backdoor could hide the vote in them (a "subliminal channel" [F]). ElectionGuard's designers note that a corrupted encrypting device could leak its nonces and that key holders cannot prevent this [F].

**The proposal [P].** A second device from another maker — the control module — commits to its own random seed before the scanner speaks; both re-randomise the ciphertext and every free number of the "0 or 1" proof, and build the ballot identifier (in ElectionGuard a free choice of the device) from contributions of both; the scanner checks that the module used its committed seed and answers once. The published proof is an ordinary proof that a standard verifier accepts; the record stays in ElectionGuard 2.1 format under a stated profile: the encrypted "ballot nonce" is computed from both seeds, the optional contest-data field is off, time stamps are coarse and the order of ballots is not published (compared with the 2.1 specification; no real verifier run yet). Challenged ballots are opened by publishing the combined randomness; audited ballots by threshold decryption.

**What it does not do.** It closes only the channel through **published data**. The scanner still sees every vote and could store it with the order of voters; that is countered by physical rules (sealed devices without radio, inspection, random parallel testing), not by cryptography. A residual "refusal channel" exists for any device that can refuse a ballot; it is visible and limited by procedure.

**Time and order, with one device or two [P].** The ElectionGuard 2.1 record publishes each ballot's encryption time and the order of ballots per device; with a turnout log this links a ballot to a voter. WitnessCount publishes time only coarsely (date or hour) and ballots without order. Verification of the result is unaffected.

**Status.** Correctness and soundness: proved by us, **not reviewed**. Sanitisation in both directions: proved by us for the per-option proofs, **not reviewed**; it rests on the hiding and binding of the module's commitment. The same treatment of the contest's selection-limit proof is described but not yet proved. Privacy against an active module: proof sketch. Our own check found and fixed a flaw in the first version (DP-1). In our assessment DP-1b is not a new technique but an application of known "reverse firewall" results (Ganesh–Magri–Venturi 2020).

**Two independent makers — a goal, not a precondition.** The market for certified election equipment is small, and the independence of "independent" components can erode through shared software and procurement (Switzerland, independent review 2022 [F]). Where two genuinely independent makers cannot be found, the kit runs as a single ElectionGuard device with a verifiable-mixing fallback, and the guarantee against hiding a vote in published data is stated as G3.

---

## 7. Distribution of trust

No single party — organisation or program — can alone change the result unnoticed, reveal an individual vote, block the result, choose randomness, or delay a step indefinitely [P].

| Resource | Who holds it | What one holder cannot do |
|---|---|---|
| Paper ballots | Commission (parties + chair and secretary drawn from another district) | Change the result unnoticed (public count, witnesses, audit) |
| Result-sheet copies | Witnesses by lot, observers, parties; ≥ 2 mirrors | Edit them after the fact |
| Decryption key (layer 2) | 11 holders, threshold 7 | Decrypt an individual vote; block the result |
| Public record (layer 2) | Operator + ≥ 5 mirrors + citizens | Secretly change what was published |
| Verification | ≥ 3 independent implementations | Hide a mistake from the others |
| Randomness | Public beacon + citizen contributions | Predict or choose the sample or the draw |
| Rules | Published manifest checked against the core law | Change rules secretly or less than a year before |

---

## 8. Getting started

1. **Organisations first, in neutral settings** (universities, international NGOs, professional associations; first of all in Germany) [P]. First pilots use **ready tools and the Paper+ rules, not equipment built by the project**: paper ballots counted in public, a witness by lot and photos of the result sheet in two mirrors; ElectionGuard with an office scanner for the encrypted record (at the station in front of the voter, so that voters get a code and can challenge, or centrally, where they cannot); an existing open system such as Belenios for remote votes. The control module with DP-1b enters only after independent review.
2. **Established democracies with disputes about results:** add the missing Paper+ elements; run the encrypted record in parallel with the official count in volunteer municipalities (as in Preston, Idaho, 2022 [F]); the legal result stays with paper.
3. **Countries in transition:** Paper+ nationwide at the first free elections (months 9–18); the encrypted layer only later and bottom-up — municipalities, then regions, then the national level [E].
4. **Very large countries:** what scales in cost is Paper+, adapted to existing equipment (for example, a statistical audit of paper slips instead of a fixed check of a few machines) [E].

**Cost [E].** Paper+ adds about €0.7–1.6 per voter per election (including the post-election check); the full design with equipment about €2–5, depending on the size of the country. These are estimates without tender data.

---

## 9. What is not verified

1. **No human review** of any part of the design, including DP-1b.
2. **No test with real people:** share of voters who check codes, understanding of secrecy, time in the booth, accessibility, trust of the losing side, no-show rates of witnesses by lot, response rates of the post-election check.
3. **All costs and timelines** are estimates.
4. **Two independent device makers** may not be obtainable in practice.
5. **Paper+** has been tested only in AI adversarial sessions, never with people.
6. **Institutional proposals** (triggers with defaults, verification council, protection of the core law) need review by a constitutional lawyer of each country.

---

## 10. How to review

Every comment gets a public answer in `REVIEW_LOG.md` (comment → answer → what was changed); see `CONTRIBUTING.md`. The most useful questions for us: Is any Paper+ rule unworkable or abusable in your country? Is any trigger missing or harmful? Is there an error in DP-1b? Is the three-layer split the right one?
