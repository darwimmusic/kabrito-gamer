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

const items = [];
scene.traverse((node) => {
  const mesh = node.getMesh();
  if (!mesh) return;
  const name = node.getName() || mesh.getName() || '(anon)';
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const prim of mesh.listPrimitives()) {
    const pos = prim.getAttribute('POSITION');
    if (!pos) continue;
    const a = pos.getArray();
    for (let i = 0; i < a.length; i += 3) {
      if (a[i]   < minX) minX = a[i];
      if (a[i+1] < minY) minY = a[i+1];
      if (a[i+2] < minZ) minZ = a[i+2];
      if (a[i]   > maxX) maxX = a[i];
      if (a[i+1] > maxY) maxY = a[i+1];
      if (a[i+2] > maxZ) maxZ = a[i+2];
    }
  }
  const t = node.getTranslation();
  const cx = (minX + maxX) / 2 + t[0];
  const cy = (minY + maxY) / 2 + t[1];
  const cz = (minZ + maxZ) / 2 + t[2];
  const sx = maxX - minX;
  const sy = maxY - minY;
  const sz = maxZ - minZ;
  items.push({ name, center: [cx, cy, cz], size: [sx, sy, sz] });
});

items.sort((a, b) => (b.size[0] * b.size[1] * b.size[2]) - (a.size[0] * a.size[1] * a.size[2]));

console.log(`TOTAL MESHES: ${items.length}\n`);
console.log('NAMES ONLY (sorted alpha):\n');
const names = items.map((i) => i.name).sort();
for (const n of names) console.log(n);

// also dump full map to JSON for use in scene
import { writeFileSync } from 'fs';
writeFileSync('src/lib/pc-meshes.json', JSON.stringify(items, null, 2));
console.log(`\n\nSaved src/lib/pc-meshes.json (${items.length} entries)`);
