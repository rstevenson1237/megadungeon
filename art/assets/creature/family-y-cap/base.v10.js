// base.v10 (new drawing; blind: idle reads as a boulder): all fours redrawn long and low, head clear of the hump and well forward, rounded ears, pale muzzle, a lit back band, four thick legs with gaps; the attack is unchanged.
// base.v9 (redo, from base.v8): two drawn facings; bulkier (bigger hump, body, head), no sub-2 px features (nose, eyes, claws, back-light enlarged).
// base.v8: the same source as base.v4 (the base of finish.v2), recorded under Robert's choice (2026-11-27 16:40 UTC: Robert chose 'Approve 6, keep wolf, bear' on the wave 5 card: keep the shipped art).
// family-y-cap base.v4 (x1, from base.v3) — ONE change (the blind reviewer's): idle and walk go down on all fours, a
// low wide bear with a heavy shoulder hump (~1.0 m at the shoulder), the head carried low and forward with a pale
// snout and round ears, four thick legs that step in the walk; the hump's top is lit with the ramp's top step so the
// back views (n/w) hold a shape instead of a dark blob. No claw dots on the belly. The attack keeps v3's upright
// rearing pose unchanged.
// family-y-cap base.v3 (r3, from base.v1, the best so far) — ONE change (the bear's front read): the forearms hang at
// chest height in idle and walk, claws down (raised only in the attack), so the head is no longer lost between them,
// and the head gets a pale muzzle protruding 3 px past its outline and two clear round ears.
// base.v1 (r1) — bears (glyph Y, 1.6 m): a cave bear on the creature rig (art/lib/beast.v1.js),
// reared on its hind legs to 1.6 m: a massive rounded body, a shoulder hump, a broad head with small round ears and a
// short muzzle, heavy forearms raised with long claws, and a roar (jaw open) in the attack. The fur is the
// recoloured ramp (recolour: leather).
import { creature, groundAnchors } from '../../../lib/beast.v1.js';
export const meta = { brief: 'family-y-cap', pass: 'x1', notes: 'idle/walk on all fours with a lit shoulder hump, head low and forward; attack keeps the upright rear; forearms at chest height outside the attack, protruding pale muzzle, round ears; cave bear reared up: massive body, hump, raised clawed forearms', mirror: false, recolour: 'leather' };
// idle and walk: on all fours, a low wide body with a shoulder hump and the head carried forward
function onAllFours(k) {
  const { pal, depth, step } = k, c = pal.leather, breath = k.state === 'idle' ? k.frame * 0.5 : 0, at = (u, v = 0, h = 0) => k.at(u * 0.85, v, h);
  // v10 new drawing: four thick legs with gaps between them, a long low body, a lit back band, a hump behind the neck and a
  // head carried low and well forward, clear of the hump: round ears, a pale muzzle
  for (const [u, v, ph, r] of [[-6, -3, 0, 2.4], [-6, 3, 0.5, 2.4], [4.4, -3, 0.5, 2.4], [4.4, 3, 0, 2.4]]) {
    const s = step(ph, 1.6, 1.2), hip = at(u, v, 6), foot = at(u + s.du, v, s.dh + 1);
    k.add({ type: 'capsule', name: 'leg', underlay: true, mat: c, shade: 'cyl', a: hip, b: foot, r, r1: r * 0.85 }, depth(u, v) - 100);
    k.add({ type: 'ellipse', name: 'paw', underlay: true, mat: c, shade: 'sphere', cx: foot[0] + k.F[0] * 0.8, cy: foot[1] + 0.4, rx: 2.6, ry: 1.4 }, depth(u, v) - 99.9);
  }
  k.add({ type: 'tube', name: 'body', underlay: true, mat: c, shade: 'cyl', pts: [at(-7, 0, 9 - breath), at(-1, 0, 9.5 - breath), at(5, 0, 9.5 - breath)], w: 10, w1: 9 }, depth(-1));
  const hump = at(3, 0, 13 - breath);
  k.add({ type: 'ellipse', name: 'hump', mat: c, shade: 'sphere', cx: hump[0], cy: hump[1], rx: 5.2, ry: 3.6 }, depth(3) + 0.01);
  k.add({ type: 'tube', name: 'back-light', mat: c, shade: 'flat', band: 0, pts: [at(-6, 0, 13.2 - breath), at(-1, 0, 14.2 - breath), at(4, 0, 15.6 - breath)], w: 2.4, w1: 2.4 }, depth(0) + 0.05);
  const hd = at(11.5, 0, 8.6 - breath), sn = at(15.2, 0, 6.6 - breath);
  const hdDepth = k.back ? depth(-7) : depth(11);
  for (const dv of [-2.8, 2.8]) { const e = at(10.6, dv, 11.6 - breath); k.add({ type: 'circle', name: 'ear', underlay: true, mat: c, shade: 'sphere', cx: e[0], cy: e[1], r: 1.7 }, hdDepth - 0.01); }
  k.add({ type: 'circle', name: 'head', underlay: true, mat: c, shade: 'sphere', cx: hd[0], cy: hd[1], r: 4.4 }, hdDepth);
  if (!k.back) {
    k.add({ type: 'ellipse', name: 'muzzle', underlay: true, mat: pal.skin, shade: 'flat', band: 0, cx: sn[0], cy: sn[1], rx: 3, ry: 2.2 }, hdDepth + 0.01);
    k.add({ type: 'rect', name: 'nose', x: Math.round(sn[0] - 3.2), y: Math.round(sn[1] - 1), w: 3, h: 2, color: 'outline' }, hdDepth + 0.02);
    for (const dv of [-1.4, 1.4]) { const e = at(12, dv, 9.8 - breath); k.add({ type: 'rect', name: 'eye', x: Math.round(e[0]), y: Math.round(e[1]), w: 2, h: 2, color: 'outline' }, hdDepth + 0.02); }
  }
}
export function render(ctx) {
  return creature(ctx, k => {
    if (k.state !== 'attack') return onAllFours(k);
    const { pal, at, depth, step } = k, c = pal.leather, L = k.P.lunge * 4, sway = k.state === 'idle' ? k.frame : 0;
    for (const [v, ph] of [[-3, 0], [3, 0.5]]) {
      const s = step(ph, 1.5, 1);
      k.add({ type: 'ellipse', name: 'hind-leg', underlay: true, mat: c, shade: 'sphere', cx: at(-1 + s.du * 0.5, v, 3 + s.dh)[0], cy: at(-1, v, 3 + s.dh)[1], rx: 3, ry: 4 }, depth(0, v));
      k.add({ type: 'ellipse', name: 'paw', underlay: true, mat: c, shade: 'sphere', cx: at(1 + s.du, v, s.dh)[0], cy: at(1 + s.du, v, s.dh)[1], rx: 2.4, ry: 1.3 }, depth(1, v) + 0.1);
    }
    const body = at(L * 0.5, 0, 12 - sway * 0.5);
    k.add({ type: 'ellipse', name: 'body', underlay: true, mat: c, shade: 'sphere', cx: body[0], cy: body[1], rx: 7.5, ry: 9 }, depth(0) + 0.2);
    k.add({ type: 'ellipse', name: 'hump', underlay: true, mat: c, shade: 'sphere', cx: body[0] + (k.back ? 0 : 1), cy: body[1] - 6, rx: 6, ry: 4 }, depth(0) + (k.back ? 0.5 : 0.15));
    const hd = at(2 + L, 0, 21 - sway * 0.5);
    k.add({ type: 'circle', name: 'head', underlay: true, mat: c, shade: 'sphere', cx: hd[0], cy: hd[1], r: 4 }, depth(0) + 0.6);
    for (const dx of [-3.4, 3.4]) k.add({ type: 'circle', name: 'ear', underlay: true, mat: c, shade: 'sphere', cx: hd[0] + dx, cy: hd[1] - 3.4, r: 1.7 }, depth(0) + 0.55);
    if (!k.back) {
      // a pale muzzle that sticks out 3 px past the head's outline, toward the heading
      k.add({ type: 'ellipse', name: 'muzzle', underlay: true, mat: pal.skin, shade: 'flat', band: 0, cx: hd[0] - 4.5, cy: hd[1] + 1.4, rx: 2.6, ry: 1.8 }, depth(0) + 0.7);
      k.add({ type: 'rect', name: 'nose', x: Math.round(hd[0] - 7), y: Math.round(hd[1] + 0.4), w: 3, h: 2, color: 'outline' }, depth(0) + 0.8);
      if (k.P.open > 0.5) k.add({ type: 'ellipse', name: 'maw', cx: hd[0] - 4.5, cy: hd[1] + 2.8, rx: 1.6, ry: 1, color: 'outline' }, depth(0) + 0.8);
      for (const dx of [-2.6, 0.4]) k.add({ type: 'rect', name: 'eye', x: Math.round(hd[0] + dx), y: Math.round(hd[1] - 1.4), w: 2, h: 2, color: 'outline' }, depth(0) + 0.8);
    }
    for (const sd of [-1, 1]) {
      const sh = [body[0] + sd * 6, body[1] - 5], raised = k.state === 'attack';
      // idle and walk: the forearms hang in front of the chest, claws down; only the attack raises them
      const swing = k.P.walking ? Math.sin((k.P.phase + (sd < 0 ? 0 : 0.5)) * Math.PI * 2) : 0;
      const up = raised ? [6, 3, -2, 2][k.frame % 4] : 0, hand = raised ? [body[0] + sd * 9 - L, body[1] - 5 - up * (sd < 0 ? 1 : 0.6)] : [body[0] + sd * 4.2 + swing * 0.8, body[1] - 1 + (k.state === 'idle' ? k.frame * 0.5 : 0)];
      k.add({ type: 'capsule', name: 'forearm', underlay: true, mat: c, shade: 'cyl', a: sh, b: hand, r: 2.4, r1: 2 }, depth(0) + (k.back ? 0.1 : 0.5));
      for (const d of [-1, 0, 1]) k.add({ type: 'capsule', name: 'claw', a: raised ? [hand[0] + sd * 1.2, hand[1] + d] : [hand[0] + d, hand[1] + 1.2], b: raised ? [hand[0] + sd * 3.2, hand[1] + d * 1.4 - 1] : [hand[0] + d * 1.3, hand[1] + 3.2], r: 0.9, mat: pal.cloth, shade: 'flat', band: 0 }, depth(0) + (k.back ? 0.11 : 0.51));
    }
  }, { ground: 5 });
}
export const anchors = ctx => groundAnchors(ctx, ctx.state === 'attack' ? { head: [2, 0, 21], hand: [0, -9, 19] } : { head: [11.5, 0, 9], hand: [15, 0, 7] }, { lunge: 4, ground: 5 });
