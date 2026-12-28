// A finite symbolic projection. A model carries premises to consequences.
// A principle chooses a premise among the witnessed alternatives for a
// given consequence. It makes no claim to invert an arbitrary function.
// Labels, game names and goals from evaluation are excluded here.
import {convention} from './relation-signatures.mjs';
import {derive} from './finite-relations.mjs';
import {sameEncoding as same} from './collections.mjs';

export function dual({contract,samples},choose){
  const {from,to,formula,method}=contract;
  const {input,output}=convention(formula);
  if(samples.length!==2)throw Error('Two witnessed alternatives required');
  const answers=samples.map(s=>derive(formula,s.values,s.law));
  if(answers.some(x=>x==null)||same(answers[0],answers[1]))return;
  const M={kind:'M',from,to,input,output,steps:[]};
  const P={kind:'P',from:to,to:from,input:output,output:input,steps:[]};
  for(let i=0;i<2;i++){
    const answer=answers[i],premise=samples[i].values;
    const selected=choose(method,answers,answers[1-i],answer,i);
    if(selected!==i)return;
    M.steps.push({read:premise,write:answer});
    P.steps.push({read:answer,write:samples[selected].values});
  }
  return [M,P];
}
export function received(item,from,now){
  if(item?.step==null||item.step!==now||item.port!==from.from||item.format!==from.input)return [];
  // Absence can be a meaningful conclusion but does not establish a
  // material handoff. Leave that link for its own test of negation.
  if(!item.value?.length)return [];
  return from.steps.flatMap((r,j)=>same(r.read,item.value)?[j]:[]);
}
export const send=(from,slot,now=0)=>({
  port:from.to,format:from.output,value:from.steps[slot].write,step:now+1
});

// A mask bit 2*i+j denotes source branch i feeding target branch j.
// Both input and output agreement are checked. The consumer changing
// interpretation is weaker evidence than a change at fixed law.
export function junction(a,b){
  if(a.to!==b.from)return {reason:'role',mask:0};
  if(a.output!==b.input)return {reason:'format',mask:0};
  let mask=0;
  for(const i of [0,1])for(const j of received(send(a,i),b,1))mask|=1<<(2*i+j);
  if(!mask)return {reason:'premise',mask};
  const distinct=!same(a.steps[0].write,a.steps[1].write);
  if(!distinct)return {reason:'constant',mask};
  const responds=!same(b.steps[0].write,b.steps[1].write);
  const both=(mask&3)!==0&&(mask&12)!==0;
  return {reason:!both?'partial':responds?'contrast':'same-output',mask};
}

// An out-of-sample value is hypothetical. This check cannot itself
// license a transfer. Keep the consumer law fixed in both arms. For
// an inverse selection both options must be bound to an observation.
export function alternate(a,b,pair,choose,mask=junction(a,b).mask){
  const hits=[];
  for(let i=0;i<2;i++)for(let j=0;j<2;j++)if(mask&(1<<(2*i+j))){
    const from=a.steps[1-i].write,original=b.steps[j].write;
    let alternative;
    if(!same(from,a.steps[i].write)){
      if(b.kind==='M'){
        alternative=derive(pair.contract.formula,from,pair.samples[j].law);
      }else{
        const options=b.steps.map(t=>t.read);
        const slot=options.findIndex(v=>same(v,from));
        if(slot>=0){
          const selected=choose(pair.contract.method,options,options[1-slot],from,slot);
          if(selected===slot)alternative=b.steps[selected].write;
        }
      }
    }
    hits.push({i,j,original,alternative:alternative??null,known:alternative!=null,
      changed:alternative==null?null:!same(original,alternative),
      witnessed:b.steps.some(t=>same(t.read,from)&&same(t.write,alternative))});
  }
  return hits;
}

export function combinations(nodes,inspect){
  const summary={};
  const edges=nodes.map(()=>[]),pairs=[];
  for(const [i,left] of nodes.entries())for(const [j,right] of nodes.entries()){
    const t=junction(left,right),k=left.kind+right.kind;
    const score=summary[k]??={tested:0,self:0,accepted:0,counts:{}};
    score.tested++;if(i===j)score.self++;
    score.counts[t.reason]=(score.counts[t.reason]??0)+1;
    if(t.mask){
      score.accepted++;
      const r={i,j,...t};
      pairs.push(r);edges[i].push(r);
      if(inspect)inspect(r,left,right);
    }
  }
  return {summary,edges,pairs};
}

// Exhaust the directed closure of the finite witnesses. The branch of
// the previous edge constrains the next step, even when two rules have
// the same signature. No lost branch may reappear at an intermediate hub.
export function reachable(edges,source,branch){
  const queue=[2*source+branch],seen=new Set(queue),parent=new Map(),depth=new Map([[queue[0],0]]);
  let returnFrom;
  for(let k=0;k<queue.length;k++){
    const step=queue[k],links=edges[step>>1];
    for(const {j,mask} of links)for(const slot of [0,1]){
      if(!(mask&(1<<((step%2)*2+slot))))continue;
      const to=j*2+slot;
      if(to===queue[0])returnFrom??=step;
      if(seen.has(to))continue;
      seen.add(to);queue.push(to);parent.set(to,step);depth.set(to,1+depth.get(step));
    }
  }
  const path=to=>{
    if(!seen.has(to))return;
    const route=[to];
    while(parent.has(to)){to=parent.get(to);route.push(to)}
    return route.reverse();
  };
  const cycle=returnFrom==null?undefined:path(returnFrom).concat(queue[0]);
  return {path,depth,cycle,states:seen.size};
}
