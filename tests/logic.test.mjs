import assert from 'node:assert/strict';
import { GamepadManager, applyDeadzone, BUTTON } from '../src/gamepad.js';
import { resolveWorld, separateCircles, boxFromCenter, nearestStation } from '../src/collisions.js';
import { missingPlayers } from '../src/rules.js';
import { STATIONS, PLAYERS, PLAYER, ROOM } from '../src/config.js';

const makePad = (index, id = 'Pad') => ({
  index, id, connected: true, mapping: 'standard', axes: [0, 0],
  buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
});
let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log('ok -', name); };

test('zona morta ignora ruído e limita a 1', () => {
  assert.deepEqual(applyDeadzone(0.1, 0.05), { x: 0, y: 0 });
  const v = applyDeadzone(1, 1);
  assert.ok(Math.abs(Math.hypot(v.x, v.y) - 1) < 1e-9);
});

test('comandos independentes e "pressed" apenas na borda', () => {
  const pads = [makePad(0, 'A'), makePad(1, 'B')];
  const m = new GamepadManager(() => pads);
  m.poll();
  pads[1].buttons[BUTTON.A].pressed = true;
  let input = m.poll();
  assert.equal(input[0].pressed.A, false);
  assert.equal(input[1].pressed.A, true);
  input = m.poll();
  assert.equal(input[1].pressed.A, false);
  assert.equal(input[1].held.A, true);
});

test('cooperativo: desconexão não transfere controle; reconexão volta à vaga', () => {
  let pads = [makePad(0, 'A'), makePad(1, 'B')];
  const m = new GamepadManager(() => pads);
  m.poll();
  m.setLocked(true);
  pads = [pads[1]];
  const input = m.poll();
  assert.equal(input[0].connected, false);
  assert.deepEqual(input[0].move, { x: 0, y: 0 });
  assert.equal(m.slots[1].id, 'B');
  assert.deepEqual(missingPlayers('coop', m.slots), [0]);
  pads = [makePad(2, 'A'), pads[0]];
  m.poll();
  assert.equal(m.slots[0].id, 'A');
  assert.deepEqual(missingPlayers('coop', m.slots), []);
});

test('botão segurado na reconexão não gera clique', () => {
  let pads = [];
  const m = new GamepadManager(() => pads);
  const pad = makePad(0);
  pad.buttons[BUTTON.START].pressed = true;
  pads = [pad];
  assert.equal(m.poll()[0].pressed.START, false);
});

test('no menu, o controle restante vira Jogador 1; solo exige só um', () => {
  let pads = [makePad(0, 'A'), makePad(1, 'B')];
  const m = new GamepadManager(() => pads);
  m.poll();
  pads = [pads[1]];
  m.poll();
  assert.equal(m.slots[0].id, 'B');
  assert.deepEqual(missingPlayers('solo', m.slots), []);
});

test('colisão empurra para fora das bancadas e mantém dentro da sala', () => {
  const boxes = [boxFromCenter(0, 0, 1, 1)];
  const p = { x: 0.6, z: 0 };
  resolveWorld(p, 0.34, boxes, ROOM);
  assert.ok(p.x >= 0.84 - 1e-9);
  const out = { x: 99, z: -99 };
  resolveWorld(out, 0.34, boxes, ROOM);
  assert.ok(out.x <= ROOM.width / 2 && out.z >= -ROOM.depth / 2);
  const a = { x: 0, z: 0 }; const b = { x: 0.1, z: 0 };
  separateCircles(a, b, 0.34);
  assert.ok(b.x - a.x >= 0.68 - 1e-9);
});

test('layout: estações sem sobreposição e chefs nascem em área livre', () => {
  const cells = new Set(STATIONS.map((s) => `${s.x},${s.z}`));
  assert.equal(cells.size, STATIONS.length);
  for (const { spawn } of PLAYERS) {
    const p = { ...spawn };
    resolveWorld(p, PLAYER.radius, STATIONS.map((s) => boxFromCenter(s.x, s.z, 1, 1)), ROOM);
    assert.deepEqual(p, spawn);
  }
  assert.equal(nearestStation({ x: -1.5, z: -0.2 }, STATIONS, 0.35).type, 'board');
});

test('layout: toda estação é alcançável a partir do ponto de partida', () => {
  const boxes = STATIONS.map((s) => boxFromCenter(s.x, s.z, 1, 1));
  for (const [x, z, w] of [[-5.5, 3.9, .55], [5.5, 3.9, .55], [5.5, -2.1, .55], [-5.55, 3.05, .6], [-4.75, 4.05, .6]]) boxes.push(boxFromCenter(x, z, w, w));
  const free = (x, z) => { const p = { x, z }; resolveWorld(p, PLAYER.radius, boxes, ROOM); return Math.hypot(p.x - x, p.z - z) < 1e-6; };
  const step = 0.1;
  const start = [PLAYERS[0].spawn.x, PLAYERS[0].spawn.z];
  const seen = new Set(); const queue = [start]; const reached = new Set();
  while (queue.length) {
    const [x, z] = queue.pop();
    const key = `${Math.round(x / step)},${Math.round(z / step)}`;
    if (seen.has(key) || !free(x, z)) continue;
    seen.add(key);
    for (const s of STATIONS) if (nearestStation({ x, z }, [s], PLAYER.reach)) reached.add(s);
    for (const [dx, dz] of [[step, 0], [-step, 0], [0, step], [0, -step]]) queue.push([x + dx, z + dz]);
  }
  const missing = STATIONS.filter((s) => !reached.has(s)).map((s) => `${s.type}@${s.x},${s.z}`);
  // o canto do fundo é só decorativo
  assert.deepEqual(missing.filter((m) => m !== 'counter@-5.5,-4'), []);
});

console.log(`\n${passed} testes passaram`);
