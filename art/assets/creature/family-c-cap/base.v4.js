// family-c-cap base.v4 (u1, from base.v3, the version the user saw) — ONE change (Robert's note, art redo wave 6: "reads
// as a mech; redraw it in stone or iron"): the golem is redrawn as a SHAPE DRAFT (silhouette and form only: flat
// bands, no proc layers, no finish, no decals) of piled, rough-rounded boulders instead of v3's stacked squared
// blocks. A hunched stone giant, 3 m: a torso that tapers from broad boulder shoulders to a narrow waist stone (no
// box), a small brow-heavy rock head carried low and forward on a short neck stone between the shoulders, a back
// hump boulder seen from behind, long heavy arms of upper-arm, a jutting elbow stone, forearm and a great fist boulder
// hanging to the knee, short bowed legs of thigh, knee stone and shin on wide foot boulders. Asymmetric like a thing
// piled up, not built: the far (main) arm ends in the larger fist, the near shoulder is the larger boulder, so the
// 3/4 turn reads and s/w differ. Attack: the main fist goes up overhead and smashes down forward. Drawn by its own
// code (no rig import), with beast.v1's poses. Same 64 x 80 frame and ground anchor (row 78) as v3; the stone stays
// the recoloured cloth ramp (the game's FAMILY_RAMPS names cloth for this sprite).
import { pose } from '../../../lib/beast.v1.js';
export const meta = { brief: 'family-c-cap', pass: 'u1', notes: 'shape draft: piled rough boulders, hunched, tapering torso, low brow-heavy head on a neck stone, elbow and knee stones, great fists, back hump; no squared blocks', mirror: false, recolour: 'cloth' };

const isBack = ctx => ctx.facing === 'n' || ctx.facing === 'w';
const isFlipped = ctx => ctx.facing === 'e' || ctx.facing === 'n';
const rot = ([x, y], [ox, oy], deg) => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c];
};
const smooth = pts => {
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = pts.length;
  let d = `M${m(pts[n - 1], pts[0]).join(' ')}`;
  for (let i = 0; i < n; i++) d += ` Q${pts[i].join(' ')} ${m(pts[i], pts[(i + 1) % n]).join(' ')}`;
  return d + ' Z';
};
// fixed jitter per stone name, so every frame and facing lays the same stones
const hash = s => { let x = 2166136261; for (const ch of s) x = Math.imul(x ^ ch.charCodeAt(0), 16777619); return x >>> 0; };
const jit = (seed, i) => (((Math.imul(seed + i * 374761393, 668265263) >>> 0) % 1000) / 1000 - 0.5);

function layout(ctx) {
  const [w, h] = ctx.size, S = h / 80, X = v => v * S, P = pose(ctx), back = isBack(ctx);
  const foot = h - 2, up = P.bob * Math.max(1, Math.round(S));
  // lean and lunge carry the body toward the heading (screen left before the e/n flip)
  const cx = w / 2 + P.lean * Math.max(1, Math.round(S)) - P.lunge * X(6);
  const near = back ? -1 : 1;        // the near (off-hand) side on screen: right from the front, left from behind
  const main = -near;                // the main arm is on the far side
  const sh = foot - X(42) + up;      // shoulder line
  const shoulders = {
    [near]: [cx + near * X(11.5), sh - X(0.5)],
    [main]: [cx + main * X(10.5), sh + X(0.5)],
  };
  return { w, h, S, X, P, back, foot, up, cx, near, main, sh, shoulders };
}

