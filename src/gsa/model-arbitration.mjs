// Backward from a procedure choice to applicability and contradicting evidence.
// Inputs are the last observed responses for this leaf, never the current outcome.
import { session } from './live.mjs';
import { value } from './observable-properties.mjs';
import { equal, stationary } from './learn-motion.mjs';
export const prerequisites = { U04: ['U03', 'V02'], U03: ['V02'], V02: [] };
export function arbitration({ expression, fields, previous, step }, omit) {
  const s = session(),
    tables = {};
  function solve(id) {
    if (id === omit) return null;
    if (tables[id]) return tables[id];
    for (const name of prerequisites[id]) if (!solve(name)) return null;
    const models = [['repeat'], ['stop']];
    const evidence = { Modèle: models, Observé: [], Défini: [], Permis: [] };
    for (const [i, r] of previous.entries()) {
      const k = 't' + i;
      evidence.Observé.push([
        k,
        equal(r.actual, r.step) ? 'go' : equal(r.actual, stationary) ? 'stay' : 'other',
      ]);
      evidence.Défini.push(['repeat', k], ['stop', k]);
      evidence.Permis.push(['repeat', k, 'go'], ['stop', k, 'stay']);
    }
    const app = {
      Appel: models,
      Requis: models.flatMap(([m]) => [
        [m, 'supported'],
        [m, 'matched'],
      ]),
      Fourni: [],
    };
    if (tables.V02) for (const [m] of tables.V02) app.Fourni.push([m, 'supported']);
    // The learned concept selects the context. Match the same truth value for
    // every past witness. Never default an unmeasured relation to false.
    const flag = value(expression, fields);
    if (
      omit === 'bypass:concept' ||
      (flag !== null && previous.every((r) => value(expression, r.fields) === flag))
    )
      for (const [m] of models) app.Fourni.push([m, 'matched']);
    // A neutral substitution measures redundancy separately from a broken input.
    if (omit === 'bypass:' + id) {
      return (tables[id] = id === 'U04' ? tables.U03 : models);
    }
    const facts =
      id === 'V02' ? evidence : id === 'U03' ? app : { ...app, ...evidence, Appel: tables.U03, Mieux: [] };
    if (id === 'U04' && !tables.U03.length) return null;
    tables[id] = s.rows(id, facts);
    return tables[id];
  }
  const choices =
    previous.length >= 2 && previous.every((r) => r.fields && r.step && r.actual) ? solve('U04') : null;
  const chosen = choices?.length === 1 ? choices[0][0] : null;
  return {
    calls: s.receipt().calls,
    tables,
    chosen,
    prediction: chosen ? (chosen === 'stop' ? stationary : step) : null,
  };
}
