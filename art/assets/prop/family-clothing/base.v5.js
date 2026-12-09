// family-clothing base.v5 (x3) — NEW BASE. v4 (finish.v1 = 6) read as a plain lump. Now a folded garment: a wide lower
// fold and a narrower upper fold with a visible step (fold edge), a drape tail hanging off the front-right corner to the
// floor, and a gold clasp on the upper fold. Role ramps (R11).
export const meta = { brief: 'family-clothing', pass: 'x3', notes: 'folded garment: two steps with fold edge, drape tail, gold clasp', mirror: false };
export function render(ctx) {
  const [w, h] = ctx.size, m = ctx.lib.t2.scene3d({ k: 2 });
  const cx = 4, cy = 4;
  m.add({ type: 'box', name: 'under', x: cx - 2.6, y: cy - 1.8, z: 0, w: 5.2, d: 3.6, h: 0.7, mat: 'cloth' });
  m.add({ type: 'box', name: 'upper', x: cx - 2.0, y: cy - 1.3, z: 0.7, w: 3.8, d: 2.6, h: 0.7, mat: 'cloth' });
  m.add({ type: 'box', name: 'tail', x: cx + 0.2, y: cy + 1.2, z: 0, w: 2.6, d: 2.4, h: 0.35, mat: 'cloth' });
  m.add({ type: 'slab', name: 'clasp', x: cx - 0.8, y: cy - 0.4, z: 1.4, w: 1.0, d: 0.9, h: 0.3, mat: 'gold' });
  return m.render(w, h, { renderer: 'raster', yaw: 45, pivot: [cx, cy, 0], at: [w / 2, h - 8], shadow: false, inner: 'parts', scale: 1.3 });
}
