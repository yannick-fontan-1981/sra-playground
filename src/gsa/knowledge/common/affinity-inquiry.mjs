// The same implication check is used in both directions. A reverse query
// asks who could benefit. It does not reverse the predicate.
import {connects} from './effect-properties.mjs';
import {generation} from './generation.mjs';
const name=x=>x.kind+'@'+x.space;
export function query(index,{need,ability,risk,context={}},cost){
  if([need,ability,risk].filter(Boolean).length!==1)throw Error('Specify one entry');
  const m=generation(cost,'obligation-lookup'),offers=[];
  const finish=(complete,reason)=>({offers,complete,reason,work:m.stats});
  if(!m.spend('inspected'))return finish(false,'lookup-limit');
  const start=ability?index.claim(ability):null;
  if(ability&&!start)return finish(true,index.inspect(ability)?'properties-unknown':'no-profile');
  const entries=need?index.candidates(need):risk?index.concerns(risk):index.uses(start.effect);
  if(!entries.length)return finish(true,'absent-from-index');
  for(const claim of entries){
    const producer=start??claim;
    const wanted=need?[need]:risk?[producer.effect]:claim.requires;
    for(const target of wanted){
      if(name(producer.effect)!==name(target))continue;
      if(cost.available<=2||cost.budget.tests<=2||
         !m.spend('links',2+producer.assumptions.length,1))return finish(false,'budget');
      const link=connects(producer.effect,target,context);
      const guards=[...new Set([...producer.assumptions,...(start?claim.assumptions:[]),...(link.checks??[])])];
      const premises=guards.map(key=>({key,state:context[key]??'unknown'}));
      const state=!link.valid?'incompatible':premises.some(t=>t.state==='contradicted')?'inhibited':
        premises.some(t=>t.state==='expired')?'expired':premises.some(t=>t.state!=='established')?'conditional':'supported';
      offers.push({producer:producer.id,target,consumer:start?claim.id:null,
        premises,state,conversion:link.conversion??null,exception:link.reason??null,
        revise:link.restore??producer.exceptions,origin:'inferred',authority:'none'});
    }
  }
  return finish(true);
}
