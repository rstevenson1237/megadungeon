// base.v6: the same source as base.v5, recorded under Robert's choice (2026-11-26 14:40 UTC: Robert chose 'Approve 6, keep old sorcerer' on the wave 4 card: ship base.v5).
// npc-bandit base.v5 (x1, from base.v4, whose SHAPE Robert approved on 2026-11-21) — the decoration pass; the outline
// is unchanged. What the shape review asked for, and the materials the draft left flat:
// - Back view: the head-scarf covers only the crown (body mid step, a lit up-left band, a dark tie line at its lower
//   edge), with dark hair at the nape below it; the knot is a dark ring with a lit centre and the tails are folded
//   (mid step with a dark fold), so it no longer reads as a solid orange dome.
// - Torso: the jerkin keeps its mid step, with a lit chest (half-covered) and dark wedges at both sides above the belt (a waist) and a lit chest;
//   rows of studs as light metal pixels (decals on the jerkin and the pauldron); a buckle on the belt.
// - Blade: mid-step steel with a bright cutting edge to the tip.
// - Shading: arms cyl, boots and hands sphere, the head a sphere, the mask with a dark fold; a light materialNoise on the
//   jerkin.
// npc-bandit base.v4 (u1) SHAPE DRAFT — from base.v3, the user's note (Robert, 2026-11-21, art redo wave 4): "Reads
// hostile next to the other people: face covered by a bandana mask, forward aggressive lean, short blade drawn and
// raised, studded leather." Silhouette and form only: flat materials, no decoration layers, no finish.
// - Face: a dark bandana mask over the nose and mouth, its point hanging below the chin (turned to the face's side),
//   only an eye slit of skin between it and a tied head-scarf whose knot and two tails stick out behind the head
//   (no hood any more: the hermit has the hood).
// - Lean: the upper body is sheared forward (toward the facing) from the waist, head furthest, over a crouched lunge:
//   front knee bent forward, back leg braced, knees and elbows drawn as joints.
// - Blade: the hand axe becomes a short broad falchion with a crossguard, drawn and held raised by the head; the
//   attack is its own arc (raised back, overhead, a forward-down slash held at contact, recovery), not the shared
//   pose's turn; an empty scabbard hangs from the left hip.
// - Studded leather: a fitted jerkin with a big rounded pauldron on the blade shoulder and a hem cut into three tabs;
//   the far (left) arm is bare. The studs themselves are decoration and wait for the shape approval.
// Same 32 x 40 frame, ground anchor and shared person body (art/lib/person.v1.js) as base.v3.
import { person, personAnchors, layout } from '../../../lib/person.v1.js';
export const meta = { brief: 'npc-bandit', pass: 'x1', notes: 'decorated: back-view scarf knot and tails over a hair nape, shaded waist and jerkin studs, bright blade edge', mirror: false };

const LEAN = 2.4; // px the shoulders sit forward of the hips

// the blade hand per state and frame: where it is relative to the right shoulder, and the blade's angle (0 up,
// negative toward the facing)
const HAND = {
  idle: [[-2.5, -4.5, -35], [-2.5, -4.2, -33]],
  walk: [[-2.5, -4.5, -35], [-2.5, -4.8, -38], [-2.5, -4.5, -35], [-2.5, -4.8, -38]],
  attack: [[2.5, -11, 40], [-1, -12, -60], [-5.5, 2, -125], [-3.5, -3.5, -40]],
  hurt: [[1, -10, 55], [0, -8.5, 20]],
};
// the bare left hand, relative to the left shoulder
const OFF = {
  idle: [[-1.5, 6.5], [-1.5, 6.8]],
  walk: [[-2, 6.5], [-1.5, 6.8], [-1, 6.5], [-1.5, 6.8]],
  attack: [[0.5, 6], [-1, 6.5], [1.8, 5], [0, 6.5]],
  hurt: [[1.5, 5], [0.5, 6]],
};

function rig(ctx) {
  const Lo = layout(ctx), { X, Y, waist, shoulder } = Lo;
  const sh = y => (y >= waist ? 0 : -X(LEAN) * Math.min((waist - y) / (waist - shoulder), 1.6));
  const at = (x, y) => [x + sh(y), y];
  const st = HAND[ctx.state] ? ctx.state : 'idle', f = ctx.logical ?? ctx.frame;
  const hp = HAND[st][f % HAND[st].length], op = OFF[st][f % OFF[st].length];
  const ms = at(Lo.cx - X(5), shoulder + Y(1.2)), os = at(Lo.cx + X(4.4), shoulder + Y(1.2));
  return { Lo, sh, at, ms, os, hand: [ms[0] + X(hp[0]), ms[1] + Y(hp[1])], ang: hp[2], off: [os[0] + X(op[0]), os[1] + Y(op[1])] };
}

