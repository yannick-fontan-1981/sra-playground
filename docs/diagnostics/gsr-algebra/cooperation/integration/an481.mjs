import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { learnRoles, trainingScenes } from '../../../../../src/gsa/actor-response.mjs';
const dev = read('AN457.json').partitions.development;
const examples = unpack('AN469').map((s) => ({ fold: s.fold, scene: s.scene, ...trainingScenes(s) }));
const models = [null, 0, 1].map((panel) => {
  const folds = dev.filter((f, i) => panel === null || i % 2 !== panel);
  const rows = examples.filter((g) => folds.includes(g.fold));
  return { folds, scenes: rows.map((e) => e.scene), ...learnRoles(rows) };
});
publish('AN481.json', { models });
console.log(models.map((m) => [m.actors.test, m.scale.test, m.scenes.length]));
