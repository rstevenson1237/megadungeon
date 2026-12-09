# Artgen: critical review and implementation phases

Written December 6, 2026 for Robert, after the six-asset decor kit test. It builds on `artgen-efficiency-and-quality.md` (the ledger analysis, in the project files under `art-review/`) and on the experiment archived in `art/experiments/decor-2026-12/`. Everything marked **measured** comes from the ledger or the test; **estimate** marks my own reasoning.

## 1. The verdict

1. **The silhouette-locked decoration kit did not beat our current route, and we should not make it a pipeline stage as designed.** Over six assets and 12 blind reviews, it was preferred to the shipped art on none of the five assets where both reviewers agreed (the lizard split), and it was preferred to the flat approved shape on three of six.
2. **Decoration as recolouring is worth about +0.3 points; the shipped art beat the kit by about 1.1.** Mean blind scores (0 to 10, two reviewers): approved shape 4.46, kit 4.75, shipped 5.88. The gap is not outline drift alone: on Old Mawkin and the Warlock the shipped art kept the outline (overlap 1.00 and 0.95) and still won by 1.0 and 2.0. Reviewers rewarded what the shipped art *added*: blades in the kobold's hands, three readable heads on Mawkin, a long coat on the Warlock, glowing cracks and wing membranes on Eshkal. A tool that only recolours pixels already there cannot do those.
3. **The shape gate approves drafts that are not final.** The approved shapes scored 4.46 on average, and in 6 of 8 cases the shipped version redrew the outline (overlap 0.58 to 0.95). Locking the outline after approval fights how the work is actually done.
4. **The biggest token lever is spawn count, not content.** Every sonnet subagent in this test cost about 45,000 tokens before doing anything, plus about 1,500 per tool call (22 agents, measured). Judging cost more than drawing (807k against 693k). One agent per asset is the expensive way to run this pipeline; batching assets per agent is the cheap way.
5. **What survives from the earlier report:** the two-attempt cap, the reviewer-noise problem, spawn-count and token recording, and the plugin asks. The earlier "+0.78 from decoration" claim was wrong and is corrected there.

## 2. What the test did

Six assets with a Robert-approved shape: three hard (Eshkal, Old Mawkin, kobold) and three controls (Warlock, lizard, Sister Gloam). Routes:

- **A**: the shipped version (many attempts, best blind score chosen).
- **B**: the kit, on the approved shape, one maker pass (Sonnet, medium or high).
- **A'**: the current route, fresh and single-pass, on the Warlock and lizard (to measure its tokens).
- **C**: the 3D route, on the Warlock (rigged biped) and Old Mawkin (3D scene mode).

Each asset went to two fresh Sonnet reviewers (high effort) on a blind sheet with random letters, the 1x and 3x renders on a floor tile, the game's anchor sprites, per-layer A/B pairs and one identical catch pair. All 12 reviewers passed the catch pair. Reviewer r1 on the Warlock typed one letter wrong (U for V, the base arm); I corrected it and kept the original beside it.

### Results (mean of two reviewers' 0 to 10 scores; the rank is the mean rank)

