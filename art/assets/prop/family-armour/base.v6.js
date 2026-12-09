// family-armour base.v6 (x3) — NEW BASE. Blind reviewer read v5 as a grey checker lump (5). Now a clear mail shirt lying
// flat on the floor diamond: a T-shaped plan (torso, two sleeve stubs, a neck notch cut in the top edge) as one thin SDF
// slab, lit top edge, one dark fold line across the torso, rings as 2 px clusters on the lit half only. Role ramps (R11).
export const meta = { brief: 'family-armour', pass: 'x3', notes: 'flat mail shirt: shoulders, sleeve stubs, neck notch, one fold line, 2px ring clusters on lit half', mirror: false };
export function render(ctx) {
  const [w, h] = ctx.size, m = ctx.lib.t2.scene3d({ k: 2 });
  const cx = 4, cy = 4;
  const box = (x, y, hx, hy, ox, oy) => Math.max(Math.abs(x - ox) - hx, Math.abs(y - oy) - hy);
  const fn = (x, y, z) => {
    // plan: x across the shoulders, y from the neck (-) to the hem (+)
    const torso = box(x, y, 1.5, 2.1, cx, cy + 0.2);
    const sleeves = box(x, y, 3.0, 0.8, cx, cy - 1.3);
    let d = Math.min(torso, sleeves);
    const neck = box(x, y, 0.55, 0.45, cx, cy - 2.1); // neck notch
    d = Math.max(d, -neck);
    return Math.max(d, Math.abs(z - 0.25) - 0.25);
  };
  m.add({ type: 'sdf', name: 'shirt', fn, bbox: [cx - 3.1, cy - 2.2, 0, cx + 3.1, cy + 2.4, 0.5], mat: 'metal' });
  const g = m.render(w, h, { renderer: 'raster', yaw: 45, pivot: [cx, cy, 0], at: [w / 2, h - 8], shadow: false, inner: 'parts', scale: 1.4 });
  const { pal } = ctx.dir;
  const put = (x, y, c) => { if (g.alpha(x, y) > 0) g.set(x, y, c); };
  const L = pal.metal[0], D = pal.metal[2];
  let minx = w, maxx = 0, miny = h, maxy = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (g.alpha(x, y) > 0) { minx = Math.min(minx, x); maxx = Math.max(maxx, x); miny = Math.min(miny, y); maxy = Math.max(maxy, y); }
  const mx = (minx + maxx) / 2, my = (miny + maxy) / 2;
  // fold line: a dark diagonal run across the torso (parallel to the lower-left edge)
  for (let x = Math.round(mx - 5); x <= Math.round(mx + 3); x++) put(x, Math.round(my + 1 + (x - mx) * 0.5), D);
  // rings: 2 px clusters on the lit (upper-left) half only
  for (const [dx, dy] of [[-6, -1], [-3, -3], [-1, -1], [-4, 1], [-8, 1], [0, -4], [-2, 1]]) { const x = Math.round(mx + dx), y = Math.round(my + dy); put(x, y, L); put(x + 1, y, L); }
  return g;
}
