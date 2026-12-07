#!/usr/bin/env bash
# Shape-gate experiment, step 2: build the sandbox, place the A' and volume-draft files, render, check, and write the
# G0 overlap rows and the 2a gate sheets. Never deletes or overwrites anything.
#   bash art/experiments/shape-gate-2026-12/run/setup.sh        (SB=/tmp/shapegate by default)
# Needs step 1 first: tools/art-decor/overlap.mjs and ab-sheet.mjs --catch.
set -euo pipefail
REPO=/home/user/megadungeon
EXP=$REPO/art/experiments/shape-gate-2026-12
SB=${SB:-/tmp/shapegate}
if [ -e "$SB" ]; then echo "$SB exists. Never reset a sandbox: run again with SB=/tmp/shapegate-2"; exit 1; fi
[ -f "$REPO/tools/art-decor/overlap.mjs" ] || { echo "write tools/art-decor/overlap.mjs first (plan, step 1)"; exit 1; }

mkdir -p "$SB"/{art,keys-hidden,review/sheets,review/answers,gate,results,logs,packets}
tar -C "$REPO/art" --exclude=./experiments -cf - . | tar -C "$SB/art" -xf -   # no earlier answers or sheets in reach
ln -s "$REPO/tools" "$SB/tools"
cp -a "$EXP/packets/." "$SB/packets/"
cp "$EXP/versions.json" "$SB/versions.json"
cd "$SB"

# the A' sources (December 6) and the volume drafts, at their sandbox versions
node - <<'EOF'
const fs = require('fs'), path = require('path');
const V = JSON.parse(fs.readFileSync('versions.json', 'utf8')).assets;
for (const [id, a] of Object.entries(V)) {
  const dir = path.join('art/assets', a.kind, id);
  const put = (src, ver) => { const dst = path.join(dir, `${ver}.js`); if (fs.existsSync(dst)) throw new Error(`${dst} exists`); fs.copyFileSync(src, dst); console.log(`${dst} <- ${src}`); };
  if (a.Ap) put(path.join('/home/user/megadungeon', a.ApSource), a.Ap);
  put(path.join('packets/volume', `${id}.js`), a.V);
}
EOF

# render S, A, A' and V; lock and colour checks on V; G0 and A' overlap rows; the gate sheets
# the loop reads its list on fd 3, so no command inside can swallow it from stdin
while read -r kind id S A Ap V <&3; do
  d=art/assets/$kind/$id
  for v in $S $A $Ap; do
    [ "$v" = "-" ] && continue
    node tools/artgen/artgen.js render "$d" --version "$v" > "logs/render-$id-$v.log" 2>&1 || echo "gate FAIL: $id $v (logs/render-$id-$v.log)"
  done
  DECOR_STATS=1 node tools/artgen/artgen.js render "$d" --version "$V" > "logs/render-$id-$V.log" 2>&1 || echo "gate FAIL: $id $V volume draft (logs/render-$id-$V.log): fix the V file (plan, step 2)"
  node tools/art-decor/lock.mjs "$d" "$S" "$V" > "logs/lock-$id-$V.log" 2>&1 || echo "lock FAIL: $id $V (logs/lock-$id-$V.log)"
  node tools/art-decor/checks.mjs "$d" "$V" > "logs/checks-$id-$V.log" 2>&1 || echo "checks FAIL: $id $V (logs/checks-$id-$V.log)"
  node tools/art-decor/overlap.mjs "$d" "$S" "$A" --json --sheet "$d/out/drift-G0-$A-vs-$S.png" > "results/overlap-$id-G0.json"
  if [ "$Ap" != "-" ]; then node tools/art-decor/overlap.mjs "$d" "$S" "$Ap" --json --sheet "$d/out/drift-Ap-$Ap-vs-$S.png" > "results/overlap-$id-Ap.json"; fi
  node tools/art-decor/ab-sheet.mjs "$d" --arms "V=$V" --out "gate/$id" --keys "keys-hidden/gate-$id.json" > "logs/gate-sheet-$id.log" 2>&1
done 3< <(node -e 'const V=require("./versions.json").assets;for(const[id,a]of Object.entries(V))console.log(a.kind,id,a.S,a.A,a.Ap??"-",a.V)')
grep -h "matched nothing\|changed no pixel" logs/render-*.log || true
echo "setup done: check every FAIL line above, then run copy-out.mjs"
