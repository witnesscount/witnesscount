---
title: "WitnessCount: Paper-First Elections with an Independent Encrypted Record"
subtitle: "White paper, version 1.0 (December 2026)"
---

# WitnessCount: paper-first elections with an independent encrypted record

**White paper, version 1.0, December 2026. WitnessCount project.**
Licence: CC BY 4.0. How to comment: `CONTRIBUTING.md` in the project repository; every comment and our answer go into the public table `REVIEW_LOG.md`.

> **Status of this document and use of AI — please read first.**
> This is a concept, not a deployed or certified system. It has never been used in a real election. The text was prepared by the project's author(s) with the help of an AI system (Claude, Anthropic). During the design work the AI played the role of an interdisciplinary review group (cryptography, election law, comparative politics, information security, election observation). Three rounds of adversarial review (40, 25 and 15 attack scenarios) were run by the project's author **in separate AI sessions**; they were not carried out by independent human experts. **No human specialist has reviewed this design yet.** Section 15 lists everything that is not verified. We publish this paper to obtain independent review, and we will record every comment and our answer publicly.

**Labels used in this paper.** **[F]** — fact; a source is given and was opened during the project. **[E]** — our estimate (calculation or judgement that may be wrong; all costs and timelines are estimates). **[P]** — our proposal; it must be tested, not taken on trust. **[?]** — not verified against a primary source. **[L]** — a lesson we draw from facts.

**Guarantee levels.** We never claim that fraud is "impossible" unless it can be proved. Each promise has a level:

| Level | Meaning | Example |
|---|---|---|
| **G0** | Impossible under standard mathematical assumptions | A wrong decryption of the vote total fails verification |
| **G1(p)** | Detected with probability at least p | The paper audit catches a wrong machine count that changes the outcome with probability ≥ 95 % |
| **G2(N)** | Can be hidden only if N independent parties collude | Hiding a vote in published data requires both device manufacturers to collude |
| **G3** | Partial protection, no quantitative guarantee | Pressure on a voter who votes by post |
| **G4** | Technology does not protect; only institutions do | A captured court ignores proven violations |

---

## Executive summary

**The problem.** Disputes about election results happen in every kind of country: in established democracies (recounts and court cases after close races), in transitional states (contested first elections), and where the organiser of the election is also a competitor. The most common mechanisms of fraud and error are well known: ballot stuffing, rewriting of polling-station results during aggregation, wrong machine counts, closed counting, pressure on voters. The most common mechanism of *distrust* is simpler: the losing side cannot check the result with evidence it controls.

**The idea.** Keep what voters already understand — a paper ballot marked by hand and counted in public — and add an **independent encrypted copy of every vote** that nobody, including the election organiser, can alter unnoticed and that anyone can verify with their own software. **Paper decides** the legal result; cryptography is a second, independent channel. If the cryptography fails, the election is not lost.

**What this is — and what it is not.** WitnessCount is **not a new cryptographic voting system** and does not compete with existing ones. It is an open set of rules for verifiable paper elections, in three layers: (1) **Paper+** — rules that can be introduced without new equipment; most of what is new in this project is here; (2) **ready open-source tools** — ElectionGuard for the encrypted record, a certified open scanner (VotingWorks VxSuite) and open audit software (Arlo); (3) **one proposed addition to ElectionGuard** — a second device from another maker (DP-1b), to be reviewed separately. Section 4.5 lists what we reuse and what we write ourselves.

**What it builds on.** Each existing approach solves part of the problem [E]. A public hand count is understandable, but results can be rewritten above the polling station wherever no independent party kept a copy. Voting machines are fast, but without paper the losing side has nothing independent to recount (Brazil 2022 [F]). Scanned paper with a risk-limiting audit catches wrong machine counts, but the audit is run by the organiser. Internet voting removes the paper and the booth. End-to-end verifiable systems (ElectionGuard, Scantegrity, vVote) let anyone recheck the total and — unlike this proposal — **have already been used in real elections**, so far small ones (the largest with published figures had about 1,500 voters [F]); their designers note that voters must trust the encrypting device with the secrecy of their vote [F]. The proposal combines proven parts — hand-marked paper and public counting (Germany, Taiwan), citizens drawn by lot (station officials in Spain and Mexico), independent copies of tally sheets (Indonesia, Venezuela, Kenya), risk-limiting audits (several US states) and an encrypted verifiable record (ElectionGuard) — so that each covers another's weakness. Each element exists somewhere; what is ours [P] is the assembly: pre-defined automatic consequences of every mismatch, delay or refusal; unverified votes published next to the margin; witnesses by lot; the rule that paper decides; and the proposed second device. Details: sections 2, 4.1, 4.5, 4.6 and 12.

**What it would give [E].**

- Rewriting results above the polling station: with Paper+ alone it is detected at every station whose witness copy reached an independent mirror; with the encrypted layer it is detected almost surely at every station with a kit (G1 ≈ 1), provided at least one independent party holds a copy of the public record (section 4.6).
- A machine count that changes the outcome is caught by a statistical audit of the paper with probability ≥ 95 % (≥ 99 % for constitutional votes).
- Ballot stuffing beyond the witnesses' turnout counts is always published. It is counted next to the winning margin when both witnesses' counts show it, or when only one does and the post-election check of the station fails; hiding it entirely requires the polling-station commission to collude with all witnesses at that station (G2). The post-election check reliably catches stuffing of about 3–5 % of a station's voters or more (section 5.4).
- Repeat voting and voting in other people's names are a separate risk that encryption does not touch. One entry per person, a mark for every ballot issued in any channel, a cross-check of marks after the vote and a private self-check make them detectable (G1, with a probability that depends on how many voters check); numbered stubs stop chain voting. A voter paid or forced to come in person is not detected (G4).
- Revealing an individual vote requires 7 of 11 key holders and all mixers to collude (G2); hiding a vote in published data requires both device manufacturers to collude (G2(2)) — **subject to independent review of the DP-1b protocol, and so far shown only for the per-option proofs (section 7)**. The encrypting device still sees the vote; storing it is countered by physical rules for the equipment, not by cryptography (G3).

**What it would not give (G4).** Technology does not protect against coercion and vote buying outside the booth, against fictitious voters added to rolls before the rolls are published, against courts that ignore evidence, or against a government prepared to persecute thousands of citizen witnesses. In such cases the system makes the violation **public, measurable and attributable**, but not impossible.

**Two speeds.** "Paper+" — public counting, witnesses selected by lot, publication of every polling station's data within 24 hours, copies of the result sheet held by witnesses and photographed into independent mirrors, a mandatory paper audit and automatic triggers — needs **no new equipment** and can be introduced quickly: a minimum set (public count, observers without accreditation, certified copies, per-station publication, photos of result sheets) within about three months, witnesses by lot with at least six months' notice. The encrypted channel is introduced **gradually and bottom-up**: first organisations (universities, NGOs, professional associations), then municipalities, then larger levels.

**Status.** Concept, specification and a browser-based teaching demonstrator exist. Not verified: human review of the cryptographic protocol, measurements with real people, real equipment prices, legal compatibility in any specific country (section 15).

---

## 1. The problem: trust in results needs evidence the loser controls

Elections are disputed under very different conditions:

