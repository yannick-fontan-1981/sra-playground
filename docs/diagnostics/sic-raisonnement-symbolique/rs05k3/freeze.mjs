// Run on a clean code revision before exposing the first reserved decision.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import {
  historicalReplayReferences,
  replayCampaignBudgets,
} from '../../../../scripts/sic-replay-budgets.mjs';
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const digest = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
const read = (file) => JSON.parse(readFileSync(file));
const k = 'docs/diagnostics/sic-raisonnement-symbolique/rs05k3';
const path = k + '/freeze.json';
const before = 'docs/architecture/sic-v8-level6-campaign-7bb9f152.json';
const refs = 'docs/architecture/sic-replay-reference-levels-20261126.json';
const historical = historicalReplayReferences(read(before));
const games = ['CGWL', 'ESCT'];
const manifest = {
  revision: git('rev-parse', 'HEAD'),
  runtime: process.version,
  created: new Date().toISOString(),
  files: Object.fromEntries(
    [
      'package-lock.json',
      before,
      refs,
      'scripts/check-sic-chronological.mjs',
      'scripts/sic-replay-budgets.mjs',
      ...git(
        'ls-files',
        k + '/*.mjs',
        k + '/reuse.json',
        'src/sic/inner-voice-*.ts',
        'src/sic/reception-*.ts',
      ).split('\n'),
    ].map((f) => [f, digest(f)]),
  ),
  baseline: { knownGeometricDetections: [57, 57], credits: [6, 6], gestures: [167, 118] },
  order: games,
  workers: 1,
  level: 1,
  target: 6,
  solver: 'sic',
  relationMode: 'observe',
  budgets: games.map((code) => replayCampaignBudgets(code, 6, historical, read(refs))),
  thresholds: { maxGestureIncrease: 0, maxWallMs: 600000, maxCpuMs: 600000, maxPeakBytes: 4294967296 },
  calibration: read(process.argv[2]).rivals.usage,
  memory: 'Fresh copy of the same CWSE trial 3 conditional hypothesis per game and level. No imported plans.',
  seeds:
    'Chronological runner fixed UUID. No stochastic arbitration. Ties or no supported candidate retain SIC.',
  models: ['oriented-position', 'same-signature', 'all-positions', 'later-window', 'no-response'],
  horizon: 'One returned public sample. No terminal utility or certainty outside represented models.',
  limits: { models: 16, experiments: 32, steps: 1, nodes: 32 },
  arms: {
    A: 'SIC command',
    B: 'best worst independent continuation cost',
    C: 'B then restoration tie-break',
    D: 'common observable policy, then restoration tie-break',
    E: 'remove C02 requirement',
    F: 'remove source and dependent rule',
    G: 'remove another available command fact',
    H: 'rotate visible palette by three slots, preserve command interface',
  },
  criterion:
    'Compare choices live before ticket issue. Only A executes. A differing command ends the shared prefix. No gain inferred beyond that point. No invocation or equal command is not causal transfer. Require a D command change with F and stability with G, then paid native trajectory for a gain.',
};
assert.equal(git('status', '--porcelain'), '');
writeFileSync(path, JSON.stringify(manifest, null, 2) + '\n', { flag: 'wx' });
console.log(manifest.revision, digest(path));
