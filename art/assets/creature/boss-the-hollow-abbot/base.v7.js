// base.v7: the same source as base.v6, recorded under Robert's choice (Robert chose Approve 4, detail Gloam and Qorra on the wave 8 card (2026-12-02)).
// boss-the-hollow-abbot base.v6 (x1, from base.v5, the shape Robert approved on 2026-12-02) - the one decorated pass.
// Outline notes first (own 6.5, blind 6.5), kept to what they ask; same rig and bone lengths, 64 x 80 frame, ground
// pivot (row 79) and animation contract (idle 2, walk 4, attack 4; anchors ground, hand, head):
//  - the robe's flare is narrowed by about a third (hem rings 12.5/13 -> 8.4/8.8 px, thighs and waist slimmer) and the
//    flare starts lower, so the robe reads long, tall and gaunt; the symmetric scallops are replaced by an uneven, curved
//    hem that hangs lower behind, with one long trailing fold;
//  - a shoulder step under the cowl: the shoulder cape is smaller and ends above the shoulders, which stand out 1-2 px
//    below it; the back views lose their box (the cape no longer squares the back; the hood slopes into the shoulders);
//  - the back (and side) attack contact frames swing the crook on the front's diagonal arc, overhead down to the floor,
//    instead of holding it flat at the waist;
//  - S is turned to the front (the rig's front facing), so the hollow face sits centred in the cowl;
//  - the free hand is a clear bony hand (a bone-coloured palm and two curled fingers round the censer chain; the crook hand is a palm on the staff), and the
//    forearms are bony on the same ramp; the feet only show under the front of the hem (no specks under the W hem).
// Then decoration, inside the line: the robe, cowl, liripipe and sleeves lit in three flat bands from the direction's
// upper-left light (a lit band down the left, a shaded band down the right), robe folds running into the trailing fold,
// a shadowed hem band, a knotted leather cincture with a hanging cord (front), the cowl brim's
// shadow, the dark sleeve mouths, a small gilt pectoral cross on the chest (front) and a gilt crook head with a lit
// edge (gold, bosses only), the censer's pierced bowl, cylinder-lit bony forearms and the crook's staff; the two
// pale eye points in the hollow stay his one bright accent; the ground shadow as before.
// Body stays on the cloth ramp (the family-m-cap recolour ramp, still the largest area); colours from ctx.dir only (R11).
export const meta = { brief: 'boss-the-hollow-abbot', pass: 'x1', notes: 'decorated: gaunt narrower robe with an uneven trailing hem, shoulder step, front S, diagonal back strikes, bony hand; banded lighting, folds, cincture, gilt crook and pectoral', recolour: 'cloth', mirror: false };

export const params = {};

// the game's four map directions are the screen diagonals: e, n and w are drawn as their iso 3/4 turn, s as the front
const TURN = { s: 's', e: 'se', n: 'ne', w: 'nw' };
const TAU = Math.PI * 2;

function layout(ctx) {
  const [w, h] = ctx.size, X = v => (v * w) / 64;
  const ground = h - 1, H = Math.round(38 * h / 80);
  const rig = ctx.lib.rigs.body('biped', ctx, {
    facing: TURN[ctx.facing] ?? ctx.facing, ground, height: H,
    proportions: { hip: 0.02, spine: 0.33, neck: 0.07, head: 0.16, leg_up: 0.21, leg_lo: 0.21, arm_up: 0.19, arm_lo: 0.17, shoulder: 0.92, armSep: 0.2, legSep: 0.07 },
  });
  const P0 = rig.pose(ctx.state, ctx.t), a0 = P0.angles;
  const attack = ctx.state === 'attack', walk = ctx.state === 'walk';
  const f = ((ctx.logical ?? ctx.frame ?? 0) % 4 + 4) % 4;
  const angles = {};
  if (attack) {
    // wind the crook back over the right shoulder, swing it overhead, hook it down ahead (held), recover
    const R = [[-30, 35], [60, 30], [120, 10], [140, 25]][f], lean = [-4, 6, 16, 10][f];
    Object.assign(angles, { armR_up: R[0], armR_lo: R[1], armL_up: 205, armL_lo: -40, spine: lean, neck: 10 - lean * 0.3 });
  } else {
    const sw = walk ? (a0.armL_up ?? 180) - 180 : 0, bob = ctx.state === 'idle' ? (ctx.frame ?? 0) % 2 : 0;
    Object.assign(angles, { armL_up: 205 + sw, armL_lo: -55, armR_up: 160 - sw, armR_lo: -40, spine: 8 + (a0.spine ?? 0), neck: 12 + bob * 2 });
  }
  const P = rig.pose(ctx.state, ctx.t, { angles });
  const { sx, front, side } = rig;
  return { w, h, X, rig, P, sx, front, side, ground, H, attack, walk, f };
}