- **Established democracies.** In the United States in 2024, confidence in the vote count among supporters of the same candidate changed sharply with the outcome while the procedure stayed the same (Pew Research, 4 Dec 2024 [F]: confidence of Trump supporters that mail ballots were counted accurately was 19 % in 2020 and 72 % in 2024). In Germany, the 2021 Berlin elections had hour-long queues and wrong ballots; a targeted repeat vote was held about two years later [F, project fact base]. In Brazil in 2022, the electoral court rejected a request to annul votes from about 280,000 electronic voting machines, citing a "total absence of any evidence", and fined the coalition that filed it (Al Jazeera, 24 Nov 2022 [F]).
- **Contested aggregation.** In Kenya in 2017 the Supreme Court annulled the presidential election, finding that results were announced before all tally forms had been received and that some forms lacked security features (Al Jazeera, 20 Sep 2017 [F]). In Bolivia in 2019 an OAS audit reported intentional manipulation and data routed to hidden servers (final report, 4 Dec 2019 [F]); its statistical findings were in turn disputed by independent researchers (CEPR [F]) — an example of how a dispute about the *audit itself* arises when the underlying data is not open to all.
- **Independent copies as evidence.** In Venezuela in 2024 the opposition collected and published more than 80 % of polling-station tally sheets with QR codes (AP [F]), yet the official result stood. In Indonesia, the volunteer project KawalPemilu has crowdsourced photos of polling-station forms since 2014 (Jakarta Post, 2024 [F]). Kenya (2022) and Nigeria (2023) published images of polling-station forms on official portals; Nigeria's portal experienced upload failures [F].
- **Hidden channels of electronic voting.** In Moscow in 2021, results of remote electronic voting, published after paper results, changed the leader in several districts, and the result of the re-vote could not be reproduced from open data (Mediazona; project fact base [F]). The system was described as using a blockchain, which did not help, because the organiser controlled all nodes.
- **Vote buying and secrecy.** In Moldova in 2024 police reported that about $39 million had been transferred to about 138,000 recipients for vote buying (RFE/RL, 25 Oct 2024 [F]). In Georgia in 2024 a district court found that ink showed through ballots and violated secrecy; an appeals court overturned that ruling (1TV Georgia; bne IntelliNews [F]).

**What these cases share [E].** Where an independent party held evidence of its own (photos of tally sheets, paper ballots it could recount), disputes could be resolved with evidence — though not always enforced. Where one side held the original and all copies, no verification was possible. Our design follows from this: give independent parties evidence they hold themselves, and make every pause or refusal to publish a public event with a pre-defined default consequence.

---

## 2. Lessons we build on

| Lesson [L] | Where it comes from |
|---|---|
| Paper and public counting are the most understandable standard | Germany: the Federal Constitutional Court (2009) required that all essential steps be verifiable by citizens "reliably and without special expert knowledge" (2 BvC 3/07 [F]); Taiwan: paper ballots counted aloud in public [F] |
| The strongest evidence is an independent copy of the data | Venezuela 2024, Indonesia (KawalPemilu), Kenya 2022, Nigeria 2023 |
| Transparency that can be switched off is not a guarantee | Live video of polling stations and independent observation were curtailed in some countries (project fact base); rights to verify must be fixed in law and costly to remove |
| End-to-end cryptographic verification works technically, but only a few percent of voters check | Estonia: almost 10 % of internet voters verified their vote in 2025 (RIA [F]); Takoma Park (US) 2009 and 2011: about 4–6 % checked their Scantegrity codes [F]; ElectionGuard used in parallel with paper in Preston, Idaho, 2022 [F] |
| The encrypting device must be trusted with secrecy | ElectionGuard's designers: a corrupted device could leak encryption nonces or use a broken random generator, and the key holders cannot prevent this (Benaloh et al., USENIX Security 2024 [F]) |
| Independence of "independent" components erodes in practice | Switzerland: an independent review found that the four control components of the internet-voting system shared one software implementation, common libraries, a database and hardware procurement (Ford, 2022 [F]) |
| Availability of the key matters as much as its secrecy | Basel-Stadt, 8 March 2026: the electronic ballot box could not be decrypted after errors in handling key media; 2,048 votes uncounted, outcome unaffected (bs.ch [F]) |
| A quantitative guarantee is possible for counting paper, not for what happens before the ballot box | Risk-limiting audits (Lindeman–Stark); Georgia (US) 2020 full hand count confirmed the outcome and found unuploaded memory cards [F] |
| Cautious introduction with a cap works | Switzerland since 2022: only fully verifiable internet voting, independent examination, permanent bug bounty, caps of 30 % of a canton's and 10 % of national voters (Federal Chancellery [F]) |
| Courts are the last line and may fail | Ukraine 2004, Kenya 2017, Malawi 2020 annulled flawed elections; elsewhere evidence was ignored |
| New authorities can also become opponents of verifiability | Tunisia: an independent commission created in 2011; in 2022 a decree-law gave the president the power to appoint all its members (ConstitutionNet; Venice Commission CDL-AD(2022)017 [F]) |
| Two "independent" devices may share one chip | ROCA (2017): a key-generation flaw in Infineon chips affected about 750,000–800,000 Estonian ID cards (RIA [F]) |

---

## 3. Threat model

**What we protect.** Correctness of the result; secrecy of the vote; the right to take part; timely availability of the result; protection of people who sign initiatives; provability of violations; legitimacy (published data can settle reasonable doubts and refute unreasonable ones); and **the safety of the people who carry out verification** — witnesses, key holders, trainers, pilot participants.

**From whom.** The design assumes the strongest realistic adversary: a **captured state** — a governing group that appoints the majority of the central election body, controls servers, identity documents, police, most courts and media, and can order changes from equipment suppliers. Other adversaries: an **insider** in a polling-station commission; an equipment supplier or chip supplier; a **foreign adversary**; **organised vote buying** and coercion; a dishonest loser; a key holder; an outside attacker; and, in a transition, old cadres in local administration and the **new authorities** themselves.

**What the guarantees rest on (main assumptions).** Every guarantee rests on explicit assumptions. An attack that breaks a goal *without* breaking an assumption is a design error to be fixed; an attack that works only when an assumption fails is a known residual risk.

| Code | Assumption (abridged) |
|---|---|
| D1, D2 | At most 6 of 11 key holders (counted by centres of influence) collude; at least 7 are available |
| D3 | At least one honest copy of the public record is held by an independent party |
| D4 | At least one verifier implementation is correct |
| D5 | Standard cryptographic assumptions; no sufficiently large quantum computer |
| D6, D17 | Paper is stored under two locks held by different parties; early opening is visible |
| D7, D16 | At a witnessed station at least one witness is honest and their copy reaches an independent channel |
| D10 | The randomness beacon received at least one unpredictable contribution |
| D12 | At least one independent body publishes its report; the law fixes triggers, responsible bodies and deadlines |
| D15 | The two device manufacturers do not collude and are not controlled by one customer |
| D18 | Secure elements and random-number generators of the two devices come from different chip makers in different jurisdictions. **A goal, not a precondition:** where D15 or D18 cannot be met, the fallback without the second device's guarantee applies (section 7) |

---

## 4. Architecture: paper decides, an encrypted record checks

### 4.1 Options considered

| Criterion [E] | A. Paper+ only | B. Paper + end-to-end verifiable record | C. Remote (internet) voting with end-to-end verifiability |
|---|---|---|---|
| Verification without special knowledge | ●●● | ●●● | ● |
| Protection against rewriting by the organiser | ●● | ●●● | ●● |
| Protection against wrong machine counts | ●●● | ●●● | ●● |
| Vote secrecy | ●●● | ●●● | ●● |
| Protection against coercion | ●● | ●● | ● |
| Participation of voters abroad and with disabilities | ● | ●● | ●●● |
| Resilience to key or IT failure | ●●● | ●●● (falls back to A) | ● |
| Dependence on state ID and servers | Low | Low | High |
| Real-world experience | Mass | Small elections | Mass (without full verifiability in some countries) |

**Recommendation [P]: B as the target, A as the immediate minimum.** Remote voting: first by post with pre-encrypted ballots; internet voting only for citizens abroad and people with disabilities, with a cap and only after trials. Reasons: (1) the losing side can both recount paper *and* re-verify the encrypted record with its own software; (2) B adds an independent encrypted copy of every vote that is already in independent mirrors when the organiser aggregates results; (3) failure is not loss — a lost key means the result is confirmed by paper only; (4) B is introduced as a parallel channel without changing the legal procedure; (5) audit effort depends on the margin, not on the number of voters. **Costs of B, honestly:** harder to explain, more expensive, real experience only from small elections, and the polling-station kit is new equipment that will itself be attacked.

### 4.2 Distribution of trust

**Principle:** no single party — organisation or program — can alone (a) change the result unnoticed, (b) reveal an individual vote, (c) block the result, (d) choose randomness, a ballot identifier or a receipt code, or (e) delay any step indefinitely.

