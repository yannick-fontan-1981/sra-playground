import { read, publish } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
const { partitions, budget, gate } = read('AN397.json');
const sources = Object.fromEntries(
  ['AN357', 'AN352-history', 'AN352-fresh', 'AN397-observations', 'AN402', 'AN430-score', 'AN432'].map(
    (k) => [k, hash(read(k + '.json'))],
  ),
);
publish('AN433.json', {
  base: '0cdf88c22d77abcc831e2eff5d678d7e1108f2c3',
  partitions,
  budget,
  sources,
  seeds: { trajectory: 'AN433/transfer-blind/v1/', challenge: 'AN439/anchors/1/' },
  fit: 'Historical development observations only. Two isolated halves for development tests. Exclude all 32 reserved families during training and exclude the target family from retrieval. No game, level or future in decisions.',
  outcomes:
    'One new trajectory per game from level 1. Exclude all prefixes in AN352 and AN397. Exact displacement, mobile, movement detection, false movement, L1, source ablations, per-group uncertainty.',
  variants: {
    B: 'local',
    border: 'edge',
    D: 'direct',
    H: 'AN402',
    M: 'movement',
    R: 'rank only',
    J: 'joint without source evidence',
    C: 'joint including conditional source utility',
  },
  gate: { ...gate, primary: 'C' },
  scope:
    '35 reserved games pooled and split. Repeated universes. Freeze C before opening scores. Native probes separate from qualification. No player promotion on prediction gains alone.',
});
