// Observe the production solver. No experimental reader or candidate is injected.
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { appendFileSync } from 'node:fs';
const openings = [],
  events = [];
const bySource = new Map();
globalThis.questionOpened = (source, id, evidence) => {
  let items = bySource.get(source);
  if (!items) bySource.set(source, (items = new Map()));
  let entry = items.get(id);
  if (!entry) {
    entry = { source, id, count: 0, afterCommands: events.length, evidence: evidence.map((e) => e.terms) };
    items.set(id, entry);
    openings.push(entry);
  }
  entry.count++;
};
globalThis.dispatched = (ticket, plan, action, level, proposal) => {
  const event = {
    ref: ticket.observationRef,
    index: ticket.actionIndex,
    digest: ticket.nativeExecutionDigest,
    plan: plan.id,
    family: plan.family,
    strategy: plan.strategy,
    level,
    action,
    declared: proposal?.sicSituationCard?.strategy,
    questions: [...(bySource.get(ticket.observationRef)?.keys() ?? [])],
  };
  events.push(event);
  if (process.env.RS_PROGRESS) appendFileSync(process.env.RS_PROGRESS, JSON.stringify(event) + '\n');
  if (events.length % 50 === 0) console.log(JSON.stringify({ actions: events.length, level }));
};
globalThis.benchmarkAudit = () => ({ openings, events });
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/rs05k3/levels.mjs') && !url.endsWith('/sic/expected-coherences.ts')) return mod;
    let src = String(mod.source).replaceAll('\r', '');
    const edit = (old, value) => {
      assert.equal(src.split(old).length, 2);
      src = src.replace(old, value);
    };
    if (url.endsWith('/sic/expected-coherences.ts'))
      edit(
        'yield {\n        id: rule.id,',
        'globalThis.questionOpened(source,rule.id,evidence);yield {\n        id: rule.id,',
      );
    else {
      edit("['SS10','PRSM'].includes(code)?150:240", "code==='SS10'?160:code==='PRSM'?150:240");
      edit('assert.ok(plan);', 'assert.ok(plan);globalThis.dispatched(ticket,plan,action,level,s.proposal);');
      edit(
        'const record={code,mode,revision,harness,',
        'const record={audit:globalThis.benchmarkAudit(),code,mode,revision,harness,',
      );
    }
    return { ...mod, source: src };
  },
});
