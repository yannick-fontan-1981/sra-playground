import assert from 'node:assert/strict';
import { games, start, step, comparable, progress } from './an469-native.mjs';
import { read, publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { hash } from './an313-receipts.mjs';
import { describe, transition, flatten } from '../../../../../src/gsa/goal-conditions.mjs';
import { identity } from '../../../../../src/gsa/response-search.mjs';
const shard = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const tasks = [
  ...unpack('AN640-' + shard).flatMap((t) => t.programs.map(({ path }) => ({ idx: t.idx, level: 1, path }))),
  ...read('AN653-seeds.json').examples.filter((t) => t.idx % 3 === shard && t.points.length <= 8),
];
import { relations } from '../../../../../src/gsa/relative-context.mjs';
import { measure } from '../../../../../src/gsa/concept-measures.mjs';
const concepts = process.argv.includes('--concepts');
const enrich = concepts || process.argv.includes('--relations');
const contrast = enrich || process.argv.includes('--contrast');
const data = [];
for (const { idx, level, path, points } of tasks) {
  const { code, split, fold } = games[idx];
  assert.equal(split, 'development');
  const s = await start(code, level);
  const plan = points?.map((data) => ({ id: 6, data })) ?? path.map((i) => s.commands[i]);
  const final = plan.at(-1),
    prefix = plan.slice(0, -1);
  let calls = 0;
  const seen = new Set(),
    examples = [];
  async function run(sequence, method, at, command = final) {
    const key = hash([...sequence, command].map(identity));
    if (seen.has(key)) return;
    seen.add(key);
    let b = s.b,
      d;
    const evidence = [];
    for (const c of sequence) {
      if (!comparable(s.b, b) || !b.availableActionIds.includes(c.id)) return;
      const grid = flatten(b.frame);
      if (!d) {
        const t = await s.run(c);
        b = t.end;
        d = t.d;
      } else b = await step(d, c);
      calls++;
      if (!comparable(s.b, b)) return;
      evidence.push(transition(grid, flatten(b.frame), c, evidence.at(-1)?.cmd));
    }
    if (!b.availableActionIds.includes(command.id)) return;
    const facts = describe(flatten(b.frame), b.availableActionIds, evidence)(command);
    if (concepts) facts.measures = measure(flatten(b.frame), evidence)(command);
    if (enrich) facts.relations = relations(flatten(b.frame), evidence, command);
    const view = contrast ? hash([flatten(b.frame), b.availableActionIds]) : undefined;
    const end = d ? await step(d, command) : (await s.run(command)).end;
    calls++;
    const pass = progress(s.b, end) && end.levelsCompleted > s.b.levelsCompleted;
    if (contrast)
      Object.assign(facts, {
        view,
        action: hash(identity(command)),
        trace: evidence.map((t) => [t.role, t.effect]),
        route: hash(sequence.map(identity)),
      });
    examples.push({ method, at, pass, ...facts });
  }
  await run(prefix, 'reference', -1);
  assert.ok(examples[0]?.pass, code);
  const pool = [...s.commands, ...plan];
  for (const [i, c] of prefix.entries()) {
    await run(prefix.toSpliced(i, 1), 'remove', i);
    const alt =
      pool.find((q) => q.id === c.id && identity(q) !== identity(c)) ??
      pool.find((q) => identity(q) !== identity(c));
    if (alt) await run(prefix.toSpliced(i, 1, alt), 'replace', i);
  }
  // Hold out changes in ordering and double removals. Deduplicate by
  // actual command sequence, even when two edits have the same result.
  for (let i = 0; i + 1 < prefix.length; i++) {
    await run(prefix.toSpliced(i, 2, prefix[i + 1], prefix[i]), 'swap', i);
    await run(prefix.toSpliced(i, 2), 'pair', i);
  }
  if (contrast)
    for (const [j, c] of pool.entries()) if (identity(c) !== identity(final)) await run(prefix, 'last', j, c);
  data.push({
    idx,
    level,
    fold,
    split,
    source: points ? 'AN653' : 'AN640',
    calls,
    interrupted: seen.size - examples.length,
    examples,
  });
}
const id = (concepts ? 'AN728-' : enrich ? 'AN725-' : contrast ? 'AN717-' : 'AN698-') + shard;
publish(id + '.json', { digest: store(id, data), programs: data.length });
console.log(
  id,
  data.length,
  data.reduce((s, t) => s + t.calls, 0),
);
