// Select all directly dispatchable backends in frozen prefix-length order.
// Isolated judge arms, one load and forward actions only in each arm.
import { loadLegacy } from './an-legacy.mjs';
import { createGameDispatcher } from '../../../../../src/runtime/native-game-dispatcher.ts';
import { InquiryMap } from '../../../../../src/gsa/inquiry-map.mjs';
import { read, publish } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
import assert from 'node:assert/strict';
// Same per-game seed hook as an-replay.mjs. The dispatcher is the only consumer.
import { registerHooks } from 'node:module';
import { createHash } from 'node:crypto';
let seed;
registerHooks({
  load(url, context, next) {
    const source = next(url, context);
    if (url.includes('/src/games/') && url.endsWith('/backend.ts'))
      source.source = String(source.source).replace(
        'const seed = crypto.getRandomValues(new Uint32Array(1))[0]!;',
        'const seed = ' + seed + ';',
      );
    return source;
  },
});
const out = [],
  excluded = [];
const packet = (b) => [b.frame, b.frames, b.level, b.levelsCompleted, b.state, b.availableActionIds];
async function run(spec, inquire) {
  const { code, prefix, start, goal } = spec;
  const backend = createGameDispatcher(loadLegacy);
  let b = await backend.dispatch({ type: 'load', code, level: 1 });
  const map = new InquiryMap();
  const act = async (c) => {
    assert.ok(b.availableActionIds.includes(c.id));
    const from = hash(b.frame);
    b = await backend.dispatch({ type: 'action', actionId: c.id, data: c.data });
    const to = hash(b.frame);
    map.record(from, c, to);
    return { command: c, to, credit: b.levelsCompleted };
  };
  for (const [j, c] of prefix.entries()) {
    if (j < start) b = await backend.dispatch({ type: 'action', actionId: c.id, data: c.data });
    else await act(c);
  }
  if (hash(packet(b)) !== spec.digest) throw Error('prefix mismatch');
  const current = hash(b.frame);
  const plan = map.choose(current, goal, 4, { inquire });
  assert.deepEqual(plan.direct, spec.plan.direct);
  const log = [],
    credit = b.levelsCompleted;
  let path = plan.direct,
    verdict,
    reason;
  if (inquire) {
    assert.deepEqual(plan, spec.plan);
    const result = await act(plan.probe.action);
    log.push(result);
    verdict = map.after(plan, result.to, goal, 3);
    path = verdict.path;
    if (!path) reason = 'no safe continuation';
  }
  for (const edge of path ?? []) {
    if (
      b.levelsCompleted !== credit ||
      b.state !== 'NOT_FINISHED' ||
      !b.availableActionIds.includes(edge.action.id)
    ) {
      reason = 'interrupted';
      break;
    }
    const r = await act(edge.action);
    log.push(r);
    if (r.to !== edge.to) {
      reason = 'unexpected outcome, stop';
      break;
    }
  }
  return {
    start: current,
    log,
    reached: hash(b.frame) === goal,
    credit: b.levelsCompleted - credit,
    margin: 4 - log.length,
    surprise: verdict?.surprise,
    reason,
  };
}
for (const s of read('AN339.json').choices) {
  seed = parseInt(
    createHash('sha256')
      .update('I1/' + s.code)
      .digest('hex')
      .slice(0, 8),
    16,
  );
  try {
    const direct = await run(s, false),
      active = await run(s, true);
    assert.equal(direct.start, active.start);
    out.push({ code: s.code, i: s.i, goal: s.goal, direct, active });
  } catch (e) {
    if (!['prefix mismatch'].includes(e.message)) throw e;
    excluded.push({ code: s.code, reason: e.message });
  }
}
assert.ok(out.length);
publish('AN342.json', { out, excluded });
console.log(
  out.map((o) => [o.code, o.direct.reached, o.active.reached, o.active.log.length]),
  excluded.length,
);
