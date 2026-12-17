// Node 24, repository root. Example: node docs/diagnostics/gsr-algebra/cooperation/suite.mjs out
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';

const [directory, ...selected] = process.argv.slice(2);
if (!directory) throw Error('Expected an output directory and optionally game codes');
const out = resolve(directory);
const suite = new Map([
  ['SS12', 5],
  ['DIMS', 7],
  ['DIM2', 8],
  ['DIM3', 3],
  ['DIM4', 6],
  ['HDLE', 1],
  ['PRSM', 1],
  ['SS18', 1],
]);
const games = selected.length ? selected : [...suite.keys()];
if (!games.every((game) => suite.has(game))) throw Error('Unknown test game');
mkdirSync(out, { recursive: true });
// Preserve the original short protocol. A second profile uses only
// observed reader lengths, with the margins from sic-replay-budgets.
const short = process.env.SIC_STUDY_SHORT === '1';
const base = JSON.parse(readFileSync(new URL('../models/references.json', import.meta.url)));
const extended = JSON.parse(readFileSync(new URL('reader-lengths.json', import.meta.url)));
const references = join(out, 'replay-references.json');
writeFileSync(references, JSON.stringify(short ? base : { ...base, ...extended }, null, 2) + '\n');
const results = [];
for (const code of games) {
  const output = join(out, 'native-' + code);
  const env = {
    ...process.env,
    SIC_REPLAY_REFERENCES: references,
  };
  execFileSync(
    process.execPath,
    ['scripts/check-sic-chronological.mjs', code, String(suite.get(code)), output, '1', 'sic'],
    { env, windowsHide: true, stdio: 'inherit' },
  );
  const { status, reason, message } = JSON.parse(readFileSync(output, 'utf8'));
  if (status === 'harness_error' || reason === 'error' || status === 'error') throw Error(message || reason);
  const levels = readFileSync(output + '.levels', 'utf8')
    .trim()
    .split('\n')
    .map((row) => JSON.parse(row).level);
  const report = {
    code,
    reason,
    levels: levels.map(({ level, won, actions, prefixHash, budget }) => ({
      level,
      won,
      actions,
      prefixHash,
      budget,
    })),
  };
  results.push(report);
}
writeFileSync(join(out, 'suite.json'), JSON.stringify(results, null, 2) + '\n');
