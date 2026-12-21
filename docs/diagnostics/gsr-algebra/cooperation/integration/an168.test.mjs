import test from 'node:test';
import assert from 'node:assert/strict';
import { Meaning } from '../../../../../src/gsa/meaning.mjs';
import { InquiryAnalogy, evidence } from '../../../../../src/gsa/inquiry-analogy.mjs';
import { session } from '../../../../../src/gsa/live.mjs';
import { chains } from '../../../../../src/gsa/reachable.mjs';
const job = (id, x) => ({ q: { id, probe: ['test', x] }, commands: [x] });
const record = (id, fold, sign) => [id + '/point/single/still/', fold, Number(sign), Number(!sign), 0, 0];
test('held-out votes never enter either forecast and local role names can vary', () => {
  const bank = new InquiryAnalogy(7, [
    record('C01', 7, false),
    record('C01', 1, true),
    record('C01', 2, true),
  ]);
  for (const x of ['ACTION6:1,5', 'ACTION6:8,9']) {
    const j = job('C01', x);
    assert.deepEqual(bank.rate(j, x, 'still').response, { yes: 2, no: 0 });
    assert(!bank.rate(j, x, 'change').response);
    assert(!bank.rate({ ...j, follow: 'second' }, x, 'still').response);
  }
  assert.equal(evidence({ yes: 1, no: 0 }), 0);
  assert.equal(evidence({ yes: 3, no: 3 }), 0);
  assert.throws(() => new InquiryAnalogy(undefined));
});
const click = (x) => ({ action_ref: 'ACTION6', data: { x, y: 0 } });
const board = {
  left: 12,
  rows: [[1, 1, 0, 2, 2, 0, 0, 0]],
  inputs: [click(0), click(3)],
  o: {
    frame_hash: 'origin',
    entities: [0, 3].map((x) => ({
      bbox: [x, 0, x + 1, 0],
      palette_value: x ? 2 : 1,
      mask: [
        [0, 0],
        [1, 0],
      ],
      area: 2,
    })),
  },
};
test('analogical votes can switch a proposed investigation, then lose priority after a contradiction', () => {
  const bank = new InquiryAnalogy(
    7,
    [1, 2].flatMap((f) => [record('C01', f, false), record('C03', f, true)]),
  );
  const jobs = [job('C01', 'ACTION6:0,0'), job('C03', 'ACTION6:3,0')];
  for (const transfer of [false, true]) {
    const m = new Meaning(7, transfer);
    m.bank = bank;
    m.survey(board);
    const run = session(),
      p = m.propose(board, run, jobs, { command: click(0) }, [{ effect: 'still' }], true);
    assert.equal(p.id, jobs[Number(transfer)].commands[0]);
    const q = m.issue(board, p.id, p, run);
    assert.equal(q.open, 2);
    const r = m.review(board, board, 'still', run, { summary: {} });
    assert.equal(r.role, 'no-response');
    assert.equal(m.rejected.size, Number(transfer));
    assert.equal(r.passive.stable, 2);
  }
});
test('all unexplained masks have a passive test, even without any control', () => {
  const m = new Meaning(7, false),
    run = session(),
    b = { ...board, inputs: [] };
  m.survey(b);
  m.propose(b, run, [], { command: click(0) }, [], false);
  const t = m.issue(b, 'none', undefined, run);
  assert.equal(t.waiting, 2);
  assert.equal(t.actionable, 0);
  assert.deepEqual(
    m.review(b, { ...b, rows: [[3, 1, 0, 2, 2, 0, 0, 0]] }, 'change', run, { summary: {} }).passive,
    { changed: 1, stable: 1, unknown: 0 },
  );
});
for (const vertical of [false, true])
  test('three intermediates compose only if reachable in order ' + vertical, () => {
    const cells = Array.from({ length: 5 }, (_, i) => (vertical ? [0, i] : [i, 0]));
    const m = {
      pos: cells[0],
      target: cells.at(-1),
      stations: cells.slice(1, 4),
      tried: new Set(),
      n: 1,
      tiles: new Map(cells.map((p) => [p.join(), p])),
      kinds: new Map(),
    };
    const b = { inputs: [{ action_ref: vertical ? 'ACTION2' : 'ACTION4' }], left: 4 };
    const x = chains(m, b, new Set(), session());
    assert.deepEqual(
      x.map((r) => r.legs),
      [4],
    );
    assert.equal(chains(m, { ...b, left: 3 }, new Set(), session()).length, 0);
    assert.equal(
      chains(m, b, new Set([cells[1].join() + '/' + b.inputs[0].action_ref]), session()).length,
      0,
    );
  });

test('unbound novelty may replace exploration but preserves an available comparison', () => {
  for (const protectedTrial of [true, false]) {
    const m = new Meaning(7, true);
    m.survey(board);
    const p = m.propose(
      board,
      session(),
      [],
      { command: click(0) },
      [{ effect: 'still' }],
      true,
      protectedTrial ? { id: 'comparison' } : undefined,
    );
    assert.equal(!!p, !protectedTrial);
  }
});
