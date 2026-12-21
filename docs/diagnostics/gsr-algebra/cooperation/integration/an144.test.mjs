import test from 'node:test';
import assert from 'node:assert/strict';
import { Inquiry, compile } from '../../../../../src/gsa/investigation.mjs';
import { ContactSearch, field } from '../../../../../src/gsa/reachable.mjs';
import { session } from '../../../../../src/gsa/live.mjs';
import { activate } from '../../../../../src/gsa/expectations.mjs';
import patterns from '../../../../../src/sic/coherence-patterns.json' with { type: 'json' };
for (const rule of patterns)
  test(rule.id + ' compiles each witness, even without control', () => {
    const facts = rule.si.map((p) => ({ terms: p.split(' '), source: 'now' })),
      vars = new Map(facts.flatMap((x) => x.terms.slice(1).map((v) => [v, 'go' + v])));
    for (const map of [vars, new Map()]) {
      const jobs = [];
      activate(session(), 'now', facts, map, jobs);
      const js = jobs.filter((j) => j.q.id === rule.id);
      assert(js.length);
      for (const j of js) {
        assert.equal(j.q.probe[0], rule.essai.split(' ')[0]);
        assert.equal(j.q.forecasts[0][0], rule.attente.split(' ')[0]);
        assert.equal(typeof j.check, 'function');
        assert.equal(!!j.commands.length, !!map.size);
      }
    }
  });
function scene(pitch = 4, fill = 0, mark = 4, flip = false) {
  const rows = Array.from({ length: pitch * 5 }, () => Array(pitch * 6).fill(fill));
  const cell = (i, j, x, y, c) => {
    rows[pitch * j + y][pitch * i + x] = c;
  };
  for (let x = 0; x < pitch; x++)
    for (let y = 0; y < pitch; y++) {
      cell(1, 1, x, y, y < 2 ? 1 : 2);
      cell(4, 1, x, y, x && y && x < pitch - 1 && y < pitch - 1 ? mark : 3);
    }
  cell(2, 3, 1, 1, mark);
  cell(2, 3, 1, 2, 7);
  if (flip) rows.reverse();
  const inputs = [1, 2, 3, 4].map((n) => ({ action_ref: 'ACTION' + n, data: {} }));
  return { rows, inputs, o: { available_action_refs: inputs.map((c) => c.action_ref) }, left: 12 };
}
for (const args of [[], [5, 9, 6, true], [6, 8, 10, false]])
  test('complexity counts distinct contacts, not travel ' + args, () => {
    const b = scene(...args);
    for (const [curiosity, budget, legs] of [
      [true, 12, 2],
      [false, 12, 1],
      [true, 3, 1],
      [true, 2, 0],
    ]) {
      const s = new ContactSearch();
      s.curiosity = curiosity;
      const p = s.offer({ ...b, left: budget }, session(), [], () => {});
      assert.equal(p?.meta.legs ?? 0, legs);
      if (p) {
        assert.equal(s.observe(b, b, p, 'still', true, session()), 'blocked');
        assert(!s.model.tried.size);
      }
    }
  });
test('ambiguous target and missing return are not evidence', () => {
  const b = scene(),
    s = new ContactSearch();
  s.curiosity = true;
  const p = s.offer(b, session(), [], () => {});
  assert.equal(s.observe(b, { rows: [] }, p, 'change', true, session()), 'unknown');
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) b.rows[12 + j][16 + i] = b.rows[4 + j][16 + i];
  assert.equal(field(b.rows), undefined);
});
test('a changed image can refute a linked response and missing pixels remain unknown', () => {
  for (const [rows, verdict] of [
    [[[2, 0]], 'against'],
    [[[2, 3]], 'support'],
    [[], 'unknown'],
  ]) {
    const b = { rows: [[0, 0]], o: { frame_hash: 'old' }, inputs: [], left: 5 },
      x = new Inquiry(),
      j = compile(
        { id: 'C01', probe: ['varier', 'a'], forecasts: [['réponseLiée', 'obj/1,0', 'a']] },
        new Map([['a', 'test']]),
      );
    x.begin([j], b, { parts: [] }, new Map(), [], {}, session());
    x.issue('test', 'waiting');
    const r = x.review({ rows, o: { frame_hash: 'new' } }, 'change', session());
    assert.equal(r.summary.C01[verdict], 1);
    assert.equal(r.complete, verdict !== 'unknown');
    assert.deepEqual(r.counter, verdict === 'against' ? ['C01'] : []);
  }
});
test('two-step contrast only on attested intermediate state, never on credit', () => {
  const command = { action_ref: 'ACTION1' },
    b = { inputs: [command], o: { frame_hash: 'v' }, left: 2 };
  for (const [effect, hash, ok] of [
    ['credit', 'v', false],
    ['still', 'v', true],
    ['still', 'other', false],
  ]) {
    const x = new Inquiry(),
      m = new Map([
        ['a', 'ACTION2'],
        ['b', 'ACTION1'],
      ]),
      j = compile(
        {
          id: 'C20',
          probe: ['comparer', 'a', 'b', 'click'],
          forecasts: [['effetsÉquivalents', 'a', 'b', 'click']],
        },
        m,
      );
    x.begin([j], b, { parts: [] }, m, [], {}, session());
    x.issue('ACTION2', 'waiting');
    x.review(b, effect, session());
    x.begin([], { ...b, o: { frame_hash: hash } }, { parts: [] }, m, [], {}, session());
    assert.equal(!!x.suggest(b, { command }, session(), true), ok);
  }
});
