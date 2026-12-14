import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { expectedCoherences, expectationFor } from '../../../../src/sic/expected-coherences.ts';
import { agreements } from '../../../../src/sic/composed-questions.ts';
import { pathToFileURL } from 'node:url';
export function verify(dir, extra = {}, record = () => {}) {
  const files = {
    '06S': ['MIND'],
    '06T': ['SYME', 'DNOI', 'TRIA'],
    '06U': ['KEYD-updated', 'HOLE', 'ETAG', 'TEQU', 'TRCP'],
    '06V': ['HANO', 'RECR', 'SB26'],
    '06W': ['GARE', 'SK48', 'SKBN-shared'],
    '06X': ['SMLP'],
    '06Z': ['COMB', 'TEQU', 'ONDE'],
    '07A/corrected': ['full.json', 'mirror.json', 'contrast.json'],
    '07B': ['final'],
    ...extra,
  };
  const counts = new Map(),
    summary = {};
  for (const [lot, bases] of Object.entries(files)) {
    const seen = new Set();
    const ids = new Set();
    for (const base of bases) {
      const file = join(dir, lot, base.endsWith('.json') ? base : base + '.jsonl');
      const walk = (o) => {
        if (!o || typeof o !== 'object') return;
        if (o.status === 'possible' && o.probe && o.forecasts && o.evidence) {
          const { source, id, evidence } = o;
          const key = JSON.stringify([base, o]);
          if (seen.has(key)) return;
          seen.add(key);
          ids.add(id);
          const terms = evidence.map((f) => f.terms);
          assert.ok(evidence.every((f) => f.source === source));
          const found = expectationFor(id, source, ...terms);
          assert.deepEqual(found, o);
          const first = expectedCoherences(source, evidence).next().value;
          const match = [...expectedCoherences(source, evidence.slice().reverse(), id)].find(
            (q) =>
              JSON.stringify(q.probe) === JSON.stringify(o.probe) &&
              JSON.stringify(q.forecasts) === JSON.stringify(o.forecasts),
          );
          assert.ok(match);
          for (const j of evidence.keys())
            assert.equal(expectationFor(id, source, ...terms.filter((_, i) => i !== j)), undefined);
          if (!counts.has(id)) counts.set(id, { questions: 0, preceded: {} });
          const row = counts.get(id);
          row.questions++;
          record(lot, base, o);
          if (first.id !== id) row.preceded[first.id] = (row.preceded[first.id] ?? 0) + 1;
          return;
        }
        for (const val of Object.values(o)) walk(val);
      };
      if (lot === '07B')
        for (const row of readFileSync(file, 'utf8').trim().split(/\r?\n/).map(JSON.parse)) walk(row);
      else {
        const game = JSON.parse(readFileSync(file, 'utf8'));
        if (lot === '06S') for (const t of game.experiment.choices) walk(agreements(t.history, t.views));
        else walk(game);
        if (existsSync(file + '.audit'))
          for (const row of readFileSync(file + '.audit', 'utf8')
            .trim()
            .split(/\r?\n/)
            .map(JSON.parse))
            walk(row);
      }
    }
    summary[lot] = { unique: seen.size, ids: [...ids].sort() };
  }
  return {
    total: [...counts.values()].reduce((n, r) => n + r.questions, 0),
    summary,
    byRule: Object.fromEntries([...counts].sort()),
  };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify(verify(process.argv[2]), null, 2));
