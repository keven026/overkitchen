import { PLAYER, PLAYERS, ROOM, CAMERA } from './config.js';
import { createChef } from './characters.js';
import { resolveWorld, separateCircles, nearestStation } from './collisions.js';

// Converte o analógico (x direita, y baixo) em direção no mundo, relativa à câmera.
export function stickToWorld(x, y, azimuthDeg = CAMERA.azimuthDeg) {
  const a = (azimuthDeg * Math.PI) / 180;
  return { x: x * Math.cos(a) + y * Math.sin(a), z: -x * Math.sin(a) + y * Math.cos(a) };
}

export class Players {
  constructor(scene, kitchen) {
    this.kitchen = kitchen;
    this.list = PLAYERS.map((config) => {
      const chef = createChef(config);
      scene.add(chef.root);
      return { config, chef, pos: { x: 0, z: 0 }, vel: { x: 0, z: 0 }, heading: 0, action: 0, target: null };
    });
    this.reset();
  }

  reset() {
    for (const p of this.list) {
      p.pos.x = p.config.spawn.x;
      p.pos.z = p.config.spawn.z;
      p.vel.x = p.vel.z = 0;
      p.heading = Math.PI / 4;
      p.action = 0;
      p.target = null;
      this.sync(p);
    }
  }

  // inputs[i] vazio ou desconectado = personagem parado.
  update(dt, inputs) {
    this.list.forEach((p, i) => {
      const input = inputs[i];
      let tx = 0;
      let tz = 0;
      if (input && input.connected) {
        const dir = stickToWorld(input.move.x, input.move.y);
        const speed = input.held.Y ? PLAYER.runSpeed : PLAYER.walkSpeed;
        tx = dir.x * speed;
        tz = dir.z * speed;
      } else {
        p.vel.x = p.vel.z = 0;
      }
      const k = Math.min(1, PLAYER.acceleration * dt);
      p.vel.x += (tx - p.vel.x) * k;
      p.vel.z += (tz - p.vel.z) * k;
      p.pos.x += p.vel.x * dt;
      p.pos.z += p.vel.z * dt;
      resolveWorld(p.pos, PLAYER.radius, this.kitchen.obstacles, ROOM);
      if (Math.hypot(tx, tz) > 0.1) {
        const wanted = Math.atan2(tx, tz);
        const delta = Math.atan2(Math.sin(wanted - p.heading), Math.cos(wanted - p.heading));
        p.heading += delta * Math.min(1, 14 * dt);
      }
    });

    separateCircles(this.list[0].pos, this.list[1].pos, PLAYER.radius);

    for (const p of this.list) {
      resolveWorld(p.pos, PLAYER.radius, this.kitchen.obstacles, ROOM);
      const front = {
        x: p.pos.x + Math.sin(p.heading) * 0.4,
        z: p.pos.z + Math.cos(p.heading) * 0.4,
      };
      p.target = nearestStation(front, this.kitchen.stations, PLAYER.reach - 0.4);
      p.action = Math.max(0, p.action - dt * 3);
      this.sync(p);
      p.chef.animate(dt, Math.hypot(p.vel.x, p.vel.z), p.action);
    }
  }

  idle(dt) {
    for (const p of this.list) p.chef.animate(dt, 0);
  }

  sync(p) {
    p.chef.root.position.set(p.pos.x, 0, p.pos.z);
    p.chef.root.rotation.y = p.heading;
  }
}
