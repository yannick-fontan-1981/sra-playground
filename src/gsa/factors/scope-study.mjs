// Learn which other variables co-respond when a site is acted upon.
// The observational unit is one experiment. A large crowd of unchanged
// positions in one display does not give many independent replications.
import {induceResponse} from './conditional-effects.mjs';
import {distinct,encoded,sameSequence} from './collections.mjs';

function descriptors(values,allowed,action){
  const {origin,linked}=action;
  return values.map((v,i)=>({
    addressed:i===origin,marked:linked.includes(i),
    sameValue:values[origin]===v,
    sameExpectation:!!allowed[i]&&!!allowed[origin]&&sameSequence(allowed[i],allowed[origin]),
    fulfilled:!!allowed[i]?.includes(v)
  }));
}
export function measureScope(samples,facts,edited,ref){
  if(!facts||ref==null||samples.some(t=>t.ref===ref))return;
  const changed=new Set(edited);
  samples.push({facts,changed,ref});
}
function fit(samples){
  const examples=samples.flatMap(({facts,changed,ref})=>facts.map((v,i)=>({
    facts:v,value:changed.has(i),ref:encoded([ref,i]),experiment:ref
  })));
  return induceResponse(examples,{width:2});
}
export function responseScope(history,values,allowed,signals){
  const model=fit(history);
  const describe=i=>descriptors(values,allowed,signals[i]);
  const predict=i=>{
    const decisions=describe(i).map(t=>model.forecast(t,false));
    if(decisions.some(q=>q.status!=='supported'))return;
    return decisions.flatMap((t,j)=>t.value?[j]:[]);
  };
  return {describe,predict,rules:model.rules,interventions:history.length,
    origins:distinct(history.flatMap(t=>t.facts.flatMap((v,j)=>v.addressed?[j]:[])))};
}

// Among needed edits, prefer one that separates competing explanations
// of propagation with the least exposure of established positions. The
// winning address still has to pass the ordinary change-and-value test.
export function diagnosticEdit(study,choices){
  let best;
  for(const index of choices){
    const facts=study.describe(index);
    const outcomes=new Map();
    for(const name of ['addressed','sameValue','sameExpectation','marked']){
      const affected=facts.flatMap((t,i)=>t[name]?[i]:[]);
      if(affected.length)outcomes.set(encoded(affected),affected);
    }
    const exposed=new Set([...outcomes.values()].flat().filter(j=>facts[j].fulfilled));
    const split=outcomes.size,cost=exposed.size;
    if(!best||split>best.split||split===best.split&&cost<best.cost)
      best={index,split,cost};
  }
  return best;
}

// Compare a proposed experiment, the suffix without it and shorter
// versions of the experiment. Do not erase time, consumables, loss or
// information if those properties matter to the caller's postcondition.
export function assessDetour(initial,prefix,suffix,hypotheses,{satisfied,identify,remaining=Infinity,continuations=[]}){
  if(!prefix.length||!hypotheses.length)throw Error('An intervention and at least one hypothesis are required');
  const run=(n,tail)=>{
    const steps=prefix.slice(0,n).concat(suffix,tail);
    const outcomes=hypotheses.map(({name,apply})=>{
      let state=initial,spent=0;
      for(const command of steps){
        const edge=apply(state,command);
        if(!edge)return {name,unknown:true};
        const cost=edge.cost??1;
        if(!Number.isFinite(cost)||cost<0)throw Error('Invalid cost');
        state=edge.state;spent+=cost;
      }
      return {name,spent,fulfilled:satisfied(state),within:spent<=remaining,mark:identify(state)};
    });
    return {n,outcomes};
  };
  const attempts=Array.from({length:prefix.length+1},(_,n)=>run(n,[]));
  const skipped=attempts[0].outcomes;
  const full=attempts.at(-1).outcomes;
  const same=(a,b)=>!a.unknown&&!b.unknown&&a.fulfilled===b.fulfilled&&
    a.mark!==undefined&&encoded(a.mark)===encoded(b.mark);
  const safe=skipped.every((t,j)=>t.fulfilled&&t.within&&same(t,full[j])&&t.spent<full[j].spent);
  if(!continuations.length)return {attempts,avoidable:safe};
  // Identical immediate marks can still hide changes of affordance,
  // successor state or cost. Compare each extension under the same law.
  const future=continuations.map(tail=>{
    const without=run(0,tail).outcomes,withCycle=run(prefix.length,tail).outcomes;
    const agrees=without.every((a,i)=>{
      const b=withCycle[i];
      return same(a,b)&&a.within&&a.spent<=b.spent;
    });
    return {tail,without,withCycle,agrees};
  });
  return {attempts,future,avoidable:safe&&future.every(v=>v.agrees)};
}

// A previously corrected site may respond reversibly, once or not at
// all if revisited. Compare a pair of visits before making the next
// repair. These alternatives are conjectures until a repeat is tried.
export function repeatTest(values,allowed,sample,path,probe=false){
  if(!sample||sample.changed.length!==1||sample.changed[0]!==sample.variable)return;
  const j=sample.variable;
  if(!allowed[j]?.includes(values[j])||values[j]!==sample.after[0]||path.includes(j))return;
  if(path.some(k=>allowed[k]?.length!==1))return;
  const hypotheses=['alternating','persistent'].map(name=>({name,apply(state,i){
    const next=state.slice();
    const undo=i===j&&state[i]===sample.after[0]&&name==='alternating';
    next[i]=undo?sample.before[0]:allowed[i][0];
    return {state:next};
  }}));
  const result=assessDetour(values,[j,j],path,hypotheses,{
    satisfied:z=>allowed.every((a,k)=>!a||a.includes(z[k])),
    identify:z=>z[j],continuations:probe?[[j],[j,j]]:[]
  });
  return {site:j,ref:sample.ref,...result};
}

// An unconstrained field differs from a field that must be empty.
// The value can itself be an operation with several arguments.
export function obligations(values,allowed,same=(x,y)=>x===y){
  if(values.length!==allowed.length)return;
  const held=[],wrong=[],free=[];
  for(const [i,v]of values.entries()){
    const accepted=allowed[i];
    if(accepted==null){free.push(i);continue}
    if(!accepted.length)return;
    (accepted.some(x=>same(x,v))?held:wrong).push(i);
  }
  return {held,wrong,free};
}
