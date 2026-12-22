import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { fitPriority } from '../../../../../src/gsa/opening-priority.mjs';
const data = unpack('AN463'),
  { models } = read('AN464.json');
const fits = models.map((m) => fitPriority(data.filter((e) => m.folds.includes(e.f))));
publish('AN465b.json', {
  scope:
    'Additional prospective level 2 nomination after observing failures on level 1. Same 137 games, distinct test scenes checked. At most one role per action, compare equally sparse extent, reverse, and immobility. No fitting on AN465 or level 2 targets. Not a promotion test.',
  fits,
});
console.log(fits.map((t) => t.probes));
