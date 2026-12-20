import { withdrawal } from './i1-effects.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { measure, compare, aggregate } from './i1-review.mjs';

function trial() {
  const events = [
    ['registered', ['one', 'idle']],
    ['level', 1, 'start'],
    ['ask', 1, 'one', 'obs', 'propose'],
    ['answer', 1, 2, true],
    ['release', 'one', 'ticket', 0, 'obs', null, 'do'],
    ['effect', { id: 1 }, 'ticket', 'one', 'start', 'next', 0],
    ['release', 'one', 'ticket', 1, 'new', null, 'do'],
    ['effect', { id: 2 }, 'ticket', 'one', 'next', 'end', 1],
    ['tail', {}, {}, [], {}],
  ];
  const rows = [0, 1].map((i) => ({
    n: i + 1,
    level: 1,
    index: i,
    family: 'one',
    ticket: 'ticket',
    ref: i ? 'new' : 'obs',
    after: i ? 'end' : 'new',
    decision: 'do',
    matched: i ? null : false,
    credit: i,
    calls: {},
    action: { action_ref: 'ACTION' + (i + 1) },
  }));
  return {
    r: { solverFamilies: 2, levels: 1, actions: 2, levelStats: [{ level: 1, won: true, actions: 2 }] },
    events,
    rows,
    starts: [events[1]],
    effects: [events[5], events[7]],
  };
}
test('One offer can issue two commands, with different outcomes', () => {
  const a = measure(trial());
  assert.deepEqual(a.missing, []);
  assert.equal(a.tickets, 1);
  assert.equal(a.levels[0].linked, 2);
  assert.equal(a.family.one.credits, 1);
  assert.equal(a.family.one.contradicted, 1);
  assert.equal(a.family.one.unclassified, 1);
  assert.deepEqual(a.family.idle, {});
});
test('Losing the issuing observation also invalidates continued commands', () => {
  const a = trial();
  a.events[2][3] = 'other';
  assert.equal(measure(a).levels[0].linked, 0);
});
test('Missing return, repeated offset, incorrect credit or changed command are rejected', () => {
  for (const change of [
    (x) => x.rows.pop(),
    (x) => (x.rows[1].index = 0),
    (x) => (x.rows[1].credit = 0),
    (x) => (x.effects[1][1].id = 6),
  ]) {
    const a = trial();
    change(a);
    assert.equal(measure(a).levels[0].linked, 1);
  }
});
test('Interrupted query remains distinct from abstention and blocks closure', () => {
  const a = trial();
  a.events.pop();
  a.events.push(['ask', 2, 'idle', 'new', 'propose']);
  const audit = measure(a);
  assert.equal(audit.answers, 1);
  assert.equal(audit.interrupted[0].f, 'idle');
  const g = {
    code: 'test',
    group: 'test',
    audit,
    meter: { ...a.r, ms: 1 },
    plain: { ms: 1 },
    levels: 1,
    witnesses: [],
    passive: { identical: true },
  };
  assert(aggregate([g]).pending[0].issues.includes('interrupted'));
});
test('Action, public effect, owner, start and termination are separate checks', () => {
  for (const change of [
    (x) => (x.effects[1][1].id = 6),
    (x) => (x.effects[0][5] = 'other'),
    (x) => (x.effects[0][3] = 'idle'),
    (x) => (x.starts[0][2] = 'other'),
    (x) => (x.r.reason = 'budget'),
  ]) {
    const a = trial();
    assert(compare(a, trial()).identical);
    change(a);
    assert(!compare(a, trial()).identical);
  }
});

test('A real withdrawal can change ownership while keeping the same actions and score', () => {
  const base = trial(),
    alt = trial();
  base.meta = alt.meta = { code: 'probe' };
  for (const effect of alt.effects) effect[3] = 'idle';
  const result = withdrawal(base, alt, 'one');
  assert.deepEqual(result.issues, []);
  assert.equal(result.firstOwner, 1);
  assert.equal(result.firstAction, null);
  assert.equal(result.delta, 0);
  alt.effects[0][4] = 'wrong';
  assert(withdrawal(base, alt, 'one').issues.includes('prefix return'));
  assert(withdrawal(base, base, 'one').issues.includes('still selected'));
});
test('A discontinuity requires both a recorded reset and the initial frame', () => {
  const a = trial();
  a.rows[0].ref = a.events[2][3] = a.events[4][4] = 'a:revision:1:frame:first';
  a.rows[0].after = 'a:revision:2:frame:second';
  a.rows[1].ref = a.events[6][4] = 'a:revision:3:frame:first';
  assert.equal(measure(a).levels[0].discontinuities, 1);
  a.r.recoveries = { reset: 1, undo: 0 };
  assert.equal(measure(a).resets.length, 1);
  a.rows[1].ref = a.events[6][4] = 'a:revision:3:frame:unknown';
  assert(measure(a).missing.length);
});
