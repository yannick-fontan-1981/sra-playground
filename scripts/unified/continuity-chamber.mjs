// Private to the examiner. No planner, predicate implementation or
// generator is imported. Only the observable effect of a move is returned.
import assert from 'node:assert/strict';

export const possible=(state,op)=>op.on.every(i=>state.includes(i))&&!op.off.some(i=>state.includes(i));
export function progress(state,op){
  const current=state.filter(i=>!op.remove.includes(i));
  return [...new Set([...current,...op.add])].sort((a,b)=>a-b);
}
const common=(x,y)=>x.some(item=>y.includes(item));
export function serviceRule(history){
  const start=history[0],end=history.at(-1);
  return {now:end.length!==0,every:history.every(t=>t.length>0),
    touch:history.every((t,i)=>i===0?!!t.length:common(t,history[i-1])),
    one:start.some(n=>!history.some(t=>!t.includes(n))),back:common(start,end),
    new:end.some(n=>!start.includes(n)),double:history.some(t=>t.length>1)};
}
export function permit(history,law){
  const z=serviceRule(history);
  if(!z.now)return false;
  switch(law){
    case 'present':return true;
    case 'steady':return z.every;
    case 'overlap':return z.touch;
    case 'identity':return z.one;
    case 'reestablish':return z.back;
    case 'successor':return !z.back;
    case 'maintained-replacement':return !z.back&&z.every;
    case 'escorted-replacement':return !z.back&&z.touch;
    case 'dual':return z.double;
    case 'new-supply':return z.new;
    case 'recharge':return z.back&&!z.every;
    case 'sole':return !z.double&&z.every;
    // Examiner only. Two disjoint alternatives, neither given to the actor.
    case 'opposition':return z.back!==z.every;
    case 'mismatch':return z.new!==z.touch;
    default:throw new TypeError('Missing test');
  }
}
export function circuit(view){
  const ports=view.moves.filter(t=>t.read);
  assert.equal(ports.length,1);
  const sources=view.signals.filter(t=>t.pin===ports[0].read.pin);
  assert.equal(sources.length,1);
  return state=>sources[0].contacts.filter(t=>state.includes(t.item)).map(t=>t.identity);
}
export function chamber(view,law){
  const sense=circuit(view);
  const series=[],visits=[];
  let state,remaining=view.horizon,done=false;
  function restore(){
    state=[...view.initial];
    series.length=0;
    series.push(sense(state));
  }
  restore();
  function apply(op){
    assert(!done&&remaining>0);
    const at=view.horizon-remaining+1;
    remaining--;
    let status='ready';
    if(op==='reset'){
      assert(view.reset);
      restore();
    }else{
      assert(Number.isInteger(op)&&op>=0&&op<view.moves.length);
      const action=view.moves[op];
      assert(possible(state,action));
      if(action.read){
        const test=permit(series,law);
        visits.push({at,test,predicates:serviceRule(series)});
        if(!test)status='refused';
        else {state=progress(state,action);status='credited';done=true}
      }else{
        state=progress(state,action);
        series.push(sense(state));
      }
      assert.equal(view.target.every(s=>state.includes(s)),done);
    }
    return {active:[...state],status};
  }
  return {apply,audit:()=>structuredClone({remaining,done,visits})};
}

// A successful search never needs a reset, which restores the starting
// state and spends one action. Histories are equivalent only at the same
// public state with matching temporal summaries and surviving identities.
export function optimum(view,law,limit=60000,prefix=[]){
  const sense=circuit(view);
  const first=sense(view.initial);
  if(view.horizon<=prefix.length)return {count:0,edges:0,possible:false};
  let initial=view.initial;
  const sequence=[first];
  // Optional diagnostic starting after an actual rejected use. The
  // expiry date, first identity and gaps before that use must survive.
  for(const k of prefix){
    const op=view.moves[k];
    assert(possible(initial,op));
    if(op.read){assert(!permit(sequence,law));continue}
    initial=progress(initial,op);
    sequence.push(sense(initial));
  }
  const nodes=[{state:initial,history:sequence,ops:[]}],seen=new Set();
  let count=0,edges=0;
  for(let j=0;j<nodes.length;j++){
    const {state,history,ops}=nodes[j];
    const properties=serviceRule(history);
    const keep=first.filter(x=>history.every(t=>t.includes(x)));
    const key=JSON.stringify([state,properties,keep]);
    if(seen.has(key))continue;
    seen.add(key);
    if(++count>limit)return {count,edges,possible:null};
    for(const [i,op]of view.moves.entries()){
      edges++;
      if(!possible(state,op))continue;
      const after=progress(state,op);
      if(op.read){
        if(permit(history,law)&&view.target.every(x=>after.includes(x)))
          return {count,edges,possible:true,ops:[...ops,i]};
      }else if(prefix.length+ops.length+1<view.horizon)
        nodes.push({state:after,ops:[...ops,i],history:[...history,sense(after)]});
    }
  }
  return {count,edges,possible:false};
}
