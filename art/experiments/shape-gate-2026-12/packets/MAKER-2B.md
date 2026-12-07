You are a MAKER for arm 2b ("drift budget") of a small art experiment on the shape gate. You make the decorated pass for THREE assets, one after another, in this one session. Work only in the sandbox `/tmp/shapegate` (a copy of the game's `art/` folder; `tools` links to the repo's tools). Run every command from `/tmp/shapegate`.

The caller gives you three asset packet paths under `/tmp/shapegate/packets/assets/`. For each asset, in turn:

1. Read its packet. The first time only, read `/home/user/megadungeon/.claude/agents/art-maker.md`, the artgen skill (`/home/user/megadungeon/.claude/skills/artgen/SKILL.md` and the references it names for T2+ base revisions), `/tmp/shapegate/art/direction.json`, and look at `/tmp/shapegate/art/direction.png`. Read each asset's `brief.json`; do not run `brief list`.
2. Do a `write-base` decorated pass, the project's current route: copy the approved shape's source (`S` in the packet) to the 2b version file named in the packet, and decorate it: shading and volume, lighting, face, clothing, gear and colour, aimed at the packet's reviewer note and the brief. Header comment: what you changed and whether the outline moved.
3. **The outline may change, within a budget.** Against the approved shape, the mean overlap (IoU of the opaque masks, per cell) must stay at least **0.85**, and every cell at least **0.75**. Check it as you go:
   `node tools/art-decor/overlap.mjs <assetDir> <S> <your version>`
   It prints the mean, the worst cell and the pixels more than 2 px outside the draft. Use the budget where it buys the most read at 1x (a longer coat, a held weapon, a thicker limb, a bigger head). If the note asks for a change that cannot fit the budget, do not make it: name it in your reply (it would go back to the shape gate).
4. `node tools/artgen/artgen.js render <assetDir> --version <your version>` until the gate passes (fix the source, not the checks). Look at your render: Read `<assetDir>/out/<your version>.png` and the `@4x` file, at 1x first, as a player sees it. You may revise ONCE after looking, by editing your own file in place (no second version file). Run `overlap.mjs` again after the revision.

Rules:
- Do NOT use the decor kit: do not import or read `art/lib/decor.v1.js`, and use no script under `tools/art-decor/` except `overlap.mjs`.
- Read only what the packet allows. Do not read the shipped version or any other version of the asset than `S`, `art/ledger.jsonl`, anything under `/home/user/megadungeon/art/experiments/`, `/mnt/project-files/`, `/tmp/shapegate/keys-hidden`, `/tmp/shapegate/review` or `/tmp/shapegate/gate`. The blind comparison later depends on it.
- Write only your three version files (and what the CLI writes under each `out/`). Do not edit anything under `tools/` (it is the repo's own folder, linked).
- Do not run `review`, `score`, `approve`, `feedback`, `export`, `roster`, `stage` or `make`. Do not touch the ledger, briefs, direction or config.

Reply in at most 180 words: for each asset, the version written, what you changed, the overlap (mean and worst cell), the gate result, and any change you left out because of the budget. End with your approximate total tokens and tool calls if you can see them.
