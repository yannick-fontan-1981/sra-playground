import { games, start, step, comparable, progress } from './an469-native.mjs';
import { hash } from './an313-receipts.mjs';
import { read, publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { profiles, rankRoles, calibrated } from '../../../../../src/gsa/actor-response.mjs';
import { proposeOpening } from '../../../../../src/gsa/pair-opening.mjs';
import { nominateContrast } from '../../../../../src/gsa/contrast-analogy.mjs';
import { outcome } from '../../../../../src/gsa/opening-laws.mjs';
import assert from 'node:assert/strict';
const fifth = process.argv.includes('--fifth'),
  level = fifth ? 5 : 1,
  tag = fifth ? 'AN486-fifth' : 'AN486';
const dev = read('AN457.json').partitions.development;
const { models } = read('AN481.json'),
  library = unpack('AN472'),
  old = read('AN465b.json').fits,
  reaction = read('AN465c.json').fits;
const receipts = [],
  unavailable = [];
const originals = fifth ? null : unpack('AN474'),
  common = fifth ? null : unpack('AN478');
for (const [j, g] of games.entries()) {
  const { code, fold, split } = g;
  let s;
  try {
    s = await start(code, level);
  } catch (e) {
    if (!fifth) throw e;
    unavailable.push([code, String(e.message).slice(0, 120)]);
    continue;
  }
  const { b, commands } = s,
    scene = hash(b.frame),
    pos = dev.indexOf(fold),
    k = pos < 0 ? 0 : 1 + (pos % 2),
    m = models[k];
  assert.ok(!m.folds.includes(fold));
  const inputs = profiles(b.frame, b.availableActionIds, commands);
  const order = inputs.map((a) => rankRoles(a, m));
  const plans = order.map((a, i) => {
    const role = inputs[i].find((t) => t.programs.extent);
    return {
      c: commands[i],
      N: a[0] ?? null,
      runner: a[1]?.role ?? null,
      A: nominateContrast(
        inputs[i].map((q) => q.original),
        library,
        fold,
        scene,
      ),
      G: role ? { role: role.role, v: role.programs.extent } : null,
    };
  });
  const chosen = plans.reduce((best, t, i) => ((t.N?.p ?? -1) > (plans[best].N?.p ?? -1) ? i : best), 0);
  const policy = proposeOpening(b.frame, b.availableActionIds, commands, {
    library,
    prior: old[k],
    reaction: reaction[k],
    excludedFamily: fold,
    scene,
  });
  const probes = [1, 3].map((id) => commands.findIndex((c) => c.id === id)).filter((i) => i >= 0);
  const seal = hash([plans, policy, chosen, probes]);
  const rows = [];
  if (!fifth) {
    assert.equal(originals[j].code, code);
    assert.equal(common[j].code, code);
    assert.equal(originals[j].scene, scene);
    assert.deepEqual(
      commands,
      originals[j].rows.map((r) => r.c),
    );
    assert.equal(policy.second, common[j].lock);
    assert.deepEqual(
      plans.map((t) => t.A),
      originals[j].rows.map((t) => t.A),
    );
  }
  for (const [i, c] of commands.entries()) {
    let actual, won;
    if (fifth) {
      const { d, end } = await s.run(c);
      actual = comparable(b, end) ? Object.fromEntries(outcome(b.frame, end.frame)) : null;
      const next = commands[policy.second];
      const final = actual && end.availableActionIds.includes(next.id) ? await step(d, next) : end;
      won = progress(b, final);
    } else {
      const r = originals[j].rows[i];
      actual = r.actual;
      won = r.progress || !!common[j].pairs[i]?.progress;
    }
    rows.push({ c, actual, won });
  }
  assert.equal(hash([plans, policy, chosen, probes]), seal);
  const examples = probes.map((i) => rows[i]);
  const estimates = rows.map((r, i) =>
    probes.length === 2 && !probes.includes(i) ? calibrated(order[i], inputs[i], r.c, examples) : null,
  );
  receipts.push({
    code,
    level,
    fold,
    split,
    scene,
    overlap: m.scenes.includes(scene),
    seal,
    plans,
    chosen,
    policy,
    probes,
    rows,
    estimates,
  });
}
const stats = {
  games: receipts.length,
  actions: receipts.flatMap((g) => g.rows).length,
  overlap: receipts.filter((g) => g.overlap).length,
};
publish(tag + '.json', { digest: store(tag, receipts), stats, unavailable });
console.log(tag, stats, unavailable.length);
