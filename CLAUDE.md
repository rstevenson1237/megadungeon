# Megadungeon: Project Brief for Claude Code

A browser-based, classic text-mode roguelike: a surface village above a 100-level procedurally generated megadungeon, drawn as a CP437 character grid in three panes, written in TypeScript. XP comes only from treasure banked in a village, so every descent is a push-your-luck decision.

## Source of truth

Everything is already designed and approved. The documents in `docs/` are the specification. Read the relevant ones before any task.

| File | Covers |
| --- | --- |
| `docs/00-intake.md` | Vision, pillars and every original requirement |
| `docs/00a-intake-addendum.md` | Addendum A: what Phases 1 and 2 left open, and the new Phase 3 Systems closeout |
| `docs/00b-intake-addendum.md` | Addendum B (approved October 11, 2026): real-time mode and the isometric display, Phases 5 and 6 |
| `docs/spec-01-rendering-ui-shell.md` | Screen grid, renderer, CP437 font, panes, key map, targeting, overlays |
| `docs/spec-01b-isometric-display.md` | Isometric pixel-art display and its artgen art pipeline (Addendum B) |
| `docs/spec-02-dungeon-generation.md` | Seeds, run layout, level sizes, layout algorithms, pipeline, reachability, depth scaling, restocking, quests, connective elements |
| `docs/spec-03-character-system.md` | Stats, dice pools, roll resolution, health, XP, the 20 classes, minor abilities |
| `docs/spec-04-combat-magic.md` | Turns, awareness, attacks, spells, status effects, monster and NPC behaviour |
| `docs/spec-05-items-treasure-inventory.md` | Slots, durability, weapons, armour, ammunition, treasure, magic items, prices |
| `docs/spec-06-features-traps-lore.md` | Searching, doors, containers, fixtures, traps, lore, negative effects |
| `docs/spec-07-villages-economy.md` | Village services, bank, lodging, lift, shops, tavern, traders, hermits |
| `docs/spec-08-content-tables.md` | YAML content format, rolling, table catalog, templates, validation |
| `docs/spec-09-save-load-run.md` | Run lifecycle, saves, death options, leaderboard, versioning |
| `docs/10-implementation-plan.md` | The 46 tasks in order, with dependencies, gates, testing and risks |
| `docs/11-closeout-audit.md` | Every acceptance criterion of every spec: built and tested, stubbed, or owned by a Phase 4 task (task 3.11) |
| `docs/13-balance-report.md` | Task 4.11's balance runs: depth pace, economy and class parity, measured on the real tables |
| `docs/14-art-direction.md` | Task 6.1: the artgen install, the asset briefs and the three art directions for the isometric display |
| `docs/15-art-workflow.md` | How this project runs artgen from task 6.7 on: settings, waves, checks and approvals |
| `mockup/ui-mockup.html` | The approved UI mockup (open in a browser) |

## Rules for every task

- **The specs are law.** Implement exactly what they say. Do not invent rules, numbers or content.
- **When a spec is unclear, wrong or silent, stop and ask.** Propose the spec change in plain words; do not code around it. Approved changes are recorded in the spec file first, then implemented.
- **One task at a time,** in the order of `docs/10-implementation-plan.md`, only after the tasks it needs are done.
- **A task is done when** its spec's acceptance criteria pass, with tests that prove it.
- **Stop at every gate** (Playable slice, Systems complete, Systems complete replayed, Content complete) and wait for approval before starting the next phase. Phase 3 also stops after its approvals task (3.1), and Phase 4 after the style guide (task 4.1).
- **Specs carry "Addendum A" sections** from Intake Addendum A, and "Addendum B" sections from Intake Addendum B; each is part of the spec once approved. Addendum B was approved October 11, 2026.
- **After each task,** report briefly: what was built, which tests prove it, any departure from the spec, and the next task.

## Engineering rules

- **Stack:** TypeScript, Vite, Vitest, GitHub Actions, GitHub Pages. No UI framework, no runtime dependencies in the game.
- **Randomness:** only the seeded generators from Spec 02 (sfc32, per-level streams). Never `Math.random()` for game content.
- **Layers** (plan, Code architecture): UI, Game, Rules, Core. Each layer uses only the layers below it. Rules return results and log messages; only the UI draws.
- **Game state** is one plain, serialisable object (Spec 09).
- **Content is data:** YAML in `content/`, compiled to one JSON bundle, checked against TypeScript schemas (Spec 08). Content ids never change once released.
- **Determinism:** the same seed, level number and generator version always produce the same level.
- **Every merge to `main`** runs tests and content checks, then deploys a playable build to GitHub Pages.

