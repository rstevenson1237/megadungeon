# Megadungeon Spec 01b: Isometric Display

Oct 11, 2026 · @Robert Stevenson

This spec adds a second way to draw the main view: an isometric pixel-art picture of the level, made with artgen from `rstevenson1237/image_tools`. It sits beside Spec 01, which still governs the screen, panes, keys and targeting. Proposed and approved October 11, 2026, with Intake Addendum B.

## Scope

This spec covers how the isometric display draws the running game and how its art is made.

- **In scope:** the display flag's effect on the screen, projection, camera, draw order, walls, visibility, sprites, animation and effects, targeting and look cursors, loading, the art pipeline, the asset list, tests.
- **Out of scope:** any game rule (the display reads the game, never changes it), the text display (Spec 01), the village menus, title, creation, death and leaderboard screens (text in both displays), mouse input (decision D10).
- **Traces to intake:** Intake Addendum B, requirements R3 and R4, findings F6 to F9, decisions D6 to D9.

## Layout

Only the inside of the main view changes; the 100 x 40 shell around it stays text.

- **The view area** is the inside of the main view's border: 70 x 28 cells, 630 x 448 px at native size, at (9, 16) on the 900 x 640 screen. The border, the header line ("Goblin Warrens, Level 7"), the character pane and the log are drawn as text, as now.
- **Two canvases:** the isometric picture is drawn on its own canvas under the text canvas, at the same native size and with the same scaling and letterboxing (Spec 01, Rendering). In the isometric display the text grid leaves the view area's cells transparent.
- **Overlays** (inventory, spells, level up, NPC talk, history, help, journal, game menu) draw as boxed text over the picture, as now; while one is open the picture stays and is dimmed to 40%.
- **The look row:** while looking (L), the bottom 16 px row of the view area is a text row with the description (Spec 01, Addendum A).
- **Compass:** a small arrow marked N in the top right corner of the view area points to map north (screen up and to the right).

## Projection and camera

The view is a fixed 2:1 isometric projection with no rotation, in whole pixels.

- **Tiles:** a floor cell is a 32 x 16 px diamond. Art is drawn at one art pixel per native pixel and scales with the screen, pixelated.
- **Projection:** cell (x, y) has its centre at screen ((x - y) x 16, (x + y) x 8), relative to the camera. Map north (y - 1) is screen up and right, east is down and right, south down and left, west up and left. W A S D keep their map directions (decision D8); the help screen says so.
- **Camera:** the player's drawn position sits at (315, 260) in the view area, a little below the middle so standing sprites have room above. The camera is not clamped at level edges; outside the level is background. Every cell within the player's sight (8 cells, Spec 02) is on screen in every direction.
- **Whole pixels:** every drawn position is rounded to a whole native pixel after projection, so art stays crisp while the camera moves.

## Draw order

The picture is drawn back to front so nearer things cover farther ones.

- **Depth:** cells are drawn in order of x + y (farthest first), then by x. Within a cell, in order: floor or liquid, floor marks (debris, a found trap, a floor rune), wall or door, feature, the top item, creature, effects above it. Tall objects use artgen's `depthKey` so they sort with the cell they stand on.
- **Only what is in view** is drawn: the cells whose diamond or sprite box touches the view area.

## Walls and doors

Walls are blocks; the ones on the viewer's side are cut low so they never hide the room.

- **Full walls:** a wall is a block one cell wide, of the height the art direction sets (proposed 24 px above the floor).
- **Cutaway:** a wall draws as a low cap, a few pixels high, when the cell directly north of it or directly west of it is open and known (visible or remembered). Otherwise it draws at full height. So the far walls of a room stand and the near walls are cut, wherever the player stands.
- **Doors** sit in their wall cell and follow its height rule. They show closed, open, locked, sealed and broken, as the text display distinguishes them. A secret door draws as wall until found.

## Visibility

The three states of Spec 01 carry over.

- **Unseen** cells are not drawn.
- **Remembered** cells draw their terrain and feature at half brightness, as the text display's remembered colours are (Spec 08, Addendum A), with no creatures or loose items.
- **Visible** cells draw in full colour with everything on them.
- **No dynamic lighting** at first: the art direction's fixed light shades every sprite. Light sources can come later through the spec.

## Sprites

Every thing on the map is drawn by the sprite its content row resolves to (Spec 08, Addendum B): its own sprite, else its glyph family's sprite recoloured with its colour token, else the glyph on a card.

