import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import '../rs10p/observer.mjs';
const issued = globalThis.issuedRS,
  save = globalThis.resultRS;
const frames = [];
globalThis.issuedRS = (command, board, p, plan) => {
  issued(command, board, p, plan);
  if (p.kind !== 'sic_framed_reception') return;
  const { local, offer } = p;
  frames.push({
    at: p.binding.observation_ref,
    offer,
    local,
    choice: p.steps[0].resolutionExplanation?.choice,
    phase: p.phasePlan,
    source: p.reception,
  });
};
globalThis.receivedRole = (ref, props) => {
  const observed = frames.find((f) => f.at === ref);
  if (observed) observed.return = props;
};
globalThis.resultRS = (code) => {
  save(code);
  if (frames.length)
    writeFileSync(
      process.argv[4] + '.' + code + '.receipts.gz',
      gzipSync(JSON.stringify(frames), { level: 9 }),
      { flag: 'wx' },
    );
};
registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    if (!url.endsWith('/sic/framed-reception.ts')) return m;
    let s = String(m.source);
    const insert = (needle, line) => {
      assert.equal(s.split(needle).length, 2);
      s = s.replace(needle, needle + '\n' + line);
    };
    insert(
      'const witness = observedFramedArrival(proposal, first, animation ?? []);',
      'globalThis.receivedRole(before.observation_ref,{observed,witness,animation});',
    );
    insert(
      'const effect = frameReturnEvidence(receipt, span);',
      'globalThis.receivedRole(before.observation_ref,{observed,receipt,span,effect});',
    );
    return { ...m, source: s };
  },
});
