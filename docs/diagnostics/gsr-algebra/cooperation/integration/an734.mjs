import assert from 'node:assert/strict';
import { games, start, step, comparable, progress } from './an469-native.mjs';
import { read, publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { measure } from '../../../../../src/gsa/concept-measures.mjs';
import { identity } from '../../../../../src/gsa/response-search.mjs';
import { transition, flatten } from '../../../../../src/gsa/goal-conditions.mjs';
import { hash } from './an313-receipts.mjs';
const i = Number(process.argv.find((t) => t.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(i));
const data = [];
const old = unpack('AN728-' + i);
const tasks = [
  ...unpack('AN640-' + i).flatMap((t) => t.programs.map(({ path }) => ({ idx: t.idx, level: 1, path }))),
  ...read('AN653-seeds.json').examples.filter((t) => t.idx % 3 === i && t.points.length <= 8),
];
assert.equal(old.length, tasks.length);
for (const [j, { idx, level, path, points }] of tasks.entries()) {
  const { code, split, fold } = games[idx],
    ref = old[j];
  assert.ok(split === 'development' && fold === ref.fold && idx === ref.idx);
  const s = await start(code, level);
  const plan = points?.map((data) => ({ id: 6, data })) ?? path.map((k) => s.commands[k]);
  const prefix = plan.slice(0, -1),
    a = plan.at(-1),
    pool = [...s.commands, ...plan];
  const candidates = ref.examples.filter((t) => t.method === 'last' && !t.pass);
  const chosen =
    candidates.find((t) => pool[t.at].id === a.id) ??
    candidates.find((t) => pool[t.at].id <= 4 === a.id <= 4) ??
    candidates[0];
  const b = pool[chosen.at];
  let calls = 0;
  async function run(seq, c, record) {
    let board = s.b,
      d;
    const history = [];
    for (const cmd of seq) {
      const grid = flatten(board.frame);
      if (!d) {
        const t = await s.run(cmd);
        board = t.end;
        d = t.d;
      } else board = await step(d, cmd);
      calls++;
      assert.ok(comparable(s.b, board));
      history.push(transition(grid, flatten(board.frame), cmd, history.at(-1)?.cmd));
    }
    if (!board.availableActionIds.includes(c.id)) {
      assert.ok(!record);
      return null;
    }
    const grid = flatten(board.frame);
    const m = measure(grid, history)(c);
    const view = hash([grid, board.availableActionIds]);
    const end = d ? await step(d, c) : (await s.run(c)).end;
    calls++;
    const pass = progress(s.b, end) && end.levelsCompleted > s.b.levelsCompleted;
    const next = flatten(end.frame);
    if (record) {
      assert.equal(record.route, hash(seq.map(identity)));
      assert.equal(record.action, hash(identity(c)));
      assert.equal(record.view, view);
      assert.equal(record.pass, pass);
      // JSON receipts canonicalize a signed zero in the dot product.
      assert.deepEqual(record.measures, JSON.parse(JSON.stringify(m)));
    }
    return { view, m, pass, changed: grid !== next, after: hash(next) };
  }
  const first = await run(prefix, a, ref.examples[0]),
    other = await run(prefix, b, chosen);
  assert.equal(first.view, other.view);
  const edits = [];
  for (const t of ref.examples.filter((t) => t.method === 'replace')) {
    const c = prefix[t.at];
    const alt =
      pool.find((q) => q.id === c.id && identity(q) !== identity(c)) ??
      pool.find((q) => identity(q) !== identity(c));
    const modified = prefix.toSpliced(t.at, 1, alt);
    const keep = await run(modified, a, t),
      cross = await run(modified, b);
    if (cross) assert.equal(keep.view, cross.view);
    edits.push({ at: t.at, keep, cross });
  }
  data.push({ idx, level, fold, first, other, edits, calls });
}
const id = 'AN734-' + i;
publish(id + '.json', { digest: store(id, data), programs: data.length });
console.log(
  id,
  data.length,
  data.reduce((n, r) => n + r.calls, 0),
);