| Resource | Who holds it | What one holder can do | What one holder cannot do | Level |
|---|---|---|---|---|
| Paper ballots | Polling-station commission (parties + chair and secretary drawn by lot from another district) | Spoil or replace ballots at their station | Change the result unnoticed (public count, witnesses, comparison with records, audit) | G1 / G2 |
| Polling-station kit | Scanner and control module from different manufacturers with different chips | Misread, refuse | Hide a misread from the hand count and audit; hide a vote in data without the other manufacturer | G1(0.95); G2(2) |
| Decryption key | 11 holders, threshold 7; the governing side ≤ 4 seats; 2 seats for citizens drawn by lot | Refuse to take part | Decrypt an individual vote; block the result (paper result applies) | G2(7) |
| Public record | Operator + ≥ 5 accredited mirrors (≥ 1 abroad) + any number of citizen mirrors | Stop publishing (visible) | Secretly change what was published | G1 ≈ 1 |
| Verification | ≥ 3 independent implementations in different languages, ≥ 1 international | Make a mistake | Hide a mistake from the other implementations | G2 |
| Randomness beacon (audit sample, lots) | Any citizen can contribute; public drand beacon; verifiable delay function | — | Predict or choose the sample | G2 (all contributors) |
| Rules (election manifest) | Central election body publishes; machine check against the core law | — | Change rules secretly or less than a year before the election | G1; G4 |

### 4.3 Three numbers per polling station

| Number | Source | What the comparison catches |
|---|---|---|
| **H** — hand count | Public count of paper at the station | H vs S: scanner misreads (including systematic shifts in favour of one option) |
| **S** — scanner total | Closing report signed by both devices | S vs C: records replaced between the station and the public record |
| **C** — cryptographic total | Threshold decryption of the sum from the public record | C vs published totals: rewriting during aggregation |

The declared result is **the sum of H**, corrected by the audit. If the outcome by H differs from the outcome by C, a full hand recount of the contest is triggered.

### 4.4 Why not blockchain, why not AI

- **Blockchain.** The record's task is "cannot be secretly rewritten", not "agree without trust". A Merkle tree (hashes linking all entries, as in Certificate Transparency, RFC 9162) plus **independent mirrors** solves it. Consensus among nodes adds nothing when the organiser controls the nodes — the Moscow 2021 case had a "blockchain" and still could not be reproduced from open data.
- **AI.** No AI in counting, in interpreting ballots for the result, or in decisions. At most a statistical anomaly signal for humans, which by itself changes nothing.

### 4.5 Building blocks: what we reuse and what we write

We do not build cryptography or equipment from scratch where open, tested tools exist [P].

| Task | Ready tool | Status [F] | What we add |
|---|---|---|---|
| Encrypted record, key ceremony, threshold decryption, verifiers | **ElectionGuard** (open source; maintained since 2023 by the Election Technology Initiative of the Council of State Governments and The Turnout) | About eight uses since 2020, incl. Preston (Idaho) 2022 and College Park (Maryland) 2023 with 1,468 voters | DP-1b changes only how the proofs' random numbers and the ballot identifier are produced; the record stays in ElectionGuard 2.1 format under a stated profile (compared with the 2.1 specification; no real verifier run yet) |
| Polling-station scanner | **VotingWorks VxSuite** | Version 4.0 certified to VVSG 2.0 on 15 Sep 2026 (EAC) | The control module as a separate add-on |
| Risk-limiting audit | **Arlo / SHANGRLA** | Arlo used for statewide audits in seven US states | Parameters only |
| Link between paper ballots and encrypted records for the audit, without breaking secrecy | **SOBA** (Benaloh et al. 2011), **STAR-Vote**, ElectionGuard in Inyo County (California) 2020 | Inyo: encrypted ballots published, only sampled ones decrypted and compared with paper | Printing the identifier out of the voter's sight |
| Verifiable mixing (fallback) | Verificatum | Open source | — |
| Randomness beacon | drand | Public network | Combination with citizen contributions |
| Internal votes of organisations | Belenios, Helios | Open source (Belenios: Inria/CNRS) | — |

**What we write ourselves:** the Paper+ rules, triggers and defaults with deadlines and responsible bodies, witness procedures, the signed station report, the post-election check, the integration of ElectionGuard with the polling-station scanner (ballot interpretation → encryption → receipt code), the control module with DP-1b, and verifier checks for the new fields.

### 4.6 What the encrypted layer adds over Paper+

The encrypted layer roughly doubles the running cost of elections (section 11). Its value should therefore be stated scenario by scenario [E].

| Scenario | Paper+ alone | What the encrypted layer adds |
|---|---|---|
| Results rewritten during aggregation | Caught at stations where a witness's copy reached an independent mirror | Caught at every station whose kit published its records, regardless of witness coverage |
| Ballot stuffing before the count | Witnesses' turnout count; post-election check | Little: ballots fed through the scanner are encrypted too. Stuffing that bypasses the kit shows up as H > S |
| Repeat voting, voting in others' names, chain voting (section 5.2) | One entry per person and a mark for every ballot issued; cross-check of marks after the vote; private self-check; numbered stubs | Nothing: encryption does not see who votes |
| Ballots replaced after the count, before a recount or audit | Certified copies expose a changed total, not changed ballots | The record was fixed when each ballot was cast; the audit sample exposes replaced ballots |
| Paper and records replaced together at unwitnessed stations | Weak | Helps only in proportion to voters who check their codes: about 4–6 % in Takoma Park, about 10 % in Estonia [F] |
| Cost of the audit | Batch-level audit; many ballots | Ballot-level comparison; far fewer ballots (a statewide California example in Stark's ONEAudit paper, 2023: about 70 ballots against about 26,700 at a 5 % risk limit [F, project fact base; not re-checked]) |
| Assurance for an individual voter | None beyond watching the count | The voter can find their code and test the device |

**Conclusion [E].** Where most stations have independent witnesses, Paper+ alone covers the main risks. The encrypted layer matters most where witness coverage is low, after the count, and for cheaper audits. That is why it is optional and introduced gradually.

---

## 5. An election, step by step

### 5.1 Preparation (120 to 7 days before)

1. **Election manifest** — machine-readable rules: contests, stations, trigger parameters, responsible bodies and deadlines; published in the record and machine-checked against the core electoral law; changes less than a year before the election do not apply to it (Venice Commission Code of Good Practice, II.2.b [F]).
2. **Key ceremony.** Eleven holders jointly generate the election key so that nobody ever holds it whole; each share sits on hardware tokens from at least two manufacturers, two people per operation.
3. **Voter rolls.** Hashes of the rolls, district-level change streams and notifications to voters about changes are published; parties can inspect named rolls without copying them. Every voter receives a personal salt long before the election, used to check privately whether they are marked as having voted.
4. **Drawing lots** — chairs and secretaries (from another district) and witnesses (2 + 2 substitutes per station) — from a public randomness beacon, verifiably. The published list of witnesses is not reversible to identities.
5. **Kits** go to warehouses without addresses; a lot decides which station receives which kit. Public keys of all devices are published and tested publicly for known weaknesses (ROCA, shared factors); firmware hashes are published.

### 5.2 Election day

1. **Opening.** Witnesses sign the opening record; each device displays the other's program hash; random kits (≥ 0.1 %) are withdrawn by beacon for parallel testing.
2. **Voting.** The voter marks a paper ballot by hand in a booth and, in a closed scanner booth, feeds it into the kit. The scanner shows how it read the choice. The voter can **challenge** (the ballot is decrypted on the spot, honest encryption is checked, the ballot is spoiled — a random test of the device) or **cast**. On casting, the control module prints an invisible ballot identifier and gives the voter a receipt code that does not reveal the choice.
3. **Witnesses** keep their own turnout count, reconciled hourly with the commission.
4. **One person, one ballot [P].** The roll holds one entry per person; possible duplicates are resolved by a mixed commission before the rolls are fixed. Everything issued before election day — postal ballots, early voting, registration at special stations, mobile voting — is marked in the station's printed list before it opens, as Germany marks issued absentee certificates with "W" [F]. By default a voter can vote only at their own station, so no live connection is needed; voting at any station (as in Estonia [F]) is an option only with online lists at every station, and a station that loses its connection falls back to its own voters, others voting provisionally. Indelible ink (India, Mexico [F]) is an option for countries without reliable identity documents, tested beforehand by an independent laboratory (in Afghanistan in 2004 the ink washed off [F]); its price must be stated in law, because a visible mark shows who voted and who did not (in 2014, voters' inked fingers were cut off in one Afghan province [F]). **Against chain voting** (a filled ballot is smuggled in and a blank one carried out), each ballot has a numbered tear-off stub: the number is written on a queue card at issue, never next to the voter's name, and checked and removed before the ballot goes into the box or scanner; at closing, stubs must equal ballots cast plus spoiled (Jones [F]). Ballots issued are recorded by the hour.

