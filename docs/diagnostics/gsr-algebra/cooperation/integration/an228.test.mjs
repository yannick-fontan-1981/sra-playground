import test from 'node:test';
import assert from 'node:assert/strict';
import { compileOntology, ontology, Beliefs } from '../../../../../src/gsa/ontology.mjs';
import { assignment, compareRoutes, markQuestion, infer } from '../../../../../src/gsa/world-trials.mjs';
import { WorldGraph, schemas } from '../../../../../src/gsa/world-schema.mjs';
import { session } from '../../../../../src/gsa/live.mjs';
import { RoleInquiry } from '../../../../../src/gsa/role-inquiry.mjs';
import { SemanticWorld } from '../../../../../src/gsa/semantic-world.mjs';
test('malformed declarations fail at load time', () => {
  for (const edit of [
    (x) => x.parents.entity.push('site'),
    (x) => x.relations.twin.push('entity'),
    (x) => (x.properties.size[1] = 'unknown'),
    (x) => (x.schemas.twin.roles[1] = 'component'),
    (x) => delete x.schemas.contrast.alternative,
    (x) => x.trials.arrivalTrial.exceptions.push('arrival'),
    (x) => (x.parents.site = ['typo']),
  ]) {
    const data = structuredClone(ontology.data);
    edit(data);
    assert.throws(() => compileOntology(data));
  }
});
test('seven migrated schemas preserve complete models, including missing arguments', () => {
  assert.deepEqual(Object.keys(schemas), Object.keys(ontology.data.schemas));
  for (const [id, s] of Object.entries(schemas)) {
    const graphs = [undefined, ontology].map((lib) => {
      const g = new WorldGraph('snapshot', 7, lib);
      g.node('first', s.from);
      g.node('second', s.to);
      g.echo(g.link('first', id, 'second'));
      return g.models;
    });
    assert.deepEqual(...graphs);
    const h = ontology.match(id, [{ type: s.from, id: 'renamed' }, null], ['confounded']);
    assert.equal(h.bindings[s.roles[0]], 'renamed');
    assert(h.missing.includes(s.roles[1]));
    assert.deepEqual(h.suspended, ['confounded']);
  }
  assert.deepEqual(ontology.inherited('indicatedOccupancy', ['vacancy']), ['delayKnown', 'goalIndicator']);
  assert(ontology.inherited('indicatedOccupancy').includes('vacancy'));
  assert(ontology.isA('markerSite', 'component') && ontology.isA('markerSite', 'site'));
});
const mobile = { type: 'mobile', id: 'a' },
  site = { type: 'markerSite', id: 'x' },
  indicator = { type: 'display', id: 'd' };
const flags = ['arrival', 'vacancy', 'isolated', 'delayKnown'];
test('explicit alternatives, delayed reading, two scopes and correction of dependent beliefs', () => {
  const arrival = markQuestion('arrivalTrial', mobile, site, indicator, flags);
  const departure = markQuestion('departureTrial', mobile, site, indicator, flags);
  const b = new Beliefs();
  assert.equal(b.record('in', 'a', arrival, 'on', 1).decoration.state, 'against');
  assert.equal(b.record('out', 'a', departure, 'off', 2, ['in']).remembered.state, 'conflict');
  b.record('separate', 'z', arrival, 'on', 2);
  b.record('in', 'a', arrival, 'unknown', 3);
  assert.deepEqual(b.status('a'), {});
  assert.equal(b.status('z').continuous.state, 'support');
  assert.equal(b.record('in', 'a', arrival, 'on', 4).continuous.state, 'support');
  assert.equal(b.status('a').remembered.state, 'support');
  assert.equal(b.record('again', 'a', departure, 'on', 5).continuous.state, 'conflict');
  assert.equal(markQuestion('departureTrial', mobile, site, undefined, flags).ready, false);
  assert.equal(
    markQuestion('departureTrial', mobile, site, indicator, [...flags, 'otherOccupant']).ready,
    false,
  );
});
test('assignment, alternatives, protected return path and detour budget', () => {
  const run = session();
  const left = ['a', 'b', 'c'],
    right = ['x', 'y', 'z'],
    pairs = left.map((a, i) => [a, right[i]]);
  assert.equal(assignment(run, left, right, pairs).status, 'unique');
  assert.equal(assignment(run, left, right, [...pairs, ['a', 'y'], ['b', 'x']]).status, 'ambiguous');
  assert.equal(assignment(run, left, right.slice(1), pairs).status, 'unbalanced');
  const test = markQuestion('departureTrial', mobile, site, indicator, flags);
  const paths = [
    { from: 'a', to: 'goal', cost: 2 },
    { from: 'a', to: 'x', test, cost: 2, value: 4 },
    { from: 'x', to: 'goal', cost: 2 },
  ];
  assert.equal(compareRoutes(run, 'a', 'goal', paths, 4).via, 'x');
  assert.equal(compareRoutes(run, 'a', 'goal', paths, 3).via, undefined);
  assert.equal(compareRoutes(run, 'a', 'goal', paths.slice(0, 2), 8).via, undefined);
});

test('Q02 preflights its Cartesian budget without claiming impossibility', () => {
  const xs = Array.from({length:6},(_,i)=>'a'+i);
  const ys = xs.map(x=>'b'+x);
  assert.equal(assignment(session(),xs,ys,xs.map((x,i)=>[x,ys[i]])).status,'budget');
});
