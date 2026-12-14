import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { readFileSync, appendFileSync } from 'node:fs';
import '../rs05o/native.mjs';
const events = readFileSync(process.env.RS_FIRST, 'utf8').trim().split(/\r?\n/).map(JSON.parse);
const q = events.flatMap((e) => e.questions).find((q) => q.id === 'C26');
const selected = q.evidence.find((e) => e.terms[0] === 'indiceLien').terms;
const report = globalThis.experimentAudit,
  cuts = [];
globalThis.experimentAudit = () => ({ ...report(), cuts });
const trace = process.env.RS_CUT_TRACE;
const log = (value) => {
  if (trace) appendFileSync(trace, JSON.stringify(value) + '\n');
};
globalThis.onEffect = (effect, at) => log({ effect, at });
globalThis.beforePassage = (source, local, actor, reserve) => {
  if (cuts.length || source === q.source)
    log({
      source,
      at: local.position.at,
      actor: !!actor,
      expectedEnergy: local.position.energy,
      reserve,
      expected: local.route[0]?.input,
    });
};
globalThis.cutLink = (source, links) => {
  if (source !== q.source) return links;
  return links.filter(([c, p]) => {
    if (selected[1] !== c || selected[2] !== p) return true;
    log({ cut: { source, c, p } });
    cuts.push({ source, c, p });
    return false;
  });
};
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (url.endsWith('/scripts/check-sic-chronological.mjs')) {
      const src = String(mod.source),
        at = "process.send({ kind:'command-applied'";
      assert.equal(src.split(at).length, 2);
      return { ...mod, source: src.replace(at, 'globalThis.onEffect(effects.at(-1),effects.length);' + at) };
    }
    if (url.endsWith('/sic/inventory-access.ts')) {
      const src = String(mod.source),
        at = 'if (!actor || readInventoryReserve(rows, scene.meter) !== position.energy)';
      assert.equal(src.split(at).length, 2);
      return {
        ...mod,
        source: src.replace(
          at,
          'globalThis.beforePassage(observation.observation_ref,local,actor,readInventoryReserve(rows,scene.meter));' +
            at,
        ),
      };
    }
    if (!url.endsWith('/sic/access-questions.ts')) return mod;
    const src = String(mod.source),
      at = '...links.map(([c, p])';
    assert.equal(src.split(at).length, 2);
    return { ...mod, source: src.replace(at, '...globalThis.cutLink(source,links).map(([c, p])') };
  },
});