## Proposed repository layout

```
/content          YAML tables, grouped by area (world, creatures, items, magic, lore, people)
/docs             the approved specs (this folder)
/mockup           the approved UI mockup
/src/core         seeded RNG, content loader, types and schemas
/src/rules        world generation, character and combat, items, features, villages
/src/game         turn loop, AI, save and leaderboard
/src/ui           renderer, panes and overlays, input and targeting
/tests            unit tests, seed sweeps, determinism checks, scenarios
/e2e              the browser smoke test (Playwright), run in CI on the built page
/tools            content build, coverage report
```

## Notes

- **Font:** IBM VGA 9x16 style, proposed as Px437 IBM VGA 9x16 from the Ultimate Oldschool PC Font Pack. Confirm its licence (believed CC BY-SA 4.0) and add the attribution before bundling it into a glyph atlas.
- **GitHub Pages** serves from a sub-path, so set Vite's `base` to the repository name.

## Where things stand

Phases 1 and 2 are built. Intake Addendum A (`docs/00a-intake-addendum.md`) adds Phase 3, Systems closeout, and moves content to Phase 4. Task 3.1 is done: on October 2, 2026 the owner approved every pending clarification section and every "Addendum A" section as written, so no built rule changed. Tasks 3.2 to 3.4 are done, with every clarification approved. Task 3.5 is done, with every clarification approved. Tasks 3.6 and 3.7 are done, with every clarification approved. Task 3.8 is done, with every clarification approved. Task 3.9 is done, with every clarification approved. Tasks 3.10 and 3.11 are done, with every clarification approved; the audit is `docs/11-closeout-audit.md`. Phase 3 is complete: next is the gate Systems complete, replayed, which waits for the owner's approval before Phase 4.

