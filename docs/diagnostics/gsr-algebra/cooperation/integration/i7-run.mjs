// A withdrawal is performed by the existing meter at proposal time. Never replay a solution.
import { execFileSync } from 'node:child_process';
import { readFileSync, copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import plan from './i7-withdraw.json' with { type: 'json' };
const [arm, batch, root] = process.argv.slice(2);
const runner = join(import.meta.dirname, 'i1-run.mjs');
const run = (...args) => execFileSync(process.execPath, [runner, ...args], { stdio: 'inherit' });
if (arm !== 'relay') run(arm, batch, root);
else {
  const codes = JSON.parse(
    execFileSync(process.execPath, [runner, 'active', batch, root], {
      env: { ...process.env, GSA_BATCH_CODES: '1' },
    }),
  );
  function trial(code, label, withdraw) {
    const folder = join(root, label);
    run('active', code, folder, 'auto', withdraw);
    const dest = join(root, 'receipts', label);
    mkdirSync(dest, { recursive: true });
    const key = code + '.active.';
    for (const suffix of ['json', '0.gz', '1.gz', '2.gz'])
      copyFileSync(join(folder, 'receipts', key + suffix), join(dest, key + suffix));
    const read = (i) => gunzipSync(readFileSync(join(dest, key + i + '.gz'))).toString();
    const r = JSON.parse(read(0));
    const actions = read(2)
      .trim()
      .split('\n')
      .map((l) => JSON.parse(l))
      .filter((x) => x[0] === 'effect');
    if (actions.some((x) => x[3] === withdraw)) throw Error('Withdrawal bypassed ' + code);
    const n = r.levelStats.filter((l) => l.won).reduce((s, l) => s + l.actions, 0);
    return actions.slice(0, n).map((x) => x[3]);
  }
  const failed = [];
  for (const code of codes) {
    try {
      const [first, known] = plan[code];
      const played = trial(code, 'minus', first);
      // Prefer a substitute absent in the previous campaign. Test its removal independently from level one.
      const second = played.find((f) => !known.includes(f)) ?? played[0];
      if (second) trial(code, 'reverse', second);
    } catch (e) {
      failed.push(code);
      console.error(code, e.message);
    }
  }
  if (failed.length) throw Error('Incomplete: ' + failed.join(','));
}