### 5.3 Closing and counting

Public hand count immediately after closing; both devices sign the closing report with S; the commission and witnesses sign the handwritten result sheet (form with a pre-registered serial number); every witness, observer and party member receives a certified copy; photos go to at least two independent mirrors within two hours.

### 5.4 Publication, audit, triggers and defaults

- Every station's data is published within 24 hours. **Refusal to publish counts as a discrepancy.**
- A risk-limiting audit of paper by ballot comparison (sample chosen by the beacon) before certification.
- **Triggers** — machine-readable rules that automatically produce consequences from published data. Examples: H and S differ beyond tolerance → local recount, targeted sample, H applies legally; a single witness's copy differs from the published data → the station becomes "unexplained" until a **public recount of the ballots themselves** (not of the commission's "original" sheet); data not published in time → the station's votes are "unexplained"; "unexplained" votes in a district ≥ the margin → escalation; outcome by H ≠ outcome by C → full hand recount; scanner refusals > 1 % → kit check; turnout above the number of people present → flag; the same voter-roll entry marked at two stations or in two channels, confirmed after examination (most apparent cases are clerical errors: Goel et al. 2020 [F]) → targeted audit, and the votes join the unverified votes next to the margin — never automatic annulment, which would invite staged discrepancies at an opponent's station; a late surge in hourly turnout → signal for the post-election check.
- **Deadlines and defaults.** Publication 24 h (+48 h on failure); audit by day +14; recount by day +21. If a responsible body misses a deadline, a pre-defined default applies: anyone may upload the data package; an independent Verification Council publishes a "result according to the record" as an official document; the hand count of unrecounted stations stands.
- **Unwitnessed stations.** Where no independent witness was present, the system does not pretend: their votes are published as a number next to the margin, and they are checked after the election by asking a random sample of 150 marked voters whether they voted (threshold from a power calculation: 95 % detection of 5 % fictitious voters, 1.8 % false alarms [E]), first through a personal channel and by post to an independent statistics office, without party canvassers at the door.

### 5.5 Repeat votes and appeals

A repeat vote is the last resort: only when the trigger "unexplained ≥ margin" fired after attempted recounts, no witnessed report or records allow reconstruction, and the paper is lost; only at affected stations, with a commission drawn from another district, two witnesses and international observers. Annulment of an entire election only on a closed list of grounds with a quantified effect on the outcome.

---

## 6. Three levels of verifiability

| Level | Who | What they can check | What it takes |
|---|---|---|---|
| **1. Without training** | Any voter | The public count at their station; the photo of the signed report; the three numbers; that their code is in the record; the status of the result | Eyes and a phone. The explanation of the result needs no cryptography: "the result is the sum of hand counts; the paper was checked by sample" |
| **2. After a short course** | Witnesses, observers, journalists, students (~12-hour course) | Turnout count and reconciliation; comparing H/S/C across many stations; understanding triggers; checking encryption "by hand" with small numbers | 2–3 trained people from different sides per station, not a majority of citizens |
| **3. Expert** | Universities, NGOs, parties, international groups | Full verification of all proofs with independent software; code audit; checking the beacon and the mixing | ≥ 3 independent verifier implementations; a multi-core server for 1–4 days for a national election |

In the teaching demonstrator, in 8 of 12 simulated attacks at least one **level-1** check fired — most often witnesses and triggers, not cryptography [E: measured on attacks we designed ourselves, so not a representative test]. Cryptography makes these simple comparisons conclusive.

---

## 7. The polling-station kit and the DP-1b protocol

**Why two devices.** A single scanner-encryptor knows the vote and chooses all the random numbers that go into the published encrypted record. A backdoor could hide the vote in those numbers (a "subliminal channel"; Karlof–Sastry–Wagner 2005; Feldman–Benaloh 2009 [F]). ElectionGuard's designers acknowledge that a corrupted encrypting device could leak its nonces and that the key holders cannot prevent this (Benaloh et al. 2024 [F]). We therefore propose a kit of two devices from different manufacturers, with chips from different makers: a scanner that reads and encrypts, and a control module that contributes its own randomness.

**An addition to ElectionGuard, not a rival to it [P].** DP-1b changes only how the random numbers of the encryption and its proof are produced. We compared the record with the primary ElectionGuard 2.1 specification. Besides the ballot identifier, three fields can be chosen by the encrypting device: an encrypted "ballot nonce" present in every ballot, an optional contest-data field, and the time stamp and order of ballots. A **DP-1b profile** fixes them: the encrypted nonce is computed from both devices' seeds, contest data are switched off, time is coarse and order is not published. Under this profile the standard verification steps apply unchanged [E]; we have not yet run a real ElectionGuard verifier on such a record. One consequence: challenged ballots are opened by publishing the combined randomness, and ballots sampled for an audit only by threshold decryption by the key holders, because ElectionGuard's usual shortcut (decrypting the ballot nonce) does not apply. If DP-1b survives review, it can be offered to the ElectionGuard community as an optional extension for any deployment, not only ours.

**What DP-1b does not do.** It closes only the channel through **published data**. The scanner still sees every vote and could store it together with the order of voters; that is countered by physical rules (sealed devices without radio, inspection, random parallel testing), not by cryptography. The threat is sophisticated, while vote buying and coercion are far more common; the second device must therefore justify its cost.

**DP-1b in one paragraph.** Before the scanner speaks, the control module commits to a random seed. The scanner then sends its encryption and the first part of a standard "this ciphertext encrypts 0 or 1" proof. The module reveals its seed; both re-randomise the ciphertext and every free number of the proof, and build the ballot identifier (in ElectionGuard a free choice of the device) from contributions of both; the scanner checks that the module used the committed seed and answers once. The published proof is an ordinary proof that any standard verifier accepts, but its distribution no longer depends on either device alone.

**What we found ourselves.** The first version (DP-1) protected against a backdoored scanner but **not against a backdoored module**: the module saw the scanner's ciphertext before choosing its randomness and could "grind" it to embed, for example, the voter's position in the queue. A calculation at full key size read 200 of 200 positions from public data. DP-1b fixes this by the commit-first step; the same tests then find nothing (0 of 200), and exhaustive enumeration in toy groups and a Tamarin model confirm it.

**Status [E].** Correctness and soundness: proved by us, **not reviewed**. Sanitisation in both directions: proved by us for the per-option 0/1 proofs, not reviewed; it is computational, resting on the hiding and binding of the module's commitment. The same treatment of the contest's selection-limit proof is described but not yet proved or machine-checked. Privacy against an active module: proof sketch. A residual "refusal channel" exists for any scanner that can refuse a ballot; it is visible and is limited by procedure (a refused ballot goes into a sealed envelope counted separately at district level, or is retried on a second kit where a station has one; a public statistical test). Full details: the separate technical note *DP-1b: sanitising a polling-station scanner's 0/1 proofs with a second device*.

**Time stamps and order of encrypted ballots [P].** The ElectionGuard 2.1 record publishes the date and time of each ballot's encryption and the list of ballots in the order each device produced them (specification, p. 56). Together with a turnout log or an observer's notes on the queue, this lets anyone link an encrypted ballot to a voter. The vote itself stays encrypted, but one layer of protection is lost: if a device leaks or the key holders collude, a name is attached at once, and voters are easier to intimidate ("we know which ballot is yours"). WitnessCount therefore requires, **with one device or two**, that time is published only coarsely (date or hour) and ballots without order (for example sorted by identifier). Verification of the result is unaffected.

**Fallback.** If DP-1b does not survive review, the encrypted channel can use verifiable mixing (shuffle-and-decrypt), which removes the proofs' free numbers from the public record, at higher cost.

