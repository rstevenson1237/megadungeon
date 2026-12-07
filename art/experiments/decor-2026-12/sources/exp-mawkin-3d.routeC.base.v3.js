// exp-mawkin-3d base.v1 (route C): Old Mawkin as a 3D-mode low quadruped (body3d('quadruped')) with three necks
// built as capsule chains from the shoulders. One model: every facing comes from it (mirror false).
export const meta = { brief: 'exp-mawkin-3d', pass: 'r3', notes: '3D quadruped, three-necked beast', mirror: false };

const FACE = { s: 'sw', w: 'nw', n: 'ne', e: 'se' };   // the iso camera needs the diagonal names
const T = { shade: 'toon' };
const lerp = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const add3 = (a, b) => a.map((v, i) => v + b[i]);

function view(ctx) {
  const [w, h] = ctx.size;
  return { renderer: 'raster', view: 'iso', scale: 1.2, at: [w / 2, Math.round(h * 0.93)], pivot: [0, 1.5, 0], smooth: 3, facing: FACE[ctx.facing] ?? ctx.facing };
}

function model(ctx) {
  const rig = ctx.lib.rigs.body3d('quadruped', { height: 6.5 });
  const P = rig.pose(ctx.state, ctx.t), m = ctx.lib.t2.scene3d({ k: 3, pose: P });
  const q = rig.height / 8;
  const atk = ctx.state === 'attack' ? Math.sin(Math.PI * Math.min(1, ctx.t * 1.0)) : 0;   // the heads lunge on the strike
  const sway = ctx.state === 'idle' ? Math.sin(ctx.t * Math.PI * 2) : ctx.state === 'walk' ? Math.sin(ctx.t * Math.PI * 4) * 0.5 : 0;
  const cap = (a, b, r, mat, name, bone) => m.add({ type: 'capsule', name, a, b, r, mat, bone, ...T });
  const ell = (c, rx, ry, rz, mat, name, bone) => m.add({ type: 'ellipsoid', name, cx: c[0], cy: c[1], cz: c[2], rx, ry, rz, mat, bone, ...T });

  // barrel body: a rounded chest and a heavier rump, no hard bands
  const s0 = P.start('spine'), s1 = P.end('spine');
  ell(lerp(s0, s1, 0.68), 3.5, 5.2 * q, 3.5, 'accent', 'chest', 'spine');
  ell(lerp(s0, s1, 0.22), 3.3, 4.8 * q, 3.3, 'accent', 'rump', 'spine');
  ell(lerp(s0, s1, 0.5), 3.1, 5.0 * q, 2.6, 'accent', 'barrel', 'spine');
  ell(add3(lerp(s0, s1, 0.55), [0, 0, -1.4]), 2.4, 5.5 * q, 2.0, 'skin', 'belly', 'spine');
  // tail
  const tl = lerp(P.start('tail'), P.end('tail'), 0.6);
  cap(P.start('tail'), tl, 1.0, 'accent', 'tail', 'tail');
  ell(add3(tl, [0, -0.5, 0.1]), 0.9, 1.4, 0.8, 'hair', 'tailtip', 'tail');

  // legs: bent, tapered, clawed. hind legs knee forward and hock back; fore legs elbow back
  for (const [leg, hind] of [['BL', true], ['BR', true], ['FL', false], ['FR', false]]) {
    const up = `leg${leg}_up`, lo = `leg${leg}_lo`, hip0 = P.start(up), foot = P.end(lo);
    const out = Math.sign(hip0[0]) * 0.6;
    const hip = [hip0[0] + out, hip0[1], hip0[2] + 1.6];
    const lift = Math.max(0, foot[2]);
    const knee = [hip0[0] + out * 1.4, P.end(up)[1] + (hind ? 1.5 : -0.9), P.end(up)[2] + lift * 0.4 + 0.1];
    const ankle = [foot[0] + out, foot[1] + (hind ? -1.0 : 0.2), foot[2] + 0.9];
    if (hind) ell(add3(hip, [0, 0.2, 0.2]), 2.0, 2.6, 2.7, 'accent', 'haunch', up);
    else ell(add3(hip, [0, 0, 0]), 1.9, 2.2, 2.3, 'accent', 'shoulder', up);
    cap(hip, knee, hind ? 1.5 : 1.45, 'accent', 'thigh', up);
    ell(knee, hind ? 1.25 : 1.2, 1.3, 1.25, 'accent', 'knee', up);
    cap(knee, ankle, 1.0, 'accent', 'shin', lo);
    const toe = [foot[0] + out * 1.1, foot[1] + 1.5, foot[2] + 0.45];
    cap(ankle, toe, 0.85, 'accent', 'foot', lo);
    for (const k of [-0.55, 0, 0.55]) cap(add3(toe, [k, 0, 0]), add3(toe, [k * 1.2, 1.05, -0.3]), 0.28, 'hair', 'claw', lo);
  }

  // three necks: capsule chains from the shoulders, sweeping up and out, each ending in a head
  const sh = lerp(s0, s1, 0.95);
  const Z0 = 7.1;   // neck design heights are relative to the body top of a height-10 rig
  const necks = [
    { big: 1, pts: [[0, 0.2, 8.5], [0, 1.0, 10.5], [0, 1.4, 13.0], [0, 1.8, 15.4]], rs: [1.8, 1.45, 1.2, 1.05], head: [0, 2.6, 16.6], hr: 2.3, ph: 0 },
    { big: 0, pts: [[1.4, 0.0, 8.2], [2.8, 0.8, 9.6], [4.2, 1.2, 11.4], [4.8, 1.7, 12.8]], rs: [1.5, 1.25, 1.05, 0.95], head: [5.1, 2.4, 13.4], hr: 1.8, ph: 0.8 },
    { big: 0, pts: [[-1.4, 0.0, 8.2], [-2.8, 0.8, 9.6], [-4.2, 1.2, 11.4], [-4.8, 1.7, 12.8]], rs: [1.5, 1.25, 1.05, 0.95], head: [-5.1, 2.4, 13.4], hr: 1.8, ph: 2.1 },
  ];
  const heads = [];
  necks.forEach((n, i) => {
    const wob = sway * 0.5 + Math.sin(ctx.t * Math.PI * 2 + n.ph) * (ctx.state === 'idle' ? 0.3 : 0.1);
    const lunge = atk * (n.big ? 3.2 : 2.2);
    const pts = n.pts.map((p, j) => { const f = j / (n.pts.length - 1); return [sh[0] + p[0] + wob * f * 0.8, sh[1] + p[1] + lunge * f * f, sh[2] + p[2] - Z0 - atk * 1.6 * f]; });
    pts.forEach((p, j) => { if (j) cap(pts[j - 1], p, n.rs[j], 'accent', 'neck', 'neck'); ell(p, n.rs[j] * 0.98, n.rs[j] * 0.98, n.rs[j] * 0.98, 'accent', 'neckjoint', 'neck'); });
    // collar of pale skin on the underside of each neck
    cap(add3(pts[0], [0, 0.3, -0.3]), add3(pts[2], [0, 0.7, -0.4]), 0.8, 'skin', 'throat', 'neck');
    const hc = [sh[0] + n.head[0] + wob * 0.8, sh[1] + n.head[1] + lunge, sh[2] + n.head[2] - Z0 - atk * 1.6];
    const hr = n.hr;
    ell(hc, hr * 0.95, hr * 1.05, hr * 0.9, 'accent', 'skull', 'head');
    const sn = add3(hc, [0, hr * 1.0, -hr * 0.25]);
    ell(sn, hr * 0.62, hr * 0.85, hr * 0.5, 'skin', 'snout', 'head');
    ell(add3(hc, [0, hr * 1.55, -hr * 0.1]), hr * 0.28, hr * 0.2, hr * 0.2, 'hair', 'nose', 'head');
    if (atk > 0.35) ell(add3(sn, [0, hr * 0.3, -hr * 0.55]), hr * 0.5, hr * 0.8, hr * 0.2, 'leather', 'jaw', 'head');
    for (const k of [-1, 1]) {
      ell(add3(hc, [k * hr * 0.62, hr * 0.55, hr * 0.3]), 0.38, 0.3, 0.38, 'glow', 'eye', 'head');
      // brow ridge and ear
      ell(add3(hc, [k * hr * 0.66, hr * 0.4, hr * 0.62]), hr * 0.32, hr * 0.5, hr * 0.18, 'accent', 'brow', 'head');
      cap(add3(hc, [k * hr * 0.55, -hr * 0.2, hr * 0.7]), add3(hc, [k * hr * 1.15, -hr * 0.4, hr * 1.35]), hr * 0.2, 'accent', 'ear', 'head');
    }
    if (n.big) {
      // the horned central head: two curved horns sweeping back and up, a crest
      for (const k of [-1, 1]) {
        const b = add3(hc, [k * hr * 0.55, -hr * 0.1, hr * 0.7]);
        const mid = add3(hc, [k * hr * 1.5, -hr * 0.6, hr * 1.7]);
        const tip = add3(hc, [k * hr * 1.7, hr * 0.2, hr * 2.7]);
        cap(b, mid, 0.55, 'hair', 'horn', 'head'); cap(mid, tip, 0.34, 'hair', 'horn', 'head');
      }
      ell(add3(hc, [0, -hr * 0.4, hr * 0.85]), 0.55, hr * 0.8, 0.5, 'leather', 'crest', 'head');
    }
    heads.push({ hc, hr, i });
  });
  return { m, P, heads };
}

export function render(ctx) {
  return model(ctx).m.render(...ctx.size, view(ctx));
}

export const anchors = ctx => {
  const { m, heads } = model(ctx), o = view(ctx), out = {};
  const put = (n, p) => { const a = m.screen(...ctx.size, o, p); if (a) out[n] = a; };
  put('head', heads[0].hc);
  return out;
};
