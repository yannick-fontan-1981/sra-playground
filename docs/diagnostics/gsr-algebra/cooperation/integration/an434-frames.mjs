import { read } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
import { unpack } from './an352-io.mjs';
import { contact } from '../../../../../src/gsa/projected-contact.mjs';
export function attach(dataset, campaign) {
  const k = campaign + '-fresh';
  const sources = new Map(unpack(k, read(k + '.json').sha).map((g) => [g.code, g]));
  const cases = new Map(
    unpack(campaign === 'AN349' ? 'AN352-fresh' : campaign + '-observations').map((g) => [g.code, g.rows]),
  );
  for (const g of dataset.archive) {
    const { frames, commands } = sources.get(g.code),
      seen = new Map();
    const targets = new Map(g.rows.map((r) => [r.ref, r]));
    for (const tick of Map.groupBy(cases.get(g.code), (r) => r.i).values()) {
      const i = tick[0].i,
        frame = frames[i][0],
        at = hash([frame, commands[i]]);
      const pending = [];
      for (const r of tick) {
        const k = JSON.stringify([at, r.start, r.id, r.limits]);
        const x = targets.get(r.ref);
        if (x && x.i === i) {
          if (x.candidates.length) x.contact = contact(frame, { limits: x.limits, vectors: x.vectors });
          const past = seen.get(k);
          if (past?.size === 1) x.witness = [...past.values()][0];
        }
        pending.push([k, r]);
      }
      for (const [k, r] of pending) {
        if (!seen.has(k)) seen.set(k, new Map());
        seen.get(k).set(r.actual.join(), { v: r.actual, at: r.i });
      }
    }
  }
  return dataset;
}
