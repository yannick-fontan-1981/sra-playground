import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { compareExperiments } from '../../../../src/sic/inner-voice-rivals.ts';
import { expectedCoherences } from '../../../../src/sic/expected-coherences.ts';

// Offline counterfactual over the first public scene. No call to the game.
// An option is a proposed experiment (selection may precede motion), not an
// executed command. Never furnish these abstract probes as real tickets.
const read = (p) => JSON.parse(readFileSync(join(process.argv[2], p), 'utf8'));
const outcomes = [];
for (const [code, folder] of [
  ['SS13', 'Y/complete'],
  ['SS15', 'V/confirm'],
]) {
  const pilot = read(folder + '/' + code + '-observe.json');
  const common = read('08D/' + code + '-active.json');
  const { questions, retours } = pilot.experiment.start;
  const q = questions[0],
    source = q.source;
  assert.equal(source, common.audit.events[0].ref);
  assert.equal(source, pilot.experiment.decisions[0].ref);
  const proposals = q.essais ?? [{ i: 0, d: 0, coût: 1, prévisions: q.prévisions }];
  const name = (p) => (q.essais ? p.i + '/' + p.d : 'projection');
  const menu = proposals
    .map((p) => ({
      command: name(p),
      cost: p.coût,
      forecasts: Object.entries(p.prévisions).map(([model, outcome]) => ({ model, outcome })),
    }))
    .sort((a, b) => a.command.localeCompare(b.command));
  const models = menu[0].forecasts.map((f) => f.model);
  const [session, , episodeNonce, , revision, , frameDigest] = source.split(':');
  const context = {
    stamp: { session, episodeNonce, revision: Number(revision), observationRef: source, frameDigest },
    sealedAt: 0,
    hypothesisSince: 0,
    guard: source,
    binding: 'offline-planned-experiment',
    available: menu.map((t) => t.command),
  };
  const compare = (options) =>
    compareExperiments(context, models, options, { models: models.length, experiments: menu.length });
  const result = compare(menu);
  assert.equal(result.truncated, false);
  assert.deepEqual(result.preferred, [q.choix]);
  assert.deepEqual(compare([...menu].reverse()).preferred, result.preferred);
  const contrasts = menu.map((t) => {
    const terms = [
      ['disponible', t.command],
      ...t.forecasts.map((f) => ['prévoit', f.model, t.command, f.outcome]),
    ];
    const ask = (facts) => [
      ...expectedCoherences(
        source,
        facts.map((terms) => ({ terms, source })),
        'C13',
      ),
    ];
    assert.equal(ask(terms.slice(1)).length, 0);
    const pairs = ask(terms).filter((q) => q.forecasts[0][1] < q.forecasts[0][2]);
    const trial = result.trials.find((v) => v.command === t.command);
    const counts = t.forecasts.map((f) => t.forecasts.filter((g) => g.outcome === f.outcome).length);
    assert.equal(trial.worst, Math.max(...counts));
    return {
      trial: t.command,
      cost: t.cost,
      pairs: pairs.length,
      worst: trial.worst,
      outcomes: trial.partitions,
    };
  });
  const best = menu.find((t) => t.command === result.preferred[0]);
  const min = Math.min(...contrasts.map((t) => t.worst));
  const direct = contrasts.filter((t) => t.worst === min).map((t) => t.trial);
  assert.deepEqual(direct, result.preferred);
  assert.deepEqual(
    compare(menu.map((t) => ({ ...t, forecasts: t.forecasts.map((f) => ({ ...f, outcome: 'same' })) })))
      .preferred,
    [],
  );
  const actual = retours[best.cost - 1];
  assert.equal(retours[0].entrée, source);
  assert.ok(retours.slice(0, best.cost).every((r, i) => i === 0 || retours[i - 1].retour === r.entrée));
  const retained = best.forecasts.filter((f) => f.outcome === actual.observé).map((f) => f.model);
  assert.ok(retained.length > 0);
  outcomes.push({
    code,
    source,
    models: models.length,
    contrasts,
    preferred: result.preferred,
    direct,
    retained,
    observed: actual.observé,
    after: actual.retour,
    firstCommands: pilot.experiment.decisions.slice(0, best.cost).map((e) => e.action),
    nativeQuestions: common.audit.events[0].questions,
  });
}
console.log(JSON.stringify(outcomes, null, 2));
