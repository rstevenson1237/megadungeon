// boss-the-hollow-abbot base.v5 (u1, from base.v4, the version the owner saw) — SHAPE DRAFT for the owner's redo (Robert,
// art redo wave 8: "A flowing robe, not a stiff flat-hemmed trapezoid; a cowl and a hollow face that read."). Silhouette
// and form only: flat materials, no proc layers but the ground shadow, no decals, no finish. Same design (an undead abbot
// in a cowl, a crook in the right hand, a censer on a chain in the left), same 64 x 80 frame, the same 2.7 m height
// (about 43 px to the cowl's peak) and the same animation contract (idle 2, walk 4, attack 4; anchors ground, hand, head).
// The one change is the shape, redrawn on the shared biped rig (`ctx.lib.rigs.body`) so every facing is its iso 3/4 turn
// (s = front to the lower left, e = front to the lower right, n = back to the upper right, w = back to the upper left):
//  - the robe flows: it is lofted through rings in the body's own frame (shoulders, a pinched waist, the thighs, the hem),
//    so it narrows at the waist and flares to a wide, round, scalloped hem whose tails hang unevenly; it trails behind
//    him and swings with the walk, the leading knee presses the cloth forward, and bony wrapped feet show under the front;
//  - the cowl is his exaggerated part: a big, deep hood with a peak that bends back into a long liripipe tail hanging
//    down his back, and a shoulder cape below it; from the front its opening is a deep dark hollow (no face) with two
//    pale eye points in it (the one bright accent), set toward the facing so the 3/4 turn reads;
//  - the head is pushed forward on a hunched neck; tapered arms bend at the elbow under bell sleeves, bony wrists and
//    hands; the attack swings the crook back over the shoulder, overhead, and hooks it down ahead (held), then recovers.
// Feet now stand on the pivot row (79): the ground anchor moves from row 78 (beast.v1's biped) to row 79.
// Body stays on the cloth ramp (the family-m-cap recolour ramp); colours from ctx.dir only (R11).
export const meta = { brief: 'boss-the-hollow-abbot', pass: 'u1', notes: 'shape draft: flowing lofted robe with a scalloped trailing hem, huge cowl with liripipe tail and a dark hollow face, 3/4 facings', recolour: 'cloth', mirror: false };

export const params = {};

