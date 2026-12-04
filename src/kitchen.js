// Monta o cenário. Tudo que é estático é fundido por material no final (otimização).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ROOM, STATIONS } from './config.js';
import { boxFromCenter } from './collisions.js';
import { box, cylinder, sphere, torus, mat, canvasTexture } from './materials.js';
import { createFood } from './ingredients.js';

const C = {
  cabinet: 0x218f8a, cabinetDark: 0x176b72, top: 0xffe9c2, wood: 0xc9823f, woodDark: 0x8d5330,
  metal: 0xb9c6d1, metalDark: 0x5b6676, black: 0x2f2a38, coral: 0xff6b57, sun: 0xffc43d,
  cream: 0xfff4dc, wall: 0x6d4b8d, tile: 0xf6e1c8, leaf: 0x4fa34a, white: 0xffffff,
};
const ROTATION = { south: 0, east: Math.PI / 2, north: Math.PI, west: -Math.PI / 2 };
const TOP = 0.9; // altura do tampo

export function createKitchen() {
  const root = new THREE.Group();
  const statics = new THREE.Group();
  const obstacles = [];
  const emitters = { steam: [], flames: [] };

  buildFloor(root, statics);
  buildWalls(root, statics);

  for (const station of STATIONS) {
    const g = new THREE.Group();
    g.position.set(station.x, 0, station.z);
    g.rotation.y = ROTATION[station.face];
    statics.add(g);
    BUILDERS[station.type](g, station, emitters);
    obstacles.push(boxFromCenter(station.x, station.z, 1, 1));
  }

  buildDecor(statics, obstacles);
  root.add(mergeByMaterial(statics));
  return { root, obstacles, stations: STATIONS, emitters };
}

