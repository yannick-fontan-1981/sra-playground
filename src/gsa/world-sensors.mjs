import { expect, observe, implication } from './world-contrast.mjs';
import { scenes } from './world-families.mjs';
// Paired observations, one measured attribute per endpoint. A matched context
// is necessary but does not in itself establish experimental isolation.
export const sensors = {
  identity: ['signature', 'copie ou occultation'],
  assembly: ['position', 'absence de mouvement de référence'],
  container: ['position', 'séparation non observée'],
  clock: ['instant', 'départ et délai non isolés'],
  actor: ['détour', 'alternative accessible inconnue'],
  need: ['activité', 'besoin ou possibilité de continuer inconnus'],
  passage: ['accès', 'autre obstacle possible'],
  tool: ['réponse', 'commande inverse indisponible'],
  resource: ['stock', 'flux de fond inconnu'],
  conversion: ['quantité', 'unité ou identité du produit inconnue'],
  balance: ['charge', 'contributions non individualisées'],
  cause: ['effet', 'absence de contrôle apparié'],
  pair: ['complétude', 'appariement concurrent'],
  condition: ['résultat', 'contrefactuel absent'],
};
export function prepareReading(id, reference, intervention) {
  const scene = scenes[id];
  if (!scene || !Object.hasOwn(sensors, id)) throw Error('Unknown measurement');
  const [attribute, reason] = sensors[id];
  if (
    !reference.context ||
    reference.context !== intervention.context ||
    reference.subject !== intervention.subject ||
    reference.object !== intervention.object ||
    !intervention.isolated ||
    reference.tick >= intervention.tick ||
    !Number.isFinite(reference.tick)
  )
    return { ready: false, reason };
  return expect(id, {
    a: { id: reference.subject, type: 'component' },
    b: { id: reference.object, type: 'component' },
    reference: reference.input,
    x: intervention.input,
    baseline: reference[attribute],
    unit: intervention.unit,
    referenceUnit: reference.unit,
    isolated: true,
    ambiguous: reference.ambiguous || intervention.ambiguous,
    tick: intervention.tick,
    delay: intervention.delay,
  });
}
export function readMeasurement(q, record) {
  if (!q.ready) return { answer: 'unknown', reason: q.reason };
  const attribute = sensors[q.relation][0];
  return observe(q, {
    ...record,
    visible: !!record.visible && record.object === q.bindings[1],
    value: record[attribute],
  });
}
export function motionCondition(questions) {
  return implication(
    questions.map((q) =>
      q.outside || !q.actual.a || !q.actual.b || q.witness !== 'fixed'
        ? [null, null]
        : [q.actual.a.every((v, i) => q.to[i] === v), q.prediction === 'joint'],
    ),
  );
}
