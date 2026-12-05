// base.v6: the same source as base.v5, recorded under Robert's choice (2026-11-30 20:08 UTC: Robert chose 'Approve all 8' on the wave 6 card: ship base.v5).
// family-c-cap base.v5 (x1, from base.v4, the shape Robert approved 2026-11-27) — the ONE decorated pass: decorate the
// approved silhouette and fix the outline review's four notes. (1) A head: a small squared stone block set low between
// the shoulders, standing a little proud of the (slightly lowered) shoulder boulders, with a heavy dark brow and a
// pair of glowing eye slits (glow ramp) on the front facings; on the back facings a faintly glowing rune
// seam is cut down the hump, so front and back no longer read as the same block. (2) Arms split from the trunk: elbow,
// forearm and fist hang ~2 px further out and the chest stones are a little narrower. (3) Stone: every stone keeps its
// mid step with a light face toward the top-left light and a dark face on the bottom-right (directional, not pillowed),
// the far arm a step darker; cracks and the rune are decals on their stones, a light materialNoise for grain. (4) Contrast:
// the light faces give a broad light rim against dark floors; a ground shadow. The stone stays the cloth ramp
// (meta.recolour 'cloth', the game's FAMILY_RAMPS) and the main body area.
//
// base.v4 header follows.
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
export const meta = { brief: 'family-c-cap', pass: 'x1', notes: 'decorated: squared head with glowing eye slits, rune seam on the back hump, arms split from trunk, lit stone faces, cracks, ground shadow', mirror: false, recolour: 'cloth' };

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
  const flat = v => Math.max(1, Math.round(v));
  const decals = [];
  const crack = (part, pts) => decals.push({ name: 'crack', part, mat: 'cloth', band: 2, shape: { type: 'poly', pts } });
  // a crack: a thin zig-zag run of 1 px from a to b through a kink
  const crackLine = (part, a, k, b) => {
    const seg = (p, q) => [[p[0], p[1]], [q[0], q[1]], [q[0] + 1, q[1] + 0.9], [p[0] + 1, p[1] + 0.9]];
    crack(part, seg(a, k)); crack(part, seg(k, b));
  };
  // a rough boulder: an ellipse with jittered radii, rounded. Shaded as stone: mid step, a light face where the stone
  // is not covered by itself moved down-right (toward the top-left light) and a dark face the other way.
  const rock = (name, x, y, rx, ry, band = 1, o = {}) => {
    const seed = hash(name + (o.key ?? '')), n = o.n ?? 8, pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + (o.a0 ?? 0.3), r = 1 + jit(seed, i) * (o.rough ?? 0.28);
      let px = x + Math.cos(a) * rx * r, py = y + Math.sin(a) * ry * r;
      if (o.flatBase && py > y) py = Math.min(py, y + ry);
      pts.push([px, py]);
    }
    const sh = (dx, dy) => smooth(pts.map(([px, py]) => [px + dx, py + dy]));
    const lt = o.lit ?? flat(Math.min(rx, ry) * 0.38), dk = o.dark ?? flat(Math.min(rx, ry) * 0.3);
    const lightBand = band === 2 ? 1 : 0, darkBand = 2;
    const children = [{ type: 'path', name, underlay: true, mat: c, shade: 'flat', band, d: smooth(pts) }];
    if (lt > 0) children.push({ type: 'subtract', name, mat: c, shade: 'flat', band: lightBand, shapes: [{ type: 'path', d: smooth(pts) }, { type: 'path', d: sh(lt * 0.6, lt) }] });
    if (dk > 0 && band !== 2) children.push({ type: 'subtract', name, mat: c, shade: 'flat', band: darkBand, shapes: [{ type: 'path', d: smooth(pts) }, { type: 'path', d: sh(-dk * 0.7, -dk) }] });
    return { type: 'group', name: name + '-g', children };
  };
  const nodes = [];
  const add = n => { nodes.push(n); return n; };

  // an arm hanging from its shoulder boulder, turned by the pose about the shoulder; elbow down hangs clear of the trunk
  const arm = side => {
    const isMain = side === main, [sx, sy] = shoulders[side], band = isMain && !back ? 2 : (isMain ? 2 : 1), o = side * 1;
    const fistR = isMain ? 5.6 : 4.4;
    return { type: 'group', name: isMain ? 'main-arm' : 'off-arm', rotate: isMain ? -side * P.main : side * P.off, origin: [sx, sy], children: [
      rock('upper-arm', sx + o * X(1.6), sy + X(5.5), X(3.2), X(4.6), band, { key: side }),
      rock('elbow', sx + o * X(3.6), sy + X(10.5), X(2.6), X(2.4), band, { key: side, n: 6 }),
      rock('forearm', sx + o * X(3), sy + X(14.5), X(3.4), X(4), band, { key: side }),
      rock('fist', sx + o * X(2.6), sy + X(19.5), X(fistR), X(fistR * 0.85), band, { key: side, n: 9 }),
    ] };
  };
  const shoulder = side => {
    const [sx, sy] = shoulders[side], isNear = side === near;
    const r = rock('shoulder', sx, sy - X(0.4), X(isNear ? 6.4 : 5.4), X(isNear ? 5 : 4.3), 1, { key: side, n: 9 });
    if (isNear) crackLine('shoulder', [sx - X(1), sy - X(3.6)], [sx + X(0.2), sy - X(2)], [sx - X(1.4), sy - X(0.4)]);
    return r;
  };
  const legs = () => P.feet.forEach((dy, i) => {
    const side = i ? 1 : -1, lift = dy * Math.max(1, Math.round(L.S)), band = 1;
    const fx = L.w / 2 + side * X(8), hipX = cx + side * X(5.5);
    add(rock('thigh', hipX + side * X(0.8), foot - X(19) + up, X(4.2), X(4.6), band, { key: side }));
    add(rock('shin', fx - side * X(0.3), foot - X(8.5) + lift, X(3.8), X(4.6), band, { key: side }));
    add(rock('knee', (hipX + fx) / 2 + side * X(1.6), foot - X(13.5) + up / 2 + lift / 2, X(2.6), X(2.3), band, { key: side, n: 6 }));
    add(rock('foot', fx - X(1.2), foot - X(2.6) + 1.5 + lift, X(5.2), X(2.6), band, { key: side, flatBase: true, rough: 0.15, dark: 1 }));
  });
  const torso = () => {
    const t = back ? -X(1) : -X(2.5); // the chest hunched forward, toward the heading
    const y0 = foot - X(24) + up, y1 = foot - X(33) + up, y2 = foot - X(41) + up;
    add({ type: 'path', name: 'torso', underlay: true, mat: c, shade: 'flat', band: 2, d: smooth([
      [cx - X(5.5), y0 + X(1)], [cx + X(5), y0 + X(0.5)], [cx + X(9.5) + t * 0.5, y1 + X(1)], [cx + X(11) + t, y2 + X(1)],
      [cx + X(3) + t, y2 - X(1.5)], [cx - X(4) + t, y2 - X(1)], [cx - X(10.5) + t, y2 + X(1.5)], [cx - X(9) + t * 0.5, y1 + X(0.5)],
    ]) });
    add(rock('pelvis', cx, foot - X(23) + up, X(7.4), X(3.6), 2));
    // the chest is piled stones: a great boulder on the near side, a smaller one on the far side, a belly stone
    const nx = cx + near * X(3.5) + t, ny = y2 + X(4.5);
    add(rock('chest', nx, ny, X(6), X(5.4), 1, { n: 9 }));
    add(rock('chest', cx - near * X(4.5) + t, y2 + X(4), X(4.6), X(4.4), 1, { n: 8, key: 'far' }));
    add(rock('belly', cx + t * 0.4 + near * X(0.5), y1 + X(2.5), X(5.4), X(3.4), 1, { n: 8 }));
    if (!back) {
      crackLine('chest', [nx + near * X(2.5), ny - X(4)], [nx + near * X(0.5), ny - X(0.5)], [nx + near * X(1.5), ny + X(3)]);
      crackLine('belly', [cx + t * 0.4 - X(2.5), y1 + X(1.5)], [cx + t * 0.4 - X(0.5), y1 + X(3)], [cx + t * 0.4 + X(1), y1 + X(2)]);
    } else {
      crackLine('hump', [cx + near * X(4.5), sh - X(1.5)], [cx + near * X(3), sh + X(1.5)], [cx + near * X(4), sh + X(4)]);
    }
  };
  // the head: a small squared stone block set low between the shoulders, a little proud of them
  const blockPts = (x, y, hw, hh, key) => {
    const sd = hash('head' + key), j = i => jit(sd, i) * X(0.8);
    return [[x - hw + j(0), y - hh + X(1)], [x - hw + X(1.2), y - hh + j(1)], [x + hw - X(1), y - hh + j(2)], [x + hw + j(3), y - hh + X(1.4)],
      [x + hw - X(0.4), y + hh - X(1)], [x + hw - X(1.6), y + hh], [x - hw + X(1.2), y + hh + j(4)], [x - hw - X(0.3), y + hh - X(1.2)]];
  };
  const head = () => {
    if (back) {
      const hx = cx - X(1.5), hy = sh - X(4.5);
      const hp = blockPts(hx, hy, X(4.2), X(3.6), 'back');
      add({ type: 'path', name: 'head', underlay: true, mat: c, shade: 'flat', band: 1, d: smooth(hp) });
      add({ type: 'subtract', name: 'head', mat: c, shade: 'flat', band: 0, shapes: [{ type: 'path', d: smooth(hp) }, { type: 'path', d: smooth(hp.map(([x, y]) => [x + 1.5, y + 2])) }] });
      add(rock('hump', cx - X(0.5), sh + X(1.5), X(8.5), X(5.2), 1, { n: 9 }));
      // a rune seam cut into the hump: a stave with two slanted branches, faintly glowing in the cut
      const rx = Math.round(cx - X(0.5)), ry = Math.round(sh - X(0.5)), rh = Math.round(X(6));
      decals.push({ name: 'rune', part: 'hump', mat: 'glow', band: 1, shape: [
        { type: 'rect', x: rx, y: ry, w: 1, h: rh },
        { type: 'poly', pts: [[rx - X(2.5), ry], [rx - X(1.5), ry], [rx + 1, ry + X(2.5)], [rx, ry + X(2.5)]] },
        { type: 'poly', pts: [[rx + X(2.5), ry + rh - X(2.5)], [rx + X(2.5) + 1, ry + rh - X(2.5)], [rx + 1, ry + rh], [rx, ry + rh]] },
      ] });
      decals.push({ name: 'seam', part: 'hump', mat: 'cloth', band: 2, shape: { type: 'rect', x: rx + 1, y: ry + 1, w: 1, h: rh - 1 } });
      return;
    }
    const hx = cx - X(3), hy = sh - X(4);
    add(rock('neck', cx - X(2), sh + X(0.5), X(3), X(2.6), 2, { n: 6 }));
    const hp = blockPts(hx, hy, X(4.2), X(4), 'front');
    add({ type: 'path', name: 'head', underlay: true, mat: c, shade: 'flat', band: 1, d: smooth(hp) });
    add({ type: 'subtract', name: 'head', mat: c, shade: 'flat', band: 0, shapes: [{ type: 'path', d: smooth(hp) }, { type: 'path', d: smooth(hp.map(([x, y]) => [x + 1.5, y + 2])) }] });
    add({ type: 'subtract', name: 'head', mat: c, shade: 'flat', band: 2, shapes: [{ type: 'path', d: smooth(hp) }, { type: 'path', d: smooth(hp.map(([x, y]) => [x - 1.5, y - 1.5])) }] });
    // the brow: a dark overhang; under it two deep-set eye slits glow, a gap of stone between them
    const by = Math.round(hy - X(0.5)), ex = Math.round(hx - X(3)), ew = Math.round(X(6));
    add({ type: 'rect', name: 'brow', x: ex - 1, y: by - 1, w: ew + 2, h: 1, color: 'outline' });
    for (const [x0, w0] of [[ex, 3], [ex + ew - 3, 3]]) {
      add({ type: 'rect', name: 'eye', x: x0, y: by, w: w0, h: 1, color: 'glow.1' });
      add({ type: 'rect', name: 'eye', x: x0 + 1, y: by, w: 1, h: 1, color: 'glow.0' });
    }
    add({ type: 'rect', name: 'socket', x: ex, y: by + 1, w: ew, h: 1, mat: c, shade: 'flat', band: 2 });
  };

  add(arm(main));           // the far arm, behind everything
  add(shoulder(main));
  legs();
  torso(); head();
  add(shoulder(near));
  add(arm(near));
  for (const n of nodes) s.add(n);
  let p = ctx.lib.proc(s)
    .add('materialNoise', { part: ['chest', 'belly', 'hump', 'thigh', 'shoulder'], amount: 0.1, scale: 3, seed: ctx.variant ?? 0 });
  for (const d of decals) p = p.add('decal', d);
  const g = p.add('groundShadow', {}).render();
  return isFlipped(ctx) ? g.flip('x') : g;
}

export const anchors = ctx => {
  const L = layout(ctx), { X, cx, sh, back, main, shoulders, P, w } = L, flip = isFlipped(ctx);
  const [sx, sy] = shoulders[main];
  const hand = rot([sx + main * X(2.6), sy + X(19.5)], [sx, sy], -main * P.main);
  const pts = { head: [back ? cx - X(1.5) : cx - X(3), sh - X(8)], hand };
  const out = {};
  for (const [name, [x, y]] of Object.entries(pts)) { const px = Math.round(x); out[name] = [flip ? w - 1 - px : px, Math.round(y)]; }
  out.ground = [w / 2, Math.round(L.foot)];
  return out;
};
