import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
await import('../rs05o/native.mjs');
const audit = globalThis.experimentAudit,
  readings = [];
globalThis.experimentAudit = () => ({ ...audit(), readings });
const norm = (r) => r.replace(/^.*?:epoch:/, 'epoch:');
globalThis.readScope = (p, b, a, feedback) => {
  const facts = p.steps[0].resolutionExplanation.choice?.facts;
  const contrast = facts?.contrast ?? null;
  const { count, other } = p.measuredContrast;
  const selected = p.choice.point.join(',');
  if (contrast) {
    assert.equal(contrast.action, 'ACTION6:' + selected);
    assert.ok(
      contrast.models.every(
        (m, i) =>
          p.domain.possible.includes(m) && Number(p.choice.group.includes(m)) === contrast.outcomes[i],
      ),
    );
    assert.ok(p.steps[0].resolutionExplanation.evidence.includes(b.observation_ref));
  }
  const sealed = feedback?.status === 'sealed_scope_feedback';
  const matches =
    sealed &&
    feedback.tested.length === p.choice.group.length &&
    feedback.tested.every((x) => p.choice.group.includes(x));
  readings.push({
    source: 'scope',
    level: b.level_epoch,
    ref: norm(b.observation_ref),
    count,
    selected,
    contrast,
    measured: contrast ? !!facts.selected.effectRef : null,
    other,
    change: count > 0 && other !== selected,
    outcome: contrast ? (matches ? feedback.label : sealed ? 'other_group' : 'unreadable') : null,
    credit: a.levels_completed > b.levels_completed,
  });
};
globalThis.readChoice = (p, d, rankChoices, budget) => {
  const { scene, belief, ranking } = p;
  const { chosen, options } = ranking;
  const fixed = rankChoices(scene, belief, 'fixed', budget).chosen;
  const greedy = rankChoices(scene, belief, 'direct', budget).chosen;
  const contrast = chosen.contrast ?? null;
  for (const t of options) {
    const pivot = t.predictions[0].findIndex((v, j) => t.predictions.some((row) => row[j] !== v));
    assert.equal(pivot, t.pivot);
    assert.equal(pivot >= 0, !!t.contrast);
    if (pivot >= 0)
      assert.deepEqual(
        t.contrast.outcomes,
        t.predictions.map((r) => r[pivot]),
      );
  }
  const verdict = Object.entries(d.verdicts)
    .filter(([, v]) => v === 'confirmed')
    .map(([m]) => Number(m));
  readings.push({
    source: 'conditional',
    level: Number(norm(d.before).split(':')[1]),
    ref: norm(d.before),
    count: options.filter((o) => o.informative).length,
    selected: chosen.index,
    contrast,
    other: fixed.index,
    change: chosen.index !== fixed.index,
    greedy: greedy.index,
    outcome: !contrast
      ? null
      : d.boundary
        ? 'boundary'
        : verdict.length === 1
          ? 'model/' + verdict[0]
          : 'unreadable',
  });
};
function swap(src, from, to) {
  assert.equal(src.split(from).length, 2, from);
  return src.replace(from, to);
}
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/sic/conditional-experiment.ts')) {
      r.source = swap(
        String(r.source),
        "events: [{ kind: 'sic_conditional_effects', ...decision }]",
        "events: (globalThis.readChoice(p,decision,rankChoices,trial.budget-index), [{ kind: 'sic_conditional_effects', ...decision }])",
      );
    }
    if (url.endsWith('/sic/subset-experiment.ts')) {
      let src = swap(
        String(r.source),
        'const distinct = candidates.filter',
        'const distinct = _inputs.maskedContrast ? [] : candidates.filter',
      );
      src = swap(
        src,
        "return { status: 'proposed', kind: subsetExperimentId,",
        `
 let fallbackPoint=choice.point.join(',');
 if(contrasts.size){
   const probe=createSicSubsetExperiment();
   probe.restore(current);
   const fallback=await probe.propose(observation,rows,{maskedContrast:true},remaining);
   fallbackPoint=fallback?.choice.point.join(',')??null;
 }
 return { status:'proposed',kind:subsetExperimentId,measuredContrast:{count:contrasts.size,other:fallbackPoint},`,
      );
      r.source = swap(
        src,
        'const { shape } = proposal.choice;',
        'globalThis.readScope(proposal,before,after,feedback);const { shape } = proposal.choice;',
      );
    }
    return r;
  },
});
