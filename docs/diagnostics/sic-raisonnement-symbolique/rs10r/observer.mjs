import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import '../rs10q/observer.mjs';
const before = globalThis.issuedRS,
  save = globalThis.resultRS;
const probes = [];
globalThis.issuedRS = (command, board, p, plan) => {
  before(command, board, p, plan);
  if (p.reach) probes.push({ at: p.binding.observation_ref, test: p.reach });
};
globalThis.receiveProbe = (trial) => {
  if (!trial) return;
  const found = probes.find((p) => p.at === trial.source);
  if (found) found.actual = trial;
};
globalThis.resultRS = (code) => {
  save(code);
  writeFileSync(process.argv[4] + '.' + code + '.probes.gz', gzipSync(JSON.stringify(probes), { level: 9 }), {
    flag: 'wx',
  });
};
registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    if (!url.endsWith('/sic/framed-reception.ts')) return m;
    const s = String(m.source),
      key = 'if (trial?.withinExtent === false)';
    assert.equal(s.split(key).length, 2);
    return { ...m, source: s.replace(key, 'globalThis.receiveProbe(trial);' + key) };
  },
});
