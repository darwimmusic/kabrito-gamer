// Simulate the camera position calculation for each POI
// to find which ones are placing the camera inside the PC.

const POIS = [
  { name: 'hero',    blenderName: 'POI1', target: [-0.064, 0.501, -0.113], distance: 1.4,  azimuth: 0,    elevation: 0.25 },
  { name: 'gpu',     blenderName: 'POI2', target: [-0.127, 0.393, -0.004], distance: 0.55, azimuth: 0.3,  elevation: 0.1  },
  { name: 'cooler',  blenderName: 'POI3', target: [ 0.087, 0.402,  0.055], distance: 0.65, azimuth: -0.4, elevation: 0.4  },
  { name: 'ram',     blenderName: 'POI4', target: [-0.064, 0.564, -0.026], distance: 0.5,  azimuth: 0.5,  elevation: 0.2  },
  { name: 'storage', blenderName: 'POI5', target: [-0.029, 0.331, -0.162], distance: 0.55, azimuth: -0.5, elevation: 0.15 },
  { name: 'psu',     blenderName: 'POI6', target: [-0.095, 0.172, -0.162], distance: 0.6,  azimuth: 0.4,  elevation: -0.1 },
  { name: 'case',    blenderName: 'POI7', target: [ 0.027, 0.628, -0.030], distance: 1.6,  azimuth: -0.3, elevation: 0.15 },
];

const casing = {
  min: [-0.174, 0.054, -0.258],
  max: [ 0.251, 0.635,  0.006],
};

console.log('Casing bbox: X[' + casing.min[0].toFixed(3) + ',' + casing.max[0].toFixed(3) + '] Y[' + casing.min[1].toFixed(3) + ',' + casing.max[1].toFixed(3) + '] Z[' + casing.min[2].toFixed(3) + ',' + casing.max[2].toFixed(3) + ']');
console.log('PC front faces -X (per operator). Camera should be at X < casing.min[0] for hero shot.\n');

for (const p of POIS) {
  const d = p.distance;
  const az = p.azimuth;
  const el = p.elevation;
  // Current code formula:
  const dx = -Math.cos(az) * Math.cos(el) * d;
  const dz =  Math.sin(az) * Math.cos(el) * d;
  const dy =  Math.sin(el) * d;
  const camX = p.target[0] + dx;
  const camY = p.target[1] + dy;
  const camZ = p.target[2] + dz;

  const inside =
    camX > casing.min[0] && camX < casing.max[0] &&
    camY > casing.min[1] && camY < casing.max[1] &&
    camZ > casing.min[2] && camZ < casing.max[2];

  const distToTarget = Math.sqrt(dx*dx + dy*dy + dz*dz);
  console.log(`${p.blenderName} (${p.name})`);
  console.log(`  target=[${p.target.map(n=>n.toFixed(3)).join(',')}]`);
  console.log(`  cam   =[${camX.toFixed(3)},${camY.toFixed(3)},${camZ.toFixed(3)}]  dist=${distToTarget.toFixed(2)}m  ${inside ? '⚠ INSIDE PC' : 'ok'}`);
}
