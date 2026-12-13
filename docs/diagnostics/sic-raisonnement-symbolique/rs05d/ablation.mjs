import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const mode = process.env.RS05D;
assert.ok(
  ['complet', 'exact', 'sans-memoire', 'sans-voix', 'sans-bca', 'projection', 'sans-revision', 'appui'].includes(
    mode,
  ),
);
const replace = (s, a, b) => {
  assert.equal(s.split(a).length, 2, a);
  return s.replace(a, b);
};
let loaded = false,
  bank = false;
registerHooks({
  load(url, ctx, next) {
    if (url.endsWith('/src/sic/functional-memory.ts')) {
      loaded = true;
      let s = readFileSync(new URL(url), 'utf8');
      if (mode === 'sans-revision' || mode === 'appui')
        s = replace(s, 'else if(priorSeries?.alternative', 'else if(false && priorSeries?.alternative');
      if (mode === 'sans-memoire')
        s = replace(s, 'if(this.ref!==o.observation_ref', 'if(true||this.ref!==o.observation_ref');
      if (mode === 'sans-bca') s = replace(s, 'if(!test)return;', 'return;');
      if (mode === 'sans-voix' || mode === 'exact')
        s = replace(
          s,
          "if(!verdict.propose.keep.includes('silence'))return;",
          'if(!repeated||!fact.frames||!fact.settled||fact.transient)return;',
        );
      if (['projection', 'exact', 'appui'].includes(mode)) {
        s = replace(s, 'if(!test)return;', '');
        s = replace(s, 'rule:test.rule', 'rule:"direct"');
        if (mode === 'projection' || mode === 'appui')
          s = replace(
            s,
            "if(!verdict.propose.keep.includes('silence'))return;",
            'if(!conserved||!fact.frames||!fact.settled||fact.transient)return;',
          );
      }
      return { format: 'module-typescript', shortCircuit: true, source: s };
    }
    if (url.endsWith('/scripts/compare-source100.mjs')) {
      bank = true;
      let s = readFileSync(new URL(url), 'utf8').replaceAll('\r\n', '\n');
      s = replace(
        s,
        'const previous = board;\n      const plan =',
        `const previous = board;
     const p05=agent.snapshot.proposal;
     const history05=agent.snapshot.trace.filter(e=>e.kind==='native_proposal_refusal'&&e.refusal?.observation_ref===p05?.binding?.observation_ref&&e.refusal?.transfers);
     const reads05=p05?.strategy_receipt?.native_proposal_refusals?.filter(e=>e.refusal?.transfers)??history05;
     const test05=p05?.steps?.[pendingTicket.actionIndex]?.resolutionExplanation?.choice?.facts?.comparison?.discrimination;
     pendingTicket={...pendingTicket,rs05:{
       ref:p05?.binding?.observation_ref,
       ...(reads05.length?{reads:reads05}:{}),
       ...(p05?.functionalTransfers?{transfers:p05.functionalTransfers}:{}),
       ...(test05?{test:test05}:{})
     }};
     const plan =`,
      );
      s = replace(
        s,
        'executedTickets.push({level,decisionRevision',
        'executedTickets.push({rs05:pendingTicket.rs05,level,decisionRevision',
      );
      if (['formes', 'transpose'].includes(process.env.SIC_STUDY_SOURCE_INTERFACE)) {
        s =
          "import {renderControls} from '" + new URL('../rs05c/variantes.mjs', import.meta.url).href + "';\n" + s;
        s = replace(
          s,
          'sourceInterface(await sourceBackend(environment), variation)',
          'renderControls(await sourceBackend(environment), variation)',
        );
      }
      return { format: 'module', shortCircuit: true, source: s };
    }
    return next(url, ctx);
  },
});
if (['projection', 'exact', 'appui'].includes(mode)) {
  const { registerHooks: register } = await import('node:module');
  register({
    load(url, ctx, next) {
      if (!url.endsWith('/src/sic/series-effect.ts') && !url.endsWith('/src/sic/public-input-exploration.ts'))
        return next(url, ctx);
      let s = readFileSync(new URL(url), 'utf8');
      if (url.endsWith('/series-effect.ts')) {
        s = replace(
          s,
          'const tests=discriminatingTests(tied,forecasts);',
          "const tests=viable.map(g=>({rule:'direct',action:g.action,predictions:[]}));",
        );
        s = replace(
          s,
          'if(!first||options.some(g=>g.cell.x!==first.cell.x||g.cell.y!==first.cell.y))continue;',
          'if(!first)continue;',
        );
        s = replace(
          s,
          'const viable=gaps.filter((_,i)=>verdict.propose.keep.includes(String(i)));',
          'const viable=gaps.filter(g=>g.supported);',
        );
      } else s = replace(s, "trial && result?.propose.keep.includes('extend')", 'trial && destination !== source');
      return { format: 'module-typescript', shortCircuit: true, source: s };
    },
  });
}
process.on('exit', () => assert.ok(bank && loaded));
