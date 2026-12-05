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
export const meta = { brief: 'npc-bandit', pass: 'u1', notes: 'shape draft: bandana mask and head-scarf, forward lean and lunge, raised falchion, studded-leather jerkin with pauldron', mirror: false };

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
      cap('thigh', pal.cloth, g.band, g.hip, g.knee, 1.8, 1.4);
      cap('shin', pal.cloth, g.band, g.knee, g.foot, 1.4, 1.1);
    }
    legs.forEach((g, i) => F('boot', pal.leather, 2, { type: 'ellipse', cx: g.foot[0] - X(i ? 0 : 0.6), cy: g.foot[1] + Y(0.5), rx: X(2), ry: Y(1.4) }));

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
    path('head', pal.skin, 1, [[hx, hy - cr], [hx + wd, hy - cr * 0.85], [hx + wd * 0.97, hy + Y(1)], [hx + jw, hy + ch * 0.85], [hx + jw * 0.4, hy + ch], [hx - jw * 0.4, hy + ch], [hx - jw, hy + ch * 0.85], [hx - wd * 0.97, hy + Y(1)], [hx - wd, hy - cr * 0.85]]);
    // the head-scarf: tied tight over the crown down to the brow (from behind, down to the nape), knot and tails behind
    const low = back ? Y(3.2) : -Y(1);
    path('head-scarf', pal.accent, 1, [[hx, hy - cr - Y(0.5)], [hx + wd + X(0.4), hy - cr * 0.8], [hx + wd + X(0.5), hy + low], [hx - wd - X(0.5), hy + low], [hx - wd - X(0.4), hy - cr * 0.8]]);
    const kn = back ? [hx + wd - X(0.4), hy - Y(1.4)] : [hx + wd + X(0.4), hy - Y(1.8)];
    const tails = back ? [[X(4.8), Y(4.2)], [X(3), Y(5.4)]] : [[X(4.2), Y(1.2)], [X(3.4), Y(3)]];
    tails.forEach(([dx, dy], i) => path('scarf-tail', pal.accent, i ? 2 : 1, [[kn[0], kn[1] - Y(0.6)], [kn[0] + dx + X(0.5), kn[1] + dy - Y(0.4)], [kn[0] + dx, kn[1] + dy + Y(0.6)], [kn[0], kn[1] + Y(0.6)]]));
    F('scarf-knot', pal.accent, 2, { type: 'circle', cx: kn[0], cy: kn[1], r: X(1.1) });
    // from behind the scarf covers the head down to the nape; no hair shows
    // the bandana mask over the nose and mouth, its point hanging below the chin; an eye slit above it
    k.front(() => {
      path('mask', pal.cloth, 2, [[hx - wd - X(0.6), hy + Y(1.6)], [hx + wd + X(0.3), hy + Y(1.6)], [hx + jw + X(0.6), hy + Y(3.8)], [hx - X(0.8), hy + Y(6.4)], [hx - jw - X(1.4), hy + Y(3.8)]], { underlay: false });
      for (const e of [-X(1.4), X(1.4)]) k.add({ type: 'rect', name: 'eye', x: Math.round(hx + e - 1), y: Math.round(hy), w: 1, h: 1, color: 'outline' });
    });

    // the blade arm: its own arc (the shared pose's turn is undone inside the group); pauldron on the shoulder
    const limb = (side, mat, s, h) => {
      const e = [(s[0] + h[0]) / 2 + side * X(1.6), (s[1] + h[1]) / 2 + Y(0.6)];
      return [
        { type: 'capsule', name: 'upper-arm', underlay: true, mat, shade: 'flat', band: 1, a: s, b: e, r: X(1.4), r1: X(1.2) },
        { type: 'capsule', name: 'forearm', underlay: true, mat, shade: 'flat', band: 1, a: e, b: h, r: X(1.2), r1: X(1) },
      ];
    };
    k.main(() => {
      const [hx2, hy2] = R.hand, a = (R.ang * Math.PI) / 180, u = [Math.sin(a), -Math.cos(a)], n = [Math.cos(a), Math.sin(a)];
      const p = (t, s) => [hx2 + u[0] * X(t) + n[0] * X(s), hy2 + u[1] * Y(t) + n[1] * Y(s)];
      k.add({
        type: 'group', name: 'blade-arm', rotate: -P.main, origin: k.mainShoulder, children: [
          { type: 'path', name: 'blade', underlay: true, mat: pal.metal, shade: 'flat', band: 0, d: smooth([p(1.2, -0.7), p(1.2, 0.7), p(4.6, 1.2), p(6.6, 0.6), p(7.4, -0.4), p(5, -0.8)]) },
          { type: 'capsule', name: 'guard', underlay: true, mat: pal.metal, shade: 'flat', band: 1, a: p(1, -1.6), b: p(1, 1.6), r: X(0.5) },
          { type: 'capsule', name: 'grip', underlay: true, mat: pal.leather, shade: 'flat', band: 2, a: p(-1.2, 0), b: p(0.8, 0), r: X(0.5) },
          ...limb(-1, pal.leather, R.ms, R.hand),
          { type: 'circle', name: 'hand', cx: hx2, cy: hy2, r: X(1.1), mat: pal.skin, shade: 'flat', band: 1 },
          { type: 'ellipse', name: 'pauldron', underlay: true, cx: R.ms[0] - X(0.4), cy: R.ms[1] - Y(0.4), rx: X(2.7), ry: Y(2.3), mat: pal.leather, shade: 'flat', band: 1 },
        ],
      });
    });
    // the bare left arm, held forward and low, fist clenched
    k.off(() => k.add({
      type: 'group', name: 'fist-arm', rotate: -P.off, origin: k.offShoulder, children: [
        ...limb(1, pal.skin, R.os, R.off),
        { type: 'circle', name: 'fist', cx: R.off[0], cy: R.off[1], r: X(1.2), mat: pal.skin, shade: 'flat', band: 2 },
      ],
    }));
  });
}

export const anchors = ctx => {
  const out = personAnchors(ctx, { face: false }), R = rig(ctx), w = ctx.size[0];
  const flip = ctx.facing === 'e' || ctx.facing === 'n', fx = x => (flip ? w - 1 - Math.round(x) : Math.round(x));
  const hx = R.Lo.cx + R.sh(R.Lo.headY);
  out.head = [fx(hx), Math.round(R.Lo.headY - R.Lo.Y(1))];
  out.hand = [fx(R.hand[0]), Math.round(R.hand[1])];
  return out;
};
