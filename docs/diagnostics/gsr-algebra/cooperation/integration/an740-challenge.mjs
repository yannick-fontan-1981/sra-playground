import assert from 'node:assert/strict';
import { games, start, step, progress, comparable } from './an469-native.mjs';
import { publish, read } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { identity } from '../../../../../src/gsa/response-search.mjs';
import { measure } from '../../../../../src/gsa/concept-measures.mjs';
import { transition, flatten } from '../../../../../src/gsa/goal-conditions.mjs';
import { applies } from '../../../../../src/gsa/victory-concepts.mjs';
import { hash } from './an313-receipts.mjs';
const tasks = [0, 1, 2].flatMap((i) => [
  ...unpack('AN640-' + i).flatMap((t) => t.programs.map(({ path }) => ({ idx: t.idx, level: 1, path }))),
  ...read('AN653-seeds.json').examples.filter((t) => t.idx % 3 === i && t.points.length <= 8),
]);
const original = [0, 1, 2].flatMap((i) => unpack('AN728-' + i));
import { bindings, compete, select } from '../../../../../src/gsa/contact-binding.mjs';
const rebind = process.argv.includes('--rebind');
const results = [];
for (const { witness, rule } of read('AN735.json').validation) {
  if (
    !rule ||
    !read('AN736.json').rules.some(
      (t) => t.qualified && t.fold === rule.fold && hash(t.terms) === hash(rule.terms),
    )
  )
    continue;
  const { idx, level, path, points } = tasks[witness],
    g = games[idx];
  assert.equal(g.split, 'development');
  const s = await start(g.code, level),
    plan = points?.map((data) => ({ id: 6, data })) ?? path.map((i) => s.commands[i]);
  const prefix = plan.slice(0, -1),
    last = plan.at(-1);
  assert.equal(hash(prefix.map(identity)), original[witness].examples[0].route);
  const seen = new Set(original[witness].examples.map((t) => t.route + '/' + t.action));
  const rows = [];
  let calls = 0,
    early = 0;
  async function evaluate(seq, method) {
    const input = seq.slice(0, -1),
      final = seq.at(-1);
    const key = hash(input.map(identity)) + '/' + hash(identity(final));
    if (seen.has(key)) return;
    seen.add(key);
    let d,
      b = s.b;
    const history = [];
    for (const c of input) {
      if (!b.availableActionIds.includes(c.id)) {
        early++;
        return;
      }
      const grid = flatten(b.frame);
      if (!d) {
        const r = await s.run(c);
        b = r.end;
        d = r.d;
      } else b = await step(d, c);
      calls++;
      if (!comparable(s.b, b)) {
        early++;
        return;
      }
      history.push(transition(grid, flatten(b.frame), c, history.at(-1)?.cmd));
    }
    if (!b.availableActionIds.includes(final.id)) {
      early++;
      return;
    }
    const m = measure(flatten(b.frame), history)(final),
      pred = applies(rule, m);
    const view = hash([flatten(b.frame), b.availableActionIds]);
    const votes = rebind ? compete(rule, m, bindings(history, flatten(b.frame), final)) : undefined;
    const end = d ? await step(d, final) : (await s.run(final)).end;
    calls++;
    const pass = progress(s.b, end) && end.levelsCompleted > s.b.levelsCompleted;
    rows.push({
      method,
      key: hash(key),
      pred,
      pass,
      originalView: view === original[witness].examples[0].view,
      ...(rebind ? { votes } : {}),
      values: rule.terms.map((t) => m[t.left]),
    });
  }
  for (const [i, c] of plan.entries())
    if (c.id === 6) {
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const x = c.data.x + dx,
          y = c.data.y + dy;
        if (x >= 0 && x < 64 && y >= 0 && y < 64)
          await evaluate(plan.toSpliced(i, 1, { id: 6, data: { x, y } }), 'neighbor');
      }
    }
  const alternatives = [...new Map([...s.commands, ...plan].map((c) => [identity(c), c])).values()];
  for (const [i, c] of prefix.entries()) {
    for (const q of alternatives) await evaluate(plan.toSpliced(i, 0, q), 'insert');
    for (let j = i + 1; j < prefix.length; j++)
      for (const q of alternatives) {
        if (identity(q) === identity(c) || identity(q) === identity(prefix[j])) continue;
        await evaluate(prefix.map((r, k) => (i === k || j === k ? q : r)).concat(last), 'two');
      }
  }
  if (rebind) {
    for (const t of original[witness].examples) seen.delete(t.route + '/' + t.action);
    const pool = [...s.commands, ...plan];
    const routes = new Map();
    const add = (seq) => routes.set(hash(seq.map(identity)), seq);
    add(prefix);
    for (const [i, c] of prefix.entries()) {
      add(prefix.toSpliced(i, 1));
      const alt =
        pool.find((q) => q.id === c.id && identity(q) !== identity(c)) ??
        pool.find((q) => identity(q) !== identity(c));
      if (alt) add(prefix.toSpliced(i, 1, alt));
      if (i + 1 < prefix.length) {
        add(prefix.toSpliced(i, 2));
        add(prefix.toSpliced(i, 2, prefix[i + 1], c));
      }
    }
    const archived = original[witness].examples;
    const candidates = archived.filter((t) => t.method === 'last' && !t.pass);
    const chosen =
      candidates.find((t) => pool[t.at].id === last.id) ??
      candidates.find((t) => pool[t.at].id <= 4 === last.id <= 4) ??
      candidates[0];
    for (const t of archived) {
      const command = pool.find((c) => hash(identity(c)) === t.action);
      const input = routes.get(t.route);
      await evaluate(input.concat(command), 'archive');
      assert.equal(rows.at(-1).pass, t.pass);
      if (t.method === 'replace') await evaluate(input.concat(pool[chosen.at]), 'archive');
    }
    const selected = select(rows.filter((t) => ['neighbor', 'archive'].includes(t.method)));
    const beforeHold = rows.length;
    for (const [i, c] of plan.entries())
      if (c.id === 6) {
        for (const [dx, dy] of [
          [-1, 1],
          [1, 1],
          [-1, -1],
          [1, -1],
          [2, 0],
          [-2, 0],
          [0, 2],
          [0, -2],
        ]) {
          const x = c.data.x + dx,
            y = c.data.y + dy;
          if (x >= 0 && x < 64 && y >= 0 && y < 64)
            await evaluate(plan.toSpliced(i, 1, { id: 6, data: { x, y } }), 'new');
        }
      }
    for (let k = 2; k <= 16; k *= 2)
      for (const [dx, dy] of [
        [0, k],
        [k, 0],
        [-k, 0],
        [0, -k],
      ]) {
        if (last.id !== 6) continue;
        const x = last.data.x + dx,
          y = last.data.y + dy;
        if (x >= 0 && y >= 0 && x < 64 && y < 64)
          await evaluate(prefix.concat({ id: 6, data: { x, y } }), 'new');
      }
    const after = rows.slice(beforeHold);
    const testing = selected.errors.map(({ name }) => ({
      name,
      fp: after.filter((t) => t.votes[name] && !t.pass).length,
      fn: after.filter((t) => !t.votes[name] && t.pass).length,
    }));
    results.push({ witness, code: g.code, level, calls, early, selected, testing, rows });
    console.log(selected.name, after.length, after.filter((t) => t.pass).length, JSON.stringify(testing));
    continue;
  }
  results.push({ witness, code: g.code, level, calls, early, rows });
  console.log(
    witness,
    rows.length,
    calls,
    early,
    rows.filter((r) => r.pass && !r.pred).length,
    rows.filter((r) => !r.pass && r.pred).length,
  );
}
publish(rebind ? 'AN740-rebind.json' : 'AN740-challenge.json', results);
