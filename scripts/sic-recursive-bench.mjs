import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { acquisition, composition } from './sic-recursive-cycles.mjs';
import { articulationCase } from './sic-recursive-articulation.mjs';
import { compareNativeTrials } from './sic-recursive-native-trials.mjs';
import { digest, generatedPrimitives, pilotCases } from './sic-recursive-pilots.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
const read = path => readFileSync(resolve(root, path), 'utf8');
const extensions = {
  P01: ['v6-native-observer.test.ts'],
  P02: ['sic-cursor-role-memory.test.ts'],
  P03: ['sic-feedback-partitions.test.ts'],
  P04: ['sic-public-input-exploration.test.ts'],
  P06: ['sic-p05-typed-child.test.ts'],
  P08: ['v6-shared-series.test.ts'],
  P10: ['sic-observed-pressure-reserve.test.ts'],
  P11: ['sic-continuity-contract.test.mjs'],
  P12: ['sic-directional-return.test.ts'],
  P13: ['sic-compose-transport.test.ts'],
  P15: ['sic-strategy-agenda.test.ts'],
};
const sealed = /^SS(?:09|1[0-9]|2[0-5])$/;
// The three witnesses outside the regular catalogue have separate, documented sessions.
const witnessProfiles = {
  D96: { cap: 600, session: '24', opening: 'native', name: 'rooted-recovery' },
  D97: { cap: 600, session: 'none', opening: 'native', name: 'action-coverage' },
  D98: { cap: 600, session: 'none', opening: 'active', name: 'opening-curiosity' },
};
const catalogueProfile = { cap: 16, session: '16', opening: 'native', name: 'catalogue' };

