// Separate the two claims hidden in "a contact works if and only if X".
// For a possible dynamics h, effect(h) may have been measured even when
// the same observation would be uninformative under another dynamics.
import {permits,features} from './condition-induction.mjs';

const measured=y=>y==='pass'||y==='idle';
const binding=x=>features.map(k=>x[k]).join('/');
const repeated=(known,values)=>known.filter(t=>t.context===binding(values));

function refutations(q,rows,count){
  if(!q){
    const result=new Set();
    for(const {necessary,sufficient,active,effect}of rows){
      if(effect&&!active)result.add(necessary);
      if(active&&!effect)result.add(sufficient);
    }
    return result;
  }
  const implications=[],denied=[],established=[];
  for(const [i,r] of rows.entries()){
    // Distinct names for interventions and thresholds in each comparison.
    const e=2*count+2*i,x=e+1;
    (r.active?established:denied).push(x);
    (r.effect?established:denied).push(e);
    implications.push([x,e,r.necessary],[e,x,r.sufficient]);
  }
  const v=q.ask('inference.rejected',{'inference.implications':implications,
    'inference.excluded':denied,'inference.premises':established},
    'retain-undisproved-condition-directions');
  if(v.status==='found')return new Set(v.value);
}

export function scopeCondition(history,live,relation,q,settings={}){
  if(!relation||!history.length||!live.length)return;
  const rows=[];
  for(const [i,id]of live.entries()){
    for(const r of history){
      const y=r.outcomes[id];
      if(!measured(y))continue;
      const active=permits(relation,r.inputs);
      if(active===undefined)continue;
      rows.push({id,at:r.at,necessary:2*i,sufficient:2*i+1,active,
        effect:y==='pass',context:binding(r.inputs)});
    }
  }
  if(!rows.length)return;
  if(rows.length>256)return {status:'unavailable',reason:'comparison-limit'};
  const rejected=refutations(q,rows,live.length);
  if(!rejected)return {status:'unavailable',reason:'unbound-implications'};
  const versions=live.map((id,i)=>{
    const own=rows.filter(t=>t.id===id),offset=2*i;
    const needs=!rejected.has(offset),enough=!rejected.has(offset+1);
    const exceptions=own.filter(x=>x.active!==x.effect).map(x=>x.at);
    // The control drops the entire pair on the first incompatible result
    // in that interpretation. The treatment keeps each surviving direction.
    return {id,needs:needs&&(!!settings.split||enough),enough:enough&&(!!settings.split||needs),
      exceptions,known:settings.remember?own.map(({at,context,effect})=>({at,context,effect})):[]};
  });
  return {status:'examined',comparisons:rows.length,versions};
}

export function conditional(relation,inputs,scope){
  if(!scope)return permits(relation,inputs);
  const x=permits(relation,inputs);
  if(!x&&scope.needs)return false;
  if(x&&scope.enough)return true;
  const same=repeated(scope.known,inputs);
  if(same.length&&same.every(t=>t.effect===same[0].effect))return same[0].effect;
  // The remaining implication says nothing in this direction.
  // A projection may explicitly consider activation as a possibility.
  return undefined;
}
