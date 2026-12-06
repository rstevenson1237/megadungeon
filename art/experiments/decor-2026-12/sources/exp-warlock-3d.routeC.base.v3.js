// exp-warlock-3d base.v3 — route C: a rigged 3D-mode biped (fp/character-rigged template) as the Warlock stand-in: hooded caster,
// circlet of small horns, long flared coat, dagger, tome on a chain. Every facing comes from one model (meta.mirror false).
export const meta = { brief: 'exp-warlock-3d', pass: 'r1', notes: 'rigged 3D biped warlock', mirror: false };

const H = 18;
// game proportions (egg head about a third of the frame width, slim limbs)
const BUILD = { head: 0.19, neck: 0.03, leg_up: 0.23, leg_lo: 0.22, arm_up: 0.16, arm_lo: 0.15, armSep: 0.17, legSep: 0.06 };
// the iso camera shows a diagonal: the game's s/w/n/e are the model's sw/nw/ne/se
const FACE = { s: 'sw', w: 'nw', n: 'ne', e: 'se' };

function view(ctx) {
  const [w, h] = ctx.size, tall = Math.min(h * 0.9, ctx.brief.height ? ctx.brief.height * ctx.lib.pxPerMetre : h * 0.85);
  return { renderer: 'raster', view: ctx.brief.view, scale: tall / (2 * H) * 0.78, at: [w / 2, Math.round(h * 0.95)], pivot: [0, 0, 0], smooth: 3, shadow: false };
}

