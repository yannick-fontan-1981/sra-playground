import { readFileSync, appendFileSync, existsSync } from 'node:fs';
import { observe } from './intervention.mjs';
import { instrument } from '../rs10c/laboratoire.mjs';
let review = [],
  transfer = [];
observe((t) => review.push(t));
instrument({ capture: (t) => transfer.push(t) });
const { run } = await import('../rs05f/native.mjs');
const lines = (file) =>
  existsSync(file) ? readFileSync(file, 'utf8').trim().split(/\r?\n/).map(JSON.parse) : [];
const [routes, file] = process.argv.slice(2);
const present = new Set(lines(file).map((x) => x.key));
async function play(code, config, condition = 'ordinary') {
  const key = JSON.stringify([code, config ?? null, condition]);
  if (present.has(key)) return;
  globalThis.noPrice = condition;
  review = [];
  transfer = [];
  const start = Date.now();
  const result = await run(code, config);
  const ms = Date.now() - start;
  appendFileSync(file, JSON.stringify({ key, condition, result, review, transfer, ms }) + '\n');
  present.add(key);
  console.log(code, config, condition, result.credits, result.count, review.length, transfer.length);
}
for (const code of ['RLAI', 'RSRV']) await play(code);
for (const { code, config } of lines(routes).filter((r) => r.analysis?.decision === 'undo')) {
  const [difficulty, seed, side, shift] = config;
  for (const condition of ['probe', 'C17', 'C24']) await play(code, config, condition);
  await play(code, [difficulty, seed, 1 - side, shift], 'opposite');
}
