import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import '../rs07l/native.mjs';
const audit = globalThis.experimentAudit,
  choices = [];
globalThis.experimentAudit = () => ({ ...audit(), choices });
globalThis.trackTransfer = (before, offer, index) => {
  const { source, destination, expected } = offer.move;
  const q = offer.resources.find((q) => q.id === 'C04' && q.probe[1] === 'transfer/' + source);
  assert.equal(q.source, offer.binding.observation_ref);
  assert.equal(Number(q.forecasts[0][3]), expected[destination].at(-1));
  choices.push({ source: before.observation_ref, index, phase: offer.phase, move: offer.move, question: q });
};
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (!url.endsWith('/sic/learn-support-moves.ts')) return r;
    const token = 'async record(before, after, _command, first, second, offer, index) {';
    assert.equal(String(r.source).split(token).length, 2);
    r.source = String(r.source).replace(token, token + ' globalThis.trackTransfer(before,offer,index);');
    return r;
  },
});
