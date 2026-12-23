---
title: "Elections you can check yourself — a short explanation"
subtitle: "WitnessCount project, version 1.0 (December 2026)"
---

# Elections you can check yourself

*A short explanation of the WitnessCount idea. Version 1.0, December 2026. Licence CC BY 4.0.*

> **Please note.** This is an idea for a voting system, not a system in use. It has never been used in a real election, and no independent expert has reviewed it yet. The texts were prepared by the project's author(s) with the help of an AI system (Claude). We publish them to collect criticism. What has not been checked is listed at the end.

## Why bother?

After almost every close election, someone says: "The result is wrong." Sometimes they are right, sometimes not. The problem is that the losing side often has no evidence of its own. It has to trust the people who organised the election — and those people may also be competitors.

This happens everywhere: in old democracies after a close race, in countries holding their first free election, and where the government also runs the vote. The usual ways to cheat are well known: stuffing extra ballots into the box, changing the numbers on the way from the polling station to the capital, counting behind closed doors, putting pressure on voters.

Our idea is simple: **give independent people evidence that they hold themselves**, so that anyone can check the result without having to trust the organiser. Below we first show how elections are run today and where each way falls short, then what we took from them and what we added.

## How elections are run today, and where each way falls short

There are five main ways to run and count an election. Each solves part of the problem, and each leaves a gap.

1. **Paper ballots counted by hand in public** (for example Germany and Taiwan). Everyone understands it, and there is always something to recount. The weak spot is what happens *after* the count: the numbers travel up through a chain of commissions, and only those who were present at a given polling station have their own copy. No party can send observers to tens of thousands of stations. In Kenya in 2017 the Supreme Court annulled a presidential election, partly because results were announced before all polling-station forms had arrived.
2. **Voting machines** (for example Brazil and India). They are fast, but the voter has to trust the program. In Brazil in 2022 the losing side challenged the results of about 280,000 machines; the court rejected the challenge, yet the dispute about trust did not go away, because there was no independent evidence that both sides accepted. India prints a paper slip for each vote, but by court decision checks the slips of only five machines per assembly segment.
3. **Paper ballots read by scanners, plus a statistical check of the paper** ("risk-limiting audit", used in several US states). This reliably catches a machine that counts wrongly. But the check is run by the election organiser. If the organiser is the problem, it does not help, and the voter cannot see that her own ballot was counted.
4. **Internet voting** (Estonia for all voters; Switzerland only with strict limits). It is convenient, especially for citizens abroad. But there is no paper to recount, nobody can see whether someone was pressured at home, and the voter has to trust her computer and the servers. In Estonia about one internet voter in ten checks her vote. In Basel (Switzerland) in March 2026, 2,048 electronic votes could not be opened because key media had been mishandled.
5. **Cryptographic "end-to-end verifiable" systems** (ElectionGuard in Preston, Idaho, in 2022; Scantegrity in US municipal elections; vVote in Victoria, Australia). Anyone can recheck the mathematics of the total with their own software. Their great strength is that they have **already been used in real elections**: ElectionGuard alone in about eight, since 2020. Their limits so far: the largest use with published numbers had about 1,500 voters, only a few percent of voters check their code, and the single device that encrypts the ballot sees the vote — a hidden backdoor could leak it through the published data (the ElectionGuard designers say so themselves). Our proposal has **no** real-world use at all yet.

## What we took, and what we added

We did not invent a new kind of election. We took methods that have already worked somewhere and combined them so that each covers a weakness of another.

| Taken from practice | Where it works | What it gives |
|---|---|---|
| Paper ballot marked by hand, public hand count | Germany, Taiwan and many others | Anyone understands it; there is always paper to recount |
| Citizens chosen by lot | Polling-station officials are chosen by lot in Spain and Mexico | People independent of both the organiser and the parties |
| Independent copies of every result sheet | Indonesia (KawalPemilu), Venezuela 2024, Kenya 2022 | Evidence the organiser cannot edit afterwards |
| Statistical check of the paper | Several US states | A wrong machine count is caught with a known probability |
| Encrypted, publicly verifiable copy of every vote | ElectionGuard (used in real elections since 2020) and similar systems | Anyone can recheck the total with their own program |
| Ready open-source tools for scanning and auditing | VotingWorks scanner (certified in the US in 2026), Arlo audit software (used in seven US states) | No need to build equipment and software from scratch |

