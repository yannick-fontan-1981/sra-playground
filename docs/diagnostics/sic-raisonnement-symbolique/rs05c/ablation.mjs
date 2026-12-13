import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const mode = process.env.RS05C;
assert.ok(['base', 'forme', 'ligne', 'complet', 'sans-bca', 'sans-voix', 'direct'].includes(mode));
const replace = (s, a, b) => {
  assert.equal(s.split(a).length, 2, a);
  return s.replace(a, b);
};
let loaded = false,
  bank = false;
const ts = (source) => ({ format: 'module-typescript', shortCircuit: true, source });
registerHooks({
  load(url, context, next) {
    if (url.endsWith('/src/sic/series-effect.ts')) {
      loaded = true;
      let s = readFileSync(new URL(url), 'utf8');
      if (mode === 'base' || mode === 'sans-bca')
        s = replace(s, 'const tests=discriminatingTests(tied,forecasts);', 'const tests=[];');
      if (mode === 'forme')
        s = replace(
          s,
          'const gaps=extensions(rows,tied,targets,s);',
          `
    const original=targets.get(s.actionTested);
    const same=k=>{
      const t=targets.get(k);
      if(!t?.shape||!original?.shape||!t.box||!original.box)return false;
      const [x,y,r,b]=t.box,[l,u,p,q]=original.box;
      return r-x===p-l && b-y===q-u && original.shape.color===t.shape.color && t.shape.area===original.shape.area;
    };
    const action=tied.find(same);
    if(!action||action===tied[0])return;
    return {action,original:tied[0],ref:s.ref,evidence:s.evidence,actionTested:s.actionTested,rule:'shape'};
  `,
        );
      if (mode === 'sans-voix' || mode === 'ligne') {
        s = replace(
          s,
          'const viable=gaps.filter((_,i)=>verdict.propose.keep.includes(String(i)));',
          'const viable=gaps;',
        );
        s = replace(s, "if(voice.propose.keep.includes('extends'))", 'if(kept)');
      }
      if (mode === 'ligne' || mode === 'direct') {
        s = replace(
          s,
          'const tests=discriminatingTests(tied,forecasts);',
          `const tests=viable.map(g=>({rule:'direct',action:g.action,predictions:[]}));`,
        );
        s = replace(
          s,
          'if(!first||options.some(g=>g.cell.x!==first.cell.x||g.cell.y!==first.cell.y))continue;',
          'if(!first)continue;',
        );
        if (mode === 'direct')
          s = replace(
            s,
            'const viable=gaps.filter((_,i)=>verdict.propose.keep.includes(String(i)));',
            'const viable=gaps.filter(g=>g.supported);',
          );
      }
      return ts(s);
    }
    if (url.endsWith('/src/sic/public-input-exploration.ts')) {
      let s = readFileSync(new URL(url), 'utf8');
      if (mode === 'base')
        s = replace(
          s,
          'const effect = learnSeries(rows,afterRows,proposal.selectedBox,receipt);',
          'const effect = undefined;',
        );
      if (['sans-voix', 'ligne', 'direct'].includes(mode))
        s = replace(s, "trial && result?.propose.keep.includes('extend')", 'trial && destination !== source');
      return ts(s);
    }
    if (url.endsWith('/scripts/compare-source100.mjs')) {
      bank = true;
      let s = readFileSync(new URL(url), 'utf8').replaceAll('\r\n', '\n');
      if (['formes', 'transpose', 'longueurs', 'pivot'].includes(process.env.SIC_STUDY_SOURCE_INTERFACE)) {
        s = "import {renderControls} from '" + new URL('variantes.mjs', import.meta.url).href + "';\n" + s;
        s = replace(
          s,
          'sourceInterface(await sourceBackend(environment), variation)',
          'renderControls(await sourceBackend(environment), variation)',
        );
      }
      s = replace(
        s,
        'const previous = board;\n      const plan =',
        `const previous = board;
      const choice05=agent.snapshot.proposal?.steps?.[pendingTicket.actionIndex]?.resolutionExplanation?.choice;
      pendingTicket={...pendingTicket,rs05:choice05?.facts?.comparison?.discrimination?{
        decision:choice05.facts.comparison.discrimination,criterion:choice05.criterion,
        proof:choice05.evidence,source:agent.snapshot.proposal.binding.observation_ref,
        selected:choice05.facts.target,alternative:choice05.facts.peer
      }:undefined};
      const plan =`,
      );
      s = replace(
        s,
        'executedTickets.push({level,decisionRevision',
        'executedTickets.push({rs05:pendingTicket.rs05,level,decisionRevision',
      );
      s = replace(
        s,
        '      if (orientedProposal) dispatchedOriented',
        `      if(pendingTicket.rs05?.decision?.extension){
        const r=pendingTicket.rs05, {chosen:{cell},role}=r.decision.extension;
        const crop=frame=>frame.slice(cell.y,cell.y+role.height).map(y=>y.slice(cell.x,cell.x+role.width));
        r.before=crop(previous.frame);r.terminal=previous.levelsCompleted<board.levelsCompleted;
        r.after=r.terminal?null:crop(board.frame);
      }
      if (orientedProposal) dispatchedOriented`,
      );
      return { format: 'module', shortCircuit: true, source: s };
    }
    return next(url, context);
  },
});
process.on('exit', () => {
  assert.ok(loaded && bank);
});
