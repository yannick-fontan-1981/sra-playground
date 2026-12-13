import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

assert.ok(process.argv[2] && process.argv[3], 'Indiquer un répertoire neuf et le checkout témoin RS-05B préparé');
const root = resolve(process.argv[2]),
  base = resolve(process.argv[3]);
assert.equal(
  spawnSync('git', ['rev-parse', 'HEAD'], { cwd: base, encoding: 'utf8' }).stdout.trim(),
  '202035edbfc11ee707c90b2d6b17695657b24f97',
);
mkdirSync(root);
const dest = join(root, 'final');
mkdirSync(dest);
const run = (args, env = {}, cwd = process.cwd()) => {
  const p = spawnSync(process.execPath, args, { cwd, stdio: 'inherit', env: { ...process.env, ...env } });
  assert.equal(p.status, 0);
};
const hook = new URL('ablation.mjs', import.meta.url).href;
const strict = ['scripts/check-sic-chronological.mjs', 'CONN', 'auto'];
// Utiliser le moteur de chaque version sans instrumentation pour les parties strictes.
for (const mode of ['base', 'complet']) {
  const out = mode === 'base' ? join(root, 'avant.jsonl') : join(dest, 'strict.jsonl');
  const env = {
    RS05C: mode,
    SIC_REPLAY_REFERENCES: 'docs/architecture/sic-replay-reference-levels-20261126.json',
  };
  run([...strict, out, '1', 'sic'], env, mode === 'base' ? base : process.cwd());
}
for (const variant of ['', 'reflection', 'palette', 'longueurs', 'pivot', 'formes', 'transpose']) {
  for (const mode of variant
    ? ['base', 'complet']
    : ['base', 'forme', 'ligne', 'sans-bca', 'sans-voix', 'complet', 'direct']) {
    run(
      [
        '--import',
        hook,
        'scripts/compare-source100.mjs',
        '.',
        '.',
        join(dest, mode + variant + '.jsonl'),
        'source:CONN',
        '1',
        '1',
        '100',
      ],
      {
        SIC_STUDY_SOLVER: 'sic',
        SIC_STUDY_WORKERS: '1',
        SIC_STUDY_CONTINUITY: '1',
        SIC_STUDY_SOURCE_INTERFACE: variant,
        RS05C: mode,
      },
    );
  }
}
run([fileURLToPath(new URL('preuves.mjs', import.meta.url)), dest]);
