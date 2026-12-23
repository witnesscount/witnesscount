# Machine checks of DP-1 / DP-1b

These scripts and models support the [DP-1b technical note](../docs/en/dp1b-technical-note.md), section 8.

> **Status.** These checks were written and run with the help of an AI system (Claude, Anthropic). **No human cryptographer has reviewed them yet.** They are evidence, not proofs. See [AI_STATEMENT.md](../AI_STATEMENT.md).

## 1. Python scripts (Python 3.8+, standard library only)

    python3 dp1_exhaustive.py            # ~75 s: toy groups q=5 (all strategies) and q=11 (sampled)
    python3 dp1_exhaustive.py 5          # q=5 only, full enumeration (~10 s)
    python3 dp1_attacks.py 1024 200      # ~90 s: 1024-bit p, 256-bit q, 200 ballots per experiment

Expected output: [`dp1_exhaustive_output.txt`](dp1_exhaustive_output.txt), [`dp1_attacks_output.txt`](dp1_attacks_output.txt). Attack counts vary slightly between runs because the randomness is fresh.

The labels in the script output map to the properties in the technical note as follows:

| Script label | Meaning | Property in the note |
|---|---|---|
| C0 | Negative control: a module without the ε-shift must be flagged as leaking (shows the test can find a channel) | — |
| C1 | Every run verifies | P1 Correctness |
| C2 | Malicious scanner, honest module: output distribution equals honest | P3 Sanitisation against the scanner |
| C3 | DP-1: a module that sees the scanner's message steers a public bit (attack) | P5 refuted for DP-1 |
| C4 | DP-1b: committed module randomness, output equals honest | P5 for DP-1b |
| C5 | Control: DP-1b with a commitment that does **not** hide the seed — the scanner steers a public bit (shows that P3 for DP-1b rests on the hiding of the commitment) | P3 for DP-1b (computational) |

## 2. Tamarin models (Tamarin 1.10.0 + Maude 3.4)

Install the Tamarin release binary from https://github.com/tamarin-prover/tamarin-prover/releases (1.10.0, linux64) and Maude 3.4 from https://github.com/maude-lang/Maude/releases (Tamarin 1.10 rejects Maude 3.2 as unsupported). Then:

    tamarin-prover --prove dp1_answer_once.spthy              # vote_secrecy: verified
    tamarin-prover --prove -D=MANY dp1_answer_once.spthy      # vote_secrecy: falsified (scanner answers twice)
    tamarin-prover --prove dp1b_commit_first.spthy            # seed_independent: falsified (DP-1)
    tamarin-prover --prove -D=DP1B dp1b_commit_first.spthy    # seed_independent: verified (DP-1b)

If the console reports an encoding error, set `LANG=C.UTF-8 LC_ALL=C.UTF-8`. Expected output: [`tamarin_output.txt`](tamarin_output.txt).

## 3. What these checks do NOT show

- Symbolic models do not capture probabilities or exponent algebra.
- Toy-group enumeration is evidence, not a proof for large groups.
- The enumerated strategies only use subgroup elements; elements outside the subgroup must be rejected (requirement T-3 in the note).
- Property P4 (vote privacy against an active module) is not checked by these scripts beyond the "answer once" Tamarin model.
- The hiding and binding of the DP-1b commitment are assumed, not checked; scanner strategies in C2 do not depend on the commitment (C5 shows what happens if the commitment does not hide).
- The selection-limit proof ("sum in 0…L") is not modelled.
