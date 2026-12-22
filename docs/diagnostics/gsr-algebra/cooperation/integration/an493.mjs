import { start, digest, comparable } from './an469-native.mjs';
import { unpack, store } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import { effects, localEffect, classify } from '../../../../../src/gsa/effect-binding.mjs';
import { opening } from '../../../../../src/gsa/opening-laws.mjs';
import { sceneConditions } from '../../../../../src/gsa/opening-reaction.mjs';
import { hash } from './an313-receipts.mjs';
import assert from 'node:assert/strict';
const data = [];
const counts = {};
for (const g of unpack('AN474')) {
  const { code, split, fold } = g;
  const s = await start(code, 1);
  const frame = s.b.frame;
  assert.equal(hash(frame), g.scene);
  const rows = [],
    clicks = [];
  for (const [i, c] of s.commands.entries()) {
    const { end } = await s.run(c);
    assert.equal(digest(end), g.rows[i].next);
    const next = comparable(s.b, end) ? end.frame : null;
    const parts = next ? effects(frame, next) : null;
    rows.push({ c, parts });
    if (c.id === 6) clicks.push({ c, next, i });
  }
  const pointers = clicks.map(({ c, i }, j) => ({
    i,
    t: sceneConditions(opening(frame, c, s.b.availableActionIds)),
    effect: localEffect(frame, clicks, j),
  }));
  const states = rows.map((r, i) =>
    Object.fromEntries(
      Object.keys(r.parts ?? {}).map((k) => {
        const state = classify(rows, i, k);
        counts[state] = (counts[state] ?? 0) + 1;
        return [k, state];
      }),
    ),
  );
  data.push({ code, fold, split, pointers, states });
}
publish('AN493.json', { digest: store('AN493', data), games: data.length, counts });
console.log(JSON.stringify(counts));
