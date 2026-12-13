// Loaded only in the chronological replay child. Observe rule calls separately
// from issued commands. No guesses from a game name, a victory or word matches.
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
if (process.env.SIC_REPLAY_CHILD === '1') {
  const audit = { checks: {}, positive: {}, tickets: {}, families: {}, information: [], returns: 0 };
  const add = (table, id) => {
    table[id] = (table[id] ?? 0) + 1;
  };
  globalThis.bcaCheck = (id, ok) => {
    add(audit.checks, id);
    if (ok) add(audit.positive, id);
  };
  globalThis.bcaOutcome = (p, i, level, order) => {
    audit.returns++;
    const rules = new Set(p.steps?.[i]?.coherences?.map((c) => c.rule));
    const selected = i === 0 && p.auditDiscrimination;
    if (selected) {
      rules.add(selected.rule);
      if (selected.analogy) rules.add(selected.analogy);
      if (selected.extension) rules.add('C02');
    }
    if (!i && p.functionalTransfers?.some((t) => t.rule === 'C13')) rules.add('C13');
    const r = p.kind === 'sic_compare_conditional_effects' ? p.legs?.[i]?.ranking : null;
    if (r?.chosen.rule) rules.add(r.chosen.rule);
    if (r?.information) audit.information.push({ level, order, ...r.information, chosen: r.chosen.index });
    for (const id of rules) {
      assert.match(id, /^C(0[1-9]|1[0-9]|2[0-8])$/);
      add(audit.tickets, id);
      add(audit.families, p.kind + '/' + id);
    }
  };
  registerHooks({
    load(url, ctx, next) {
      const r = next(url, ctx);
      function edit(key, text) {
        const s = String(r.source);
        assert.equal(s.split(key).length, 2, key);
        r.source = s.replace(key, text);
      }
      if (url.endsWith('/sic/coherence-library.ts'))
        edit('if(!ok)valid=false;', 'globalThis.bcaCheck(rule,ok);if(!ok)valid=false;');
      if (url.endsWith('/sic/coherence-probe.ts')) {
        edit('  return results;', "  globalThis.bcaCheck('C13',results.length>0);return results;");
        edit(
          '  const test = discriminatingTests(tied,forecasts)[0];',
          "  const test = discriminatingTests(tied,forecasts)[0];globalThis.bcaCheck('C20',!!test);",
        );
      }
      if (url.endsWith('/sic/series-effect.ts'))
        edit(
          'const tests=discriminatingTests(tied,forecasts);',
          "globalThis.bcaCheck('C02',viable.length>0);const tests=discriminatingTests(tied,forecasts);",
        );
      if (url.endsWith('/sic/public-input-exploration.ts'))
        edit(
          'kind: publicInputExplorationId, actions, ...(series?{walkingSeries:series}:{}),',
          'kind: publicInputExplorationId, actions, ...(series?{walkingSeries:series}:{}), ...(inputChoice?.discrimination && frontier.action===inputChoice.discrimination.action ? {auditDiscrimination:inputChoice.discrimination}:{}),',
        );
      if (url.endsWith('/logos-engine/v6-native-runtime.ts'))
        edit(
          "this.note({ kind: 'actual_outcome', family: prefix.family.id,",
          "globalThis.bcaOutcome(prefix.proposal,prefix.index,before.level_epoch,this.actions);this.note({ kind: 'actual_outcome', family: prefix.family.id,",
        );
      if (url.endsWith('/scripts/check-sic-chronological.mjs')) {
        globalThis.bcaAudit = audit;
        edit(
          'return {code,target,mode,parallelWorkers,recoveries,',
          'return {audit:globalThis.bcaAudit,code,target,mode,parallelWorkers,recoveries,',
        );
      }
      return r;
    },
  });
}
