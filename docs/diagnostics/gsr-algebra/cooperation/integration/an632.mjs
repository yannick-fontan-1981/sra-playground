import assert from 'node:assert/strict';
import { start, games, digest, comparable, progress, step } from './an469-native.mjs';
import { hash } from './an313-receipts.mjs';
import { publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { selectChain } from '../../../../../src/gsa/functional-chain.mjs';
import { measure, mediation, verify, locate, boxHit } from '../../../../../src/gsa/functional-effects.mjs';
import { challenge } from '../../../../../src/gsa/causal-sensor.mjs';
const shard = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const sources = [0, 1, 2].flatMap((j) => unpack('AN628-' + j)),
  data = [];
for (const [idx, { code, fold }] of games.entries()) {
  if (idx % 3 !== shard) continue;
  const s = await start(code, 1);
  for (const mode of ['role', 'chain']) {
    const p = selectChain(sources, fold, s.b.frame, s.commands, mode);
    if (!p) continue;
    async function branch(path, omit = false) {
      const events = [];
      let b = s.b,
        d,
        previous = null;
      for (const [k, i] of path.entries()) {
        const before = b.frame,
          c = s.commands[i],
          state = digest(b);
        if (!b.availableActionIds.includes(c.id)) break;
        const j = k - p.j - 1;
        const box = !omit && j >= 0 ? locate(previous, before, p.predictions[j]?.role) : null;
        if (!d) {
          const launch = await s.run(c);
          d = launch.d;
          b = launch.end;
        } else b = await step(d, c);
        const valid = comparable(s.b, b);
        events.push({
          i,
          state,
          after: digest(b),
          pass: progress(s.b, b),
          box,
          measure: valid && k >= p.j ? measure(previous, before, b.frame) : null,
        });
        if (!valid) break;
        previous = before;
      }
      return { events, pass: !!events.at(-1)?.pass };
    }
    const main = await branch(p.seq),
      alt = await branch(p.seq.with(p.j, p.other)),
      without = await branch(p.seq.toSpliced(p.j, 1), true);
    for (const branch of [alt, without]) {
      assert.deepEqual(main.events.slice(0, p.j), branch.events.slice(0, p.j));
      if (main.events[p.j] && branch.events[p.j])
        assert.equal(main.events[p.j].state, branch.events[p.j].state);
    }
    const links = p.predictions.map(({ stable }, k) => {
      const at = p.j + 1 + k,
        a = main.events[at],
        b = alt.events[at],
        c = without.events[at - 1];
      const actual = mediation(a?.measure, b?.measure, c?.measure);
      return {
        eligible: !!(a?.measure && b?.measure && c?.measure),
        hit: boxHit(a?.box, a?.measure),
        pair: verify(stable, a?.measure, b?.measure).verdict,
        mode: actual?.mode,
        matched: !!actual && challenge(stable, actual.stable).verdict === 'supported',
      };
    });
    let duration = 0;
    for (const e of links) {
      if (!e.matched) break;
      duration++;
    }
    data.push({ code, mode, seal: hash(p), main, alt, without, links, duration });
  }
}
const id = 'AN632-' + shard;
publish(id + '.json', { digest: store(id, data), pairs: data.length });
console.log(id, data.length, data.filter((g) => g.duration).length, data.filter((g) => g.main.pass).length);
