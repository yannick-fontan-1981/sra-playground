// Predict the other endpoint from the *entry's* currently visible cue.
// Every alternative is retained under its original cue. Do not erase
// a former pairing when another arrangement is observed. Occupied points
// cannot confirm themselves.
import {Versions} from './versions.mjs';
import {key} from './scene.mjs';

export function indexPairs(view,observation,intervention){
  const {related,trace}=view;
  const ledger=trace.relations??=new Versions();
  const reports=[];
  for(const x of related){
    delete x.possiblePeer;
    if(x.occupied||x.label==null)continue;
    const candidates=related.filter(t=>t!==x&&!t.occupied&&t.label===x.label);
    const context=[x.label,x.core?.vector??null];
    const prior=ledger.read(x.source,context);
    if(candidates.length===1){
      const [other]=candidates;
      const value={at:other.source,exit:other.core?.vector??null};
      const change=ledger.observe({slot:x.source,context,value,ref:observation,
        intervention,visible:true});
      if(!change)continue;
      const {current,event}=change;
      reports.push({site:x.source,context,event,number:current.number,other:value,
        ...prior&&{previous:prior.last,matched:JSON.stringify(prior.value)===JSON.stringify(value)},
        ...event==='revised'&&{replaces:prior.number}});
      continue;
    }
    // If the only missing peer lies under the current carrier, retain a
    // conditional hypothesis. A visible competitor or any contradiction
    // in the same context prevents the deduction.
    if(candidates.length||!prior||prior.conflicts)continue;
    const at=prior.value.at;
    if(!trace.obligations.has(key(at))||view.covered==null||key(view.covered)!==key(at))continue;
    const forecast={site:x.source,context,event:'recalled',number:prior.number,
      other:prior.value,previous:prior.last};
    x.possiblePeer=forecast;
    reports.push(forecast);
  }
  return reports;
}
