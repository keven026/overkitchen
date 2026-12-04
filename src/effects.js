// Efeitos leves e reaproveitáveis: vapor, fogo, brilho de interação e destaque de estação.
import * as THREE from 'three';
import { canvasTexture } from './materials.js';

export function createEffects(scene, emitters) {
  const puff = canvasTexture(64, 64, (ctx) => {
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 31);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  });
  const sprite = (color) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color, transparent: true, depthWrite: false }));
    scene.add(s);
    return s;
  };

  const steam = emitters.steam.flatMap((e) => [0, 1, 2, 3].map((i) => ({ e, offset: i / 4, s: sprite(0xffffff) })));

  const flameGeometry = new THREE.ConeGeometry(0.05, 0.14, 6);
  const flameMaterial = new THREE.MeshBasicMaterial({ color: 0x59b8ff });
  const fireMaterial = new THREE.MeshBasicMaterial({ color: 0xff9a2e });
  const flames = [];
  for (const e of emitters.flames) {
    const isStove = e.kind === 'burner';
    for (let i = 0; i < (isStove ? 7 : 3); i++) {
      const mesh = new THREE.Mesh(flameGeometry, isStove ? flameMaterial : fireMaterial);
      const a = (i / 7) * Math.PI * 2;
      mesh.position.set(e.x + (isStove ? Math.cos(a) * 0.27 : (i - 1) * 0.09), e.y + 0.06, e.z + (isStove ? Math.sin(a) * 0.27 : 0));
      scene.add(mesh);
      flames.push({ mesh, seed: i * 1.7 + e.x });
    }
  }

  const sparks = Array.from({ length: 24 }, () => ({ s: sprite(0xffd447), life: 0, v: new THREE.Vector3() }));
  sparks.forEach((p) => { p.s.visible = false; });

  const highlights = [0xff6b57, 0x17a69a].map((color) => {
    const mesh = new THREE.Mesh(
      new THREE.RingGeometry(0.52, 0.64, 4, 1, Math.PI / 4),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95, depthTest: false }),
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.visible = false;
    mesh.renderOrder = 2;
    scene.add(mesh);
    return mesh;
  });

  let time = 0;
  return {
    update(dt) {
      time += dt;
      for (const { e, offset, s } of steam) {
        const t = (time * 0.35 + offset) % 1;
        s.position.set(e.x + Math.sin(t * 5 + offset * 9) * 0.1, e.y + t * 0.9, e.z);
        s.scale.setScalar(0.15 + t * 0.4);
        s.material.opacity = 0.55 * Math.sin(t * Math.PI);
      }
      for (const { mesh, seed } of flames) mesh.scale.y = 0.75 + Math.sin(time * 13 + seed) * 0.3;
      for (const p of sparks) {
        if (p.life <= 0) continue;
        p.life -= dt;
        p.v.y -= 4 * dt;
        p.s.position.addScaledVector(p.v, dt);
        p.s.material.opacity = Math.max(0, p.life * 2);
        p.s.visible = p.life > 0;
      }
    },
    burst(x, y, z) {
      let count = 0;
      for (const p of sparks) {
        if (p.life > 0) continue;
        p.life = 0.6;
        p.s.visible = true;
        p.s.position.set(x, y, z);
        p.s.scale.setScalar(0.18);
        p.v.set((Math.random() - 0.5) * 2, 1 + Math.random(), (Math.random() - 0.5) * 2);
        if (++count === 8) break;
      }
    },
    highlight(index, station) {
      const h = highlights[index];
      h.visible = !!station;
      if (station) h.position.set(station.x, station.type === 'fridge' ? 2.05 : 0.99 + index * 0.005, station.z);
    },
  };
}