export function render(ctx) {
  const { pal } = ctx.dir, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx);
  const { X, P: pose, front, side, ground, attack, walk, f } = L;
  const items = [], put = (depth, node) => items.push({ depth, node, i: items.length });
  const D = (bone, fwd = 0, sd = 0) => pose.depth(bone) + fwd * front + sd * L.sx;
  const at = (...a) => pose.at(...a);
  const pt = p => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
  const smooth = pts => {
    const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = pts.length;
    let d = `M${pt(m(pts[n - 1], pts[0]))}`;
    for (let i = 0; i < n; i++) d += ` Q${pt(pts[i])} ${pt(m(pts[i], pts[(i + 1) % n]))}`;
    return d + ' Z';
  };
  const poly = p => `M${p.map(pt).join(' L')} Z`;
  const hull = pts => { const q = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], hi = [];
    for (const p of q) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (const p of q.reverse()) { while (hi.length > 1 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
    return lo.slice(0, -1).concat(hi.slice(0, -1)); };
  const linen = pal.cloth; // the foot wraps: the cloth ramp's light step
  const bone = pal.hair;   // old bone: the hair ramp's pale step, shadowed on its middle step
  const flat = (mat, band = 1) => ({ mat, shade: 'flat', band });
  const ring = (bn, u, rf, rs, up = 0, n = 16, bend = () => [0, 0, 0]) => {
    const out = [];
    for (let k = 0; k < n; k++) {
      const t = (k / n) * TAU, [df, ds, du] = bend(t);
      out.push(at(bn, u, Math.cos(t) * rf + df, Math.sin(t) * rs + ds, up + du));
    }
    return out;
  };
  // scanline span of a set of polygons at row y (for the light bands)
  const span = (polys, y) => {
    let lo = Infinity, hi = -Infinity;
    for (const p of polys) for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) { const x = a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]); lo = Math.min(lo, x); hi = Math.max(hi, x); }
    }
    return lo <= hi ? [lo, hi] : null;
  };
  // a band down the lit (left) or shaded (right) side of a part: share of the width, at least `min` px
  const band = (polys, which, share, min = 1.5, y0 = -Infinity, y1 = Infinity) => {
    const ys = polys.flat().map(p => p[1]), top = Math.max(y0, Math.min(...ys)), bot = Math.min(y1, Math.max(...ys));
    const inner = [], outer = [];
    for (let y = top + 0.5; y <= bot; y += 1) {
      const sp = span(polys, y); if (!sp) continue;
      const wd = Math.max(min, (sp[1] - sp[0]) * share);
      if (which === 'lit') { inner.push([sp[0] + wd, y]); outer.push([sp[0] - 0.4, y]); }
      else { inner.push([sp[1] - wd, y]); outer.push([sp[1] + 0.4, y]); }
    }
    return inner.length > 1 ? { type: 'poly', pts: [...inner, ...outer.reverse()] } : null;
  };
  const decals = [], R = Math.round;
  const decal = (name, part, mat, b, shape) => { if (shape) decals.push({ name, part, mat, band: b, shape }); };

  const phase = walk ? ctx.t ?? 0 : 0;
  const swing = walk ? Math.sin(phase * TAU) : ctx.state === 'idle' ? 0.25 * ((ctx.frame ?? 0) % 2 ? 1 : -1) : attack ? [0, -0.4, -0.9, -0.5][f] : 0;
  const trail = walk ? X(2.6) : attack ? X([0.5, 1.5, 2.5, 1.5][f]) : X(1.2); // the robe streams behind him
  const pureFront = Math.abs(L.sx) < 0.01 && front > 0;

  // --- feet: bony, wrapped, pointed, showing under the front of the hem only
  if (front > 0) for (const n of ['legL', 'legR']) {
    const e = pose.end(`${n}_lo`), toe = at(`${n}_lo`, 1, X(3.2), 0, 0);
    const fy = Math.min(ground, e[1]), tx = pureFront ? e[0] + (n === 'legL' ? -X(1.2) : X(1.2)) : toe[0];
    put(D(`${n}_lo`) + 3, { type: 'path', name: 'foot', underlay: true, d: smooth([[e[0] - X(1.6), fy], [e[0] - X(1.2), fy - X(2.2)], [tx, fy - X(1.2)], [tx + (tx - e[0]) * 0.3, fy]]), ...flat(linen, 0) });
  }

  // --- the robe: lofted through rings (shoulders, a pinched waist, the hips, the knees, the hem). Narrower than v5 by a
  // third, the flare starting lower; an uneven curved hem, lower behind, with one long trailing fold.
  const hipLen = pose.start('hip')[1];
  const hemUp = -(ground - hipLen) - X(0.5);
  const hemBend = t => [-trail * (1 - Math.cos(t)) * 0.5 - (Math.cos(t) < 0 ? X(1.2) * -Math.cos(t) : 0), swing * X(1.4) * (0.4 + 0.6 * (1 - Math.cos(t)) * 0.5), 0];
  const foldT = Math.PI + 0.55; // the trailing fold: behind him, toward his left
  const dt = t => { let d = ((t - foldT) % TAU + TAU) % TAU; return d > Math.PI ? TAU - d : d; };
  const hemDrop = t => -X(1.6) * Math.max(0, -Math.cos(t))                         // hangs lower behind
    - X(3.4) * Math.exp(-Math.pow(dt(t) / 0.32, 2))                                 // the trailing fold's tail
    - X(0.7) * Math.max(0, Math.sin(2 * t + 0.6 + phase * TAU)) - X(0.4) * Math.max(0, Math.sin(5 * t + 1.7)); // uneven
  const HR = [X(8.4), X(8.8)];
  let hemTop = ring('hip', 0, HR[0], HR[1], hemUp + X(1.6), 28, hemBend);
  let hemRag = ring('hip', 0, HR[0], HR[1], hemUp + X(1.6), 56, t => { const b = hemBend(t); return [b[0] - X(1.6) * Math.exp(-Math.pow(dt(t) / 0.4, 2)), b[1], hemDrop(t) - X(1.2)]; });
  const low = Math.max(...hemRag.map(p => p[1])), lift = low - ground; // the lowest hem point stands on the pivot row
  hemTop = hemTop.map(([x, y]) => [x, y - lift]); hemRag = hemRag.map(([x, y]) => [x, y - lift]);
  const shoulders = ring('spine', 0.88, X(4.4), X(7.6), 0, 16);
  const waistR = ring('spine', 0.25, X(3.2), X(4.4), 0, 16);
  const hipR = ring('hip', 0, X(4), X(5), -X(1), 16, t => [-trail * 0.15 * (1 - Math.cos(t)), 0, 0]);
  const knee = ring('hip', 0, X(5.4), X(6.2), -X(13), 16, t => [-trail * 0.45 * (1 - Math.cos(t)) * 0.5, swing * X(0.8), 0]);
  const knees = ['legL_lo', 'legR_lo'].map(n => at(n, 0.05, X(2), 0, 0));
  const robeTop = hull([...shoulders, ...waistR]), robeHips = hull([...waistR, ...hipR]);
  const robeKnee = hull([...hipR, ...knee, ...(walk ? knees : [])]), robeSkirt = hull([...knee, ...hemTop]);
  const robePolys = [robeTop, robeHips, robeKnee, robeSkirt, hemRag];
  put(D('spine') - 0.5, { type: 'union', name: 'robe', underlay: true, shapes: [
    { type: 'path', d: smooth(robeTop) }, { type: 'path', d: smooth(robeHips) }, { type: 'path', d: smooth(robeKnee) },
    { type: 'path', d: smooth(robeSkirt) }, { type: 'path', d: poly(hemRag) },
  ], ...flat(pal.cloth) });
  // robe light: a lit band down the left, a shaded band down the right; the hem's shadowed band
  decal('robe-lit', 'robe', 'cloth', 0, band(robePolys, 'lit', 0.2, 1.5));
  decal('robe-shade', 'robe', 'cloth', 2, band(robePolys, 'shade', 0.3, 2));
  {
    const towards = Math.atan2(L.sx, front); // the body-frame angle facing the viewer
    const vis = t => Math.cos(t - towards) > 0.15;
    const hemFront = hemRag.filter((_, k) => vis((k / 56) * TAU));
    // order the visible hem points left to right, then a strip 1-2 px above them
    const hf = hemFront.slice().sort((a, b) => a[0] - b[0]);
    if (hf.length > 2) decal('hem-shadow', 'robe', 'cloth', 2, { type: 'poly', pts: [...hf, ...hf.slice().reverse().map(([x, y]) => [x, y - X(1.8)])] });
    // folds: from the hips down to the hem on the side facing the viewer; the last runs into the trailing fold
    const folds = [towards - 0.55, towards + 0.25, towards + 1.05];
    folds.forEach((t, i) => {
      const a = at('hip', 0, Math.cos(t) * X(4), Math.sin(t) * X(4.6), -X(4));
      const m = at('hip', 0, Math.cos(t) * X(5.6) - trail * 0.2, Math.sin(t) * X(6.4) + swing * X(0.5), -X(14));
      const hb = hemRag[Math.round((((t % TAU) + TAU) % TAU) / TAU * 56) % 56];
      const b = [hb[0], hb[1] - X(1)];
      const w0 = 0.6, w1 = i === 1 ? 1.4 : 1.1;
      const dark = { type: 'poly', pts: [[a[0] - w0, a[1]], [m[0] - w1 * 0.8, m[1]], [b[0] - w1, b[1]], [b[0] + w1, b[1]], [m[0] + w1 * 0.8, m[1]], [a[0] + w0, a[1]]] };
      if (vis(t)) {
        decal(`fold${i}`, 'robe', 'cloth', 2, dark);
        // a lit ridge on the fold's left
        if (i < 2 && front > 0) decal(`fold-lit${i}`, 'robe', 'cloth', 0, { type: 'poly', pts: [[m[0] - w1 * 0.8 - 1, m[1] + 2], [b[0] - w1 - 1, b[1]], [b[0] - w1, b[1]], [m[0] - w1 * 0.8, m[1] + 2]] });
      }
    });
    // the cincture: a knotted cord at the waist, its end hanging on his left
    const wl = at('spine', 0.2, Math.cos(towards) * X(3.4), Math.sin(towards) * X(4.6), 0);
    const sp = span(robePolys, wl[1]);
    if (sp) {
      decal('cincture', 'robe', 'leather', 1, { type: 'rect', x: R(sp[0]), y: R(wl[1]), w: Math.max(1, R(sp[1] - sp[0])), h: 1 });
      const kx = front > 0 && R(wl[0] - X(1.5) * (pureFront ? 1 : Math.sign(L.sx || 1)));
      if (kx) decal('cord', 'robe', 'leather', 1, { type: 'rect', x: kx, y: R(wl[1]), w: 1, h: R(X(7)) });
      if (kx) decal('cord-knot', 'robe', 'leather', 2, { type: 'rect', x: kx, y: R(wl[1] + X(7)), w: 1, h: 1 });
    }
    // a small gilt pectoral cross on the chest, seen from the front
    if (front > 0.5) {
      const c = at('spine', 0.6, X(3.6), 0, 0), cx = R(c[0]), cy = R(c[1]);
      decal('pectoral', 'robe', 'gold', 1, [{ type: 'rect', x: cx, y: cy - 1, w: 1, h: 4 }, { type: 'rect', x: cx - 1, y: cy, w: 3, h: 1 }]);
      decal('pectoral-lit', 'robe', 'gold', 0, { type: 'rect', x: cx, y: cy - 1, w: 1, h: 1 });
    }
  }

  const handSide = k => pureFront ? (k === 'L' ? X(0.5) : attack ? X(1) : X(2.5)) : X(k === 'L' ? 6 : attack ? 2 : 8.5);
  // --- arms: tapered upper arm, a bell sleeve hanging from the elbow, a bony forearm and hand
  const arm = k => {
    // from the front the arms hang close to the body (the side offsets that read in the 3/4 turns would splay them)
    const o = k === 'L' ? -1 : 1, so = pureFront ? [-X(1.2), -X(1.4), handSide(k) ] : [X(1.5), X(4), handSide(k)];
    const a = at(`arm${k}_up`, 0, 0, o * so[0], 0), e = at(`arm${k}_up`, 1, 0, o * so[1], 0), hnd = at(`arm${k}_lo`, 1, 0, o * so[2], 0);
    const dx = hnd[0] - e[0], dy = hnd[1] - e[1], l = Math.hypot(dx, dy) || 1, d = [dx / l, dy / l];
    const cuff = [e[0] + d[0] * l * 0.55, e[1] + d[1] * l * 0.55];
    const sleeve = [[e[0] - X(1.8), e[1] - X(1)], [e[0] + X(1.8), e[1] - X(1)], [cuff[0] + X(2.4), cuff[1] + X(1.6)], [cuff[0], cuff[1] + X(3)], [cuff[0] - X(2.4), cuff[1] + X(1.6)]];
    const kids = [
      { type: 'capsule', name: `upper-arm${k}`, a, b: e, r: X(2.4), r1: X(1.9), mat: pal.cloth, shade: 'cyl' },
      { type: 'capsule', name: `forearm${k}`, a: e, b: hnd, r: X(1.1), r1: X(0.7), mat: bone, shade: 'cyl' },
      { type: 'path', name: `sleeve${k}`, d: smooth(sleeve), ...flat(pal.cloth) },
    ];
    // the hand: a bony palm past the wrist, two fingers curled (the left round the censer chain)
    const pa = [hnd[0] + d[0] * X(1.6), hnd[1] + d[1] * X(1.6)];
    kids.push({ type: 'capsule', name: `hand${k}`, a: hnd, b: pa, r: X(1.1), r1: X(0.9), ...flat(bone, 0) });
    const nrm = [-d[1] * o, d[0] * o];
    if (k === 'L') for (const j of [0, 1]) {
      const f0 = [pa[0] + nrm[0] * X(0.5 - j), pa[1] + nrm[1] * X(0.5 - j)];
      kids.push({ type: 'capsule', name: `finger${k}`, a: f0, b: [f0[0] + d[0] * X(1.4) + nrm[0] * X(0.8), f0[1] + d[1] * X(1.4) + X(0.9)], r: X(0.5), r1: X(0.4), ...flat(bone, j) });
    }
    put(D(`arm${k}_up`) + 0.5, { type: 'group', name: `arm${k}`, underlay: true, children: kids });
    decal(`sleeve-lit${k}`, `sleeve${k}`, 'cloth', 0, band([sleeve], 'lit', 0.3, 1));
    decal(`sleeve-mouth${k}`, `sleeve${k}`, 'cloth', 2, { type: 'ellipse', cx: cuff[0], cy: cuff[1] + X(2), rx: X(1.7), ry: X(0.9) });
    return { e, hnd, pa };
  };
  const armL = arm('L'), armR = arm('R');

  // --- the censer: a chain from the left hand, the pierced bowl hanging (swinging back on the strike)
  const cs = [armL.pa[0], armL.pa[1] + X(0.6)], chainLen = X(7), cang = attack ? [0.2, -0.5, -0.9, -0.3][f] : walk ? 0.25 * Math.sin(phase * TAU + 1) : 0.08;
  const cb = [cs[0] + Math.sin(cang) * chainLen, Math.min(ground - X(4), cs[1] + Math.cos(cang) * chainLen)];
  put(D('armL_lo') + 0.6, { type: 'group', name: 'censer', underlay: true, children: [
    { type: 'capsule', name: 'chain', a: cs, b: cb, r: X(0.45), ...flat(pal.metal, 1) },
    { type: 'path', name: 'censer-bowl', d: smooth([[cb[0] - X(2.6), cb[1] + X(0.6)], [cb[0], cb[1] - X(1.4)], [cb[0] + X(2.6), cb[1] + X(0.6)], [cb[0] + X(1.6), cb[1] + X(3.2)], [cb[0] - X(1.6), cb[1] + X(3.2)]]), ...flat(pal.metal, 1) },
    { type: 'path', name: 'censer-lid', d: poly([[cb[0] - X(1.2), cb[1]], [cb[0], cb[1] - X(2.6)], [cb[0] + X(1.2), cb[1]]]), ...flat(pal.metal, 0) },
  ] });
  decal('censer-lit', 'censer-bowl', 'metal', 0, { type: 'rect', x: R(cb[0] - X(2.4)), y: R(cb[1]), w: R(X(1.6)), h: R(X(2)) });
  decal('censer-shade', 'censer-bowl', 'metal', 2, [{ type: 'rect', x: R(cb[0] + X(0.8)), y: R(cb[1] + X(0.6)), w: R(X(2)), h: R(X(2.8)) }, { type: 'rect', x: R(cb[0] - X(0.6)), y: R(cb[1] + X(1.2)), w: 1, h: 1 }]);

  // --- the crook, in the right hand. Its direction is a 3D vector (fwd, side, up) projected through the rig.
  // Every facing swings on the same diagonal arc: back over the shoulder, overhead, down ahead to the floor (held).
  const SL = L.H * 1.08;
  const dirs = pureFront
    ? [[-0.4, 0.75, 0.55], [0.4, 0.45, 0.8], [0.6, -0.55, -0.6], [0.4, -0.45, -0.8]]
    : [[-0.5, 0.35, 0.79], [0.55, 0.2, 0.81], [0.75, -0.3, -0.6], [0.5, -0.3, -0.82]];
  const d3 = attack ? dirs[f] : [0.06, 0.1, 1];
  const n3 = Math.hypot(...d3), u3 = d3.map(v => v / n3);
  const S3 = k => at('armR_lo', 1, u3[0] * k, handSide('R') + u3[1] * k, u3[2] * k);
  const M = X(2);
  const inside = p => p[0] >= M + X(2.5) && p[0] <= L.w - 1 - M - X(2.5) && p[1] >= M + X(3) && p[1] <= ground;
  const down = attack ? SL * 0.14 : Math.max(0, (ground - armR.hnd[1]) / Math.max(0.3, u3[2]));
  let up = SL - down;
  { let lo = X(5), hi = up; if (!inside(S3(hi))) { for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (inside(S3(m))) lo = m; else hi = m; } up = lo; } }
  const butt = S3(-down), top = S3(up);
  const tdx = top[0] - butt[0], tdy = top[1] - butt[1], tl = Math.hypot(tdx, tdy) || 1, td = [tdx / tl, tdy / tl];
  const fwdScreen = at('spine', 0.5, X(1), 0, 0)[0] - at('spine', 0.5, 0, 0, 0)[0];
  const curlSide = attack ? 1 : (pureFront ? -1 : fwdScreen <= 0 ? -1 : 1);
  const nrm = [-td[1] * curlSide, td[0] * curlSide];
  const hr = X(2.6), hc = [top[0] + nrm[0] * hr, top[1] + nrm[1] * hr];
  const ang0 = Math.atan2(top[1] - hc[1], top[0] - hc[0]) * 180 / Math.PI;
  const crook = [
    { type: 'capsule', name: 'staff', a: butt, b: top, r: X(0.9), mat: pal.leather, shade: 'cyl' },
    { type: 'arc', name: 'crook-hook', cx: hc[0], cy: hc[1], r: hr, w: Math.max(1, X(1.6)), a0: curlSide > 0 ? ang0 : ang0 - 220, a1: curlSide > 0 ? ang0 + 220 : ang0, ...flat(pal.gold, 1) },
    { type: 'capsule', name: 'crook-knop', a: [top[0] - td[0] * X(1.2), top[1] - td[1] * X(1.2)], b: [top[0] - td[0] * X(2.6), top[1] - td[1] * X(2.6)], r: X(1.3), ...flat(pal.gold, 1) },
  ];
  put(attack && f >= 1 && front > 0 ? D('spine') + 20 : D('armR_lo') + 0.4, { type: 'group', name: 'crook', underlay: true, children: crook });
  decal('hook-lit', 'crook-hook', 'gold', 0, { type: 'rect', x: R(hc[0] - hr - 1), y: R(hc[1] - hr - 1), w: R(hr + 1), h: R(hr + 1) });
  { const kc = [top[0] - td[0] * X(1.9), top[1] - td[1] * X(1.9)]; decal('knop-lit', 'crook-knop', 'gold', 0, { type: 'rect', x: R(kc[0] - X(1.3)), y: R(kc[1] - X(1.3)), w: 2, h: 2 }); }

  // --- the cowl: a big deep hood over the head on a hunched neck, its peak bent back into a long liripipe tail, a
  // small shoulder cape ending above the shoulders (the shoulder step shows below it).
  const showFace = front > 0;
  const cowlPts = [
    ...ring('head', 0.4, X(5.4), X(5.6), 0, 14, t => [Math.cos(t) > 0 ? X(1.6) * Math.cos(t) : 0, 0, 0]),
    ...ring('head', 1, X(3.8), X(4.4), X(0.8), 10),
    at('head', 1, -X(2.6), 0, X(4.2)),
    ...ring('spine', 0.97, X(5), X(6.6), 0, 16),
    ...ring('spine', 0.84, X(5.2), X(6.8), 0, 16, t => [0, 0, Math.cos(t) > 0.6 ? -X(2) * (Math.cos(t) - 0.6) / 0.4 : 0]), // the cape dips to a point at the chest
  ];
  const cowl = hull(cowlPts);
  const hoodD = D('head') + 1;
  put(hoodD, { type: 'path', name: 'cowl', underlay: true, d: smooth(cowl), ...flat(pal.cloth) });
  decal('cowl-lit', 'cowl', 'cloth', 0, band([cowl], 'lit', 0.3, 1.5));
  decal('cowl-shade', 'cowl', 'cloth', 2, band([cowl], 'shade', 0.26, 1.5));
  {
    // the cape's lower edge casts a 1 px shadow line on the robe
    const edge = ring('spine', 0.84, X(5.2), X(6.8), 0, 24, t => [0, 0, Math.cos(t) > 0.6 ? -X(2) * (Math.cos(t) - 0.6) / 0.4 : 0]);
    const lowest = new Map();
    for (const [x, y] of edge) { const k = R(x); if (!lowest.has(k) || lowest.get(k) < y) lowest.set(k, y); }
    const pts = [...lowest.entries()].sort((a, b) => a[0] - b[0]);
    if (pts.length > 2) decal('cape-shadow', 'robe', 'cloth', 2, { type: 'poly', pts: [...pts.map(([x, y]) => [x, y + 0.5]), ...pts.slice().reverse().map(([x, y]) => [x, y + 1.8])] });
  }
  const lp = [at('head', 1, -X(2.2), 0, X(2.6)), at('head', 0.9, -X(5.5), 0, X(2)), at('head', 0.2, -X(7.2), swing * X(0.6), 0), at('spine', 0.75, -X(7.4) - trail * 0.4, swing * X(1), 0), at('spine', 0.45, -X(7) - trail * 0.8, swing * X(1.6), 0)];
  put(showFace ? hoodD - 2 : hoodD + 0.5, { type: 'tube', name: 'liripipe', underlay: true, pts: lp, w: X(2.6), w1: X(1.2), ...flat(pal.cloth) });
  if (!showFace) decal('liripipe-lit', 'liripipe', 'cloth', 0, band([lp.map(([x, y]) => [x - X(1.3), y]).concat(lp.slice().reverse().map(([x, y]) => [x + X(1.3), y]))], 'lit', 0.35, 1));
  if (showFace) {
    // the hollow: a deep dark opening, no face, two pale eye points in it; centred in the cowl
    const fo = pureFront ? at('head', 0.4, X(4.6), 0, -X(0.3)) : at('head', 0.4, X(4.6), 0, -X(0.3));
    const rx = X(4.2) * (pureFront ? 1.05 : 1 - 0.15 * side), ry = X(4.6);
    const hollowPts = [[fo[0], fo[1] - ry], [fo[0] + rx, fo[1] - ry * 0.4], [fo[0] + rx * 0.8, fo[1] + ry * 0.6], [fo[0], fo[1] + ry], [fo[0] - rx * 0.8, fo[1] + ry * 0.6], [fo[0] - rx, fo[1] - ry * 0.4]];
    put(hoodD + 0.1, { type: 'path', name: 'hollow', d: smooth(hollowPts), color: 'cloth.2' });
    // the brim's lit lip round the hollow's top-left
    decal('brim-lit', 'cowl', 'cloth', 0, { type: 'poly', pts: [[fo[0] - rx - 1, fo[1] - ry * 0.4], [fo[0], fo[1] - ry - 1.2], [fo[0] + rx * 0.5, fo[1] - ry - 0.8], [fo[0], fo[1] - ry + 0.2], [fo[0] - rx, fo[1] - ry * 0.4 + 1]] });
    const eyeL = at('head', 0.45, X(4.8), -X(1.5), 0), eyeR = at('head', 0.45, X(4.8), X(1.5), 0);
    for (const ep of [eyeL, eyeR]) put(hoodD + 0.2, { type: 'rect', name: 'eye-point', x: Math.round(ep[0]) - (ep === eyeL ? 1 : 0), y: Math.round(ep[1]), w: 1, h: Math.max(1, Math.round(X(1.2))), color: 'glow.0' });
  }

  items.sort((a, b) => a.depth - b.depth || a.i - b.i).forEach(it => s.add(it.node));
  // a mark is only added where its part shows in this cell (a far sleeve or the censer can be hidden behind the body)
  const ras = s.raster(), W = L.w, seen = new Map();
  for (let p = 0; p < ras.id.length; p++) {
    const id = ras.id[p]; if (id < 0 || (ras.flag[p] & 1)) continue;
    const it = ras.items[id]; if (it.underlay || !it.name) continue;
    if (!seen.has(it.name)) seen.set(it.name, []); seen.get(it.name).push(p);
  }
  const inPoly = (q, x, y) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const [xi, yi] = q[i], [xj, yj] = q[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const inShape = (sh, x, y) => sh.type === 'rect' ? x >= sh.x && x < sh.x + sh.w && y >= sh.y && y < sh.y + sh.h
    : sh.type === 'ellipse' ? ((x - sh.cx) / sh.rx) ** 2 + ((y - sh.cy) / sh.ry) ** 2 <= 1 : inPoly(sh.pts, x, y);
  const lands = d => (seen.get(d.part) ?? []).filter(p => [].concat(d.shape).some(sh => inShape(sh, p % W + 0.5, (p / W | 0) + 0.5))).length >= 2;
  let pr = ctx.lib.proc(s).add('groundShadow', {});
  for (const d of decals) if (lands(d)) pr = pr.add('decal', d);
  return pr.render();
}

export const anchors = ctx => {
  const L = layout(ctx), a = { ...L.rig.anchors(L.P) };
  const hc = L.P.at('head', 0.5);
  a.head = [Math.round(hc[0]), Math.round(hc[1])];
  return a;
};
