import { read, publish } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
import assert from 'node:assert/strict';
const o = read('AN396.json'),
  p = read('AN349.json');
assert.deepEqual(
  [
    o.summary.reserved.novel.reused,
    o.summary.reserved.novel.correctedByTransfer,
    o.summary.reserved.novel.brokenByTransfer,
  ],
  [305, 35, 157],
);
const protocol = {
  base: '400eeaf763a30d6fce2c41e01c1de9b25ad54b84',
  sources: Object.fromEntries(
    ['AN313.json', 'AN357.json', 'AN352-history.json', 'AN352-fresh.json', 'AN396.json'].map((n) => [
      n,
      hash(read(n)),
    ]),
  ),
  partitions: p.partitions,
  seeds: { trajectory: 'AN397/new-actions/v1/', constructed: 'AN397/roles/v1/' },
  budget: {
    ...p.budget,
    expressions: 4096,
    depth: 4,
    sourceGroups: 48,
    history: 3,
    temporalSearch: 32,
    lookahead: 4,
    minutesPerBank: 10,
  },
  training:
    'Development only. Fit from prior episodes with each source family held out of recall. Withhold all validation and confirmation groups. Freeze before scoring new data.',
  diagnostic:
    'AN396 historical decisions. Guard at fixed D choice must retain >=25 corrections and <=15 degradations against B, rest delegated to B.',
  primary:
    'Fresh trajectories, validation and confirmation pooled and separately reported. Exclude prefixes in either historical archive and repeated within-episode evidence.',
  outcomes:
    'Exact displacement, actual mobile, L1, transfer versus local, uncertainty, source errors, native coverage',
  variants: {
    B: 'local',
    border: 'bounded repeat',
    D: 'direct',
    F: 'first local proof',
    G: 'learned applicability',
    R: 'ranking',
    H: 'both',
    T: 'both plus local verification',
    flat: 'same rules, linear',
    permuted: 'roles scrambled',
  },
  gate: {
    primary: 'H',
    conditions: [
      'strictly beat B in total and mobile hits',
      'at least match border in total and mobile hits',
      'equal coverage',
      'at least two improved groups, no group with net loss against B',
      'positive utility for an open goal at equal cost before player activation',
    ],
    evidence:
      'Report clustered uncertainty. Insufficient evidence keeps deployment closed. No retuning on new outcomes.',
  },
};
publish('AN397.json', protocol);
console.log('AN397', hash(protocol));
