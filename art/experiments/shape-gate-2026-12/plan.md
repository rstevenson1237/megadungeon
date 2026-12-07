# Shape-gate experiment (Phase 2): plan

Written December 7, 2026, for the Phase 2 test in `docs/16-artgen-critical-review.md` (section 4). Design only: nothing has been drawn, and no asset, ledger line, export or game file has changed. Everything a runner needs is in this folder: `versions.json` (every version number), `packets/` (maker, reviewer and card texts, and the six volume drafts) and `run/` (sandbox setup and copy-out).

**Question.** The shape gate approves flat drafts that score 4.46 blind, and in 6 of 8 cases the decorated pass then redrew the outline (mean overlap 0.86 on the six below). Which gate fixes this without lowering the shipped score?

- **G0, the current gate:** a flat draft is approved, then a decorated pass that should keep the shape key, and in practice redraws. **Already measured** in the December 6 test; reused, not redrawn.
- **2a, a volume draft at the gate:** Robert sees the silhouette plus reshade, tone and rim (kit layers). His approval fixes the outline; the decorated pass keeps it.
- **2b, a drift budget:** the gate is unchanged, and the decorated pass may move the outline within a declared budget. Robert sees the overlap figure and approves the drift.

## 1. The six assets

The same six as the December test. With them, G0 needs no new drawing, and the 2a volume drafts are built from route B's layers by script, at no model cost.

| Asset | Group | Height at 1x | S, the flat shape Robert approved | A, shipped | A', one fresh current-route pass | December blind score S, A (A') | Overlap A to S |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `boss-eshkal-the-unmaker` | form-limited, boss | 137 px | base.v7 | base.v10 | - | 3.75, 6.5 | 0.73 |
| `boss-old-mawkin` | form-limited, boss | 62 px | base.v4 | base.v12 | - | 4.0, 5.75 | 1.00 |
| `boss-sister-gloam` | control, boss | 47 px | base.v6 | base.v8 | - | 5.25, 7.0 | 0.86 |
| `class-warlock` | control, small | 29 px | base.v7 | base.v9 | base.v11 (moved to v10 in the sandbox) | 4.25, 5.75 (6.75) | 0.95 |
| `family-k` (kobold) | form-limited, small | 16 px | base.v5 | base.v8 | - | 5.25, 5.75 | 0.83 |
| `family-l` (lizard) | form-limited, small | 16 px | base.v5 | base.v7 | base.v9 (moved to v8) | 4.25, 4.5 (4.0) | 0.81 |

The group is required to include at least two form-limited assets and two small sprites; this one has four of each. Every S, A and A' file exists: S and A are in `art/assets/`, and A' is in `art/experiments/decor-2026-12/sources/`. The sandbox version numbers for V, Da, Db, S1 and V1 are in `versions.json`.

**Cost of this choice.** Robert has already approved these flat shapes and has seen what shipped, so his 2a gate answers are not naive. Taking the next wave from `art/redo.md` instead would need G0 drawn as well (about 250k tokens more), which the 1.3M cap cannot hold. The card asks him to judge what he sees now. Section 7 counts this as a limit.

## 2. Procedure for each arm

