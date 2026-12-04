// Regras puras da partida. Índices dos jogadores que estão sem controle no modo escolhido.
export function missingPlayers(mode, slots) {
  const required = mode === 'coop' ? [0, 1] : [0];
  return required.filter((i) => !slots[i]);
}
