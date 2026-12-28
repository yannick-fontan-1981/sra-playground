// Predict the other endpoint from the *entry's* currently visible cue.
// Every alternative is retained under its original cue. Do not erase
// a former pairing when another arrangement is observed. Occupied points
// cannot confirm themselves.
import {Versions} from './versions.mjs';
import {key} from './scene.mjs';

export function indexPairs(view,observation,intervention,configurations){
  // The assignment of repeated markers is inferred from the joint
  // readings BEFORE any peer is filled in from an earlier observation.
  let profile;
  if(configurations){
    const slots=[...view.trace.obligations];
    const facts=view.related.map(t=>({slot:key(t.source),value:t.label==null?undefined:
      [t.label,t.core?.vector??null],visible:!t.occupied}));
    if(slots.length){
      profile=configurations.inspect(slots,facts);
      view.configuration=configurations.observe(slots,facts,observation,intervention);
      if(profile&&!profile.complete)view.configuration={status:'partial',compatible:profile.versions};
    }else configurations.interrupt();
  }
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
    if(candidates.length||!prior)continue;
    // A partial view may identify an earlier version despite a local
    // conflict. Consult only the other visible sites, never this inferred
    // reading itself. Require an independent earlier directed witness.
    const covered=view.covered;
    const forecastMode=covered&&profile?.lookup(key(covered));
    if(forecastMode){
      const [label,exit]=forecastMode.value;
      if(label!==x.label)continue;
      const compatible=ledger.alternatives(x.source,context).filter(t=>
        key(t.value.at)===key(covered)&&JSON.stringify(t.value.exit)===JSON.stringify(exit));
      if(!compatible.length)continue;
      const t=compatible.at(-1);
      const forecast={site:x.source,context,event:'recalled',number:t.number,
        other:t.value,previous:t.last,configuration:forecastMode};
      x.possiblePeer=forecast;reports.push(forecast);
      continue;
    }
    if(prior.conflicts||profile?.known>0)continue;
    const at=prior.value.at;
    if(!trace.obligations.has(key(at))||view.covered==null||key(view.covered)!==key(at))continue;
    const forecast={site:x.source,context,event:'recalled',number:prior.number,
      other:prior.value,previous:prior.last};
    x.possiblePeer=forecast;
    reports.push(forecast);
  }
  return reports;
}
