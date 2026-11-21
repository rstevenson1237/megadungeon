// terrain-teleporter base.v6 (u1) — from base.v5 as the user saw it (finish.v2 on base.v5), one change (Robert,
// 2026-11-21, art redo wave 3): the two back side standing stones are lowered to the brief's 0.1 m (top face + one
// front-face row, like the other back stones) on the same footing, so the set reads as a ring set in the floor, not an
// altar; their rune notch shrinks to one accent pixel to fit the lower face. Everything else is the approved look
// carried into the base as a T2+ scene of flat-token runs: the ten gapped stones on the 2:1 ring, the stone-dark bed,
// the steady 1 px accent rim and the pulsing glow disc inside it (dark, mid, light, mid over the 4-frame idle loop),
// one outline round the silhouette. Same 32 x 32 frame, centre (W/2, H-8), placement and anchors. Colours are tokens (R11).
// base.v5 (r5): chiselled block stones on a true 2:1 ellipse; v4 rim, mote and inner floor (see its header).
export const meta = { brief: 'terrain-teleporter', pass: 'u1', notes: 'finish.v2 look with the two back standing stones lowered to 0.1 m', mirror: false };

export const params = {};

// stones: [left x, top-face row, width, front-face rows, kind] in a 32 x 32 frame (scaled by W / 32 below)
const STONES = [
  [6, 19, 3, 1, 'rune'], [23, 19, 3, 1, 'rune'],            // back side: lowered to 0.1 m (u1), same footing (row 20)
  [11, 17, 3, 1, 'chip'], [18, 17, 3, 1, ''],               // back middle: small, behind the light
  [2, 22, 4, 2, ''], [26, 22, 4, 2, 'chip'],                // west and east
  [4, 26, 4, 1, ''], [24, 26, 4, 1, ''],                    // front sides
  [11, 28, 4, 1, ''], [17, 28, 4, 1, 'chip'],               // front middle
];

export function render(ctx) {
  const [W, H] = ctx.size, s = W / 32;
  const cx = W / 2, cy = H - 8;                              // the bottom diamond's centre
  const fr = Math.round((ctx.t || 0) * 4) % 4;               // 0 dark, 1 mid, 2 light, 3 mid
  const lvl = [0, 1, 2, 1][fr];

  const T = new Array(W * H).fill(null);
  const put = (x, y, t) => { if (x >= 0 && y >= 0 && x < W && y < H) T[y * W + x] = t; };
  const ell = (rx, ry) => (x, y) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 < 1;

  // the ring's bed (stone dark): what shows in the gaps between the stones
  const bed = ell(12.5 * s, 6.25 * s), rim = ell(9 * s, 4.5 * s);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (bed(x, y) && !rim(x, y)) put(x, y, 'stone.2');

  // the inner floor: stone dark, a small worn patch, the 1 px rim always on accent mid, and the pulsing disc
  const disc1 = ell(5.5 * s, 2.75 * s), disc2 = ell(3 * s, 1.5 * s), wear = ell(2.2 * s, 0.9 * s);
  const outerT = ['stone.2', 'accent.2', 'accent.2'][lvl];
  const innerT = ['accent.2', 'accent.2', 'accent.1'][lvl];
  const coreT = ['accent.2', 'accent.1', 'accent.0'][lvl];
  const mx = Math.round(cx), my = Math.round(cy);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!rim(x, y)) continue;
    const edge = !rim(x - 1, y) || !rim(x + 1, y) || !rim(x, y - 1) || !rim(x, y + 1);
    let t = 'stone.2';
    if (edge) t = 'accent.1';
    else if ((x === mx - 1 || x === mx) && (y === my - 1 || y === my)) t = coreT;
    else if (disc2(x, y)) t = innerT;
    else if (disc1(x, y)) t = outerT;
    else if (wear(x + Math.round(3.5 * s), y + Math.round(2 * s))) t = 'stone.1';
    put(x, y, t);
  }

  // the stones, back to front: lit top face (stone light, mid at its right end), stone-mid front face with a
  // stone-dark right end; the two back side stones carry a 1 px accent rune in their face
  const order = STONES.map(([x, y, w, f, k]) => [Math.round(x * s), Math.round(y * s), Math.round(w * s), Math.max(1, Math.round(f * s)), k])
    .sort((p, q) => (p[1] + p[3]) - (q[1] + q[3]));
  for (const [x0, yt, w, fh, k] of order) {
    for (let i = 0; i < w; i++) put(x0 + i, yt, i === w - 1 ? 'stone.1' : 'stone.0');
    for (let j = 1; j <= fh; j++) for (let i = 0; i < w; i++) put(x0 + i, yt + j, i === w - 1 ? 'stone.2' : 'stone.1');
    if (k === 'chip') put(x0, yt, T[(yt + 1) * W + x0 - 1] ? 'stone.2' : null);
    if (k === 'rune') put(x0 + Math.floor(w / 2) - 1, yt + 1, 'accent.2');
  }

  // one outline round the whole silhouette
  const filled = (x, y) => x >= 0 && y >= 0 && x < W && y < H && T[y * W + x] && T[y * W + x] !== 'outline';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
    if (!T[y * W + x] && (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1))) T[y * W + x] = 'outline';

  // the token map as a scene of 1 px-high flat runs
  const sc = ctx.lib.t2.scene(W, H, { outline: false });
  for (let y = 0; y < H; y++) {
    let x = 0;
    while (x < W) {
      const t = T[y * W + x];
      if (!t) { x++; continue; }
      let e = x + 1; while (e < W && T[y * W + e] === t) e++;
      if (t === 'outline') sc.add({ type: 'rect', name: 'ink', x, y, w: e - x, h: 1, color: 'outline' });
      else {
        const [ramp, band] = t.split('.');
        sc.add({ type: 'rect', name: ramp === 'accent' ? 'glow' : 'stone', x, y, w: e - x, h: 1, mat: ctx.dir.pal[ramp], shade: 'flat', band: +band });
      }
      x = e;
    }
  }
  return ctx.lib.proc(sc).noDefaults().render();
}
