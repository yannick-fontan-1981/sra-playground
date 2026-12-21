import { attach } from './an434-frames.mjs';
import { read, publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { fit } from '../../../../../src/gsa/transfer-selection.mjs';
import { contributions, contrasts, credit } from '../../../../../src/gsa/source-impact.mjs';
const dev = read('AN433.json').partitions.development,
  journal = unpack('AN357');
const models = [],
  records = [];
for (const panel of [null, 0, 1]) {
  const folds = dev.filter((f, i) => panel === null || i % 2 === panel);
  const [a, b] = (panel === null ? ['AN399', 'AN430'] : ['AN400', 'AN434']).map((k) => unpack(k));
  attach(a, 'AN349');
  attach(b, 'AN397');
  const pool = { ...a.pool, ...b.pool };
  const groups = [...a.archive, ...b.archive].filter((g) => folds.includes(g.fold));
  const ledger = contributions(
    { ...journal, events: journal.events.filter((e) => folds.includes(e.fold)) },
    pool,
  );
  const rows = contrasts(groups, ledger, folds);
  const model = { ...fit(groups, pool), folds, credit: credit(rows) };
  models.push(model);
  records.push(rows);
  console.log(
    panel,
    model.n,
    model.moving,
    model.contrasts,
    model.activity.probes,
    model.vector.probes,
    rows.length,
    rows.filter((t) => t.effect).length,
    Object.keys(model.credit).length,
  );
}
const digest = store('AN436', records);
publish('AN436.json', { models, digest });
