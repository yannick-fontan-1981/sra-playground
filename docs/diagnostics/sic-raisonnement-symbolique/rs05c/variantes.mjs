// Rendu expérimental. Aucune information du jeu caché. Les transitions et
// les crédits restent ceux du jeu source. Les clics suivent la transposition.
import { geometricComponents } from '../../../../src/logos-engine/v6-native-observer.ts';

export function renderControls(engine, variant) {
  const turn = ['transpose', 'pivot'].includes(variant);
  const sizes = ['longueurs', 'pivot'].includes(variant);
  const draw = (frame) => {
    const copy = frame.map((row) => row.slice());
    const used = new Set(frame.flat());
    const palette = Array.from({ length: 16 }, (_, i) => i).filter((i) => !used.has(i));
    for (const {
      bbox: [l, t, r, b],
      area,
    } of geometricComponents(frame)) {
      if (l !== r || !t || b - t + 1 !== area || area < Math.sqrt(frame.length)) continue;
      // Retirer une petite fraction au début de chaque trait. La phase
      // dépend de la position dans l'image, jamais du résultat d'un clic.
      const phases = Math.ceil(Math.sqrt(area) / 2);
      const trim = sizes ? Math.floor((l / frame[0].length) * phases) : (l + (turn ? 1 : 0)) % phases;
      for (let y = t; y <= b; y++) {
        copy[y][l] = y < t + trim ? frame[t - 1][l] : sizes ? frame[y][l] : (palette[trim] ?? frame[y][l]);
      }
    }
    return turn ? copy[0].map((_, x) => copy.map((row) => row[x])) : copy;
  };
  return {
    dispatch(request) {
      if (turn && request.type === 'action' && request.actionId === 6)
        request = { ...request, data: { x: request.data.y, y: request.data.x } };
      const board = engine.dispatch(request);
      return { ...board, frame: draw(board.frame), frames: board.frames?.map(draw) };
    },
  };
}
