import { compose } from '../../../../../src/gsa/compose-effects.mjs';
import { unpack, store } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
import assert from 'node:assert/strict';
const archive = unpack('AN505'),
  effects = unpack('AN510');
const data = [];
for (const [j, g] of archive.entries()) {
  const { code, split, fold, commands } = g;
  const s = effects[j];
  assert.equal(code, s.code);
  const frames = g.blocks.map((b) => b.origin.frame);
  const open = [...new Set(s.transitions.filter((t) => t.status === 'open').flatMap((t) => [t.i, t.k]))];
  const fit = (raw) => compose(frames, s.blocks, g.blocks[1].lead, raw ? [] : open, raw);
  const n = commands.length;
  const simple = ['cycle', 'pairs', 'random'].map((kind, k) => ({
    kind,
    path: Array.from({ length: 8 }, (_, i) =>
      k === 0 ? i % n : k === 1 ? Math.floor(i / 2) % n : parseInt(hash(['AN513', i]).slice(0, 8), 16) % n,
    ),
  }));
  const plans = { causal: fit(false), raw: fit(true), simple };
  assert.ok(Object.values(plans).every((p) => p.length === 3 && p.every((t) => t.path.length === 8)));
  data.push({ code, split, fold, plans, seal: hash(plans) });
}
const count = (items) =>
  Object.fromEntries([...Map.groupBy(items, (p) => p.kind)].map(([k, a]) => [k, a.length]));
const stats = count(data.flatMap((g) => g.plans.causal));
publish('AN513.json', { digest: store('AN513', data), stats });
console.log(stats);
