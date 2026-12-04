// Materiais e geometrias compartilhados: menos memória e menos draw calls.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const cache = new Map();
let gradient = null;

function toonGradient() {
  if (!gradient) {
    const data = new Uint8Array([120, 120, 120, 255, 185, 185, 185, 255, 235, 235, 235, 255, 255, 255, 255, 255]);
    gradient = new THREE.DataTexture(data, 4, 1, THREE.RGBAFormat);
    gradient.minFilter = gradient.magFilter = THREE.NearestFilter;
    gradient.needsUpdate = true;
  }
  return gradient;
}

export function mat(color, options = {}) {
  const key = `${color}|${JSON.stringify(options)}`;
  if (!cache.has(key)) {
    cache.set(key, new THREE.MeshToonMaterial({ color, gradientMap: toonGradient(), ...options }));
  }
  return cache.get(key);
}

function place(parent, geometry, material, x, y, z) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function box(parent, w, h, d, color, x = 0, y = 0, z = 0, radius = 0.04) {
  const r = Math.min(radius, w / 2.1, h / 2.1, d / 2.1);
  const geometry = r > 0.004 ? new RoundedBoxGeometry(w, h, d, 1, r) : new THREE.BoxGeometry(w, h, d);
  return place(parent, geometry, mat(color), x, y, z);
}

export function cylinder(parent, top, bottom, h, color, x = 0, y = 0, z = 0, segments = 16) {
  return place(parent, new THREE.CylinderGeometry(top, bottom, h, segments), mat(color), x, y, z);
}

export function sphere(parent, radius, color, x = 0, y = 0, z = 0, segments = 14) {
  return place(parent, new THREE.SphereGeometry(radius, segments, Math.max(8, segments - 4)), mat(color), x, y, z);
}

export function torus(parent, radius, tube, color, x = 0, y = 0, z = 0) {
  return place(parent, new THREE.TorusGeometry(radius, tube, 8, 20), mat(color), x, y, z);
}

// Textura desenhada em canvas: não precisa baixar imagens.
export function canvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
