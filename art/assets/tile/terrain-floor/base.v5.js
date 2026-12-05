// terrain-floor base.v5 (u1) — from base.v4. One change, as Robert's art redo (wave 3) asked: the banding goes. In
// base.v4 every variant ran two course lines straight through fixed ports on the upper-left / lower-right seams, so a
// 12 x 12 field read as long parallel diagonal streaks of small, alike stones. Here the joints are laid in screen
// pixels: one short port joint crosses each seam pair (the same in all four variants, so cells still tile with no seam
// drawn), and inside the cell each variant links the four port ends by its own bent runs that turn off the ports at
// once, in every direction, so no joint carries on from cell to cell and no diagonal dominates: 2-3 closed stones a
// cell (one variant one big slab and a straddler), of different sizes, the big ones crossing the seams. Kept from
// base.v4: closed flagstones with shared joints, the 4 variants, dirt only (joints the darkest step, faces the middle
// step, by far the most used), a 1 px dirt-lightest lip under the left part of a larger stone's top joint, low
// contrast, the 32 x 16 frame, diamond and placement; tiny pockets where runs part are still opened.
export const meta = { brief: 'terrain-floor', pass: 'u1', notes: 'one port joint per seam pair, runs bent per variant: no banding' };

export const params = {
  worn: { type: 'range', min: 0, max: 1, step: 1, default: 1 },
};

// The cell's 32 x 16 diamond, in pixels from its top-left. Two short port joints cross the seams, the same in every
// variant: P1 over the upper-left seam (the lower-right neighbour's copy reaches in to B [21, 11]), P2 over the
// upper-right seam (the lower-left neighbour's copy reaches in to D [11, 11]). Each variant's own runs start and end on
// the four port ends or on its other runs, and stay clear of the diamond's edge.
const PORTS = [[[8, 6], [5, 3], [16, 8]], [[23, 6], [27, 3], [-16, 8]]];

// port ends: A [8, 6], B [21, 11], C [23, 6], D [11, 11]
const LAYOUTS = [
  [[[8, 6], [13, 6], [18, 8], [23, 6]], [[11, 11], [14, 9], [18, 8]], [[21, 11], [17, 11], [14, 9]], [[13, 6], [14, 9]]],
  [[[8, 6], [14, 8], [18, 10], [21, 11]], [[23, 6], [20, 7], [18, 10]], [[11, 11], [14, 8]]],
  [[[8, 6], [11, 5], [16, 5], [19, 7], [23, 6]], [[11, 11], [15, 11], [21, 11]], [[16, 5], [15, 8], [15, 11]], [[19, 7], [21, 9], [21, 11]]],
  [[[8, 6], [10, 9], [11, 11]], [[23, 6], [22, 7], [21, 9], [21, 11]], [[10, 9], [15, 8], [21, 9]], [[15, 8], [16, 5], [19, 5], [22, 7]]],
];

// integer line, 8-connected (a closed barrier for 4-connected stones)
const line = ([x0, y0], [x1, y1], put) => {
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy, x = x0, y = y0;
  for (;;) {
    put(x, y);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x += sx; }
    if (e2 <= dx) { err += dx; y += sy; }
  }
};