**We would not write the cryptography ourselves.** The encrypted record would use ElectionGuard, an open toolkit, as it is. Where tools already exist, we use them.

What we added ourselves (proposals, not yet tested in practice). Each idea on its own is known somewhere; what is ours is how they are put together into one set of rules:

- **Rules written in advance.** If numbers do not match, data are not published on time or someone refuses to act, a recount, an audit or a public warning follows automatically, with a named body and a deadline — not at someone's discretion. Existing systems leave this to the organiser, who can also limit the checks.
- **Unchecked votes are counted openly.** Votes from polling stations without an independent witness, and ballots beyond the witnesses' turnout count, are published as a number next to the winning margin.
- **Witnesses chosen by lot, one of them from another district**, with their own turnout count and a certified copy of the result sheet.
- **Paper decides.** The encrypted copy is a second, independent check. If it fails, the election still stands.
- **A possible addition to ElectionGuard: a second device from another maker** (the DP-1b protocol). It does one specific thing: the encrypting device can no longer hide the vote in the published data. It does **not** stop that device from seeing the vote or storing it; that is handled by physical rules for the equipment. Not yet reviewed by an independent cryptographer.

## What it protects against better — our assessment

This is our estimate, not a measured result: the system has not yet been used in a real election.

| Risk | Paper, hand count | Voting machines | Internet voting | Paper + encrypted record (ElectionGuard and similar) | This proposal |
|---|---|---|---|---|---|
| Extra ballots in the box | Seen only where an observer is present | Seen only where an observer is present | Other risk: votes cast in someone else's name | Seen only where an observer is present | Witnesses chosen by lot count who came; the difference is published, and set next to the winning margin when both witnesses' counts show it (if only one does, after a check of the station) |
| One person votes several times or in other people's names (repeat voting, "carousels", chain voting) | Depends on ID checks and marks in the voter list at the station | Same as paper | Other form: someone uses another person's login | Same as paper: encryption does not see who votes | One entry per person; every ballot issued is marked, including post and early voting; marks from all stations are compared after the vote; every voter can check privately whether they are marked; numbered tear-off stubs stop chain voting. A voter paid or forced to come in person is not detected |
| Numbers changed on the way up | Caught only where someone kept a copy | Depends on trust in programs and the organiser | Depends on trust in the servers | Detected if independent parties keep copies of the record | Witness copies in independent mirrors plus the encrypted record: detected almost surely |
| A machine counts wrongly | — | Hard to see without paper | Hard to see | Caught by voters' test challenges and, where run, a paper audit | Statistical check of the paper (≥ 95 % chance of catching a wrong outcome) |
| Secrecy of the vote | Good | Good | Weaker (home computer, servers) | Good; but the one encrypting device could hide the vote in published data | Good; revealing a vote needs 7 of 11 independent key holders; a second device blocks hiding it in published data (not yet reviewed) |
| Pressure on the voter at home | Low (booth) | Low (booth) | High | Low (booth) | Low (booth), as with paper |
| Technical failure | Paper remains | Votes may be lost | Votes may be lost (Basel 2026) | Paper remains | Paper remains |
| Who can check the result | Those who were present | Almost nobody | The voter, partly | Anyone can recheck the total | Anyone, with evidence they hold themselves |
| Real-world use | Very wide | Wide | Estonia, Switzerland and others | Several small elections since 2020 (up to about 1,500 voters) | **None yet** |

## How it works, in four ideas

**1. Paper decides.** You vote the way you already know: with a pen, on a paper ballot. After the polls close, the ballots are counted by hand, in public. Anyone may watch. The official result is the sum of these hand counts.

**2. Ordinary citizens as witnesses.** For every polling station, two citizens (and two substitutes) are chosen by lot, like jurors in a court. For one day, and for pay, they watch the polling station, count how many people come to vote, and receive a signed copy of the result sheet. They photograph it and send it to at least two independent websites ("mirrors") run by different organisations — universities, observer groups, parties, or simply interested citizens. If the official numbers later differ from the witness's copy, the polling station is automatically marked as "unexplained" until the ballots themselves are recounted in public.

