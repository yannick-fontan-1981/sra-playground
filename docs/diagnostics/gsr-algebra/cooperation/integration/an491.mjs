import { start, digest, comparable, step, progress } from './an469-native.mjs';
import { read, publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { fitPhases, tabulate } from '../../../../../src/gsa/phase-invention.mjs';
import { profiles, rankRoles } from '../../../../../src/gsa/actor-response.mjs';
import { investigate, schedule } from '../../../../../src/gsa/investigation-choice.mjs';
import { outcome } from '../../../../../src/gsa/opening-laws.mjs';
import { hash } from './an313-receipts.mjs';
import assert from 'node:assert/strict';
const receipts = unpack('AN486'),
  sources = unpack('AN487'),
  phases = unpack('AN489');
const { models } = read('AN481.json'),
  records = [];
for (const [j, g] of receipts.entries()) {
  const { code, fold, split, scene, policy } = g;
  const s = await start(code, 1);
  const { ids, trials } = sources[j];
  const commands = s.commands;
  assert.equal(hash(s.b.frame), scene);
  assert.equal(sources[j].code, code);
  assert.equal(phases[j].code, code);
  const actorModel = models.find((m) => !m.folds.includes(fold));
  const model = fitPhases(trials.slice(0, 2));
  const training = trials.slice(0, 4);
  const control = {
    ...model,
    table: tabulate(training),
    prior: [0, 1].map((u) => {
      const labels = training.flatMap((t) => t.events.filter((e) => e.u === u));
      return labels.filter((e) => e.change).length > labels.length / 2;
    }),
  };
  const branches = {};
  const edges = new Map();
  for (const arm of ['repeat', 'actor', 'public', 'clock']) {
    const temporal = arm === 'public' || arm === 'clock';
    const steps = [],
      history = [],
      path = [],
      trace = [];
    let b = s.b,
      last,
      d;
    for (let t = 0; t < 8; t++) {
      const before = digest(b);
      let i;
      if (temporal) {
        const u =
          arm === 'public'
            ? schedule(control, 'seen', before, trace, last)
            : schedule(model, phases[j].chosen, before, trace, last);
        trace.push(u);
        i = ids[u];
      } else {
        const fallback = t % 2 ? policy.second : policy.first.A;
        i = fallback;
        if (arm === 'actor' && t >= 2) {
          let profilesNow;
          i = investigate(
            commands,
            (k) => {
              profilesNow ??= profiles(b.frame, b.availableActionIds, commands);
              const roles = profilesNow[k];
              return { roles, rank: rankRoles(roles, actorModel) };
            },
            history,
            fallback,
          );
        }
      }
      const c = commands[i];
      if (!b.availableActionIds.includes(c.id)) break;
      const frame = b.frame;
      if (d) b = await step(d, c);
      else {
        const launch = await s.run(c);
        d = launch.d;
        b = launch.end;
      }
      last = digest(b) !== before;
      path.push(i);
      const key = path.join('/');
      if (edges.has(key)) assert.equal(edges.get(key), digest(b));
      else edges.set(key, digest(b));
      steps.push({
        i,
        changed: last,
        progress: progress(s.b, b),
        status: [b.level, b.levelsCompleted, b.state],
      });
      if (!comparable(s.b, b)) break;
      if (arm === 'actor') history.push({ c, actual: Object.fromEntries(outcome(frame, b.frame)) });
    }
    branches[arm] = {
      path,
      steps,
      changes: steps.filter((e) => e.changed).length,
      pass: !!steps.at(-1)?.progress,
    };
  }
  records.push({ code, fold, split, priorSteps: training.flatMap((t) => t.events).length, branches });
}
const results = {};
for (const k of ['repeat', 'actor', 'public', 'clock']) {
  const ref = ['repeat', 'actor'].includes(k) ? 'repeat' : 'public';
  results[k] = {
    steps: records.reduce((n, t) => n + t.branches[k].steps.length, 0),
    changedGames: records
      .filter((t) => t.branches[k].path.join() !== t.branches[ref].path.join())
      .map((g) => g.code),
    changes: records.reduce((n, t) => n + t.branches[k].changes, 0),
    pass: records.filter((t) => t.branches[k].pass).map((g) => g.code),
  };
  console.log(
    k,
    results[k].steps,
    results[k].changedGames.length,
    results[k].changes,
    results[k].pass.join(','),
  );
}
publish('AN491.json', { digest: store('AN491', records), games: records.length, results });
