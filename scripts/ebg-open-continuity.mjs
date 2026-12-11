import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mkdir, open, readFile, writeFile } from 'node:fs/promises';
import { registerHooks } from 'node:module';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const contractUrl = new URL('./verify-sic-continuity.mjs', import.meta.url);
const contractSha256 = '90201b2fc8ec09f8e7fcb3c82344338c701052f8ae853c5c57d38867d65cebfe';
const allowed = ['AR25', 'CGWL', 'COLM', 'DC22', 'ESCT', 'ETAG', 'GABA', 'GRAV', 'HANO', 'LF52',
  'LKEY', 'LS20', 'PORT', 'SIGN', 'SK48', 'SNAR', 'SS01', 'SS02', 'SS03', 'SS04', 'SS05',
  'SS06', 'SS07', 'VOIS', 'WA30', 'WEAV'];
const groupCount = 6;
const sha256 = value => createHash('sha256').update(value).digest('hex');
const reservePath = /(?:^|[\/._-])ss(?:1[0-9]|2[0-5])(?=[\/._-]|$)/i;
registerHooks({ resolve(specifier, context, nextResolve) {
  assert.ok(!reservePath.test(specifier), 'Reserved asset import refused');
  return nextResolve(specifier, context);
} });

const args = process.argv.slice(2);
const listing = args.length === 1 && args[0] === '--list';
const group = Number(args[0]);
assert.ok(listing || args.length === 2 && /^[0-5]$/.test(args[0]),
  'Usage: node scripts/ebg-open-continuity.mjs --list | <0..5> <output-directory>');
