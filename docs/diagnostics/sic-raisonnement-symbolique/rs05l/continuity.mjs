// Validate the executed ticket order on a fresh public session, including
// all intermediate frames. Inspect physical transitions only after decisions.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import {
  DuoPuzzleSession,
  compileLevel,
  initialState,
  stepDetailed,
} from '../../../../experiments/sinking-star-ss11/src/core.ts';
import { SS11_LEVELS } from '../../../../experiments/sinking-star-ss11/src/levels.ts';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
function recorded() {
  const read = (name) => JSON.parse(readFileSync(new URL(name, import.meta.url)));
  const receipt = read('continuity.json'),
    table = read('levels.json');
  assert.equal(receipt.revision, table.revision);
  return {
    revision: receipt.revision,
    levels: table.rows.find((g) => g.code === 'SS11').levels,
    maintenance: { tickets: receipt.tickets, cases: [receipt.trace], returns: receipt.returns },
  };
}
const r = process.argv[2] ? JSON.parse(readFileSync(process.argv[2])) : recorded();
const { tickets, cases, returns } = r.maintenance;
const trace = cases[0];
const history = tickets.filter((t) => t.level <= 7),
  local = history.filter((t) => t.level === 7);
assert.equal(history.length, 258);
assert.equal(local.length, 44);
assert.equal(cases.length, 1);
const dispatch = new DuoPuzzleSession(SS11_LEVELS);
let board = dispatch.observe();
const stamp = createHash('sha256');
let continuations = 0;
const series = [],
  physical = [];
const world = compileLevel(SS11_LEVELS[6]);
let state = initialState(world),
  previous = [];
let ref;
for (const [i, ticket] of history.entries()) {
  const {
    ref: before,
    action: { id, data },
    i: index,
    level,
  } = ticket;
  assert.equal(board.level, level);
  assert.ok(before.endsWith(':frame:' + (await publicFrameHash(board.frame))));
  if (index) {
    assert.equal(ticket.plan, history[i - 1].plan);
    assert.equal(ticket.i, history[i - 1].i + 1);
  }
  board = dispatch.action(id, data);
  stamp.update(
    JSON.stringify([
      ticket.action,
      board.frame,
      board.frames,
      board.state,
      board.level,
      board.levelsCompleted,
    ]) + '\n',
  );
  if (board.levelsCompleted === level) assert.equal(stamp.copy().digest('hex'), r.levels[level - 1].trace);
  if (level !== 7) continue;
  const n = i - 213;
  if (index) {
    continuations++;
    series[series.length - 1]++;
  } else series.push(1);
  const { state: next, phases } = stepDetailed(world, state, id, data);
  assert.ok(!next.failed);
  const pushes = phases.filter((p) => p.kind === 'push').flatMap((p) => p.moves);
  for (const m of pushes) {
    if (
      index &&
      ['mirror', 'stone'].includes(m.actor) &&
      previous.some((p) => p.actor === m.actor && p.to.x === m.from.x && p.to.y === m.from.y)
    )
      physical.push({ kind: m.actor + ' push', first: n - 1, last: n });
  }
  if (next.supports.length > state.supports.length) physical.push({ kind: 'support', step: n });
  if (phases.some((p) => p.kind === 'reflect'))
    physical.push({ kind: 'reflection', first: n - index, last: n });
  if (n === 30) {
    const at = (p) => p.x + 64 * p.y;
    assert.ok(state.heroes.some((x) => at(x.at) === Number(trace.reading.condition.split('@')[1])));
    assert.ok(next.stones.some((x) => at(x) === Number(trace.reading.condition.split('@')[1])));
    assert.deepEqual(state.gateClosed, next.gateClosed);
  }
  state = next;
  previous = pushes;
  ref = await publicFrameHash(board.frame);
  const ret = returns.find((e) => e.before === before);
  if (ret) {
    assert.equal(ret.action, 'ACTION' + id);
    assert.ok(ret.after.endsWith(':frame:' + ref));
  }
}
assert.ok(state.complete && board.levelsCompleted === 7);
assert.equal(ref, '7b746ffc6129d61b');
assert.equal(continuations, 29);
assert.deepEqual(
  physical.filter((e) => e.kind === 'support').map((e) => e.step),
  [6, 15, 33, 37],
);
const before = (i) => local[i - 1].ref;
assert.equal(trace.takeover.after, before(31));
assert.ok(trace.takeover.gates.every((g) => g === true));
assert.equal(trace.assessment.at, before(34));
assert.equal(trace.return.commandSource, before(37));
assert.equal(trace.return.after, before(38));
assert.equal(trace.return.result, 'confirmed');
for (const key of ['sol', 'liaison', 'échange', 'reflet', 'acteurs'])
  assert.ok(
    history.slice(0, 214).some((t) => t.ref === trace.preuve[key]),
    key,
  );
assert.deepEqual(
  trace.policies.map((p) => p.name),
  ['direct', 'complete', 'withoutRelation', 'withoutJudgment', 'unrelated'],
);
assert.deepEqual(
  trace.policies.map((p) => p.decision),
  ['free', 'release', 'unresolved', 'unresolved', 'release'],
);
for (const policy of trace.policies) {
  assert.deepEqual(policy.commands, trace.policies[0].commands);
  assert.deepEqual(
    policy.commands.map((pair) => pair[1]),
    local.slice(trace.cost).map((t) => 'ACTION' + t.action.id),
  );
}
assert.deepEqual(
  trace.prefix.map((t) => t[1]),
  local
    .slice(0, trace.cost)
    .filter((t) => t.action.id !== 6)
    .map((t) => 'ACTION' + t.action.id),
);
console.log(
  JSON.stringify(
    {
      revision: r.revision,
      ref,
      levels: board.levelsCompleted,
      steps: history.length,
      continuations,
      series,
      physical,
      trace,
      returns,
      tickets: history,
    },
    null,
    2,
  ),
);
