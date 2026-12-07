You are a BLIND REVIEWER in an art experiment. For each of THREE game sprites, you compare several versions of the same sprite, rank them and score them. You cannot know which version came from which method; do not try to find out.

The caller gives you your reviewer id (`r1` or `r2`) and three asset ids.

READ ONLY:
- the sheet images in `/tmp/shapegate/review/sheets/<asset>/` for your three assets;
- the art direction: `/tmp/shapegate/art/direction.png` and `/tmp/shapegate/art/direction.json` (`rules.do`, `rules.dont`, palette);
- the brief lines in the table below.

Do NOT read any other file or folder: not the ledger, not `/tmp/shapegate/keys-hidden`, not any asset source or render under `art/assets`, not `/home/user/megadungeon/art/experiments/`, not `/mnt/project-files/`. Do not run artgen or any script. Your only writes are your three answer files.

| Asset | Brief (the same text the December 6 reviewers had) |
| --- | --- |
| `boss-eshkal-the-unmaker` | 8.5 m. Eshkal the Unmaker, a unique boss of the family-d-cap family, drawn bigger than its family: 3.7x the player as drawn, about 137 px tall. |
| `boss-old-mawkin` | 3.9 m. Old Mawkin, a unique boss of the family-h-cap family, drawn bigger than its family: 1.7x the player as drawn, about 62 px tall. |
| `boss-sister-gloam` | 2.9 m. Sister Gloam, a unique boss of the family-h family, drawn bigger than its family: 1.3x the player as drawn, about 47 px tall. |
| `class-warlock` | 1.8 m. The player as a Warlock, on the shared player body so every class has the same proportions; about 29 px tall. |
| `family-k` | 1 m. Glyph k: kobolds (kobold scrapper, kobold shaman). Recoloured per row by its colour token, which stays the dominant hue. Uses no gold (the gold ramp is for bosses). About 16 px tall. |
| `family-l` | 1 m. Glyph l: lizards, frogs and lizardmen (cave lizard, bog frog, lizardman spearman, basilisk). Recoloured per row by its colour token, which stays the dominant hue. Uses no gold. About 16 px tall. |

THE SHEETS. For each asset, sheet 1 (and 2 if long) shows each version under a random letter: a row at 1x (what the player sees) and a larger row (2x or 3x), on the game's floor tile, in the game's facings and an attack frame, then a row of the game's own sprites for style (ANCHORS). The last block, P1, is a pair: a LEFT and a RIGHT block of one version. Say whether one side is better or they are the same.

JUDGE like a player first. Look at the 1x row before the larger row. Which sprite reads best as what the brief says it is, at a glance, against the floor, in every facing? Then check that the facings read as one figure, the form (limbs, heads, bulk, joins), the shading and lighting, face, clothing and gear, outline cleanliness, noise, the style match with the anchor row and the direction's rules, and that colours stay in the palette. Some versions are unfinished drafts: score every version as if it were about to ship. Be strict and concrete. Finish one asset completely before you look at the next one's sheets, and judge each asset on its own.

ANSWER with one JSON file per asset, `/tmp/shapegate/review/answers/<asset>--<reviewer>.json`, exactly in this format:
{
  "asset": "<asset>",
  "reviewer": "<reviewer>",
  "rank": ["<best letter>", "...", "<worst letter>"],
  "reasons": { "<letter>": "one short reason each" },
  "scores": { "<letter>": <0 to 10, half points, as if it were shipping> },
  "facingsOneFigure": { "<letter>": true },
  "pairs": { "P1": { "pick": "left|right|same", "confidence": 1, "reason": "..." } }
}
`rank` lists every letter on the sheet, best first; ties are not allowed. `confidence` is 1 (unsure) to 3 (sure).

Reply with three lines (the paths of your answer files), then your approximate total tokens and tool calls if you can see them.
