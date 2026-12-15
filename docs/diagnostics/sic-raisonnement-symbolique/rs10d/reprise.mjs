import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { observe } from './intervention.mjs';
import { instrument } from '../rs10c/laboratoire.mjs';
const review = [];
observe((t) => review.push(t));
instrument({
  capture() {
    throw Error('unexpected recovery');
  },
});
const { run } = await import('../rs05f/native.mjs');
const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const result = await run('RSRV');
writeFileSync(
  process.argv[2],
  JSON.stringify({ revision, review, result }, null, 2).replaceAll(/sra-v6-[\da-f-]+:epoch:/g, 'epoch:') +
    '\n',
  { flag: 'wx' },
);
console.log(
  revision,
  result.credits,
  result.count,
  review.map((r) => r.analysis.transferable),
);