function buildFloor(root, statics) {
  const texture = canvasTexture(512, 384, (ctx, w, h) => {
    const cw = w / ROOM.width;
    const ch = h / ROOM.depth;
    for (let x = 0; x < ROOM.width; x++) {
      for (let z = 0; z < ROOM.depth; z++) {
        ctx.fillStyle = (x + z) % 2 ? '#e9a15f' : '#f7c987';
        ctx.fillRect(x * cw, z * ch, cw + 1, ch + 1);
        ctx.strokeStyle = 'rgba(110,60,30,.35)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x * cw + 1, z * ch + 1, cw - 2, ch - 2);
        ctx.fillStyle = 'rgba(255,255,255,.16)';
        ctx.fillRect(x * cw + 5, z * ch + 5, cw * 0.45, 3);
      }
    }
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.width, ROOM.depth), mat(0xffffff, { map: texture }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);
  // base do "diorama"
  box(statics, ROOM.width + 0.7, 0.5, ROOM.depth + 0.7, C.woodDark, -0.15, -0.27, -0.15, 0.12);
  // tapete de serviço
  box(statics, 1.5, 0.02, 2.4, C.coral, 4.15, 0.012, -0.5, 0.008);
  box(statics, 1.2, 0.022, 2.1, C.sun, 4.15, 0.016, -0.5, 0.008);
}

function buildWalls(root, statics) {
  const hw = ROOM.width / 2;
  const hd = ROOM.depth / 2;
  // paredes apenas no fundo e à esquerda para não esconder a cozinha
  box(statics, ROOM.width + 0.3, 2.5, 0.3, C.wall, -0.15, 1.25, -hd - 0.15, 0.03);
  box(statics, 0.3, 2.5, ROOM.depth, C.wall, -hw - 0.15, 1.25, 0, 0.03);
  box(statics, ROOM.width + 0.4, 0.16, 0.42, C.sun, -0.15, 2.55, -hd - 0.15);
  box(statics, 0.42, 0.16, ROOM.depth, C.sun, -hw - 0.15, 2.55, 0.05);
  // azulejos atrás das bancadas
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < ROOM.width * 2; i++) {
      const color = (i + row) % 5 === 0 ? 0x8fe3d8 : C.tile;
      box(statics, 0.47, 0.25, 0.04, color, -hw + 0.25 + i * 0.5, 1.05 + row * 0.27, -hd + 0.015, 0);
    }
    for (let i = 0; i < ROOM.depth * 2; i++) {
      const color = (i + row) % 5 === 0 ? 0x8fe3d8 : C.tile;
      box(statics, 0.04, 0.25, 0.47, color, -hw + 0.015, 1.05 + row * 0.27, -hd + 0.25 + i * 0.5, 0);
    }
  }
  // janelas
  for (const x of [-0.5, 4.6]) {
    box(statics, 1.5, 0.75, 0.08, C.cream, x, 2.08, -hd + 0.03);
    box(statics, 1.34, 0.6, 0.04, 0x9fdcff, x, 2.08, -hd + 0.08, 0.01);
    box(statics, 0.07, 0.62, 0.04, C.cream, x, 2.08, -hd + 0.11, 0.01);
    sphere(statics, 0.13, C.white, x - 0.35, 2.1, -hd + 0.08, 8).scale.z = 0.2;
    sphere(statics, 0.09, C.white, x - 0.22, 2.07, -hd + 0.08, 8).scale.z = 0.2;
  }
  // placa com o nome
  const sign = canvasTexture(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#2b1d3a';
    ctx.fillRect(0, 0, w, h);
    ctx.font = '900 64px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffc43d';
    ctx.fillText('OVERKITCHEN', w / 2, h / 2 + 4, w - 30);
  });
  box(statics, 2.5, 0.68, 0.08, C.coral, 2.15, 2.1, -hd + 0.03);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(2.34, 0.55), new THREE.MeshBasicMaterial({ map: sign }));
  board.position.set(2.15, 2.1, -hd + 0.08);
  root.add(board);
  // prateleira com potes
  box(statics, 2.1, 0.08, 0.34, C.wood, -3.0, 2.0, -hd + 0.17);
  [C.coral, C.sun, 0x8fe3d8, C.cream, 0x9bcf53].forEach((color, i) => {
    cylinder(statics, 0.13, 0.13, 0.3, color, -3.8 + i * 0.4, 2.19, -hd + 0.18, 12);
    cylinder(statics, 0.1, 0.1, 0.06, C.woodDark, -3.8 + i * 0.4, 2.37, -hd + 0.18, 12);
  });
  // utensílios pendurados na parede esquerda
  box(statics, 0.05, 0.05, 2.4, C.metalDark, -hw + 0.1, 2.15, -1.2);
  for (let i = 0; i < 5; i++) {
    const z = -2.1 + i * 0.45;
    box(statics, 0.04, 0.35, 0.04, C.metal, -hw + 0.12, 1.96, z, 0.01);
    if (i % 2) sphere(statics, 0.09, C.metal, -hw + 0.13, 1.76, z, 10).scale.x = 0.4;
    else box(statics, 0.04, 0.17, 0.14, C.coral, -hw + 0.13, 1.75, z);
  }
  // relógio
  const clock = cylinder(statics, 0.32, 0.32, 0.08, C.cream, -hw + 0.05, 1.99, 2.4, 24);
  clock.rotation.z = Math.PI / 2;
  torus(statics, 0.32, 0.04, C.coral, -hw + 0.1, 1.99, 2.4).rotation.y = Math.PI / 2;
  box(statics, 0.02, 0.22, 0.035, C.black, -hw + 0.11, 2.08, 2.4, 0.005);
  box(statics, 0.02, 0.035, 0.16, C.black, -hw + 0.11, 1.99, 2.47, 0.005);
}

// Gabinete padrão. Coordenadas locais: +z é a frente.
function cabinet(g, topColor = C.top, bodyColor = C.cabinet) {
  box(g, 0.9, 0.1, 0.86, C.black, 0, 0.05, -0.02);
  box(g, 0.98, 0.72, 0.94, bodyColor, 0, 0.45, 0);
  box(g, 0.78, 0.54, 0.04, C.cabinetDark, 0, 0.43, 0.47);
  box(g, 0.3, 0.05, 0.05, C.sun, 0, 0.62, 0.505, 0.02);
  box(g, 1.0, 0.1, 1.0, topColor, 0, TOP - 0.05, 0, 0.03);
}

function addFood(g, type, x, y, z, scale = 1) {
  const food = createFood(type);
  food.position.set(x, y, z);
  food.scale.setScalar(scale);
  g.add(food);
  return food;
}

