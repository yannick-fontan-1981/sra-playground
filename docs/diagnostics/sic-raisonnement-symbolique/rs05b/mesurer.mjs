// Rejeux ciblés locaux. La campagne stricte des 109 jeux reste sur GitHub.
import { spawnSync } from 'node:child_process';
import { mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const dest = process.argv[2];
assert.ok(dest, 'Indiquer un répertoire de sortie neuf');
mkdirSync(dest, { recursive: true });
const script = (f) => fileURLToPath(new URL(f, import.meta.url));
for (const variant of ['', 'palette', 'reflection']) {
  for (const mode of variant
    ? ['témoin', 'complet']
    : ['témoin', 'complet', 'sans-bca', 'sans-voix', 'forme', 'sans-retour']) {
    const out = join(dest, mode + variant + '.jsonl');
    assert.ok(!existsSync(out), out);
    const r = spawnSync(
      process.execPath,
      [
        '--import',
        new URL('ablation.mjs', import.meta.url).href,
        'scripts/compare-source100.mjs',
        '.',
        '.',
        out,
        'source:CATR,UPST',
        '1',
        '1',
        '100',
      ],
      {
        stdio: 'inherit',
        env: {
          ...process.env,
          SIC_STUDY_SOLVER: 'sic',
          SIC_STUDY_WORKERS: '1',
          SIC_STUDY_CONTINUITY: '1',
          SIC_STUDY_SOURCE_INTERFACE: variant,
          RS05B: mode,
        },
      },
    );
    assert.equal(r.status, 0);
  }
}
assert.equal(spawnSync(process.execPath, [script('preuves.mjs'), dest], { stdio: 'inherit' }).status, 0);
