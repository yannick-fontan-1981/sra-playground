import test from 'node:test';
import assert from 'node:assert/strict';
import {
  observedCommandFrontier,
  rememberCommandReturn,
  type ObservedCommandGraph,
  type ObservedCommandChoice,
} from '../src/sic/observed-command-frontier.ts';

function choose(
  graph: ObservedCommandGraph,
  preferred: string | undefined,
  defer?: string,
  inputs = ['one', 'two'],
) {
  let choice: ObservedCommandChoice | undefined;
  let discriminations = 0;
  const frontier = observedCommandFrontier(
    graph,
    'current',
    inputs,
    2,
    () => inputs,
    defer,
    (c) => {
      choice = c;
    },
    () => {
      discriminations++;
      return undefined;
    },
    preferred,
  );
  return { frontier, choice, discriminations };
}
test('a new relation resolves an equal-cost tie after a silent trial in a different state', () => {
  const graph: ObservedCommandGraph = {};
  for (const key of ['one', 'two']) rememberCommandReturn(graph, 'other', 'other', key, 'source');
  const base = choose(graph, undefined);
  const changed = choose(graph, 'two');
  assert.equal(base.frontier?.action, 'one');
  assert.equal(changed.frontier?.action, 'two');
  assert.equal(changed.choice?.relationChoice, true);
  assert.equal(changed.choice?.alternative, 'one');
  assert.equal(changed.choice?.witnessedReturns, 1);
  assert.equal(changed.choice?.alternativeReturns, 1);
  assert.equal(changed.discriminations, 0);
  assert.equal(choose({}, 'two').discriminations, 1);
  assert.equal(choose(graph, 'two', 'two').frontier?.action, 'one');
  assert.equal(choose(graph, 'other').frontier?.action, 'one');
  assert.equal(choose(graph, 'two', undefined, ['one']).frontier?.action, 'one');
  rememberCommandReturn(graph, 'current', 'current', 'two', 'measured');
  assert.equal(choose(graph, 'two').frontier?.action, 'one');
  assert.equal(choose(graph, 'two').choice?.relationChoice, undefined);
});
test('neither extra trials nor unvisited remote states become better options by assertion', () => {
  const graph: ObservedCommandGraph = {};
  for (const k of ['one', 'two']) rememberCommandReturn(graph, 'previous', 'previous', k, 'old');
  rememberCommandReturn(graph, 'earlier', 'earlier', 'two', 'older');
  assert.equal(choose(graph, 'two').frontier?.action, 'one');
  rememberCommandReturn(graph, 'earlier', 'earlier', 'one', 'older');
  assert.equal(choose(graph, 'two').frontier?.action, 'two');
  for (const k of ['one', 'two']) rememberCommandReturn(graph, 'current', 'elsewhere', k, 'route');
  const remote = choose(graph, 'two');
  assert.equal(remote.frontier?.depth, 1);
  assert.equal(remote.frontier?.probe, 'one');
  assert.equal(remote.choice?.relationChoice, undefined);
});
test('equal exposure does not reopen a verdict from the same scene, even when the return was ambiguous', () => {
  const graph: ObservedCommandGraph = {};
  rememberCommandReturn(graph, 'current', 'current', 'two', 'observed');
  rememberCommandReturn(graph, 'current', 'another', 'two', 'conflict');
  rememberCommandReturn(graph, 'previous', 'previous', 'one', 'old');
  assert.equal(choose(graph, 'two').frontier?.action, 'one');
  assert.equal(choose(graph, 'two').choice?.relationChoice, undefined);
});