export function render(ctx) {
  const R = rig(ctx);
  return person(ctx, k => {
    const { pal, X, Y, cx, baseCx, waist, shoulder, headY, foot, knee, P, back, smooth } = k;
    const { at, sh } = R;
    const F = (name, mat, band, extra) => k.add({ name, mat, shade: 'flat', band, ...extra });
    const path = (name, mat, band, pts, extra = {}) => F(name, mat, band, { type: 'path', underlay: true, d: smooth(pts), ...extra });
    const cap = (name, mat, band, a, b, r, r1 = r) => F(name, mat, band, { type: 'capsule', underlay: true, a, b, r: X(r), r1: X(r1) });

    // legs: a crouched lunge, the front (right) leg's knee bent forward, the back leg braced; the feet step by the pose
    const legs = [
      { hip: [cx - X(2), waist], knee: [baseCx - X(4.4), knee - Y(0.6)], foot: [baseCx - X(3.8), foot - Y(1.5) + P.feet[0]], band: 1 },
      { hip: [cx + X(2), waist], knee: [baseCx + X(3.6), knee - Y(0.2)], foot: [baseCx + X(3.4), foot - Y(1.5) + P.feet[1]], band: 2 },
    ];
    for (const g of legs.slice().reverse()) {
      const sh2 = {};
      F('thigh', pal.cloth, g.band, { type: 'capsule', underlay: true, a: g.hip, b: g.knee, r: X(1.8), r1: X(1.4), ...sh2 });
      F('shin', pal.cloth, g.band, { type: 'capsule', underlay: true, a: g.knee, b: g.foot, r: X(1.4), r1: X(1.1), ...sh2 });
    }
    legs.forEach((g, i) => F('boot', pal.leather, 2, { shade: 'sphere', type: 'ellipse', cx: g.foot[0] - X(i ? 0 : 0.6), cy: g.foot[1] + Y(0.5), rx: X(2), ry: Y(1.4) }));

    // the empty scabbard at the left hip, hanging back
    cap('scabbard', pal.leather, 2, [cx + X(3.6), waist + Y(0.5)], [cx + X(6.6), waist + Y(6.2)], 0.9, 0.6);

    // studded-leather jerkin, sheared forward above the waist; the hem cut into three tabs
    path('jerkin', pal.leather, 1, [at(cx, shoulder - Y(0.6)), at(cx + X(4.4), shoulder + Y(0.2)), at(cx + X(4.6), shoulder + Y(3)), at(cx + X(3.5), waist - Y(1.2)), [cx + X(4), waist + Y(1)], [cx - X(4.4), waist + Y(1)], at(cx - X(4.2), waist - Y(1.2)), at(cx - X(5.2), shoulder + Y(3)), at(cx - X(5.2), shoulder + Y(0.2))]);
    [[-3, 1.6], [0, 1.4], [3, 1.6]].forEach(([dx, hw]) => path('jerkin-tab', pal.leather, 1, [[cx + X(dx - hw), waist], [cx + X(dx + hw), waist], [cx + X(dx + hw * 0.9), waist + Y(3)], [cx + X(dx), waist + Y(3.8)], [cx + X(dx - hw * 0.9), waist + Y(3)]]));
    cap('belt', pal.leather, 2, [cx - X(4.3), waist], [cx + X(4), waist], 0.9);

    // neck, then the head (egg-shaped), leaned furthest forward
    const hx = cx + sh(headY), hy = headY;
    cap('neck', pal.skin, 1, [cx + sh(hy + Y(3)), hy + Y(3)], at(cx, shoulder), 1.2);
    const wd = X(3), cr = Y(4.2), jw = X(1.7), ch = Y(4.3);
    path('head', pal.skin, 1, [[hx, hy - cr], [hx + wd, hy - cr * 0.85], [hx + wd * 0.97, hy + Y(1)], [hx + jw, hy + ch * 0.85], [hx + jw * 0.4, hy + ch], [hx - jw * 0.4, hy + ch], [hx - jw, hy + ch * 0.85], [hx - wd * 0.97, hy + Y(1)], [hx - wd, hy - cr * 0.85]], { shade: 'sphere' });
    // the head-scarf: tied tight over the crown down to the brow (from behind, down to the nape), knot and tails behind
    const low = back ? Y(3.2) : -Y(1);
    path('head-scarf', pal.accent, 1, [[hx, hy - cr - Y(0.5)], [hx + wd + X(0.4), hy - cr * 0.8], [hx + wd + X(0.5), hy + low], [hx - wd - X(0.5), hy + low], [hx - wd - X(0.4), hy - cr * 0.8]]);
    // from behind: the scarf covers only the crown; dark hair shows at the nape below its tie line
    k.rear(() => {
      F('nape-hair', pal.hair, 1, { type: 'path', d: smooth([[hx - wd + X(0.2), hy - Y(0.8)], [hx + wd - X(0.2), hy - Y(0.8)], [hx + wd - X(0.3), hy + low - Y(0.6)], [hx + jw, hy + low], [hx - jw, hy + low], [hx - wd + X(0.3), hy + low - Y(0.6)]]) });
      F('scarf-tie', pal.accent, 2, { type: 'rect', x: Math.round(hx - wd + 0.5), y: Math.round(hy - Y(1.2)), w: Math.round(2 * wd - 1), h: 1 });
    });
    // a lit band along the scarf's up-left edge
    F('scarf-lit', pal.accent, 0, { type: 'path', d: smooth([[hx - X(0.6), hy - cr - Y(0.2)], [hx - wd - X(0.1), hy - cr * 0.75], [hx - wd - X(0.2), hy - Y(2)], [hx - wd + X(0.8), hy - cr * 0.6]]) });
    const kn = back ? [hx + wd - X(0.4), hy - Y(1.4)] : [hx + wd + X(0.4), hy - Y(1.8)];
    const tails = back ? [[X(4.8), Y(4.2)], [X(3), Y(5.4)]] : [[X(4.2), Y(1.2)], [X(3.4), Y(3)]];
    tails.forEach(([dx, dy], i) => {
      path('scarf-tail', pal.accent, i ? 2 : 1, [[kn[0], kn[1] - Y(0.6)], [kn[0] + dx + X(0.5), kn[1] + dy - Y(0.4)], [kn[0] + dx, kn[1] + dy + Y(0.6)], [kn[0], kn[1] + Y(0.6)]]);
      // a fold down the near tail
      if (!i) F('scarf-fold', pal.accent, 2, { type: 'capsule', a: [kn[0] + X(1), kn[1] + Y(0.4)], b: [kn[0] + dx * 0.8, kn[1] + dy * 0.8 + Y(0.2)], r: X(0.4) });
    });
    // the knot: a dark ring with a lit pinch in the middle
    F('scarf-knot', pal.accent, 2, { type: 'circle', cx: kn[0], cy: kn[1], r: X(1.1) });
    F('scarf-knot-lit', pal.accent, 0, { type: 'rect', x: Math.round(kn[0] - 0.5), y: Math.round(kn[1] - 0.5), w: 1, h: 1 });
    // from behind the scarf covers the head down to the nape; no hair shows
    // the bandana mask over the nose and mouth, its point hanging below the chin; an eye slit above it
    k.front(() => {
      path('mask', pal.cloth, 2, [[hx - wd - X(0.6), hy + Y(1.6)], [hx + wd + X(0.3), hy + Y(1.6)], [hx + jw + X(0.6), hy + Y(3.8)], [hx - X(0.8), hy + Y(6.4)], [hx - jw - X(1.4), hy + Y(3.8)]], { underlay: false });
      // a fold across the mask, one step lighter, toward the light
      F('mask-fold', pal.cloth, 1, { type: 'capsule', a: [hx - wd + X(0.4), hy + Y(2.6)], b: [hx - X(0.2), hy + Y(3.4)], r: X(0.4) });
      for (const e of [-X(1.4), X(1.4)]) k.add({ type: 'rect', name: 'eye', x: Math.round(hx + e - 1), y: Math.round(hy), w: 1, h: 1, color: 'outline' });
    });

    // the blade arm: its own arc (the shared pose's turn is undone inside the group); pauldron on the shoulder
    const limb = (side, mat, s, h) => {
      const e = [(s[0] + h[0]) / 2 + side * X(1.6), (s[1] + h[1]) / 2 + Y(0.6)];
      return [
        { type: 'capsule', name: 'upper-arm', underlay: true, mat, shade: 'cyl', a: s, b: e, r: X(1.4), r1: X(1.2) },
        { type: 'capsule', name: 'forearm', underlay: true, mat, shade: 'cyl', a: e, b: h, r: X(1.2), r1: X(1) },
      ];
    };
    k.main(() => {
      const [hx2, hy2] = R.hand, a = (R.ang * Math.PI) / 180, u = [Math.sin(a), -Math.cos(a)], n = [Math.cos(a), Math.sin(a)];
      const p = (t, s) => [hx2 + u[0] * X(t) + n[0] * X(s), hy2 + u[1] * Y(t) + n[1] * Y(s)];
      k.add({
        type: 'group', name: 'blade-arm', rotate: -P.main, origin: k.mainShoulder, children: [
          { type: 'path', name: 'blade', underlay: true, mat: pal.metal, shade: 'flat', band: 1, d: smooth([p(1.2, -0.7), p(1.2, 0.7), p(4.6, 1.2), p(6.6, 0.6), p(7.4, -0.4), p(5, -0.8)]) },
          // the bright cutting edge along the belly and to the tip
          { type: 'capsule', name: 'blade-edge', mat: pal.metal, shade: 'flat', band: 0, a: p(1.8, 0.4), b: p(4.8, 0.6), r: X(0.4) },
          { type: 'capsule', name: 'blade-tip', mat: pal.metal, shade: 'flat', band: 0, a: p(4.8, 0.6), b: p(6.4, 0), r: X(0.4) },
          { type: 'capsule', name: 'guard', underlay: true, mat: pal.metal, shade: 'flat', band: 1, a: p(1, -1.6), b: p(1, 1.6), r: X(0.5) },
          { type: 'capsule', name: 'grip', underlay: true, mat: pal.leather, shade: 'flat', band: 2, a: p(-1.2, 0), b: p(0.8, 0), r: X(0.5) },
          ...limb(-1, pal.leather, R.ms, R.hand),
          { type: 'circle', name: 'hand', cx: hx2, cy: hy2, r: X(1.1), mat: pal.skin, shade: 'flat', band: 1 },
          { type: 'ellipse', name: 'pauldron', underlay: true, cx: R.ms[0] - X(0.4), cy: R.ms[1] - Y(0.4), rx: X(2.7), ry: Y(2.3), mat: pal.leather, shade: 'sphere' },
        ],
      });
    });
    // the bare left arm, held forward and low, fist clenched
    k.off(() => k.add({
      type: 'group', name: 'fist-arm', rotate: -P.off, origin: k.offShoulder, children: [
        ...limb(1, pal.skin, R.os, R.off),
        { type: 'circle', name: 'fist', cx: R.off[0], cy: R.off[1], r: X(1.2), mat: pal.skin, shade: 'sphere' },
      ],
    }));
  }, { proc: (pr, k) => decorate(pr, k, R) });
}

