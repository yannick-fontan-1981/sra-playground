import { registerHooks } from 'node:module';
import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
if (process.env.RS_VIEW) await import('../rs10h/transferts.mjs');
else await import('../rs10g/observer.mjs');
const mode = process.env.RS_READ ?? 'active';
assert.ok(['active', 'without-gain', 'without-value', 'without-source'].includes(mode));
const issued = globalThis.issuedRS,
  save = globalThis.resultRS;
let decisions = [],
  returns = [];
globalThis.issuedRS = (action, board, p, plan) => {
  issued(action, board, p, plan);
  if (p?.readingProof)
    decisions.push({
      at: p.binding.observation_ref,
      level: board.level,
      trial: p.trial,
      proof: p.readingProof,
      prior: p.prior,
      evidence: p.route_refs,
      action,
    });
};
globalThis.seenReading = (p, status, review) =>
  returns.push({ at: p.binding?.observation_ref, status, review });
globalThis.resultRS = (code) => {
  save(code);
  writeFileSync(process.argv[4] + '.' + code + '.readings', JSON.stringify({ mode, decisions, returns }), {
    flag: 'wx',
  });
  decisions = [];
  returns = [];
};
registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    if (!url.endsWith('/sic/measure-and-match.ts')) return m;
    let s = String(m.source);
    const update = (from, to) => {
      assert.equal(s.split(from).length, 2);
      s = s.replace(from, to);
    };
    const anchor = 'const {status,review}=learn(b,a,first,second,p);';
    update(anchor, anchor + 'globalThis.seenReading(p,status,review);');
    if (mode === 'without-source') {
      update('facts,rejected,mask);', 'facts,rejected,mask,scene.choices.length?facts[0]?.prior:undefined);');
    } else if (mode !== 'active')
      update("mask:EvidenceMask='all'", 'mask:EvidenceMask=' + JSON.stringify(mode));
    return { ...m, source: s };
  },
});
