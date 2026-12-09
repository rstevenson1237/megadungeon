// icon-asleep base.v5 — from v4: z shrunk to 3x3 on a small plate, lid widened to the full width with three lashes.
export const meta = { brief: 'icon-asleep', pass: 'u', notes: 'from v4: z shrunk to 3x3 on a small plate, lid widened to the full width with three lashes.', mirror: false };

const KEY = { b: 'glow.0', a: 'glow.1', z: 'accent.0' };
const ROWS = [
  '....ozzzo',
  '.....oozo',
  '....ozzzo',
  '.o..oo.oo',
  'o.o.o.o.o',
  'obbooobbo',
  'obabbbabo',
  '.ooooooo.',
  '.........',
];

export function render(ctx) {
  const { Grid } = ctx.lib, [w, h] = ctx.size, g = new Grid(w, h), pal = ctx.dir.pal;
  const colour = t => { const [r, i] = t.split('.'); return pal[r][+i]; };
  for (let y = 0; y < ROWS.length; y++)
    for (let x = 0; x < ROWS[y].length; x++) {
      const c = ROWS[y][x];
      if (c === '.') continue;
      g.set(x, y, c === 'o' ? ctx.dir.outline : colour(KEY[c]));
    }
  return g;
}
