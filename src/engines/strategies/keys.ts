/** Map a recorded session (module + game) to the key of its strategy set. */
export function strategyKey(module: string, game: string): string | null {
  if (game.startsWith('g20:') || game.startsWith('stage:')) return game;
  if (game === 'mm-sim' || game === 'mm-multi' || game === 'ci-market') return game;
  if (game.startsWith('mock:')) return 'mock';
  if (game.startsWith('tm:')) return 'tm';
  if (game.startsWith('floor:')) return `floor-${game.slice(6)}`;
  if (module === 'memory') return game;
  if (game === 'probgym' || game.startsWith('drill:')) return 'prob';
  if (module === 'math' && !game.startsWith('mistakes:')) return 'quickmath';
  return null;
}
