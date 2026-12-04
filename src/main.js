// Ponto de entrada: liga os sistemas e controla os estados lobby → jogando → pausado.
import { createScene } from './scene.js';
import { createCamera, fitCamera } from './camera.js';
import { createKitchen } from './kitchen.js';
import { createEffects } from './effects.js';
import { Players } from './players.js';
import { GamepadManager } from './gamepad.js';
import { createInterface } from './interface.js';
import { STATION_LABELS } from './config.js';
import { missingPlayers } from './rules.js';

clearTimeout(window.bootTimer);
document.getElementById('error').classList.add('hidden');

try {
  boot();
} catch (error) {
  console.error(error);
  window.showGameError(`Erro ao iniciar (o aparelho tem WebGL?): ${error.message}`);
}

function boot() {
  const canvas = document.getElementById('game');
  const view = createScene(canvas);
  const camera = createCamera();
  const kitchen = createKitchen();
  view.scene.add(kitchen.root);
  const effects = createEffects(view.scene, kitchen.emitters);
  const players = new Players(view.scene, kitchen);
  const pads = new GamepadManager();

  let state = 'lobby';
  let mode = 'solo';
  let last = performance.now();

  const ui = createInterface({ start, pause, resume, menu });

  function start(selected) {
    pads.poll();
    if (missingPlayers(selected, pads.slots).length || isPortrait()) return;
    mode = selected;
    state = 'playing';
    pads.setLocked(true);
    players.reset();
    ui.show('playing', mode);
    goFullscreen();
    keepAwake();
  }

  function pause() {
    if (state !== 'playing') return;
    state = 'paused';
    ui.show('paused', mode);
    refreshPause();
  }

  function resume() {
    if (state !== 'paused' || missingPlayers(mode, pads.slots).length || isPortrait()) return;
    state = 'playing';
    ui.show('playing', mode);
    keepAwake();
  }

  function menu() {
    state = 'lobby';
    pads.setLocked(false);
    players.reset();
    effects.highlight(0, null);
    effects.highlight(1, null);
    ui.show('lobby');
  }

  function refreshPause() {
    const missing = missingPlayers(mode, pads.slots);
    if (missing.length) {
      const who = missing.map((i) => `Jogador ${i + 1}`).join(' e ');
      ui.setPause('Controle desconectado', `Reconecte o controle do ${who} e aperte um botão nele.`, false);
    } else {
      ui.setPause('Jogo pausado', 'Aperte Start ou escolha Continuar.', true);
    }
  }

  async function goFullscreen() {
    // Alguns navegadores (ex.: iPhone) não permitem; o jogo funciona mesmo assim.
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.();
      await screen.orientation?.lock?.('landscape');
    } catch { /* sem suporte ou sem toque na tela: ignorar */ }
  }

  // Sem toques na tela, o celular poderia apagar durante a partida.
  async function keepAwake() {
    try { await navigator.wakeLock?.request('screen'); } catch { /* opcional */ }
  }

  const isPortrait = () => window.innerHeight > window.innerWidth;

  function resize() {
    view.resize(window.innerWidth, window.innerHeight);
    fitCamera(camera, window.innerWidth, window.innerHeight);
    if (isPortrait()) pause();
  }
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  window.addEventListener('gamepaddisconnected', () => {
    pads.poll();
    if (missingPlayers(mode, pads.slots).length) pause();
  });
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    pause();
    window.showGameError('O celular liberou a memória gráfica. Recarregue a página.');
  });

  function handleActions(inputs) {
    players.list.forEach((player, i) => {
      const active = i === 0 || mode === 'coop';
      const target = active ? player.target : null;
      effects.highlight(i, target);
      ui.setPlayerTag(i, !active ? 'Sem controle (solo)' : target ? STATION_LABELS[target.type] : 'Livre');
      if (!active) return;
      const { pressed } = inputs[i];
      if (pressed.A || pressed.X || pressed.B) {
        player.action = 1;
        const button = pressed.A ? 'A' : pressed.X ? 'X' : 'B';
        if (target) effects.burst(target.x, 1.2, target.z);
        ui.toast(`${player.config.name}: botão ${button}${target ? ` em ${STATION_LABELS[target.type]}` : ''} · ação chega na Etapa 2`);
      }
    });
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const rawDt = (now - last) / 1000;
    last = now;
    const dt = Math.min(Math.max(rawDt, 0), 1 / 20);
    const inputs = pads.poll();
    const active = mode === 'coop' ? [0, 1] : [0];

    if (state === 'lobby') {
      ui.updateLobby(pads.slots, pads.supported);
      inputs.forEach((input) => { if (input.connected) ui.navigate(input.pressed); });
      players.idle(dt);
      effects.update(dt);
    } else if (state === 'playing') {
      if (missingPlayers(mode, pads.slots).length || active.some((i) => inputs[i].pressed.START)) {
        pause();
      } else {
        // no modo solo o segundo controle é ignorado
        players.update(dt, mode === 'coop' ? inputs : [inputs[0], null]);
        handleActions(inputs);
        effects.update(dt);
      }
    } else {
      refreshPause();
      for (const i of active) {
        if (state !== 'paused') break;
        if (inputs[i].pressed.START) resume();
        else if (inputs[i].connected) ui.navigate(inputs[i].pressed);
      }
    }

    view.renderer.render(view.scene, camera);
    view.monitor(rawDt);
  }

  resize();
  ui.show('lobby');
  requestAnimationFrame(frame);
}
