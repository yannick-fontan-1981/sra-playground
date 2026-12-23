import { start, games, step, digest, progress, comparable } from './an469-native.mjs';
import { publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { hash } from './an313-receipts.mjs';
import { response } from '../../../../../src/gsa/causal-sensor.mjs';
import { nominate, agrees } from '../../../../../src/gsa/cold-analogy.mjs';
import assert from 'node:assert/strict';
// Independent, out-of-budget audit. No responses are returned to the policy.
const shard = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const sources = [0, 1, 2].flatMap((j) => unpack('AN614-' + j)),
  records = [];
for (const [j, g] of games.entries()) {
  if (j % 3 !== shard) continue;
  const s = await start(g.code, 1),
    p = nominate(sources, g.fold, s.b.frame, s.commands);
  if (!p) continue;
  async function test(seq) {
    let b = s.b,
      d;
    const events = [];
    for (const [k, i] of seq.entries()) {
      const state = digest(b),
        cmd = s.commands[i],
        before = b.frame;
      if (!b.availableActionIds.includes(cmd.id)) break;
      if (!d) {
        const first = await s.run(cmd);
        d = first.d;
        b = first.end;
      } else b = await step(d, cmd);
      const valid = comparable(s.b, b),
        pass = progress(s.b, b);
      const effect = valid ? response(before, b.frame) : null;
      const match = effect && k > p.j && p.expected[k] ? agrees(p.expected[k], effect) : null;
      events.push({ i, state, after: digest(b), effect, pass, match });
      if (!valid || pass) break;
    }
    return { events, pass: !!events.at(-1)?.pass };
  }
  const a = await test(p.seq),
    b = await test(p.seq.with(p.j, p.other));
  assert.deepEqual(a.events.slice(0, p.j), b.events.slice(0, p.j));
  if (a.events[p.j] && b.events[p.j]) assert.equal(a.events[p.j].state, b.events[p.j].state);
  records.push({ code: g.code, seal: hash(p), j: p.j, a, b });
}
const id = 'AN621-' + shard;
publish(id + '.json', { digest: store(id, records), games: records.length });
console.log(
  id,
  records.length,
  records.filter((r) => r.a.pass).length,
  records.filter((r) => r.b.pass).length,
);
