import { start, comparable, digest, step, progress } from './an469-native.mjs';

import { edits, shared, contrast } from '../../../../../src/gsa/common-effects.mjs';
import { publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { hash } from './an313-receipts.mjs';
import assert from 'node:assert/strict';
const part = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(part));
const alt = process.argv.includes('--replicate');
const data = [];
for (const g of unpack((alt ? 'AN671-alt-' : 'AN671-') + part)) {
  const s = await start(g.code, 1, alt ? 'AN623/v1/' : undefined);
  const skip = g.branches.joint?.trace.filter((e) => e.virtual) ?? [];
  const actual = g.branches.joint?.trace.filter((e) => !e.virtual) ?? [];
  let calls = 0;
  async function observe(prefix, c) {
    let b = s.b,
      d;
    for (const e of prefix) {
      const cmd = { id: 6, data: e.point };
      if (!d) {
        const v = await s.run(cmd);
        d = v.d;
        b = v.end;
      } else b = await step(d, cmd);
      calls++;
      assert.equal(digest(b), e.after);
    }
    if (!b.availableActionIds.includes(c.id)) return null;
    const state = digest(b);
    const next = d ? await step(d, c) : (await s.run(c)).end;
    calls++;
    return {
      i: hash(c),
      state,
      delta: comparable(s.b, next) ? edits(b.frame, next.frame) : null,
      pass: progress(s.b, next),
    };
  }
  const menu = [...new Map(s.commands.map((c) => [hash(c), c])).values()];
  const root = [];
  for (const c of menu) root.push(await observe([], c));
  function assess(t, controls) {
    if (!t?.delta) return null;
    assert.ok(!controls.some((e) => e.i === t.i));
    const bg = shared(controls),
      r = contrast(bg, t.delta);
    if (!r) return null;
    const sameSize = controls.filter((e) => e.delta?.length === t.delta.length);
    return {
      n: t.delta.length,
      k: controls.length,
      base: bg.length,
      miss: r.missing.length,
      residual: r.residual.length,
      amount: sameSize.length,
      exact: sameSize.filter((e) => contrast(e.delta, t.delta).common).length,
    };
  }
  const usable = root.filter((t) => t.delta);
  const withheld = usable.map((t) =>
    assess(
      t,
      usable.filter((z) => z.i !== t.i),
    ),
  );
  const checks = [];
  for (const e of skip) {
    const prefix = actual.slice(0, e.at),
      c = { id: 6, data: e.point };
    const target = await observe(prefix, c);
    assert.equal(target.state, e.state);
    let controls = [];
    for (const q of menu) {
      if (hash(q) === target.i) continue;
      const v = await observe(prefix, q);
      if (v?.delta) controls.push(v);
    }
    checks.push({
      at: e.at,
      reason: e.reason,
      expected: e.n,
      pass: target.pass,
      test: assess(target, controls),
    });
  }
  data.push({
    code: g.code,
    calls,
    choices: root.length,
    usable: usable.length,
    base: shared(usable)?.length ?? null,
    withheld,
    checks,
  });
}
const id = (alt ? 'AN676-' : 'AN675-') + part;
publish(id + '.json', data);
console.log(
  id,
  data.length,
  data.reduce((n, r) => n + r.calls, 0),
);
