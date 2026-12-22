import { fitReaction } from '../../../../../src/gsa/opening-reaction.mjs';
import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
const data = unpack('AN463-scenes'),
  { models } = read('AN464.json');
const fits = models.map((m) => fitReaction(data.filter((e) => m.folds.includes(e.f))));
publish('AN465c.json', {
  scope:
    'Additional L3 only. Probability of at least one measurable motion before the first action, not progress. Predict every legal id and sampled public pointer before any result, choose maximum expected reactivity, average ties. Compare uniform, direction or object pointing and empirical prior. Exclude overlapping inputs and incomplete panels from paired comparisons. No tuning or promotion.',
  fits,
});
console.log(fits.map((t) => t.n));
