// base.v8 (Robert's final redo wave 3, new approach) - from base.v7, one change: the ripples are no longer drifting
// 2:1 lines (which tiled into parallel stripes) but sparse curved arcs. Each is a small smile: a run of grass.1 with its
// two ends one row lower, born narrow, opening wider, then fading to its two end pieces before it is gone, in place on
// the dark body. Three arcs per tile at off-grid spots with different widths and phases (never in a row), drawn at the
// tile's lattice images and clipped to the diamond so it tiles seamlessly. Body stays flat grass dark; no glint.
// base.v7: the same source as base.v4 (the base of finish.v2), recorded under Robert's choice (2026-11-21 21:24 UTC: Robert chose 'Teleporter, stairs down, shallow' on the wave 3 card: keep the shipped art).
// terrain-water-deep base.v4 (x1, extra revision after the blind re-score) — from base.v2. One change, the ripple
// layout and motion, as both reviews of finish.v1 asked: the same arcs at the same spots tiled into a wallpaper of
// caret marks and the loop was near-static (one lock-step glint). Now the body stays flat on the grass ramp's darkest
// step and only three ripple marks are drawn (grass.1, 1 px tall), each a shallow line leaning along one iso slope in
// 2:1 steps, 3-5 lit px long with its trailing end broken off to nothing, at off-grid spots of mixed slope and length.
// Each mark slides 1 px per frame along its own fixed 2:1 staircase, growing then shrinking, on its own phase, so the
// field visibly flows; at frame 3 every mark is short and fading and frame 0 starts it afresh, so 3 -> 0 joins.
// No glint (grass.0 is unused). Marks are drawn at the tile's lattice images ((+-16, 8) px) and clipped to the
// diamond, so diamonds tile seamlessly. About 11-13 light px per tile: the floor keeps low contrast.
export const meta = { brief: 'terrain-water-deep', pass: 'x1', notes: 'deep water: flat darkest body, 3 off-grid 2:1 ripple lines with fading tails that drift 1 px/frame on staggered phases; no glint' };

export const params = {
  drift: { type: 'range', min: 0, max: 1, step: 1, default: 1 },
};

// Per-phase masks, written head last (the mark moves toward its head): '1' lit, '.' gap (the tail fading out).
// arc: [x, y (from the diamond's top row), width at full, phase]; ages 0..2 are drawn, age 3 is gone
const ARCS = [
  { x: 7, y: 6, wid: 7, phase: 0 },
  { x: 21, y: 4, wid: 5, phase: 2 },
  { x: 16, y: 11, wid: 6, phase: 1 },
];

export function render(ctx) {
  const P = ctx.params, [w, h] = ctx.size, s = ctx.lib.t2.scene(w, h, { outline: false });
  const frame = Math.round((ctx.t || 0) * 4) % 4;
  const top = h - 16, cy = top + 8, diamond = `M${w / 2} ${top} L${w} ${cy} L${w / 2} ${h} L0 ${cy} Z`;
  s.add({ type: 'path', name: 'water', d: diamond, mat: 'grass', shade: 'flat', band: 2 });
  const inside = (x, y) => Math.abs(x + 0.5 - w / 2) / (w / 2) + Math.abs(y + 0.5 - cy) / 8 <= 1;
  // lattice images of the tile: one step along either diamond axis is (+-w/2, 8)
  const images = [];
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) images.push([(i - j) * w / 2, (i + j) * 8]);
  const bits = [];
  for (const m of ARCS) {
    const age = (frame + m.phase) % 4;
    if (age > 2) continue;
    const wd = age === 0 ? 3 : age === 1 ? m.wid - 2 : m.wid;
    const x0 = m.x - (wd >> 1), y = top + m.y;
    const px = [];
    if (age < 2) for (let k = 0; k < wd; k++) px.push([x0 + k, y]);
    else { for (let k = 1; k < wd - 1; k++) px.push([x0 + k, y]); px.push([x0, y + 1], [x0 + wd - 1, y + 1]); if (wd >= 6) px.push([x0 + 1, y + 1], [x0 + wd - 2, y + 1]); }
    for (const [ax, ay] of px) for (const [ox, oy] of images) {
      const x = ax + ox, yy = ay + oy;
      if (inside(x, yy)) bits.push({ type: 'rect', name: 'ripple', x, y: yy, w: 1, h: 1, color: 'grass.1' });
    }
  }
  s.add({ type: 'group', name: 'surface', clip: { type: 'path', d: diamond }, children: bits });
  return ctx.lib.proc(s).noDefaults().render();
}