**Two independent makers: a goal [E].** The market for certified election equipment is small; the first system certified to the current US standard took about 4.4 years (section 12). Swiss experience shows that the independence of components can erode through shared software, libraries and procurement (Ford 2022 [F]). D15 and D18 are therefore goals. Where they cannot be met, the kit runs as a single ElectionGuard device with the mixing fallback, and the guarantee against hiding a vote in published data is stated as G3, not G2(2).

---

## 8. Paper+: what can be introduced without new equipment

Paper+ is the minimum profile. It is useful both for the first elections after a political transition and as an immediate trust upgrade in an established democracy that faces disputes about results.

1. Paper ballot; public hand count immediately after closing; anyone may observe without accreditation.
2. **Witnesses by lot** — 2 + 2 substitutes per station, like jurors, for one day, paid; notification through two independent channels; hourly reconciliation of the turnout count; any excess of "ballots issued" over the witness count is published; it joins the unverified votes next to the margin when both witnesses' counts show it, or after a failed post-election check if only one does.
3. **No signing keys** for chairs or witnesses. A handwritten result sheet on a pre-registered serial-numbered form is signed by all commission members and witnesses; each witness, observer and party member receives a **certified copy** on the spot.
4. **Photos** of the result sheet go to ≥ 2 independent mirrors within 2 hours; the mirror records the hash, recognised numbers and time. **A single copy from a witness drawn by lot** that differs from the official numbers makes the station "unexplained" until a public recount of the ballots; the weight of a copy depends on the role of the person, not on the number of copies.
5. Publication of every station within 24 hours; a risk-limiting audit; storage under two locks.
6. For unwitnessed stations — the post-election check described in 5.4; every voter can check privately whether they are marked as having voted; the list of marked voters is reconciled with death registers and consular registration.
7. **One person, one ballot** (section 5.2, item 4): one roll entry per person, a mark for every ballot issued in any channel, numbered stubs, a cross-check of marks after the vote. None of this needs new equipment.
8. Voters abroad — stations abroad and post under the same rules (Moldova opened 301 polling stations in 41 countries for its 2025 parliamentary election, UNDP [F]); displaced persons — special stations, witnessed first.

**Citizen-led variant.** Part of Paper+ works even **without** the organiser's consent: independent observers photograph result sheets into independent mirrors (as KawalPemilu does in Indonesia [F]), count turnout outside polling stations, and compare published numbers with these copies (parallel vote tabulation, NDI [F]). Without witnesses by lot, legal triggers and access to paper, this gives less certainty, but it works where the authorities are not willing to be checked, and it prepares people and tools for the full version.

**What Paper+ proves — honestly.** A photo proves that a result sheet with these numbers and signatures existed at time t. That catches rewriting during aggregation. Stuffing before the count is caught by witnesses, the turnout count and the post-election check. A cryptographically verifiable report exists only with the devices of architecture B.

---

## 9. Adoption paths

The same building blocks serve different starting points. Timelines are estimates [E]; institutional elements are proposals [P] that require review by a constitutional lawyer of the country concerned.

### 9.1 Organisations first (any country)

Universities, international NGOs and professional associations (1,000–10,000 members) can run real internal elections: 1–5 stations, 3–5 key holders (threshold 2–3), 2 mirrors, one witness drawn by lot from the members, audit on the same day. **The first pilots use ready tools and the Paper+ rules, not equipment built by the project [P]:** paper ballots counted in public, a witness by lot and photos of the result sheet in two mirrors; ElectionGuard with an office scanner for the encrypted record — either at the polling station, in front of the voter, on a laptop that prints the receipt code and allows a challenge, or centrally after the count; an existing open system such as Belenios for remote votes. The control module with DP-1b enters only after independent review, in a later laboratory phase. This is where the human criteria (understanding of secrecy, share of voters who check their code, time in the booth, trust of the losing side) can first be measured. Only the first configuration gives voters a code and a challenge at the moment of casting; with central scanning the share of voters who check their code and the property "the record is fixed when each ballot is cast" (section 4.6) cannot be measured. **The project's first pilots are planned in such neutral settings, first of all in Germany** (project decision).

### 9.2 An established democracy with disputes about results

- Add Paper+ elements that are missing (witnesses by lot, certified copies and photos into independent mirrors, publication per station within 24 h, risk-limiting audits, triggers with defaults).
- Run the encrypted record **in parallel** with the official paper count in volunteer municipalities (as with ElectionGuard in Preston, Idaho, 2022 [F]); the legal result stays with paper.
- Move a municipality to the full design by decision of its own council after two cycles without technical discrepancies above noise, independent code audits and penetration tests without unfixed critical findings, and a trust gap of the losing side **not worse** than at comparable control stations.

### 9.3 A country in political transition

- **Before the window opens:** prototypes and pilots only outside the reach of the old authorities (diaspora organisations, foreign universities); inside the country only training with open materials and a demonstrator that stores no data — no elections with named traces.
- **Months 0–6:** core electoral law; balanced central election body; transition-period electoral chamber; witness law; funding formula for the independent layer; start of procurement.
- **Months 9–18 (first free elections):** Paper+ nationwide, including voters abroad and displaced persons; a parallel pilot of the encrypted channel in a few municipalities only if prototype milestones have been passed.
- **Years 4–6:** municipalities with the encrypted channel; **years 5–8:** regions; **years 8–12:** national level and referendums; **not before year 10:** internet voting for citizens abroad and people with disabilities, with a cap.
- **Windows differ** [E]: short (Tunisia 2011: first elections postponed by three months, from July to October [F]); long (Syria: a constitutional declaration of March 2025 set a five-year transition [F]); interrupted (Sudan 2021 [project fact base]). In each case every step is valuable on its own: trained people, open code and experience with Paper+ remain.
- **Gates that cannot be held hostage [P]:** each criterion is a calculation from published data or a study under a pre-registered protocol by two independent groups; "not measured" is not "not met" — a backup body measures within 6 months; rollback only for coded technical reasons, for one cycle and regionally.

### 9.4 Safety of people who prepare verification

Where organising "alternative" elections is itself prosecuted — for example, 45 people were sentenced to 4–10 years in Hong Kong in 2024 for an unofficial primary in 2020 (PBS/AP [F]) — pilots run abroad, public data contains no names of infrastructure participants, and no keys are stored on personal phones.

---

## 10. Scaling: from an organisation to a billion voters

The protocols are the same at every level; the number of stations, key holders, mirrors, audit size and deadlines change.

| Level | Infrastructure | Keys (n/t) | Counting deadlines | Observation |
|---|---|---|---|---|
| Organisation (1–10 thousand) | 1–5 stations; laptop + office scanner or kit; 2 mirrors | 3–5 / 2–3 | C ≤ 2 h; audit the same day | 1 witness by lot from members |
| Municipality (10–300 thousand) | 10–300 stations; kits; 3 mirrors | 5 / 3 | C ≤ 12 h; audit 2–3 days | 2 witnesses; parties; a university |
| Region (0.3–5 million) | Hundreds to thousands of stations; regional section of the record; 4 mirrors | 7 / 4–5 | C in 1 day; audit up to a week | + universities, media |
| Small state (1–4.5 million) | 830–4,100 stations; ≥ 5 mirrors | 9–11 / 6–7 | C in 1 day; audit 1 week | Parties, NGOs, universities, international observers |
| Large federal state (60–110 million, many time zones) | 46,000–92,000 stations; federal record + regional sections | 11 / 7 + regional sets | Decryption after the last station closes; audit 1–2 weeks; recount by day +21 | ≥ 3 trained people per station |

**India as a stress test [E].** India's 2024 election had about 969 million voters, 1.05 million polling stations and 5.5 million machines (Al Jazeera [F]); the Supreme Court declined 100 % verification of VVPAT paper slips and kept verification of five machines per assembly segment (SC Observer [F]). Full architecture B does not scale in cost there (1.05 million stations × €5,000–12,000 = €5–13 billion for kits alone). What scales is Paper+ in an Indian form: keep the machines and VVPAT slips, replace the fixed "five machines" check with a statistical audit of the slips, publish every station's data in a mirrored record, witnesses by lot at stations above 300 voters, and triggers.

**Combined elections:** separate paper ballots of different colours, one record and one key ceremony per day, an audit for each contest on a shared sample; a queueing standard of ≤ 30 minutes' peak wait — otherwise more booths and scanners (extending the day is not allowed; lesson of Berlin 2021).

