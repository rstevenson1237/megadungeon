// icon-slowed base.v6 — side-on snail, round spiral shell, foot, one antenna, no box.
export const meta = { brief: 'icon-slowed', pass: 'u', notes: 'side-on snail, round spiral shell, foot, one antenna, no box.', mirror: false };

const KEY = { b: 'skin.1', a: 'skin.0', f: 'stone.0', e: 'stone.1' };
const ROWS = [
  '.......o.',
  '..ooo..o.',
  '.obbbo.o.',
  'obaaabofo',
  'obabbbofo',
  'obbbbbofo',
  'ofeeeeeeo',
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