const BUILDERS = {
  counter(g, s) {
    cabinet(g);
    if (s.food) addFood(g, s.food, 0, TOP, 0);
  },
  fridge(g) {
    box(g, 0.96, 2.0, 0.9, 0x8fe3d8, 0, 1.0, 0, 0.16);
    box(g, 0.88, 0.04, 0.04, C.cabinetDark, 0, 1.35, 0.455, 0.01);
    box(g, 0.07, 0.4, 0.09, C.cream, 0.32, 1.65, 0.48, 0.03);
    box(g, 0.07, 0.6, 0.09, C.cream, 0.32, 0.85, 0.48, 0.03);
    box(g, 0.2, 0.24, 0.02, C.cream, -0.2, 1.68, 0.46, 0.005);
    sphere(g, 0.045, C.coral, -0.2, 1.8, 0.475, 8);
    addFood(g, 'meat', -0.2, 2.0, 0.1);
    addFood(g, 'meat', 0.18, 2.0, -0.1);
  },
  stove(g, s, emitters) {
    cabinet(g, C.metalDark, C.metal);
    box(g, 0.7, 0.34, 0.03, C.black, 0, 0.36, 0.495, 0.01);
    for (const x of [-0.25, 0, 0.25]) sphere(g, 0.045, C.coral, x, 0.7, 0.49, 8);
    torus(g, 0.27, 0.035, C.black, 0, TOP + 0.03, 0).rotation.x = Math.PI / 2;
    emitters.flames.push({ kind: 'burner', x: s.x, y: TOP + 0.04, z: s.z });
    if (s.cookware === 'pan') {
      cylinder(g, 0.31, 0.25, 0.1, C.black, 0, TOP + 0.12, 0, 20);
      box(g, 0.09, 0.05, 0.38, C.woodDark, 0.18, TOP + 0.15, 0.38).rotation.y = 0.5;
      addFood(g, 'meat', 0, TOP + 0.14, 0);
    } else {
      cylinder(g, 0.28, 0.26, 0.32, C.coral, 0, TOP + 0.22, 0, 20);
      cylinder(g, 0.25, 0.25, 0.02, 0xd9442c, 0, TOP + 0.385, 0, 20);
      torus(g, 0.28, 0.025, C.cream, 0, TOP + 0.38, 0).rotation.x = Math.PI / 2;
      for (const x of [-0.31, 0.31]) box(g, 0.1, 0.05, 0.16, C.black, x, TOP + 0.3, 0);
      emitters.steam.push({ x: s.x, y: TOP + 0.45, z: s.z });
    }
  },
  oven(g, s, emitters) {
    cabinet(g, C.woodDark, 0xb9533b);
    const dome = sphere(g, 0.48, 0xd9694a, 0, TOP, -0.05, 20);
    dome.scale.y = 0.85;
    torus(g, 0.23, 0.055, C.tile, 0, TOP + 0.05, 0.4);
    sphere(g, 0.19, C.black, 0, TOP + 0.04, 0.35, 12).scale.z = 0.35;
    cylinder(g, 0.09, 0.11, 0.4, C.metalDark, 0, TOP + 0.5, -0.15, 10);
    emitters.flames.push({ kind: 'oven', x: s.x, y: TOP + 0.04, z: s.z + 0.43 });
    emitters.steam.push({ x: s.x, y: TOP + 0.75, z: s.z - 0.15 });
  },
  sink(g) {
    cabinet(g);
    box(g, 0.72, 0.03, 0.6, C.metal, 0, TOP + 0.005, 0.05, 0.01);
    box(g, 0.58, 0.032, 0.46, 0x6ec8f0, 0, TOP + 0.012, 0.05, 0.008);
    cylinder(g, 0.035, 0.035, 0.34, C.metal, 0, TOP + 0.17, -0.34, 10);
    box(g, 0.07, 0.07, 0.28, C.metal, 0, TOP + 0.34, -0.22, 0.03);
  },
  plates(g) {
    cabinet(g);
    for (let i = 0; i < 6; i++) cylinder(g, 0.31, 0.26, 0.035, i % 2 ? C.white : 0xe8eef5, 0, TOP + 0.025 + i * 0.045, 0, 24);
  },
  crate(g, s) {
    cabinet(g, C.wood, C.woodDark);
    for (const [w, d, x, z] of [[0.9, 0.07, 0, 0.4], [0.9, 0.07, 0, -0.4], [0.07, 0.74, 0.42, 0], [0.07, 0.74, -0.42, 0]]) {
      box(g, w, 0.2, d, C.wood, x, TOP + 0.1, z, 0.02);
    }
    for (const [x, z] of [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.19], [0.2, 0.19], [0, 0]]) {
      addFood(g, s.food, x, TOP + (x === 0 ? 0.12 : 0.02), z);
    }
  },
  trash(g) {
    cylinder(g, 0.4, 0.33, 0.82, 0x6f7f95, 0, 0.41, 0, 16);
    cylinder(g, 0.44, 0.44, 0.1, C.black, 0, 0.87, 0, 16);
    box(g, 0.28, 0.08, 0.08, C.metal, 0, 0.96, 0, 0.03);
    torus(g, 0.38, 0.025, C.metal, 0, 0.58, 0).rotation.x = Math.PI / 2;
  },
  board(g, s) {
    cabinet(g);
    box(g, 0.72, 0.07, 0.54, C.wood, 0, TOP + 0.035, 0.03);
    addFood(g, s.food, -0.13, TOP + 0.07, 0.01);
    box(g, 0.06, 0.015, 0.26, C.metal, 0.17, TOP + 0.08, -0.02, 0.005);
    box(g, 0.065, 0.045, 0.16, C.black, 0.17, TOP + 0.09, 0.19, 0.015);
  },
  assembly(g, s) {
    cabinet(g, C.cream, C.coral);
    cylinder(g, 0.4, 0.4, 0.03, C.white, 0, TOP + 0.015, 0, 28);
    addFood(g, s.food, 0, TOP + 0.03, 0);
  },
  delivery(g, s) {
    cabinet(g, C.sun, C.coral);
    box(g, 0.74, 0.03, 0.92, C.black, 0, TOP + 0.012, 0, 0.008);
    for (let i = -1; i <= 1; i++) box(g, 0.72, 0.012, 0.06, C.metal, 0, TOP + 0.033, i * 0.28, 0.004);
    for (const x of [-0.46, 0.46]) box(g, 0.07, 0.14, 1.0, C.cream, x, TOP + 0.06, 0, 0.025);
    if (s.z === -1) { // sineta
      sphere(g, 0.13, C.sun, 0, TOP + 0.06, 0, 14).scale.y = 0.75;
      sphere(g, 0.035, C.black, 0, TOP + 0.17, 0, 8);
    }
  },
};

