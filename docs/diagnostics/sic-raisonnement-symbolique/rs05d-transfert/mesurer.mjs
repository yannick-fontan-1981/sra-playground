import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const [folder, old, intermediate] = process.argv.slice(2);
assert.ok(folder && old && intermediate, 'Dossier neuf, copie RS-05D initiale et copie intermédiaire attendus');
const base = resolve(old),
  first = resolve(intermediate),
  root = resolve(folder),
  candidate = process.cwd();
function command(cwd, exe, args, opts = {}) {
  const p = spawnSync(exe, args, { cwd, encoding: 'utf8', ...opts });
  assert.equal(p.status, 0, p.stderr ?? args.join(' '));
  return p.stdout?.trim();
}
for (const [cwd, commit] of [
  [base, 'bb6e963876d24e4b32e2291813e1da8275e94617'],
  [first, 'c03a026583f89e443bc661fcd5a704f619d020d2'],
  [candidate, '52ab5c689e050be9ae129baf62c09f6b7fd4bcea'],
]) {
  command(cwd, 'git', ['diff', '--exit-code', commit, '--', 'src', 'scripts']);
}
mkdirSync(root);
const file = (name) => join(root, name + '.jsonl');
function run(cwd, args, env = {}) {
  command(cwd, process.execPath, args, { stdio: 'inherit', env: { ...process.env, ...env } });
}
const hook = new URL('../rs05d/ablation.mjs', import.meta.url).href;
const compare = new URL('temoin.mjs', import.meta.url).href;
function trial(cwd, name, mode = 'complet', variant = '') {
  const frozen = cwd === base;
  const extra = frozen || (mode === 'complet' && !variant) ? [] : ['--import', compare];
  run(
    cwd,
    [
      ...extra,
      '--import',
      hook,
      'scripts/compare-source100.mjs',
      '.',
      '.',
      file(name),
      'source:RECR',
      '1',
      variant ? '2' : '6',
      '100',
    ],
    {
      SIC_STUDY_SOLVER: 'sic',
      SIC_STUDY_WORKERS: '1',
      SIC_STUDY_CONTINUITY: '1',
      SIC_STUDY_SOURCE_INTERFACE: variant,
      RS05D: frozen ? 'projection' : 'complet',
      TEST_ROLE: mode,
    },
  );
}
for (const [cwd, name] of [
  [base, 'avant'],
  [first, 'apres'],
  [candidate, 'strict'],
]) {
  run(cwd, ['scripts/check-sic-chronological.mjs', 'RECR', 'auto', file(name), '1', 'sic'], {
    SIC_REPLAY_REFERENCES: 'docs/architecture/sic-replay-reference-levels-20261126.json',
  });
}
run(candidate, ['scripts/check-sic-chronological.mjs', 'S5I5', 'auto', file('autre'), '1', 'sic'], {
  SIC_REPLAY_REFERENCES: 'docs/architecture/sic-replay-reference-levels-20261126.json',
});
trial(base, 'direct');
trial(first, 'essai');
trial(candidate, 'final');
for (const mode of ['premier', 'imitation', 'sans-bca', 'sans-voix']) trial(candidate, 'final-' + mode, mode);
for (const variant of ['palette', 'panneau']) trial(candidate, 'final-' + variant, 'complet', variant);
trial(candidate, 'final-panneau-simple', 'premier', 'panneau');
run(candidate, [fileURLToPath(new URL('preuves.mjs', import.meta.url)), root]);
