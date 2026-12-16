// Node 24, repository root. Example: node docs/diagnostics/gsr-algebra/cooperation/suite.mjs out
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [directory, ...selected] = process.argv.slice(2);
if (!directory) throw Error('Expected an output directory and optionally game codes');
const out = resolve(directory);
const suite = new Map([
  ['SS12', 4],
  ['DIMS', 1],
  ['HDLE', 1],
  ['PRSM', 1],
  ['SS18', 1],
]);
const games = selected.length ? selected : [...suite.keys()];
if (!games.every((game) => suite.has(game))) throw Error('Unknown test game');
mkdirSync(out, { recursive: true });
const sha = 'b89ae0ee7963c1828905906af6c7c47e55e1e251';
function dims() {
  // Keep the experimental catalog and site untouched. Materialize the
  // four runtime files from the same Git object for both comparison arms.
  const root = join(out, 'fixtures', sha);
  const dir = join(root, 'src/games/dims');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(root, 'package.json'), '{"type":"module"}\n');
  for (const name of ['backend.ts', 'engine.mjs', 'levels.mjs', 'render.mjs']) {
    const data = execFileSync('git', ['cat-file', 'blob', sha + ':src/games/dims/' + name], {
      windowsHide: true,
    });
    writeFileSync(join(dir, name), data);
  }
  return { DIMS_ROOT: root, NODE_OPTIONS: '--import=' + new URL('dims.mjs', import.meta.url).href };
}
const results = [];
for (const code of games) {
  const output = join(out, 'native-' + code);
  const env = {
    ...process.env,
    SIC_REPLAY_REFERENCES: fileURLToPath(new URL('../models/references.json', import.meta.url)),
    ...(code === 'DIMS' ? dims() : {}),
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
    levels: levels.map(({ level, won, actions, prefixHash }) => ({ level, won, actions, prefixHash })),
  };
  if (code === 'DIMS') report.fixture = sha;
  results.push(report);
}
writeFileSync(join(out, 'suite.json'), JSON.stringify(results, null, 2) + '\n');
