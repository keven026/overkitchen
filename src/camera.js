// Câmera ortográfica isométrica fixa que enquadra a cozinha em qualquer tela.
import * as THREE from 'three';
import { CAMERA, ROOM } from './config.js';

export function createCamera() {
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  const az = THREE.MathUtils.degToRad(CAMERA.azimuthDeg);
  const el = THREE.MathUtils.degToRad(CAMERA.elevationDeg);
  camera.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(30);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  return camera;
}

export function fitCamera(camera, width, height) {
  const hw = ROOM.width / 2 + 0.35;
  const hd = ROOM.depth / 2 + 0.35;
  const min = { x: Infinity, y: Infinity };
  const max = { x: -Infinity, y: -Infinity };
  const v = new THREE.Vector3();
  const inverse = camera.matrixWorld.clone().invert();
  // cantos da sala: piso e topo das paredes (só existem no fundo e à esquerda)
  const corners = [
    [-hw, -0.5, -hd], [hw, -0.5, -hd], [-hw, -0.5, hd], [hw, -0.5, hd],
    [-hw, 2.7, -hd], [hw, 2.7, -hd], [-hw, 2.7, hd], [hw, 1.3, hd],
  ];
  for (const [x, y, z] of corners) {
    v.set(x, y, z).applyMatrix4(inverse);
    min.x = Math.min(min.x, v.x); max.x = Math.max(max.x, v.x);
    min.y = Math.min(min.y, v.y); max.y = Math.max(max.y, v.y);
  }
  const aspect = width / Math.max(height, 1);
  let w = (max.x - min.x) * CAMERA.margin;
  let h = (max.y - min.y) * CAMERA.margin;
  if (w / h > aspect) h = w / aspect; else w = h * aspect;
  const cx = (min.x + max.x) / 2;
  const cy = (min.y + max.y) / 2;
  camera.left = cx - w / 2;
  camera.right = cx + w / 2;
  camera.top = cy + h / 2;
  camera.bottom = cy - h / 2;
  camera.updateProjectionMatrix();
}