export function render(ctx) {
  const { pal } = ctx.dir, P = ctx.params, [w, h] = ctx.size, s = ctx.lib.t2.scene(w, h, { outline: false });
  const dirt = pal.dirt, dark = dirt.length - 1, v = ((ctx.variant | 0) % 4 + 4) % 4;
  const cx = w / 2, top = h - 16, hw = w / 2, hh = 8;
  const diamond = `M${cx} ${top} L${w} ${top + hh} L${cx} ${h} L0 ${top + hh} Z`;
  const norm = (x, y) => Math.abs(x + 0.5 - cx) / hw + Math.abs(y + 0.5 - hh) / hh;
  const inside = (x, y) => x >= 0 && x < w && y >= 0 && y < 16 && norm(x, y) <= 1;
  // the joint mask, cell-local (y from the diamond's top)
  const grid = new Array(16 * w).fill(-1), idx = (x, y) => y * w + x;
  for (let y = 0; y < 16; y++) for (let x = 0; x < w; x++) if (inside(x, y)) grid[idx(x, y)] = 1;
  const mark = (x, y) => { if (inside(x, y)) grid[idx(x, y)] = dark; };
  for (const [p, q, [ox, oy]] of PORTS) { line(p, q, mark); line([p[0] + ox, p[1] + oy], [q[0] + ox, q[1] + oy], mark); }
  for (const run of LAYOUTS[v]) for (let i = 1; i < run.length; i++) line(run[i - 1], run[i], mark);
  const band = (x, y) => grid[idx(x, y)];
  const isJoint = (x, y) => inside(x, y) && band(x, y) === dark;
  const isFace = (x, y) => inside(x, y) && band(x, y) !== dark;
  // where two runs leave a junction at a shallow angle they shut in a pocket of a pixel or two: open each pocket
  // into the stone beside it through one joint pixel that touches only those two, so every shape is a whole stone
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let pass = 0; pass < 12; pass++) {
    const lab = new Array(16 * w).fill(-1), stones = [];
    for (let y = 0; y < 16; y++) for (let x = 0; x < w; x++) {
      if (!isFace(x, y) || lab[idx(x, y)] >= 0) continue;
      const id = stones.length, pts = [], st = [[x, y]]; lab[idx(x, y)] = id;
      while (st.length) {
        const [qx, qy] = st.pop(); pts.push([qx, qy]);
        for (const [dx, dy] of N4) if (isFace(qx + dx, qy + dy) && lab[idx(qx + dx, qy + dy)] < 0) { lab[idx(qx + dx, qy + dy)] = id; st.push([qx + dx, qy + dy]); }
      }
      stones.push(pts);
    }
    const pocket = stones.findIndex(f => f.length < 6 && f.every(([x, y]) => norm(x, y) < 0.85));
    if (pocket < 0) break;
    let opened = false;
    for (const [x, y] of stones[pocket]) for (const [dx, dy] of N4) {
      const jx = x + dx, jy = y + dy;
      if (opened || !isJoint(jx, jy) || norm(jx, jy) >= 0.85) continue;
      const ids = new Set(N4.filter(([ex, ey]) => isFace(jx + ex, jy + ey)).map(([ex, ey]) => lab[idx(jx + ex, jy + ey)]));
      if (ids.size === 2) { grid[idx(jx, jy)] = 1; opened = true; }
    }
    if (!opened) break;
  }
  // the lip: on each larger stone, a 1 px dirt-lightest line under the left part of its top joint (lit from the upper
  // left), kept well inside the cell so it never meets a seam
  if (P.worn > 0) {
    const lab = new Array(16 * w).fill(-1), stones = [];
    for (let y = 0; y < 16; y++) for (let x = 0; x < w; x++) {
      if (!isFace(x, y) || lab[idx(x, y)] >= 0) continue;
      const id = stones.length, pts = [], st = [[x, y]]; lab[idx(x, y)] = id;
      while (st.length) {
        const [qx, qy] = st.pop(); pts.push([qx, qy]);
        for (const [dx, dy] of N4) if (isFace(qx + dx, qy + dy) && lab[idx(qx + dx, qy + dy)] < 0) { lab[idx(qx + dx, qy + dy)] = id; st.push([qx + dx, qy + dy]); }
      }
      stones.push(pts);
    }
    for (const f of stones) {
      if (f.length < 30) continue;
      const mx = f.reduce((t, [x]) => t + x, 0) / f.length;
      const lip = f.filter(([x, y]) => isJoint(x, y - 1) && x <= mx && norm(x, y) < 0.8 && isFace(x, y + 1));
      const on = new Set(lip.map(([x, y]) => `${x},${y}`));
      // a lone lip pixel reads as a speck: only runs of two or more stay
      for (const [x, y] of lip) if (on.has(`${x - 1},${y}`) || on.has(`${x + 1},${y}`) || on.has(`${x - 1},${y - 1}`) || on.has(`${x + 1},${y + 1}`) || on.has(`${x - 1},${y + 1}`) || on.has(`${x + 1},${y - 1}`)) grid[idx(x, y)] = 0;
    }
  }
  // emit row runs per band
  const bits = [];
  for (let y = 0; y < 16; y++) {
    let x = 0;
    while (x < w) {
      const b = band(x, y); if (b < 0) { x++; continue; }
      let e = x; while (e + 1 < w && band(e + 1, y) === b) e++;
      bits.push({ type: 'rect', name: b === dark ? 'joint' : b === 0 ? 'worn' : 'flag', x, y: y + top, w: e - x + 1, h: 1, mat: dirt, shade: 'flat', band: b });
      x = e + 1;
    }
  }
  s.add({ type: 'group', name: 'surface', clip: { type: 'path', d: diamond }, children: bits });
  return ctx.lib.proc(s).noDefaults().render();
}