export function render(ctx) {
  const { pal } = ctx.dir, c = pal.cloth, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx);
  const { X, P, back, foot, up, cx, near, main, sh, shoulders } = L;
  // a rough boulder: an ellipse with jittered radii, rounded; `flatBase` squares its bottom onto the ground
  const rock = (name, x, y, rx, ry, band = 1, o = {}) => {
    const seed = hash(name + (o.key ?? '')), n = o.n ?? 8, pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.3, r = 1 + jit(seed, i) * (o.rough ?? 0.28);
      let px = x + Math.cos(a) * rx * r, py = y + Math.sin(a) * ry * r;
      if (o.flatBase && py > y) py = Math.min(py, y + ry);
      pts.push([px, py]);
    }
    return { type: 'path', name, underlay: true, mat: c, shade: 'flat', band, d: smooth(pts) };
  };
  const nodes = [];
  const add = n => { nodes.push(n); return n; };

  // an arm hanging from its shoulder boulder, turned by the pose about the shoulder
  const arm = side => {
    const isMain = side === main, [sx, sy] = shoulders[side], band = isMain ? 2 : 1, o = side * 1;
    const fistR = isMain ? 5.6 : 4.4;
    return { type: 'group', name: isMain ? 'main-arm' : 'off-arm', rotate: isMain ? -side * P.main : side * P.off, origin: [sx, sy], children: [
      rock('upper-arm', sx + o * X(1), sy + X(5.5), X(3.2), X(4.6), band, { key: side }),
      rock('elbow', sx + o * X(2.2), sy + X(10.5), X(2.6), X(2.4), band, { key: side, n: 6 }),
      rock('forearm', sx + o * X(1.2), sy + X(14.5), X(3.4), X(4), band, { key: side }),
      rock('fist', sx + o * X(0.6), sy + X(19.5), X(fistR), X(fistR * 0.85), band, { key: side, n: 9 }),
    ] };
  };
  const shoulder = side => {
    const [sx, sy] = shoulders[side], isNear = side === near;
    return rock('shoulder', sx, sy - X(1), X(isNear ? 6.4 : 5.4), X(isNear ? 5.6 : 4.8), 1, { key: side, n: 9 });
  };
  const legs = () => P.feet.forEach((dy, i) => {
    const side = i ? 1 : -1, lift = dy * Math.max(1, Math.round(L.S)), band = 1;
    const fx = L.w / 2 + side * X(8), hipX = cx + side * X(5.5);
    add(rock('thigh', hipX + side * X(0.8), foot - X(19) + up, X(4.2), X(4.6), band, { key: side }));
    add(rock('shin', fx - side * X(0.3), foot - X(8.5) + lift, X(3.8), X(4.6), band, { key: side }));
    add(rock('knee', (hipX + fx) / 2 + side * X(1.6), foot - X(13.5) + up / 2 + lift / 2, X(2.6), X(2.3), band, { key: side, n: 6 }));
    add(rock('foot', fx - X(1.2), foot - X(2.6) + 1.5 + lift, X(5.2), X(2.6), band, { key: side, flatBase: true, rough: 0.15 }));
  });
  const torso = () => {
    const t = back ? -X(1) : -X(2.5); // the chest hunched forward, toward the heading
    const y0 = foot - X(24) + up, y1 = foot - X(33) + up, y2 = foot - X(41) + up;
    add({ type: 'path', name: 'torso', underlay: true, mat: c, shade: 'flat', band: 1, d: smooth([
      [cx - X(5.5), y0 + X(1)], [cx + X(5), y0 + X(0.5)], [cx + X(9.5) + t * 0.5, y1 + X(1)], [cx + X(11) + t, y2 + X(1)],
      [cx + X(3) + t, y2 - X(1.5)], [cx - X(4) + t, y2 - X(1)], [cx - X(10.5) + t, y2 + X(1.5)], [cx - X(9) + t * 0.5, y1 + X(0.5)],
    ]) });
    add(rock('pelvis', cx, foot - X(23) + up, X(7.4), X(3.6), 2));
    // the chest is piled stones, not one slab: a great boulder on the near side, a smaller one on the far side, a belly stone
    add(rock('chest', cx + near * X(3.5) + t, y2 + X(4.5), X(6.6), X(5.4), 1, { n: 9 }));
    add(rock('chest', cx - near * X(4.5) + t, y2 + X(4), X(5), X(4.4), 1, { n: 8, key: 'far' }));
    add(rock('belly', cx + t * 0.4 + near * X(0.5), y1 + X(2.5), X(5.4), X(3.4), 1, { n: 8 }));
  };
  const head = () => {
    if (back) {
      // from behind the head sits low behind a hump boulder that rises between the shoulders
      add(rock('head', cx - X(2), sh - X(4), X(4.2), X(3.6), 1, { n: 7 }));
      add(rock('hump', cx - X(0.5), sh + X(1.5), X(8.5), X(5.2), 1, { n: 9 }));
      return;
    }
    const hx = cx - X(3.2), hy = sh - X(3);
    add(rock('neck', cx - X(2), sh + X(0.5), X(3), X(2.6), 2, { n: 6 }));
    add(rock('head', hx, hy, X(4.4), X(3.8), 1, { n: 7 }));
    add(rock('brow', hx - X(0.6), hy - X(2), X(5.2), X(1.7), 1, { n: 6, rough: 0.15 }));
    for (const e of [-1.6, 1.4]) add({ type: 'rect', name: 'eye', x: Math.round(hx + X(e) - 0.5), y: Math.round(hy - X(0.3)), w: Math.max(1, Math.round(X(1.2))), h: 1, color: 'accent.0' });
  };

  add(arm(main));           // the far arm, behind everything
  add(shoulder(main));
  legs();
  torso(); head();
  add(shoulder(near));
  add(arm(near));
  for (const n of nodes) s.add(n);
  const g = s.render();
  return isFlipped(ctx) ? g.flip('x') : g;
}

export const anchors = ctx => {
  const L = layout(ctx), { X, cx, sh, back, main, shoulders, P, w } = L, flip = isFlipped(ctx);
  const [sx, sy] = shoulders[main];
  const hand = rot([sx + main * X(0.6), sy + X(19.5)], [sx, sy], -main * P.main);
  const pts = { head: [back ? cx - X(2) : cx - X(3.2), sh - X(6)], hand };
  const out = {};
  for (const [name, [x, y]] of Object.entries(pts)) { const px = Math.round(x); out[name] = [flip ? w - 1 - px : px, Math.round(y)]; }
  out.ground = [w / 2, Math.round(L.foot)];
  return out;
};
