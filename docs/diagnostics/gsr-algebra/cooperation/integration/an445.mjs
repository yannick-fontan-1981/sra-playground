import { read, publish } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
const { partitions, budget, gate } = read('AN433.json');
for (const id of ['AN445', 'AN446']) {
  publish(id + '.json', {
    base: 'a738a6864a013536a91d912ddf3531f55e34b6e9',
    partitions,
    budget,
    sources: Object.fromEntries(
      ['AN357', 'AN436', 'AN444', 'AN433-observations', 'AN435-observations'].map((k) => [
        k,
        hash(read(k + '.json')),
      ]),
    ),
    seeds: { trajectory: id + '/salience/v1/' },
    scope:
      'Two fresh trajectories per game from level 1 scored separately. Earlier public prefixes excluded. Never fit on these two trajectories or reserved groups.',
    fit: 'Historical development games only. Disjoint calibration panels for development. No identifiers in predicates. Freeze before scoring.',
    outcome:
      'Exact vector, mobile, L1, harm, distinct prefixes and recipient families. Separate local recall, learned perceptual contrasts, source relevance and action cost.',
    primary:
      'S, learned selection against L on 35 reserved games. Attribution by same opportunity with inter-game information removed.',
    gate: {
      ...gate,
      primary: 'S',
      additional: [
        'Beat L overall and on movements in both campaigns',
        'positive incremental credit beyond L in at least two reserved groups, no losing group per campaign',
        'no attribution from duplicated components',
        'native open goal benefit before player intervention',
      ],
    },
  });
}
