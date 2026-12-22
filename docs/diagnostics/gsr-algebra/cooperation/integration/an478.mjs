import { start, digest, step, comparable, progress } from './an469-native.mjs';
import { unpack, store } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
import assert from 'node:assert/strict';
const summary = (b) => [b.level, b.levelsCompleted, b.state];
const records = [],
  checks = [];
for (const name of ['AN474', 'AN474-fourth']) {
  for (const g of unpack(name)) {
    const { rows, code, level, split, fold } = g;
    const witness = (r) => r.same && r.after !== rows[r.probe].next;
    if (level !== 1 && !rows.some(witness)) continue;
    const s = await start(code, level);
    assert.equal(hash(s.b.frame), g.scene);
    assert.deepEqual(
      s.commands,
      rows.map((r) => r.c),
    );
    const lock = rows.reduce((a, r, i) => (r.p > rows[a].p ? i : a), 0);
    const pairs = [];
    const run = async (i, j) => {
      const { d, end } = await s.run(rows[i].c);
      assert.equal(digest(end), rows[i].next);
      if (!comparable(s.b, end) || !end.availableActionIds.includes(rows[j].c.id)) return null;
      const final = await step(d, rows[j].c);
      return { after: digest(final), progress: progress(s.b, final), status: summary(final) };
    };
    for (const [i, r] of rows.entries()) {
      if (level === 1) {
        const pair = await run(i, lock);
        pairs.push(pair);
      }
      if (witness(r) || r.progress2) {
        const { end } = await s.run(rows[r.probe].c);
        assert.equal(digest(end), rows[r.probe].next);
        const result = await run(i, r.probe);
        assert.equal(result?.after, r.after);
        checks.push({
          code,
          level,
          i,
          j: r.probe,
          hidden: witness(r),
          initial: summary(s.b),
          direct: summary(end),
          result,
        });
      }
    }
    if (level === 1) records.push({ code, fold, split, lock, pairs });
  }
}
publish('AN478.json', { digest: store('AN478', records), checks, games: records.length });
console.log(records.length, checks.length, checks.filter((t) => t.result.progress).length);
