// Modelos 3D procedurais dos alimentos. A Etapa 2 usará createFood() para itens carregáveis.
// Para trocar por GLB no futuro, basta mudar o construtor correspondente.
import * as THREE from 'three';
import { box, cylinder, sphere, torus } from './materials.js';

const builders = {
  tomato(g) {
    sphere(g, 0.13, 0xe8432f, 0, 0.115, 0).scale.y = 0.88;
    cylinder(g, 0.05, 0.015, 0.03, 0x3f8f35, 0, 0.235, 0, 6);
  },
  lettuce(g) {
    sphere(g, 0.15, 0x7cc243, 0, 0.12, 0, 10).scale.y = 0.8;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      sphere(g, 0.08, 0xa5d957, Math.cos(a) * 0.1, 0.09, Math.sin(a) * 0.1, 8).scale.y = 0.7;
    }
  },
  bun(g) {
    cylinder(g, 0.15, 0.14, 0.06, 0xd8913d, 0, 0.03, 0);
    sphere(g, 0.155, 0xe8a64c, 0, 0.08, 0).scale.y = 0.65;
    [[0, 0], [0.07, 0.04], [-0.06, 0.05], [0.02, -0.08]].forEach(([x, z]) =>
      sphere(g, 0.014, 0xfff2c4, x, 0.178 - (x * x + z * z) * 1.6, z, 8));
  },
  meat(g) { cylinder(g, 0.14, 0.14, 0.07, 0x9c4a35, 0, 0.035, 0); },
  burger(g) {
    cylinder(g, 0.17, 0.16, 0.06, 0xd8913d, 0, 0.03, 0);
    cylinder(g, 0.19, 0.19, 0.03, 0x7cc243, 0, 0.075, 0, 9);
    cylinder(g, 0.17, 0.17, 0.07, 0x6f3322, 0, 0.12, 0);
    box(g, 0.28, 0.02, 0.28, 0xffc43d, 0, 0.165, 0, 0.005);
    cylinder(g, 0.16, 0.16, 0.025, 0xe8432f, 0, 0.19, 0);
    sphere(g, 0.17, 0xe8a64c, 0, 0.215, 0).scale.y = 0.65;
  },
  pizza(g) {
    cylinder(g, 0.32, 0.32, 0.035, 0xf2c06b, 0, 0.018, 0, 24);
    torus(g, 0.3, 0.032, 0xd8913d, 0, 0.04, 0).rotation.x = Math.PI / 2;
    cylinder(g, 0.28, 0.28, 0.012, 0xffd969, 0, 0.042, 0, 24);
    [[0.12, 0.05], [-0.12, 0.09], [-0.03, -0.14], [0.14, -0.13], [-0.16, -0.06], [0.01, 0.16]].forEach(([x, z]) =>
      cylinder(g, 0.045, 0.045, 0.015, 0xc93a2b, x, 0.055, z, 12));
  },
  salad(g) {
    cylinder(g, 0.24, 0.15, 0.11, 0xfff4dc, 0, 0.055, 0, 20);
    [[0.08, 0, 0x7cc243], [-0.08, 0.05, 0xa5d957], [-0.01, -0.09, 0x7cc243], [0, 0.09, 0xa5d957]].forEach(([x, z, c]) =>
      sphere(g, 0.09, c, x, 0.12, z, 8));
    sphere(g, 0.05, 0xe8432f, 0.04, 0.2, 0.03, 10);
    sphere(g, 0.045, 0xe8432f, -0.07, 0.19, -0.03, 10);
  },
};

export function createFood(type) {
  const group = new THREE.Group();
  group.name = `food-${type}`;
  if (!builders[type]) throw new Error(`Ingrediente desconhecido: ${type}`);
  builders[type](group);
  return group;
}
