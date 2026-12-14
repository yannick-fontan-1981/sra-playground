import '../rs06s/native.mjs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
const audit = globalThis.experimentAudit,
  explanations = [];
globalThis.experimentAudit = () => ({ ...audit(), explanations });
globalThis.logLabel = (before, p) =>
  explanations.push({
    source: before.observation_ref,
    level: before.levels_completed + 1,
    palette: before.palette ?? [],
    recommendation: p.recommendation,
    legacy: p.steps[0].resolutionExplanation,
    situation: p.sicSituationCard.situation,
  });
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/sic/labeled-sequence.ts')) return mod;
    const source = String(mod.source);
    const token = 'record(before, after, _command, first, second, proposal, _index, frames = []) {';
    assert.equal(source.split(token).length, 2);
    return { ...mod, source: source.replace(token, token + 'globalThis.logLabel(before,proposal);') };
  },
});
