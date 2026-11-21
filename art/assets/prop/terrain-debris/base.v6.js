// terrain-debris base.v6 (u1, Robert's art redo wave 3) — from base.v5, the base of finish.v2 the user saw. One change,
// the user's note: dirt clumps between the stones, and the white highlights toned down, so the pile sits in the floor
// and reads as rubble, not scattered bright pebbles.
//  - colour: lit tops are now stone mid (the one dominant step, the theme's wall token in game); stone light is kept
//    only as a 1 px rim on each top's back-left edge, the right (shaded) faces are stone dark;
//  - dirt (the floor token in game): the floor gaps between chunks are filled with dirt, and 3-4 small dirt clumps
//    (dirt light top, dirt mid body, dirt dark foot) sit against the heap's foot inside the floor diamond;
//  - the loose stone chips are gone (finish.v2 removed them as grit), and finish.v2's one-mass rules are folded in:
//    outline only on the outer silhouette, joints inside it stone dark, a dark contact line along the foot.
// Chunk layouts, frame, placement (standing on the bottom diamond) and the ray-cast model are as v5.
// Role ramps only (R11): stone + dirt + outline.
export const meta = { brief: 'terrain-debris', pass: 'u1', notes: 'v5 with dirt clumps between and around the stones and the highlights toned down: tops stone mid, a thin stone-light rim, shaded faces dark; outline only on the silhouette', mirror: false };

