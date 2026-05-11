// Inject KABRITO_BASE + KABRITO_FRONT anchor nodes into the PC GLB,
// positioned via the real bbox of the `casing` mesh, then write a new file.
//
// KABRITO_BASE  → center of the casing footprint, base of casing on Y
// KABRITO_FRONT → 0.5m in front of KABRITO_BASE on +Z (Blender +Y up convention)
//
// Anchors are tiny tetrahedra (3-vert triangle) so they survive any export
// pipeline; the runtime hides them by name (visible = false).
//
// Usage:
//   node scripts/inject-anchors.mjs "<src.glb>" "<dst.glb>"

import { NodeIO, Document, Primitive } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import draco from 'draco3dgltf';

const SRC = process.argv[2];
const DST = process.argv[3];
if (!SRC || !DST) {
  console.error('Usage: node scripts/inject-anchors.mjs <src.glb> <dst.glb>');
  process.exit(1);
}

const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({
    'draco3d.decoder': await draco.createDecoderModule(),
    'draco3d.encoder': await draco.createEncoderModule(),
  });

const doc = await io.read(SRC);
const root = doc.getRoot();
const scene = root.listScenes()[0];

// ---- Find casing world bbox ----
function identity() { return [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]; }
function trs(t, r, s) {
  const [x, y, z, w] = r;
  const xx = x*x, yy = y*y, zz = z*z;
  const xy = x*y, xz = x*z, yz = y*z;
  const wx = w*x, wy = w*y, wz = w*z;
  return [
    (1 - 2*(yy + zz)) * s[0], (2*(xy + wz)) * s[0],     (2*(xz - wy)) * s[0],     0,
    (2*(xy - wz)) * s[1],     (1 - 2*(xx + zz)) * s[1], (2*(yz + wx)) * s[1],     0,
    (2*(xz + wy)) * s[2],     (2*(yz - wx)) * s[2],     (1 - 2*(xx + yy)) * s[2], 0,
    t[0], t[1], t[2], 1,
  ];
}
function mul(a, b) {
  const o = new Array(16);
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++)
      o[r*4+c] = a[r*4+0]*b[0*4+c] + a[r*4+1]*b[1*4+c] + a[r*4+2]*b[2*4+c] + a[r*4+3]*b[3*4+c];
  return o;
}
function apply(m, v) {
  return [
    m[0]*v[0] + m[4]*v[1] + m[8]*v[2]  + m[12],
    m[1]*v[0] + m[5]*v[1] + m[9]*v[2]  + m[13],
    m[2]*v[0] + m[6]*v[1] + m[10]*v[2] + m[14],
  ];
}
function getWorldMatrix(node) {
  const chain = [];
  let n = node;
  while (n) { chain.unshift(n); n = n.getParentNode(); }
  let m = identity();
  for (const c of chain) m = mul(m, trs(c.getTranslation(), c.getRotation(), c.getScale()));
  return m;
}

let casing = null;
scene.traverse((n) => { if (!casing && /^casing$/i.test(n.getName() || '')) casing = n; });
if (!casing) { console.error('No `casing` mesh found in GLB. Aborting.'); process.exit(2); }

let minX = Infinity, minY = Infinity, minZ = Infinity;
let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
const wm = getWorldMatrix(casing);
for (const prim of casing.getMesh().listPrimitives()) {
  const pos = prim.getAttribute('POSITION');
  if (!pos) continue;
  const a = pos.getArray();
  for (let i = 0; i < a.length; i += 3) {
    const w = apply(wm, [a[i], a[i+1], a[i+2]]);
    if (w[0] < minX) minX = w[0]; if (w[0] > maxX) maxX = w[0];
    if (w[1] < minY) minY = w[1]; if (w[1] > maxY) maxY = w[1];
    if (w[2] < minZ) minZ = w[2]; if (w[2] > maxZ) maxZ = w[2];
  }
}

const cx = (minX + maxX) / 2;
const cz = (minZ + maxZ) / 2;
const by = minY;

console.log(`Casing bbox: x=[${minX.toFixed(3)},${maxX.toFixed(3)}] y=[${minY.toFixed(3)},${maxY.toFixed(3)}] z=[${minZ.toFixed(3)},${maxZ.toFixed(3)}]`);
console.log(`Anchors will be placed at:`);
console.log(`  KABRITO_BASE  = [${cx.toFixed(3)}, ${by.toFixed(3)}, ${cz.toFixed(3)}]`);
console.log(`  KABRITO_FRONT = [${cx.toFixed(3)}, ${by.toFixed(3)}, ${(cz + 0.5).toFixed(3)}]`);

// ---- Build a tiny tetrahedral mesh once, reused by both anchors ----
function buildAnchorMesh(name) {
  const buffer = doc.getRoot().listBuffers()[0] ?? doc.createBuffer();

  // Tiny tetrahedron (0.001m)
  const S = 0.0005;
  const positions = new Float32Array([
     0,  S,  0,
    -S, -S,  S,
     S, -S,  S,
     0, -S, -S,
  ]);
  const indices = new Uint16Array([
    0, 1, 2,
    0, 2, 3,
    0, 3, 1,
    1, 3, 2,
  ]);

  const posAcc = doc.createAccessor()
    .setArray(positions)
    .setType('VEC3')
    .setBuffer(buffer);
  const idxAcc = doc.createAccessor()
    .setArray(indices)
    .setType('SCALAR')
    .setBuffer(buffer);

  const mat = doc.createMaterial(`${name}_MAT`)
    .setBaseColorFactor([0, 0, 0, 0])
    .setAlphaMode('BLEND');

  const prim = doc.createPrimitive()
    .setMode(Primitive.Mode.TRIANGLES)
    .setAttribute('POSITION', posAcc)
    .setIndices(idxAcc)
    .setMaterial(mat);

  return doc.createMesh(name).addPrimitive(prim);
}

// ---- Inject the two anchor nodes as top-level scene children ----
const baseMesh = buildAnchorMesh('KABRITO_BASE_MESH');
const frontMesh = buildAnchorMesh('KABRITO_FRONT_MESH');

const baseNode = doc.createNode('KABRITO_BASE')
  .setTranslation([cx, by, cz])
  .setMesh(baseMesh);

const frontNode = doc.createNode('KABRITO_FRONT')
  .setTranslation([cx, by, cz + 0.5])
  .setMesh(frontMesh);

scene.addChild(baseNode).addChild(frontNode);

await io.write(DST, doc);
const fs = await import('fs');
const stats = fs.statSync(DST);
console.log(`\n✓ Wrote ${DST} (${(stats.size / 1024 / 1024).toFixed(2)} MB)`);
console.log(`  + KABRITO_BASE  node injected`);
console.log(`  + KABRITO_FRONT node injected`);
