import { start, digest, step, comparable, progress } from './an469-native.mjs';
import { unpack, store } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
import { jointGoal, satisfaction, attribution } from '../../../../../src/gsa/joint-effects.mjs';
import assert from 'node:assert/strict';
const data = unpack('AN505'),
  records = [];
for (const g of data) {
  const {
    code,
    fold,
    split,
    commands,
    blocks: [a, b],
  } = g;
  const goal = jointGoal(
    a.origin.frame,
    a.results.map((e) => (e?.comparable ? e.frame : null)),
  );
  if (!goal) continue;
  const seal = hash(goal);
  const {
    seq: [i, j],
    domains,
  } = goal;
  const s = await start(code, 1);
  const results = {};
  for (const [name, x, y] of [
    ['AB', i, j],
    ['BA', j, i],
    ['AA', i, i],
    ['BB', j, j],
  ]) {
    const { d, end } = await s.run(commands[x]);
    assert.equal(digest(end), a.results[x].digest);
    if (!end.availableActionIds.includes(commands[y].id)) {
      results[name] = null;
      continue;
    }
    const final = await step(d, commands[y]);
    if (x === b.lead) assert.equal(digest(final), b.results[y].digest);
    results[name] = {
      hit: comparable(s.b, final) ? satisfaction(final.frame, domains) : null,
      pass: progress(s.b, final),
      status: [final.level, final.levelsCompleted, final.state],
    };
  }
  assert.equal(hash(goal), seal);
  const grade = (key) =>
    [key, 'AA', 'BB'].every((k) => results[k]?.hit)
      ? attribution(results[key].hit, results.AA.hit, results.BB.hit)
      : null;
  records.push({
    code,
    split,
    fold,
    goal,
    seal,
    results,
    novel: i !== b.lead && j !== b.lead,
    AB: grade('AB'),
    BA: grade('BA'),
  });
}
function panel(a) {
  const n = (f) => a.filter(f).length;
  return {
    n: a.length,
    legal: n((t) => t.AB),
    joint: n((t) => t.AB?.both),
    necessary: n((t) => t.AB?.necessary),
    selective: n((t) => t.AB?.selective),
    reversed: n((t) => t.BA?.both),
    bothOrders: n((t) => t.AB?.necessary && t.BA?.necessary),
    ordered: n((t) => t.AB?.both && t.BA && !t.BA.both),
    repeats: n((t) => t.results.AA?.hit?.every(Boolean) || t.results.BB?.hit?.every(Boolean)),
    passes: a.filter((r) => Object.values(r.results).some((t) => t?.pass)).map((r) => r.code),
  };
}
const total = panel(records),
  reserved = panel(records.filter((t) => t.split !== 'development')),
  novel = panel(records.filter((t) => t.novel));
publish('AN516-joint.json', { digest: store('AN516-joint', records), total, reserved, novel });
console.log(JSON.stringify(total));
console.log(JSON.stringify(reserved));
console.log(JSON.stringify(novel));
