// Run from any directory, with the same Node 24 executable for every check.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const cwd = fileURLToPath(new URL('../../../../', import.meta.url));
const run = (...args) => execFileSync(process.execPath, args, {cwd, encoding:'utf8'});
const reference = run('docs/diagnostics/gsr-algebra/00/reference.mjs');
assert.equal(reference, run('docs/diagnostics/gsr-algebra/00/reference.mjs'));
console.log(reference);
console.log(run('docs/diagnostics/sic-raisonnement-symbolique/rs10l/verify.mjs'));
execFileSync(process.execPath, ['--test', '--test-reporter=spec',
  ...['v6-transition-learning', 'inner-voice-support', 'sic-joint-assignments',
    'sic-inner-voice-histories', 'sic-inner-voice-refutations', 'sic-inner-voice-port-evidence',
    'sic-value-information'].map(name => 'tests/' + name + '.test.ts'),
], {cwd, stdio:'inherit'});
