// Renderizador, cena, luzes e ajuste automático de resolução.
import * as THREE from 'three';
import { PERFORMANCE } from './config.js';

export function createScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x35234a);

  scene.add(new THREE.HemisphereLight(0xfff1dd, 0x7a5a8c, 1.6));
  const sun = new THREE.DirectionalLight(0xffe2b8, 1.8);
  sun.position.set(4, 11, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(PERFORMANCE.shadowMapSize, PERFORMANCE.shadowMapSize);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 });
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);

  let ratio = Math.min(window.devicePixelRatio || 1, PERFORMANCE.maxPixelRatio);
  let frames = 0;
  let elapsed = 0;

  return {
    renderer,
    scene,
    resize(width, height) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
    },
    // Se o FPS médio cair, reduz a resolução; em último caso, desliga as sombras.
    monitor(rawDt) {
      if (rawDt > 0.25) return; // aba voltando do segundo plano
      frames++;
      elapsed += rawDt;
      if (elapsed < 3) return;
      const fps = frames / elapsed;
      frames = 0;
      elapsed = 0;
      if (fps >= 40) return;
      if (ratio > PERFORMANCE.minPixelRatio) {
        ratio = Math.max(PERFORMANCE.minPixelRatio, ratio - 0.25);
        renderer.setPixelRatio(ratio);
      } else if (fps < 28 && sun.castShadow) {
        sun.castShadow = false;
      }
    },
  };
}
