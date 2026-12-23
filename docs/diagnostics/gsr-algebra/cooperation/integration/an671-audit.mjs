import assert from 'node:assert/strict';
import { start, digest } from './an469-native.mjs';
import { follow } from './an565-native.mjs';
import { command, bank } from './an662-replay.mjs';
import { publish } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
import results, { cat, prior, physical, evaluate } from './an670.mjs';
const alt = process.argv.includes('--replicate');
const exploratory = process.argv.includes('--paired');
const data = cat(exploratory ? (alt ? '671-alt' : 671) : alt ? 669 : 668),
  old = cat(alt ? 657 : 656),
  wins = [],
  checks = [];
for (const [j, g] of data.entries()) {
  const arm = g.branches.joint;
  const events = arm ? physical(arm) : prior(old[j]).events;
  const passed = events.at(-1)?.pass;
  if (!passed && !arm?.trace.some((e) => e.virtual)) continue;
  const s = await start(g.code, 1, alt ? 'AN623/v1/' : undefined);
  const cache = bank(s);
  const path = events.map((e) => command(s, e));
  const result = await cache.run(path);
  assert.deepEqual(
    result.after,
    events.map((e) => e.after),
  );
  assert.equal(result.pass, !!passed);
  if (passed) wins.push({ code: g.code, length: path.length, after: result.after.at(-1) });
  for (const e of arm?.trace ?? []) {
    if (!e.virtual) continue;
    const path2 = path.toSpliced(e.at, 0, command(s, e));
    const sample = await follow(
      { ...s, commands: path2 },
      Array.from({ length: e.at + 1 }, (_, k) => k),
    );
    const edge = sample.edges[e.at];
    assert.equal(edge.before, e.state);
    const withGesture = await cache.run(path2);
    // Match the predicted amount separately from physical state equality.
    const equal = edge.after === edge.before;
    const common = e.reason === 'common';
    let paired = null;
    if (common) {
      const probe = old[j].tests[0].events[0].i;
      const c = command(s, old[j].tests[0].events[0]);
      if (hash(c.data) !== hash(e.point)) {
        const control = await cache.run([...path.slice(0, e.at), s.commands[probe]]);
        paired = control.after.at(-1) === edge.after;
      }
    }
    checks.push({
      code: g.code,
      at: e.at,
      reason: e.reason,
      expected: e.n,
      actual: edge.n,
      equal,
      paired,
      won: !!passed,
      restored: withGesture.pass,
      length: path2.length,
    });
  }
}
const id = (exploratory ? 'AN672-audit' : 'AN671-audit') + (alt ? '-alt' : '');
publish(id + '.json', {
  digest: exploratory ? evaluate(alt, true).digest : results.series[Number(alt)].digest,
  wins,
  checks,
});
console.log(id, wins.length, checks.length);
