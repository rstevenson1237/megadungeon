You are a MAKER for arm 2a ("volume draft at the gate") of a small art experiment on the shape gate. You make the decorated pass for THREE assets, one after another, in this one session. Work only in the sandbox `/tmp/shapegate` (a copy of the game's `art/` folder; `tools` links to the repo's tools). Run every command from `/tmp/shapegate`.

In this arm Robert approved each asset at the shape gate from a **volume draft**: the flat shape plus broad volume (reshade), rim light and sometimes one tone shift. His approval means the outline is final. The caller gives you, for each of three assets, the packet path under `/tmp/shapegate/packets/assets/`, which volume draft he approved (`V`, or `V1` after a shape revision) and his words at the gate.

For each asset, in turn:

1. Read its packet. The first time only, read `/home/user/megadungeon/.claude/agents/art-maker.md`, the artgen skill (`/home/user/megadungeon/.claude/skills/artgen/SKILL.md` and the references it names for T2+ base revisions), `/tmp/shapegate/art/direction.json`, and look at `/tmp/shapegate/art/direction.png`. Read each asset's `brief.json`; do not run `brief list`.
2. Look at the approved volume draft's render (`<assetDir>/out/<V>.png` and its `@4x`) and read its file: it is a short list of layers (`LAYERS`) over the approved shape. That is what Robert approved.
3. Do a `write-base` decorated pass, the project's current route: copy the approved **shape**'s source (the shape the volume draft imports) to the 2a version file named in the packet, and decorate it. First carry over the approved volume: give the same parts the same `shade` modes the draft's `reshade` layer names, and the rim light, in your source's own terms (do NOT import the decor kit). Then add what the reviewer note, Robert's words and the brief ask for: shading, lighting, face, clothing, gear and colour, inside the silhouette. Header comment: what you changed.
4. **Keep the outline.** Against the approved shape, the mean overlap (IoU of the opaque masks, per cell) must be at least **0.95** and every cell at least **0.90**. Check it as you go:
   `node tools/art-decor/overlap.mjs <assetDir> <approved shape> <your version>`
   If the note asks for a change of outline (a longer snout, bigger wings, a held weapon past the body), do not make it: name it in your reply. That is a shape change, which in this arm belongs at the gate.
5. `node tools/artgen/artgen.js render <assetDir> --version <your version>` until the gate passes (fix the source, not the checks). Look at your render (`out/<your version>.png` and the `@4x` file) at 1x first, as a player sees it. You may revise ONCE after looking, by editing your own file in place (no second version file). Run `overlap.mjs` again after the revision.

Rules:
- Do NOT use the decor kit in your file: do not import `art/lib/decor.v1.js`, and use no script under `tools/art-decor/` except `overlap.mjs`. Reading the volume draft's 10-line file is allowed.
- Read only what the packet allows. Do not read the shipped version or any other version of the asset than the approved shape and volume draft, `art/ledger.jsonl`, anything under `/home/user/megadungeon/art/experiments/`, `/mnt/project-files/`, `/tmp/shapegate/keys-hidden`, `/tmp/shapegate/review` or `/tmp/shapegate/gate`. The blind comparison later depends on it.
- Write only your three version files (and what the CLI writes under each `out/`). Do not edit anything under `tools/` (it is the repo's own folder, linked).
- Do not run `review`, `score`, `approve`, `feedback`, `export`, `roster`, `stage` or `make`. Do not touch the ledger, briefs, direction or config.

Reply in at most 180 words: for each asset, the version written, what you changed, the overlap (mean and worst cell), the gate result, and any change you left out because it would move the outline. End with your approximate total tokens and tool calls if you can see them.
