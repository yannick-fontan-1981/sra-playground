import { start, digest, progress, step, comparable } from './an469-native.mjs';
import { hash } from './an313-receipts.mjs';
import { publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { describeControls } from '../../../../../src/gsa/program-transfer.mjs';
import { response, setting } from '../../../../../src/gsa/causal-sensor.mjs';
import assert from 'node:assert/strict';
const all = unpack('AN505'),
  sources = unpack('AN608').sources;
const records = [];
for (const [idx, source] of sources.entries()) {
  const matches = all.filter(
    (g) =>
      g.split === 'development' &&
      g.fold === source.fold &&
      hash(describeControls(g.blocks[0], g.commands)) === hash(source.controls),
  );
  assert.equal(matches.length, 1);
  const { code, blocks } = matches[0];
  const s = await start(code, 1);
  const cmds = s.commands;
  const effects = blocks[0].results.map((r) => (r.comparable ? response(s.b.frame, r.frame) : null));
  const dormant = effects.flatMap((e, i) => (e?.n === 0 ? [i] : []));
  const active = effects.flatMap((e, i) => (e?.n > 0 ? [i] : []));
  const rows = [];
  let calls = 0;
  for (const a of active)
    for (const b of dormant) {
      if (!source.seeds.some((seq) => seq.includes(a))) continue;
      const doses = [];
      for (let k = 1; k <= 7; k++) {
        let before = s.b,
          d,
          used = 0;
        const prep = [];
        for (let j = 0; j < k; j++) {
          if (!before.availableActionIds.includes(cmds[a].id)) break;
          const prev = before.frame;
          if (!d) {
            const x = await s.run(cmds[a]);
            d = x.d;
            before = x.end;
          } else before = await step(d, cmds[a]);
          calls++;
          used++;
          if (!comparable(s.b, before)) break;
          prep.push(response(prev, before.frame));
        }
        if (used !== k || !comparable(s.b, before)) break;
        if (!before.availableActionIds.includes(cmds[b].id)) continue;
        const end = await step(d, cmds[b]);
        calls++;
        doses.push({
          k,
          state: digest(before),
          prep,
          effect: comparable(s.b, end) ? response(before.frame, end.frame) : null,
          pass: progress(s.b, end),
        });
      }
      if (doses[0]?.k === 1 && doses[0].effect?.n) rows.push({ a, b, doses });
    }
  records.push({
    idx,
    fold: source.fold,
    split: source.split,
    setting: setting(s.b.frame),
    effects,
    types: cmds.map((c) => c.id),
    rows,
    calls,
  });
}
publish('AN633.json', { digest: store('AN633', records), calls: records.reduce((n, r) => n + r.calls, 0) });
console.log(
  records.map((s) => [s.idx, s.rows.length, s.rows.filter((r) => r.doses.some((d) => d.pass)).length]),
);
