// Check only the games gained by composition after an upstream HID change.
// A small cohort cannot be extrapolated to the whole catalogue.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { readFileSync, writeFileSync } from 'node:fs';
import { hash } from './an313-receipts.mjs';
import { compare, index, panel, path, repeatArms } from './an752-audit.mjs';
const runs = { isolated: repeatArms.compose, reference: repeatArms.revision, both: repeatArms.both };
export function checkCompatibility(root) {
  const extra = compare(index(repeatArms.base), index(repeatArms.compose)).gained;
  const results = {},
    file = path('AN753-compat.json');
  const saved = root ? null : JSON.parse(readFileSync(file, 'utf8'));
  let source = saved?.source;
  for (const [arm, name] of Object.entries(runs)) {
    const target = index(name);
    const traces = extra.map((code, i) => {
      const g = target.get(code);
      let digest = saved?.results[arm].traces[i];
      if (root) {
        const f = join(root, 'smoke753-' + arm, code + '.json.gz');
        const { source: commit, configuration, receipt: r, sha256 } = JSON.parse(gunzipSync(readFileSync(f)));
        source ??= commit;
        assert.equal(source, commit);
        assert.deepEqual(configuration, g.configuration);
        assert.equal(hash(r), sha256);
        assert.equal(r.code, code);
        assert.equal(r.summary.mode, 'gsa-only');
        assert.equal(r.summary.authority, 0);
        assert.deepEqual(r.budgets, panel.find((p) => p.code === code).budgets);
        assert.equal(r.opening, g.opening);
        digest = { code, state: r.state, won: r.summary.levels, steps: r.steps.length, hash: hash(r.steps) };
      }
      // Identical physical paths reuse the full controls already archived.
      assert.deepEqual(digest, { code, state: g.state, won: g.won, steps: g.steps, hash: g.hash });
      return digest;
    });
    results[arm] = {
      reference: name,
      wins: traces.filter((r) => r.state === 'WIN').length,
      levels: traces.reduce((a, t) => a + t.won, 0),
      traces,
    };
  }
  assert.match(source, /^[0-9a-f]{40}$/);
  const check = { source, results };
  if (root) writeFileSync(file, JSON.stringify(check, null, 2) + '\n');
  else assert.deepEqual(check, saved);
  return check;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { source, results } = checkCompatibility(process.argv[2]);
  console.log(
    source,
    Object.entries(results).map(([arm, d]) => [arm, d.wins, d.levels]),
  );
}