- **The glyph card** is the CP437 glyph from the existing atlas, at 1x in its colour, on a small dark upright card standing on the cell. With no art at all, the isometric display is still complete and playable.
- **Creatures** stand on their cell's centre (the sprite's feet anchor) and face the direction of their last step. The four map directions are the four screen diagonals; the art draws two facings (toward the viewer and away) and mirrors them for the other two. Bosses use the art direction's large size.
- **The player** is the sprite of their class.
- **Markers:** an ally stands on a ring in the ally colour (#E0C050); a trader, hermit, captive, rival or bandit stands on a ring in its role colour; the phantom is the player's sprite drawn half transparent. Status effects and Shield show as small icons above the head, at most three, in the Status block's order.
- **Terrain:** each theme draws the shared terrain set recoloured from its palette, unless its row names its own (Spec 08, Addendum B). Water and lava may animate.
- **Features** show their states (open, looted, smashed, dry, offered, spent, pulled) as the look description names them (Spec 01, Addendum A).
- **Items on the floor:** the top item of a cell is drawn, as in the text display, by its kind's sprite.

## Animation and effects

Animation shows what happened; it never changes or delays the game.

- **Display events:** each action's result gains a list of display events (a step, a melee or ranged exchange and its outcome, a spell with its cells, a die lost, a status gained, a death, a creature becoming alert, a door opening, a fall or teleport). The Game layer fills it; rules are unchanged; nothing in it is saved, and the text display ignores it.
- **Turn mode:** a step slides over 100 ms, an attack lunges over 120 ms, effects last at most 300 ms. A key press first finishes every running animation at once, then acts, so input never waits for animation.
- **Real time:** a step slides over the mover's interval (5, 10 or 20 ticks), so movement is continuous; the camera follows the player's drawn position.
- **Effects:** a spark for a hit, a puff for a miss, a projectile along the line of fire, a burst over an area spell's footprint, an aura for a self spell, a small die that drops away for a die lost, and "!" over a creature that becomes alert.

## Targeting and look

The keys and rules of Spec 01 stay; only how the choice is shown changes.

- **Targeting:** the selected cell has a diamond outline in the targeting colour, the line of fire draws as small dim diamonds (both ends left out), an area footprint draws as tinted diamonds, and creatures inside it are outlined. The Target block fills in as now.
- **Look:** a diamond cursor in the look colour, with the description in the look row.

## Loading and performance

- **Packs** are artgen atlas packs under `public/art/`, loaded through Vite's base path so they work on the GitHub Pages sub-path. They load the first time the isometric display is chosen; until then, and if loading fails, the text display stays and the log says why.
- **Redraw:** in turn mode, after a change and while animations run; in real time, every frame while not paused.
- **Budget:** on a large level with 80 creatures in view, a frame takes under 8 ms on average and never over 16 ms on the build machine.

## Art pipeline

The art is made in this repository with artgen (decision D7), and only the owner approves it.

- **Install:** artgen's committed install (`npx -y github:rstevenson1237/image_tools#artgen-dist init`, pinned to a release tag) adds `tools/artgen/`, its Claude Code skills and agents under `.claude/`, `.mcp.json`, a managed section of `CLAUDE.md`, and `art/`. Sessions then need no network.
- **Runtime:** `artgen export --runtime` vendors the runtime core and only the Canvas 2D adapter into `src/ui/art/runtime/`, and writes the typed asset ids to `src/ui/art/assets.ts`. They are part of the UI layer; nothing below the UI imports them. There is no npm runtime dependency.
- **Direction (task 6.1):** `/artgen-direction` proposes three art directions from the game's pitch and the content style guide (`docs/12-content-style-guide.md`: grim, dry, archaic) with the camera fixed to iso, 32 x 16 tiles and 4 facings; the owner picks one or a mix, and it is locked as `art/direction.json`. Two rules are fixed: floors stay low in contrast so creatures stand out, and a creature's colour token stays its dominant hue, so recoloured family sprites read like the text display's colours.
- **Briefs** come from the content: a tool reads the tables and writes `art/briefs.yaml` (one entry per family, theme set, class, feature, item kind, effect and, later, boss), so the asset list follows the content.
- **Review before approval:** artgen's make and review loop runs on its own. Before a batch goes to the owner, each asset gets a blind score from a reviewer that has not seen its history, and the batch is shown as a roster lineup at 1x on one baseline beside the player, judged against a size table by real-world size (a rat below the knee, an ogre twice the player's height), because artgen's calibration found self-scores run high and every asset tends to fill its frame.
- **Approval:** only the owner approves, by batch, with `/artgen-approve` in Claude Code or in the image tools' Asset Review. Unapproved drafts never ship.
- **Changing the direction** later re-renders every asset from the new direction (`/artgen-restyle`), then goes back through approval.

