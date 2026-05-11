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
const root = doc.getRoot();
const scene = root.listScenes()[0];

console.log(`SRC: ${SRC}\n`);
console.log(`=== CAMERAS (top level glTF) ===\n`);
const cams = root.listCameras();
console.log(`Total cameras: ${cams.length}\n`);
for (const c of cams) {
  console.log(`Camera: "${c.getName()}"`);
  console.log(`  type: ${c.getType()}`);
  if (c.getType() === 'perspective') {
    console.log(`  yfov (rad): ${c.getYFov()}`);
    console.log(`  yfov (deg): ${(c.getYFov() * 180 / Math.PI).toFixed(2)}`);
    console.log(`  aspectRatio: ${c.getAspectRatio()}`);
    console.log(`  near: ${c.getZNear()}`);
    console.log(`  far: ${c.getZFar()}`);
  }
}

console.log(`\n=== NODES THAT REFERENCE CAMERAS ===\n`);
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

const camNodes = [];
scene.traverse((n) => {
  if (n.getCamera()) camNodes.push(n);
});
camNodes.sort((a, b) => {
  const na = parseInt((a.getName() || '').replace(/\D/g, ''), 10) || 0;
  const nb = parseInt((b.getName() || '').replace(/\D/g, ''), 10) || 0;
  return na - nb;
});
for (const n of camNodes) {
  const m = wm(n);
  const camera = n.getCamera();
  console.log(`Node: "${n.getName()}"`);
  console.log(`  → camera: "${camera ? camera.getName() : '?'}"`);
  console.log(`  world pos: [${m[12].toFixed(3)}, ${m[13].toFixed(3)}, ${m[14].toFixed(3)}]`);
  console.log(`  local t: [${n.getTranslation().map(v=>v.toFixed(3)).join(',')}]`);
  console.log(`  local r (quat): [${n.getRotation().map(v=>v.toFixed(3)).join(',')}]`);
}

console.log(`\n=== TOP-LEVEL SCENE CHILDREN ===\n`);
for (const c of scene.listChildren()) {
  const cam = c.getCamera();
  console.log(`  "${c.getName()}" ${cam ? `[CAM: ${cam.getName()}]` : ''}`);
}
