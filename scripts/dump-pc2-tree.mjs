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

function dump(n, depth = 0, max = 4) {
  if (depth > max) return;
  const t = n.getTranslation();
  const mesh = n.getMesh();
  const tag = mesh ? `[MESH: ${mesh.getName() || '?'}]` : '';
  console.log(`${'  '.repeat(depth)}- "${n.getName() || '(anon)'}" t=[${t.map(x=>x.toFixed(3)).join(',')}] ${tag}`);
  for (const c of n.listChildren()) dump(c, depth + 1, max);
}

for (const root of scene.listChildren()) dump(root, 0, 3);

// All node names containing certain hints
console.log('\n\nALL NAMES with base/front/origin/anchor/empty/pivot/marker:');
scene.traverse((n) => {
  const nm = n.getName() || '';
  if (/base|front|origin|anchor|empty|pivot|marker|target|locator/i.test(nm)) {
    console.log(` - "${nm}"`);
  }
});
