// terrain-water-deep base.v6 (u2, the wave 3 retry Robert approved) — from base.v5 (6.5 / blind 6). Kept: v5's dark,
// calm body (the grass ramp's darkest step, by far the most-used step, so the theme's deep-water token lands on it),
// the slow 4-frame loop, the 32 x 16 frame, the diamond and its placement. Changed, all named by the v5 reviews:
//  - the long 1 px light diagonals (which tiled into continuous stripes) are gone; the ripples are short curved
//    crests of 2-4 px in the grass ramp's mid step, each one born flat, opening to an arch, then fading to its two
//    dropped ends, drifting 1 px a frame to the lower right; the light step is used only for one single-pixel glint
//    a frame;
//  - depth: the ramp has nothing below the darkest step (which must stay most-used), so the depth comes from a
//    lighter rim zone: the crests sit in a ring near the bank and the inner core is left plain dark and still, so the
//    middle of the tile reads as the deep part;
//  - every crest is staggered in phase (one or two born each frame), so every frame, frame 2 included, has its share of
//    crests and the loop 3 -> 0 joins with no jump;
//  - every mark lands only where a full ring of water surrounds it, so nothing touches the diamond's edge, and the
//    stray 1 px bumps at the left and top points are gone (the fill is a clean diamond test, no phase lines).
// Grass ramp only (R11).
export const meta = { brief: 'terrain-water-deep', pass: 'u2', notes: 'v5 dark calm body kept; long light diagonals -> short curved mid-step crests in a ring near the bank (calm dark core = depth), staggered so all 4 frames share them; 1 px light glints only; nothing on the edge' };

// crests in tile space: [u, v, phase (the frame it is born in)]; a ring near the bank, slightly irregular
const CRESTS = [
  [0.24, 0.34, 0],
  [0.58, 0.20, 1],
  [0.80, 0.50, 2],
  [0.66, 0.78, 3],
  [0.32, 0.74, 0],
  [0.40, 0.16, 2],
];
// glints, one per frame, in the still core: [u, v]
const GLINTS = [
  [0.47, 0.44],
  [0.58, 0.52],
  [0.44, 0.60],
  [0.52, 0.38],
];

export function render(ctx) {
  const { pal } = ctx.dir, [w, h] = ctx.size, g = new ctx.lib.Grid(w, h);
  const G = pal.grass, last = G.length - 1;
  const BODY = G[last], CREST = G[Math.max(0, last - 1)], GLINT = G[0];
  const top = h - 16, hw = w / 2;
  const uv = (x, y) => {
    const sx = x + 0.5 - hw, sy = y + 0.5 - top;
    return [sx / w + sy / 16, sy / 16 - sx / w];
  };
  const inside = (x, y) => {
    if (x < 0 || y < top || x >= w || y >= h) return false;
    const [u, v] = uv(x, y);
    return u >= 0 && v >= 0 && u < 1 && v < 1;
  };
  // a mark lands only with water on every side, two pixels across, so nothing reaches the rim
  const safe = (x, y) => [[0, 0], [1, 0], [-1, 0], [2, 0], [-2, 0], [0, 1], [0, -1]].every(([a, b]) => inside(x + a, y + b));
  for (let y = top; y < h; y++) for (let x = 0; x < w; x++) if (inside(x, y)) g.set(x, y, BODY);
  const toScreen = (u, v) => [Math.round(hw + (u - v) * hw), Math.round(top + (u + v) * 8)];
  const put = (x, y, c) => { if (safe(x, y)) g.set(x, y, c); };
  const f = (ctx.frame ?? Math.round((ctx.t || 0) * 4)) % 4;
  // each crest's life, drifting 1 px right a frame: flat pair -> small arch -> full 4 px arch -> two dropped ends
  const LIFE = [
    [[0, 0], [1, 0]],
    [[1, 0], [2, 0], [0, 1]],
    [[2, 0], [3, 0], [1, 1], [4, 1]],
    [[2, 1], [5, 1]],
  ];
  for (const [u, v, phase] of CRESTS) {
    const age = (f - phase + 4) % 4;
    const [cx, cy] = toScreen(u, v);
    for (const [dx, dy] of LIFE[age]) put(cx - 2 + dx, cy + dy, CREST);
  }
  const [gx, gy] = toScreen(...GLINTS[f]);
  put(gx, gy, GLINT);
  return g;
}