function buildDecor(statics, obstacles) {
  // plantas nos cantos da frente
  for (const [x, z] of [[-5.5, 3.9], [5.5, 3.9], [5.5, -2.1]]) {
    cylinder(statics, 0.28, 0.2, 0.45, 0xd9694a, x, 0.23, z, 12);
    sphere(statics, 0.3, C.leaf, x, 0.68, z, 10);
    sphere(statics, 0.2, 0x72bd50, x + 0.12, 0.9, z + 0.05, 8);
    sphere(statics, 0.18, 0x72bd50, x - 0.14, 0.83, z - 0.08, 8);
    obstacles.push(boxFromCenter(x, z, 0.55, 0.55));
  }
  // sacos de farinha
  for (const [x, z] of [[-5.55, 3.05], [-4.75, 4.05]]) {
    sphere(statics, 0.33, 0xf1ddb5, x, 0.32, z, 12).scale.y = 1.1;
    cylinder(statics, 0.08, 0.14, 0.18, 0xf1ddb5, x, 0.72, z, 10);
    torus(statics, 0.1, 0.025, C.coral, x, 0.67, z).rotation.x = Math.PI / 2;
    obstacles.push(boxFromCenter(x, z, 0.6, 0.6));
  }
}

// Une as malhas estáticas com o mesmo material em uma só.
function mergeByMaterial(source) {
  source.updateMatrixWorld(true);
  const buckets = new Map();
  source.traverse((o) => {
    if (!o.isMesh) return;
    const geometry = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    geometry.applyMatrix4(o.matrixWorld);
    if (!buckets.has(o.material)) buckets.set(o.material, []);
    buckets.get(o.material).push(geometry);
    o.geometry.dispose();
  });
  const merged = new THREE.Group();
  for (const [material, geometries] of buckets) {
    const mesh = new THREE.Mesh(mergeGeometries(geometries), material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.matrixAutoUpdate = false;
    merged.add(mesh);
    geometries.forEach((g) => g.dispose());
  }
  return merged;
}
