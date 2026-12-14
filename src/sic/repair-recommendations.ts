import { sharedRecommendations } from './inner-voice-rivals.ts';

type Prediction = {
  before: number;
  sources: readonly { point: readonly [number, number]; value: number }[];
};

// The key already binds target, extent and predicted value. Equal commands
// alone do not imply equal evidence. Conversely, two presentations of the
// same repairs backed by the same cells provide just one local support.
// This equivalence is confined to this scene, not the underlying laws.
export function repairRecommendations(
  history: string,
  alternatives: readonly ReadonlyMap<string, Prediction>[],
) {
  const groups = new Map<string, readonly string[]>();
  for (const options of alternatives) {
    const claims = [...options]
      .map(([key, p]) =>
        JSON.stringify([
          key,
          p.before,
          [...new Set(p.sources.map((s) => JSON.stringify([s.point, s.value])))].sort(),
        ]),
      )
      .sort();
    const signature = JSON.stringify(claims);
    if (!groups.has(signature)) groups.set(signature, [...options.keys()]);
  }
  const views = [...groups.values()].map((allowed, index) => ({
    history,
    model: 'support/' + index,
    allowed,
  }));
  return { supports: views.length, shared: sharedRecommendations(history, views) };
}
