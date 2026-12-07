# Shape-gate test (phase 2): summary, 2026-12-07

**Verdict (decision rule fixed before any data): NEITHER arm passes. Keep the current gate.** Print the overlap figure on every decorated review (read only), and move on to Phase 4 (form primitives).

Six assets (Eshkal, Old Mawkin, Gloam, Warlock, kobold, lizard); G0 data reused from the December test; two Sonnet-high blind reviewers per asset ranked and scored every arm under random letters. The test is valid: 2 of 12 reviews failed the catch pair (limit 3) and the re-scored shape and shipped arms differ from December's by 0.58 on average (limit 1.0).

| Arm | What it did | Overlap with the approved outline | Mean score vs shipped | Where it lost or won |
| --- | --- | --- | --- | --- |
| 2a volume draft at the gate, then a decorated pass that keeps the outline | Robert saw silhouette plus volume | 1.00 on all six (the makers drew only inside it) | -0.71 | Fails a2 (lost on 3 of 6), a3 (volume draft beat the flat shape by both reviewers on 3 of 6; needed 4) and a4 (63.7k tokens an asset; limit 60k). Passes overlap (a1). Won on Old Mawkin (+0.50) and Gloam (+1.25). |
| 2b drift budget (outline may move within 0.85 mean / 0.75 worst) | Robert saw drift sheets | 0.96 mean (0.90 to 0.99) | -1.17 | Fails b3: lost to the shipped art on 5 of 6, won none. Passes the budget, Robert's drift approval (5 of 6) and tokens (33k an asset). |

Findings
1. The makers did not use the drift budget. Given room down to 0.85, five of six stayed above 0.95. The outline problems the reviewers name (thin limbs, Eshkal's form, coat length) need new shape work, not a few pixels of drift.
2. A volume draft helps at the gate where it matters: it beat the flat shape on 4 of 6 assets with at least one reviewer (3 of 6 by both). That supports showing Robert a volume draft only as extra information, not as a new gate.
3. The shipped art (the best of many attempts, picked by blind score) still beats a single decorated pass: in 2a the pass lost on 3 assets, tied on 1 and won on 2 (Mawkin, Gloam, where the shipped art scored only 5.5 to 5.75); in 2b it lost on 5 and tied on 1.
4. Robert's gate caught something the reviewers and checks did not: 8 of 40 cells of Eshkal's approved flat shape had a leg cut loose from the body. Nothing in artgen checks for disconnected silhouettes. A connected-components check on every cell is cheap and should be a gate check (a script for it is in `run/connected.py`; it belongs in `tools/art-decor/checks.mjs` or as an artgen `connected` check).
5. A' (the current route, one fresh pass) beat the shipped Warlock (6.50 against 6.00) and lost to the shipped lizard (4.00 against 5.00): one pass is noisy.
6. The verdict holds without Eshkal: a3 still fails (3 of 5 where 4 were needed).

Cost (subagent tokens, this phase only): design 200k and scripts 141k, makers 583k (2a 382k, including Eshkal's shape revision, 2b 201k), reviewers 250k. Total 1.17M, under the 1.3M stop.

Limits: six assets, two reviewers each; Robert had approved these shapes before, so his gate answers are biased; Eshkal's second-round gate answer was still pending when the tally ran (its pass was drawn from the revised draft, as the plan says); the makers in the 2a arm saw only the packet and the volume draft.
