// icon-hasted base.v5 — a bold gold lightning bolt (speed) replaces the boot; built from fill spans, outlined by script.
export const meta = { brief: 'icon-hasted', pass: 'u', notes: 'status icon: bold gold lightning bolt', mirror: false };

const SPANS = { 1: [4, 7], 2: [3, 6], 3: [2, 5], 4: [1, 7], 5: [3, 6], 6: [3, 5], 7: [2, 4] };

export function render(ctx) {
  const { Grid } = ctx.lib, [w, h] = ctx.size, g = new Grid(w, h), pal = ctx.dir.pal;
  const fill = new Set();
  for (const y in SPANS) for (let x = SPANS[y][0]; x <= SPANS[y][1]; x++) fill.add(x + ',' + y);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (fill.has(x + ',' + y)) continue;
    let n = false;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (fill.has((x + dx) + ',' + (y + dy))) n = true;
    if (n) g.set(x, y, ctx.dir.outline);
  }
  for (const k of fill) { const [x, y] = k.split(',').map(Number); g.set(x, y, pal.gold[x < 4 ? 0 : 1]); }
  return g;
}
