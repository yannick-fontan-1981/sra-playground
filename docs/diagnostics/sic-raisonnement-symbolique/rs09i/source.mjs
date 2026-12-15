import { writeFileSync, readFileSync } from 'node:fs';
import { frameFrom } from '../rs09f/recueillir.mjs';
import { loadRun } from '../rs09d/cadres.mjs';

export const save = (name, data) =>
  writeFileSync(new URL(name + '.json', import.meta.url), JSON.stringify(data, null, 2) + '\n');
export const read = (name) => JSON.parse(readFileSync(new URL(name + '.json', import.meta.url)));
export const run = (dir) => loadRun(dir, 'SS13', 240);
if (process.argv[1]?.endsWith('source.mjs') && process.argv[2])
  save('entree', frameFrom(run(process.argv[2]), 5));