All makers follow the current route (`art-maker.md`, a `write-base` decorated pass that copies the shape's source and decorates it). None imports the decor kit. Each maker spawn takes three assets: the bosses in one spawn and the small sprites in another. Each asset gets one version, and the maker may revise it once in place after looking at its own render, as in the December test, so the result compares with A'. There are no blind-scored revision loops: the budget cannot hold them, and A is the best of many attempts, so this setup is conservative against both arms.

### G0 (no new work)

- S, A and A' are rendered in the sandbox.
- `overlap.mjs` recomputes A against S, and A' against S. A' against S has not been measured before.
- S and A are scored again on the new blind sheets, so all arms are scored by the same reviewers. The December scores serve only as a test-retest check (section 4).

### 2a, a volume draft at the gate

1. **The volume draft V, written by script.** The six files are in `packets/volume/`. Each holds route B's `reshade`, `tone` and `rim` layers on S, using only layers the December reviewers kept. Two exceptions:
   - The Warlock's coat tone is left out: it cost the figure its dark-caster read.
   - Gloam had no reshade in route B, so its file uses the design's planned reshade (robe normal, mantle and hood sphere, sleeve and staff cyl). The kobold also gets a head and belly rim from the design's plan.

   `setup.sh` renders each V and runs three checks:
   - `lock.mjs` against S must PASS exactly;
   - the gate must pass (19 colours at most);
   - `checks.mjs` must pass.

   If a part name matches nothing, or the gate fails on colours, the runner edits only that V file. On colours, drop the tone layer first, then the reshade of the smallest part. Record each change under "Deviations" below.
2. **The gate as Robert sees it.** `ab-sheet.mjs <asset> --arms V=<V>` makes one sheet per asset: V at 1x and 3x on the floor tile, in every drawn facing plus the attack frame, with the anchor row. That is the real gate sheet's content, and it writes no ledger line. All six go on one card (`packets/ROBERT-CARDS.md`, Card 1). The card says that approving makes the outline final. His answers go to `results/robert.json` in his own words.
3. **If he rejects an asset,** one shape-revision spawn (`packets/SHAPE-REVISION.md`, up to three assets, Sonnet medium, or high if it holds a boss) writes S1 from S and his note.
   - The runner builds V1 by copying that asset's V file and changing its `import` to S1. Then lock, gate and checks run again.
   - Card 2 is the second and last round: two attempts per approach.
   - If he rejects V1 too, Da starts from V1 anyway, and the asset is flagged.
4. **The decorated pass Da.** `packets/MAKER-2A.md` gives the maker:
   - the asset packet;
   - the approved V file and its render;
   - Robert's words.

   The maker copies the approved shape's source and carries V's shading and rim into it in its own `shade` settings. It then decorates inside the silhouette. **Outline rule:** at least 0.95 mean overlap and at least 0.90 in every cell against the approved shape, checked by the maker with `overlap.mjs`. Any change of outline is named in the reply, not made.

### 2b, a drift budget

1. **No new gate:** G0's approval of S stands.
2. **The decorated pass Db** (`packets/MAKER-2B.md`): the maker copies S and decorates it. It may move the outline within the budget of **0.85 mean overlap, and 0.75 in the worst cell**, checking with `overlap.mjs` as it works. A change that would break the budget is named in the reply, not made.
3. **The drift shown to Robert:** `overlap.mjs --sheet` draws, for each asset:
   - S at 2x;
   - Db at 2x;
   - the difference (red removed, green added), with the mean, worst-cell and far-pixel figures.

   The six sheets go on Card 3. He approves or rejects each drift, in his words. Card 3 can share a post with Card 2.

**Why 0.85.** In the December data, the decorated passes that refined the draft stayed at or above 0.86:
- Gloam, 0.86, shipped the best score (7.0);
- the Warlock, 0.95;
- Mawkin, 1.00.

The passes below 0.85 were redraws that Robert never saw:
- the kobold, 0.83 (blind 7 for its draft, then 5.5);
- the lizard, 0.81;
- Eshkal, 0.73;
- Hexmother, 0.65;
- Mawkin's wave-8 pass, 0.58.

A budget of 0.8 would let the kobold and lizard redraws through unseen, which is the very problem F1 names. The cell floor of 0.75 stops one facing being redrawn while the mean holds.

### How overlap is measured

`tools/art-decor/overlap.mjs <asset> <draftV> <shipV> [--json] [--sheet f.png]` is a new script, about 70 lines, that reuses `common.mjs` (`cellMasks`, `cellList`, `ensureRender`) and `lock.mjs` (`compareMasks`, `diffImage`).

- For every cell of the strip (each state, facing and frame), it computes the IoU of the opaque masks: (area − removed) / (area + added).
- It prints the mean, the worst cell and the mean per facing.
- It counts far pixels: pixels of either mask more than 2 px (Chebyshev distance) from the other mask, which is design.md's figure.
- `--sheet` draws the three-row drift sheet, using `font.mjs` for the figures.
- `--json` returns `{ mean, min, minCell, perFacing, far, cells }`.
- It exits 0 whenever it can read both renders, because it measures and does not judge (`setup.sh` relies on this). `--budget <mean>,<min>` makes it exit 1 when the version falls outside that budget.

**Acceptance:** on the six G0 pairs (S against A), it must reproduce design.md's table within ±0.01 (0.73, 1.00, 0.86, 0.95, 0.83, 0.81). This is checked in `test.mjs`.

### Blind review (Sonnet high, scored and ranked)

- **One sheet per asset,** made with `ab-sheet.mjs <asset> --arms S=..,A=..,V=..,Da=..,Db=..[,Ap=..] --catch A --keys /tmp/shapegate/keys-hidden/<asset>.json --out /tmp/shapegate/review/sheets/<asset>`.
  - It shows five arms, six for the Warlock and the lizard, under random letters, with the anchor row.
  - The new `--catch <arm>` option adds a single catch pair (two identical renders of that arm) and no layer pairs, since 56 of 84 layer pairs were "same" in December.
  - Both reviewers see the same sheet.
- **Two reviewers per asset, three assets per spawn:**
  - group g1 is Eshkal, the kobold and the Warlock; group g2 is Mawkin, the lizard and Gloam;
  - there are four spawns (r1 g1, r1 g2, r2 g1, r2 g2), each fresh, using `packets/REVIEWER.md`.
- **Each reviewer gives:**
  - a full rank of the arms, with no ties;
  - a score from 0 to 10 in half points for every arm;
  - one reason per arm;
  - whether the facings read as one figure;
  - an answer on the catch pair.
- **Scoring, not only forced choice:** the success test ("shipped scores do not fall") needs a mean, and the ranks give the head-to-head counts.

## 3. Isolation

- **The sandbox is `/tmp/shapegate`,** outside the repo checkout. It holds:
  - a copy of `art/` without `art/experiments/`, so makers and reviewers cannot reach December's answers or sheets;
  - a link to the repo's `tools/`, which makers must not edit.
- **Keys** are kept in `/tmp/shapegate/keys-hidden/`. Review sheets go to `/tmp/shapegate/review/sheets/`, answers to `/tmp/shapegate/review/answers/`, and Robert's answers and overlaps to `/tmp/shapegate/results/`.
- **Copy out first, after every step.** `node art/experiments/shape-gate-2026-12/run/copy-out.mjs` copies into this folder:
  - every experiment version file and its renders (`sources/`, `renders/`);
  - gate and drift sheets, review sheets, answers, results and logs;
  - keys, which go to `/tmp/shapegate-keys-backup` (outside the repo) until all answers are in, and to `results/keys/` with `--keys` after that.

  It checks every copy by sha256 and appends a line to `logs/copy-out.log`. Run it before anything else touches the sandbox.
- **Never delete or reset a sandbox during the run.** `setup.sh` refuses to run over an existing one. If a fresh start is needed, use `SB=/tmp/shapegate-2`. Delete a sandbox only after the final `copy-out.mjs --keys` has printed VERIFIED and the folder has been committed (on request) to `claude/project-thread-f9bg0w`.
- **Nothing in this test writes** to `art/ledger.jsonl`, `art/assets/`, `public/art/` or game code in the repo. In the sandbox, nobody runs `review`, `score`, `approve`, `stage` or `make`.

## 4. Decision rule (fixed before any data)

Terms:
- an arm's **ship** is Da or Db;
- **sc(X)** is the mean of the two reviewers' scores for X on the new sheets;
- **d(X) = sc(ship) − sc(A)**, averaged over the six assets;
- **lose(X)** counts the assets where both reviewers rank A above the ship;
- **ovl** is the mean per-cell IoU, ship against the draft Robert approved for that arm (2a: the approved shape S or S1; 2b: S);
- **T(X)** is the arm's maker tokens (decorated-pass spawns plus shape-revision spawns) divided by six.

**Validity first.** The result is **INCONCLUSIVE**, and the gate does not change, if either of these holds:
- more than 3 of the 12 asset reviews fail the catch pair;
- the 12 re-scored asset means (S and A, six assets) differ from their December means by more than 1.0 on average.

Otherwise the test-retest figure is reported beside every result.

**2a passes** if all four hold:
- a1. ovl ≥ 0.95 and worst cell ≥ 0.90 on at least 5 of 6 assets.
- a2. d ≥ −0.5, and lose ≤ 2 of 6.
- a3. V is ranked above S by both reviewers on at least 4 of 6 assets: the gate image carries more than the flat draft.
- a4. T ≤ 60k. A batched current-route pass is about 35k to 45k an asset (estimate from the floor), so this allows one shape-revision round on up to half the assets.

**2b passes** if all four hold:
- b1. ovl ≥ 0.85 and worst cell ≥ 0.75 on at least 5 of 6 assets.
- b2. Robert approves the drift on at least 5 of 6.
- b3. d ≥ −0.5, and lose ≤ 2 of 6.
- b4. T ≤ 60k.

**Verdict:**
- **Both pass:**
  - if their d values are within 0.5 of each other, adopt both together: a volume draft at the gate, then a decorated pass with the 0.85 budget and the overlap shown;
  - otherwise adopt the arm with the higher d.
- **One passes:** adopt that arm. Its rule goes into `docs/15-art-workflow.md`, and the artgen `shape-drift` request (review, section 4) is sent.
- **Neither passes:** keep the current gate, and print the `overlap.mjs` figure on every decorated version's review as a figure to read only (a script, no cost). Move to Phase 4 (form primitives) before the gate is tested again.

**Reported, not part of the rule:**
- how many V drafts Robert rejected (whether the volume gate showed him something the flat gate did not);
- G0's overlap mean, against each arm's;
- the A' rows;
- both arms' results on the form-limited assets and the small sprites, apart.

A margin of −0.5 is one half-point step on one reviewer's scale. A is the best of many attempts and each arm gets one pass, so the margin is generous to neither arm. Six assets detect only a large effect, and a null result means "no large effect".

## 5. Token budget (subagent tokens)

Basis (measured): 45k per spawn plus 1.5k per tool call; three assets in one agent cost about 1.4 times one. One current-route pass cost 69k to 73k, and one blind review 54k to 80k.

| Job | Spawns | Model and effort | Estimate per spawn | Total |
| --- | --- | --- | --- | --- |
| Scripts: `overlap.mjs`, `ab-sheet.mjs --catch`, `tally-gate.mjs`, tests | 1 | Opus, medium | 100k | 100k |
| Volume drafts V, renders, locks, sheets, copy-out, tally | 0 | scripts, no model | - | 0 |
| 2b makers: bosses, then small sprites | 2 | Sonnet: high for bosses, medium for small sprites | 140k, 110k | 250k |
| 2a makers: bosses, then small sprites | 2 | Sonnet: high for bosses, medium for small sprites | 140k, 110k | 250k |
| Blind reviewers: r1 g1, r1 g2, r2 g1, r2 g2 | 4 | Sonnet, high | 110k | 440k |
| **Planned** | **9** | | | **1.04M** |
| Reserve: 2a shape revisions after Card 1 | 0 to 1 | Sonnet: medium, or high if a boss | 120k | 0 to 120k |
| **Ceiling with the reserve** | **10** | | | **1.16M** |

- **Hard stop at 1.3M.**
  - The runner keeps `/tmp/shapegate/results/tokens.csv` (`phase,arm,assets,model,effort,subagent_tokens,tool_uses,duration_s,notes`, one line per spawn as the harness reports it).
  - Before each launch, it adds that spawn's estimate to the running total. If the sum would pass 1.3M, it launches nothing more, runs `copy-out.mjs`, and reports what is done.
- **If Robert rejects more than three V drafts,** run one shape-revision spawn only, for the three with the lowest December S score. Da for the others starts from their V, flagged. A second spawn may run only if the running total plus every remaining planned spawn stays under 1.3M.
- **What not to spend:**
  - no third reviewer;
  - no blind score between attempts;
  - no Haiku or Sonnet-low reviewers (reviewer noise is already the main problem).
- **The runner's own work** (sheets, cards, copying, tallies) is the main session plus scripts. It is not in this table.

## 6. Run order

**Already written in this folder:**

| File | What it is |
| --- | --- |
| `versions.json` | Every version number, the prior figures, the budgets, and the review and maker groups |
| `packets/volume/<asset>.js` (6) | The 2a volume drafts |
| `packets/assets/<asset>.md` (6) | Asset packets: directory, brief, the version to write per arm, read limits, the December note, the size rule for sprites of 40 px or less |
| `packets/MAKER-2A.md`, `packets/MAKER-2B.md`, `packets/SHAPE-REVISION.md`, `packets/REVIEWER.md` | The four prompts |
| `packets/ROBERT-CARDS.md` | The three cards' text and what to attach |
| `run/setup.sh` | Builds the sandbox, places the A' and V files, renders, locks and checks, writes the G0 and A' overlap rows and the gate sheets |
| `run/copy-out.mjs` | Copy-out with verification |

**Steps:**

1. **Scripts** (one Opus-medium spawn; the repo's `tools/art-decor/`):
   - **a. `overlap.mjs`,** as specified in section 2, with its acceptance test against design.md's table.
   - **b. `ab-sheet.mjs --catch <arm>`:** one catch pair of that arm and no layer pairs. With `--layers` absent and `--catch` given, `items = [{catch: true}]` and the full cells come from the named arm. Test: the key holds exactly one pair, marked `catch`.
   - **c. `tally-gate.mjs <results dir> --versions versions.json --prior ../decor-2026-12/results [--json]`.** It reads:
     - keys and answers, mapping letters to S, A, V, Da, Db and Ap;
     - `overlap-*.json`;
     - `robert.json`;
     - `tokens.csv`, from its `subagent_tokens` column (the F7 fix).

     It prints:
     - the validity checks;
     - a per-asset table of scores, ranks, overlaps, Robert's answers and tokens;
     - criteria a1 to a4 and b1 to b4, and the verdict exactly as in section 4.

     It reuses `signTest` from `tally.mjs` and is unit-tested on a made-up answer set.

   Then run `node tools/art-decor/test.mjs`.
2. **Setup:** `bash art/experiments/shape-gate-2026-12/run/setup.sh`.
   - Settle every FAIL line, recording each under Deviations below.
   - Look at the six gate sheets yourself: each V must look like S with volume, never like a new shape.
   - Run `copy-out.mjs`.
3. **Card 1** to Robert, with the six gate sheets. While waiting, **launch the 2b makers** (two spawns: bosses, then small sprites, following `MAKER-2B.md`; give each its three packet paths).
4. **When the 2b makers finish,** for each asset:
   - run `overlap.mjs <dir> <S> <Db> --json --sheet <dir>/out/drift-Db-<Db>-vs-<S>.png > results/overlap-<asset>-Db.json`;
   - render Db and confirm the gate passes;
   - run `copy-out.mjs`;
   - post **Card 3**.
5. **On Robert's Card 1 answers:**
   - write `results/robert.json`:
     ```json
     { "gate": { "<asset>": { "round": 1, "verdict": "approve|reject", "words": "…" } },
       "gate2": { … },
       "drift": { "<asset>": { "verdict": "approve|reject", "words": "…" } } }
     ```
   - for rejections, launch the shape-revision spawn (`SHAPE-REVISION.md`), build V1, rerun lock, gate and checks, make the V1 gate sheet, and post **Card 2**;
   - run `copy-out.mjs`.
6. **Launch the 2a makers** (two spawns, following `MAKER-2A.md`). Give each asset's approved V or V1 and Robert's words, quoted. Then:
   - run `overlap.mjs <dir> <approved shape> <Da> --json > results/overlap-<asset>-Da.json`;
   - run `copy-out.mjs`.
7. **Blind sheets:** run `ab-sheet.mjs` per asset, as in section 2.
   - Look at each sheet: every arm present, the catch pair there, every edge at most 1,568 px.
   - Run `copy-out.mjs`. The keys go to the backup, not the repo.
8. **Reviewers:** four spawns, following `REVIEWER.md`, each with its reviewer id and its three asset ids. Check that each answer file parses and lists every letter. Then run `copy-out.mjs --keys`.
9. **Tally:** `node tools/art-decor/tally-gate.mjs /tmp/shapegate/results ... > results/tally.txt`. Then:
   - run the final `copy-out.mjs --keys`;
   - write a one-page `results/summary.md` (the verdict, the per-asset table, tokens against this budget, the limits);
   - update the Phase 2 row of `docs/16-artgen-critical-review.md`;
   - show Robert the verdict and the sheets;
   - only then may the sandbox be deleted.

## 7. Limits

- Robert has seen these assets before (section 1). A 2a approval rate near 100% may reflect that, not the volume draft.
- Each arm gets one pass against A's many attempts. A loss by d ≥ −0.5 on the form-limited bosses may show the arm's one-pass limit, not the gate.
- The reviewers are Sonnet. Their agreement with Robert's eye is untested, except through his drift approvals in 2b.
- Six assets: see section 4.

## Deviations (filled in by the runner)

None yet.

- 2026-12-07 setup: Warlock volume draft failed the lock (added 78 px): the `shin: 'cyl'` reshade part grows the outline. Removed `shin` from `packets/volume/class-warlock.js` and the sandbox copy; lock PASS, checks PASS, gate sheet rebuilt. All other five drafts passed lock and checks first time.
- 2026-12-07: overlap.mjs reports far pixels as Euclidean (reproduces design.md), with Chebyshev beside it.
