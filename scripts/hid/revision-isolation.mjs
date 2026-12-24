// Score a supplementary, restricted pilot in a second process. The parent
// receives a list of names and budgets. No trace or reference play is an input.
import { createHash } from 'node:crypto';
import { fork } from 'node:child_process';
import { once } from 'node:events';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { dispatcher } from './native.mjs';
const observer = new URL('./revision-observer.mjs', import.meta.url);
const hash = (x) =>
  createHash('sha256')
    .update(typeof x === 'string' ? x : JSON.stringify(x))
    .digest('hex');
const view = ({ frame, level, levelsCompleted, state, availableActionIds }) => ({
  frame,
  level,
  levelsCompleted,
  state,
  availableActionIds,
});
const read = (path) => JSON.parse(readFileSync(path, 'utf8'));
const [manifest, out, variant] = process.argv.slice(2);
const sourceFiles = [new URL(import.meta.url), observer];
const signature = (loaded) =>
  Object.fromEntries(
    [...sourceFiles, ...loaded.map((p) => new URL('../../src/' + p, import.meta.url))].map((f) => [
      f.href.split('/').slice(-3).join('/'),
      hash(readFileSync(f, 'utf8').replaceAll('\r\n', '\n')),
    ]),
  );
if (manifest === 'prepare') {
  const games = read('docs/hid/HID-13/axes/results.json').games;
  const set = games.map(({ code, budgets }) => ({ code, budgets }));
  writeFileSync(out, JSON.stringify(set) + '\n');
  process.exit(0);
}
assert(['base', 'full'].includes(variant));
async function run({ code, budgets }) {
  const started = Date.now();
  const seed = parseInt(hash('I1/' + code).slice(0, 8), 16);
  const raw = dispatcher(seed);
  const child = fork(observer, [variant], { execArgv: [], env: { SystemRoot: process.env.SystemRoot } });
  const exit = once(child, 'exit');
  const receive = async () => {
    const result = await Promise.race([once(child, 'message'), exit]);
    const [msg] = result;
    assert(typeof msg === 'object' && msg, 'Aborted pilot');
    return msg;
  };
  try {
    const initial = await receive();
    assert.equal(initial.type, 'ready');
    assert.equal(initial.variant, variant);
    let b = await raw.send({ type: 'load', code, level: 1 });
    assert.equal(b.level, 1);
    assert.equal(b.levelsCompleted, 0);
    assert.equal(b.levelCount, budgets.length);
    const opening = hash(view(b)),
      steps = [],
      rules = [],
      outcomes = [];
    let left = budgets[0],
      credit = false;
    for (;;) {
      const next = receive();
      child.send({ rows: b.frame, allowed: b.availableActionIds, left, credit });
      const msg = await next;
      if (steps.length) {
        assert.equal(credit, ['credit', 'unexpected-credit'].includes(msg.outcome));
        outcomes.push(msg.outcome);
      }
      if (msg.type !== 'act') {
        assert.equal(msg.type, left ? 'abstain' : 'end');
        assert.deepEqual(msg.loaded, initial.loaded);
        assert.deepEqual(msg.ablated, initial.ablated);
        assert.equal((await exit)[0], 0);
        assert.equal(b.state === 'WIN', b.levelsCompleted === budgets.length);
        return {
          code,
          seed,
          variant,
          started,
          ended: Date.now(),
          budgets,
          opening,
          state: b.state,
          won: b.levelsCompleted,
          reason: msg.type,
          steps,
          rules,
          outcomes,
          hash: hash(steps),
          node: process.version,
          files: signature(msg.loaded),
          ablated: msg.ablated,
        };
      }
      assert(left > 0);
      assert.equal(b.state, 'NOT_FINISHED');
      const action = Number(msg.action.action_ref.slice(6));
      assert(b.availableActionIds.includes(action));
      const point = action === 6 ? msg.action.data : undefined;
      if (point) for (const v of [point.x, point.y]) assert(Number.isInteger(v) && v >= 0 && v < 64);
      const old = b;
      b = await raw.send({ type: 'action', actionId: action, ...(action === 6 ? { data: point } : {}) });
      rules.push(msg.rule);
      steps.push({
        level: old.level,
        action,
        point,
        changed: hash(old.frame) !== hash(b.frame),
        after: hash(view(b)),
      });
      credit = b.levelsCompleted > old.levelsCompleted;
      assert.equal(b.levelsCompleted, old.levelsCompleted + Number(credit));
      left = b.state !== 'NOT_FINISHED' ? 0 : credit ? budgets[b.levelsCompleted] : left - 1;
    }
  } finally {
    if (child.connected) child.kill();
    raw.close();
  }
}
mkdirSync(out, { recursive: true });
const games = read(manifest);
assert.equal(games.length, new Set(games.map((g) => g.code)).size);
assert.equal(games.length, 137);
for (const g of games) {
  assert.deepEqual(Object.keys(g).sort(), ['budgets', 'code']);
  assert(/^[A-Z0-9]{4}$/.test(g.code));
  const result = await run(g);
  const receipt = { result, sha256: hash(result) };
  writeFileSync(join(out, g.code + '.json.gz'), gzipSync(JSON.stringify(receipt), { level: 9 }));
  console.log(g.code, result.won, result.state, result.reason, result.steps.length, result.hash.slice(0, 9));
}