const source = await readFile(contractUrl, 'utf8');
assert.equal(sha256(source), contractSha256, 'Continuity contract changed. Review the bounded plan before rerunning.');
const marker = '    for (const [name, cohort, end, cap] of [';
const begin = source.indexOf(marker);
const end = source.indexOf('    ]) {', begin);
assert.ok(begin >= 0 && end > begin && source.indexOf(marker, begin + 1) < 0);
const planLines = source.slice(begin + marker.length, end).trim().split('\n');
const filteredLines = [];
let omitted = 0;
for (const line of planLines) {
  const match = line.match(/^\s*\['([^']+)', '([^']+)',/);
  assert.ok(match, 'Unexpected campaign syntax');
  const codes = match[2].replace(/^source:/, '').split(',');
  if (codes.every(code => allowed.includes(code))) filteredLines.push(line);
  else {
    assert.ok(codes.every(code => /^SS(?:1[0-9]|2[0-5])$/.test(code)), 'Unexpected unapproved witness');
    omitted++;
  }
}
assert.equal(omitted, 1, 'Unexpected number of excluded reserve cohorts');
assert.equal(filteredLines.length, 25);

// Keep all original per-game assertions. Remove the automatic main function,
// which launches the complete contract and requires its full global roster.
// Only approved plan expressions are evaluated. Reserved rows are never evaluated.
const prefix = source.slice(0, source.indexOf('\nfunction main() {'));
assert.ok(prefix.endsWith('}'));
const originalCheck = prefix.slice(prefix.indexOf('export function checkRun('));
const filteredModule = (prefix + '\nexport const ebgOpenPlan = [\n' + filteredLines.join('\n') + '\n];\n')
  .replace(/\bfrom\s+(['"])(\.[^'"]+)\1/g, (_, quote, specifier) =>
    'from ' + quote + new URL(specifier, contractUrl).href + quote);
const { checkRun, ebgOpenPlan } = await import('data:text/javascript;base64,' +
  Buffer.from(filteredModule).toString('base64'));
const plan = ebgOpenPlan.map(([name, cohort, end, cap], index) => ({
  name, cohort, end: Number(end), cap: Number(cap), start: 1, workers: 1,
  codes: cohort.replace(/^source:/, '').split(','), group: index % groupCount,
}));
assert.ok(plan.every(row => Number.isSafeInteger(row.end) && row.end >= 1 &&
  Number.isSafeInteger(row.cap) && row.cap >= 1));
assert.deepEqual(plan.flatMap(row => row.codes).sort(), allowed);
assert.equal(new Set(plan.map(row => row.name)).size, plan.length);
const partition = Array.from({ length: groupCount }, (_, g) => plan.filter(row => row.group === g));
assert.ok(partition.every(rows => rows.length > 0));
assert.deepEqual(partition.flat().flatMap(row => row.codes).sort(), allowed);
const common = {
  contract: 'scripts/verify-sic-continuity.mjs', contractSha256,
  originalCheckRunSha256: sha256(originalCheck),
  planSha256: sha256(JSON.stringify(plan)), groupCount, permittedGames: allowed,
  reserveCohortsExcluded: omitted, mainRemoved: true, perGameAssertionsUnchanged: true,
  start: 1, workersPerGame: 1, gamesSerialWithinGroup: true,
};
if (listing) {
  console.log(JSON.stringify({ ...common, partition }, null, 2));
} else {
  const output = resolve(args[1]);
  await mkdir(output, { recursive: true });
  const selected = partition[group];
  const journal = join(output, 'group-' + group + '-manifest.json');
  const manifest = { ...common, group, selected, status: 'running', results: [] };
  await writeFile(journal, JSON.stringify(manifest, null, 2) + '\n', { flag: 'wx' });
  const guardFile = join(output, 'group-' + group + '-reserve-guard.mjs');
  await writeFile(guardFile, "import {registerHooks} from 'node:module';\n" +
    "registerHooks({resolve(s,c,n){if(" + reservePath.toString() +
    ".test(s))throw Error('Reserved asset import refused');return n(s,c)}});\n", { flag: 'wx' });
  const env = { ...process.env };
  const clearedStudyOverrides = Object.keys(env).filter(key => key.startsWith('SIC_STUDY_'));
  for (const key of clearedStudyOverrides) delete env[key];
  Object.assign(env, { SIC_STUDY_CONTINUITY: '1', SIC_STUDY_WORKERS: '1', SIC_STUDY_SOLVER: 'sic' });
  manifest.clearedStudyOverrides = clearedStudyOverrides;
  const execute = async (name, childArgs) => {
    const stdout = await open(join(output, name + '.stdout.log'), 'wx');
    const stderr = await open(join(output, name + '.stderr.log'), 'wx');
    try {
      const result = spawnSync(process.execPath, ['--import', guardFile, ...childArgs], {
        cwd: root, env, stdio: ['ignore', stdout.fd, stderr.fd],
      });
      if (result.error) throw result.error;
      assert.equal(result.status, 0, 'Subprocess failed. Inspect ' + name + '.stderr.log');
    } finally {
      await Promise.all([stdout.close(), stderr.close()]);
    }
  };
  try {
    await execute('group-' + group + '-prepare', ['scripts/prepare-python.mjs']);
    for (const row of selected) {
      const receipt = join(output, row.name + '.jsonl');
      const reservation = await open(receipt, 'wx');
      await reservation.close();
      const started = Date.now();
      await execute(row.name, ['scripts/compare-source100.mjs', root, root, receipt, row.cohort,
        String(row.start), String(row.end), String(row.cap)]);
      const content = await readFile(receipt, 'utf8');
      const runs = content.trim().split(/\r?\n/).map(line => JSON.parse(line));
      assert.deepEqual(runs.map(run => run.code).sort(), [...row.codes].sort());
      const assertions = [];
      for (const run of runs) {
        assert.ok(allowed.includes(run.code), 'Unapproved result refused');
        assert.equal(run.start, 1);
        assert.equal(run.initialCompleted, 0);
        assert.equal(run.parallelWorkers, 1);
        assert.equal(run.finish, row.end);
        assert.equal(run.cap, row.cap);
        const checked = checkRun(run);
        assert.equal(run.levels.length, row.end, 'Missing chronological level');
        assertions.push(...checked);
      }
      await writeFile(join(output, row.name + '-assertions.json'), JSON.stringify(assertions, null, 2) + '\n',
        { flag: 'wx' });
      manifest.results.push({ name: row.name, codes: row.codes, receiptSha256: sha256(content),
        elapsedMs: Date.now() - started, passed: true });
      await writeFile(journal, JSON.stringify(manifest, null, 2) + '\n');
      console.log(JSON.stringify({ group, name: row.name, codes: row.codes, passed: true }));
    }
    assert.deepEqual(manifest.results.flatMap(row => row.codes).sort(),
      selected.flatMap(row => row.codes).sort());
    manifest.status = 'passed';
  } catch (error) {
    manifest.status = 'failed';
    manifest.error = String(error);
    throw error;
  } finally {
    await writeFile(journal, JSON.stringify(manifest, null, 2) + '\n');
  }
}
