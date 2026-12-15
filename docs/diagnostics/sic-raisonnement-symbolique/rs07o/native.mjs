import '../rs05o/native.mjs';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';

// Select a single premise in a reference observation, independently of which reader wins after withdrawal.
const { RS_WITHDRAW: id, RS_REFERENCE: file } = process.env;
assert.ok(['C05', 'C22', 'C16', 'C17'].includes(id));
const events = JSON.parse(readFileSync(file)).experiment.interactions;
const anchor = id === 'C05' ? events[0] : id === 'C22' ? events.find((e) => e.push) : null;
const fact = anchor?.questions
  .filter((q) => q.id === id && (id === 'C05' || q.probe[2] === anchor.input.action_ref))
  .at(-1)
  .evidence.at(-1).terms;
const removed = new Map(),
  audit = globalThis.experimentAudit;
globalThis.experimentAudit = () => ({ ...audit(), withdrawals: [...removed.values()] });
const frame = (s) => s.slice(s.indexOf(':epoch:'));
globalThis.removePremise = (source, facts) => {
  if (anchor && frame(source) !== frame(anchor.source)) return facts;
  return facts.filter((terms) => {
    const cut = fact
      ? JSON.stringify(terms) === JSON.stringify(fact)
      : terms[0] === (id === 'C16' ? 'effet' : 'transition');
    if (cut) removed.set(JSON.stringify([source, terms]), { source, terms });
    return !cut;
  });
};
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (!url.endsWith('/sic/interaction-questions.ts')) return r;
    const s = String(r.source),
      token = 'facts.map((terms)';
    assert.equal(s.split(token).length, 2);
    return { ...r, source: s.replace(token, 'globalThis.removePremise(source,facts).map((terms)') };
  },
});
