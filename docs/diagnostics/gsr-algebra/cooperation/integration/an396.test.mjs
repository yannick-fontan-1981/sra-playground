import test from 'node:test';
import assert from 'node:assert/strict';
import { read } from './an316-io.mjs';
import { generate, project, frames, contest } from '../../../../../src/gsa/vector-laws.mjs';
import { rebuild, Atlas, meaning } from '../../../../../src/gsa/law-atlas.mjs';
import { ConceptBook } from '../../../../../src/gsa/concept-book.mjs';
import { Forecaster } from '../../../../../src/gsa/law-forecast.mjs';
import { integrate } from '../../../../../src/gsa/law-simulation.mjs';
import { policy, execute } from '../../../../../src/gsa/contingent-plan.mjs';
import { chooseHistory } from '../../../../../src/gsa/history-choice.mjs';
const x = {
  ref: 't',
  id: 'c',
  prefix: 'p',
  i: 0,
  start: 0,
  relation: {
    edge: false,
    motion: 'axial',
    inertia: 'axial',
    anchor: true,
    role: 'different',
    action: 'symbol',
    matched: false,
    recent: true,
    cohort: true,
    repeated: false,
  },
  vectors: { response: [0, 1], drift: [0, 1], companion: [-1, 0] },
  limits: [
    [-5, -5],
    [5, 5],
  ],
};
const { programs } = generate();
const law = ['plus', 'response', ['left', 'companion']];
const proof = contest({ ...x, actual: [0, 0] }, programs);
const events = [0, 1, 2].map((i) => ({
  ref: 'w' + i,
  fold: i,
  prefix: 'seen' + i,
  relation: x.relation,
  ...proof,
}));
const journal = { version: 1, events, programs };
test('Vector algebra propagates unknowns and rejects off-frame futures', () => {
  assert.deepEqual(project(law, x), [0, 0]);
  assert.equal(project(law, { ...x, vectors: { response: [0, 1] } }), null);
  assert.equal(integrate('response', x, 9).length, 5);
  assert.ok(generate(32).interrupted);
});
test('No excluded fold, duplicate evidence or unverified definition can survive a replay', () => {
  const { rules } = rebuild(journal, 0);
  assert.ok(rules.length);
  assert.ok(rules.every((r) => r.proofs.every((p) => p.fold !== 0)));
  assert.equal(rebuild({ ...journal, events: [events[0], events[1], events[1]] }, 0).rules.length, 0);
  const book = new ConceptBook(
    programs,
    events.map((record) => ({ op: 'observe', record })),
  );
  book.apply({ op: 'retract', id: 'w1' });
  assert.equal(ConceptBook.open(book.snapshot()).materialize(0).atlas.rules.length, 0);
  book.apply({ op: 'restore', id: 'w1' });
  assert.ok(book.materialize(0).atlas.rules.length);
  assert.throws(() => book.apply({ op: 'observe', record: { ...events[1], fold: 7 } }));
  assert.throws(() => ConceptBook.open('{"version":2}'));
});
test('Indexed and flat recall agree, local disconfirmation does not erase inherited evidence', () => {
  const r = { meaning: meaning(frames(x)[0], law), score: 2, cost: 4, induced: true };
  const tree = new Atlas([r]);
  assert.deepEqual(tree.recall(x).v, tree.recall(x, { flat: true }).v);
  const f = new Forecaster(tree, programs, new Set(['duplicate']));
  const p = f.before(x);
  assert.deepEqual(p.answers.D, [0, 0]);
  assert.deepEqual(p.answers.F, p.answers.B);
  assert.throws(() => f.before({ ...x, actual: [0, 0] }));
  f.after(x, p, [0, 1]);
  assert.equal(f.before({ ...x, ref: 't+1' }).rich.rule, undefined);
  assert.deepEqual(f.before({ ...x, start: 1 }).rich.v, [0, 0]);
  assert.ok(!f.before({ ...x, prefix: 'duplicate' }).allowed);
  assert.throws(() => new Atlas([r, r]));
});
test('Contingent plans reject a dead end and stop on an unanticipated state', () => {
  const worlds = [
    { s: { probe: 'x', risk: 'done' }, x: { yes: 'done' } },
    { s: { probe: 'y', risk: 'dead' }, y: { no: 'done' } },
  ];
  const p = policy(worlds, 's', 'done', 2);
  assert.equal(p.action, 'probe');
  assert.equal(policy(worlds, 's', 'done', 1), null);
  assert.equal(execute(p, 's', 'done', () => 'unseen').unexpected, true);
  assert.equal(execute(p, 's', 'done', (s, a) => worlds[0][s][a]).reached, true);
});
test('Unknown evidence or unavailable action cannot select an intervention', () => {
  const options = [1, 2].map((n) => ({ model: 'model' + n, name: 'act' + n, available: n === 2, lag: n }));
  assert.equal(chooseHistory([], options).action, null);
  assert.equal(chooseHistory([{ length: 1, effect: 'change' }], options).action, null);
  assert.equal(chooseHistory([{ length: 1, effect: 'keep' }], options).action, 'act2');
});
test('Counterfactuals respect the frozen probe receipt; unbound returns have no verdict', () => {
  for (const r of read('AN390.json').results) {
    const q = read('AN389.json').laws.find((t) => t.code === r.code);
    assert.deepEqual(
      r.receipts.map(({ context, substitutions, expected }) => ({ context, substitutions, expected })),
      q.protocol,
    );
    for (const t of r.receipts) assert.equal(t.observed != null, !!(t.legal && t.matched));
  }
});
test('All comparison arms cover exactly the same held-out observations', () => {
  const manifest = read('AN313.json');
  for (const name of ['AN375', 'AN396']) {
    const { results, summary, gate } = read(name + '.json');
    assert.equal(results.length, 137);
    assert.equal(new Set(results.map((g) => g.fold)).size, 80);
    for (const g of results) {
      assert.equal(manifest.games.find((m) => m.code === g.code).split, g.split);
      assert.equal(g.stats.D, g.stats.E);
      assert.equal(g.stats.DMobile, g.stats.EMobile);
      assert.equal(
        (g.stats.D ?? 0) - (g.stats.B ?? 0),
        (g.stats.correctedByTransfer ?? 0) - (g.stats.brokenByTransfer ?? 0),
      );
    }
    assert.equal(summary.reserved.novel.n, summary.validation.novel.n + summary.confirmation.novel.n);
    assert.equal(gate.active, false);
  }
});
