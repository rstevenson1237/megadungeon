// family-quest-item base.v5 (x3) — NEW BASE. v4 read as a bottle or sack (5.5). Now a relic bundle lying flat: two wide
// overlapping cloth planes with a low wrapped lump between them, a cord band tied in a knot with two loose ends, and a
// warm accent (red cloth tab + gold clasp) so it reads as special. Role ramps (R11).
export const meta = { brief: 'family-quest-item', pass: 'x3', notes: 'flat relic bundle: wide cloth planes, corded knot with two loose ends, accent tab and gold', mirror: false };
export function render(ctx) {
  const [w, h] = ctx.size, m = ctx.lib.t2.scene3d({ k: 2 });
  const cx = 4, cy = 4;
  m.add({ type: 'box', name: 'planeA', x: cx - 2.6, y: cy - 2.0, z: 0, w: 5.2, d: 4.0, h: 0.35, mat: 'cloth' });
  m.add({ type: 'box', name: 'planeB', x: cx - 2.0, y: cy - 1.6, z: 0.4, w: 4.0, d: 3.2, h: 0.35, mat: 'accent' });
  m.add({ type: 'ellipsoid', name: 'relic', cx, cy, cz: 1.35, rx: 1.5, ry: 1.0, rz: 0.55, mat: 'cloth', shade: 'toon' });
  m.add({ type: 'box', name: 'cord', x: cx - 0.2, y: cy - 1.3, z: 1.1, w: 0.4, d: 2.6, h: 0.45, mat: 'wood', add: true });
  m.add({ type: 'ellipsoid', name: 'knot', cx, cy: cy + 0.3, cz: 1.5, rx: 0.4, ry: 0.4, rz: 0.25, mat: 'wood', shade: 'toon' });
  m.add({ type: 'capsule', name: 'end1', a: [cx, cy + 0.3, 1.4], b: [cx + 1.3, cy + 1.5, 0.8], r: 0.15, mat: 'wood', shade: 'toon' });
  m.add({ type: 'capsule', name: 'end2', a: [cx, cy + 0.3, 1.4], b: [cx - 1.4, cy + 1.2, 0.8], r: 0.15, mat: 'wood', shade: 'toon' });
  m.add({ type: 'slab', name: 'clasp', x: cx - 0.5, y: cy - 0.9, z: 1.45, w: 0.9, d: 0.7, h: 0.2, mat: 'gold' });
  return m.render(w, h, { renderer: 'raster', yaw: 45, pivot: [cx, cy, 0], at: [w / 2, h - 8], shadow: false, inner: 'parts', scale: 1.2 });
}