## Asset list

About 160 assets, in four batches (decision D9).

| Batch | Group | Assets | States and animation |
| --- | --- | --- | --- |
| 1 | Terrain | Floor (4 variants), wall (full and cap), door, stairs up and down, shallow and deep water, lava, teleporter, debris: about 10, recoloured for the 13 themes | Door: closed, open, locked, sealed, broken; liquids may loop |
| 2 | Player | One per class, 20, on shared bodies so proportions match | Idle, walk, attack, hurt; 2 facings mirrored |
| 2 | Monster families | One per glyph letter, 35, recoloured per row | Idle, walk, attack |
| 2 | People | Rival, trader, bandit, hermit, captive | Idle, walk |
| 3 | Features | Chest, sack, pottery, weapon rack, fountain, altar, sarcophagus, rune, sign and graffiti, lever, Spirit Totem, found traps: about 15 | Their states |
| 3 | Floor items | One per glyph class (coins, gems, jewelry, potion, ring, rod or staff or wand, weapon, armour, clothing, book, key, ammunition, quest item): about 13 |  |
| 3 | Effects and icons | Hit, miss, projectiles, bolt, burst, frost, push, aura, die lost, alert, and the 8 status icons and Shield: about 20 | One-shot or loop |
| 4 | Bosses | Unique sprites for the 43 bosses, large size, and the level 100 set piece | Idle, walk, attack |

## Tests

- **Draw list:** the renderer first builds a list of draws (asset, frame, screen position, layer, tint), then paints it. Unit tests check the list without pixels: projection, depth order, the cutaway rule, the three visibility states, markers, and the fallback chain.
- **Scene model:** both displays read one per-cell scene description; its tests run once and serve both.
- **Text display unchanged:** the glyph golden (`e2e/glyph-masks.json`) and every existing UI test pass.
- **Browser smoke:** in Chromium, Firefox and WebKit, the isometric display draws a non-empty view, switches back and forth with the text display, shows an overlay over it, and shows the targeting cursor.
- **Art checks:** artgen's conformance checks and the content check of sprite ids (Spec 08, Addendum B) run in CI.

## Clarification (task 6.1, proposed and approved October 12, 2026)

The asset list leaves four points of naming and size open. Proposed as built in `tools/art-briefs.ts`, which writes `art/briefs.yaml` from the tables:

- **Family ids keep upper and lower case apart:** artgen ids are lower case, and both `h` (men and dwarves) and `H` (many-headed beasts) are families, so a lower case letter's family is `family-h` and an upper case letter's is `family-h-cap`. Floor items use their glyph class: `family-potion`, `family-coins`, `family-quest-item` (Spec 08, Addendum B, fallback step 2).
- **Other ids by group:** `terrain-<piece>`, `class-<class id>`, `npc-<role>`, `feature-<fixture>`, `fx-<effect>`, `icon-<status>`, `boss-<boss id>` and `setpiece-abyssal-throne`, with content ids' underscores written as hyphens.
- **The size table** gives each brief a real-world height against the player's 1.8 m: a rat 0.25 m, a goblin 1.1 m, an ogre 3.6 m (twice the player), a giant 4.5 m, a dragon 4 m. A boss is drawn bigger than its family: see the clarification of task 6.9.
- **Effects carry no height:** they are sized by what they show (a cell, an area), not by a real-world height.

## Clarification (task 6.3, proposed and approved October 12, 2026)

The spec leaves three points open for drawing the view with no art. Proposed as built in `src/ui/iso-view.ts` and `src/ui/iso-paint.ts`:

