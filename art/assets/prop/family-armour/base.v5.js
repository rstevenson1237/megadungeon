// family-armour base.v5 (x?) — from base.v1 (kept: flat folded pose). Redo note: smaller; two sleeves folded out at the
// sides; no leather collar (the neck notch is darkened to the metal shadow step); a visible fold line; mail as 2 px
// ring clusters (post-pass on the rendered top face), not a 1 px checker. Role ramps only (R11).
export const meta = { brief: 'family-armour', pass: 'x3', notes: 'smaller folded mail shirt: sleeves, dark neck notch, fold line, 2 px ring clusters', mirror: false };
export function render(ctx) {
  const [w, h] = ctx.size, K = 2, m = ctx.lib.t2.scene3d({ k: K });
  const add = (o) => m.add({ ...o, x: o.x / 2, y: o.y / 2, z: o.z / 2, w: o.w / 2, d: o.d / 2, h: o.h / 2 });
  const x0 = 4, y0 = 5;
  add({ type: 'box', name: 'body', x: x0 + 1, y: y0, z: 0, w: 6, d: 5, h: 3, mat: 'metal' });
  add({ type: 'box', name: 'fold', x: x0 + 2, y: y0 + 1, z: 3, w: 4, d: 3, h: 1, mat: 'metal' });
  add({ type: 'box', name: 'sleeveL', x: x0 - 1, y: y0 + 1, z: 0, w: 2, d: 3, h: 2, mat: 'metal' });
  add({ type: 'box', name: 'sleeveR', x: x0 + 7, y: y0 + 1, z: 0, w: 2, d: 3, h: 2, mat: 'metal' });
  const PX = x0 + 4, PY = y0 + 2.5;
  const g = m.render(w, h, { renderer: 'raster', yaw: 45, pivot: [PX / 2, PY / 2, 0], at: [w / 2, h - 8], shadow: false, inner: 'parts' });
  const { pal } = ctx.dir;
  const put = (x, y, c) => { if (g.alpha(x, y) > 0) g.set(x, y, c); };
  // ring clusters: 2 px light pairs staggered on the body's top, none on the 1 px grid
  for (const [x, y] of [[11, 20], [15, 20], [13, 22], [17, 22], [10, 22], [19, 23], [15, 24], [12, 24]]) { put(x, y, pal.metal[0]); put(x + 1, y, pal.metal[0]); }
  // fold line: a dark run across the shirt between the folded back and the front
  for (let x = 10; x <= 19; x++) put(x, 21 + Math.floor((x - 10) / 3), pal.metal[3] ?? pal.metal[2]);
  // neck notch in the metal shadow step on the top fold
  for (const [x, y] of [[13, 19], [14, 19], [15, 19], [14, 20]]) put(x, y, pal.metal[3] ?? pal.metal[2]);
  // sleeve cuffs: darkened end rows
  for (const [x, y] of [[9, 22], [9, 23], [10, 24], [20, 24], [21, 25], [22, 25]]) put(x, y, pal.metal[2]);
  return g;
}
