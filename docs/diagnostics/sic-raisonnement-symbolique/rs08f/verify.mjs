import { motionExperiments } from '../../../../src/sic/visible-motion-experiments.ts';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const root = process.argv[2];
const file = (p) => new URL(p, import.meta.url);
const result = [];
for (const game of ['SS11', 'SS12', 'SS13', 'SS15']) {
  const { scene, shape, source, available } = read(join(root, '08F', game + '.scene'));
  scene.tiles = new Map(scene.tiles);
  const [session, , episodeNonce, , revision, , frameDigest] = source.split(':');
  const ctx = {
    stamp: { session, episodeNonce, revision: Number(revision), frameDigest, observationRef: source },
    guard: source,
    binding: 'offline-planned-experiment',
    sealedAt: 0,
    hypothesisSince: 0,
    available,
  };
  const directions = [-64, 64, -1, 1].map((axis, i) => ({ action: 'ACTION' + (i + 1), axis }));
  const controls = { select: 'ACTION6', project: 'ACTION5', directions };
  const x = motionExperiments(scene, shape, controls, ctx, 240);
  // No archived forecast or outcome is seen before this point.
  const native = read(join(root, '08D', game + '-active.json'));
  assert.equal(native.audit.events[0].ref, source);
  if (!x) {
    assert.ok(['SS11', 'SS12'].includes(game));
    assert.ok([...scene.tiles.values()].some((t) => t.gate));
    result.push({ game, source, reason: 'gate' });
    continue;
  }
  const names = {
    walk: 'marche',
    push: 'poussée',
    pull: 'traction',
    exchange: 'échange',
    collective: 'champ-collectif',
    field: 'champ',
    near: 'champ-court',
    inert: 'inerte',
    reflect: 'reflet',
  };
  const pilot = read(join(root, game === 'SS13' ? 'Y/complete' : 'V/confirm', game + '-observe.json'));
  const { questions, retours } = pilot.experiment.start;
  const q = questions[0];
  assert.equal(q.source, source);
  const key = (t) =>
    t.input === controls.project
      ? 'projection'
      : t.actor + '/' + directions.find((d) => d.action === t.input).axis;
  const baseline = q.essais ?? [{ prévisions: q.prévisions }];
  assert.equal(baseline.length, x.options.length);
  for (const opt of x.options) {
    const old = baseline.find((t) => (q.essais ? key(opt) === t.i + '/' + t.d : key(opt) === 'projection'));
    assert.deepEqual(
      Object.fromEntries(opt.forecasts.map((f) => [names[f.model], f.outcome])),
      old.prévisions,
    );
  }
  const { choice } = x;
  assert.equal(key(choice), q.choix);
  assert.equal('ACTION' + pilot.experiment.decisions[choice.cost - 1].action.id, choice.input);
  const observed = retours[choice.cost - 1].observé;
  const compatible = choice.forecasts.filter((f) => f.outcome === observed).map((f) => f.model);
  assert.ok(compatible.length > 0 && compatible.length < choice.forecasts.length);
  const direct = x.options
    .map((t) => ({
      t,
      worst: Math.max(...t.forecasts.map((f) => t.forecasts.filter((v) => v.outcome === f.outcome).length)),
    }))
    .sort((a, b) => a.worst - b.worst || a.t.cost - b.t.cost)[0];
  assert.equal(direct.t.command, choice.command);
  const noSelection = motionExperiments(
    scene,
    shape,
    controls,
    { ...ctx, available: available.filter((a) => a !== controls.select) },
    240,
  );
  assert.equal(noSelection, undefined);
  assert.equal(motionExperiments(scene, shape, controls, ctx, choice.cost - 1)?.choice, undefined);
  result.push({
    game,
    source,
    active: scene.active.cell,
    selected: scene.actors[choice.actor].cell,
    goals: scene.goals,
    options: x.options,
    choice: choice.command,
    direct: direct.t.command,
    observed,
    compatible,
  });
}
const path = file('resultat.json');
if (process.argv.includes('--write')) writeFileSync(path, JSON.stringify(result, null, 2) + '\n');
assert.deepEqual(read(path), result);
console.table(
  result.map((r) => ({ game: r.game, choice: r.choice, compatible: r.compatible, reason: r.reason })),
);
