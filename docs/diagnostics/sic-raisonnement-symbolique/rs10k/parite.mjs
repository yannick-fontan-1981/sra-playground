import assert from 'node:assert/strict';
import { chooseReading } from '../../../../src/sic/inner-voice-readings.ts';
export function parity() {
  let experiments = 0,
    answers = 0;
  for (const n of [2, 3]) {
    const ids = Array.from({ length: n }, (_, i) => 'source' + i),
      all = 1 << n;
    for (let index = 0; index < n ** n; index++) {
      const links = ids.map((_, i) => ({
        control: 'lever' + i,
        source: ids[Math.floor(index / n ** i) % n],
      }));
      for (let have = 0; have < all; have++)
        for (let block = 0; block < all; block++) {
          const facts = ids.flatMap((source, i) =>
            have & (1 << i) ? [{ source, value: 'reading', prior: 'a' + i, returned: 'b' + i }] : [],
          );
          const excluded = new Set(links.filter((_, i) => block & (1 << i)).map((l) => l.control));
          const available = links.filter((x) => !excluded.has(x.control));
          const best = available.find((t) => !facts.some((f) => f.source === t.source)) ?? available[0];
          const expected = have === all - 1 ? null : (best?.control ?? null);
          const q = chooseReading(
            'view',
            { sources: ids, links, choices: [], requests: [] },
            facts,
            excluded,
          );
          assert.equal(q?.trial.control ?? null, expected);
          experiments++;
        }
    }
    for (let values = 0; values < all; values++)
      for (let options = 0; options < all; options++)
        for (let query = 0; query < n; query++)
          for (let cut = 0; cut < all; cut++) {
            const facts = ids.map((source, i) => ({
              source,
              value: String((values >> i) & 1),
              prior: 'a' + i,
              returned: 'b' + i,
            }));
            const choices = ids.map((_, i) => ({ control: 'reply' + i, value: String((options >> i) & 1) }));
            const excluded = new Set(choices.filter((_, i) => cut & (1 << i)).map((c) => c.control));
            const matches = choices.filter((c) => c.value === facts[query].value);
            const expected =
              matches.length === 1 && !excluded.has(matches[0].control) ? matches[0].control : null;
            const choice = chooseReading(
              'view',
              { sources: ids, links: [], choices, requests: [ids[query]] },
              facts,
              excluded,
            );
            assert.equal(choice?.trial.control ?? null, expected);
            answers++;
          }
  }
  return { experiments, answers };
}
if (import.meta.main) console.log(parity());
