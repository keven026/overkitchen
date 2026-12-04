// Chef cartoon procedural e suas animações. Frente do personagem = +z.
import * as THREE from 'three';
import { box, cylinder, sphere, torus } from './materials.js';

export function createChef({ color, skin, hair }) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  body.scale.setScalar(1.15);
  root.add(body);

  const legs = [-0.14, 0.14].map((x) => {
    const leg = new THREE.Group();
    leg.position.set(x, 0.34, 0);
    cylinder(leg, 0.09, 0.085, 0.24, 0x3b3157, 0, -0.14, 0, 10);
    box(leg, 0.2, 0.13, 0.3, 0x2f2a38, 0, -0.275, 0.05, 0.06);
    body.add(leg);
    return leg;
  });

  cylinder(body, 0.23, 0.3, 0.46, color, 0, 0.55, 0, 18);
  sphere(body, 0.23, color, 0, 0.77, 0, 18).scale.y = 0.55;
  box(body, 0.34, 0.38, 0.06, 0xfff4dc, 0, 0.52, 0.255, 0.03);   // avental
  box(body, 0.18, 0.1, 0.03, color, 0, 0.45, 0.3, 0.012);        // bolso
  torus(body, 0.19, 0.045, 0xffc43d, 0, 0.8, 0).rotation.x = Math.PI / 2; // lenço

  const arms = [-1, 1].map((side) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.29, 0.74, 0);
    cylinder(arm, 0.07, 0.06, 0.26, color, side * 0.03, -0.12, 0, 10);
    sphere(arm, 0.085, skin, side * 0.04, -0.28, 0, 12);
    arm.rotation.z = side * 0.18;
    body.add(arm);
    return arm;
  });

  const head = new THREE.Group();
  head.position.y = 1.12;
  body.add(head);
  sphere(head, 0.33, skin, 0, 0, 0, 24);
  sphere(head, 0.335, hair, 0, 0.07, -0.055, 20);
  const eyes = [-0.115, 0.115].map((x) => {
    const eye = new THREE.Group();
    eye.position.set(x, 0.01, 0.3);
    sphere(eye, 0.075, 0xffffff, 0, 0, 0, 12).scale.z = 0.55;
    sphere(eye, 0.042, 0x2b1d3a, 0, -0.005, 0.038, 10).scale.z = 0.55;
    sphere(eye, 0.012, 0xffffff, 0.014, 0.014, 0.062, 8);
    head.add(eye);
    return eye;
  });
  sphere(head, 0.055, skin, 0, -0.07, 0.335, 10);
  box(head, 0.13, 0.035, 0.03, 0x7a2f3a, 0, -0.165, 0.288, 0.014);
  for (const x of [-0.2, 0.2]) sphere(head, 0.05, 0xff8f8f, x, -0.09, 0.25, 8).scale.set(1, 0.65, 0.4);
  for (const x of [-0.32, 0.32]) sphere(head, 0.065, skin, x, -0.02, 0, 10);

  // chapéu de chef
  cylinder(head, 0.23, 0.23, 0.17, 0xffffff, 0, 0.32, -0.02, 20);
  cylinder(head, 0.235, 0.235, 0.055, color, 0, 0.27, -0.02, 20);
  for (const [x, y, z, r] of [[0, 0.5, -0.02, 0.2], [-0.17, 0.45, -0.02, 0.15], [0.17, 0.45, -0.02, 0.15], [0, 0.45, 0.13, 0.14], [0, 0.45, -0.17, 0.14]]) {
    sphere(head, r, 0xffffff, x, y, z, 14);
  }

  // anel colorido no chão para identificar o jogador
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.4, 0.5, 28),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, depthWrite: false }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.025;
  root.add(ring);

  // ponto onde o objeto carregado ficará (Etapa 2)
  const holdPoint = new THREE.Group();
  holdPoint.position.set(0, 0.68, 0.45);
  body.add(holdPoint);

  let phase = 0;
  let time = Math.random() * 5;

  // speed: velocidade atual; action: 0..1, gesto curto de interação
  function animate(dt, speed, action = 0) {
    time += dt;
    const moving = Math.min(speed / 3, 1);
    phase += dt * (4 + speed * 2.4) * (moving > 0.05 ? 1 : 0);
    const swing = Math.sin(phase) * 0.75 * moving;
    legs[0].rotation.x = swing;
    legs[1].rotation.x = -swing;
    arms[0].rotation.x = -swing * 0.8 - action * 1.4;
    arms[1].rotation.x = swing * 0.8 - action * 1.4;
    body.position.y = Math.abs(Math.sin(phase)) * 0.07 * moving + Math.sin(time * 2.4) * 0.012 * (1 - moving);
    body.rotation.x = Math.max(0, speed - 3.2) * 0.1;
    head.rotation.z = Math.sin(time * 1.3) * 0.04 * (1 - moving);
    const blink = time % 3.7 < 0.12 ? 0.15 : 1;
    eyes.forEach((eye) => { eye.scale.y = blink; });
  }

  return { root, holdPoint, animate };
}
