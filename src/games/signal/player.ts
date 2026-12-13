import type { GameObservation } from '../../runtime/browser-games.ts';

const messages = {
  equal: ['Même effet', 'Les deux moitiés de chaque carte ont le même effet. Compte les carrés d’un seul côté.'],
  unknown: ['Gauche ou droite ?', 'Le côté est caché. Essaie une carte dont les deux moitiés ont des effets différents.'],
  left: ['← Gauche', 'Le résultat correspond à la moitié gauche. Suis le trait jaune sur les cartes restantes.'],
  right: ['Droite →', 'Le résultat correspond à la moitié droite. Suis le trait jaune sur les cartes restantes.'],
} as const;

export function showSignalSide(next: GameObservation) {
  const side = next.enginePerceptions?.signalSide;
  const label = document.getElementById('signal-side')!;
  label.hidden = !side;
  if (!side) return;
  const [name, hint] = messages[side];
  label.dataset.game = next.gameCode;
  label.dataset.side = side;
  label.textContent = name;
  document.getElementById('signal-hint')!.textContent = hint;
}

// The settled observation stays separate from these player-only effects.
// Keep the solved drawing visible until the next level is introduced.
export async function showSignalTransition(next: GameObservation, retry: boolean, fast: boolean) {
  const overlay = document.getElementById('signal-transition')!;
  overlay.dataset.effect = retry ? 'retry' : 'advance';
  overlay.querySelector('strong')!.textContent = retry ? 'Plus de charge' : 'Niveau ' + (next.level - 1) + ' réussi';
  overlay.querySelector('span')!.textContent = retry
    ? 'Nouvel essai au niveau ' + next.level
    : 'Niveau ' + next.level + ' sur ' + next.levelCount;
  const duration = fast ? 650 : 1050;
  overlay.style.setProperty('--beat', duration + 'ms');
  overlay.hidden = false;
  await new Promise<void>(resolve => window.setTimeout(resolve, duration));
}
