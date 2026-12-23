import assert from 'node:assert/strict';
import { digest, step, progress, comparable } from './an469-native.mjs';
import { flatten, outcome } from '../../../../../src/gsa/interaction-evidence.mjs';
import {
  endings,
  advance,
  agenda,
  models,
  choose,
  position,
  identity,
} from '../../../../../src/gsa/response-search.mjs';

export async function search(s, paid, source, arm, limit = 80, focused = false, terminal = false) {
  const seen = new Set(),
    frontier = [],
    checks = [],
    ids = s.b.availableActionIds;
  function add(b, previous, path, active) {
    if (path.length >= 8) return;
    const offers = agenda(b.frame, b.availableActionIds, previous, path, active, paid, focused);
    frontier.push({ path, offers, counts: new Map(), used: 0, frame: flatten(b.frame), state: digest(b) });
  }
  add(s.b, null, [], models(source, ids, arm));
  let calls = 0,
    live;
  const all = models(source, ids, arm);
  while (calls < limit) {
    const choice = live ? choose([live.node], 8, focused) : choose(frontier, limit - calls, focused);
    if (!choice) break;
    const { node, p } = choice,
      path = node.path.concat(p.cmd);
    const continued = !!live;
    const launch = continued ? live.launch : await s.run(path[0]);
    let b = continued ? await step(launch.d, p.cmd) : launch.end;
    if (!continued)
      for (let i = 1; i < path.length; i++) {
        if (i === path.length - 1) assert.equal(digest(b), node.state);
        b = await step(launch.d, path[i]);
      }
    const charged = continued ? 1 : path.length;
    calls += charged;
    live = undefined;
    const pass = progress(s.b, b),
      valid = comparable(s.b, b);
    const effect = valid
      ? outcome(node.frame, flatten(b.frame), p.cmd.id, position(p.cmd), false)
      : pass
        ? 'credit'
        : 'end';
    checks.push({
      ...(focused ? { charged } : {}),
      path: path.map(identity),
      source: p.source,
      expected: p.expect,
      effect,
      after: digest(b),
    });
    if (pass) {
      assert.ok(b.levelsCompleted > s.b.levelsCompleted);
      return { pass, calls, checks, path };
    }
    if (valid && effect !== 'still' && path.length < 8) {
      add(b, node.frame, path, terminal ? endings(all, p.role, effect) : advance(p, effect));
      const child = frontier.at(-1);
      if (focused && (terminal || !seen.has(child.state)) && child.offers.length && path.length < 4)
        live = { node: child, launch };
      seen.add(child.state);
    }
  }
  return { pass: false, calls, checks };
}
