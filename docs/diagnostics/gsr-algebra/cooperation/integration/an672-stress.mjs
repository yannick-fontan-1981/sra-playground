import assert from 'node:assert/strict';
import { cat, physical } from './an670.mjs';
import { opening, trial } from './an667-world.mjs';
import { lessons, anchors } from '../../../../../src/gsa/interaction-conditions.mjs';
import { exemplars, estimate } from '../../../../../src/gsa/action-contrast.mjs';
import { pairedPoint } from '../../../../../src/gsa/procedure-compression.mjs';
import { publish, read } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { hash } from './an313-receipts.mjs';
const alt = process.argv.includes('--replicate'),
  suffix = alt ? '-alt' : '';
const report = read('AN672-replay' + suffix + '.json');
const rows = cat('671' + suffix),
  old = cat(alt ? 657 : 656);
assert.equal(report.digest, hash(rows));
const examples = unpack('AN653'),
  sources = cat(664);
const out = [];
for (const t of report.checks) {
  const g = old.find((z) => z.code === t.code);
  const { s, tick } = await opening(g, alt);
  const model = exemplars(sources, g.fold),
    lib = lessons(examples, g.fold);
  const run = async (m, l = lib) => {
    const r = await trial(s, tick, l, m, 'joint', pairedPoint);
    return { pass: r.pass, points: physical(r).map((e) => e.point) };
  };
  const previous = new Set(examples.map((g) => g.fold));
  const fresh = await run(
    model.filter((f) => !previous.has(f.id)),
    [],
  );
  const random = [];
  // Preserve the descriptors, nearest neighbours and the number of active
  // interventions within each source, randomize only the association.
  for (let seed = 0; seed < 32; seed++) {
    const shuffled = model.map((f) => {
      const items = f.items
        .map((p, i) => ({ p, k: hash(['AN672', seed, f.id, i]) }))
        .sort((a, b) => a.k.localeCompare(b.k));
      return { id: f.id, items: f.items.map((p, i) => ({ ...p, active: items[i].p.active })) };
    });
    random.push((await run(shuffled)).pass);
  }
  const ablations = [];
  for (const { id, pass } of t.drops) {
    if (pass) continue;
    const without = model.filter((f) => f.id !== id),
      only = model.filter((f) => f.id === id);
    const inverted = model.map((f) =>
      f.id !== id ? f : { id, items: f.items.map((p) => ({ ...p, active: !p.active })) },
    );
    const scores = anchors(s.b.frame).map((p) => ({
      point: p.point,
      with: estimate(p.shape, model).active,
      without: estimate(p.shape, without).active,
    }));
    const at = [];
    for (let i = 0; i < t.path.length; i++) {
      const r = await trial(s, tick, lib, model, 'joint', (f, h, l, m, d, k) =>
        pairedPoint(f, h, l, physical({ trace: h }).length === i ? without : m, d, k),
      );
      at.push(r.pass);
    }
    ablations.push({ id, alone: await run(only, []), inverted: await run(inverted), scores, at });
  }
  out.push({ code: t.code, random, fresh, ablations });
}
const name = 'AN672-stress' + suffix;
publish(name + '.json', { digest: report.digest, out });
console.log(
  name,
  out.map((x) => [x.code, x.random.filter(Boolean).length, x.fresh.pass]),
);
