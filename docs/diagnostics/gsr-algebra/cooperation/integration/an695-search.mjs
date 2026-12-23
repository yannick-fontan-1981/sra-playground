import assert from 'node:assert/strict';
import { digest, step, progress, comparable } from './an469-native.mjs';
import { flatten, outcome } from '../../../../../src/gsa/interaction-evidence.mjs';
import {
  advance,
  agenda,
  models,
  choose,
  position,
  identity,
} from '../../../../../src/gsa/response-search.mjs';

export async function search(s, paid, source, arm, limit = 80) {
  const frontier = [],
    checks = [],
    ids = s.b.availableActionIds;
  function add(b, previous, path, active) {
    if (path.length >= 8) return;
    const offers = agenda(b.frame, b.availableActionIds, previous, path, active, paid);
    frontier.push({ path, offers, counts: new Map(), used: 0, frame: flatten(b.frame), state: digest(b) });
  }
  add(s.b, null, [], models(source, ids, arm));
  let calls = 0;
  while (calls < limit) {
    const choice = choose(frontier, limit - calls);
    if (!choice) break;
    const { node, p } = choice,
      path = node.path.concat(p.cmd);
    const launch = await s.run(path[0]);
    let b = launch.end;
    for (let i = 1; i < path.length; i++) {
      if (i === path.length - 1) assert.equal(digest(b), node.state);
      b = await step(launch.d, path[i]);
    }
    calls += path.length;
    const pass = progress(s.b, b),
      valid = comparable(s.b, b);
    const effect = valid
      ? outcome(node.frame, flatten(b.frame), p.cmd.id, position(p.cmd), false)
      : pass
        ? 'credit'
        : 'end';
    checks.push({ path: path.map(identity), source: p.source, expected: p.expect, effect, after: digest(b) });
    if (pass) {
      assert.ok(b.levelsCompleted > s.b.levelsCompleted);
      return { pass, calls, checks, path };
    }
    if (valid && effect !== 'still') add(b, node.frame, path, advance(p, effect));
  }
  return { pass: false, calls, checks };
}
