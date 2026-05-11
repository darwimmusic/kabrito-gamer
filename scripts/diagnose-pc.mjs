import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import draco from 'draco3dgltf';

const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({
    'draco3d.decoder': await draco.createDecoderModule(),
    'draco3d.encoder': await draco.createEncoderModule(),
  });

const doc = await io.read('public/3d/pc/pc.glb');
const root = doc.getRoot();
const scene = root.listScenes()[0];

console.log('=== SCENE TREE ===\n');
function dump(node, depth = 0) {
  const t = node.getTranslation();
  const s = node.getScale();
  const r = node.getRotation();
  const name = node.getName() || '(anon)';
  const mesh = node.getMesh();
  const meshTag = mesh ? `MESH[${mesh.getName() || '?'}]` : '';
  console.log(
    `${'  '.repeat(depth)}${name} ` +
    `t=[${t.map(n => n.toFixed(3)).join(',')}] ` +
    `s=[${s.map(n => n.toFixed(3)).join(',')}] ` +
    `r=[${r.map(n => n.toFixed(3)).join(',')}] ` +
    `${meshTag}`
  );
  for (const c of node.listChildren()) dump(c, depth + 1);
}
for (const n of scene.listChildren()) dump(n);

// Aggregate bbox across all primitives in WORLD space
console.log('\n=== WORLD BBOX (all meshes) ===\n');
let minX = Infinity, minY = Infinity, minZ = Infinity;
let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;

function getWorldMatrix(node) {
  // Walk parents to compose world matrix
  const chain = [];
  let n = node;
  while (n) {
    chain.unshift(n);
    n = n.getParentNode();
  }
  // Compose
  let m = identity();
  for (const c of chain) {
    const t = c.getTranslation();
    const r = c.getRotation();
    const s = c.getScale();
    m = multiply(m, trs(t, r, s));
  }
  return m;
}

function identity() {
  return [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1];
}
function trs(t, r, s) {
  // Convert quaternion to mat4 with translation + scale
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
function multiply(a, b) {
  const o = new Array(16);
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++)
      o[r*4+c] = a[r*4+0]*b[0*4+c] + a[r*4+1]*b[1*4+c] + a[r*4+2]*b[2*4+c] + a[r*4+3]*b[3*4+c];
  return o;
}
function applyMatrix(m, v) {
  return [
    m[0]*v[0] + m[4]*v[1] + m[8]*v[2]  + m[12],
    m[1]*v[0] + m[5]*v[1] + m[9]*v[2]  + m[13],
    m[2]*v[0] + m[6]*v[1] + m[10]*v[2] + m[14],
  ];
}

let meshCount = 0;
scene.traverse((node) => {
  const mesh = node.getMesh();
  if (!mesh) return;
  meshCount++;
  const m = getWorldMatrix(node);
  for (const prim of mesh.listPrimitives()) {
    const pos = prim.getAttribute('POSITION');
    if (!pos) continue;
    const a = pos.getArray();
    for (let i = 0; i < a.length; i += 3) {
      const w = applyMatrix(m, [a[i], a[i+1], a[i+2]]);
      if (w[0] < minX) minX = w[0]; if (w[0] > maxX) maxX = w[0];
      if (w[1] < minY) minY = w[1]; if (w[1] > maxY) maxY = w[1];
      if (w[2] < minZ) minZ = w[2]; if (w[2] > maxZ) maxZ = w[2];
    }
  }
});

console.log(`MESHES VISITED: ${meshCount}`);
console.log(`min: [${minX.toFixed(3)}, ${minY.toFixed(3)}, ${minZ.toFixed(3)}]`);
console.log(`max: [${maxX.toFixed(3)}, ${maxY.toFixed(3)}, ${maxZ.toFixed(3)}]`);
console.log(`center: [${((minX+maxX)/2).toFixed(3)}, ${((minY+maxY)/2).toFixed(3)}, ${((minZ+maxZ)/2).toFixed(3)}]`);
console.log(`size: [${(maxX-minX).toFixed(3)}, ${(maxY-minY).toFixed(3)}, ${(maxZ-minZ).toFixed(3)}]`);
console.log(`\nFootprint center (XZ only): [${((minX+maxX)/2).toFixed(3)}, ${((minZ+maxZ)/2).toFixed(3)}]`);
console.log(`Base Y (minY): ${minY.toFixed(3)}`);
