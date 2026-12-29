// Project one action from each possible stance without naming the
// destination first. The target remains a hypothesis until arrival.
// Stances are hypothetical: reachability is a separate path test.
import {proposal} from './passage.mjs';
import {unit,at,key,move,taxicab} from './scene.mjs';
import {predict} from './induction.mjs';
import {cues} from './facets.mjs';
import {localCues} from './passage.mjs';

export function receiverScores(view,memory,inputs,rules,ancestry){
  const {m,actor}=view;
  const map=new Map(),edges=new Map();
  const directions=[...new Set(inputs.filter(move))];
  const local=rules?.credit?.local,site=rules?.credit?.site;
  for(const t of m.cells){
    if(t===actor)continue;
    const name=key(t.p);
    const finish=predict(ancestry,t.mask,null,cues);
    const mark=predict(site,t.mask,null,cues);
    const incoming=[];
    for(const d of directions){
      const p=at(t.p,unit[d],-1),stance=m.at(p);
      if(!stance)continue;
      const here=stance===actor;
      const q=proposal(here?view:{...view,actor:{...actor,p}},d,here?memory:undefined);
      const reception=predict(local,q.local,null,localCues);
      const pass=predict(rules?.advance?.local,q.local,null,localCues);
      const pre=key(p);
      const item={d,from:pre,to:name,pass,reception,mark,finish,here};
      incoming.push(item);
      if(!edges.has(pre))edges.set(pre,[]);
      edges.get(pre).push(item);
    }
    const best=Math.max(0,...incoming.map(t=>t.reception));
    const context=incoming.length?incoming.reduce((s,x)=>s+x.reception,0)/incoming.length:0;
    const transferred=(context+mark)/2;
    map.set(name,{name,t,incoming,finish,mark,best,context,transferred,
      agreement:(finish+context+mark)/3,strength:(best+mark)/2,
      distance:taxicab(actor.p,t.p),previous:!!memory?.entered.has(name)});
  }
  return {map,edges,origin:key(actor.p)};
}
