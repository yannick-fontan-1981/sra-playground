import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2];
const log = (tag, ext) =>
  readFileSync(join(dir, '08' + tag, 'start', 'SS15.actions' + ext), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);
const records = log('W', '.passage');
let refused;
globalThis.refusal = (control, gate) => {
  refused = { control, gate };
};

const loader = registerHooks({
  load(url, c, next) {
    const mod = next(url, c);
    if (url.endsWith('/sic/observed-actor-composition.ts'))
      return { ...mod, source: mod.source + '\nexport {decode};' };
    if (url.endsWith('/sic/motion-transfer.ts')) {
      const marker = 'if (reserved.has(site(pad))) return;';
      assert.ok(String(mod.source).includes(marker));
      return {
        ...mod,
        source: String(mod.source).replace(
          marker,
          'if (reserved.has(site(pad))) return void globalThis.refusal(pad,key);',
        ),
      };
    }
    return mod;
  },
});
const { decode } = await import('../../../../src/sic/observed-actor-composition.ts');
const { preserveMotion, transferMotion } = await import('../../../../src/sic/motion-transfer.ts');
const { study: m, b, a, rows: screen } = records.find((t) => t.kind === 'effect' && t.b.revision === 299);
const mem = preserveMotion(m, b, a);
assert.equal(mem.subjects.proofs.length, 3);
const scene = decode(screen, m.shape, { plates: [], supports: {}, gates: {}, goals: [], switches: {} });
const study = transferMotion(mem, scene, m.shape, a);

loader.deregister();
assert.equal(study, undefined);
assert.ok(refused);
const gates = [...scene.tiles]
  .filter(([, t]) => t.gate)
  .map(([cell, t]) => ({ cell, rim: t.pixels[0], ...t.gate }));
const controls = scene.plates.map((cell) => ({ cell, accent: scene.tiles.get(cell).plateAccent }));
const gestures = log('W', '').filter((t) => t.level === 5);
const counts = (name) =>
  Object.fromEntries(
    [...new Set(gestures.map((t) => t[name]))].map((k) => [k, gestures.filter((t) => t[name] === k).length]),
  );
const summary = {
  source: a.observation_ref,
  proofs: mem.subjects.proofs,
  gates,
  controls,
  refused,
  strategies: counts('strategy'),
  questions: [...new Set(gestures.flatMap((t) => t.questions))],
};
writeFileSync(new URL('frontiere.json', import.meta.url), JSON.stringify(summary, null, 2) + '\n');
console.log(gates, controls, refused, summary.strategies, summary.questions);
