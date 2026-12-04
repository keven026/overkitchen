// Gerencia os controles físicos. Não tenta adivinhar se a conexão é Bluetooth ou USB.
export const BUTTON = { A: 0, B: 1, X: 2, Y: 3, START: 9, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };
const DEADZONE = 0.18;

export function applyDeadzone(x, y, deadzone = DEADZONE) {
  const length = Math.hypot(x, y);
  if (length <= deadzone) return { x: 0, y: 0 };
  const scaled = Math.min((length - deadzone) / (1 - deadzone), 1);
  return { x: (x / length) * scaled, y: (y / length) * scaled };
}

function emptyInput() {
  return { connected: false, move: { x: 0, y: 0 }, held: {}, pressed: {} };
}

export class GamepadManager {
  constructor(getPads = () => (navigator.getGamepads ? navigator.getGamepads() : [])) {
    this.getPads = getPads;
    this.slots = [null, null]; // { index, id, mapping }
    this.lastIds = [null, null];
    this.inputs = [emptyInput(), emptyInput()];
    this.previous = [null, null];
    this.locked = false; // durante a partida os controles não trocam de jogador
    this.supported = typeof navigator === 'undefined' || !!navigator.getGamepads;
  }

  setLocked(locked) {
    this.locked = locked;
    if (!locked) this.compact();
  }

  // No menu, se só sobrou o segundo controle, ele passa a ser o Jogador 1.
  compact() {
    if (!this.slots[0] && this.slots[1]) {
      this.slots = [this.slots[1], null];
      this.previous = [this.previous[1], null];
    }
  }

  get count() { return this.slots.filter(Boolean).length; }

  poll() {
    const pads = Array.from(this.getPads() || []).filter((p) => p && p.connected);

    // 1) libera quem desconectou
    this.slots.forEach((slot, i) => {
      if (slot && !pads.some((p) => p.index === slot.index && p.id === slot.id)) {
        this.lastIds[i] = slot.id;
        this.slots[i] = null;
        this.previous[i] = null;
      }
    });

    // 2) encaixa controles novos. Na reconexão, prefere a vaga que tinha o mesmo modelo.
    for (const pad of pads) {
      if (this.slots.some((s) => s && s.index === pad.index)) continue;
      let slot = this.slots.findIndex((s, i) => !s && this.lastIds[i] === pad.id);
      if (slot < 0) slot = this.slots.findIndex((s) => !s);
      if (slot < 0) break;
      this.slots[slot] = { index: pad.index, id: pad.id, mapping: pad.mapping };
      this.previous[slot] = null;
    }
    if (!this.locked) this.compact();

    // 3) lê os comandos
    this.slots.forEach((slot, i) => {
      const pad = slot && pads.find((p) => p.index === slot.index);
      if (!pad) { this.inputs[i] = emptyInput(); return; }
      const down = {};
      for (const [name, index] of Object.entries(BUTTON)) {
        const b = pad.buttons[index];
        down[name] = !!b && (b.pressed || b.value > 0.5);
      }
      const move = applyDeadzone(pad.axes[0] || 0, pad.axes[1] || 0);
      // direções do analógico também navegam nos menus
      down.LEFT = down.LEFT || move.x < -0.6;
      down.RIGHT = down.RIGHT || move.x > 0.6;
      const before = this.previous[i] || down; // 1ª leitura não gera "clique fantasma"
      const pressed = {};
      for (const name of Object.keys(down)) pressed[name] = down[name] && !before[name];
      this.previous[i] = down;
      this.inputs[i] = { connected: true, move, held: down, pressed };
    });
    return this.inputs;
  }
}