| Asset | Approved shape | Shipped (A) | Kit (B) | Current route fresh (A') | 3D (C) | Outline overlap, shipped vs shape |
| --- | --- | --- | --- | --- | --- | --- |
| Eshkal | 3.75 | **6.5** | 5.0 | - | - | 0.73 |
| Old Mawkin | 4.0 | **5.75** | 4.75 | - | 4.5 | 1.00 |
| Sister Gloam | 5.25 | **7.0** | 6.0 | - | - | 0.86 |
| Warlock | 4.25 | 5.75 | 3.75 | **6.75** | 5.0 | 0.95 |
| Kobold | 5.25 | **5.75** | 4.5 | - | - | 0.83 |
| Lizard | 4.25 | 4.5 | 4.5 | 4.0 | - | 0.81 |
| **Mean** | 4.46 | 5.88 | 4.75 | 5.38 (two assets) | 4.75 (two assets) | |

- **Decision rule** (set in the design before the test): adopt if B beats A on 3 of 4 decoration assets, beats the approved shape on 3 of 4, and costs no more than A'. Result: B over A 0 of 4, B over shape 1 of 4. **Do not adopt.** Two-sided sign test on B against A over five decided assets: p = 0.063. Six assets can only detect a large effect, and this was one.
- **The fresh current-route pass won on the Warlock.** A' (one pass, 73k tokens) ranked above the shipped art, which took many attempts, for both reviewers. On the lizard the two reviewers ranked the same four versions in opposite orders (r1: shape first, r2: shape last). Both are signs that picking the best of many noisy scores does not reliably pick the best sprite.
- **The 3D route lost, but not hopelessly.** C ranked third of five on the Warlock for both reviewers (above the shape and the kit) and last and second on Old Mawkin. All four facings read as one figure, which the hand-drawn route often fails at; reviewers marked it plastic, with 2 px horns and a one-pixel face. It took 96k and 104k tokens and three versions each.

### The kit's layers

Per-layer pairs, counted only for reviewers who passed the catch pair. A pair is "keep" when the reviewer picks the side with the layer.

| Primitive | Keep | Drop | Same | Reading |
| --- | --- | --- | --- | --- |
| reshade (volume) | 5 | 1 | 0 | Works. The only layer with a clear win. |
| tone (shift a part's ramp) | 4 | 1 | 1 | Works, but cost the Warlock its dark-caster read (pale trousers, a "light vest"). |
| strap / chain | 2 | 0 | 0 | Visible, small sample. |
| rim | 5 | 2 | 3 | Mildly useful. |
| belt | 2 | 0 | 2 | Mildly useful. |
| innerLine | 3 | 2 | 1 | Mixed; often 0 px because the draft already inks seams. |
| scales | 2 | 2 | 4 | Noise at 1x on small sprites; reviewers called the dots noise on Eshkal. |
| trim | 1 | 1 | 2 | Mixed. |
| formShadow | 4 | 5 | 3 | Net negative on small sprites. |
| eyes | 2 | 0 | 10 | Invisible at 16 to 40 px. |
| specular | 2 | 0 | 8 | Invisible. |
| mouth | 2 | 0 | 6 | Invisible. |

In 56 of 84 pairs reviewers saw no difference ("same"), several of them differing by 17 to 45 pixels. At this sprite size, one- and two-pixel features are not worth a layer.

### What the experiment cost (measured, subagent tokens)

| Phase | Agents | Tokens |
| --- | --- | --- |
| Design (Opus, high) | 1 | 270k |
| Build the kit and scripts (Opus, medium) | 1 | 236k |
| Rebuild the kit library (Opus, medium) | 1 | 232k |
| Route B makers (Sonnet) | 6 | 353k (59k each) |
| Route A' makers (Sonnet, medium) | 2 | 138k (69k each) |
| Route C makers (Sonnet, high) | 2 | 201k (100k each) |
| Blind reviews (Sonnet, high) | 12 | 807k (67k each) |
| **Total** | 25 | **2.24M** |

The rebuild line is my mistake: I deleted the first copy of the kit library while resetting the sandbox, before copying it into the repo, and had to pay an agent to rebuild it from its own spec. The kit was then committed straight away. I should have copied it out first.

## 3. Critical findings, ranked

**F1. The pipeline's own coupling is wrong: outline approval, then decoration, then (silently) outline change again.** Evidence: draft-to-ship overlap below 0.95 in 6 of 8 cases; the approved drafts score 4.46. Reviewers ask about form and identity first. The gate asks Robert to approve something that is not yet readable (flat fill, no volume), so approval carries little information and the real form work happens afterwards, unreviewed by him. *Implication:* show Robert a volume draft at the gate, and make post-approval outline drift visible and bounded, rather than locking it.

**F2. Identity read beats surface polish.** Reviewers' reasons mention what the thing is (armed kobold, long-coated caster, three-headed beast) before shading. A pass that cannot add or reshape parts caps near +0.3. *Implication:* accoutrements (weapons, hats, gear, extra heads) are form for this purpose and need primitives that add silhouette with a declared allowance.

**F3. Score noise swamps small gains and drives the cost.** Half-point scores, own and blind on opposite sides of the bar 36% of the time, 62% of shipped assets at exactly 6.5, opposite rankings on the lizard. A fresh single pass beat a many-attempt winner. *Implication:* stop chasing the bar with extra attempts (two attempts, then change approach); measure test-retest before changing the bar.

**F4. Tokens go to spawns.** About 45k tokens of fixed cost per Sonnet agent and about 1.5k per tool call. Judging cost more than drawing. *Implication:* batch assets per agent; use one blind reviewer per version, not own plus blind, where the pipeline allows it.

**F5. The kit's small primitives do not read at 16 to 40 px.** Eyes, specular, mouth, one-pixel scales and inner lines are mostly invisible; formShadow darkens a small sprite for a net loss. The primitives that read are broad: reshade (volume), tone, rim, belts, straps.

**F6. 3D is promising for facings and weak for style.** Facings that agree are something the 2D route struggles with; the plastic look needs a pixel-style pass.

**F7. Our instruments undercount.** `tally` reads a token column the experiment's CSV doesn't have (it printed "0 per asset"); `brief list --json` is cut at 64 KiB in a pipe; `artgen status` did not finish in two minutes on the full ledger; the ledger holds agent input for 9 of 1,296 scores.

## 4. Implementation phases

Each phase says where the change lives (**this repo** or **artgen**, meaning the plugin in image_tools, which you take upstream), the work, how we know it worked, and the model tier. Tiers follow your plan: Opus high for analysis and design, Opus medium for code, Sonnet high or medium for assets, and the cheapest tier that can do each small job.

**Status after artgen 0.15.0 (December 9, 2026).** The plugin now carries the artgen side of several phases; none
is switched on in our config yet, and none has been measured on this project:

- Phase 0 (d): done in artgen (`artgen tokens`, whole `--json` in pipes). `status` is faster in the plugin's
  benchmark but not here (still 8 to 10 minutes; see `docs/15-art-workflow.md`). (a) to (c) are still ours to run.
- Phase 2 follow-up: the connected-silhouette check shipped as `shape-connected`. The new `size` gate (a tolerant
  key on a scripted blockout) is a different answer to the gate question than the two variants we tested.
- Phases 3 and 4: attachments (`ctx.lib.attach`) and form primitives (`ctx.lib.form`: loft, neck, membrane, cloth,
  head presets; a `smooth` union) are built in artgen, ahead of our own library trial. The "done when" tests above
  still apply.
- Phase 6: blind-only scoring (#79), `directions: 2` (#81), the #68 deadlock fix, gate-aware `selout` and `rim`,
  and the at-the-bar warning all shipped. A decorate stage with a drift budget and the A/B review did not.

### Phase 0. Measure honestly (small; do first)

| | |
| --- | --- |
| Where | this repo, then artgen |
| Work | (a) Record every subagent's reported tokens with `score --agent-tokens-in`, as the workflow already asks. (b) Fix `tally.mjs` to read `subagent_tokens`. (c) Re-score 10 finals twice with fresh reviewers, three assets per spawn, to measure test-retest spread. (d) artgen: capture agent tokens automatically, fix `--json` truncation, make `status` fast. |
| Done when | Analytics shows real cost per asset, and we know the reviewers' spread in half points. |
| Tiers | (a), (b): scripts and Sonnet low. (c): Sonnet high reviewers, batched. (d): Opus medium for the artgen code. Reading ledgers and formatting tables: no model, or Haiku. |
| Cost estimate | (c) about 0.4M tokens batched (about 1.2M if one agent per asset). |

### Phase 1. Spend rules (this repo only; costs nothing)

| | |
| --- | --- |
| Work | In `docs/15-art-workflow.md`: two blind-scored attempts per approach, then change approach (hand edit, new body plan, reference, or accept); batch three or more assets per maker or reviewer spawn; one blind reviewer per version when the pipeline allows; do not brief one- and two-pixel features on sprites of 40 px or less; `art-maker` reads `owns/brief.json` instead of `brief list`. |
| Done when | A redo-sized wave runs at a third less tokens per asset than the redo's 85k to 115k per asset, with no change in shipped quality. |
| Tiers | Doc edits: Sonnet medium. The waves: Sonnet medium makers, Sonnet high blind reviewers. |
| Expected impact | The largest saving for the least work (about 30% to 40% of redo-sized spend, from the attempt data; more from batching). |

### Phase 2. Fix the shape gate (this repo, then artgen)

| | |
| --- | --- |
| Work | Test two variants on the next wave of six assets: **2a** show Robert a *volume draft* at the gate (silhouette plus reshade, tone and rim from the kit, which is cheap: 59k tokens an asset); **2b** let the decorated pass change the outline within a budget and show Robert the overlap figure. Compare each against the current gate. |
| Done when | Draft-to-ship overlap rises above 0.9 on average, or the drift is shown and approved, and blind scores of the shipped versions do not fall. |
| Tiers | Design: Opus high (one agent, written plan). Kit adjustments: Opus medium. Drawing: Sonnet medium, high for hard form assets. Blind review: Sonnet high, batched. |
| artgen change (later) | A `shape-drift` figure on every version and a shape key that tolerates a declared budget; do this only after the test. |
| **Result (December 7, 2026)** | **Neither variant passed; keep the current gate.** 2a: outline kept (overlap 1.00), but the shipped art still scored higher on 3 of 6 assets (mean -0.71) and the volume draft beat the flat shape by both reviewers on only 3 of 6. 2b: the makers stayed at 0.96 overlap, so the budget bought nothing, and the pass lost to the shipped art on 5 of 6 (mean -1.17). Robert's gate found a defect nothing else did: 8 of 40 cells of Eshkal's approved shape had a leg cut loose from the body. **Follow-ups:** print the overlap figure on every decorated review; add a connected-silhouette check (`run/connected.py` in the experiment folder); no shape-drift change in artgen. Write-up: `art/experiments/shape-gate-2026-12/results/summary.md`. |

### Phase 3. Decor kit v1.1 (this repo, library only)

| | |
| --- | --- |
| Work | Keep what read: reshade, tone, rim, belt, strap, trim. Drop or rebuild what did not: eyes, specular, mouth, one-pixel scales, innerLine, formShadow (rebuild formShadow as a one-step band on parts wider than 8 px). Add **attachments**: gear and accoutrements that add pixels with a declared `outside` allowance (a held blade, a pouch, a quiver, a plume, a shield rim), anchored to the asset's own hand and head anchors, since the kobold's blades and the Warlock's coat were what reviewers rewarded. Add a "do not lighten a part if it changes the asset's colour identity" guard (the Warlock lost its dark-caster read to a lighter coat). |
| Done when | On the same six assets, the kit beats the approved shape on at least five and beats the shipped art on at least two, at no more than the tokens of A'. |
| Tiers | Design of attachments: Opus high. Code and tests: Opus medium. Makers: Sonnet medium. Blind review: Sonnet high. |
| Note | Phase 3 depends on Phase 2's answer: if the gate shows a volume draft, the kit's volume layers move into the gate and the rest is the decorated pass. |

### Phase 4. Form primitives (this repo library first, artgen after it proves out)

| | |
| --- | --- |
| Work | Limb, torso, head and neck, smooth blend, membrane, chain (tail, tentacle, neck), horn, hand and cloth panel, in the order of reviewers' requests: neck 25, taper or join 28, silhouette and bulk 35, wing membrane 22, cloth 33 (counts from 100 below-bar notes). Test on the form-limited assets (Eshkal, Old Mawkin, kobold, lizard) with the outline free. |
| Done when | The form set reaches the shipped art's blind score at no more than its tokens, in two reviewers' forced choice. |
| Tiers | Design: Opus high. Code: Opus medium, one primitive at a time with tests. Drawing: Sonnet high. |
| Why last of the form work | The test could not measure these (route B locks the outline). All three makers on the form-limited assets reported "could not do, form". |

### Phase 5. The 3D route's style pass (artgen plus this repo)

| | |
| --- | --- |
| Work | A facing map for iso games (`sw`, `nw`, `ne`, `se`), face anchors on every front facing, a pixelise step (palette snap, outline, a minimum feature size of 2 px), and 3D creature rigs with necks and tails beyond the biped. Retest on three assets. |
| Done when | The 3D result ties or beats the shipped art on at least one asset and reviewers agree its facings read as one figure. |
| Tiers | Opus high for design, Opus medium for code, Sonnet high for drawing. |
| Priority | Lower than 1 to 4: C ranked third of five on the Warlock and mixed on Mawkin, at about 100k tokens a try. |

### Phase 6. Promote what worked into artgen stages

Only after Phases 2 to 4 give a clear result. Candidates, with the test's evidence for each:

- **Decorate stage** bound to a shape version, with a silhouette check that allows a declared budget (F1, F2 of the design).
- **A/B review** (a `choice` line in the ledger, blinded letters, a catch pair, keep rates in analytics). The test showed the A/B sheet works, but 56 of 84 pairs were "same" and each reviewer spawn cost 54k to 80k tokens; use it for arms, not for layers on small sprites.
- **Blind-only scoring** (accept a blind score as the version's only score), which removes about 45% of reviewer spawns.
- **`directions: 2`** for creatures that use the engine rig: the classes and families already draw two facings and mirror; the bosses draw three (the design phase measured this).
- **The shape-gate deadlock fix (image_tools #68)** and a gate-aware `selout` and `rim` finish op (they fail the `line` and `light` checks under our direction).
Tiers: design Opus high, code Opus medium, with the tests the plugin already has.

## 5. Model tiers and token budget

| Kind of work | Tier | Basis |
| --- | --- | --- |
| Analysis, design, this kind of review | Opus, high | One agent per phase, plan written to a file. Measured: design 270k tokens. |
| Writing code and checks (kit, scripts, plugin changes) | Opus, medium | Measured: 232k to 236k per kit-sized job. |
| Drawing assets, first drafts and revisions | Sonnet, medium; high for form-limited assets | Measured: 55k to 100k per asset-agent; 45k of it fixed. |
| Blind review and forced choice | Sonnet, high | Measured: all 12 passed the catch pair. Do not go cheaper: reviewer noise is already the main problem. |
| Own-score notes that do not gate | Sonnet, low or medium | **Not tested**; the own score predicts the blind pass weakly (own 6.5 passes blind 55% of the time), so it is a cheap place to try. |
| Tallies, sheets, silhouette lock, colour checks, ledger tables | Scripts, no model | Already built in `tools/art-decor/`. |
| Listing files, copying results, formatting tables, memory notes | Haiku, or Opus low | **Not tested** here; low risk. |

Rules of thumb from the measured floor: a one-asset agent costs 45k plus 1.5k per tool call. Three assets in one agent cost about 1.4 times one asset, not three times. Plan waves by spawns, not assets.

## 6. For image_tools (plugin feedback, new since October)

1. Accept a blind score as a version's only score (about 45% fewer reviewer spawns).
2. Fix the shape-gate deadlock (#68) and let `feedback --force` apply at a gate.
3. A decorate stage with a silhouette check that allows a declared budget and reports overlap; show the overlap figure on the shape and review sheets.
4. Report agent tokens automatically (the harness gives them to the caller); count them in `analytics`.
5. `directions: 2` for engine-rig creatures.
6. A smooth union, tapered jointed limb, lofted torso, head presets, wing membrane and cloth panel in the 2D shape set.
7. A facing map for iso games and a pixel-style step for 3D mode; document `body3d` for every plan.
8. `status` speed, `brief list --json` truncation, and gate-aware finish ops (`selout`, `rim`).
9. Warn when more than half of approved assets sit at exactly `approveMin`.

## 7. What this test cannot tell us

- Six assets, two reviewers each: it detects a large effect only. B's loss to A is consistent (5 of 6 assets), but the size of the effect on each layer rests on very few pairs.
- Route A is the best of many attempts, chosen by blind score, which favours it; A' (one pass) beat it on the Warlock, so the bias is real but not decisive.
- The makers for B saw the reviewer complaint but not the images of other routes; their choices (the Warlock's lighter coat) were judgement calls that a better brief or an identity guard might have avoided. That is a finding about the kit's guard rails, not only about its vocabulary.
- Sprites are 16 to 40 px for five of six assets, so small-feature results may not carry to the larger bosses; Eshkal's layers showed more differences than the small sprites'.
- Reviewers are Sonnet; their agreement with Robert's eye is untested. Robert's own pick on a few sheets (`art/experiments/decor-2026-12/results/sheets/`) is the best check we could add.
- Nothing here changes any shipped asset, the game, or artgen.

## 8. Decisions for Robert

1. **Phase 1 now?** (Adopted December 7, 2026.) Adopt the spend rules in `docs/15-art-workflow.md` (a doc change, no cost). I recommend yes.
2. **Phase 2 next?** (Run December 7, 2026: neither variant passed.) Run the volume-draft versus drift-budget test on six assets (about 1M tokens batched, estimate). I recommend yes, because the gate is the largest quality lever the data points to.
3. **Which plugin items should go to image_tools first?** (Filed December 7, 2026 as image_tools #79, #80, #81 and a comment on #68.) I would send 1, 2, 4 and 5 from section 6 now, and the rest after Phases 2 to 4.
