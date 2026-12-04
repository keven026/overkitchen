// Toda a manipulação de HTML fica aqui.
const $ = (id) => document.getElementById(id);

export function shortPadName(id) {
  return id.replace(/\s*\((?:STANDARD GAMEPAD )?.*?Vendor:.*?\)\s*/i, '').trim() || id;
}

export function createInterface(handlers) {
  const buttons = {
    solo: $('btn-solo'), coop: $('btn-coop'), resume: $('btn-resume'), menu: $('btn-menu'),
  };
  buttons.solo.addEventListener('click', () => handlers.start('solo'));
  buttons.coop.addEventListener('click', () => handlers.start('coop'));
  buttons.resume.addEventListener('click', handlers.resume);
  buttons.menu.addEventListener('click', handlers.menu);
  $('btn-pause').addEventListener('click', handlers.pause);

  let focus = 0;
  let toastTimer = 0;
  let lobbyKey = '';

  const visibleButtons = () => {
    if (!$('lobby').classList.contains('hidden')) return [buttons.solo, buttons.coop];
    if (!$('pause').classList.contains('hidden')) return [buttons.resume, buttons.menu];
    return [];
  };

  function paintFocus() {
    const list = visibleButtons();
    if (list[focus]?.disabled) focus = list.findIndex((b) => !b.disabled);
    if (focus < 0) focus = 0;
    Object.values(buttons).forEach((b) => b.classList.remove('focus'));
    list[focus]?.classList.add('focus');
  }

  return {
    updateLobby(slots, supported) {
      const key = JSON.stringify([slots, supported]);
      if (key === lobbyKey) return;
      lobbyKey = key;
      slots.forEach((slot, i) => {
        const el = $(`slot-${i}`);
        el.classList.toggle('on', !!slot);
        el.querySelector('.state').textContent = slot ? 'Conectado ✔' : 'Desconectado';
        el.querySelector('.pad-name').textContent = slot ? `${shortPadName(slot.id)} · #${slot.index + 1}` : 'Nenhum controle';
      });
      const count = slots.filter(Boolean).length;
      buttons.solo.disabled = count < 1;
      buttons.coop.disabled = count < 2;
      let hint = 'Aguardando controle…';
      if (count === 1) hint = 'Pronto para jogar sozinho. Aperte A para começar.';
      if (count === 2) hint = 'Use ◀ ▶ para escolher o modo e aperte A.';
      if (slots.some((s) => s && s.mapping !== 'standard')) hint = 'Atenção: controle sem mapeamento padrão; os botões podem estar trocados.';
      if (!supported) hint = 'Este navegador não oferece a Gamepad API.';
      $('lobby-hint').textContent = hint;
      paintFocus();
    },
    show(screen, mode) {
      $('lobby').classList.toggle('hidden', screen !== 'lobby');
      $('pause').classList.toggle('hidden', screen !== 'paused');
      $('hud').classList.toggle('hidden', screen === 'lobby');
      if (mode) $('hud-mode').textContent = mode === 'solo' ? 'Modo Solo' : 'Cooperativo';
      focus = 0;
      paintFocus();
    },
    setPause(title, text, canResume) {
      $('pause-title').textContent = title;
      $('pause-text').textContent = text;
      if (buttons.resume.disabled === canResume) {
        buttons.resume.disabled = !canResume;
        focus = canResume ? 0 : 1;
        paintFocus();
      }
    },
    navigate(pressed) {
      const list = visibleButtons();
      if (!list.length) return;
      if (pressed.LEFT || pressed.RIGHT) {
        const next = (focus + 1) % list.length;
        if (!list[next].disabled) focus = next;
        paintFocus();
      }
      if (pressed.A && list[focus] && !list[focus].disabled) list[focus].click();
    },
    setPlayerTag(i, text) {
      const span = $(`tag-${i}`).querySelector('span');
      if (span.textContent !== text) span.textContent = text;
    },
    toast(text) {
      const el = $('toast');
      el.textContent = text;
      el.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.remove('show'), 1600);
    },
  };
}
