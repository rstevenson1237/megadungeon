// icon-held base.v5 — open chain link ring with a short steel bar through it.
export const meta = { brief: 'icon-held', pass: 'u', notes: 'open chain link ring with a short steel bar through it.', mirror: false };

const KEY = { a: 'metal.0', b: 'metal.1', c: 'metal.2' };
const ROWS = [
  '..ooooo..',
  '.oabbbco.',
  'obo...oco',
  'obo...oco',
  'oabbbbbco',
  'obo...oco',
  'obo...oco',
  '.obbbcco.',
  '..ooooo..',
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
