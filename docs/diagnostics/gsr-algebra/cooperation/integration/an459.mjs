import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { fitArbiter } from '../../../../../src/gsa/transfer-arbiter.mjs';
const dev = read('AN457.json').partitions.development;
const { model, panels } = read('AN448.json');
const data = unpack('AN455-pairs');
const arbiters = [null, 0, 1].map((panel) => {
  const folds = dev.filter((_, i) => panel == null || i % 2 !== panel);
  return fitArbiter(
    data.filter((g) => folds.includes(g.fold)),
    panel == null ? model : panels[panel],
    folds,
  );
});
const diagnosis = read('AN450.json').result.map((t) => ({
  name: t.name,
  losses: t.losses,
  misses: t.review.filter((e) => e.delta < 0).map(({ code, prefix, path }) => ({ code, prefix, path })),
}));
publish('AN459.json', { arbiters, diagnosis });
console.log(arbiters.map((a) => [a.count, a.events, a.guard.probes]));
