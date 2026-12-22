import { read, publish } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
const { partitions, budget, gate } = read('AN445.json');
for (const id of ['AN457', 'AN458'])
  publish(id + '.json', {
    base: '2ec574613a334535f061057967ca37efeabc64d8',
    partitions,
    budget,
    seeds: { trajectory: id + '/unseen/v1/' },
    inputs: Object.fromEntries(
      ['AN456', 'AN448', 'AN453', 'AN451', 'AN445-observations', 'AN446-observations'].map((k) => [
        k,
        hash(read(k + '.json')),
      ]),
    ),
    fit: 'Earlier development only. Exclude all reserved families. Cross-fit by source panel for development. No game identifier, level, outcome or target history in initial prediction.',
    tests:
      'One episode per seed and game from level 1. Separate first gesture, first command, established repeats. Additional initial interventions on seed AN457, one per legal id and up to three visible object centres plus uniform pointer. Freeze all predictions per game before acting. No local adaptation or vote pooling across trials.',
    cold: 'Predict observable displacement and movement before any target outcome. Compare immobility, geometric direction, empirical prior and shuffled directions. Count missing roles, coincident screens, exact mobile, false moves, uncertainty, movement Brier. One public scene-command event per distinct input.',
    warm: 'Arbitrate E/S/U vs L and frozen AN456. Exclude historical and earlier episode prefixes. Per game, group and qualified panel.',
    hidden:
      'Separate native intervention trials and constructed refutations. No native activation on forecast evidence alone.',
    gate: {
      ...gate,
      primary: 'A on repeated actions',
      cold: 'Beat immobility and geometric reference on total and motion in reserved first-step tests, gains across two groups without a net losing group. A new episode is not a new universe.',
    },
  });
