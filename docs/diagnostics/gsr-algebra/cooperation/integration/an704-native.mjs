import assert from 'node:assert/strict';
import { digest, step, progress, comparable } from './an469-native.mjs';
import { read } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { bank } from './an662-replay.mjs';
import { controller } from '../../../../../src/gsa/goal-search.mjs';
import { identity } from '../../../../../src/gsa/response-search.mjs';
const lessons = unpack('AN687'),
  gates = read('AN701.json').library;
export async function investigate(s, paid, fold, arm, limit, drop = [], controls = {}) {
  const policy = (controls.factory ?? controller)(
    lessons.filter((t) => !controls.removePatterns?.includes(t.fold)),
    gates.filter((t) => !controls.removeConditions?.includes(t.fold)),
    fold,
    arm,
    drop,
  );
  const nodes = [],
    seen = new Set(),
    checks = [];
  function add(b, parent, p) {
    const key = digest(b);
    if (seen.has(key)) return;
    seen.add(key);
    const n = policy.open(b.frame, b.availableActionIds, paid, parent, p);
    // Reorder only the offered commands. choose() still sorts by score
    // and breaks exact within-node ties by this stable order.
    if (controls.order)
      n.offers.sort((a, b) => controls.order.indexOf(a.cmd.id) - controls.order.indexOf(b.cmd.id));
    n.key = key;
    nodes.push(n);
    return n;
  }
  let live = add(s.b),
    d,
    calls = 0;
  while (calls < limit) {
    const choice = policy.choose(nodes, limit - calls, live);
    if (!choice) break;
    const { n, p } = choice;
    assert.ok(!p.from.includes(fold) && p.source !== fold);
    assert.ok(!drop.some((f) => p.from.includes(f) || p.source === f));
    let b = s.b;
    if (!live && n.path.length) {
      const r = await s.run(n.path[0]);
      b = r.end;
      d = r.d;
      for (const c of n.path.slice(1)) b = await step(d, c);
      assert.equal(digest(b), n.key);
    }
    const charged = live ? 1 : n.path.length + 1;
    const path = n.path.concat(p.cmd);
    if (path.length === 1) {
      const r = await s.run(p.cmd);
      b = r.end;
      d = r.d;
    } else b = await step(d, p.cmd);
    calls += charged;
    const pass = progress(s.b, b);
    policy.feedback?.(n, p, b.frame, pass);
    checks.push({
      path: path.map(identity),
      charged,
      from: p.from,
      source: p.source,
      claim: p.claim,
      ...(controls.factory ? { recovered: p.recovered } : {}),
      pass,
      after: digest(b),
    });
    if (pass) {
      const replay = await bank(s).run(path);
      assert.ok(replay.pass && b.levelsCompleted > s.b.levelsCompleted);
      assert.equal(replay.after.at(-1), digest(b));
      return { checks, path, calls, pass };
    }
    if (!comparable(s.b, b) || path.length >= 8) {
      if (limit === 8) break;
      live = undefined;
      continue;
    }
    // A single paid trial is allowed to continue after silence. During
    // multi-trial search, share equal public states and diversify attempts.
    if (limit === 8) seen.clear();
    live = add(b, n, p);
    if (limit !== 8 && live && !live.offers.length) live = undefined;
  }
  return { checks, calls, pass: false };
}