// the game's four map directions are the screen diagonals: each facing is drawn as its iso 3/4 turn
const TURN = { s: 'sw', e: 'se', n: 'ne', w: 'nw' };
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
  const linen = pal.cloth; // the wraps and bones: the cloth ramp's light step
  const flat = (mat, band = 1) => ({ mat, shade: 'flat', band });
  // a ring of points round a bone in the body's own frame (forward, side), turned and projected with the facing
  const ring = (bone, u, rf, rs, up = 0, n = 16, bend = () => [0, 0, 0]) => {
    const out = [];
    for (let k = 0; k < n; k++) {
      const t = (k / n) * TAU, [df, ds, du] = bend(t);
      out.push(at(bone, u, Math.cos(t) * rf + df, Math.sin(t) * rs + ds, up + du));
    }
    return out;
  };
  const phase = walk ? ctx.t ?? 0 : 0;
  const swing = walk ? Math.sin(phase * TAU) : ctx.state === 'idle' ? 0.25 * ((ctx.frame ?? 0) % 2 ? 1 : -1) : attack ? [0, -0.4, -0.9, -0.5][f] : 0;
  const trail = walk ? X(2.6) : attack ? X([0.5, 1.5, 2.5, 1.5][f]) : X(1.2); // the robe streams behind him

  // --- feet: bony, wrapped, pointed, showing under the front of the hem
  for (const n of ['legL', 'legR']) {
    const e = pose.end(`${n}_lo`), toe = at(`${n}_lo`, 1, X(3.2), 0, 0);
    const fy = Math.min(ground, e[1]);
    put(D(`${n}_lo`) + 3, { type: 'path', name: 'foot', underlay: true, d: smooth([[e[0] - X(1.6), fy], [e[0] - X(1.2), fy - X(2.2)], [toe[0], fy - X(1.2)], [toe[0] + (toe[0] - e[0]) * 0.3, fy]]), ...flat(linen, 0) });
  }

  // --- the robe, lofted through rings: shoulders, pinched waist, thighs, a wide scalloped hem that trails and swings
  const hipLen = pose.start('hip')[1];
  const hemUp = -(ground - hipLen) - X(0.5);
  const hemBend = t => [-trail * (1 - Math.cos(t)) * 0.5, swing * X(1.8) * (0.4 + 0.6 * (1 - Math.cos(t)) * 0.5), 0];
  const scallop = t => -X(2.6) * Math.pow(Math.max(0, Math.cos(5 * t + 0.9 + phase * TAU)), 2) - X(1.4) * Math.max(0, Math.cos(3 * t + 2.1)); // tails hang lower
  let hemTop = ring('hip', 0, X(12.5), X(13), hemUp + X(1.6), 28, hemBend);
  let hemRag = ring('hip', 0, X(12.5), X(13), hemUp + X(1.6), 56, t => { const b = hemBend(t); return [b[0], b[1], scallop(t) - X(1.6)]; });
  const low = Math.max(...hemRag.map(p => p[1])), lift = low - ground; // the lowest hem tail stands on the pivot row
  hemTop = hemTop.map(([x, y]) => [x, y - lift]); hemRag = hemRag.map(([x, y]) => [x, y - lift]);
  const shoulders = ring('spine', 0.9, X(4.4), X(7.4), 0, 16);
  const waistR = ring('spine', 0.25, X(3.6), X(5), 0, 16);
  const hipR = ring('hip', 0, X(4.6), X(5.8), -X(1), 16, t => [-trail * 0.15 * (1 - Math.cos(t)), 0, 0]);
  const thigh = ring('hip', 0, X(7.2), X(8.4), -X(9), 16, t => [-trail * 0.45 * (1 - Math.cos(t)) * 0.5, swing * X(0.8), 0]);
  // the leading knee presses the robe forward
  const knees = ['legL_lo', 'legR_lo'].map(n => at(n, 0.05, X(2), 0, 0));
  const robe = [
    { type: 'path', name: 'robe-top', d: smooth(hull([...shoulders, ...waistR])), ...flat(pal.cloth) },
    { type: 'path', name: 'robe-hips', d: smooth(hull([...waistR, ...hipR])), ...flat(pal.cloth) },
    { type: 'path', name: 'robe-thigh', d: smooth(hull([...hipR, ...thigh, ...(walk ? knees : [])])), ...flat(pal.cloth) },
    { type: 'path', name: 'robe-skirt', d: smooth(hull([...thigh, ...hemTop])), ...flat(pal.cloth) },
    { type: 'path', name: 'robe-hem', d: poly(hemRag), ...flat(pal.cloth) },
  ];
  put(D('spine') - 0.5, { type: 'group', name: 'robe', underlay: true, children: robe });

  // --- arms: tapered upper arm, a bell sleeve hanging from the elbow, a bony forearm and hand
  const arm = k => {
    const o = k === 'L' ? -1 : 1, a = at(`arm${k}_up`, 0, 0, o * X(1.5), 0), e = at(`arm${k}_up`, 1, 0, o * X(4), 0), hnd = at(`arm${k}_lo`, 1, 0, o * X(k === 'L' ? 6 : attack ? 2 : 8.5), 0);
    const dx = hnd[0] - e[0], dy = hnd[1] - e[1], l = Math.hypot(dx, dy) || 1, d = [dx / l, dy / l];
    const cuff = [e[0] + d[0] * l * 0.55, e[1] + d[1] * l * 0.55];
    const kids = [
      { type: 'capsule', name: 'upper-arm', a, b: e, r: X(2.4), r1: X(1.9), ...flat(pal.cloth) },
      { type: 'capsule', name: 'forearm', a: e, b: hnd, r: X(1.2), r1: X(0.8), ...flat(linen, 0) },
      // the bell sleeve: wide at the cuff and drooping below it
      { type: 'path', name: 'sleeve', d: smooth([[e[0] - X(1.8), e[1] - X(1)], [e[0] + X(1.8), e[1] - X(1)], [cuff[0] + X(2.6), cuff[1] + X(1.8)], [cuff[0], cuff[1] + X(3.2)], [cuff[0] - X(2.6), cuff[1] + X(1.8)]]), ...flat(pal.cloth) },
      { type: 'circle', name: 'hand', cx: hnd[0], cy: hnd[1], r: X(1.4), ...flat(linen, 0) },
    ];
    put(D(`arm${k}_up`) + 0.5, { type: 'group', name: `arm${k}`, underlay: true, children: kids });
    return { e, hnd };
  };
  const armL = arm('L'), armR = arm('R');

  // --- the censer: a chain from the left hand, the pierced bowl hanging (swinging back on the strike)
  const cs = armL.hnd, chainLen = X(7), cang = attack ? [0.2, -0.5, -0.9, -0.3][f] : walk ? 0.25 * Math.sin(phase * TAU + 1) : 0.08;
  const cb = [cs[0] + Math.sin(cang) * chainLen, Math.min(ground - X(4), cs[1] + Math.cos(cang) * chainLen)];
  put(D('armL_lo') + 0.6, { type: 'group', name: 'censer', underlay: true, children: [
    { type: 'capsule', name: 'chain', a: cs, b: cb, r: X(0.45), ...flat(pal.metal, 1) },
    { type: 'path', name: 'censer-bowl', d: smooth([[cb[0] - X(2.6), cb[1] + X(0.6)], [cb[0], cb[1] - X(1.4)], [cb[0] + X(2.6), cb[1] + X(0.6)], [cb[0] + X(1.6), cb[1] + X(3.2)], [cb[0] - X(1.6), cb[1] + X(3.2)]]), ...flat(pal.metal, 1) },
    { type: 'path', name: 'censer-lid', d: poly([[cb[0] - X(1.2), cb[1]], [cb[0], cb[1] - X(2.6)], [cb[0] + X(1.2), cb[1]]]), ...flat(pal.metal, 1) },
  ] });

  // --- the crook, in the right hand. Its direction is a 3D vector (fwd, side, up) projected through the rig.
  const SL = L.H * 1.08;
  const dirs = [[-0.5, 0.35, 0.79], [0.55, 0.2, 0.81], [0.9, -0.4, -0.12], [0.75, -0.3, -0.5]];
  const d3 = attack ? dirs[f] : [0.06, 0.1, 1];
  const n3 = Math.hypot(...d3), u3 = d3.map(v => v / n3);
  const S3 = k => at('armR_lo', 1, u3[0] * k, X(attack ? 2 : 8.5) + u3[1] * k, u3[2] * k);
  const grip = armR.hnd;
  const M = X(2);
  const inside = p => p[0] >= M + X(2.5) && p[0] <= L.w - 1 - M - X(2.5) && p[1] >= M + X(3) && p[1] <= ground;
  const down = attack ? SL * 0.14 : Math.max(0, (ground - grip[1]) / Math.max(0.3, u3[2]));
  let up = SL - down;
  { let lo = X(5), hi = up; if (!inside(S3(hi))) { for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (inside(S3(m))) lo = m; else hi = m; } up = lo; } }
  const butt = S3(-down), top = S3(up);
  // the hook curls forward over the top (toward the facing, or ahead of the swing)
  const tdx = top[0] - butt[0], tdy = top[1] - butt[1], tl = Math.hypot(tdx, tdy) || 1, td = [tdx / tl, tdy / tl];
  const fwdScreen = at('spine', 0.5, X(1), 0, 0)[0] - at('spine', 0.5, 0, 0, 0)[0];
  const curlSide = attack ? 1 : (fwdScreen <= 0 ? -1 : 1);
  const nrm = [-td[1] * curlSide, td[0] * curlSide];
  const hr = X(2.6), hc = [top[0] + nrm[0] * hr, top[1] + nrm[1] * hr];
  const ang0 = Math.atan2(top[1] - hc[1], top[0] - hc[0]) * 180 / Math.PI;
  const crook = [
    { type: 'capsule', name: 'staff', a: butt, b: top, r: X(0.9), ...flat(pal.leather, 1) },
    { type: 'arc', name: 'crook-hook', cx: hc[0], cy: hc[1], r: hr, w: Math.max(1, X(1.6)), a0: curlSide > 0 ? ang0 : ang0 - 220, a1: curlSide > 0 ? ang0 + 220 : ang0, ...flat(pal.metal, 1) },
  ];
  put(attack && f >= 1 && front > 0 ? D('spine') + 20 : D('armR_lo') + 0.4, { type: 'group', name: 'crook', underlay: true, children: crook });

  // --- the cowl: a big deep hood over the head on a hunched neck, its peak bent back into a long liripipe tail,
  // a shoulder cape below it. Hull of points in the body's frame, so it turns with the facing.
  const showFace = front > 0;
  const cowlPts = [
    ...ring('head', 0.4, X(5.4), X(5.8), 0, 14, t => [Math.cos(t) > 0 ? X(1.6) * Math.cos(t) : 0, 0, 0]), // the brim overhangs the face
    ...ring('head', 1, X(3.8), X(4.6), X(0.8), 10),
    at('head', 1, -X(2.6), 0, X(4.2)),         // the peak, set back
    ...ring('spine', 0.95, X(5.6), X(8.4), 0, 16),
    ...ring('spine', 0.72, X(6), X(9.6), 0, 16, t => [0, 0, Math.cos(t) > 0.6 ? -X(2.2) * (Math.cos(t) - 0.6) / 0.4 : 0]), // the cape dips to a point at the chest
  ];
  const hoodD = D('head') + 1;
  put(hoodD, { type: 'path', name: 'cowl', underlay: true, d: smooth(hull(cowlPts)), ...flat(pal.cloth) });
  // the liripipe: the hood's peak bent back and hanging down behind
  const lp = [at('head', 1, -X(2.2), 0, X(2.6)), at('head', 0.9, -X(5.5), 0, X(2)), at('head', 0.2, -X(7.2), swing * X(0.6), 0), at('spine', 0.75, -X(7.4) - trail * 0.4, swing * X(1), 0), at('spine', 0.45, -X(7) - trail * 0.8, swing * X(1.6), 0)];
  put(showFace ? hoodD - 2 : hoodD + 0.5, { type: 'tube', name: 'liripipe', underlay: true, pts: lp, w: X(2.6), w1: X(1.2), ...flat(pal.cloth) });
  if (showFace) {
    // the hollow: a deep dark opening, no face, two pale eye points in it
    const fo = at('head', 0.4, X(4.6), 0, -X(0.3)), rx = X(4.2) * (1 - 0.15 * side), ry = X(4.6);
    const hollow = smooth([[fo[0], fo[1] - ry], [fo[0] + rx, fo[1] - ry * 0.4], [fo[0] + rx * 0.8, fo[1] + ry * 0.6], [fo[0], fo[1] + ry], [fo[0] - rx * 0.8, fo[1] + ry * 0.6], [fo[0] - rx, fo[1] - ry * 0.4]]);
    put(hoodD + 0.1, { type: 'path', name: 'hollow', d: hollow, color: 'cloth.2' });
    const eyeL = at('head', 0.45, X(4.8), -X(1.5), 0), eyeR = at('head', 0.45, X(4.8), X(1.5), 0);
    for (const ep of [eyeL, eyeR]) put(hoodD + 0.2, { type: 'rect', name: 'eye-point', x: Math.round(ep[0]) - (ep === eyeL ? 1 : 0), y: Math.round(ep[1]), w: 1, h: Math.max(1, Math.round(X(1.2))), color: 'glow.0' });
  }

  items.sort((a, b) => a.depth - b.depth || a.i - b.i).forEach(it => s.add(it.node));
  return ctx.lib.proc(s).add('groundShadow', {}).render();
}

export const anchors = ctx => {
  const L = layout(ctx), a = { ...L.rig.anchors(L.P) };
  const hc = L.P.at('head', 0.5);
  a.head = [Math.round(hc[0]), Math.round(hc[1])];
  return a;
};
