import { session } from './live.mjs';
// Reverse goal dependencies. Compare explanations, regress the desired return,
// check action applicability, then keep a decision common to all compatible worlds.
export function chooseHistory(evidence, options, intervention = 'change', neutral = null) {
  const run = session();
  const universe = options.map((x) => [x.name]);
  const models = options.map((x) => [x.model]);
  const absent = () => ({ calls: run.receipt().calls, action: null });
  if (!options.length || !evidence.length || evidence.some((e) => e.effect == null)) return absent();
  const observations = evidence.map((e, i) => ['e' + i, e.effect]);
  const defined = models.flatMap(([m]) => observations.map(([e]) => [m, e]));
  const transitions = options.flatMap(({ model, lag }) =>
    options.map((p) => [model, p.name, lag === p.lag ? 'change' : 'keep']),
  );
  const modelsLeft =
    neutral === 'V02'
      ? models
      : run.rows('V02', {
          Modèle: models,
          Observé: observations,
          Défini: defined,
          Permis: options.flatMap(({ model, lag }) =>
            evidence.map((e, i) => [model, 'e' + i, lag <= e.length ? 'change' : 'keep']),
          ),
        });
  if (!modelsLeft.length) return absent();
  const viable = transitions.filter(([m]) => modelsLeft.some(([v]) => v === m));
  const paths =
    neutral === 'R01' ? viable.map(([m, a]) => [m, a]) : run.rows('R01', { T: viable, G: [[intervention]] });
  if (!paths.length) return absent();
  const offered = options.filter((o) => paths.some(([, a]) => a === o.name));
  const possible =
    neutral === 'U03'
      ? universe
      : run.rows('U03', {
          Appel: offered.map((o) => [o.name]),
          Requis: offered.map((o) => [o.name, 'legal']),
          Fourni: offered.filter((o) => o.available).map((o) => [o.name, 'legal']),
        });
  if (!possible.length) return absent();
  const open = viable.filter(([, a]) => possible.some(([x]) => x === a));
  const choices =
    neutral === 'K03' ? possible : run.rows('K03', { B: modelsLeft, T: open, G: [[intervention]] });
  return {
    calls: run.receipt().calls,
    action: choices.length === 1 ? choices[0][0] : null,
    modelsLeft,
    paths,
    possible,
  };
}
