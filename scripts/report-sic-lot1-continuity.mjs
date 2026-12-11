// Run from the repository root on a pinned checkout. The protected command owns the only live runs.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { closeSync, mkdirSync, openSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { checkRun } from './verify-sic-continuity.mjs';
import { measureManipulation } from './measure-ss01-manipulation.mjs';

assert.ok(process.argv.length === 3, 'Pass --preflight or an output directory outside the checkout');
const output = resolve(process.argv[2]);
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const sourceSha = git('rev-parse', 'HEAD');
if (process.env.GITHUB_SHA) assert.equal(sourceSha, process.env.GITHUB_SHA);
const inputs = ['scripts', 'src', 'experiments', 'reference/v6', 'public/python', 'package.json', 'package-lock.json'];
const clean = () => git('diff', '--quiet', sourceSha, '--', ...inputs);
const requestFile = 'docs/diagnostics/sic-clarity-lot-1/continuity-request.json';
const request = JSON.parse(readFileSync(requestFile, 'utf8'));
assert.equal(request.schema, 'sic.clarity-lot-1-continuity-request.v1');
assert.match(request.referenceSha, /^[0-9a-f]{40}$/);
const paths = Object.keys(request.inputs);
for (const path of ['src', 'experiments', 'public/python', 'reference/v6', 'scripts/verify-sic-continuity.mjs'])
  assert.ok(paths.includes(path), 'Missing frozen input ' + path);
const actual = Object.fromEntries(git('ls-tree', sourceSha, '--', ...paths).split('\n').map(line => {
  const [entry, path] = line.split('\t');
  return [path, entry.split(' ')[2]];
}));
assert.deepEqual(actual, request.inputs, 'Protected inputs differ from the reference');
if (process.argv[2] === '--preflight') {
  console.log('Verified', paths.length, 'frozen file and tree IDs against', sourceSha);
  process.exit(0);
}
clean();
const sha = path => createHash('sha256').update(readFileSync(path)).digest('hex');
const save = (name, value) => writeFileSync(join(output, name), JSON.stringify(value, null, 2) + '\n');
const meta = {
  sourceSha, referenceSha: request.referenceSha, requestSha256: sha(requestFile),
  runId: process.env.GITHUB_RUN_ID, attempt: process.env.GITHUB_RUN_ATTEMPT,
  node: process.version, command: 'npm run test:sic-continuity',
  testSha256: sha('scripts/verify-sic-continuity.mjs'), startedAt: new Date().toISOString(),
};
mkdirSync(output, { recursive: true });
const temp = join(output, 'witnesses');
mkdirSync(temp);
save('source.json', { ...meta, request });
console.log('Protected continuity check started', sourceSha);
const logFile = join(output, 'full.log');
const fd = openSync(logFile, 'wx');
const result = spawnSync('npm', ['run', 'test:sic-continuity'], {
  env: { ...process.env, TMPDIR: temp }, stdio: ['ignore', fd, fd],
});
closeSync(fd);
const status = { ...meta, finishedAt: new Date().toISOString(), exitCode: result.status,
  signal: result.signal, error: result.error?.message, logSha256: sha(logFile) };
save('status.json', status);
if (result.status !== 0) {
  console.error('Continuity failed', JSON.stringify(status));
  console.error(readFileSync(logFile, 'utf8').slice(-1800));
  process.exit(result.status || 1);
}
clean();
const dirs = readdirSync(temp).filter(name => name.startsWith('sic-continuity-'));
assert.equal(dirs.length, 1);
const dir = join(temp, dirs[0]);
const files = readdirSync(dir).filter(name => name.endsWith('.jsonl')).sort();
const manifest = {};
const rows = [];
const effects = [];
for (const file of files) {
  const path = join(dir, file);
  manifest[file] = sha(path);
  for (const line of readFileSync(path, 'utf8').trim().split(/\r?\n/)) {
    const run = JSON.parse(line);
    // Read the archived tickets only. The normal test already checked the cohort and thresholds.
    rows.push(...checkRun(run));
    if (run.code === 'SS01') for (const { level } of run.levels) {
      const issued = run.executedTickets.filter(ticket => ticket.level === level);
      for (const effect of measureManipulation(level, issued)) effects.push({ level, ...effect });
    }
  }
}
const count = entries => ({
  levels: entries.length,
  commands: entries.reduce((n, row) => n + row.commands, 0),
  continued: entries.reduce((n, row) => n + row.continued, 0),
  longest: Math.max(...entries.map(row => row.longest)),
});
const games = [...new Set(rows.map(row => row.game))].sort();
assert.ok(games.includes('SS01') && games.includes('SS03') && games.includes('SS04'));
const perGame = Object.fromEntries(games.map(game => [game, count(rows.filter(row => row.game === game))]));
const ss01Series = Object.fromEntries(['crate', 'mirror', 'position'].map(kind =>
  [kind, effects.filter(effect => effect.kind === kind).length]));
save('tickets.json', { manifest, rows, ss01Effects: effects });
const summary = { ...status, games: games.length, ...count(rows), ss01Series, perGame,
  ticketsSha256: sha(join(output, 'tickets.json')) };
save('summary.json', summary);
const { WA30, SS03, SS04 } = perGame;
console.log('Continuity passed', JSON.stringify({ ...summary, perGame: { WA30, SS03, SS04 },
  summarySha256: sha(join(output, 'summary.json')) }));