Intake Addendum B (`docs/00b-intake-addendum.md`, proposed October 11, 2026) adds a real-time mode and an isometric pixel-art display as runtime flags, in Phases 5 and 6 after the Content complete gate. The owner approved it, with every decision as recommended, on October 11, 2026 (task 5.1). Task 5.2 (the game clock) was started on October 11, 2026, before the Content complete gate, at the owner's request: the Game counts ticks, `advance(ticks)` runs real time, and one end-of-round function serves both modes, with turn mode unchanged. Task 5.3 (creature schedules) is built: in real time each creature acts at its own next-act tick, staggered on arrival, nearest first within a tick, with the 50 nearest chosen and their notice rolls made at each round boundary; its clarification in Spec 04 was approved on October 11, 2026. Task 5.4 (player cooldowns) is built: in real time an action happens at once and starts a cooldown of 10 ticks (5 Hasted, 20 Slowed), one command is held during it and carried out first in the tick it ends, a held movement key steps again each cooldown, and refused actions spend nothing; its clarification in Spec 04 was approved on October 11, 2026. Task 5.5 (the frame loop and pausing) is built: in real time the UI runs a `requestAnimationFrame` loop of 50 ms ticks, at most 4 a frame; P, every overlay, a hidden tab and lost focus stop it; Z fast-forwards; targets are rebuilt every tick; the log's bright window is 2 rounds. Until task 5.6 a real-time run is reached only through the browser check's harness page. Its clarification in Spec 01 was approved on October 11, 2026. Task 5.6 (the time-mode flag end to end) is built: the title's time row and `?time=` choose a new game's mode, the row is remembered in local storage, save format 7 keeps the mode (a format 6 save loads as turn-based), Continue plays the save's mode, a same-seed death keeps it, and the leaderboard shows "RT" and filters by mode with Tab. Its clarifications in Spec 01 and Spec 09 were approved on October 11, 2026. Task 5.7 (real-time tests and budget) is built: the scripted arena fights of Spec 04 run again in real time on a fake clock; a scripted player's real-time session, played through the whole UI with uneven frames, replays from its seed and tick-stamped input log to an identical state; a level is the same in both modes; and the tick budget holds with the player idle and fighting, in Node and in the three browsers. Its clarification in Spec 02 (what the input log holds) was approved on October 11, 2026. Task 5.8 (the real-time balance pass) is built: the balance harness plays its class gauntlets again in real time with a bot of fixed reaction delay (5 ticks, 250 ms, by default), and `docs/13-balance-report.md` reports it; no game number changed, and the owner approved both its proposals (the 250 ms bot delay, and no real-time retune) on October 11, 2026. Phase 5 is complete: next is the gate Real time playable, then Phase 6 (isometric display), starting with task 6.1 (art direction). Task 6.1 was started on October 12, 2026, which D11 allows before the gate: artgen is installed (pinned to `artgen-dist-v0.15.0` since December 9, 2026; its export paths in `art/artgen.config.json` follow Spec 01b, not the `src/art/` its managed section below names), `npm run art:briefs` writes `art/briefs.yaml` from the tables, and the owner locked the art direction (`art/direction.json`, megadungeon v1: A's palette with C's slim proportions, a 32 x 40 character frame, brighter highlights, class-silhouette and organic-shape rules) on October 12, 2026 (`docs/14-art-direction.md`). Its Spec 01b clarification (asset ids, size table) was approved on October 12, 2026. Task 6.2 (the scene model) is built: `buildScene` (`src/ui/scene.ts`) describes each known cell of a window of the level (its light, terrain with a door's state, a found trap, its feature with its state, the top item with its glyph class, and whoever stands there with their role), each layer with the glyph and colour the text display draws; the text map is drawn from it, and a frozen copy of the old map code proves every cell unchanged. Task 6.3 (the isometric renderer with no art) is built: `buildIsoDraws` (`src/ui/iso-view.ts`) turns the scene into a draw list (asset, frame, screen position, layer, tint, and the glyph shape to draw without art) in the 2:1 projection, back to front, with near walls cut to caps, and `paintIso` (`src/ui/iso-paint.ts`) paints it; with no art, terrain draws as flat diamonds and shaded blocks and everything else as its glyph on a card. Its clarification in Spec 01b (no-art terrain, the near corner cutaway, icons) was approved on October 12, 2026. Task 6.4 (the display flag and shell) is built: the game menu's "Display" row and `?display=` choose text or isometric (remembered in local storage, never saved, no round spent); the picture is painted on a canvas under the text canvas, whose view-area cells are left clear; overlays dim it to 40%; look's row stays text; targeting, footprints, the line of fire, Blink's cells and look's cursor draw as diamonds; a compass marks map north. Its clarification in Spec 01b (the menu row, `?display=`, cursor colours, look's bounds, the compass, no packs before 6.5) was approved on October 12, 2026. Task 6.5 (art batch 1) is built: terrain art for the 13 themes (floor in 4 variants, wall, door in five states each with a cap, stairs up and down, shallow and deep water, lava, teleporter, debris), approved by the owner on October 12, 2026 and exported to `public/art/main/` (typed ids in `src/ui/art/assets.ts`). The game loads the pack the first time the isometric display is chosen (`src/ui/art/iso-art.ts`; the text display stays until it arrives, and a failure goes back to text) and recolours each terrain asset per theme (`src/ui/art/terrain-recolour.ts`: an asset's most-used ramp step becomes the theme token). Its clarification in Spec 01b (recolour rule, door caps, frames and placement, floor variants, colour limits, loading) was approved on October 12, 2026. Task 6.6 (art batch 2) is built: sprites for the 20 classes, the 35 monster families and the five people (rival, trader, bandit, hermit, captive), each idle, walking and attacking (classes also hurt) in four facings, approved by the owner on October 13, 2026 and exported to `public/art/main/`. The player faces their last move or attack and everyone else faces the player; a sprite stands on the cell's centre by its frame's ground anchor; a family sprite takes its row's colour on its body ramp (`src/ui/art/sprite-recolour.ts`: that ramp's most-used step becomes the colour token); large families use 64 x 80 frames. Its clarification in Spec 01b (facings, recolour, placement, frames, durations) was approved on October 12, 2026. On October 18, 2026 artgen was updated to 0.10.0 and the review of batches 1 and 2 was applied, with every change approved by the owner: the workflow is `docs/15-art-workflow.md`, and the open redo list is `art/redo.md`. Task 6.7 (art batch 3: features, floor items, effects and status icons) is built: 21 of its 45 assets were approved and exported on October 23, 2026, and the other 24 are on `art/redo.md`; props gained a gold ramp for coins (Spec 01b), approved on October 24, 2026. On November 13, 2026 artgen was updated to 0.14.0, and on December 9, 2026 to 0.15.0, each with no change to any asset or setting (`docs/15-art-workflow.md` lists what they added). Task 6.8 (animation and events) is built: the Game records display events beside its state, never saved (`src/game/display.ts`: steps, attacks, spells, dice lost, statuses, deaths, alerts, doors, by comparing the level before and after plus what combat and magic report), taken by the shell after every action and tick; the isometric display animates them (`src/ui/iso-anim.ts`): in turn mode the player's events first and the creatures' after, a 100 ms slide, a 120 ms lunge, effects of at most 300 ms, and any key finishes them at once; in real time a step slides over its mover's interval and the camera follows; creatures face their last step for the visit; water, lava, the teleporter and idle loop; effects without art draw as a CP437 glyph; spells may name their effect with `fx` (Spec 08). Its clarification in Spec 01b was approved on November 13, 2026. Shape gates were on for characters and creatures from November 13, 2026; on December 9, 2026 the owner replaced them with artgen 0.15's size gate and turned on blind-only scoring and two drawn facings (`docs/15-art-workflow.md`, "Settings from 0.15.0"). Task 6.9 (art batch 4) is built: unique sprites for the 43 bosses and the Abyssal Throne set piece, drawn in four waves under a capped budget with shape gates, approved by the owner on November 19, 2026 and exported to `public/art/main/`. A boss is drawn by `boss-<boss id>` before its family's sprite, and the isometric display draws the throne on level 100's throne room, one cell from its far wall, behind the final boss; both clarifications are in Spec 01b (boss heights measured against the drawn player, approved November 13, 2026). Task 6.10 (browser checks) is built: the isometric smoke test shows the targeting cursor in both time modes (`e2e/iso-smoke.spec.ts`, on the harness's whole-game page), the frame budget is measured with the real art on a large level with 80 creatures in view (`harness.frameBudget`, `tests/iso-budget.ts`), and the built page loads the pack from the Pages sub-path; its Spec 01b clarification (a level's first frame, which recolours the art once, is timed on its own, and the 16 ms limit is checked on 99 frames in 100) was approved on November 20, 2026; flat floor tiles are kept on a cached layer (`FloorLayer`, `src/ui/iso-paint.ts`). Next is the gate Isometric complete; the redo list waits for Robert. Before drawing any batch, read `docs/15-art-workflow.md` (artgen settings, the batch budget, waves, checks and approvals) and run `node tools/artgen/artgen.js brief lint`.

