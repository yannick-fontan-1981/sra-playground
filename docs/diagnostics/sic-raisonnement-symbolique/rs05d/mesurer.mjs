import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

assert.ok(process.argv[2] && process.argv[3], 'Indiquer un dossier neuf et le checkout témoin RS-05C préparé');
const root = resolve(process.argv[2]),
  base = resolve(process.argv[3]);
const git = (...args) => {
  const p = spawnSync('git', args, { cwd: base, encoding: 'utf8' });
  assert.equal(p.status, 0);
  return p.stdout.trim();
};
assert.equal(git('rev-parse', 'HEAD'), 'ea1c2bed338dd92db18d4fb1e7a6ae59159c11d7');
assert.equal(git('status', '--porcelain', '--', 'src', 'scripts'), '');
mkdirSync(root);
const out = join(root, 'verification');
mkdirSync(out);
function run(args, env = {}, cwd = process.cwd()) {
  const p = spawnSync(process.execPath, args, { cwd, stdio: 'inherit', env: { ...process.env, ...env } });
  assert.equal(p.status, 0);
}
function strict(codes, file, cwd) {
  run(
    ['scripts/check-sic-chronological.mjs', codes, 'auto', file, '1', 'sic'],
    { SIC_REPLAY_REFERENCES: 'docs/architecture/sic-replay-reference-levels-20261126.json' },
    cwd,
  );
}
function trial(code, mode, variant = '') {
  const direct = mode === 'direct';
  const hook = new URL(direct ? '../rs05c/ablation.mjs' : 'ablation.mjs', import.meta.url);
  const file = direct ? join(root, 'direct.jsonl') : join(out, [code, mode, variant, 1].join('-') + '.jsonl');
  run(
    [
      '--import',
      hook.href,
      'scripts/compare-source100.mjs',
      '.',
      '.',
      file,
      'source:' + code,
      '1',
      code === 'LP85' ? '8' : '1',
      '100',
    ],
    {
      SIC_STUDY_SOLVER: 'sic',
      SIC_STUDY_WORKERS: '1',
      SIC_STUDY_CONTINUITY: '1',
      SIC_STUDY_SOURCE_INTERFACE: variant,
      [direct ? 'RS05C' : 'RS05D']: mode,
    },
    direct ? base : process.cwd(),
  );
}
strict('LP85', join(root, 'base-strict.jsonl'), base);
strict('LP85,CONN', join(out, 'strict.jsonl'));
for (const mode of ['direct', 'exact', 'sans-memoire', 'sans-bca', 'sans-voix', 'complet', 'projection'])
  trial('LP85', mode);
for (const variant of ['', 'formes', 'transpose']) {
  trial('CONN', 'complet', variant);
  if (variant) trial('CONN', 'sans-memoire', variant);
  if (variant === 'transpose')
    for (const arm of ['sans-revision', 'appui', 'projection']) trial('CONN', arm, variant);
}
run([fileURLToPath(new URL('preuves.mjs', import.meta.url)), root]);