function model(ctx) {
  const rig = ctx.lib.rigs.body3d('biped', { height: H, proportions: BUILD }), P = rig.pose(ctx.state, ctx.t);
  const m = ctx.lib.t2.scene3d({ k: 3, pose: P }), T = { shade: 'toon' };
  const limb = (bone, name, r, mat) => m.add({ type: 'capsule', name, a: P.start(bone), b: P.end(bone), r, mat, bone, ...T });
  for (const s of ['L', 'R']) {
    limb(`leg${s}_up`, 'thigh', 0.95, 'cloth');
    limb(`leg${s}_lo`, 'shin', 0.8, 'cloth');
    m.add({ type: 'capsule', name: 'boot', a: P.at(`leg${s}_lo`, 0.95, -0.2, 0, 0.45), b: P.at(`leg${s}_lo`, 1, 1.1, 0, 0.4), r: 0.7, mat: 'leather', bone: `leg${s}_lo`, ...T });
    limb(`arm${s}_up`, 'sleeve', 0.7, 'cloth');
    limb(`arm${s}_lo`, 'forearm', 0.62, 'cloth');
    const [cx, cy, cz] = P.end(`arm${s}_lo`);
    m.add({ type: 'ellipsoid', name: 'hand', cx, cy, cz, rx: 0.65, mat: 'skin', bone: `arm${s}_lo`, ...T });
  }
  m.add({ type: 'capsule', name: 'hips', a: P.start('legL_up'), b: P.start('legR_up'), r: 1.1, mat: 'cloth', bone: 'hip', ...T });
  m.add({ type: 'capsule', name: 'torso', a: P.along('spine', 0.2), b: P.along('spine', 0.85), r: 1.8, mat: 'cloth', bone: 'spine', ...T });
  // the long coat: a flared skirt from the waist to the knee, wider across than deep
  const [wx, wy, wz] = P.along('spine', 0.1), hem = Math.max(3.4, wz - 6.2), top = wz;
  m.add({ type: 'sdf', name: 'coat', mat: 'cloth', bone: 'hip', ...T, bbox: [wx - 3.8, wy - 3, hem, wx + 3.8, wy + 3, top],
    fn: (x, y, z) => { const u = Math.min(1, Math.max(0, (top - z) / (top - hem))), rx = 2.0 + 1.0 * u, ry = 1.6 + 0.6 * u; return Math.hypot((x - wx) / rx, (y - wy) / ry) - 1; } });
  // belt, with the tome hanging from it on a chain
  m.add({ type: 'slab', name: 'belt', x: wx - 2.1, y: wy - 1.9, z: wz - 0.2, w: 4.2, d: 3.8, h: 0.6, mat: 'leather' });
  const [bx, by, bz] = [wx - 3.2, wy + 0.2, wz - 3.4];
  m.add({ type: 'capsule', name: 'chain', a: [wx - 1.8, wy + 0.5, wz], b: [bx, by, bz + 1.1], r: 0.3, mat: 'metal', bone: 'hip' });
  m.add({ type: 'slab', name: 'tome', x: bx - 0.5, y: by - 1.0, z: bz - 1.2, w: 1.1, d: 2.0, h: 2.4, mat: 'accent', bone: 'hip' });
  m.add({ type: 'capsule', name: 'neck', a: P.start('neck'), b: P.end('neck'), r: 0.75, mat: 'skin', bone: 'neck', ...T });
  m.add({ type: 'sdf', name: 'collar', mat: 'cloth', bone: 'spine', ...T, bbox: [wx - 3, wy - 3, P.start('neck')[2] - 1.6, wx + 3, wy + 3, P.start('neck')[2] + 0.4],
    fn: (x, y, z) => { const [nx, ny, nz] = P.start('neck'); return Math.hypot((x - nx) / 2.7, (y - ny) / 2.2, (z - nz + 0.6) / 1.1) - 1; } });
  // head: an egg face under a hood drawn back, with a circlet of small horns
  const [hx, hy, hz] = P.along('head', 0.5), hr = rig.lengths.head / 2;
  m.add({ type: 'ellipsoid', name: 'head', cx: hx, cy: hy, cz: hz, rx: hr * 0.8, ry: hr * 0.85, rz: hr, mat: 'skin', bone: 'head', ...T });
  m.add({ type: 'ellipsoid', name: 'hood', cx: hx, cy: hy - hr * 0.3, cz: hz + hr * 0.12, rx: hr * 1.0, ry: hr * 1.0, rz: hr * 1.12, mat: 'cloth', bone: 'head', ...T });
  m.add({ type: 'ellipsoid', name: 'hoodpeak', cx: hx, cy: hy + hr * 0.45, cz: hz + hr * 0.8, rx: hr * 0.95, ry: hr * 0.55, rz: hr * 0.45, mat: 'cloth', bone: 'head', ...T });
  m.add({ type: 'ellipsoid', name: 'face', cx: hx, cy: hy + hr * 0.5, cz: hz - hr * 0.1, rx: hr * 0.62, ry: hr * 0.5, rz: hr * 0.68, mat: 'skin', bone: 'head', ...T });
  for (const k of [-1, 1]) {
    const [ex, ey, ez] = P.at('head', 0.52, hr * 0.98, k * hr * 0.36, 0);
    m.add({ type: 'ellipsoid', name: 'eye', cx: ex, cy: ey, cz: ez, rx: 0.3, ry: 0.3, rz: 0.4, mat: 'accent', bone: 'head' });
    // horns: two pairs, a long one at each temple and a short one beside it
    for (const [fwd, len] of [[hr * 0.1, 1.7]]) {
      const a = P.at('head', 0.82, fwd, k * hr * 0.62, 0), b = P.at('head', 0.82, fwd * 0.9, k * hr * 1.7, len);
      m.add({ type: 'capsule', name: 'horn', a, b, r: 0.55, mat: 'metal', bone: 'head', hi: 'metal.0' });
    }
  }
  m.add({ type: 'sdf', name: 'circlet', mat: 'metal', bone: 'head', bbox: [hx - hr * 1.2, hy - hr * 1.2, hz + hr * 0.55, hx + hr * 1.2, hy + hr * 1.2, hz + hr * 0.95],
    fn: (x, y, z) => { const d = Math.hypot((x - hx) / (hr * 0.98), (y - hy + hr * 0.1) / (hr * 0.98)) - 1; return Math.max(Math.abs(d) - 0.12, Math.abs(z - hz - hr * 0.75) - 0.35); } });
  // the dagger in the right hand, point forward and down
  const hand = P.end('armR_lo');
  m.add({ type: 'capsule', name: 'blade', a: P.at('armR_lo', 1, 0.3, 0, 0), b: P.at('armR_lo', 1, 3.2, 0, -0.9), r: 0.38, mat: 'metal', hi: 'metal.0', bone: 'armR_lo' });
  m.add({ type: 'capsule', name: 'guard', a: P.at('armR_lo', 1, 0.5, -0.8, 0), b: P.at('armR_lo', 1, 0.5, 0.8, 0), r: 0.3, mat: 'leather', bone: 'armR_lo' });
  return { m, P, hr, hand };
}

export function render(ctx) {
  return model(ctx).m.render(...ctx.size, { ...view(ctx), facing: FACE[ctx.facing] ?? ctx.facing });
}

export const anchors = ctx => {
  const { m, P, hr } = model(ctx), o = { ...view(ctx), facing: FACE[ctx.facing] ?? ctx.facing }, out = {};
  const put = (n, p) => { const a = m.screen(...ctx.size, o, p); if (a) out[n] = a; };
  put('head', P.along('head', 0.5)); put('hand', P.end('armR_lo'));
  // the face anchors on both front facings (s and e: sw and se)
  if (ctx.facing === 's' || ctx.facing === 'e') { put('eye', P.at('head', 0.52, hr * 0.98, 0.36 * hr, 0)); put('eye2', P.at('head', 0.52, hr * 0.98, -0.36 * hr, 0)); }
  return out;
};