---

## 11. Cost

All figures are estimates [E], computed as an **increment** over the normal cost of elections, without tender data. Their purpose is the order of magnitude.

**Reference points [F].** The full cost of elections worldwide ranges from about $3 to more than $200 per voter, and transitional elections cost more (International IDEA). Estonia (2017): €4.37 per vote cast at a polling station, €2.32 per internet vote. Germany: the federation reimburses the states €0.58–0.90 per voter plus postal costs and commission payments. US polling-station scanners: median price of a DS200 $5,750; VotingWorks scanner $1,999 (fixed price) (Verified Voting [F]).

| Increment per voter [E] | Municipality | Small state (1 m) | Medium state (20 m) | Large state (60–110 m) |
|---|---|---|---|---|
| Paper+ (witnesses 2 + 2, publication, mirrors, paper audit, post-election check, independent layer) | €0.8–1.6 | €0.9–1.6 | **€0.7–1.4** | €0.7–1.2 |
| Full B, running costs without equipment | €1–2 | ~€1.5 | ~€0.9 | ~€0.8 |
| Full B with depreciation and maintenance of equipment (5 election days in 10 years) | €2–4 | €3.5–5 | **€2–4** | €2–4 |

Full B **roughly doubles** the running cost of elections in a typical middle-income country. For a country of 20 million voters the whole programme over 10–12 years is estimated at **€260–530 million**, about €1.2–2.4 per voter per year. (The Paper+ row and this total include the post-election check at about €3–6 million per election for a country of 20 million voters, as revised after the third adversarial round.) A prototype (laboratory to municipal parallel pilot) is estimated at about 30 months and €2–5 million.

---

## 12. Comparison with existing systems

The proposed system **has never been used**; its column describes intentions, not experience. The table is deliberately broad; each row is in the same format.

