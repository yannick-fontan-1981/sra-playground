import { read, publish } from './an316-io.mjs';
const first = read('AN433.json');
publish('AN435.json', {
  ...first,
  seeds: { ...first.seeds, trajectory: 'AN435/replication/v1/' },
  scope:
    'Replication on all games. Same learner and gate, scored separately. Exclude all AN433 prefixes, even if the first episode was too short.',
});
