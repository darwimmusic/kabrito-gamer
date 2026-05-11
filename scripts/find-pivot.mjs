import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import draco from 'draco3dgltf';

const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({
    'draco3d.decoder': await draco.createDecoderModule(),
    'draco3d.encoder': await draco.createEncoderModule(),
  });

const SRC = process.argv[2] || 'C:/Users/VICTOR/Desktop/PC/PC-FINAL  .glb';
const doc = await io.read(SRC);
const scene = doc.getRoot().listScenes()[0];

function identity() { return [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]; }
function trs(t, r, s) {
  const [x, y, z, w] = r;
  const xx=x*x, yy=y*y, zz=z*z, xy=x*y, xz=x*z, yz=y*z, wx=w*x, wy=w*y, wz=w*z;
  return [
    (1-2*(yy+zz))*s[0], (2*(xy+wz))*s[0],     (2*(xz-wy))*s[0],     0,
    (2*(xy-wz))*s[1],   (1-2*(xx+zz))*s[1],   (2*(yz+wx))*s[1],     0,
    (2*(xz+wy))*s[2],   (2*(yz-wx))*s[2],     (1-2*(xx+yy))*s[2],   0,
    t[0], t[1], t[2], 1,
  ];
}
function mul(a, b) { const o = new Array(16); for (let r=0;r<4;r++) for (let c=0;c<4;c++) o[r*4+c] = a[r*4+0]*b[0*4+c] + a[r*4+1]*b[1*4+c] + a[r*4+2]*b[2*4+c] + a[r*4+3]*b[3*4+c]; return o; }
function wm(node) { const chain=[]; let n=node; while(n){chain.unshift(n); n=n.getParentNode();} let m=identity(); for(const c of chain) m=mul(m, trs(c.getTranslation(), c.getRotation(), c.getScale())); return m; }
function apply(m,v){return [m[0]*v[0]+m[4]*v[1]+m[8]*v[2]+m[12], m[1]*v[0]+m[5]*v[1]+m[9]*v[2]+m[13], m[2]*v[0]+m[6]*v[1]+m[10]*v[2]+m[14]];}

console.log(`SRC: ${SRC}\n`);

// Find pivot
let pivot = null;
scene.traverse((n) => {
  const name = n.getName() || '';
  if (!pivot && /^pivot$/i.test(name)) pivot = n;
});
if (pivot) {
  const m = wm(pivot);
  console.log(`✓ PIVOT FOUND: "${pivot.getName()}"`);
  console.log(`  local: [${pivot.getTranslation().map(n=>n.toFixed(3)).join(',')}]`);
  console.log(`  world: [${m[12].toFixed(3)}, ${m[13].toFixed(3)}, ${m[14].toFixed(3)}]`);
} else {
  console.log('✗ NO PIVOT NODE');
  console.log('\nALL TOP-LEVEL NODES:');
  for (const n of scene.listChildren()) console.log(`  - "${n.getName()}"`);
}

// Casing bbox
console.log('\n=== WORLD BBOX OF ALL MESHES ===');
let minX=Infinity,minY=Infinity,minZ=Infinity,maxX=-Infinity,maxY=-Infinity,maxZ=-Infinity;
let meshes = 0;
scene.traverse((n) => {
  const mesh = n.getMesh();
  if (!mesh) return;
  // Skip hidden POI/camera helpers
  const nm = n.getName() || '';
  if (/^poi\d+|^kabrito|^camera\d+|^pivot$/i.test(nm)) return;
  meshes++;
  const m = wm(n);
  for (const prim of mesh.listPrimitives()) {
    const pos = prim.getAttribute('POSITION'); if (!pos) continue;
    const a = pos.getArray();
    for (let i=0;i<a.length;i+=3) {
      const w = apply(m,[a[i],a[i+1],a[i+2]]);
      if(w[0]<minX)minX=w[0]; if(w[0]>maxX)maxX=w[0];
      if(w[1]<minY)minY=w[1]; if(w[1]>maxY)maxY=w[1];
      if(w[2]<minZ)minZ=w[2]; if(w[2]>maxZ)maxZ=w[2];
    }
  }
});
console.log(`Meshes counted: ${meshes}`);
console.log(`min:    [${minX.toFixed(3)}, ${minY.toFixed(3)}, ${minZ.toFixed(3)}]`);
console.log(`max:    [${maxX.toFixed(3)}, ${maxY.toFixed(3)}, ${maxZ.toFixed(3)}]`);
console.log(`center: [${((minX+maxX)/2).toFixed(3)}, ${((minY+maxY)/2).toFixed(3)}, ${((minZ+maxZ)/2).toFixed(3)}]`);
console.log(`size:   [${(maxX-minX).toFixed(3)}, ${(maxY-minY).toFixed(3)}, ${(maxZ-minZ).toFixed(3)}]`);

// Cameras
console.log('\n=== CAMERA WORLD POSITIONS ===');
scene.traverse((n) => {
  if (/^camera\d+$/i.test(n.getName() || '')) {
    const m = wm(n);
    console.log(`  ${n.getName()} world=[${m[12].toFixed(3)}, ${m[13].toFixed(3)}, ${m[14].toFixed(3)}]`);
  }
});
