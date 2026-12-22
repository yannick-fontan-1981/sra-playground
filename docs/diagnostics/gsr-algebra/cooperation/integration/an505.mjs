import { start, digest, step, comparable, progress } from './an469-native.mjs';
import { hash } from './an313-receipts.mjs';
import { publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import assert from 'node:assert/strict';
const old = unpack('AN474'),
  base = unpack('AN486'),
  records = [];
const stats = { games: 0, branches: 0, commands: 0, checks: 0, passes: 0 };
function view(b) {
  return {
    digest: digest(b),
    frame: b.frame,
    legal: b.availableActionIds,
    status: [b.level, b.levelsCompleted, b.state],
  };
}
for (const [j, g] of old.entries()) {
  const { code, fold, split } = g;
  assert.equal(base[j].code, code);
  const s = await start(code, 1),
    a = s.commands;
  assert.equal(hash(s.b.frame), g.scene);
  assert.deepEqual(
    a,
    g.rows.map((t) => t.c),
  );
  const silent = g.rows.findIndex((r) => r.same);
  const prep = silent < 0 ? base[j].policy.first.A : silent;
  const blocks = [];
  for (const lead of [null, prep]) {
    const results = [];
    let origin = null;
    async function trial(i) {
      const { d, end } = await s.run(a[lead ?? i]);
      stats.commands++;
      const before = lead == null ? s.b : end;
      if (lead != null) assert.equal(digest(before), g.rows[lead].next);
      const visible = view(before);
      if (!origin) origin = visible;
      assert.equal(visible.digest, origin.digest);
      if (!comparable(s.b, before) || !before.availableActionIds.includes(a[i].id)) return null;
      let b = end;
      if (lead != null) {
        b = await step(d, a[i]);
        stats.commands++;
      } else assert.equal(digest(b), g.rows[i].next);
      return { ...view(b), pass: progress(s.b, b), comparable: comparable(s.b, b) };
    }
    for (let i = 0; i < a.length; i++) {
      const result = await trial(i);
      if (result) {
        stats.branches++;
        if (result.pass) stats.passes++;
      }
      results.push(result);
    }
    const control = results.findIndex(Boolean);
    if (control >= 0) {
      assert.equal((await trial(control)).digest, results[control].digest);
      stats.checks++;
    }
    blocks.push({ lead, origin, results });
  }
  records.push({ code, fold, split, commands: a, blocks });
  stats.games++;
}
publish('AN505.json', { digest: store('AN505', records), stats });
console.log(JSON.stringify(stats));
