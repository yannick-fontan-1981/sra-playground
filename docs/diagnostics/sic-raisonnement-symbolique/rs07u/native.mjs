import '../rs06s/native.mjs';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';

const experiment = process.env.RS_CUT;
assert.ok(['advice', 'prediction'].includes(experiment));
const audit = globalThis.experimentAudit,
  cuts = new Map();
globalThis.experimentAudit = () => ({ ...audit(), withdrawals: [...cuts.values()] });
globalThis.cutEndorsement = (source, facts) => {
  const i = facts.findIndex(
    ([role, model, command]) =>
      role === 'recommande' && facts.some(([r, m, c]) => role === r && model !== m && command === c),
  );
  if (i < 0) return facts;
  cuts.set(source, { source, removed: facts[i] });
  return facts.filter((_, j) => j !== i);
};
const frame = (s) => s.slice(s.indexOf(':epoch:'));
const anchor =
  experiment === 'prediction'
    ? JSON.parse(readFileSync('.sic-iv08/06S/CATL-grouped.jsonl')).experiment.choices[0]
    : null;
globalThis.cutPrediction = (ref, predictions) => {
  if (frame(ref) !== frame(anchor.history)) return predictions;
  assert.equal(predictions.length, 2);
  cuts.set(ref, { source: ref, removed: predictions[0].predicate_ref });
  return predictions.slice(1);
};
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    const advice = experiment === 'advice';
    if (!url.endsWith(advice ? '/sic/composed-questions.ts' : '/sic/labeled-sequence.ts')) return mod;
    const src = String(mod.source);
    const at = advice ? 'facts.map((terms)' : 'values.label_predictions, result.grammar);';
    assert.equal(src.split(at).length, 2);
    return {
      ...mod,
      source: src.replace(
        at,
        advice
          ? 'globalThis.cutEndorsement(source,facts).map((terms)'
          : 'globalThis.cutPrediction(observation.observation_ref, values.label_predictions), result.grammar);',
      ),
    };
  },
});
