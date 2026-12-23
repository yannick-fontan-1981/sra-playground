import assert from 'node:assert/strict';
import { publish, read } from './an316-io.mjs';
import { store, unpack } from './an352-io.mjs';
import { start, digest, comparable, progress, step } from './an469-native.mjs';
import { fromCalibration } from '../../../../../src/gsa/rival-effects.mjs';
import { scene } from '../../../../../src/gsa/effect-laws.mjs';
import { openings, selectModel, hypothesize } from '../../../../../src/gsa/win-hypotheses.mjs';

// Exploratory alternative to the last attempt. Freeze attempts one and two.
// No reading of survey outcomes, terminal screens or the future third run.
const shard = Number(process.argv.find((k) => k.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const fits = read('AN582.json').models,
  rows = [],
  ref = unpack('AN576-protected-' + shard);
for (const [idx, g] of unpack('AN505').entries()) {
  if (idx % 3 !== shard) continue;
  const { code, fold, split, blocks, commands } = g;
  const control = ref[rows.length];
  assert.equal(control.code, code);
  const prior = control.branches.protected.slice(0, 2);
  const solved = prior.some((r) => r.pass);
  const trial = await start(code, 1);
  assert.deepEqual(trial.commands, commands);
  assert.equal(trial.root, blocks[0].origin.digest);
  const fit = selectModel(fits, fold),
    root = scene(trial.b.frame);
  const opening = openings(commands, fromCalibration(blocks), root, trial.root, fit)[0];
  const branches = {},
    seen = new Map();
  for (const arm of ['transfer', 'largest', 'first', 'shift']) {
    if (solved) {
      branches[arm] = control.branches.protected;
      continue;
    }
    const model = fromCalibration(blocks),
      events = [],
      history = [];
    let b = trial.b,
      driver;
    for (let t = 0; t < 8; t++) {
      const at = scene(b.frame),
        state = digest(b);
      const options = commands.map((c, i) =>
        b.availableActionIds.includes(c.id) ? model.predict(at, i, state, history) : null,
      );
      const { ranking } = hypothesize(at, options, root, history, commands, fit);
      if (!ranking.length) break;
      const untried = ranking.filter((r) => !events.some((e) => e.state === state && e.i === r.i));
      const available = untried.length ? untried : ranking;
      const preferred = available[0].i;
      let i = opening.path[t];
      if (i === undefined || !options[i]) {
        i = preferred;
        if (arm === 'first') i = Math.min(...available.map((r) => r.i));
        if (arm === 'largest') i = available.slice().sort((a, b) => b.volume - a.volume || a.i - b.i)[0].i;
        if (arm === 'shift') i = available[1 % available.length].i;
      }
      const c = commands[i];
      assert.ok(b.availableActionIds.includes(c.id));
      if (!t) {
        const launch = await trial.run(c);
        driver = launch.d;
        b = launch.end;
      } else b = await step(driver, c);
      const after = digest(b),
        pass = progress(trial.b, b),
        valid = comparable(trial.b, b);
      const key = [...history, i].join('/');
      if (seen.has(key)) assert.equal(seen.get(key), after);
      seen.set(key, after);
      const picked = ranking.find((r) => r.i === i);
      events.push({
        state,
        i,
        after,
        pass,
        preferred,
        score: picked.score,
        need: picked.need,
        margin: available[0].score - (available[1]?.score ?? available[0].score),
        status: [b.level, b.levelsCompleted, b.state],
      });
      if (!valid) break;
      if (t) model.train(at, i, scene(b.frame), state, history, options[i]);
      history.push(i);
    }
    branches[arm] = [...prior, { events, pass: events.some((e) => e.pass) }];
  }
  rows.push({ code, fold, split, opening, solved, branches });
}
const id = 'AN587-' + shard;
publish(id + '.json', { digest: store(id, rows), games: rows.length });
console.log(
  id,
  rows.length,
  ...Object.keys(rows[0].branches).map(
    (a) =>
      a +
      '=' +
      rows
        .filter((g) => !g.solved && g.branches[a][2].pass)
        .map((g) => g.code)
        .join(','),
  ),
);
