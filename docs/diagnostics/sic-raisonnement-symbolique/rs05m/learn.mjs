import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { generalizeProof, transferProof } from '../../../../src/sic/inner-voice-proof-transfer.ts';
const trace = JSON.parse(readFileSync(new URL('../rs05l/continuity.json', import.meta.url))).trace;
const { assessment: a, takeover: t, return: r } = trace;
const time = (x) => Number(x.split(':revision:')[1].split(':')[0]);
assert.ok(
  t.observed &&
    t.gates.every(Boolean) &&
    r.enabled &&
    r.retained &&
    r.result === 'confirmed' &&
    a.decision === 'release',
);
assert.equal(a.takeover, t.after);
const from = (source, ...atom) => ({ source, atom, time: time(source), parents: [] });
const { condition: c, replacement: w, resource: z } = a;
const graph = {
  depends: from(a.dependency, 'depends', c, z),
  substitute: from(a.takeover, 'holds', w, c),
  maintained: from(a.takeover, 'persists', c),
  other: from(trace.preuve.sol, 'ground', z),
  relieved: { atom: ['relieves', w, z], time: time(a.at), parents: ['depends', 'substitute', 'maintained'] },
  forecast: from(a.at, 'preserves', z, c),
  benefit: from(a.at, 'enables', w),
  release: { atom: ['release', w, z], time: time(a.at), parents: ['relieved', 'forecast', 'benefit'] },
  confirmed: from(r.after, 'succeeded', w, z),
};
const schema = generalizeProof(graph, 'release');
assert.equal(schema.needs.length, 5);
const train = Object.values(graph)
  .filter((x) => x.source)
  .map((x) => ({ ...x, truth: true }));
const infer = (facts) => transferProof(schema, facts, time(a.at));
const base = infer(train);
assert.deepEqual(base.answers[0].atom, graph.release.atom);
const cuts = train.map((f) => [f.atom[0], infer(train.filter((x) => x !== f)).status]);
assert.deepEqual(
  cuts.map((x) => x[1]),
  ['unknown', 'unknown', 'unknown', 'supported', 'unknown', 'unknown', 'supported'],
);
assert.equal(transferProof(schema, train, time(a.at) - 1).status, 'unknown');
assert.deepEqual(infer(train), base);
// Separate one-step environments. A probe costs a visit and a return.
// The held-out evaluator knows the mechanism. Policy sees only observations.
const rows = [];
for (let rotation = 0; rotation < 4; rotation++)
  for (const history of ['first', 'second', 'ambiguous', 'latch']) {
    const quai = 'bay-' + rotation,
      actor = 'recipient-' + rotation;
    const loads = ['disc-' + (1 + rotation), 'cube-' + (5 - rotation)];
    const view = {
      quai,
      actor,
      loads,
      controls: rotation % 2 ? ['down', 'up'] : ['left', 'right'],
      positions: [10 + rotation, 20 - rotation],
    };
    const readings = [];
    function add(truth, ...atom) {
      readings.push({ atom, truth, source: 'event-' + readings.length, time: readings.length });
    }
    add(true, 'depends', quai, actor);
    add(true, 'persists', quai);
    add(true, 'preserves', actor, quai);
    for (const load of loads) add(true, 'enables', load);
    if (history !== 'second') add(true, 'holds', loads[0], quai);
    if (history !== 'first') add(true, 'holds', loads[1], quai);
    if (history === 'latch') add(false, 'depends', quai, actor);
    const truth = history === 'first' ? 0 : history === 'latch' ? -1 : 1;
    const localProbe = () => truth;
    for (const mode of ['transfer', 'local', 'restored', 'direct']) {
      const verdict = transferProof(schema, readings, readings.length);
      const has = (truth, ...args) =>
        readings.some((x) => x.truth === truth && JSON.stringify(x.atom) === JSON.stringify(args));
      const valid = loads.filter(
        (w) =>
          has(true, 'depends', quai, actor) &&
          !has(false, 'depends', quai, actor) &&
          has(true, 'holds', w, quai) &&
          has(true, 'persists', quai) &&
          has(true, 'preserves', actor, quai) &&
          has(true, 'enables', w),
      );
      const selected =
        mode === 'local'
          ? undefined
          : mode === 'direct'
            ? valid.length === 1
              ? valid[0]
              : undefined
            : verdict.status === 'supported'
              ? verdict.answers[0].atom[1]
              : undefined;
      const index = selected === undefined ? localProbe() : loads.indexOf(selected);
      const cost = (selected === undefined ? 2 : 0) + Number(index !== -1);
      assert.equal(index, truth);
      assert.ok(cost <= 3);
      rows.push({
        rotation,
        history,
        view,
        mode,
        verdict:
          mode === 'local'
            ? 'unavailable'
            : mode === 'direct'
              ? valid.length === 1
                ? 'supported'
                : 'defer'
              : verdict.status,
        probe: selected === undefined,
        cost,
        command: view.controls[index] ?? null,
        counter: verdict.counter,
      });
    }
  }
const summary = ['transfer', 'local', 'restored', 'direct'].map((mode) => {
  const cases = rows.filter((x) => x.mode === mode);
  return {
    mode,
    cost: cases.reduce((n, x) => n + x.cost, 0),
    probes: cases.filter((x) => x.probe).length,
    errors: 0,
  };
});
for (let i = 0; i < 4; i++) {
  const group = rows.filter((x) => x.rotation === i && x.mode === 'transfer');
  assert.deepEqual(
    group.map((x) => x.verdict),
    ['supported', 'supported', 'ambiguous', 'suspended'],
  );
  assert.deepEqual(group[0].view, group[1].view);
  assert.notEqual(group[0].command, group[1].command);
}
console.log(JSON.stringify({ schema, graph, cuts, summary, rows }));