- **Terrain with no art:** a glyph card cannot show a wall's height or the cutaway, so terrain has its own fallback. Floors, stairs and liquids draw as flat diamonds in a dark shade of their colour (35%, so floors stay low in contrast) with their glyph on top; walls draw as plain blocks shaded from their colour (top face full, side faces darker), 24 px high or a 4 px cap; doors draw the same way in a darker shade with their glyph (closed or open) on top. Everything else (found traps, features, items, creatures and people) draws as the glyph card: an 11 x 18 px dark card whose bottom edge stands 2 px below the cell's centre.
- **The near corner:** a wall is also cut low when the cell directly north-west of it is open and known, so the near corner of a room is cut as its near walls are; otherwise it stands full height over the room's nearest floor. "Open" means any known cell that is not a wall or a door.
- **Status icons** have no glyph, so with no art they are listed in the draw list but draw nothing, until their art is approved in batch 3 (task 6.7).

## Clarification (task 6.4, proposed and approved October 12, 2026)

The spec leaves six points of the display flag and the shell open. Approved as built in `src/ui/display.ts`, `src/ui/shell.ts`, `src/ui/iso-view.ts` and `src/ui/iso-paint.ts`:

- **The display row** is the fifth row of the game menu, after "Import save from a file" and before "Quit without saving": "Display: Text" or "Display: Isometric". Enter switches it and the menu stays open with the new name, over the picture as it now is, as the title's time row starts nothing.
- **`?display=` presets the display for that page load only and is not remembered,** as `?time=` is (Spec 01, clarification of task 5.6): it outranks the choice kept in local storage and leaves it as it was. Switching in the game menu is remembered.
- **Colours of the cursors:** the spec names a targeting colour and a look colour but sets neither. The targeting colour is the text display's line of fire, #E8C040: the selected target's diamond outline (full), the line of fire as quarter-size diamonds at 50%, an area footprint as diamonds at 30%, and a one-pixel frame around each creature's sprite or card inside the footprint. The look colour is white (#FFFFFF), so look and targeting read apart. Blink's and Decoy's cell choice tints the reachable cells as a footprint and outlines the cursor in the targeting colour, at 50% on a cell it cannot choose. Footprints and the line of fire lie on the floor, under walls and creatures; the outlines and frames are drawn over everything.
- **Look's cursor stays on screen:** the text display keeps it within the main view; the isometric view is not a rectangle of cells, so a key that would move it to a cell whose centre is outside the view area, or in the look row, does nothing.
- **The compass** is a 12 px arrow along a diamond's edge (two pixels across for each pixel up), in the label grey (#8A8A8A), with an N past its tip, 28 px in from the view area's right edge and 26 px down. It dims with the picture.
- **No packs yet:** no art is approved before batch 1 (task 6.5), so there is nothing to load: the isometric display draws with the glyph fallback alone, and pack loading, with its message on failure, arrives with the first approved art.

## Clarification (task 6.5, approved October 12, 2026)

The spec says each theme draws the shared terrain "recoloured from its palette" but not how, and leaves a near door's cut and the art's frame sizes open. Approved by the owner (the recolour rule and door caps, and the wider per-kind colour limits) and built in `tools/art-briefs.ts`, `src/ui/art/terrain-recolour.ts` and `src/ui/art/iso-art.ts`:

