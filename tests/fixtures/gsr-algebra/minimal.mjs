import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { limits } = JSON.parse(readFileSync(new URL('./protocol.json', import.meta.url)));

// Independent exhaustive reference over supplied columns. Keep all minimal determinants.
export function minimal(rows) {
  const keys = Object.keys(rows[0].features);
  assert.ok(keys.length <= limits.maxColumns);
  const answers = [];
  for (let n = 1; n <= limits.maxFeatures; n++) {
    for (let mask = 1; mask < 2 ** keys.length; mask++) {
      const set = keys.filter((_, i) => mask & (1 << i));
      if (set.length !== n || answers.some(a => a.every(k => set.includes(k)))) continue;
      const table = new Map();
      const fits = rows.every(({ features, result }) => {
        const values = set.map(k => features[k]);
        assert.ok(values.every(Number.isSafeInteger));
        const key = JSON.stringify(values);
        if (table.has(key)) return table.get(key) === result;
        table.set(key, result);
        return true;
      });
      if (fits) answers.push(set);
    }
  }
  return answers;
}
