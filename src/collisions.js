// Colisão 2D no plano XZ. Sem dependência do Three.js (fácil de testar).
export function boxFromCenter(x, z, w, d) {
  return { minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 };
}

export function resolveCircleBox(pos, radius, box) {
  const cx = Math.max(box.minX, Math.min(pos.x, box.maxX));
  const cz = Math.max(box.minZ, Math.min(pos.z, box.maxZ));
  const dx = pos.x - cx;
  const dz = pos.z - cz;
  const d2 = dx * dx + dz * dz;
  if (d2 >= radius * radius) return;
  if (d2 > 1e-9) {
    const d = Math.sqrt(d2);
    pos.x = cx + (dx / d) * radius;
    pos.z = cz + (dz / d) * radius;
    return;
  }
  // Centro dentro da caixa: sai pelo lado mais próximo.
  const exits = [
    [pos.x - box.minX, 'x', box.minX - radius],
    [box.maxX - pos.x, 'x', box.maxX + radius],
    [pos.z - box.minZ, 'z', box.minZ - radius],
    [box.maxZ - pos.z, 'z', box.maxZ + radius],
  ].sort((a, b) => a[0] - b[0]);
  pos[exits[0][1]] = exits[0][2];
}

export function separateCircles(a, b, radius) {
  let dx = b.x - a.x;
  let dz = b.z - a.z;
  let d = Math.hypot(dx, dz);
  const min = radius * 2;
  if (d >= min) return;
  if (d < 1e-6) { dx = 1; dz = 0; d = 1; }
  const push = (min - Math.hypot(b.x - a.x, b.z - a.z)) / 2;
  a.x -= (dx / d) * push; a.z -= (dz / d) * push;
  b.x += (dx / d) * push; b.z += (dz / d) * push;
}

export function resolveWorld(pos, radius, boxes, room) {
  for (const box of boxes) resolveCircleBox(pos, radius, box);
  pos.x = Math.max(-room.width / 2 + radius, Math.min(room.width / 2 - radius, pos.x));
  pos.z = Math.max(-room.depth / 2 + radius, Math.min(room.depth / 2 - radius, pos.z));
}

export function nearestStation(point, stations, maxDistance) {
  let best = null;
  let bestD = maxDistance;
  for (const s of stations) {
    const dx = Math.max(Math.abs(point.x - s.x) - 0.5, 0);
    const dz = Math.max(Math.abs(point.z - s.z) - 0.5, 0);
    // desempate pela distância ao centro
    const d = Math.hypot(dx, dz) + Math.hypot(point.x - s.x, point.z - s.z) * 0.01;
    if (d < bestD) { best = s; bestD = d; }
  }
  return best;
}
