// Témoin de recherche hors ligne. Même prédiction mécanique donnée dès
// l'entrée, sans point d'arrêt ni obligation de maintien. Aucun crédit déduit.
import { reconnaître } from '../ss11/adaptateur.mjs';
import { relations, chercher, coût } from './chercher.mjs';
import { distance } from '../ss11/arbitrer.mjs';
export function mesurer(input) {
  const scène = reconnaître(input, true);
  if (!scène) return [];
  const { m, start } = scène;
  const options = relations(
    m,
    start,
    input.scene.plates.map(input.encode).filter((c) => c !== m.plate),
  );
  return options.map((p) => {
    const modèle = {
      ...m,
      observedPistons: { [p.bloc]: p.axe },
      gates: [...m.gates, { cell: p.bloc, control: p.sonde, closedWhenPressed: true }],
    };
    const trace = { extractions: 0 };
    const plan = chercher(
      modèle,
      start,
      input.remaining,
      (q) => m.goals.every((g) => q.actors.includes(g)),
      (q) => Math.min(...m.goals.map((g, i) => distance(q.actors[0], g) + distance(q.actors[1], m.goals[1 - i]))),
      trace,
    );
    return { ...trace, projection: plan ? coût(plan, m.activeActor) : null };
  });
}
