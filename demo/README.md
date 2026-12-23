# Teaching demonstrator

> **Never use this for a real election.** It is a teaching tool. It was written with the help of an AI system (Claude, Anthropic) and has not been reviewed by an independent security expert. See [AI_STATEMENT.md](../AI_STATEMENT.md).

## Files

| File | What it is |
|---|---|
| `demo.html` | The whole demonstrator in one page: polling station, witnesses, key holders, publication, verification, attack lab. Works offline. |
| `example-election-check.html` | The same page with a finished 50-voter teaching election built in; opens in verification mode. |
| `example-election-record.json` | The election record of that teaching election (what would be published). |
| `verify.py` | An independent second verifier written separately in Python (standard library only). |
| `dp1_poc.py` | A small proof of concept: a backdoored scanner leaks votes when alone; through the control module (original DP-1, forward direction) recovery drops to guessing. |
| `source/` | Source files; `build.sh` assembles them into `demo.html`. |

## Run

- Open `demo.html` in a modern browser (Chrome, Firefox, Edge, Safari).
- `python3 verify.py example-election-record.json` (Windows: `py verify.py example-election-record.json`). Expected last line: `Result: EVERYTHING MATCHES (26 checks, …)`. About 30–60 s. Add `--params` to check that the group parameters are prime (slower).
- To verify an election you ran yourself: in the demo, tab "5. Publication", download the record JSON, then run `verify.py` on it.
- `python3 dp1_poc.py` — about 40 s. Expected: the scanner alone leaks all votes (e.g. 400/400); through the module about half are "recovered" (= guessing).

## Rebuild

    cd source
    bash build.sh        # writes source/demo.html; copy it to ../demo.html

`genparams.py` regenerates the small "lab" group in `params.json` (not needed normally).

## Known limitations

- Both "devices" (scanner and control module) are programs in one browser tab; a real kit has two separate devices from different suppliers.
- The demonstrator implements **DP-1b** (the module commits to its seed first). `dp1_poc.py` shows only the forward direction of the original DP-1.
- Records are signed with Schnorr signatures; the specification requires unique (deterministic) signatures.
- The two-sided ballot identifier is not implemented.
- The ElectionGuard ballot identifier id_B is not built two-sided, and the selection-limit proof is not sanitised by the module (see the DP-1b note, §4.1–4.2).
- For a challenged ballot the demonstrator publishes both shares of the randomness (r1 and r2); the specification requires only their sum.
- The key ceremony is simplified; passwords protect key shares only symbolically.
- Attack A9 (ballot stuffing at a station with no witness) is not caught by the cryptography; the lab shows why witnesses drawn by lot and the public "no witness" flag are needed.
