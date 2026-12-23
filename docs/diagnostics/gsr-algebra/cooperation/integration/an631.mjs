import { games } from './an469-native.mjs';
import { publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { hash } from './an313-receipts.mjs';
import { ColdPolicy } from '../../../../../src/gsa/cold-analogy.mjs';
import { selectChain, probe, inspectPair, continuation } from '../../../../../src/gsa/functional-chain.mjs';
import { world, copyAgent } from './an630-world.mjs';
import assert from 'node:assert/strict';
const shard = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const mode = process.argv.includes('--role') ? 'role' : 'chain';
const sources = [0, 1, 2].flatMap((j) => unpack('AN628-' + j)),
  data = [];
for (const [j, { code, fold, split }] of games.entries()) {
  if (j % 3 !== shard) continue;
  const s = await world(code);
  const p = selectChain(sources, fold, s.b.frame, s.commands, mode),
    seal = hash(p);
  if (p) assert.notEqual(p.fold, fold);
  const agent = new ColdPolicy(s.commands),
    tests = [];
  for (let t = 0; t < 2 && !tests.at(-1)?.pass; t++) tests.push(await s.trial(agent, probe(p, t), p));
  const v = inspectPair(p, tests[0].events, tests[1]?.events);
  const cache = new Map(),
    branches = {};
  for (const arm of ['local', 'unconditional', 'one', 'verified', 'reverse']) {
    if (tests.at(-1)?.pass) {
      branches[arm] = tests;
      continue;
    }
    const route = continuation(arm, p, tests, v),
      key = route.join('/');
    if (!cache.has(key)) cache.set(key, await s.trial(copyAgent(agent), route));
    branches[arm] = tests.concat(cache.get(key));
  }
  assert.equal(seal, hash(p));
  data.push({ code, fold, split, p, seal, v, branches });
}
const id = 'AN631-' + mode + '-' + shard;
publish(id + '.json', { digest: store(id, data), games: data.length });
console.log(
  id,
  data.length,
  data.filter((g) => g.p).length,
  data.filter((g) => g.v?.confirmed).length,
  ...Object.keys(data[0].branches).map(
    (k) =>
      k +
      '=' +
      data
        .filter((g) => g.branches[k].at(-1).pass)
        .map((g) => g.code)
        .join(','),
  ),
);