**3. A second, locked copy of every vote.** At the polling station, your paper ballot passes through a small kit of two devices made by two different companies. The encryption itself is not our invention: it follows ElectionGuard, an open toolkit already used in real elections. The second device is our proposed addition. The kit reads your ballot and makes an **encrypted** copy of it — a record that hides your choice but can still be added up with all the others. All these encrypted records are published. Nobody, not even the organiser, can change them unnoticed, because many independent mirrors keep copies. The key to open the **total** (never a single vote) is split among eleven different holders — for example parties, universities, observer groups and two citizens chosen by lot. Seven of them must work together to open the total.

**4. Three numbers that must match.** For every polling station, three numbers are published: the hand count (H), the scanner's count (S) and the total from the encrypted records (C). If they do not match, rules written in advance apply automatically: a recount, a larger audit, or a public warning. A random sample of paper ballots is also checked after every election, in a way that statistics can rely on ("risk-limiting audit").

**If something breaks** — a key is lost or a program has an error — the election is **not** lost: the paper count still stands.

## Example: Maria votes

Maria goes to her polling station. She shows her ID and receives a paper ballot. In the booth she marks her choice with a pen. She walks to the scanner booth and puts the ballot into the kit. The screen shows how the machine read her choice.

- If she thinks the machine read it wrongly — or simply wants to test it — she can press "check". The machine then shows how it encrypted her ballot; this ballot is cancelled, and she votes again. Such random tests show whether the machine is honest.
- If everything is right, she presses "cast". She can take a short code on a slip of paper. The code does **not** show who she voted for. At home she can find her code on the public website and see that her ballot is included.

In the evening, Maria can watch the public count, look at the photo of the result sheet that the witnesses sent to the mirrors, and compare the three numbers for her station. She needs no special knowledge for any of this.

Ahmed, a student who took a short twelve-hour course, can do more: compare the numbers of hundreds of stations and check whether automatic warnings fired. Experts at a university can run their own program and recheck every mathematical proof in the record.

## What the system does NOT promise

- It does **not** make fraud impossible. It makes many kinds of fraud **visible, measurable and attributable** to someone. How strong each protection is, we say separately: "detected with probability X", or "can only be hidden if N independent parties work together".
- It does **not** protect against vote buying or pressure **outside** the polling booth. A person who was paid or forced to vote and comes in person, with their own document, looks like any other voter.
- It does **not** stop fictitious voters who were added to the voter list before the list was made public — it only makes them easier to discover.
- It does **not** force a court or an election commission to act on the evidence. That depends on institutions, not on technology.
- It does **not** use blockchain or artificial intelligence to count votes. A simple chain of digital fingerprints plus many independent copies is enough to make the record tamper-evident.

## Two speeds

Not every country can buy new equipment quickly. So there is a minimum version called **"Paper+"**: public counting, witnesses chosen by lot, copies and photos of the result sheet in independent mirrors, publication of every polling station's data within 24 hours, a statistical paper audit and automatic warnings. It needs **no new machines**, and it is the heart of the proposal: most of what is new in this project is in these rules. The encrypted second copy can be added later, step by step, using ready open tools: first in universities and associations, then in towns, then in larger elections.

Some of Paper+ can be done by citizens even **without** the organiser's consent: photographing result sheets into independent mirrors (as KawalPemilu does in Indonesia), counting turnout from outside, and comparing published numbers with these copies. This "citizen-led" part gives less certainty but works where the authorities are not interested in being checked.

## What has not been checked yet

- The cryptographic part, especially the protocol between the two devices (called DP-1b), has **not** been reviewed by an independent cryptographer. Our own check found and fixed one serious error.
- The full design assumes two independent device makers. In practice there are few certified suppliers, and experience in Switzerland shows that "independent" components can end up sharing software and suppliers. We treat this as a goal, with a fallback that does not need the second device.
- We have **not** tested the system with real voters. We do not know yet how many people would check their code or how well they understand it.
- All costs and timelines are estimates without real price offers.
- The legal proposals have not been checked by lawyers of any specific country.

## How you can help

Read, try the demo in your browser, and tell us what is wrong. Every comment gets a public answer. Links: the project repository (folder `docs/`), the demonstrator `demo/demo.html`, and `CONTRIBUTING.md`.
