// One instance per episode. No game, file, scorer, clock, ticket or label.
// Only a single current grid, a dispatched point and its immediate return.
import {analyse,bindings,addressed,evidence,request} from './indices.mjs';
import {acceptMeasurement,compareExpectations} from '../../../../src/sic/expected-coherence.ts';

const identity=ss=>ss.map(s=>s.source).sort().join('/');
const edge=({source,control})=>[source,control].join('@');

export function observe(initial,mask='all') {
  let view=analyse(initial), subjects=[], facts=[], board, forecast, proposed;
  const disputed=new Set(), rejected=new Set(), inert=new Set();

  function refresh() {
    proposed=null;
    board=bindings(view);
    if(!board) return;
    if(identity(subjects)!==identity(board.subjects)) {
      facts=[]; disputed.clear(); rejected.clear(); inert.clear();
    }
    subjects=board.subjects;
  }
  refresh();

  function consider() {
    if(forecast) throw Error('A return is pending');
    const bank=board?null:request(view,subjects);
    const sources=subjects.map(s=>s.source);
    const scene={sources,links:board?.links??[],requests:bank?.requests??[],choices:bank?.choices??[]};
    const excluded=new Set(scene.links.filter(l=>rejected.has(edge(l)) || disputed.has(l.source)
      || inert.has(view.hash+'@'+l.control)).map(l=>l.control));
    // A failed point disqualifies only that proposal on the same grid.
    for(const c of scene.choices) if(inert.has(view.hash+'@'+c.control)) excluded.add(c.control);
    // Use the existing comparison contract, including its full coverage condition.
    const compare=!!(subjects.length && (board || bank));
    // Local acceptance of a patch tests only the attribution hypothesis.
    // Test its possible role as a value separately, once alternatives exist.
    // Keep historical witnesses, even when they cannot contribute to coverage.
    const support=bank && mask!=='without-value'?facts.map(f=>({source:f.source,
      matches:scene.choices.filter(c=>c.format===f.format && c.value===f.value).map(c=>c.control)
    })):null;
    const usable=support?facts.filter((_,i)=>support[i].matches.length>0):facts;
    const trial=compare ? compareExpectations(scene,usable,excluded,mask) : null;
    const decision=trial && (trial.kind==='reply' || trial.kind==='measure') ? trial : null;
    proposed=decision;
    return structuredClone({frame:view.hash,board,bank,support,compare,trial,decision,facts});
  }

  function predict(xy) {
    if(forecast) throw Error('A return is pending');
    const links=board?addressed(board,xy):[];
    const link=links.length===1 && !rejected.has(edge(links[0])) ? links[0] : null;
    const reply=proposed?.kind==='reply' && proposed.control===xy.join(',') ? proposed.control : null;
    forecast={reply,xy:[...xy],prior:view.hash,links,link,
      hypotheses:link?['navigation_without_binding','new_subject_copy_with_sample']:reply?['immediate_progress','inert_control']:[],
      deadline:link || reply?'next_observation':null};
    return structuredClone(forecast);
  }

  function update(rows) {
    if(!forecast) throw Error('No command');
    const next=analyse(rows), {link,links,xy,prior}=forecast;
    const result={changed:next.hash!==prior,after:next.hash,
      link:links.length>1?'ambiguous':links.length?'suspended':'untested',measurement:'untested'};
    if(forecast.reply) {
      // A different picture alone does not prove acceptance or game credit.
      result.reply=result.changed?'change_only':'no_immediate_progress';
      if(!result.changed) inert.add(prior+'@'+forecast.reply);
    }
    if(link) {
      if(!result.changed && link.control===xy.join(',')) inert.add(prior+'@'+link.control);
      const witness=evidence(view,next,subjects);
      result.evidence=witness;
      const target=witness.witnesses.length===1 ? witness.witnesses[0].source : null;
      result.link=!target?'unreadable':target===link.source?'supported':'contradicted';
      if(result.link==='contradicted') rejected.add(edge(link));
      const check=acceptMeasurement(facts,link.source,target?[target]:[],
        witness.pair?.value??null,prior,next.hash);
      // "confirmed" is the status returned by the existing comparator.
      // It is local to the receipt, not validation of the response convention.
      result.measurement=check.status;
      if(check.status==='conflict') {
        disputed.add(link.source);
        facts=[...check.facts]; // only this binding is lost
      } else if(check.status==='confirmed') {
        if(disputed.has(link.source)) result.measurement='disputed';
        else if(mask!=='without-retention') {
          const old=facts.find(f=>f.source===link.source);
          if(!old) facts=[...facts,{...check.facts.find(f=>f.source===link.source),
            command:[...xy],control:link.control,emblem:witness.pair.emblem,
            patch:witness.pair.patch,format:witness.pair.format}];
          result.write=old?'corroboration':'new';
        }
      }
    }
    view=next; forecast=null;
    refresh();
    return structuredClone({...result,facts,disputed:[...disputed],rejected:[...rejected]});
  }
  return {consider,predict,update};
}
