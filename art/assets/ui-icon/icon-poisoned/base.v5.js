// icon-poisoned base.v5 — from v3: venom drips in the new venom green ramp (venom.1 drips, venom.0 highlight).
export const meta = { brief: 'icon-poisoned', pass: 'u', notes: 'from v3: venom drips in the new venom green ramp (venom.1 drips, venom.0 highlight).', mirror: false };

const KEY = { b: 'skin.0', a: 'skin.1', g: 'venom.1', h: 'venom.0' };
const ROWS = [
  'oooo.....',
  'obbbo....',
  '.obbbo...',
  '..obbao..',
  '...obao..',
  '...oaooo.',
  '...ooogo.',
  '...oghgo.',
  '....o.o..',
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
