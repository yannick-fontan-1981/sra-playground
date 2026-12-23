import assert from 'node:assert/strict';
import test from 'node:test';
import { read } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import main from './an693.mjs';
import report from './an696.mjs';
import { catalog, propose } from '../../../../../src/gsa/response-chain.mjs';
import { models, choose, endings } from '../../../../../src/gsa/response-search.mjs';
const library = unpack('AN687');
test('AN686-687 only anonymous development lessons are eligible', () => {
  assert.equal(library.length, 112);
  const games = read('AN313.json').games;
  for (const t of library) {
    assert.ok(games.filter((g) => g.fold === t.fold).every((g) => g.split === 'development'));
    assert.deepEqual(Object.keys(t), ['fold', 'menu', 'steps']);
    assert.equal(t.steps.at(-1).effect, 'credit');
    for (const s of t.steps) assert.deepEqual(Object.keys(s), ['role', 'features', 'effect']);
    assert.ok(!catalog(library, t.fold).includes(t));
  }
  assert.equal(read('AN686.json').candidates.length, 19);
});
test('AN688-690 no activation from an inert command, wrong phase, wrong root or missing modality', () => {
  const grid = '0'.repeat(4096),
    ids = [5, 6],
    source = [
      {
        fold: 8,
        menu: 'fixed/switch/pointer',
        steps: [
          { role: 'operate', effect: 'transformation' },
          { role: 'point', effect: 'credit' },
        ],
      },
    ];
  const e = { root: true, cmd: { id: 5 }, effect: 'transformation' };
  assert.equal(propose(ids, grid, [e], source).pattern.fold, 8);
  for (const changes of [{ root: false }, { effect: 'still' }, { effect: 'aligned' }])
    assert.equal(propose(ids, grid, [{ ...e, ...changes }], source), undefined);
  assert.equal(propose([5], grid, [e], source), undefined);
  assert.equal(propose(ids, grid, [e], catalog(source, 1, [8])), undefined);
});
test('AN691-694 all native starts paired, no pooling of results', () => {
  for (const [j, s] of main.entries()) {
    assert.equal(s.fire.length, 24);
    assert.equal(s.stats.transfer.won.length, 22);
    assert.equal(s.stats.transfer.held.length, 10);
    assert.equal(s.stats.transfer.calls - s.stats.before.calls, 10);
    assert.deepEqual(s.stats.transfer.lost, []);
    assert.deepEqual(report[j].second.stats.transfer.won, s.stats.before.won);
  }
});
test('AN695-696 retries cost the entire prefix and cannot exceed the remaining budget', () => {
  const make = () => ({ path: [1, 2], offers: [{ rank: 10, role: 'move' }], counts: new Map(), used: 0 });
  const n = make();
  assert.equal(choose([n], 2, true), undefined);
  assert.ok(choose([n], 3, true));
  assert.equal(n.offers.length, 0);
  for (const r of report) {
    assert.equal(r.search.stats.transfer.rootOnly, 7);
    assert.equal(r.focus.stats.transfer.rootOnly, 1);
    assert.ok(r.focus.stats.transfer.distinct > r.focus.stats.local.distinct);
  }
});
test('AN696 terminal transfer needs a matching role and effect, never grants local victory', () => {
  const example = [
    {
      menu: 'fixed/switch/pointer',
      fold: 7,
      steps: [
        { role: 'point', effect: 'local' },
        { role: 'operate', effect: 'credit' },
      ],
    },
  ];
  const m = models(example, [5, 6], 'transfer');
  assert.equal(endings(m, 'point', 'local')[0].steps[0].role, 'operate');
  assert.deepEqual(endings(m, 'operate', 'local'), []);
  assert.deepEqual(endings(m, 'point', 'remote'), []);
  assert.deepEqual(models(example, [5, 6], 'local'), []);
  assert.deepEqual(endings(models(example, [5, 6], 'scramble'), 'point', 'local'), []);
});
test('AN696 novel observations exclude both paid attempts, and joint successes have local controls', () => {
  for (const [j, t] of report.entries()) {
    const { transfer, local, scramble } = t.end.stats;
    assert.deepEqual([transfer.novel, local.novel, scramble.novel], [136, 62, 74]);
    assert.deepEqual(t.end.possible, []);
    assert.equal(transfer.terminalPredictions, 449);
    const checks = read(j ? 'AN696-check-alt.json' : 'AN696-check.json');
    assert.equal(checks.length, 5);
    const positive = checks.filter((g) => g.pass);
    assert.equal(positive.length, 1);
    assert.ok(positive.every((t) => t.controls.local.pass && t.controls.scramble.pass));
  }
});