- **Theme recolour:** each terrain asset is drawn from fixed ramps of the art direction, each standing for one theme palette token: floor dirt (floor); wall stone (wall); door stone (wall) and wood (door); stairs stone (stairs) and dirt (floor); shallow water grass (shallow water) and dirt (floor); deep water grass (deep water); lava accent and glow (lava); teleporter stone (wall), accent and glow (the theme's accent); debris stone (wall). The step of each ramp an asset covers most (its main colour: a floor's flags, a pool's water) becomes the token's colour exactly, as the text display draws it; the ramp's other steps keep their lightness offset from it (in OKLab) and take the token's hue and chroma, kept in gamut. The outline and ramps no token names (a door's iron, its wax seal) are drawn as they are. Remembered cells draw the result at half brightness, the outline too.
- **Door caps:** a near door is cut to a 4 px cap like a near wall. The door has a `-cap` state for each of its five states (`closed-cap`, `open-cap`, `locked-cap`, `sealed-cap`, `broken-cap`), its state still readable on the cap's top.
- **Frames and placement:** walls and doors are 32 x 40 frames, stairs up 32 x 32, the teleporter and debris 32 x 32 props, floors, stairs down and liquids 32 x 16 tiles. In every terrain frame the cell's 32 x 16 diamond is the frame's bottom 16 rows, centred, so the frame is drawn at (x − w/2, y + 8 − h) from the cell's centre and anything taller stands above the cell. A rising stair stands on the floor as debris and the teleporter do: the floor's art is drawn under it, and its own frame leaves the diamond clear.
- **Floor variants:** a floor cell's variant (of 4) comes from a hash of its position whose high bits are used, so the variants fall in no grid.
- **Colour limits:** the art direction's per-kind colour limits let tiles use the wood, metal, accent and glow ramps as well as dirt, grass and stone (21 colours), and props the glow ramp (18 colours), for the door, lava and teleporter. No colour of the direction changed.
- **Loading:** the pack is `public/art/main/pack.json`, loaded under Vite's base path the first time the isometric display is chosen. Until it arrives the text display stays; if it fails, the log says "The isometric art could not be loaded (reason), so the map stays in text.", the display goes back to text, and choosing isometric again tries again. Liquids and the teleporter draw their first frame until animation (task 6.8).

## Clarification (task 6.6, proposed and approved October 12, 2026)

The spec says creatures face "the direction of their last step" with two facings drawn and two mirrored, and that families are "recoloured with its colour token", but not which drawing serves which direction, how a family sprite is recoloured, where a sprite stands, or how long its frames last. Approved by the owner for batch 2 (players, monster families, people) and built in `src/ui/iso-view.ts`, `src/ui/art/iso-art.ts` and `src/ui/art/sprite-recolour.ts`:

- **Facings:** the art draws two facings and mirrors them. A step toward the viewer's lower left (map south) shows the front drawing; map east is the front drawing mirrored; map west (toward the upper left) shows the back drawing; map north is the back drawing mirrored. A diagonal direction takes its larger part, the vertical one on a tie (a step south-east faces south).
- **Who faces where until task 6.8:** the player faces their last move or attack (the game already keeps it). Until task 6.8 tracks every creature's last step, creatures, allies and people face the player, so their fronts show.
- **Family recolour:** each family sprite is drawn with one direction ramp for its body (named in its source as `recolour`, for example a goblin's skin, a wolf's grass). That ramp's most-used step becomes the row's colour token exactly, and its other steps keep their lightness offset, by the same rule as the theme recolour of task 6.5. The outline and every other ramp (eyes, teeth, a weapon's steel) are drawn as they are. A class or person sprite, and a row with its own sprite, is not recoloured.
- **Placement:** every player, creature and person frame carries a `ground` anchor, the point between the feet where it stands; the game draws it on the cell's centre. Rings and status icons stay where task 6.4 put them.
- **Frames:** players, people and most families use the 32 x 40 character frame; the 14 families that outgrow it (A eye tyrant, C golem, D dragon, E elemental, F stalker, G giant, H hydra, K death knight, O ogre, P pit fiend, T troll, W wraith, j cube, n bone naga) use the 64 x 80 large frame. Each is drawn to its height in the size table at 16 px a metre, so a rat stays small in its frame. Frame lengths: idle 2 frames of 600 ms, walk 4 of 120 ms, attack 4 frames of 80, 40, 120 (the held hit) and 60 ms, hurt 2 of 100 ms. Until task 6.8 the map draws idle's first frame.
- **Colour limits:** creature art has no metal ramp in the art direction, so a creature's steel (a knight's sword, a golem's plates) is drawn in the cloth ramp. No colour of the direction changes.

## Clarification (art workflow before task 6.7, proposed and approved October 18, 2026)

The review of batches 1 and 2 found that each batch hit a per-kind colour limit partway through (rubble with no dirt, a sack and a cloak with no cloth, a golem's iron and a fire creature's glow drawn in cloth). Approved by the owner before batch 3 (all six workflow changes), and recorded in `art/direction.json` and `docs/15-art-workflow.md`:

- **Colour limits:** props may also use the cloth and dirt ramps, and creatures the metal, stone and glow ramps. No colour of the direction changes, and no approved asset changes; the direction keeps its version.
- **Body rigs:** briefs for non-humanoid families and their bosses name an artgen body rig (quadruped, serpent, flyer or large), as listed in `tools/art-briefs.ts`. Frames, anchors and placement stay as task 6.6 set them.

## Clarification (task 6.7, proposed October 22 and approved October 23, 2026)

The spec lists batch 3's features, floor items, effects and icons, but not which state names the art carries, where a mark on a wall is drawn, how big a status icon is, or which colours a cold effect may use. Approved by the owner (all four points) and built in `tools/art-briefs.ts` and `src/ui/iso-view.ts`:

- **Feature states are the game's own:** each feature's art carries the states the scene model names (as the look description words them), so the draw list needs no table between them. A chest, a sack and a weapon rack are closed, open (searched, something left) or looted; pottery is closed or smashed; a sarcophagus closed or open; a fountain flowing or dry; an altar idle or offered; a floor rune dormant or spent; a lever up or pulled; a found trap is drawn only while armed. The totem has one state.
- **Marks on a wall** (a sign, graffiti, a rune carved in a wall; Spec 06 puts every lore mark on a wall cell) are drawn over the wall block in the feature layer, in a 32 x 40 frame placed as the wall is: on the wall's lower-left face when the cell to its map south is open, else on its lower-right face, and on the top of the cap when the wall is cut. Signs and graffiti share `feature-sign`; a wall rune is its own asset, `feature-wall-rune`, with a spent state for each face. (Until now a rune on a wall was drawn in the floor-mark layer, under its own wall, and could not be seen.)
- **Status icons** are 9 x 9 frames, drawn 10 px apart where task 6.4 placed them.
- **Features, floor items and icons are drawn as they are,** not recoloured: only terrain takes the theme and only family sprites take a row's colour.
- **Cold effects:** effects may use the art direction's cloth ramp (its pale and dark blues) as well as accent and glow, up to 9 colours, so the frost shards read cold rather than orange. No colour of the direction changes, and no approved asset changes.
- **Gold** (approved by the owner on October 24, 2026): coins must read as gold, and the art direction mapped gold to the red-orange accent ramp, which the lineup keeps for magic and lights. The direction gains a three-step gold ramp, the gold material maps to it, and props may use it (21 colours; the palette holds 35). No other colour changes and no approved asset uses it, so the direction keeps its version.
- **Effects are drawn, approved and exported in this batch** and first shown in the game by task 6.8 (Animation and events).

## Clarification (task 6.8, proposed and approved November 13, 2026)

The spec lists the display events, the turn-mode times and the effects, but not how the events reach the UI in real time, the order they play in, which sprite frames and effects each one uses, what draws while four effects are still on the redo list, how a creature's last step is remembered, or when the map redraws for looping art. Approved by the owner and built in `src/game/display.ts`, `src/ui/iso-anim.ts`, `src/ui/iso-view.ts` and `src/ui/shell.ts`:

- **Where the events come from.** The Game keeps a display event list beside the state, never in it: the display takes the events since it last asked after every action and every real-time tick: in turn mode marked as the player's action or the creatures' round that followed, in real time stamped with their tick and, for a step, the mover's interval. Rules are unchanged. Events are kept only for cells the player can see at that moment (a step counts when either end is seen); the text display ignores them.
- **The events:** `step` (who, from, to), `attack` (who, at whom, melee or ranged, hit or miss, the line of fire for ranged), `spell` (caster, spell, the cells it touched, its effect), `die-lost` (whose), `status` (whose, which), `death` (who, where, with its sprite), `alert` (who), `door` (cell, new state), `fall` and `teleport` (the player arriving).
- **Order in turn mode.** The player's events play first, together; the creatures' events of that round start when the player's end, all together. A step slides 100 ms, an attack lunges 120 ms (the attacker moves 6 px toward the target and back, playing its attack frames scaled to 120 ms), an effect lasts at most 300 ms. A key press finishes every running animation at once and then acts, as the spec says.
- **Real time.** Each event starts in the frame its tick is drawn. A step slides over the mover's interval (5, 10 or 20 ticks; the player's cooldown); an attack plays its full attack frames (300 ms) and lunges over the first 120 ms; effects are the same as in turn mode. The camera follows the player's drawn position in both modes, so it slides with the player's step.
- **Sprite frames.** A sprite plays walk while it slides, attack while it lunges, hurt for 200 ms when it takes a hit (a sprite with no hurt, walk or attack frames plays idle), and loops idle otherwise. A death leaves the dying sprite on its cell, fading out over 300 ms.
- **Facing.** The display remembers the direction of each creature's last step or attack, by its id, for the level visit (not saved). A creature it has seen do neither faces the player, as now. The player still faces their last move or attack.
- **Which effect for each event:** a melee hit, fx-hit on the target; a miss, fx-miss; a ranged attack, fx-arrow flying along the line of fire at 10 cells a second (at least 60 ms, at most 300 ms), then the hit or miss; a target spell, fx-bolt flying the same way (a die it takes shows as a die lost); an area spell, fx-burst on every cell of its footprint; Thunderclap and every `push` spell, fx-push; a self spell, fx-aura on the caster; a die lost, fx-die-lost dropping 12 px from the head; a creature becoming alert, fx-alert ("!") above its head for 300 ms. Blizzard and Frost Nova show fx-frost in place of fx-burst: the spell table gains an optional `fx` key (Spec 08) naming the effect a row shows, set to `frost` on those two, so the choice is data.
- **Effects without art yet** (fx-miss, fx-bolt, fx-push and fx-die-lost are on the redo list): each draws as a CP437 glyph in the effect's place, with no card, for the same time: miss `∙` (250), bolt `*` (42), push `)` (41), die lost `■` (254), in white. With no art loaded at all, the others draw the same way: hit and burst `☼`, arrow `•`, frost `♦`, aura `○`, alert `!`. The real art replaces a glyph on export with no code change.
- **No animation for:** a door (it switches state, as now), a status gained (its icon appears, as now), and a fall or teleport (the new level draws at once; the player's sprite plays fx-aura on arrival from a teleport).
- **Looping art and redraw.** Liquids, the teleporter and idle loops play their pack frames (8 frames a second for terrain, idle's 600 ms). In turn mode the map redraws only when a frame changes or an event runs, so a still screen costs a few redraws a second; this counts as "while animations run".
- **Pauses and switches.** An overlay or a real-time pause freezes running animations where they are (in turn mode a key press that opens an overlay first finishes them, as any key does). Switching to text or a level change drops them. Nothing in the game changes.

## Clarification (task 6.9, proposed and approved November 13, 2026; boss sizes measured against the drawn player, approved the same day)

- **Boss height.** A boss is drawn from 1 to 4 times the player as drawn on screen. The approved class sprites stand about 37 px tall (the player's 1.8 m at 16 px a metre would be 29 px), so a boss stands from 37 px to 148 px. Its multiple rises evenly through the bosses in the content table's depth order, from 0.8x for the shallowest boss to 4x for the deepest. No boss is drawn under 1x, or under its own family's height against the player's 1.8 m. Over the 43 bosses the average is 2.5x. The range runs from Varn Ironmouth at 1x (37 px) to The Seat Itself at 4x (148 px). The brief's height is that size in metres at the direction's 16 px a metre (Varn 2.4 m, The Seat Itself 9.3 m), rounded to 0.1 m, so the conformance gate checks it. `tools/art-briefs.ts` (`bossTimes`, `bossHeight`) writes them into `art/briefs.yaml`.
- **Boss frames.** A boss up to 74 px uses the 64 x 80 large frame (13 bosses), up to 116 px a 96 x 128 frame (18), and the 12 tallest a 128 x 160 frame, each leaving headroom for the attack. They stand on the cell's centre by their ground anchor, like every sprite, so the tallest cover the cells behind them. Frames, states and durations are otherwise as task 6.6 set them.
- **Boss sprites** (approved November 19, 2026). A boss is drawn by its own sprite, `boss-<boss id>`, before its family's, which stays the fallback. The display finds the boss row from the level's placed bosses by the boss's name, since every boss row has its own name.
- **The Abyssal Throne** (approved November 19, 2026). On the level 100 set piece the isometric display draws `setpiece-abyssal-throne` on the throne room's middle row, one cell from its far wall, behind where the final boss starts. It is picture only: the cell stays floor, no rule changes, the text map is unchanged, and with no art nothing is drawn there. A level 100 built by an older generator or by the fallback has no throne.

## Clarification (task 6.10, proposed and approved November 20, 2026)

The frame budget and the smoke test leave three points open. Proposed as built:

- **The first frame.** The budget holds for every frame after a level's first. The first frame on a level (or after the art loads, or with a new theme) cuts and recolours each frame of art it draws, once, and takes longer: about 100 ms in Chromium. It is timed and reported on its own, not held to 16 ms. Later frames cut only an animation frame not drawn before.
- **The 16 ms limit on the build machine** (approved November 20, 2026). "Never over 16 ms" is checked as 99 frames in 100 under 16 ms, with the average still under 8 ms: the shared CI runner pauses a browser engine now and then for reasons that are not the drawing (one WebKit frame of 300 reached 17 ms while 99 in 100 took 10 ms or less).
- **How it is measured.** A large level (140 x 60) with every cell in the picture that sight could ever show explored and visible (each open cell and each wall beside one; solid rock is never seen), and 80 creatures of the monster table on the floor cells nearest the player, so each family's sprite and colour is drawn. Each frame builds the draw list and paints the picture as the game does, with the real art pack and the compass, one frame to an animation frame, the animation clock 50 ms on from the last so idle and liquid loops turn over; 30 frames warm up, then 300 are measured. The build machine is the CI runner, in each of the three engines.
- **Where the targeting cursor is checked.** Aiming needs a creature in sight, which a fresh level may not have, so that part runs on the check harness's page of the whole game (it reads `?display=` and `?time=` as the built page does), with a goblin put in sight, in both time modes. The rest of the smoke test, and the pack loading on the sub-path, run on the built page.

## Clarification (art redo, approved November 20, 2026)

- **Gold on bosses.** Boss sprites may use the art direction's gold ramp (added for props on October 24, 2026), so a boss named for gold, such as The Gilded Wyrm, can read as gilded. Family sprites may not: a family takes its row's colour on its body ramp, and gold would compete with it. No colour of the direction changes and no approved asset changes. artgen sets colour limits per kind and a boss is a creature, so the direction's creature limits gain gold, and `tools/art-briefs.ts` says in every family brief that it uses no gold.

## Clarification (art redo of the missing and below-bar assets, approved December 9, 2026)

- **Line check for carved runes and 9 x 9 icons.** artgen's line check wants 85% of a sprite's edge pixels in the outline colour. A rune carved in a floor or wall and a 9 x 9 status icon cannot meet that and still read, so these briefs (`feature-rune`, `feature-wall-rune` and the five `icon-*` briefs) carry `review.lineMin: 0.65`. Every other asset keeps 0.85. artgen 0.15 reads no such setting, so the vendored `tools/artgen/artgen.js` has a one-line local patch (`review.lineMin` on a brief, or `review.lineMinByKind` in the config, feed the check's threshold) to be filed upstream.
- **Venom green.** The direction gains a three-step `venom` ramp (`#c9e69a`, `#4f9a3a`, `#1e4a24`), a `venom` material, and `maxColors` 38 (was 35). Status icons may use it, so the poisoned icon can read as poison. No approved asset uses it, so the direction keeps its version.
- **Stone for effects, icon colour limits.** Effects may also use the stone ramp (up to 12 colours, was 9), so the miss dust can read as dust, and `ui-icon` gets colour limits of its own (accent, glow, cloth, metal, venom, skin, leather, stone, gold; 21 colours). No approved asset changes.

## Clarification (art redo, wave 4, approved December 9, 2026)

- **The wraith's height.** The wraith family (glyph W) is drawn 2.7 m tall, not 2.0 m: both blind reviewers found the 2 m wraith small, and a 2 m height capped it at 36 px. It stays in the 64 x 80 large frame. Every other family height is unchanged.

## Acceptance criteria

- [ ] With no art loaded, every cell and thing the text display shows is drawn, by the glyph fallback where nothing better exists.
- [ ] Cells project as set out above, and the player's sight is on screen in every direction.
- [ ] Nearer things cover farther ones, and the near walls of a room draw as low caps wherever the player stands.
- [ ] Unseen, remembered and visible cells draw in their three styles; remembered cells show no creatures or loose items.
- [ ] Creatures face their last step, allies and NPCs show their rings, and statuses show as icons.
- [ ] Every overlay opens over the dimmed picture; targeting, area footprints and the look cursor draw as diamonds; both work with the same keys as the text display.
- [ ] In turn mode no key press waits for an animation; in real time movement is continuous.
- [ ] Switching display mid-run changes nothing in the game state.
- [ ] The frame budget holds on a large crowded level.
- [ ] Every shipped asset is approved by the owner, and the content check passes.
- [ ] The browser smoke test passes in current Chrome, Firefox and Safari on desktop.

## Open questions

- [x] **Spec approved** (October 11, 2026), with decisions D6 to D10 of Intake Addendum B as recommended.
- [x] **Wall height and lighting** are left to the art direction (task 6.1): 24 px walls and no dynamic light at first, approved as recommended.
