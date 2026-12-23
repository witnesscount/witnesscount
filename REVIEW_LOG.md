# Review log: comment → answer → what was changed

This table records every substantive comment on the project and our answer. Reviewers are named only with their explicit permission. Changes are released as new versions on Zenodo.

| No. | Date | Reviewer (with permission) | Document / section | Comment (summary) | Our answer | What was changed (version) | Status |
|---|---|---|---|---|---|---|---|
| — | — | — | — | *No comments yet.* | — | — | — |

**Status values:** open · answered · changed · rejected with reasons.

**How a row is added.** Each comment — from a GitHub issue, an e-mail or a conversation — gets its own row. Before publishing, we send the reviewer our summary of the comment and our draft answer, and ask how they wish to appear: (1) name and affiliation, (2) name only, (3) "anonymous reviewer", or (4) not published at all. Without an explicit choice 1–3, nothing is published. A comment that leads to a change is marked "changed" only when the new version is released on Zenodo; the column "What was changed" then gives the version number. We record what the reviewer said separately from our interpretation of it.

## Earlier findings (before publication)

For transparency, these issues were found by the project's own AI-assisted checks before the first release (not by independent reviewers):

| No. | Found by | Issue | What was changed |
|---|---|---|---|
| P-1 | Self-check of DP-1 | The control module could grind its randomness and embed data (e.g. queue position) in published numbers (reverse direction) | Protocol corrected to DP-1b (module commits to its seed first); the demonstrator updated |
| P-2 | Self-check of DP-1 | The claim "a refusal leaks less than a fraction of a bit" was wrong | Claim withdrawn; refusal channel quantified; procedural measures added (retry only on another kit, district-level count of refused ballots, statistical test) |
| P-3 | Self-check of DP-1 | Proofs require that the scanner answers only once, subgroup checks, and verifiably unique signatures | Requirements T-2, T-3, T-5 added |
| P-4 | Third AI adversarial round on Paper+ | Disputes over result sheets could be settled by a document held by the falsifier; one rule would have blocked Paper+ at the first election; post-election check probabilities computed for a different rule | One witness copy suffices to flag a station; disputes settled by public recount of ballots; rule exception for the first adoption of the core law; post-election check redesigned (sample 150, power calculation) |
| P-5 | Question from the project team on the risk table | The table covered extra ballots in the box but not repeat voting, voting in others' names, "carousels" and chain voting; encryption does not address them | Added: one roll entry per person and a mark for every ballot issued in any channel; cross-check of marks after the vote (new trigger); numbered tear-off stubs against chain voting; hourly turnout (new signal); optional indelible ink with its costs stated; a separate row in all risk tables (white paper 5.2, 5.4, 8, 16; core 3.2, 3.4; explainers) |
| P-6 | Consistency and error check of the whole package (AI-assisted, December 2026) | (a) DP-1b's sanitisation against the scanner was stated as exact and independent of the hash function, but the scanner sees the module's commitment first, so it rests on the commitment being hiding; (b) ElectionGuard's ballot identifier is a free choice of the encrypting device and was not covered; (c) the contest's selection-limit proof was not covered; (d) the challenge path conflicted with "erase r1"; also overstatements in the white-paper summary, a cost total that did not add up, page counts | DP-1b notes: P3/P5 stated as computational, two-sided ballot identifier (§4.1), selection-limit proof described and listed as open (§4.2), challenge path (§4.3), T-5 aligned; new check C5 in `models/dp1_exhaustive.py`; white paper summary, §4.5, §7, §8, §9.1, §11, §14, §15 and core §4, §6, §8 corrected; "working name" removed |
| P-7 | Comparison with the primary ElectionGuard 2.1 specification (AI-assisted, December 2026) | Besides the ballot identifier, three device-chosen fields were not covered: the encrypted ballot nonce in every ballot, the optional contest-data field, and published time stamps and per-device order of ballots (the last also a ballot-secrecy issue with a single device); all encryption nonces in 2.1 derive from one ballot nonce, so the usual opening of challenged and audited ballots does not apply after DP-1b | DP-1b notes: §4.1 rewritten as a "DP-1b profile" for every device-chosen field, §4.3 audit path, new §4.4 (which standard verification steps apply), notation aligned with 2.1; white paper §4.5, §7 (incl. a time-and-order rule for one or two devices), §15; core §6 |
