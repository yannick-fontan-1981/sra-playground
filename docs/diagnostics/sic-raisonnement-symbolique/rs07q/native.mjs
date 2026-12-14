import '../rs06x/native.mjs';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
const policy = process.env.RS_CUT ?? 'none';
assert.ok(['none', 'parts', 'rhythm'].includes(policy));
const archive = JSON.parse(readFileSync('.sic-iv08/06X/SMLP.jsonl')).experiment.composed;
const frame = (s) => s.slice(s.indexOf(':epoch:'));
const targets = archive.filter((e) => e.ready && e.actors.length > 2);
assert.equal(targets.length, 3);
const firstAnimation = archive.find((e) => e.timing);
const audit = globalThis.experimentAudit,
  cuts = new Map();
globalThis.experimentAudit = () => ({ ...audit(), cuts: [...cuts.values()] });
globalThis.withdraw = (source, facts) => {
  const index = targets.findIndex((t) => frame(t.source) === frame(source));
  if (policy === 'parts' && index >= 0) {
    const role = ['critère', 'offre', 'variable'][index],
      criterion = targets[index].parts.at(-1).criterion;
    const reduced = facts.filter((f) => f[0] !== role || f.at(-1) !== criterion);
    if (reduced.length !== facts.length) cuts.set(source, { source, role, criterion });
    return reduced;
  }
  if (
    policy === 'rhythm' &&
    frame(source) === frame(firstAnimation.after) &&
    facts[0]?.[0] === 'succession'
  ) {
    cuts.set(source, { source, role: 'succession' });
    return facts.slice(0, 1);
  }
  return facts;
};
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (!url.endsWith('/sic/composed-questions.ts')) return r;
    const s = String(r.source),
      token = 'facts.map((terms)';
    assert.equal(s.split(token).length, 2);
    return { ...r, source: s.replace(token, 'globalThis.withdraw(source,facts).map((terms)') };
  },
});
