// icon-asleep base.v6 — two staggered pale z on transparent ground.
export const meta = { brief: 'icon-asleep', pass: 'u', notes: 'two staggered pale z on transparent ground.', mirror: false };

const KEY = { z: 'glow.0', y: 'cloth.0' };
const ROWS = [
  '....ooooo',
  '....ozzzo',
  '....oozoo',
  '....ozzzo',
  'ooooooooo',
  'oyyyyyo..',
  'ooooyoo..',
  'oyyyyyo..',
  'ooooooo..',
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
