// base.v7: the same source as base.v6, recorded under Robert's choice (2026-11-30 20:08 UTC: Robert chose 'Approve all 8' on the wave 6 card: ship base.v6).
// family-v-cap base.v6 (x1, decorate, from base.v5 whose shape Robert approved 2026-11-27 18:05 UTC): the one decorated
// pass. Robert chose to fix the outline here too (blind 5.5 / own 5.5: a boxy bell of cape with no shoulders or legs,
// could be a priest or wraith; the back a plain block). Outline: the cloak hangs from squared, defined shoulders,
// draws in a little under them and flares to the hem; the high collar flares up and out beside the head (below the
// crown); in front the cloak splits open from the chest to the hem, showing a dark doublet (cloth, a red sash and a
// metal clasp) and the legs and boots; the pale clawed hand is held out to the side at the hip (the sleeve dark), not
// raised against the face; the face is pale (cloth.0) with dark hair and red eyes. From behind the collar stands up
// round the back of the head and the cloak shows folds. Decoration: the cloak (leather, the recolour ramp, still the
// main body area) is shaded as a hanging drape (cyl), its inside and the collar's inside lined in deep red (accent),
// fold lines as decals, a lit rim on the shoulders, ambient occlusion and the rig's ground shadow. The rig, frame,
// ground anchor and animation contract are base.v5's (the hand anchor follows the hand's new rest point).
//
// family-v-cap base.v5 (u1, from base.v3) — SHAPE DRAFT: a tall narrow cloak hanging close from the shoulders to the
// floor wrapping the body (leather, the recolour ramp, the main mass); short collar points; flat materials.
// family-v-cap base.v3 (r3) — from base.v2: ragged hem points and a high stiff collar.
// family-v-cap base.v2 (r2) — from base.v1: attack frames 1-3 rebuilt, the claw arm reaching toward the heading.
// base.v1 (r1) — vampires (glyph V, 1.8 m): a vampire lord on the biped rig (art/lib/beast.v1.js).
import { biped, bipedAnchors } from '../../../lib/beast.v1.js';
export const meta = { brief: 'family-v-cap', pass: 'x1', notes: 'decorated: defined shoulders, flared lined collar, cloak split open over doublet and legs, pale claw out at the side, folds, rim light, ground shadow', mirror: false, recolour: 'leather' };
const H = 1.8;
const REACH = { 1: [-11.5, -1.5], 2: [-12.2, 1.2], 3: [-10.5, 3.5] };
// the claw hand's rest point, out to the side at the hip (in px from the body's centre and the waist)
const REST = [-10, -1.5];
export function render(ctx) {
  const decals = [];
  let marks = null;
  return biped(ctx, k => {
    const { pal, X, Y, cx, baseCx, waist, shoulder, headY, foot, knee, back } = k;
    const f = (ctx.logical ?? ctx.frame) % 4;
    const P2 = (x, y) => `${cx + X(x)} ${y}`, B2 = (x, y) => `${baseCx + X(x)} ${y}`;
    const sweep = ctx.state === 'attack' ? [0, 1, 2, 1][f] : 0;
    const swing = ctx.state === 'walk' ? [1, 0, -1, 0][f] : 0;
    const tr = back ? -1 : 1;
    const trail = 1.2 + (ctx.state === 'walk' ? 0.6 : 0);
    const rx = tr > 0 ? 7.8 + trail : 7.8, lx = tr < 0 ? 7.8 + trail : 7.8 + sweep;
    const hem = foot + Y(0.6);
    // the cloak: squared shoulders (±6.6), drawn in under them (±5.9 at the chest), flaring to a ragged hem
    const cloak = `M${P2(-2.4, shoulder - Y(1.4))} L${P2(2.4, shoulder - Y(1.4))} L${P2(5.6, shoulder - Y(0.9))} Q${P2(6.7, shoulder - Y(0.6))} ${P2(6.6, shoulder + Y(1))} Q${P2(6.4, shoulder + Y(3))} ${P2(5.9, waist - Y(3))} L${B2(rx, hem - Y(1.2))} L${B2(rx - 2.2, hem - Y(2.4))} L${B2(3.4 + swing * 0.5, hem)} L${B2(0.4, hem - Y(2))} L${B2(-2.8 + swing * 0.5, hem)} L${B2(-lx + 2.2, hem - Y(2.4))} L${B2(-lx, hem - Y(1.2) - sweep)} L${P2(-5.9, waist - Y(3))} Q${P2(-6.4, shoulder + Y(3))} ${P2(-6.6, shoulder + Y(1))} Q${P2(-6.7, shoulder - Y(0.6))} ${P2(-5.6, shoulder - Y(0.9))} Z`;
    const cloakNode = { type: 'path', name: 'cloak', underlay: true, mat: pal.leather, shade: 'flat', band: 1, d: cloak };
    if (back) k.worn(() => k.add(cloakNode)); else k.add(cloakNode);
    const t = k.turn; // the opening sits a pixel toward the face's turn (the 3/4 view)
    // the opening's edges (front): narrow at the chest, wide at the hem
    const oL = [[cx - X(1.4) + t, shoulder + Y(1)], [cx - X(1.6) + t, waist], [baseCx - X(3.4) + t + swing * 0.5, hem - Y(1.6)]];
    const oR = [[cx + X(1.6) + t, shoulder + Y(1)], [cx + X(1.9) + t, waist], [baseCx + X(3.6) + t + swing * 0.5, hem - Y(1.6)]];
    if (!back) {
      // the cloak's red lining, seen through the opening
      k.add({ type: 'path', name: 'lining', mat: pal.accent, shade: 'flat', band: 2, d: `M${oL[0].join(' ')} L${oR[0].join(' ')} L${oR[1].join(' ')} L${oR[2][0] + X(0.6)} ${hem} L${oL[2][0] - X(0.6)} ${hem} L${oL[1].join(' ')} Z` });
    }
    // legs and boots (dark), the boots on the pivot row
    k.P.feet.forEach((dy, i) => {
      const kk = i ? 1 : -1, hip = [cx + kk * X(1.2), waist], kn = [baseCx + kk * X(1.6), knee - Y(0.5)], ft = [baseCx + kk * X(1.7), foot - Y(1.4) + dy];
      k.add({ type: 'capsule', name: 'thigh', underlay: true, mat: pal.stone, shade: 'flat', band: 2, a: hip, b: kn, r: X(1.2), r1: X(1.0) });
      k.add({ type: 'capsule', name: 'shin', underlay: true, mat: pal.stone, shade: 'flat', band: 2, a: kn, b: ft, r: X(1.0), r1: X(0.9) });
      k.add({ type: 'ellipse', name: 'boot', cx: baseCx + kk * X(1.9) - X(0.4), cy: foot - Y(0.6) + dy, rx: X(1.6), ry: Y(1.1), mat: pal.hair, shade: 'flat', band: 2 });
    });
    if (!back) {
      // the doublet in the cloak's opening, then the cloak's two front edges falling open over the body
      k.add({ type: 'path', name: 'doublet', underlay: true, mat: pal.cloth, shade: 'flat', band: 2, d: k.sym([[0, shoulder], [3.2, shoulder + Y(0.5)], [2.4, waist - Y(1)], [2.8, waist + Y(1.5)], [0, waist + Y(2)]], cx + t) });
      k.add({ type: 'rect', name: 'sash', x: Math.round(cx - X(2.4) + t), y: Math.round(waist - Y(1)), w: Math.round(X(5)), h: 1, mat: pal.accent, shade: 'flat', band: 1 });
      k.add({ type: 'path', name: 'cloak-front', underlay: true, mat: pal.leather, shade: 'flat', band: 1, d: `M${P2(-5.6, shoulder - Y(0.9))} L${P2(-2.4, shoulder - Y(1.4))} L${oL[0].join(' ')} Q${oL[1].join(' ')} ${oL[2].join(' ')} L${B2(-2.8 + swing * 0.5, hem)} L${B2(-lx + 2.2, hem - Y(2.4))} L${B2(-lx, hem - Y(1.2) - sweep)} L${P2(-5.9, waist - Y(3))} Q${P2(-6.4, shoulder + Y(3))} ${P2(-6.6, shoulder + Y(1))} Q${P2(-6.7, shoulder - Y(0.6))} ${P2(-5.6, shoulder - Y(0.9))} Z` });
      k.add({ type: 'path', name: 'cloak-front', underlay: true, mat: pal.leather, shade: 'flat', band: 1, d: `M${P2(5.6, shoulder - Y(0.9))} L${P2(2.4, shoulder - Y(1.4))} L${oR[0].join(' ')} Q${oR[1].join(' ')} ${oR[2].join(' ')} L${B2(3.4 + swing * 0.5, hem)} L${B2(rx - 2.2, hem - Y(2.4))} L${B2(rx, hem - Y(1.2))} L${P2(5.9, waist - Y(3))} Q${P2(6.4, shoulder + Y(3))} ${P2(6.6, shoulder + Y(1))} Q${P2(6.7, shoulder - Y(0.6))} ${P2(5.6, shoulder - Y(0.9))} Z` });
    }
    // the high collar: flaring up and out beside the head from the shoulders, its inside lined red (front)
    const flipped = ctx.facing === 'e' || ctx.facing === 'n';
    const collarD = sd => `M${cx + sd * X(1.8)} ${shoulder + Y(0.4)} Q${cx + sd * X(3.2)} ${headY + Y(2.4)} ${cx + sd * X(3.4)} ${headY - Y(0.6)} L${cx + sd * X(5.4)} ${headY - Y(3)} Q${cx + sd * X(6.2)} ${headY + Y(2)} ${cx + sd * X(5.6)} ${shoulder - Y(0.9)} Q${cx + sd * X(4)} ${shoulder - Y(0.2)} ${cx + sd * X(1.8)} ${shoulder + Y(0.4)} Z`;
    const liningD = sd => `M${cx + sd * X(2.6)} ${shoulder - Y(0.6)} Q${cx + sd * X(3.6)} ${headY + Y(2.4)} ${cx + sd * X(3.9)} ${headY + Y(0.2)} L${cx + sd * X(4.9)} ${headY - Y(1.4)} Q${cx + sd * X(5.2)} ${headY + Y(2.4)} ${cx + sd * X(4.6)} ${shoulder - Y(1.2)} Z`;
    const collar = [-1, 1].map(sd => ({ type: 'path', name: 'collar', underlay: true, mat: pal.leather, shade: 'flat', band: (sd < 0) !== flipped ? 0 : 1, d: collarD(sd) }));
    if (!back) [-1, 1].forEach(sd => collar.push({ type: 'path', name: 'collar-lining', mat: pal.accent, shade: 'flat', band: 2, d: liningD(sd) }));
    // the head: a pale narrow face with a widow's peak (front), dark hair (back)
    const y = headY + Y(1), wd = X(2.8), cr = Y(4.6), jw = X(1.2), ch = Y(4.8), pt = 0.7;
    const headD = k.smooth([[cx, y - cr], [cx + wd, y - cr * 0.85], [cx + wd * 0.97, y + Y(1)], [cx + jw, y + ch * 0.85], [cx + jw * (1 - pt) * 0.6, y + ch], [cx - jw * (1 - pt) * 0.6, y + ch], [cx - jw, y + ch * 0.85], [cx - wd * 0.97, y + Y(1)], [cx - wd, y - cr * 0.85]]);
    const headNodes = [back
      ? { type: 'path', name: 'head', underlay: true, mat: pal.cloth, shade: 'flat', band: 2, d: headD }
      : { type: 'path', name: 'head', underlay: true, mat: pal.cloth, shade: 'flat', band: 0, d: headD }];
    if (!back) {
      headNodes.push({ type: 'path', name: 'peak', mat: pal.cloth, shade: 'flat', band: 2, d: `M${cx - X(3)} ${y - Y(1)} Q${cx - X(3)} ${y - Y(4.6)} ${cx} ${y - Y(4.6)} Q${cx + X(3)} ${y - Y(4.6)} ${cx + X(3)} ${y - Y(1)} L${cx + X(1.5)} ${y - Y(2.4)} L${cx + t} ${y - Y(0.5)} L${cx - X(1.5)} ${y - Y(2.4)} Z` });
      for (const e of [-X(1.5), X(1.5)]) headNodes.push({ type: 'rect', name: 'eye', x: Math.round(cx + e + t), y: Math.round(y), w: 1, h: 1, color: 'accent.1' });
    }
    // from the front the collar stands behind the head; from behind it stands up round the back of the head
    if (back) k.worn(() => { headNodes.forEach(n => k.add(n)); collar.forEach(n => k.add(n)); });
    else { collar.forEach(n => k.add(n)); headNodes.forEach(n => k.add(n)); }
    // the claw arm: out to the side at the hip at rest (a dark sleeve, a pale hand), reaching on attack frames 1-3
    k.main(() => {
      const sx = cx - X(5), sy = shoulder + Y(1.2);
      let hx, hy, rot = 0;
      if (ctx.state === 'attack' && REACH[f]) { hx = cx + X(REACH[f][0]); hy = shoulder + Y(REACH[f][1]); rot = -k.P.main; }
      else { hx = cx + X(REST[0]); hy = waist + Y(REST[1]); }
      const ex = (sx + hx) / 2 - X(1.2), ey = (sy + hy) / 2 + Y(0.4), r = X(1.1);
      const len = Math.hypot(hx - ex, hy - ey), dx = (hx - ex) / len, dy = (hy - ey) / len;
      const kids = [
        { type: 'capsule', name: 'upper-arm', underlay: true, mat: pal.leather, shade: 'cyl', a: [sx, sy], b: [ex, ey], r: r * 1.15, r1: r },
        { type: 'capsule', name: 'forearm', underlay: true, mat: pal.cloth, shade: 'flat', band: 2, a: [ex, ey], b: [hx, hy], r: r * 0.85, r1: r * 0.7 },
        { type: 'circle', name: 'hand', cx: hx, cy: hy, r: X(1), mat: pal.cloth, shade: 'flat', band: 0 },
        ...[-1, 0, 1].map(d => ({ type: 'capsule', name: 'claw', a: [hx, hy], b: [hx + dx * X(2.3) - dy * X(d * 1), hy + dy * X(2.3) + dx * X(d * 1)], r: X(0.4), mat: pal.cloth, shade: 'flat', band: 0 })),
      ];
      k.add(rot ? { type: 'group', name: 'reach', rotate: rot, origin: k.mainShoulder, children: kids } : { type: 'group', name: 'claw-arm', children: kids });
    });
    // marks: the throat clasp, the fold lines down the cloak, a lit rim along the light-side shoulder
    const line = (x0, y0, x1, y1) => {
      const n = Math.max(1, Math.round(Math.abs(y1 - y0))), out = [];
      for (let i = 0; i <= n; i++) out.push({ type: 'rect', x: Math.round(x0 + (x1 - x0) * i / n), y: Math.round(y0 + (y1 - y0) * i / n), w: 1, h: 1 });
      return out;
    };
    const sg = flipped ? -1 : 1; // the light's side: screen left after the e/n flip
    if (!back) {
      decals.push({ name: 'clasp', part: 'doublet', mat: 'metal', band: 0, shape: { type: 'rect', x: Math.round(cx + t) - 1, y: Math.round(shoulder + Y(0.6)), w: 2, h: 1 } });
      // one fold down each front panel, from below the chest to the hem's inner point
      decals.push({ name: 'fold', part: 'cloak-front', mat: 'leather', band: 2, shape: [
        ...line(cx - X(4) + t, waist - Y(1), baseCx - X(5.2) + swing * 0.5, hem - Y(3.2)),
        ...line(cx + X(4.2) + t, waist - Y(1), baseCx + X(5.6) + swing * 0.5, hem - Y(3.2)),
      ] });
      // the light catches the shoulder on the lit side (screen left after the e/n flip)
      decals.push({ name: 'shoulder-light', part: ['cloak-front', 'upper-arm'], mat: 'leather', band: 0, shape: { type: 'rect', x: Math.round(sg > 0 ? cx - X(6.2) : cx + X(4.2)), y: Math.round(shoulder + Y(0.6)), w: 2, h: 1 } });
    } else {
      // three folds fanning from the shoulders to the hem's points, and a lit fold beside each
      const xs = [[-2.6, -4.6], [0.4, 0.4], [2.8, 4.8]];
      decals.push({ name: 'fold', part: 'cloak', mat: 'leather', band: 2, shape: xs.flatMap(([a, b]) => line(cx + X(a), shoulder + Y(4), baseCx + X(b), hem - Y(3))) });
      decals.push({ name: 'fold-light', part: 'cloak', mat: 'leather', band: 0, shape: line(cx - sg * X(1.6), shoulder + Y(5), baseCx - sg * X(2.6), hem - Y(5)) });
      // the side away from the light in shade: a dark strip down the right edge
      decals.push({ name: 'shade', part: 'cloak', mat: 'leather', band: 2, shape: { type: 'poly', pts: [[cx + sg * X(5), shoulder + Y(1)], [cx + sg * X(6.8), shoulder + Y(1)], [baseCx + sg * X(8.4), hem], [baseCx + sg * X(5.6), hem], [baseCx + sg * X(5.4), hem - Y(3)]] } });
      decals.push({ name: 'shoulder-light', part: ['cloak', 'upper-arm'], mat: 'leather', band: 0, shape: { type: 'rect', x: Math.round(sg > 0 ? cx - X(6.2) : cx + X(4.2)), y: Math.round(shoulder + Y(0.6)), w: 2, h: 1 } });
    }
    marks = { back };
  }, { height: H, proc: p => {
    p = p.add('ao', { part: ['cloak', 'cloak-front', 'doublet'] });
    for (const d of decals) p = p.add('decal', d);
    return p;
  } });
}
export const anchors = ctx => {
  const a = bipedAnchors(ctx, { height: H, eyes: 1.5, hand: L => [L.cx + L.X(REST[0]), L.waist + L.Y(REST[1])] }), f = (ctx.logical ?? ctx.frame) % 4;
  if (ctx.state === 'attack' && REACH[f]) {
    // the reaching hand is drawn unturned: its anchor is the hand point itself (mirrored on e/n)
    const flip = ctx.facing === 'e' || ctx.facing === 'n', [w] = ctx.size;
    const lean = [1, 0, -1, 0][f], cx = w / 2 + lean, sh = (ctx.size[1] - 2) - 21 + [0, 0, 1, 0][f];
    const x = Math.round(cx + REACH[f][0]), y = Math.round(sh + REACH[f][1]);
    a.hand = [flip ? w - 1 - x : x, y];
  }
  return a;
};
