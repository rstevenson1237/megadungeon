// terrain-water-shallow base.v5 (u1) — from base.v3, the version the user saw (with finish.v1). One change, per the
// user's note (Robert, 2026-11-21, art redo wave 3): start again from the water texture approach, with lighter,
// clearer ripples so shallow reads apart from deep at 1x on every theme. Kept from the water recipe: wave bands
// running across the tile, periodic in the tile's (u, v) so diamonds tile; dropped: its per-pixel noise. Now:
//  - the body is one flat, clear step (grass mid, the dominant step the theme's shallow-water token replaces), the
//    pale bed seen through calm water; deep water keeps the darker step;
//  - ripples are a few lit 1-px arcs (grass light), each with a 1-px caustic shadow on the bed below it (grass dark),
//    on the tile lattice so they continue across seams; each arc is born small, opens, drifts 1 px a frame and fades,
//    staggered so 2-3 marks show in every frame and the 4-frame loop closes with no jump;
//  - two small pebbles on the bed (dirt, the floor token) at off-grid spots, still in every frame, lit on top.
// Same 32 x 16 diamond, frame and placement as base.v3. Colours are ramp steps from ctx.dir (R11).
export const meta = { brief: 'terrain-water-shallow', pass: 'u1', notes: 'restart from the water texture idea: flat clear grass-mid body, a few lit 1-px ripple arcs with caustic shadows, 2 small pebbles' };

// ripple arcs in tile space: [u, v, phase]; phase staggers the 4-step life (0 small, 1 open, 2 open + drift, 3 fading)
const ARCS = [
  [0.18, 0.30, 0],
  [0.62, 0.20, 1],
  [0.45, 0.72, 2],
];
// pebbles on the bed: [u, v, width]
const PEBBLES = [
  [0.30, 0.48, 3],
  [0.86, 0.38, 2],
];

export function render(ctx) {
  const { pal } = ctx.dir, [w, h] = ctx.size, g = new ctx.lib.Grid(w, h);
  const water = pal.grass, dirt = pal.dirt, wd = water.length - 1, dd = dirt.length - 1;
  const top = h - 16, hw = w / 2;
  const LIT = water[0], BODY = water[Math.min(1, wd)], SHADE = water[wd];
  // the diamond: per-pixel (u, v), as base.v3
  const inside = (x, y) => {
    if (x < 0 || y < top || x >= w || y >= h) return false;
    const sx = x + 0.5 - hw, sy = y + 0.5 - top;
    const u = sx / w + sy / 16, v = sy / 16 - sx / w;
    return u >= 0 && v >= 0 && u < 1 && v < 1;
  };
  for (let y = top; y < h; y++) for (let x = 0; x < w; x++) if (inside(x, y)) g.set(x, y, BODY);
  // tile space to screen (the diamond's top corner at (hw, top))
  const toScreen = (u, v) => [Math.round(hw + (u - v) * hw), Math.round(top + (u + v) * 8)];
  // every lattice copy of a mark, so marks cut by the diamond's edge carry on in the neighbouring tile
  const put = (pts, c, guard) => {
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const ox = (i - j) * hw, oy = (i + j) * 8;
      for (const [x, y] of pts) {
        const X = x + ox, Y = y + oy;
        if (!inside(X, Y)) continue;
        if (guard && !guard(X, Y)) continue;
        g.set(X, Y, c);
      }
    }
  };
  // pebbles: a small slanted lozenge, light top row, mid lower row (no dark step: they sit under clear water)
  const pebble = new Set();
  for (const [u, v, pw] of PEBBLES) {
    const [cx, cy] = toScreen(u, v), x0 = cx - (pw >> 1);
    const topRow = [], low = [];
    for (let k = 0; k < pw; k++) topRow.push([x0 + k, cy]);
    for (let k = 0; k < pw; k++) low.push([x0 + k + 1, cy + 1]);
    put(topRow, dirt[0]);
    put(low, dirt[Math.min(1, dd)]);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++)
      for (const [x, y] of [...topRow, ...low]) pebble.add(`${x + (i - j) * hw},${y + (i + j) * 8}`);
  }
  const clear = (x, y) => !pebble.has(`${x},${y}`);
  // ripple arcs: a 1-px crest bowed up at its middle, its ends one row lower; the caustic shadow two rows below
  const f = (ctx.frame ?? Math.round(ctx.t * 4)) % 4;
  for (const [u, v, ph] of ARCS) {
    const life = (f + ph) % 4;
    const [cx0, cy] = toScreen(u, v);
    const cx = cx0 + [0, 0, 1, 2][life];
    let crest, ends, shadow;
    if (life === 0) { crest = [[cx, cy], [cx + 1, cy]]; ends = []; shadow = []; }
    else if (life === 3) { crest = []; ends = [[cx - 1, cy + 1], [cx, cy + 1], [cx + 2, cy + 1], [cx + 3, cy + 1]]; shadow = []; }
    else {
      crest = [[cx - 1, cy], [cx, cy], [cx + 1, cy], [cx + 2, cy]];
      ends = [[cx - 2, cy + 1], [cx + 3, cy + 1]];
      shadow = [[cx, cy + 2], [cx + 1, cy + 2]];
    }
    put(shadow, SHADE, clear);
    put(crest, LIT, clear);
    put(ends, LIT, clear);
  }
  return g;
}