function catalog() {
  const matrix = read('docs/architecture/sic-v8-composition-des-98-strategies.md');
  const native = read('docs/architecture/sic-v8-strategies-observees.md');
  const witnesses = new Map([...native.matchAll(/^\| ([^|]+) \| ([^ |][^|]*) \| ([A-Z0-9]+) · N(\d+) · (\d+) · `(ACTION\d+)` \|/gm)]
    .map(([, title, owners, game, level, action, command]) => [title.trim(),
      { owners: [...owners.matchAll(/`([^`]+)`/g)].map(match => match[1]), game, level: +level, action: +action, command }]));
  const primitives = [...matrix.matchAll(/^\| (P\d{2}) \| ([^|]+) \|/gm)].map(([, id, title]) =>
    ({ id, title: title.trim(), adapter: generatedPrimitives.includes(id) ? 'certified-generated' : 'existing-contracts' }));
  const entries = [...matrix.matchAll(/^\| (\d+) \| ([^|]+) \| ([^|]+) \|/gm)].map(([, n, title, sequence]) => {
    const id = 'D' + n.padStart(2, '0'), witness = witnesses.get(title.trim());
    if (!witness || sealed.test(witness.game)) throw new Error('Unusable source witness for ' + id);
    const steps = sequence.match(/P\d{2}/g);
    return { id, title: title.trim(), contracts: [...new Set(steps)], steps, witness, adapter: 'source-witness' };
  });
  assert.deepEqual(primitives.map(row => row.id), Array.from({ length: 15 }, (_, i) => 'P' + String(i + 1).padStart(2, '0')));
  assert.deepEqual(entries.map(row => row.id), Array.from({ length: 98 }, (_, i) => 'D' + String(i + 1).padStart(2, '0')));
  if (entries.some(row => row.contracts.some(id => !primitives.some(item => item.id === id)))) throw new Error('Unknown contract in the matrix');
  return { primitives, entries };
}

const { positionals: [mode], values } = parseArgs({ allowPositionals: true, options: {
  out: { type: 'string' }, primitive: { type: 'string' }, from: { type: 'string' },
  before: { type: 'string' }, after: { type: 'string' },
  split: { type: 'string', default: 'development' }, count: { type: 'string', default: '1024' },
  seed: { type: 'string', default: '1742901' }, ids: { type: 'string' }, 'allow-dirty': { type: 'boolean' },
} });
const count = Number(values.count), seed = Number(values.seed);
if (!['catalog', 'pilot', 'acquire', 'compose', 'extend', 'witness', 'articulate', 'mix', 'native-compare'].includes(mode) || !values.out
  || !['development', 'qualification'].includes(values.split)
  || !Number.isSafeInteger(count) || count < 1 || !Number.isSafeInteger(seed) || seed < 0 || seed > 0xffffffff)
  throw new Error('Use catalog|pilot|acquire|compose|extend|witness|articulate|mix|native-compare with --out, positive --count and uint32 --seed');
const reportPath = resolve(values.out);
const dirty = () => git('status', '--porcelain', '--untracked-files=all', '--', 'src', 'scripts', 'tests', 'docs/architecture');
const sha = git('rev-parse', 'HEAD'), sourceTree = git('rev-parse', 'HEAD:src'), dirtyStart = dirty();
if (dirtyStart && !values['allow-dirty']) throw new Error('The bench requires committed code');
const registry = catalog();

let results;
switch (mode) {
  case 'catalog': results = registry; break;
  case 'native-compare': {
    if (!values.before || !values.after) throw new Error('Supply both native JSONL receipts with --before and --after');
    const readTrials = path => readFileSync(resolve(path), 'utf8').trim().split(/\r?\n/).map(line => JSON.parse(line));
    results = compareNativeTrials(readTrials(values.before), readTrials(values.after), sealed);
    break;
  }
  case 'pilot': results = [...pilotCases(values.primitive, values.split, count, seed)]; break;
  case 'articulate': {
    const entries = [...registry.primitives.map(row => ({ ...row, steps: [row.id] })), ...registry.entries];
    const requested = values.ids?.split(',') ?? entries.map(row => row.id);
    results = requested.flatMap(id => {
      const entry = entries.find(row => row.id === id);
      if (!entry) throw new Error('Unknown contract ' + id);
      const cases = [], seen = new Set();
      for (let i = 0; cases.length < count; i++) {
        if (i === count * 30) throw new Error('Structural cases exhausted for ' + id);
        const row = articulationCase(id, entry.steps, values.split, seed, i);
        if (seen.has(row.signature)) continue;
        seen.add(row.signature);
        cases.push(row);
      }
      return cases;
    });
    break;
  }
  case 'mix': {
    const recipes = registry.entries.map(row => row.steps);
    const known = new Set(recipes.map(steps => steps.join(',')));
    const novel = new Map();
    const split = values.split === 'development' ? 0 : 1;
    for (const left of recipes) for (const right of recipes) {
      for (let prefix = 1; prefix <= Math.min(4, left.length); prefix++) {
        for (let suffix = 2; suffix <= Math.min(4, right.length); suffix++) {
          const sequence = [...left.slice(0, prefix), ...right.slice(-suffix)];
          const key = sequence.join(',');
          if (!known.has(key) && !novel.has(key) && parseInt(digest(key).slice(-1), 16) % 2 === split) {
            novel.set(key, sequence);
          }
        }
      }
    }
    const shuffled = [...novel.keys()].map(key => ({ key, order: digest([seed, key]) }))
      .sort((a, b) => a.order.localeCompare(b.order)).map(row => row.key);
    if (shuffled.length < count) throw new Error('Not enough distinct novel mixes');
    results = shuffled.slice(0, count).map((key, i) =>
      articulationCase('mix-' + key, novel.get(key), values.split, seed, i));
    break;
  }
  case 'acquire': results = Array.from({ length: count }, (_, i) => acquisition(seed, i)); break;
  case 'compose': {
    if (!values.from) throw new Error('Supply --from with the acquisition receipt');
    const prior = JSON.parse(readFileSync(resolve(values.from), 'utf8'));
    assert.equal(prior.mode, 'acquire');
    assert.equal(prior.seed, seed);
    assert.equal(prior.split, values.split);
    assert.equal(prior.digest, digest(prior.results));
    assert.equal(prior.results.length, count);
    results = prior.results.map((row, index) => composition(seed, index, row));
    break;
  }
  case 'extend': results = Object.entries(extensions).map(([id, files]) => {
    const run = spawnSync(process.execPath, ['--test', '--test-reporter=tap', ...files.map(file => 'tests/' + file)],
      { cwd: root, encoding: 'utf8', timeout: 180000 });
    const output = run.stdout ?? '';
    const tests = Number(output.match(/^# tests (\d+)$/m)?.[1] ?? 0);
    return { id, pass: run.status === 0 && tests > 0, tests, files, digest: digest(output.replace(/duration_ms: [\d.]+/g, 'duration_ms')) };
  }); break;
  case 'witness': {
    const selected = values.ids?.split(',') ?? [];
    if (!selected.length) throw new Error('Specify source witness IDs with --ids');
    results = selected.map(id => {
      const entry = registry.entries.find(row => row.id === id);
      if (!entry) throw new Error('Unknown witness ' + id);
      const { game, level, action, command } = entry.witness;
      const profile = witnessProfiles[id] ?? catalogueProfile;
      const path = resolve(dirname(reportPath), id + '.source.jsonl');
      if (sealed.test(game)) throw new Error('Sealed game');
      mkdirSync(dirname(path), { recursive: true });
      const run = spawnSync(process.execPath, ['scripts/compare-source100.mjs', '.', '.', path, 'source:' + game, '1', String(level), String(profile.cap)],
        { cwd: root, encoding: 'utf8', timeout: 150000, env: { ...process.env,
          SIC_STUDY_WORKERS: '1', SIC_STUDY_CONTINUITY: '1', SIC_STUDY_STRATEGY_WITNESSES: '1',
          SIC_STUDY_WITNESS_SESSION_CAP: profile.session, SIC_STUDY_WITNESS_OPENING: profile.opening } });
      if (run.status !== 0) return { id, pass: false, game, level, reason: run.error?.code ?? 'source-run-failed' };
      const capture = JSON.parse(readFileSync(path, 'utf8').trim().split(/\r?\n/).at(-1));
      if (capture.error || capture.code !== game || capture.solver !== 'native' || capture.start !== 1 || capture.cap !== profile.cap
        || capture.initialCompleted !== 0 || !Array.isArray(capture.executedTickets)) {
        return { id, pass: false, game, level, reason: 'invalid-native-capture' };
      }
      const tickets = capture.executedTickets;
      const expected = entry.witness.owners.slice(1).filter(value => value !== 'experiment');
      const matched = tickets.find(ticket => ticket.level === level && ticket.action === command && ticket.outcomeCount === 1
        && ticket.witness?.family === entry.witness.owners[0] && expected.every(owner => ticket.witness.identifiers.includes(owner)));
      return { id, pass: !!matched, game, level, profile: profile.name, referenceAction: action, replayed: tickets.length,
        ...(matched ? { matchedAction: tickets.indexOf(matched) + 1 } : { reason: 'witness-not-seen' }) };
    });
  }
}
if (git('rev-parse', 'HEAD') !== sha || dirty() !== dirtyStart) throw new Error('Bench inputs changed during the run');
const rows = Array.isArray(results) ? results : [];
const report = { mode, split: values.split, seed, count: rows.length, sha, sourceTree, dirty: Boolean(dirtyStart),
  summary: { passed: rows.filter(row => row.pass).length, failed: rows.filter(row => !row.pass).length,
    ...(mode === 'catalog' ? { registered: registry.primitives.length + registry.entries.length } : {}) },
  results, digest: digest(results) };
mkdirSync(dirname(reportPath), { recursive: true });
writeFileSync(reportPath, JSON.stringify(report) + '\n', { flag: 'wx' });
console.log(JSON.stringify({ mode, split: values.split, sha, ...report.summary, digest: report.digest,
  firstFailure: rows.find(row => !row.pass)?.id ?? rows.find(row => !row.pass)?.signature ?? null }));
