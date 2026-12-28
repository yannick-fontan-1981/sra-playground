// Alternative supports in an oriented operation, including competition
// between distinct surfaces and mutual cancellation of a joint update.
import {copy,identify,images,transition} from './processes.mjs';

export function compareImages(g,s,model){
  const result={};
  for(const [name,simultaneous]of [['closest',false],['joint',true]]){
    const reference={...g,simultaneous,disproved:undefined};
    const pairs=images(reference,s);
    const watch={};
    const z=transition(reference,s,5,model,watch);
    result[name]={pairs,state:copy(z??s),risk:watch.risk};
  }
  return result;
}
export function assessImages(cases,current){
  const reached=identify(current);
  const candidates=Object.entries(cases).filter(([,p])=>!p.risk);
  const matches=candidates.filter(([,p])=>identify(p.state)===reached).map(([k])=>k);
  const separated=candidates.length>1&&matches.length===1;
  return {matches,separated};
}
