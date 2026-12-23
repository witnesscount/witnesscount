# WitnessCount — paper-first elections with an independent encrypted record

*Other languages: [Deutsch](README.de.md) · [Русский](README.ru.md)*

**WitnessCount** is an open concept for verifiable elections and referendums at any level — from a university or association to a national election — and for any country. It is meant to strengthen trust in results everywhere, including in established democracies where results are sometimes disputed.

The idea in one sentence: **keep the hand-marked paper ballot and the public hand count as the legal result, and add an independent encrypted copy of every vote that nobody can alter unnoticed and that anyone can verify with their own software.** Ordinary citizens drawn by lot act as witnesses at each polling station, and every pause or refusal to publish triggers a pre-defined, public consequence.

**What it is and is not.** WitnessCount is not a new cryptographic voting system and does not compete with existing ones. It is an open set of rules in three layers: (1) **Paper+**, rules that need no new equipment, where most of what is new in this project lies; (2) **ready open-source tools** for the encrypted record, scanning and auditing (ElectionGuard, VotingWorks VxSuite, Arlo); (3) **one proposed addition to ElectionGuard**, a second device from another maker (DP-1b), offered for separate review.

> **Status — please read.** This is a **concept and a teaching demonstrator**, not a product. It has never been used in a real election. The materials were prepared by the project's author(s) **with the help of an AI system (Claude, Anthropic)**, which also played the role of the review group and of the attackers in three adversarial rounds. **No human expert has reviewed this work yet.** We publish it to get independent review. See [AI_STATEMENT.md](AI_STATEMENT.md) and the section "What is not verified" in each document.

## What is here

| Path | What it is | For whom |
|---|---|---|
| [`docs/en/core.md`](docs/en/core.md) | The core in about 10 pages: three layers, the Paper+ rules, the main triggers, what we reuse and what we write | Anyone with little time |
| [`docs/en/explainer.md`](docs/en/explainer.md) | Plain-language explanation of about seven pages (also [German](docs/de/erklaerung.md), [Russian](docs/ru/obyasnenie.md)) | Everyone |
| [`docs/en/white-paper.md`](docs/en/white-paper.md) | White paper: architecture, threat model, adoption paths, costs, comparison with existing systems, what is not verified | Election practitioners, researchers, observers |
| [`docs/en/dp1b-technical-note.md`](docs/en/dp1b-technical-note.md) | Technical note on the DP-1b protocol (two devices sanitising a scanner's 0/1 proofs), with proofs, status and questions for reviewers | Cryptographers |
| [`docs/en/dp1b-short-note.md`](docs/en/dp1b-short-note.md) | Short version of the DP-1b note (about 7 pages): protocol, properties, proof ideas, residual refusal channel, questions | Cryptographers with little time |
| [`demo/demo.html`](demo/demo.html) | Teaching demonstrator: a polling station in one web page (no server, no internet), with an attack lab | Everyone |
| [`demo/verify.py`](demo/verify.py) | Independent second verifier of the demonstrator's election record (Python standard library only) | Technical readers |
| [`demo/dp1_poc.py`](demo/dp1_poc.py) | Small proof-of-concept: a backdoored scanner alone vs. through the control module | Technical readers |
| [`models/`](models/) | Machine checks of DP-1/DP-1b: exhaustive enumeration, attack demonstrations, Tamarin models | Cryptographers |
| [`REVIEW_LOG.md`](REVIEW_LOG.md) | Public table: comment → answer → what was changed | Everyone |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | How to leave a comment | Everyone |

PDF versions of the documents are attached to each release.

## Try it in five minutes

1. Download the repository (green "Code" button → "Download ZIP") and unpack it.
2. Open `demo/demo.html` in any modern browser (Chrome, Firefox, Edge, Safari). No installation, no internet connection needed.
3. Read the "Leaflet" tab, then go to "7. Attack lab", press "Create a teaching election", and run any attack to see which check catches it.
4. To see a finished election in verification mode, open `demo/example-election-check.html`.

**Independent verification with Python** (Python 3.8 or newer, nothing to install):

```
cd demo
python3 verify.py example-election-record.json
```

Expected last line: `Result: EVERYTHING MATCHES (26 checks, …)`. It takes about 30–60 seconds on a laptop (4,096-bit arithmetic in pure Python). On Windows use `py verify.py example-election-record.json`. Add `--params` to also check that the group parameters are prime (slower).

**Machine checks of the protocol:** see [`models/README.md`](models/README.md).

## What the demonstrator is and is not

It is a **teaching tool**: real cryptography (4,096-bit group, as in ElectionGuard), but both "devices" are programs in one browser, the key ceremony is simplified, and passwords protect key shares only symbolically. It implements the corrected protocol **DP-1b**. It does not yet implement the two-sided ballot identifier or the sanitisation of the selection-limit proof, and it signs records with both devices using Schnorr signatures, not the unique signatures the specification requires. **Never use it for a real election.**

## How to comment

Open an issue with the "Review comment" template, or see [CONTRIBUTING.md](CONTRIBUTING.md) for other ways, including a way to comment without a GitHub account. Every substantive comment gets a public answer in [REVIEW_LOG.md](REVIEW_LOG.md). The design is changed only in response to found errors and comments, and each change is recorded there.

## Principles

- **Universal and neutral.** A tool for any country and any level, not a project about or against any state. Threats are described as mechanisms (ballot stuffing, rewriting of results, coercion, closed counting) and generic adversaries (a captured state, an insider, a foreign adversary, organised vote buying).
- **Honest guarantees.** We never claim fraud is "impossible" unless it can be proved; each promise states its level: "detected with probability p", "requires collusion of N independent parties", or "only institutions protect".
- **No magic technology.** No blockchain and no AI in counting; each technology is used only where it solves a specific task better than the alternatives.
- **Paper decides.** If the cryptography fails, the election is not lost.

## Name

"WitnessCount" is the name of the project, chosen to be neutral and international.

## Licences

- Documents and texts: [Creative Commons Attribution 4.0 International (CC BY 4.0)](LICENSE-docs-CC-BY-4.0.txt).
- Code (demonstrator, verifier, scripts, models): [Apache License 2.0](LICENSE).

## How to cite

See [CITATION.cff](CITATION.cff). DOI of version 1.0.0: https://doi.org/10.5281/zenodo.25571586. Each release is archived on Zenodo with a DOI.
