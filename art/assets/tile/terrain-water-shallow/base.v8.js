// base.v8 (Robert's final redo wave 3, new approach) - from base.v7, one change: the dark pool and the three bed stones are
// replaced by sandy dirt shallows at the rim. Two lumpy dirt patches (dirt mid, with a dirt-lightest core) sit astride the
// diamond's upper-right and upper-left edges on the tile lattice, so each continues in the neighbour and tiled water
// shows irregular sand banks, not stripes; the body is one flat grass-mid step and the 4-frame ripples are as v7.
// base.v7: the same source as base.v6, recorded under Robert's choice (2026-11-21 21:24 UTC: Robert chose 'Teleporter, stairs down, shallow' on the wave 3 card: ship base.v6).
// terrain-water-shallow base.v6 (u2) — from base.v5 (6.5), the wave 3 retry Robert approved. Kept: v5's light teal
// body (grass mid, the one most-used step the theme's shallow-water token replaces) and its lit 1-px ripple arcs that
// drift and loop. Changed, all named by the v5 reviews:
//  - the dark slate clusters (caustic shadows + dirt pebbles) are gone; in their place 3 small rounded bed stones on
//    the dirt ramp, each a lit top (dirt light) over a water-tinted lower half (grass dark), placed well inside the
//    diamond; a ripple's shadow, where it has one, is a single pixel one step below the water;
//  - no lattice copies of marks any more, so no stray pixels at the diamond's left, right and top-left edges;
//  - ripples vary in place and size across the 4 frames (each arc has its own spot, length, drift direction and life),
//    so a tiled field no longer shows a fixed dotted grid, and fewer lit pixels keep the value modest;
//  - a subtle two-step depth variation in the fill: one small, lumpy deeper pool (one step down) astride the tile's
//    upper-right edge, continuous across the seam, covering a small share of the tile.
// Same 32 x 16 diamond, frame and placement as base.v5. Colours are ramp steps from ctx.dir (R11).
export const meta = { brief: 'terrain-water-shallow', pass: 'u2', notes: 'v5 water + ripples kept; dark clusters -> 3 rounded bed stones (lit top, water-tinted lower half), no edge strays, ripples vary per frame, one small deeper pool across a seam' };

// ripple arcs in tile space: [u, v, length (crest px), drift px per frame (+right / -left), first visible frame, frames visible]
const ARCS = [
  [0.22, 0.30, 4,  1, 0, 3],
  [0.60, 0.22, 3, -1, 1, 3],
  [0.48, 0.66, 5,  1, 2, 3],
  [0.74, 0.56, 2, -1, 3, 2],
];
// bed stones: [u, v, width of the lit top]
const STONES = [
  [0.36, 0.40, 2],
  [0.70, 0.36, 3],
  [0.30, 0.74, 2],
];

export function render(ctx) {
  const { pal } = ctx.dir, [w, h] = ctx.size, g = new ctx.lib.Grid(w, h);
  const water = pal.grass, dirt = pal.dirt, wd = water.length - 1;
  const top = h - 16, hw = w / 2;
  const LIT = water[0], BODY = water[Math.min(1, wd)], DEEP = water[wd];
  const inside = (x, y) => {
    if (x < 0 || y < top || x >= w || y >= h) return false;
    const sx = x + 0.5 - hw, sy = y + 0.5 - top;
    const u = sx / w + sy / 16, v = sy / 16 - sx / w;
    return u >= 0 && v >= 0 && u < 1 && v < 1;
  };
  // a mark pixel only lands with a full ring of water round it, so nothing touches the diamond's rim
  const deep = (x, y) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => inside(x + a, y + b));
  const uv = (x, y) => {
    const sx = x + 0.5 - hw, sy = y + 0.5 - top;
    return [sx / w + sy / 16, sy / 16 - sx / w];
  };
  const sand = new Set();
  // body, with a thin wavy deeper band along u (periodic in u and v, so it runs on across seams)
  for (let y = top; y < h; y++) for (let x = 0; x < w; x++) if (inside(x, y)) {
    const [u, v] = uv(x, y);
    const lump = Math.sin(6 * u + 3 * v);
    const r1 = Math.hypot((u - 0.55) / 0.2, (v - Math.round(v)) / 0.13) - 0.18 * lump;
    const r2 = Math.hypot((u - Math.round(u)) / 0.13, (v - 0.35) / 0.2) - 0.18 * Math.sin(5 * v - 2 * u);
    const rr = Math.min(r1, r2);
    if (rr < 1.3) sand.add(`${x},${y}`);
    g.set(x, y, rr < 0.45 ? dirt[0] : rr < 1 ? dirt[1] : BODY);
  }
  const toScreen = (u, v) => [Math.round(hw + (u - v) * hw), Math.round(top + (u + v) * 8)];
  const taken = new Set();
  const put = (x, y, c) => { if (deep(x, y) && !sand.has(`${x},${y}`)) { g.set(x, y, c); taken.add(`${x},${y}`); } };
  // ripples: each arc is born short, opens to its length, drifts, and fades to its two ends before it vanishes
  const f = (ctx.frame ?? Math.round(ctx.t * 4)) % 4;
  for (const [u, v, len, dir, start, span] of ARCS) {
    const age = (f - start + 4) % 4;
    if (age >= span) continue;
    const [cx0, cy] = toScreen(u, v), cx = cx0 + dir * age;
    const last = age === span - 1 && span > 2;
    const n = age === 0 && span > 2 ? Math.max(1, len - 2) : len;
    const x0 = cx - (n >> 1);
    const free = (x, y) => !taken.has(`${x},${y}`);
    if (last) {
      // fading: only the two dropped ends remain
      for (const x of [x0 - 1, x0 + n]) if (free(x, cy + 1)) put(x, cy + 1, LIT);
      continue;
    }
    for (let k = 0; k < n; k++) if (free(x0 + k, cy)) put(x0 + k, cy, LIT);
    if (n >= 3) {
      for (const x of [x0 - 1, x0 + n]) if (free(x, cy + 1)) put(x, cy + 1, LIT);
      // one-pixel shadow under the crest's middle, one step below the water
      if (free(cx, cy + 2) && n >= 4) put(cx, cy + 2, DEEP);
    }
  }
  return g;
}
