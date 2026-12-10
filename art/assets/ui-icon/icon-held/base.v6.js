// icon-held base.v6 — two metal rings joined by a short chain.
export const meta = { brief: 'icon-held', pass: 'u', notes: 'two metal rings joined by a short chain.', mirror: false };

const KEY = { a: 'metal.0', b: 'metal.1' };
const ROWS = [
  '.........',
  'oooo.oooo',
  'oaaaooaao',
  'oaoobbooa',
  'oaoo.aooa',
  'oaoobbooa',
  'oaaaooaao',
  'oooo.oooo',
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