<!-- artgen:begin — managed by the artgen installer; `update` rewrites this section -->
## Sending feedback back to artgen
- A render that is wrong, or something artgen can't do yet: `node tools/artgen/artgen.js report <asset|map|dungeon|settlement id> --note "what is wrong"`
  (`artgen-maps.js report …` where only the maps module is installed) writes `art/feedback/<date>-<id>/`: the input file,
  the command, the versions, the render, the ledger lines and a `case.md`, plus `ISSUE.md`, the text of the issue. Nothing
  is sent: show the user the folder, and only when they agree run it again with `--issue` (or give them the link it prints).
- A fix you made to an installed skill, command or template (`/artgen-upstream`): `node tools/artgen/artgen.js upstream` writes your local edits as a
  patch against their sources in the artgen repo, so the edit is not lost at the next `update`.
- Counts and ratios from the ledger (`node tools/artgen/artgen.js metrics export`, art module) go to `art/metrics/`; nothing else leaves the repo.

## Image tools
- Pictures to shapes, tokens, cells and palettes need no project: `node tools/artgen/artgen.js trace|slice <image.png>`, `node tools/artgen/artgen.js quantize <image.png>`, `node tools/artgen/artgen.js rotate <image.png> --deg n`
  (`/artgen-image` says when to use which). A traced sketch becomes an asset's base with `trace-base <asset> <image.png>` (art module) or paint edits on a map
  with `map trace <id> <image.png>`; `cut <asset|image.png>` makes a token from an approved asset (art module).

## Art pipeline (artgen)
- Game art lives in `art/`: `direction.json` (the locked style bible), `briefs.yaml`, `assets/` (asset sources as
  code), `anchors/`, `ledger.jsonl`. Renders under `out/` are rebuilt from sources.
