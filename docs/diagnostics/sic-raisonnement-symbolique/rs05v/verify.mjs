import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
const src = process.argv[2];
const read = (f) => JSON.parse(readFileSync(f));
const base = read(new URL('../rs05o/receipts.json', import.meta.url)).runs.filter((r) => r.label === 'joint');
function compact(prior) {
  const code = prior.code;
  const r = read(src + '/confirm/' + code + '-observe.json');
  assert.equal(r.revision, '7c4173f1b7c32e4a22a112db024426698ba1d466');
  assert.equal(r.cap, 240);
  assert.equal(r.workers, 1);
  assert.ok(r.credit >= prior.credit + 1);
  for (const [i, l] of prior.levels.slice(0, prior.credit).entries()) {
    for (const k of ['actions', 'trace', 'tickets', 'reset', 'undo']) assert.equal(r.levels[i][k], l[k]);
  }
  const orders = [];
  for (const [j, d] of r.experiment.decisions.entries()) {
    if (d.level > prior.credit + 1) break;
    const t = r.maintenance.tickets[j];
    assert.deepEqual([t.level, t.ref, t.i, t.plan, t.action], [d.level, d.ref, d.index, d.plan, d.action]);
    assert.ok(d.digest);
    const order = [d.ref, d.action, d.index, d.credit];
    if (j < prior.executed.length) assert.deepEqual(order, prior.executed[j]);
    else orders.push(order);
  }
  const before = read(src + '/../O/joint/' + code + '-observe.json');
  const old = before.experiment.decisions[prior.executed.length];
  const first = r.experiment.decisions[prior.executed.length];
  assert.equal(old.ref, first.ref);
  assert.notDeepEqual(old.action, first.action);
  const delta = {
    at: prior.executed.length + 1,
    old: old.action,
    new: first.action,
    oldStrategy: old.strategy,
    choice: first.strategy,
    ref: first.ref,
  };
  const episode = r.experiment.reuse.episodes.find((e) => e.at === orders[0][0]);
  const controls = ['flip', 'hide', 'straight', ...(code === 'SS15' ? ['NoCargoTransfer'] : [])].map((m) =>
    read(src + '/' + code + '-' + m + '.json'),
  );
  const result = {
    code,
    revision: r.revision,
    cap: r.cap,
    credit: r.credit,
    reason: r.reason,
    levels: r.levels,
    peakKiB: r.peakKiB,
    delta,
    orders,
    episode,
    controls,
  };
  if (code === 'SS15') {
    const failure = read(src + '/cross/SS15-observe.json');
    const first = failure.experiment.reuse.episodes.at(-1);
    assert.equal(first.stop, 'aperture');
    assert.equal(failure.credit, prior.credit);
    const step = first.executed.at(-1);
    const current = episode.executed[step.index];
    assert.equal(step.before, current.before);
    assert.equal(step.after, current.after);
    assert.equal(current.result, 'match');
    result.previous = { revision: failure.revision, credit: failure.credit, levels: failure.levels, step };
  }
  return result;
}
const rows = src ? base.map(compact) : read(new URL('receipts.json', import.meta.url));
for (const r of rows) {
  const { code, orders, episode: e } = r;
  const prior = base.find((b) => b.code === code);
  const { DuoPuzzleSession, compileLevel, initialState, stepDetailed } = await import(
    '../../../../experiments/sinking-star-' + code.toLowerCase() + '/src/core.ts'
  );
  const spec = (
    await import('../../../../experiments/sinking-star-' + code.toLowerCase() + '/src/levels.ts')
  )[code + '_LEVELS'];
  const game = new DuoPuzzleSession(spec),
    world = compileLevel(spec[prior.credit]),
    hash = createHash('sha256');
  let state = initialState(world),
    board = game.observe();
  const contacts = [],
    series = [];
  for (const [i, [ref, action, index, credit]] of [...prior.executed, ...orders].entries()) {
    const n = i - prior.executed.length,
      level = board.level;
    assert.ok(ref.endsWith(':frame:' + (await publicFrameHash(board.frame))));
    board = game.action(action.id, action.data);
    assert.equal(credit, board.levelsCompleted === level);
    hash.update(
      JSON.stringify([action, board.frame, board.frames, board.state, board.level, board.levelsCompleted]) +
        '\n',
    );
    if (credit) assert.equal(hash.copy().digest('hex'), r.levels[level - 1].trace);
    if (n < 0) continue;
    const t = e.executed[n];
    assert.equal(t.before, ref);
    assert.equal(t.action.action_ref, 'ACTION' + action.id);
    assert.ok(t.after.endsWith(':frame:' + (await publicFrameHash(board.frame))));
    assert.equal(t.result, credit ? 'credit' : 'match');
    if (index === 0) series.push(1);
    else {
      assert.equal(index, series.at(-1));
      series[series.length - 1]++;
    }
    const result = stepDetailed(world, state, action.id, action.data);
    assert.ok(!result.state.failed);
    for (const phase of result.phases)
      if (phase.moves.length > 1 || phase.kind === 'gate')
        contacts.push({ n: n + 1, kind: phase.kind, actors: phase.moves.map((m) => m.actor), index });
    state = result.state;
  }
  assert.equal(board.levelsCompleted, prior.credit + 1);
  assert.equal(e.stop, 'credit');
  assert.equal(e.executed.length, orders.length);
  assert.equal(orders.length, code === 'SS13' ? 31 : 49);
  assert.ok(series.every((n) => n >= 1 && n <= 16));
  for (const p of e.plans) {
    assert.equal(p.ref, orders[p.start][0]);
    assert.ok(p.count > 0 && p.count <= 16);
    for (let j = 0; j < p.count; j++) assert.equal(orders[p.start + j][2], j);
  }
  for (const ref of e.roles)
    assert.ok(
      prior.executed.some(
        ([t], i) => ref.before === t && ref.after === (prior.executed[i + 1]?.[0] ?? orders[0][0]),
      ),
    );
  assert.deepEqual(e.extension.expected, [1]);
  const check = e.extension.observed[0];
  assert.equal(check.result, 'match');
  assert.equal(check.before, orders[1][0]);
  assert.equal(check.after, orders[2][0]);
  assert.equal(e.plans.find((p) => p.start === 1).count, 1);
  const next = e.plans.find((p) => p.start === 2);
  assert.ok(next.refs.includes(check.before) && next.refs.includes(check.after));
  if (code === 'SS15') {
    assert.equal(e.extension.proofs[0].id, 'C20');
    assert.ok(e.extension.proofs[0].sources.flat().every((ref) => e.roles.some((t) => t.after === ref)));
    assert.ok(contacts.some((c) => c.n === 2 && c.kind === 'swap' && c.actors.includes('stone')));
  } else assert.equal(e.extension.frames.length, 1);
  assert.ok(r.controls.every((t) => t.prior === prior.credit && t.prefix === prior.executed.length));
  const [flip, hide, straight, cut] = r.controls;
  assert.equal(flip.credit, board.levelsCompleted);
  assert.equal(flip.steps, orders.length);
  assert.equal(hide.credit, prior.credit);
  assert.equal(hide.steps, 2);
  assert.equal(hide.last.matched, false);
  assert.equal(straight.credit, code === 'SS13' ? board.levelsCompleted : prior.credit);
  if (cut) assert.equal(cut.steps, 0);
  if (src) {
    r.contacts = contacts;
    r.series = series;
  } else assert.deepEqual([r.contacts, r.series], [contacts, series]);
}
if (src) console.log(JSON.stringify(rows));
else
  console.log(
    rows.map((r) => [
      r.code,
      r.credit,
      r.levels.map((l) => l.actions),
      r.series.length,
      r.orders.length - r.series.length,
    ]),
  );
