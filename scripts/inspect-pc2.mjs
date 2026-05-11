import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import draco from 'draco3dgltf';

const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({
    'draco3d.decoder': await draco.createDecoderModule(),
    'draco3d.encoder': await draco.createEncoderModule(),
  });

const SRC = process.argv[2] || 'C:/Users/VICTOR/Desktop/PC/PC2.glb';
const doc = await io.read(SRC);
const scene = doc.getRoot().listScenes()[0];

let total = 0, base = null, front = null;
scene.traverse((n) => {
  total++;
  const name = n.getName() || '';
  if (/kabrito[_\s-]?base/i.test(name)) base = n;
  if (/kabrito[_\s-]?front/i.test(name)) front = n;
});

console.log(`SRC: ${SRC}`);
console.log(`TOTAL NODES: ${total}`);
console.log(`---`);

function worldPos(node) {
  const chain = [];
  let n = node;
  while (n) { chain.unshift(n); n = n.getParentNode(); }
  let x = 0, y = 0, z = 0;
  for (const c of chain) {
    const t = c.getTranslation();
    x += t[0]; y += t[1]; z += t[2];
  }
  return [x, y, z];
}

if (base) {
  console.log(`KABRITO_BASE FOUND: "${base.getName()}"`);
  console.log(`  local translation: [${base.getTranslation().map(n=>n.toFixed(3)).join(',')}]`);
  console.log(`  world position:    [${worldPos(base).map(n=>n.toFixed(3)).join(',')}]`);
} else {
  console.log(`KABRITO_BASE: NOT FOUND`);
}
if (front) {
  console.log(`KABRITO_FRONT FOUND: "${front.getName()}"`);
  console.log(`  local translation: [${front.getTranslation().map(n=>n.toFixed(3)).join(',')}]`);
  console.log(`  world position:    [${worldPos(front).map(n=>n.toFixed(3)).join(',')}]`);
} else {
  console.log(`KABRITO_FRONT: NOT FOUND`);
}

console.log(`\nTOP-LEVEL NODES:`);
for (const n of scene.listChildren()) {
  console.log(` - ${n.getName() || '(anon)'}`);
}

// Show all node names that contain "kabrito" or look like anchors
console.log(`\nALL NODES MATCHING /kabrito|empty|anchor/i:`);
scene.traverse((n) => {
  const nm = n.getName() || '';
  if (/kabrito|empty|anchor|pivot|origin/i.test(nm)) {
    console.log(` - "${nm}" t=[${n.getTranslation().map(x=>x.toFixed(3)).join(',')}]`);
  }
});
