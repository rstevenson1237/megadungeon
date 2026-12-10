// icon-poisoned base.v6 — bold venom droplet with highlight and dark outline, transparent ground.
export const meta = { brief: 'icon-poisoned', pass: 'u', notes: 'bold venom droplet with highlight and dark outline, transparent ground.', mirror: false };

const KEY = { g: 'venom.1', h: 'venom.0', d: 'venom.2' };
const ROWS = [
  '....o....',
  '...ogo...',
  '..ogggo..',
  '.oghgggo.',
  '.oghggdo.',
  '.ogggddo.',
  '..oggdo..',
  '...ooo...',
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
