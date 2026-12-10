// feature-altar base.v8 (x7, redo wave 2 retry) — from base.v6 (6 / 5.5 "a crate"; v7 "a bench": too long and low). Changes:
// shape: stands at the anchor's height (slab top 18 px, ~1.1 m): a stepped plinth (16 x 8), a clearly recessed pedestal
// (12 x 6, 11 px tall, dark joint shadows top and bottom) and a wide overhanging mensa slab (16 x 8, 3 px). Red runner
// laid along the slab's length and hanging over the front lip (kept from v6); offered: a metal bowl on the slab, with
// gold heaped in it, and one candle each side. Role ramps from ctx.dir.pal only (R11); outline is the line pass.
export const meta = { brief: 'feature-altar', pass: 'x7', notes: 'tall recessed pedestal under wide slab; long low altar: straight-sided body, mensa slab joint and lip, plinth step; red cloth over the front edge with fold and gold fringe; two 2-px candles and a bowl when offered', mirror: false };

export const params = {
  body: { type: 'swap', options: ['stone'], default: 'stone' },
};

export function render(ctx) {
  const [w, h] = ctx.size, { pal } = ctx.dir, P = ctx.params, offered = ctx.state === 'offered';
  const g = new ctx.lib.Grid(w, h), CX = w / 2, CY = h - 8;
  const S = pal[P.body], DK = pal.dirt, C = pal.accent, L = pal.leather, Wd = pal.wood, M = pal.metal, G = pal.glow, Au = pal.gold;
  const sx = (X, Y) => CX + X - Y, sy = (X, Y, Z) => CY + (X + Y) / 2 - Z;
  const inPoly = (pts, x, y) => {
    let pos = 0, neg = 0;
    for (let i = 0; i < pts.length; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
      const c = (x1 - x0) * (y - y0) - (y1 - y0) * (x - x0);
      if (c > 1e-9) pos++; else if (c < -1e-9) neg++;
    }
    return !(pos && neg);
  };
  const fill = (pts, col) => {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = typeof col === 'function' ? col(x, y) : col;
      if (c && inPoly(pts, x + 0.5, y + 0.5)) g.set(x, y, c);
    }
  };
  const P3 = (X, Y, Z) => [sx(X, Y), sy(X, Y, Z)];
  const box = (x0, x1, y0, y1, z0, z1, top, left, right) => {
    fill([P3(x1, y1, z1), P3(x1, y1, z0), P3(x0, y1, z0), P3(x0, y1, z1)], left);   // +Y face: the long front, lit
    fill([P3(x1, y0, z1), P3(x1, y0, z0), P3(x1, y1, z0), P3(x1, y1, z1)], right);  // +X face: the short end, shaded
    fill([P3(x0, y0, z1), P3(x1, y0, z1), P3(x1, y1, z1), P3(x0, y1, z1)], top);
  };
  const ZP = 2, ZJ = 13, ZT = 16;                // plinth top, slab underside, slab top
  const X0 = -6, X1 = 6, Y0 = -3, Y1 = 3;        // the recessed pedestal
  const SX = 8, SY = 4.5;                          // slab and plinth half-extents
  box(-SX, SX, -SY, SY, 0, ZP, S[0], DK[0], S[2]);                 // plinth step
  box(X0, X1, Y0, Y1, ZP, ZJ, S[1], S[1], DK[1]);                 // the recessed pedestal, in shade
  fill([P3(X1, Y1, ZJ), P3(X1, Y1, ZJ - 1), P3(X0, Y1, ZJ - 1), P3(X0, Y1, ZJ)], DK[2]);
  fill([P3(X1, Y0, ZJ), P3(X1, Y0, ZJ - 1), P3(X1, Y1, ZJ - 1), P3(X1, Y1, ZJ)], DK[2]);
  box(-SX, SX, -SY, SY, ZJ, ZT, S[0], S[1], DK[1]);                // the mensa slab
  fill([P3(-SX, SY, ZJ + 1), P3(SX, SY, ZJ + 1), P3(SX, SY, ZJ), P3(-SX, SY, ZJ)], DK[2]); // lip shadow
  // the runner: along the slab top, over the front lip and hanging
  const R0 = -3, R1 = 3, FY = SY, HEM = ZJ - 3;
  fill([P3(R0, -SY, ZT), P3(R1, -SY, ZT), P3(R1, FY, ZT), P3(R0, FY, ZT)], C[1]);
  fill([P3(R1, FY, ZT), P3(R1, FY, HEM), P3(R0, FY, HEM), P3(R0, FY, ZT)], (x) => {
    const u = x + 0.5 - sx(R0, FY);
    return u > 2 && u < 3 ? L[2] : C[2];
  });
  for (let X = R0; X < R1; X++) {
    const x = Math.floor(sx(X + 0.5, FY)), y = Math.floor(sy(X + 0.5, FY, HEM) - 0.5);
    g.set(x, y + 1, (X - R0) % 2 === 0 ? Au[2] : Au[1]);
  }
  if (offered) {
    for (const [X, Y] of [[-SX + 2, -SY + 2], [SX - 2, -SY + 2]]) {
      const x = Math.floor(sx(X, Y)), y = Math.floor(sy(X, Y, ZT));
      for (let k = 0; k < 3; k++) { g.set(x, y - k, Wd[0]); g.set(x + 1, y - k, Wd[1]); }
      g.set(x, y - 3, G[1]); g.set(x, y - 4, G[0]);
    }
    const bx = Math.floor(sx(0, 0)), by = Math.floor(sy(0, 0, ZT));   // the offering bowl, on the runner
    for (let i = -3; i < 3; i++) { g.set(bx + i, by - 3, M[2]); g.set(bx + i, by - 2, M[1]); }
    for (let i = -2; i < 2; i++) g.set(bx + i, by - 4, Au[1]);
    g.set(bx - 1, by - 5, Au[0]); g.set(bx, by - 5, Au[1]);
    for (let i = -2; i < 2; i++) g.set(bx + i, by - 1, M[2]);
  }
  return ctx.lib.line(g);
}
