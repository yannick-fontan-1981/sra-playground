import { learnOpening } from '../../../../../src/gsa/opening-laws.mjs';
import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
const dev = read('AN457.json').partitions.development;
const data = unpack('AN463');
const models = [null, 0, 1].map((panel) => {
  const folds = dev.filter((f, i) => panel == null || i % 2 !== panel);
  const rows = data.filter((r) => folds.includes(r.f));
  return { folds, ...learnOpening(rows) };
});
publish('AN464.json', { models });
const leaves = (t) => (t.test ? [...leaves(t.no), ...leaves(t.yes)] : [t]);
for (const m of models) {
  const l = leaves(m.model.tree);
  console.log(
    m.model.probes,
    l.length,
    l
      .map((t) =>
        [
          t.forecast.n,
          t.forecast.moved,
          t.forecast.ranked.filter((e) => e.groups >= 2 && e.good > e.bad && e.utility > 0).length,
        ].join('/'),
      )
      .join(' '),
  );
}
