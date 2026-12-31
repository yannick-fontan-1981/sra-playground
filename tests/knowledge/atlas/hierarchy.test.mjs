import test from 'node:test';
import assert from 'node:assert/strict';
import { compileAtlas, parents } from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import { account } from '../../../src/gsa/knowledge/atlas/consult.mjs';

const book = compileAtlas();
const evidence = (id) =>
  Object.fromEntries(
    parents
      .describe(id)
      .requires.map(({ key }) => [key, { status: 'observed', because: 'test fixture for ' + key }])
  );

test('every leaf inherits exactly one family, contract inheritance never inflates the leaf count', () => {
  assert.equal(book.size, 900);
  assert.equal(parents.classes.length, 49 + 45);
  const counts = [400, 300, 200];
  for (const family of ['world', 'reasoning', 'mobilization'])
    assert.equal(book.find('parent', family).length, counts.shift());
  for (const rule of book.rules) {
    const d = book.explain(rule.id).inheritance;
    assert(!d.abstract);
    assert.equal(d.lineage[0], rule.id);
    assert.equal(new Set(d.lineage).size, d.lineage.length);
    assert.deepEqual(rule.parents, d.lineage.slice(1));
    assert.equal(parents.assess(rule.id, evidence(rule.id)).status, 'supported');
    for (const p of rule.parents) {
      assert(parents.isA(rule.id, p));
      assert(book.find('parent', p).includes(rule));
      assert(parents.members(p).includes(rule.id));
      for (const { key } of parents.describe(p).requires) assert(d.requires.some((k) => k.key === key));
    }
  }
  assert.throws(() => parents.describe('fictitious'));
  assert.throws(() => parents.members('fictitious'));
});
test('shared contracts stay immutable while evidence is reassessed on every call', () => {
  const d = parents.describe('gatedGrid');
  assert(Object.isFrozen(d) && Object.isFrozen(d.lineage) && Object.isFrozen(d.requires));
  assert(d.requires.every((r) => Object.isFrozen(r) && Object.isFrozen(r.inheritedFrom)));
  assert.throws(() => (d.requires[0].key = 'other'));
  const facts = evidence('gatedGrid');
  assert.equal(parents.assess('gatedGrid', facts).status, 'supported');
  delete facts.receivers;
  assert.deepEqual(parents.assess('gatedGrid', facts).missing, ['receivers']);
});
test('one grid can implement a state machine without imposing either contract on free geometry', () => {
  const mixed = evidence('gatedGrid');
  const spatial = evidence('orthogonal');
  assert.equal(parents.assess('gatedGrid', mixed).status, 'supported');
  assert.equal(parents.assess('guarded', spatial).status, 'unknown');
  assert.equal(parents.assess('free', mixed).status, 'unknown');
  assert.equal(parents.assess('plane', spatial).status, 'supported');
  assert.equal(parents.assess('orthogonal', evidence('free')).status, 'unknown');
  assert(!parents.isA('grid', 'finite'));
  assert(!parents.isA('finite', 'grid'));
  assert(parents.isA('gatedGrid', 'finite'));
  assert(parents.isA('gatedGrid', 'graph'));
  assert(parents.isA('world.geometry.cross', 'free'));
  assert(parents.isA('world.rewrite.automaton', 'finite'));
  mixed.trigger.status = 'assumed';
  assert.equal(parents.assess('gatedGrid', mixed).status, 'hypothesis');
  mixed.trigger.status = 'opposed';
  assert.equal(parents.assess('gatedGrid', mixed).status, 'incompatible');
  assert.equal(parents.assess('orthogonal', mixed).status, 'supported');
  assert.equal(parents.assess('world.goal.links', mixed, ['grid']).status, 'withdrawn');
  assert.equal(parents.assess('world.goal.occupy', evidence('occupancy'), ['grid']).status, 'supported');
  assert.throws(() => parents.assess('grid', { lattice: true }));
});
test('withdrawn spatial evidence affects access, not the occupancy judgement on the same sites', () => {
  const facts = { ...evidence('world.goal.links'), ...evidence('occupancy') };
  const argumentsOf = {
    'access.field': [[1, 2, 1]],
    'access.origin': [0, 0],
    'access.destination': [2, 0],
    'access.materials': [1, 2]
  };
  const goal = { 'team.projected': [[0, 0]], 'destination.sites': [[2, 0]] };
  const acc = (remove = []) => account(book, {}, (id) => parents.assess(id, facts, remove));
  const a = acc(),
    b = acc(['grid']);
  assert.deepEqual(a.ask('destination.reached', goal).value, []);
  assert.deepEqual(a.records[0].used, ['world.goal.occupy']);
  assert.equal(a.ask('access.connected', argumentsOf).value, true);
  assert.deepEqual(b.ask('destination.reached', goal).value, []);
  assert.equal(b.ask('access.connected', argumentsOf).status, 'missing');
  assert.deepEqual(b.records.at(-1).used, []);
  assert.equal(b.records.at(-1).model.removed, 'grid');
});
test('one opportunity has just one account for all methods and all observations', () => {
  const a = account(book, { limit: 2 });
  const values = {
    'opportunity.costs': [1, 4],
    'opportunity.fallback': [0, 2],
    'opportunity.available': 4,
    'opportunity.reserve': 0
  };
  assert.deepEqual(a.ask('opportunity.permitted', values).value, [0]);
  assert.deepEqual(a.ask('opportunity.permitted', values).value, [0]);
  assert.equal(a.ask('opportunity.permitted', values).status, 'budget');
  assert.equal(a.cost.branches, 2);
  assert.throws(() => account(book, { limit: 33 }));
  assert.throws(() => a.ask('opportunity.permitted', { 'opportunity.permitted': [0] }));
});