// the jerkin's waist and studs, the pauldron's studs and the belt buckle, as decals on their parts
function decorate(pr, k, R) {
  const { X, Y, cx, waist, shoulder, back } = k, { at } = R;
  const px = ([x, y]) => ({ type: 'rect', x: Math.round(x), y: Math.round(y), w: 1, h: 1 });
  pr = pr.add('materialNoise', { part: 'jerkin', amount: 0.12 });
  // a waist: dark wedges on both sides above the belt
  const wedge = s => ({ type: 'poly', pts: [at(cx + s * X(5), shoulder + Y(4)), at(cx + s * X(3.5), waist - Y(2.4)), [cx + s * X(3.6), waist], [cx + s * X(4.8), waist], at(cx + s * X(4.4), waist - Y(1.2))] });
  pr = pr.add('decal', { name: 'waist', part: 'jerkin', mat: 'leather', band: 2, shape: [wedge(-1), wedge(1)] });
  // a lit chest toward the light (up-left)
  pr = pr.add('decal', { name: 'chest-lit', part: 'jerkin', mat: 'leather', band: 0, shape: { type: 'ellipse', cx: at(cx - X(1.4), shoulder + Y(2.4))[0], cy: shoulder + Y(2.4), rx: X(1.6), ry: Y(1.3) } });
  // studs: three staggered rows across the chest and belly, light metal pixels
  const studs = [];
  [[shoulder + Y(1.8), [-2.4, 0, 2.4]], [shoulder + Y(4.2), [-1.2, 1.2]], [waist - Y(2.4), [-2, 0, 2]]].forEach(([y, xs]) => xs.forEach(dx => studs.push(px(at(cx + X(dx) - (back ? 0 : 0.5), y)))));
  pr = pr.add('decal', { name: 'studs', part: 'jerkin', mat: 'metal', band: 0, shape: studs });
  // two studs on the pauldron, its rim
  const [mx, my] = R.ms;
  pr = pr.add('decal', { name: 'pauldron-studs', part: 'pauldron', mat: 'metal', band: 0, shape: [px([mx - X(1.8), my + Y(0.6)]), px([mx + X(0.4), my + Y(1.2)])] });
  if (!back) pr = pr.add('decal', { name: 'buckle', part: 'belt', mat: 'metal', band: 0, shape: { type: 'rect', x: Math.round(cx - X(2.4)), y: Math.round(waist) - 1, w: 2, h: 2 } });
  return pr;
}

export const anchors = ctx => {
  const out = personAnchors(ctx, { face: false }), R = rig(ctx), w = ctx.size[0];
  const flip = ctx.facing === 'e' || ctx.facing === 'n', fx = x => (flip ? w - 1 - Math.round(x) : Math.round(x));
  const hx = R.Lo.cx + R.sh(R.Lo.headY);
  out.head = [fx(hx), Math.round(R.Lo.headY - R.Lo.Y(1))];
  out.hand = [fx(R.hand[0]), Math.round(R.hand[1])];
  return out;
};
