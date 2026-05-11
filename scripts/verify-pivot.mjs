// Simulate the same re-pivot the runtime does, but using gltf-transform AST.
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

function bbox(node) {
  let min = [Infinity, Infinity, Infinity];
  let max = [-Infinity, -Infinity, -Infinity];
  node.traverse((n) => {
    const mesh = n.getMesh();
    if (!mesh) return;
    const wm = getWorldMatrix(n);
    for (const prim of mesh.listPrimitives()) {
      const pos = prim.getAttribute('POSITION');
      if (!pos) continue;
      const a = pos.getArray();
      for (let i = 0; i < a.length; i += 3) {
        const w = apply(wm, [a[i], a[i+1], a[i+2]]);
        for (let k = 0; k < 3; k++) {
          if (w[k] < min[k]) min[k] = w[k];
          if (w[k] > max[k]) max[k] = w[k];
        }
      }
    }
  });
  return { min, max };
}

// Find "casing" node
let casing = null;
scene.traverse((n) => {
  if (!casing && /^casing$/i.test(n.getName() || '')) casing = n;
});

if (!casing) { console.log('NO CASING NODE FOUND'); process.exit(1); }

const cbox = bbox(casing);
console.log('CASING world bbox:');
console.log(`  min: [${cbox.min.map(n=>n.toFixed(3)).join(', ')}]`);
console.log(`  max: [${cbox.max.map(n=>n.toFixed(3)).join(', ')}]`);
const cc = [(cbox.min[0]+cbox.max[0])/2, (cbox.min[1]+cbox.max[1])/2, (cbox.min[2]+cbox.max[2])/2];
console.log(`  center: [${cc.map(n=>n.toFixed(3)).join(', ')}]`);
console.log(`  size:   [${(cbox.max[0]-cbox.min[0]).toFixed(3)}, ${(cbox.max[1]-cbox.min[1]).toFixed(3)}, ${(cbox.max[2]-cbox.min[2]).toFixed(3)}]`);

console.log('\nAfter applying shift [-center.x, -min.y, -center.z]:');
const shift = [-cc[0], -cbox.min[1], -cc[2]];
console.log(`  Casing new bbox:`);
console.log(`    min: [${(cbox.min[0]+shift[0]).toFixed(3)}, ${(cbox.min[1]+shift[1]).toFixed(3)}, ${(cbox.min[2]+shift[2]).toFixed(3)}]`);
console.log(`    max: [${(cbox.max[0]+shift[0]).toFixed(3)}, ${(cbox.max[1]+shift[1]).toFixed(3)}, ${(cbox.max[2]+shift[2]).toFixed(3)}]`);

// Now the full scene with same shift
const fbox = bbox(scene.listChildren()[0]);
console.log(`\nFULL SCENE current bbox:`);
console.log(`  min: [${fbox.min.map(n=>n.toFixed(3)).join(', ')}]`);
console.log(`  max: [${fbox.max.map(n=>n.toFixed(3)).join(', ')}]`);
console.log(`\nFULL SCENE after same shift:`);
console.log(`  min: [${(fbox.min[0]+shift[0]).toFixed(3)}, ${(fbox.min[1]+shift[1]).toFixed(3)}, ${(fbox.min[2]+shift[2]).toFixed(3)}]`);
console.log(`  max: [${(fbox.max[0]+shift[0]).toFixed(3)}, ${(fbox.max[1]+shift[1]).toFixed(3)}, ${(fbox.max[2]+shift[2]).toFixed(3)}]`);
