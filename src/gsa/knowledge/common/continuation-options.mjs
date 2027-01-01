// Rank uses of an already reached state and of a new attempt separately.
// A gap in coverage is grounds for inquiry but never for invalidating
// a source. No future outcome is passed to this comparison.
import {testTerms} from './contrast-terms.mjs';
import {implication,support} from './reopen-condition.mjs';

export function compareRoutes(offers,condition,measurements,revision,{truncated=false}={}){
  const before=implication(condition,measurements);
  const active=before.sufficient!=='refuted';
  const options=offers.map(route=>{
    const compatible=testTerms(condition,route.properties);
    const backing=support(revision,route.properties);
    return {route,compatible,backing,
      cost:route.ops.length+Number(route.restart)};
  });
  function best(scope,by){
    let first=-1,priority=0;
    for(const [j,o]of options.entries()){
      if(!scope(o.route))continue;
      const points=by(o);
      if(!points)continue;
      if(first<0||points>priority||points===priority&&o.cost<options[first].cost){
        first=j;priority=points;
      }
    }
    return first;
  }
  const result={};
  for(const [source,scope]of Object.entries({both:()=>true,reset:t=>t.restart,local:t=>!t.restart})){
    const same=active?best(scope,v=>Number(v.compatible)):-1;
    const candidate=best(scope,v=>v.backing.priority);
    const simple=best(scope,()=>1);
    const reason=same>=0?'supported':!active?'refuted':truncated?'indeterminate':
      simple<0?'unreachable':'unexplained';
    const ordinary=same>=0?same:!active&&candidate>=0?candidate:simple;
    const explore=reason==='unexplained'&&candidate>=0?candidate:ordinary;
    result[source]={same,candidate,simple,reason,ordinary,explore};
  }
  return {before,active,options,result};
}