export function render(ctx) {
  const [w, h] = ctx.size, { pal } = ctx.dir, v = ((ctx.variant | 0) % 3 + 3) % 3;
  const s = pal.stone, L = s[0], M = s[Math.min(1, s.length - 1)], D = s[s.length - 1], ink = ctx.dir.outline;
  // floor coordinates: u runs down-right, v down-left; 1 unit = 1 px across and 0.5 px down; z is px up.
  // The cell's floor diamond is u, v in [-8, 8]; the heap keeps to its lower 24 x 12 px, u, v in about [-6, 6].
  // chunk: [u0, v0, du, dv, hz, cut] — cut: 0 square-cut; 1 the top right corner broken off on a slope;
  //        2 the top left corner broken off; 3 the top sloping down toward the front
  const layouts = [
    [[-6.5, -6.5, 5, 3.5, 2.5, 1], [1, -6, 4, 4, 5, 1], [-6.5, -1.5, 3.5, 5, 3, 0], [0, 1.5, 4.5, 4, 3, 2], [-2.5, 3.5, 2, 3, 2, 0]],
    [[-6, -6.5, 3.5, 4.5, 2.5, 0], [-1.5, -6.5, 5, 3.5, 3, 2], [-6.5, -0.5, 4, 4, 5, 1], [0, -1.5, 4.5, 4, 2.5, 1], [-1.5, 4, 4.5, 2.5, 2.5, 0]],
    [[-6.5, -6.5, 4.5, 4, 3, 2], [-0.5, -6.5, 4, 3.5, 2.5, 0], [-6.5, -1, 3.5, 5, 2.5, 1], [0, -1.5, 4, 4, 5, 2], [-2, 4, 4, 2.5, 2, 0]],
  ][v];
  const chunks = layouts.map(([u0, v0, du, dv, hz, cut]) => ({ u0, v0, u1: u0 + du, v1: v0 + dv, hz, cut }));
  // the cut plane of a broken chunk: points above it are gone; returns how far above (> 0 = removed)
  const over = (c, u, vv, z) => {
    const fu = (u - c.u0) / (c.u1 - c.u0), fv = (vv - c.v0) / (c.v1 - c.v0), fz = z / c.hz;
    if (c.cut === 1) return fu * 0.8 + fz * 0.8 - 1.3;
    if (c.cut === 2) return fv * 0.8 + fz * 0.8 - 1.3;
    if (c.cut === 3) return (fu + fv) * 0.2 + fz - 1.0;
    return -1;
  };
  const inside = (c, u, vv, z) => u >= c.u0 && u <= c.u1 && vv >= c.v0 && vv <= c.v1 && z >= 0 && z <= c.hz && over(c, u, vv, z) <= 0;
  // ray-cast each pixel: along a view ray u - v = sx and (u + v) / 2 - z = sy, march from the viewer (large u + v) back
  const ox = w / 2, oy = h - 8, id = new Int8Array(w * h).fill(-1), face = new Array(w * h).fill(null), depth = new Float32Array(w * h);
  const at = (t, sx, sy) => [(t + sx) / 2, (t - sx) / 2, t / 2 - sy];
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const sx = px + 0.5 - ox, sy = py + 0.5 - oy;
    for (let t = 24; t > -24; t -= 0.05) {
      const [u, vv, z] = at(t, sx, sy);
      const ci = chunks.findIndex((c) => inside(c, u, vv, z));
      if (ci < 0) continue;
      const c = chunks[ci], [pu, pv, pz] = at(t + 0.05, sx, sy);
      // which bound did the ray cross: top, the +v (left) face, the +u (right) face, or the cut plane
      let f;
      if (over(c, pu, pv, pz) > 0 && pz <= c.hz && pu <= c.u1 && pv <= c.v1) f = 'cut';
      else if (pz > c.hz) f = 'top';
      else if (pv > c.v1) f = 'left';
      else f = 'right';
      id[py * w + px] = ci; face[py * w + px] = f; depth[py * w + px] = t;
      break;
    }
  }
  const out = new Array(w * h).fill(null);
  const get = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? -1 : id[y * w + x]);
  for (let i = 0; i < w * h; i++) {
    if (id[i] < 0) continue;
    const f = face[i], c = chunks[id[i]];
    // toned down: every face stone mid (the one dominant step); the shaded right face of a block 3 px tall or more
    // keeps a stone-dark lower half, and a break turned away from the light is stone dark
    out[i] = f === 'cut' && c.cut === 1 ? D : M;
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (id[i] < 0 || face[i] !== 'right' || chunks[id[i]].hz < 3) continue;
    if (y + 1 < h && id[i + w] === id[i] && face[i + w] === 'right' && !(y > 0 && id[i - w] === id[i] && face[i - w] === 'right' && y > 1 && id[i - 2 * w] === id[i] && face[i - 2 * w] === 'right')) continue;
    out[i] = D;
  }
  // joints: the front vertical corner of each block (where its left and right faces meet) in stone dark
  for (let y = 0; y < h; y++) for (let x = 0; x < w - 1; x++) {
    const i = y * w + x;
    if (id[i] < 0) continue;
    if (face[i] === 'left' && id[i + 1] === id[i] && face[i + 1] === 'right' && chunks[id[i]].hz >= 3) out[i] = D;
  }
  // a crack down the tall block's left face
  const tall = chunks.reduce((a, c, i) => (c.hz > chunks[a].hz ? i : a), 0);
  {
    const pts = { left: [], right: [] };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const f = face[y * w + x]; if (id[y * w + x] === tall && pts[f]) pts[f].push([x, y]); }
    const side = pts.left.length >= pts.right.length ? pts.left : pts.right, fname = side === pts.left ? 'left' : 'right';
    if (side.length > 6) {
      const xs = side.map((p) => p[0]), xm = Math.round((Math.min(...xs) + Math.max(...xs)) / 2);
      const col = side.filter((p) => p[0] === xm).map((p) => p[1]).sort((a, b) => a - b);
      if (col.length >= 4) {
        const y0 = col[1];
        for (let k = 0; k < 3; k++) {
          const x = xm + (k === 2 ? 1 : 0), y = y0 + k, i = y * w + x;
          if (id[i] === tall && face[i] === fname && get(x, y + 1) === tall) out[i] = D;
        }
      }
    }
  }
  // outline: the silhouette, and the edge of a back chunk where a nearer one overlaps it (the 1 px gap between chunks)
  const ol = new Array(w * h).fill(false);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (id[i] < 0) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = get(x + dx, y + dy);
      if (n < 0 || (n !== id[i] && depth[(y + dy) * w + x + dx] > depth[i])) { ol[i] = true; break; }
    }
  }
  for (let i = 0; i < w * h; i++) if (ol[i]) out[i] = ink;
  // clean-up: outline pixels that edge no stone (slivers of a ray-cast corner) are cleared, and so are lone stone
  // pixels left between them
  for (let pass = 0; pass < 2; pass++) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (!out[i]) continue;
    const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => (x + dx < 0 || y + dy < 0 || x + dx >= w || y + dy >= h ? null : out[(y + dy) * w + x + dx]));
    const stoneN = nb.filter((c) => c && c !== ink).length, anyN = nb.filter(Boolean).length;
    if ((out[i] === ink && stoneN === 0) || (out[i] !== ink && anyN <= 1)) { out[i] = null; id[i] = -1; continue; }
    // a 1 px sliver of a chunk peeking between nearer ones becomes part of the joint line
    if (out[i] !== ink && stoneN <= 1 && pass === 0) out[i] = ink;
  }
  // dirt, the floor token in game (no loose chips: grit read as bright pebbles)
  const dt = ctx.dir.pal.dirt, DL = dt[0], DM = dt[Math.min(1, dt.length - 1)], DD = dt[dt.length - 1];
  const fx = (x, y) => Math.abs(x + 0.5 - ox) / 14 + Math.abs(y + 0.5 - oy) / 7 <= 1;
  const filled = (x, y) => x >= 0 && y >= 0 && x < w && y < h && !!out[y * w + x];
  const near = (x, y, dx, dy, n) => { for (let k = 1; k <= n; k++) if (filled(x + dx * k, y + dy * k)) return true; return false; };
  //  a) the floor between chunks: an empty pixel with heap within 3 px left and right and above and below is dirt
  for (let pass = 0; pass < 3; pass++) {
    const add = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (filled(x, y)) continue;
      if (near(x, y, -1, 0, 3) && near(x, y, 1, 0, 3) && near(x, y, 0, -1, 3) && near(x, y, 0, 1, 3)) add.push([x, y]);
    }
    for (const [x, y] of add) out[y * w + x] = DM;
    if (!add.length) break;
  }
  //  b) 3-4 clumps against the heap's foot: a low mound about 5 x 3 px, behind the stones it touches
  const cand = [];
  for (let y = 1; y < h - 1; y++) for (let x = 2; x < w - 2; x++) {
    if (filled(x, y) || !fx(x, y) || !fx(x, y + 1)) continue;
    const touch = filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1);
    if (touch) cand.push([x, y, ((x * 73856093) ^ (y * 19349663) ^ ((v + 7) * 83492791)) >>> 0]);
  }
  cand.sort((p, q) => p[2] - q[2]);
  const clumps = [];
  for (const [x, y] of cand) {
    if (clumps.length >= 4) break;
    if (clumps.some(([a2, b2]) => Math.abs(a2 - x) + Math.abs(b2 - y) < 7)) continue;
    clumps.push([x, y]);
    const cells = [[-1, -1], [0, -1], [1, -1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [-1, 1], [0, 1], [1, 1]];
    for (const [dx, dy] of cells) {
      const xx = x + dx, yy = y + dy;
      if (filled(xx, yy) || !fx(xx, yy)) continue;
      out[yy * w + xx] = dy < 0 ? DL : dy > 0 && dx > -1 ? DD : DM;
    }
  }
  // one mass (finish.v2's rules): lone specks go; the outline stays only on the outer silhouette, and outline pixels
  // inside it become stone dark joints
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (out[i] && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dy]) => !filled(x + dx, y + dy))) out[i] = null;
  }
  const isDirt = (c) => c === DL || c === DM || c === DD;
  const ring = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (filled(x, y)) continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => filled(x + dx, y + dy) && isDirt(out[(y + dy) * w + x + dx]))) ring.push(y * w + x);
  }
  for (const i of ring) out[i] = ink;
  const edge = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !filled(x + dx, y + dy));
  const isEdge = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (filled(x, y) && edge(x, y)) isEdge[y * w + x] = 1;
  for (let i = 0; i < w * h; i++) {
    if (!out[i]) continue;
    if (isEdge[i]) out[i] = ink;
    else if (out[i] === ink) out[i] = [1, -1, w, -w].some((d) => isDirt(out[i + d])) ? DM : D;
  }
  // the only highlight: a 1 px stone-light rim under the outline along each top's back-left edge (left of the top's
  // back corner), broken every fourth pixel
  chunks.forEach((c, ci) => {
    if (c.hz < 2.5) return;
    let bx = -1, by = h;
    for (let y = 0; y < h && bx < 0; y++) for (let x = 0; x < w; x++) if (id[y * w + x] === ci && face[y * w + x] === 'top' && out[y * w + x] === M) { bx = x; by = y; break; }
    if (bx < 0) return;
    for (let y = by; y < h; y++) for (let x = 0; x <= bx; x++) {
      const i = y * w + x;
      if (id[i] !== ci || face[i] !== 'top' || out[i] !== M) continue;
      if ((out[i - w] === ink || out[i - w] === D) && (x + y + v) % 4 !== 0) out[i] = L;
    }
  });
  // contact: in each column the pixel just above the bottom outline is the dark step of its ramp
  for (let x = 0; x < w; x++) {
    let yb = -1;
    for (let y = h - 1; y >= 0; y--) if (out[y * w + x]) { yb = y; break; }
    if (yb < 1) continue;
    const c = out[(yb - 1) * w + x];
    if (c === L || c === M) out[(yb - 1) * w + x] = D;
    else if (c === DL || c === DM) out[(yb - 1) * w + x] = DD;
  }
  // paint into an (empty) scene grid
  const g = ctx.lib.t2.scene3d({ k: 2 }).render(w, h, { renderer: 'raster', yaw: 45, pivot: [0, 0, 0], at: [w / 2, h - 8], shadow: false });
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = out[y * w + x]; if (c) g.set(x, y, c); else if (g.alpha(x, y) > 0) g.clear(x, y); }
  return g;
}
