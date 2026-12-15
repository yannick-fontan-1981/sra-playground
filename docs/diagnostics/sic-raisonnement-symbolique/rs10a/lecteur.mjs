import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
const hook = registerHooks({
  load(url, c, n) {
    const m = n(url, c);
    if (!url.endsWith('/sic/expected-coherences.ts')) return m;
    const source = String(m.source),
      point = 'if (!rule.needs.every';
    assert.equal(source.split(point).length, 2);
    return { ...m, source: source.replace(point, 'if(globalThis.omit===rule.id) continue;' + point) };
  },
});
export const { readChoices, rankChoices, compareReturns } = await import(
  '../../../../src/sic/conditional-choice.ts'
);
export const { createSicSubsetExperiment } = await import('../../../../src/sic/subset-experiment.ts');
export const { measureNativeObservation, publicFrameHash } = await import(
  '../../../../src/logos-engine/v6-native-observer.ts'
);
export const { measureSubsetScene, subsetFeedback } = await import(
  '../../../../src/logos-engine/v6-subset-diagnosis.ts'
);
export const { compareExperiments, judgeExperiment, predictExperiment } = await import(
  '../../../../src/sic/inner-voice-experiment-comparison.ts'
);
hook.deregister();
export async function masked(fn, rule = 'C13') {
  try {
    globalThis.omit = rule;
    return await fn();
  } finally {
    delete globalThis.omit;
  }
}
export function counters(row) {
  const d = row.decision;
  return rankChoices(d.scene, d.belief, d.reversible ? 'reversible' : 'adaptive', d.remaining, row.source);
}
export async function scope(row, remaining) {
  const { frame, source, level } = row;
  const [session, , epoch, , revision] = source.split(':');
  const obs = await measureNativeObservation(
    {
      frame_rows: frame,
      frame_hash: await publicFrameHash(frame),
      level,
      levels_completed: level - 1,
      state: 'NOT_FINISHED',
      available_action_refs: ['ACTION6'],
      palette: [],
    },
    +revision,
    session,
  );
  assert.equal(obs.observation_ref, source);
  const family = createSicSubsetExperiment();
  family.restore(row.decision.domain);
  return family.propose(obs, frame, [], remaining);
}
