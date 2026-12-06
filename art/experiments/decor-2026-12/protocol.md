# Decor kit experiment: protocol and model tiers

Started December 6, 2026. Robert's goal: a detailed critical review with clear phases to implement in artgen, backed by a six-asset test of an additive decoration stage and a wider primitive set. Background: `/mnt/project-files/art-review/artgen-efficiency-and-quality.md`, section 3.

## Questions the test answers

1. Does a silhouette-locked decoration stage built from kit layers beat our current route (a whole decorated base rewrite) on blind forced-choice, at equal or lower tokens?
2. Is the kit cheaper per attempt (output tokens and agent tokens)?
3. Does the 3D route (rigged biped, 3D scene mode) beat the 2D route on facing consistency and limb and body shape?

## Sandbox

Work in `/tmp/artexp` (a copy of `art/` plus a symlink to `tools/`) so no real asset, ledger line or export changes. Run artgen there: `cd /tmp/artexp && node tools/artgen/artgen.js ...`. Only the kit library (`art/lib/decor.v1.js`), the check scripts under `tools/`, the experiment sources and sheets, and the written reports are copied back into the repo, on branch `claude/project-thread-f9bg0w`, for a pull request. The capped local config is never committed.

## The six assets

All have a shape that Robert approved on the gate, so route B can decorate "the same approved shape".

| Group | Asset | Shipped blind score | Why |
| --- | --- | --- | --- |
| Hard | `boss-eshkal-the-unmaker` | 6 | tube legs, rump, small wings: needs form and membrane |
| Hard | `boss-old-mawkin` | 6 | hunched-ape read, necks: needs form |
| Hard | `family-k` (kobold) | 5.5 | weakest family still shipped |
| Control | a class above the bar (warlock or priest) | 6.5 | humanoid, face, clothing, accoutrements |
| Control | a family above the bar from wave 6 | 6.5 or more | mid-size creature |
| Control | a boss above the bar (Hexmother Yarrow or Sister Gloam) | 7 | humanoid boss, cloth |

The design phase may swap a control for a better fit, with the reason.

## Routes

- **A, current route:** the shipped version. Its cost is read from the ledger and the thread notes; nothing is redrawn.
- **B, kit route:** the approved shape version (flat materials) plus decoration layers from the kit, written as one maker pass and at most one revision. The silhouette lock must pass.
- **C, 3D route:** on two assets only. The rigged 3D biped (`rigged: true`, template `fp/character-rigged`) for the class; the 3D scene mode for one creature. One maker pass and at most one revision.

## Judging

- Two fresh blind reviewers per asset, each given the routes in a random order on one sheet at 1x, 3x and in game context (`--scene`), and asked for a forced choice with a short reason, plus the usual blind score for B and C. Neither reviewer sees which route is which.
- Reviewers' choices and scores are recorded in `results/`. No asset is approved or exported; only Robert approves.
- Success for the kit: B is chosen over A for at least four of six assets (all three hard assets count), and B's agent tokens per asset are lower than A's.

## Token accounting

Record the total tokens each subagent reports, per asset, per route, per phase, in `results/tokens.csv`. The ledger's code and image tokens are recorded too, but are not the headline number, since they miss agent context.

## Model tiers

| Work | Model and effort | Notes |
| --- | --- | --- |
| Analysis, design, the final critical review | Opus, high | One agent each, with the design written to a file |
| Building the kit and the checks | Opus, medium | Tested in the sandbox before any asset uses it |
| Drawing route B and C assets | Sonnet, medium (high for the three hard assets) | `art-maker` packets; one asset per agent |
| Blind forced-choice and score | Sonnet, high | Fresh instance per asset and reviewer; needs to see images |
| Assembling sheets, tabulating tokens, tallying results, formatting | Scripts, no model | Nothing a model needs to do |
| Reading the ledger for context, listing files, checking CI | Haiku or no model | Only if a task cannot be scripted |