- Use the **art-direction** skill (`/artgen-direction`) to set or change the art direction, the **asset-production**
  skill (`/artgen-brief`, `/artgen-make`, `/artgen-review`, `/artgen-feedback`, `/artgen-approve`, `/artgen-export`,
  `/artgen-restyle`) to produce, show, approve and export assets, the **artgen** skill for authoring sprite, prop, tile
  or effect sources; the **art-reviewer** subagent scores versions, **art-maker** subagents write one asset each in a
  parallel `make` round.
- Game code reads art through the vendored runtime in `src/art/runtime/` (`export --runtime`; never edit it by hand
  unless you mean to keep a local fork) and the typed ids in `src/art/assets.ts` (generated — don't edit).
- The pipeline runs autonomously: don't ask the user between passes; they see finished assets and approve or give
  feedback. Only the user approves (`artgen approve`).
- The user may also work in the **image tools** web app (Art Direction, Asset Review, Asset Lab), which opens this
  repo's `art/` and writes the same files: ledger lines with `"via": "image-tools"` are the user's own approvals and
  feedback (feedback may pin a `region` / `cell`), drafts land in `art/candidates/`, and a direction locked there bumps
  the version — run `/artgen-restyle`. Re-read files every run; `node tools/artgen/artgen.js status` shows where things stand.
- Gates: `artgen init` gates the **size** of characters and creatures (`review.gates`; a brief's `gates` replace them). `make` then builds v1 as a
  flat blockout by script (no maker) and the pipeline waits for the user's `artgen stage approve|reject <id> size` (show them `artgen lineup`)
  before v2 is drawn on it; older projects may gate the exact `shape` instead. `artgen placeholder <id>` and `artgen export --placeholders` put a
  stand-in in the game from day one. `artgen stages <id>` shows what the user has approved.
- Spend: run parallel rounds with `--per-agent 3` (one subagent takes three assets), give briefs a `reads` line so makers and blind reviewers get
  the reference sheet `make` builds, and check spend with `artgen tokens`. Layered briefs (`--layered`) take feedback on one layer (`--layer gear`).
- Never hard-code palette colours, the outline colour, light or sizes in asset code: read them from `ctx.dir` (R11).
- Never edit a version that has a score; write the next `base.vN.js` / `finish.vM.js` (R10).
- CLI: `node tools/artgen/artgen.js <command>` (no npm install needed); the `artgen` MCP server exposes the same tools (images come back
  inline). Python scripts can use the `artgen` client (`python/artgen` in the artgen repo), which calls this CLI.

## Tabletop maps (artgen)
- Tabletop terrain maps live in `art/maps/<id>/map.json` (renders in `out/`): use the **terrain-map** skill
  (`/artgen-map`). The web app's **Terrain Map** tool edits the same file; re-read it before changing a map.
- Tabletop dungeon maps live in `art/dungeons/<id>/dungeon.json` (renders in `out/`): use the **dungeon-map** skill
  (`/artgen-dungeon`). The web app's **Dungeon Map** tool edits the same file; re-read it before changing a dungeon.
  A level described by what it is for, not by its rooms: the **dungeon-design** skill (layouts, a design, seeds scored) first.
- Tabletop settlement maps (villages, towns, castles and their buildings' floor plans) live in
  `art/settlements/<id>/settlement.json` (renders in `out/`): use the **settlement-map** skill (`/artgen-settlement`).
  The web app's **Settlement Map** tool edits the same file; re-read it before changing a settlement.
- CLI: `node tools/artgen/artgen-maps.js <command>` with `map`, `dungeon` or `settlement` (no npm install needed); every command takes `--json`, and `--file <path>` in place of an id.
- Workflow: write the brief (`node tools/artgen/artgen-maps.js <kind> brief <id> --text "…"`), generate and edit, record a version (`<kind> version <id>`), review it (`<kind> review <id>`), show the user, then `approve` or `feedback`. **Only the user approves** (over MCP `user_approved`). Versions sit beside the file (`map.v1.json`); `<kind> status` says where each one is. Asset Review in `node tools/artgen/artgen-maps.js ui` lists maps with the assets. These commands need the project (`art/`), not `--file`.
<!-- artgen:end -->
