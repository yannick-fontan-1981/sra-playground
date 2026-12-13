// Loaded only in the chronological replay child. Observe rule calls separately
// from issued commands. No guesses from a game name, a victory or word matches.
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
if (process.env.SIC_REPLAY_CHILD === '1') {
  const audit = {
    shifts: [],
    decisions: [],
    discarded: 0,
    checks: {},
    positive: {},
    tickets: {},
    families: {},
    information: [],
    returns: 0,
  };
  const add = (table, id) => {
    table[id] = (table[id] ?? 0) + 1;
  };
  globalThis.bcaCheck = (id, ok) => {
    if (globalThis.off) return;
    add(audit.checks, id);
    if (ok) add(audit.positive, id);
  };
  const click = (x, y) => 'ACTION6:' + x + ',' + y;
  const key = (c) => (c.action_ref === 'ACTION6' ? click(c.data.x, c.data.y) : c.action_ref);
  const offer = ({ box: [x, y, r, b] }) => click(Math.floor((x + r) / 2), Math.floor((y + b) / 2));
  const masks = ['C13', 'C02', 'C20', 'C08', 'C25', 'none', 'H'];
  globalThis.disabled = (id) =>
    globalThis.off === id ||
    globalThis.off === 'none' ||
    (globalThis.off === 'H' && ['C08', 'C25'].includes(id));
  globalThis.pick = (tied, run) => {
    const chosen = run();
    if (!chosen) return;
    const without = {};
    try {
      for (const id of [...masks, 'replica']) {
        globalThis.off = id;
        const result = run();
        const alternative = result?.action ?? tied[0];
        assert.ok(tied.includes(alternative));
        without[id] = alternative;
      }
    } finally {
      globalThis.off = null;
    }
    assert.equal(without.replica, chosen.action);
    delete without.replica;
    return { ...chosen, without };
  };
  globalThis.scopeRefusal = () => audit.discarded++;
  globalThis.bcaOutcome = (p, i, level, order, before, after, rows, next) => {
    audit.returns++;
    const rules = new Set(p.steps?.[i]?.coherences?.map((c) => c.rule));
    assert.equal(rules.size, 0, 'route requires separate ablation');
    const actual = key(p.actions[i]);
    if (
      actual.startsWith('ACTION6:') &&
      before.level_epoch === after.level_epoch &&
      before.frame_hash !== after.frame_hash
    ) {
      const shift = globalThis.scanShift(rows, next, p.actions[i]);
      if (shift) audit.shifts.push({ order, level, ...shift });
    }
    let without, detail;
    const selected = i === 0 && p.auditDiscrimination;
    if (selected) {
      assert.equal(selected.action, actual);
      without = selected.without;
      detail = {
        ref: selected.ref,
        evidence: selected.evidence,
        original: selected.original,
        shift: selected.shift,
        credit: after.levels_completed > before.levels_completed,
      };
      for (const id of selected.relations ?? []) rules.add(id);
      rules.add(selected.rule);
      if (selected.analogy) rules.add(selected.analogy);
      if (selected.extension) rules.add('C02');
    }
    if (!i && p.functionalTransfers?.some((t) => t.rule === 'C13')) {
      const first = p.functionalTransfers[0];
      rules.add('C13');
      without = { C13: first.action, none: first.action, H: actual };
      detail = { ref: first.before, evidence: first.after };
    }
    const r = p.kind === 'sic_compare_conditional_effects' ? p.legs?.[i]?.ranking : null;
    if (r?.information) {
      const fixed = offer(r.options.find((o) => o.index === r.information.fixed));
      assert.equal(actual, offer(r.chosen));
      without = { C13: fixed, none: fixed, H: actual };
      detail = { policy: r.information.decision, withoutUndo: offer(p.legs[i].ordinary) };
      rules.add('C13');
    }
    if (r?.chosen.rule) rules.add(r.chosen.rule);
    if (rules.size || without) {
      assert.ok(without);
      const changes = Object.keys(without).filter((id) => /^C/.test(id) && without[id] !== actual);
      for (const id of changes) assert.ok(rules.has(id));
      audit.decisions.push({
        level,
        order,
        family: p.kind,
        actual,
        without,
        changes,
        rules: [...rules],
        detail,
      });
    }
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
        edit('if(!ok)valid=false;', 'throw Error("unmeasured route");if(!ok)valid=false;');
      if (url.endsWith('/sic/coherence-probe.ts')) {
        edit('  const results = [];', "  if(globalThis.disabled('C13'))return [];const results = [];");
        edit(
          '  const { before,ref,control } = change.response;',
          "  if(globalThis.disabled('C20'))return; const { before,ref,control } = change.response;",
        );
        edit('  return results;', "  globalThis.bcaCheck('C13',results.length>0);return results;");
        edit(
          '  const test = discriminatingTests(tied,forecasts)[0];',
          "  const test = discriminatingTests(tied,forecasts)[0];globalThis.bcaCheck('C20',!!test);",
        );
      }
      if (url.endsWith('/sic/series-effect.ts'))
        edit(
          'const tests=discriminatingTests(tied,forecasts);',
          "if(globalThis.disabled('C02'))return;globalThis.bcaCheck('C02',viable.length>0);const tests=discriminatingTests(tied,forecasts);",
        );
      if (url.endsWith('/sic/visible-relations.ts')) {
        r.source = String(r.source) + '\nglobalThis.scanShift=selectionShift;\n';
        edit(
          "  if (!role || !tied[0]?.startsWith('ACTION6:')) return;",
          "  if(!tied[0]?.startsWith('ACTION6:'))return; if(!role){globalThis.bcaCheck('C25',false);return;}",
        );
        edit(
          '  const evaluated = review({',
          "  globalThis.bcaCheck('C25',persistence);globalThis.bcaCheck('C08',dependency);const evaluated = review({",
        );
        edit(
          'premises: { C25: persistence, C08: dependency }',
          "premises:{C25:persistence&&!globalThis.disabled('C25'),C08:dependency&&!globalThis.disabled('C08')}",
        );
      }
      if (url.endsWith('/sic/learn-scope-effects.ts'))
        edit(
          'if (!choice && transfers.length) {',
          'if (!choice && transfers.length) {globalThis.scopeRefusal();',
        );
      if (url.endsWith('/sic/conditional-experiment.ts'))
        edit(
          'legs.push({ scene: visible, ranking: plan });',
          "globalThis.off='replica';const ordinary=rankChoices({...visible,energy: Math.min(visible.energy,remaining-i)},belief,'adaptive',remaining-i).chosen;globalThis.off=null;legs.push({ scene: visible, ranking: plan,ordinary });",
        );
      if (url.endsWith('/sic/public-input-exploration.ts')) {
        edit('? tied => compareSeries(tied,', '? tied => globalThis.pick(tied,()=>compareSeries(tied,');
        edit(
          'compareVisibleRole(memory?.role, tied, candidates) : undefined));',
          'compareVisibleRole(memory?.role, tied, candidates)) : undefined));',
        );
        edit(
          'kind: publicInputExplorationId, actions, ...(series?{walkingSeries:series}:{}),',
          'kind: publicInputExplorationId, actions, ...(series?{walkingSeries:series}:{}), ...(inputChoice?.discrimination && frontier.action===inputChoice.discrimination.action ? {auditDiscrimination:inputChoice.discrimination}:{}),',
        );
      }
      if (url.endsWith('/logos-engine/v6-native-runtime.ts'))
        edit(
          "this.note({ kind: 'actual_outcome', family: prefix.family.id,",
          "globalThis.bcaOutcome(prefix.proposal,prefix.index,before.level_epoch,this.actions,before,after,first.frame_rows,this.current.frame_rows);this.note({ kind: 'actual_outcome', family: prefix.family.id,",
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
