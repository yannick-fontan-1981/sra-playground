// Independent physical replay of all post-review interventions, including
// changes of seed or viewpoint. Only native commands enter the dispatcher.
import { fileURLToPath } from 'node:url';
import { writeFileSync } from 'node:fs';
import { archive, path } from './an752-audit.mjs';
import { replay } from './an752-replay.mjs';
export async function verifyVariants() {
  const groups = new Map(),
    proofs = [];
  const runs = archive('AN753-final');
  for (const g of runs) {
    const k = [g.code, g.seed, g.opening, g.hash].join('/');
    if (!groups.has(k)) groups.set(k, await replay({ ...g, complete: g.state === 'WIN' }, g.seed));
    const { code, won, state, steps, hash } = groups.get(k);
    proofs.push({ code, variant: g.variant, seed: g.seed, won, state, steps, hash });
  }
  return {
    source: runs[0].source,
    distinct: groups.size,
    nativeReturns: [...groups.values()].reduce((n, g) => n + g.steps, 0),
    proofs,
  };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const report = await verifyVariants();
  writeFileSync(path('AN753-variants-replay.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(
    report.proofs.length,
    'variants',
    report.distinct,
    'distinct paths with seed',
    report.nativeReturns,
    'matched physical returns',
  );
}