| System | Main channel | Paper trail and audit | Who can verify without training | Lesson we take |
|---|---|---|---|---|
| **Estonia** | Internet (> 50 % of votes in 2023 [F]) | No paper for internet votes | Voter can check that the vote reached the server (~10 % did in 2025 [F]); the count cannot be checked this way | Re-voting and priority of the polling-station vote; key shared among several people; electoral rules in law, not in regulations (Supreme Court 2023); election functions not delegated to foreign private platforms (Supreme Court ruling of 27 Nov 2026 [F]) |
| **Switzerland** | Post (> 90 %) [F] | Paper for post and stations; internet channel fully verifiable by law | Municipal counting of paper | Caps on the internet channel; only fully verifiable systems; permanent bug bounty; key availability (Basel 2026) |
| **Germany** | Polling stations; post 37 % (2025) [F] | Paper, hand count; risk-limiting audits not found [E] | **Anyone** may observe voting and counting without registration [F] | "Reliably and without special knowledge" as the standard; targeted repeat instead of annulling everything; combining many votes on one day is risky |
| **United States** | Polling stations and post; mostly paper ballots | Risk-limiting audits in several states; hand recounts | Observers by party; state-specific | Risk-limiting audits; parallel use of ElectionGuard; certification takes years (first VVSG 2.0 system: Hart Verity Vanguard, announced 10 July 2025, about 4.4 years after the standard [F]) |
| **India** | Electronic voting machines with VVPAT paper slips | Fixed check of 5 machines per segment [F] | Limited | Scale; the cost limit for new equipment; statistical rather than fixed audits |
| **Brazil** | Electronic voting machines | Public security tests by the electoral court [?] | Limited | Disputes about trust in machines persist even when courts find no evidence (2022 [F]) |
| **Kenya** | Polling stations; electronic transmission of results | Official portal with images of polling-station forms (2022 [F]) | Anyone can compare forms with announced totals | A court can annul a non-verifiable result (2017 [F]); images held by the organiser are not enough — independent copies are needed |
| **Russian Federation** | Polling stations; remote electronic voting in some regions | Paper at stations; remote channel without independent verification [F, project fact base] | Observers; video streams were curtailed (project fact base) | Transparency that depends on the organiser's goodwill can be withdrawn; a "blockchain" without independent holders proves nothing; the strongest evidence comes from comparing independent copies |
| **ElectionGuard** (toolkit) | Added to existing scanners or marking devices | Runs alongside paper; used for a risk-limiting audit in Inyo County, California, 2020 [F] | Anyone with their own verifier (independent verifier by MITRE in Preston 2022 [F]); the voter finds their code | About eight uses since 2020, largest with published figures 1,468 voters (College Park 2023) [F]; officials can restrict challenges and so undermine verifiability (the designers' own warning [F]) — hence our triggers and defaults |
| **STAR-Vote** (design for Travis County, Texas) | Touchscreen marking, printed paper ballot, encryption | Ballot-level comparison audit linked to encrypted records [F] | Anyone with a verifier | Not deployed [project fact base]; separation of device roles and hash chains; its designers rejected hand-marked paper as ambiguous — we accept that cost for understandability |
| **Scantegrity II** (Takoma Park, US, 2009 and 2011) | Hand-marked optical-scan paper with invisible codes | Paper | The voter checks codes online | About 4–6 % of voters checked [F]; voter education is the main bottleneck |
| **vVote** (Victoria, Australia, 2014) | Electronic marking with printed receipt; mixing | Paper receipts | The voter checks the receipt online | 1,121 votes, only voters abroad, with disabilities or needing other languages [F]; the ballot audit was not promoted for fear of confusing voters |
| **Helios / Belenios** | Internet voting with full verifiability | None | Anyone with a verifier | Suited to organisations; not to public elections where coercion matters [E] |
| **Proposed: Paper+** [P] | Polling stations, paper | Paper decides; risk-limiting audit | Anyone, plus witnesses by lot with certified copies | — |
| **Proposed: B** [P] | Polling stations, hand-marked paper; post ≤ 3 % at home; internet later, capped | Paper decides; audit; encrypted record with ≥ 3 independent verifiers | Anyone (three numbers, own code), plus levels 2 and 3 | — |

The end-to-end verifiable systems in this table have real experience; our proposal has none. In the cryptographic layer we do not compete with them: the proposal uses ElectionGuard and offers DP-1b as an addition to it. What the table shows as ours is in the rules around the count — Paper+, witnesses by lot, triggers and defaults.

---

## 13. Trade-offs that cannot be fully removed

| Trade-off | Our choice | What remains |
|---|---|---|
| Verifiability ↔ coercion resistance in remote voting | Polling station as the basis; remote channels capped | G3 |
| Secrecy ↔ ballot-level paper audit | Invisible identifier; link revealed only for the sample, after mixing | G2 (7 holders + mixers) |
| Per-station publication ↔ secrecy at small stations | Threshold of 300 voters, joint publication, data room for analysts | Less detail in public data |
| Simplicity ↔ strength of guarantees | Dual channel: legally paper, cryptography for checking | Trust in cryptography goes through intermediaries |
| Speed ↔ thoroughness | Result statuses and a confirmation schedule | A disinformation window of days |
| Finality ↔ correctability | Short deadlines + a permanent record | Provability without correction |
| Transparency ↔ protection of observers and witnesses | Pseudonyms, no keys on phones, pilots without named traces | G4 at the station |
| Stability of rules ↔ ability to fix them | Parameter corridors + the one-year rule | Fixes delayed up to 12 months |
| Witnesses "from afar" (independent) ↔ "local" (turn up) | One from the municipality, one from another district, 2 substitutes | G3: no-shows where local power is strong |
| Signals of unwitnessed stations ↔ their abuse to delegitimise | Numeric and time-stamped flags, post-election check, direction taken into account | The "not verified" narrative is G4 |

---

## 14. How this work was done

- **Who and how.** The project's author(s), without a team or budget, working with an AI system (Claude) in a sequence of stages, each confirmed before the next: fact base; architectures; participation and trade-offs; specification; first adversarial round (40 scenarios); fixes; prototype plan and demonstrator; adoption path and comparison; second adversarial round (25 scenarios); final document. A verification programme followed: claims register and novelty search; paper self-check of DP-1 (which found and fixed the reverse-direction flaw); a third adversarial round on Paper+ (15 scenarios).
- **The adversarial rounds were AI sessions** run separately by the author with an attacker role; they are not independent human reviews. They found real errors (for example, the Paper+ rules that let a falsifier's own document settle disputes, and a rule that would have blocked Paper+ at the very first election), which were fixed.
- **Novelty.** After a literature search we assess none of the contributions as "new" in the strict sense: DP-1b is an application of reverse firewalls (Ganesh–Magri–Venturi 2020); Paper+ is an assembly of known practices (sortition of station officials in Spain and Mexico; independent copies of tally sheets; parallel vote tabulation; risk-limiting audits; counting unverifiable ballots against the winner as in Bañuelos–Stark 2012); two devices with two-sided randomness follow known principles (subversion resistance, unique signatures, split trust as in BeleniosVS). The link between paper ballots and encrypted records for audits without breaking secrecy is also known (SOBA 2011, STAR-Vote, ElectionGuard in Inyo County 2020; a recent related design is "Peel and Vote", Nolan et al. 2026, which makes risk-limiting audits publicly verifiable with pre-printed cryptograms on paper ballots); our only addition there is printing the identifier out of the voter's sight.
- **A fresh review (December 2026).** A separate review of the whole concept concluded that the project's value lies in the assembly of rules rather than in cryptography, and led to the three-layer positioning, sections 4.5 and 4.6, the citizen-led variant and the short core document `docs/en/core.md`.

---

## 15. What is not verified

This section is a mandatory part of every project document.

**Cryptography.**
1. DP-1b has not been reviewed by a human cryptographer. Correctness, soundness and sanitisation in both directions (for the per-option proofs; computational, resting on the module's commitment) are proved by us without review; privacy against an active module is a sketch; the sanitisation of the selection-limit proof and the two-sided ballot identifier are described but not proved, and compatibility with an unchanged ElectionGuard 2.1 verifier is not checked.
2. Two-sided randomness for all public fields and unique signatures have not been reviewed; the availability of certified secure elements with RSA-FDH or BLS12-381 is not verified. Whether two genuinely independent device makers (D15, D18) can be found for any real procurement is not verified; we treat it as a goal (section 7).
3. The two-sided ballot identifier is not implemented in the demonstrator; the identifier and the order of ballots can be **stored** by a backdoored device (a storage channel, G3 — not a publication channel).
4. Performance of the control module on target hardware with 25 options is not measured (demonstrator: laptop, 5 options).
5. Compatibility with ElectionGuard 2.1 was compared against the specification text (23 December 2026) and led to the DP-1b profile and the time-and-order rule; no real ElectionGuard verifier has been run on a DP-1b record.

**People.**
6. No session with real people has taken place. Not measured: share of voters who check their code, share who challenge, understanding of secrecy, understanding of the receipt exchange, time in the booth, accessibility for blind voters, trust of the losing side.
7. The post-election check is a new procedure with people: response rates, whether it creates a new channel of pressure, and error rates are unknown.
8. No-show rates of witnesses by lot and delivery of notifications are estimates without data.

**Money and time.**
9. Kit prices (€5,200–12,300 per kit with reserve) are estimates by analogy with US scanners, without tenders. All costs are estimates.
10. Timelines are estimates; certification may take longer.

**Law and institutions.**
11. Paper+ has been attacked only in AI sessions; never tested with people.
12. Institutional proposals (gates and rollback, the transition chamber, parameter corridors, protection of the core law) require review by a constitutional lawyer of each specific country.

**Sources.** Facts are taken from the project fact base and re-checked where marked; several items remain [?] with the reason recorded in the project's working documents.

---

## 16. Residual risks

- **Non-enforcement** of proven violations by a dependent election body or court. The system records who failed to act and when, and publishes the "result according to the record".
- **Capture of the election body by new authorities**, and constituent power not bound by the core law.
- **Suppression of the independent layer** by a government willing to persecute witnesses, mirrors and verifiers.
- **Mass vote buying and coercion**, especially of turnout and loyalty. A voter who is paid or forced and comes in person with their own document casts an ordinary vote; neither marks nor cryptography can tell it apart.
- **Unwitnessed stations**: the value of the whole system depends directly on the share of witnessed stations.
- **A fake "leak" of how people voted** cannot be refuted technically, by the very nature of the secret ballot.
- **The weakest link [E]:** the first elections on Paper+, then enforcement of decisions, then the novelty of the control module.

---

## 17. How to review and contribute

- Start with the short core document `docs/en/core.md` (about 10 pages) if you have little time.
- Read the technical note on DP-1b if you are a cryptographer; the questions for reviewers are in its section 10.
- Run the demonstrator (`demo/demo.html`) and the independent verifier (`demo/verify.py`).
- Leave a comment (`CONTRIBUTING.md`). Every comment receives a public answer in `REVIEW_LOG.md`: comment → answer → what was changed. Changes to the design are made only in response to found errors and comments.
- Governance. The project is politically neutral and is published in the name of the project, not of individuals. An international advisory board and a charter that fixes political neutrality and transparent decision rules are planned; **they do not exist yet**.

---

## Appendix A. Glossary

- **Risk-limiting audit (RLA)** — a statistical audit of paper ballots that guarantees a fixed maximum probability that a wrong outcome is certified.
- **Ballot-comparison audit** — RLA that compares sampled paper ballots with their individual machine records.
- **End-to-end verifiability (E2E-V)** — voters can check that their ballot is cast as intended and recorded as cast, and anyone can check that it is counted as recorded.
- **Public record (bulletin board)** — an append-only, hash-linked log of all election data, mirrored by independent parties.
- **Guardians / key holders** — independent parties who jointly hold shares of the election key; a threshold of them is needed to decrypt totals.
- **Challenge (Benaloh challenge, spoiled ballot)** — the voter asks the device to reveal how it encrypted a ballot, which is then spoiled; a random honesty test of the device.
- **Confirmation (receipt) code** — a code derived from the encrypted ballot; lets the voter find their ballot in the record without revealing the choice.
- **Subliminal (covert) channel** — hidden information carried in apparently random numbers.
- **Reverse firewall** — a component that re-randomises a possibly compromised device's messages without knowing its secrets.
- **Witness by lot** — a citizen drawn by lot to observe a polling station for one day, keep an independent turnout count and receive a certified copy of the result sheet.
- **Trigger** — a machine-readable rule that produces a consequence from published data automatically.
- **Unexplained votes** — votes of stations whose data were not published in time or contradict a witness's copy; published as a number next to the margin.

## Appendix B. Sources cited

- Al Jazeera, "Brazilian judge rejects attempt to overturn Lula election victory", 24 Nov 2022 — https://www.aljazeera.com/news/2022/11/24/brazilian-judge-rejects-attempt-to-overturn-lula-election-victory
- Al Jazeera, "Kenya court blames electoral body for nullified vote", 20 Sep 2017 — https://www.aljazeera.com/news/2017/9/20/kenya-court-blames-electoral-body-for-nullified-vote
- Al Jazeera, India 2024 election numbers — https://www.aljazeera.com/news/2024/3/16/india-announces-election-2024-seven-numbers-to-unpack-worlds-biggest-vote
- AP via ABC News, Venezuela opposition tally sheets, 2024 — https://abcnews.go.com/International/wireStory/venezuelas-opposition-secured-80-crucial-vote-tally-sheets-112523261
- Armenpress (Armenia 2018 amendments) — https://armenpress.am/en/article/951791
- Benaloh, Naehrig, Pereira, Wallach. ElectionGuard: a Cryptographic Toolkit to Enable Verifiable Elections. USENIX Security 2024 — https://usenix.org/system/files/usenixsecurity24-benaloh.pdf
- Bell et al. STAR-Vote: A Secure, Transparent, Auditable, and Reliable Voting System. USENIX JETS 1(1), 2013 — https://arxiv.org/abs/1211.1904
- Burton et al. Secure and Verifiable Electronic Voting in Practice: the use of vVote in the Victorian State Election. 2015 — https://arxiv.org/abs/1504.07098
- Chaum et al., Scantegrity in Takoma Park, wrap-up — https://chaum.com/wp-content/uploads/2022/01/scantegrity-wrapup.pdf
- EAC, certificate of conformance, VotingWorks VxSuite 4.0, 15 Sep 2026 — https://www.eac.gov/sites/default/files/2026-09/Certificate_%26_Scope_of_Conformance_VotingWorks_VxSuite_4.0_.pdf
- Ford, B. Review of the independence of control components (Swiss Post e-voting), 4 Apr 2022 — https://www.newsd.admin.ch/newsd/message/attachments/71148.pdf
- Microsoft, ElectionGuard moves to the Election Technology Initiative, 28 Jul 2023 — https://blogs.microsoft.com/on-the-issues/2023/07/28/council-of-state-governments-election-technology-initiative-electionguard/
- NDI, parallel vote tabulation — https://www.ndi.org/pvt
- VotingWorks FAQ (Arlo) — https://voting.works/faq
- Belenios (Inria, CNRS) — https://github.com/glondu/belenios
- Bañuelos, Stark. Limiting risk by turning manifest phantoms into evil zombies. 2012. arXiv:1207.3413
- Basel-Stadt, analysis of the 8 March 2026 incident — https://www.bs.ch/medienmitteilungen/2026-e-voting-basel-stadt-gibt-analyse-zu-den-umstaenden-und-ursachen-des-vorfalls-bei-der-abstimmung-vom-8-maerz-2026-auftrag
- Bundesverfassungsgericht, 2 BvC 3/07, press release 2009 — https://www.bundesverfassungsgericht.de/SharedDocs/Pressemitteilungen/EN/2009/bvg09-019.html
- Bundeswahlleiterin, election observation — https://bundeswahlleiterin.de/en/service/glossar/w/wahlbeobachtung.html; bpb, postal voting 2025 — https://www.bpb.de/kurz-knapp/zahlen-und-fakten/bundestagswahlen/560708/wahlbeteiligung-und-briefwahl/
- Carter Center, Kenya 2022 preliminary report — https://cartercenter.org/resources/pdfs/news/peace_publications/election_reports/kenya/2022/kenya-preliminary-report-2022.pdf
- CEPR, "Observing the observers: the OAS in the 2019 Bolivian elections" — https://cepr.net/report/observing-the-observers-the-oas-in-the-2019-bolivian-elections/
- ConstitutionNet (Tunisia decree-law 22 of 2022) — https://constitutionnet.org/fr/node/18544; Venice Commission CDL-AD(2022)017 — https://www.coe.int/en/web/venice-commission/-/cdl-ad-2022-017-e
- EAC, first system certified to VVSG 2.0, 10 Jul 2025 — https://www.eac.gov/news/2025/07/10/eac-announces-first-certified-voting-system-voluntary-voting-system-guidelines-vvsg
- ElectionGuard, Preston, Idaho 2022 — https://www.electionguard.vote/elections/Preston_Idaho_2022/
- ERR, Estonia 2023 internet voting — https://news.err.ee/1608906230/research-education; ERR, Supreme Court 27 Nov 2026 — https://www.err.ee/1610208787/riigikohus-tuhistas-otsuse-korraldada-mobiiliga-haaletamine
- Federal Chancellery (Switzerland), 2022 e-voting rules — https://www.bk.admin.ch/bk/en/home/dokumentation/medienmitteilungen.msg-id-89020.html
- GlobalSecurity / OAS, final audit report on Bolivia, 4 Dec 2019 — https://www.globalsecurity.org/military/library/news/2019/12/mil-191204-oas01.htm
- Heninger et al. Mining your Ps and Qs. USENIX Security 2012 — https://factorable.net/weakkeys12.conference.pdf
- International IDEA, election costs — https://www.idea.int/news-media/news/election-costs-informing-narrative
- Jakarta Post, KawalPemilu, 13 Feb 2024 — https://www.thejakartapost.com/indonesia/2024/02/13/kawalpemilu-has-returned-how-can-i-participate
- Morocco World News (Tunisia 2011 postponement) — https://www.moroccoworldnews.com/2011/06/161869/tunisia-postpones-first-election-following-ben-alis-ouster-to-october-23/
- Al Jazeera (Syria constitutional declaration, 13 Mar 2025) — https://www.aljazeera.com/news/2025/3/13/syrias-al-sharaa-signs-five-year-temporary-constitution
- INEC Nigeria, Election Technologies Handbook — https://www.inecnigeria.org/wp-content/uploads/INEC-Election-Technologies-Handbook.pdf
- PBS/AP, Hong Kong sentences, 19 Nov 2024 — https://www.pbs.org/newshour/world/45-hong-kong-democracy-activists-get-4-to-10-years-in-prison-under-beijing-imposed-law
- Pew Research Center, 4 Dec 2024 — https://www.pewresearch.org/politics/2024/12/04/voters-evaluations-of-the-2024-election-process/
- RFE/RL, Moldova vote buying, 25 Oct 2024 — https://www.rferl.org/a/moldova-police-accuse-shor-russia-oligarch-39m-vote-buying/33172951.html
- RIA (Estonia), ROCA — https://ria.ee/en/news/estonia-offers-recommendations-light-eid-vulnerability; "I-voting: 20 years of progress" — https://ria.ee/en/i-voting-20-years-progress
- SC Observer, VVPAT judgment summary — https://www.scobserver.in/reports/vvpat-vote-verification-judgement-summary/
- Stark, Wagner. Evidence-based elections. IEEE Security & Privacy, 2012.
- swissinfo, postal voting in Switzerland, 17 Sep 2026 — https://www.swissinfo.ch/eng/swiss-democracy/the-ins-and-outs-of-postal-voting-in-switzerland/91986981
- UNDP, note on polling stations abroad, 2025 — https://www.undp.org/sites/g/files/zskgke326/files/2025-09/adept_note_on_polling_stations_abroad_2025.pdf
- Venice Commission Code of Good Practice in Electoral Matters, II.2.b (via Carter Center EOS) — https://eos.cartercenter.org/quotes/8485
- Verified Voting, "The Price of Voting" (2021) — https://verifiedvoting.org/wp-content/uploads/2021/03/Price-of-Voting-FINAL2.pdf
- 1TV Georgia (Tetritskaro court) — https://1tv.ge/lang/en/news/gyla-tetritskaro-court-judge-vladimer-khuchua-confirms-vote-secrecy-violation-in-october-elections; bne IntelliNews (appeal) — https://intellinews.com/the-tbilisi-court-of-appeals-overturns-previous-rulings-to-annul-tampered-ballots-rejects-all-further-appeals-352358
- Mediazona, chronicle of remote electronic voting (Moscow 2021) — https://zona.media/chronicle/electrovote
- Goel, Meredith, Morse, Rothschild, Shirani-Mehr. One Person, One Vote: Estimating the Prevalence of Double Voting in U.S. Presidential Elections. American Political Science Review 114(2), 2020, 456–469 — https://www.5harad.com/papers/1p1v.pdf
- Bundeswahlleiterin, glossary "Wahlscheinvermerk" — https://bundeswahlleiterin.de/service/glossar/w/wahlscheinvermerk.html
- International IDEA, electronic poll books, Estonia — https://www.idea.int/node/137371
- The Star (Reuters), indelible ink in India's elections, 22 Mar 2024 — https://www.thestar.com.my/news/world/2024/03/22/purple-fingers-and-indelible-ink-are-the-hallmarks-of-india039s-elections
- CNN en Español, indelible ink in Mexico 2024, 22 Feb 2024 — https://cnnespanol.cnn.com/2024/02/22/tinta-indeleble-elecciones-mexico-2024-orix
- Human Rights Watch, Afghanistan 2004 (ink), 17 Oct 2004 — https://www.hrw.org/news/2004/10/17/how-we-let-afghans-down-again
- UN News, Afghanistan, mutilation of voters in Herat, 15 Jun 2014 — https://news.un.org/en/story/2014/06/470902
- Nolan, Vazirinejad, Shahandashti, Hao. Peel and Vote: A Paper Ballot Design for Publicly Verifiable Risk-Limiting Audits. IACR ePrint 2026/1879 — https://eprint.iacr.org/2026/1879.pdf
- Jones, D. W. Voting on Paper Ballots (numbered stubs against chain voting) — https://homepage.cs.uiowa.edu/~jones/voting/paper.html
