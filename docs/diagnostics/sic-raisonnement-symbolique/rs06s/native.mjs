import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import '../rs06r/native.mjs';
const report = globalThis.experimentAudit;
const choices = [];
globalThis.experimentAudit = () => ({ ...report(), choices });
// Record alternatives from before execution. Withdraw one prediction locally,
// keeping the list of live models, the decision history and available controls.
globalThis.recordLabel = (select, history, buttons, values, selection, grammar) => {
  const { observation_compatible_version_space: models, label_predictions: claims } = values;
  const reduced = claims.slice(1);
  const labels = new Set(reduced.map((c) => c.predicted_label_ref));
  choices.push({
    history,
    kind: 'label',
    point: selection.control.point,
    roots: models.map((m) => m.predicate_ref),
    recommendation: selection.recommendation,
    without: !!select(history, buttons, models, reduced, grammar),
    labelOnly: labels.size === 1 && buttons.filter((b) => labels.has(String(b.label))).length === 1,
  });
};
globalThis.recordAdvice = (before, proposal) => {
  if (!proposal.advice) return;
  const { advice, choice, palette } = proposal;
  choices.push({
    history: before.observation_ref,
    kind: 'placement',
    ...advice,
    selected: palette.findIndex(([, ink]) => ink === choice.value),
    trial: choice.trial,
  });
};
registerHooks({
  load(url, context, nextLoad) {
    const mod = nextLoad(url, context);
    const label = url.endsWith('/src/sic/labeled-sequence.ts');
    if (!label && !url.endsWith('/src/sic/feedback-trial.ts')) return mod;
    const source = String(mod.source);
    const at = label ? 'const { control, recommendation } = selection' : 'state = next;';
    const observe = label
      ? 'globalThis.recordLabel(labelRecommendation, observation.observation_ref, scene.buttons, values, selection, result.grammar);'
      : 'globalThis.recordAdvice(before,proposal);';
    assert.equal(source.split(at).length, 2);
    return { ...mod, source: source.replace(at, observe + ' ' + at) };
  },
});
