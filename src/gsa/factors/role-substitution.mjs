// A failed use refutes a context, not the existence of every possible
// use. Imagine a substitution of two fillers of the same role, conditioned
// on the first and indexed by a relation to a possible instrument.
// Nothing here knows what kind of value, instrument or task is involved.
import {regress,probe} from './inquiry-methods.mjs';

const append=(m,k,t)=>{if(!m.has(k))m.set(k,[]);m.get(k).push(t)};
const overlaps=(values,anchors)=>values.some(x=>anchors.includes(x));
export function alternativesOf({values,instruments,refuted=()=>false,limit=256}){
  const index=new Map(),lookup=new Map(),actions=new Map();
  for(const v of values){
    if(lookup.has(v.id))throw Error('Distinct carriers required');
    lookup.set(v.id,v);
    if(v.kind==null||v.group==null)continue;
    if(!index.has(v.kind))index.set(v.kind,new Map());
    append(index.get(v.kind),v.group,v);
  }
  const out=[];
  let examined=0;
  for(const t of instruments){
    if(actions.has(t.input))throw Error('Distinct commands required');
    actions.set(t.input,t);
    for(const a of values){
      if(!a.signs?.length||!overlaps(a.signs,t.signs)||refuted(t.input,a.id))continue;
      const peers=index.get(a.kind)?.get(a.group)??[];
      for(const b of peers){
        if(a===b||!b.signs||!overlaps(b.signs,t.signs))continue;
        if(++examined>limit)return {out,cut:true};
        out.push({from:a.id,to:b.id,input:t.input,kind:a.kind});
      }
    }
  }
  return {out,cut:false};
}

// Regress interests through a graph that includes *imagined* producers.
// The backwards pass supplies lower bounds only. Simulate with the real
// guards and costs before adopting any plan or referring to its length.
export function means({start,goals,edges,proposals,solve,remaining,limit=4096,compositions=true}){
  const base=edges.map(({from:start,to:end})=>({start,end}));
  const extra=proposals.map(({from:start,to:end})=>({start,end}));
  const all=base.concat(extra);
  const forward=regress({goals:[start],edges:all.map(({start,end})=>({start:end,end:start}))}).costs;
  const result={expanded:0,simulations:0,reachable:0,competing:0,cut:false,demands:0};
  if(!proposals.length)return result;
  for(const goal of goals){
    if(goal.at===start||!forward.has(goal.at))continue;
    const left=remaining-(goal.reserve??0);
    if(forward.get(goal.at)>left)continue;
    const behind=regress({goals:[goal.at],edges:all}).costs;
    const possible=proposals.filter(t=>forward.get(t.from)+1+behind.get(t.to)<=left);
    result.demands+=possible.length;
    if(!possible.length)continue;
    // A witness must use at least one invention. A cheap known alternative
    // has priority over a potentially informative but needless change.
    function simulation(items){
      const allowance=limit-result.expanded;
      if(allowance<1){result.cut=true;return}
      const answer=solve(items,goal.at,left,allowance);
      result.simulations++;result.expanded+=answer.expanded;
      if(answer.expanded>allowance)throw Error('Simulation exceeded allowance');
      if(answer.cut)result.cut=true;
      if(answer.status==='found'&&answer.steps.length<=left)return answer;
    }
    if(simulation([]))continue;
    // Introduce one alternative per binding for a deterministic world.
    // Retain rival bindings as predictions of the same public experiment.
    const groups=new Map();
    for(const t of possible){
      if(!groups.has(t.input))groups.set(t.input,new Map());
      append(groups.get(t.input),t.from,t);
    }
    const predicted=[...groups.values()].flatMap(m=>[...m.values()]);
    const programs=[];
    if(compositions){
      // Shift through unambiguous sets of proposals. Never materialise
      // the Cartesian product of all independent uncertain transitions.
      for(let i=0;i<Math.max(...predicted.map(x=>x.length));i++)
        programs.push(predicted.map(list=>list[i%list.length]));
    }else for(const t of possible)programs.push([t]);
    let best;
    for(const program of programs){
      if(result.expanded>=limit){result.cut=true;break}
      const answer=simulation(program);
      if(!answer?.uses?.length)continue;
      const uses=answer.uses;
      const first=uses[0],next=first.relation;
      if(!program.includes(next)||answer.steps[first.index]!==next.input)throw Error('Unbound instrument');
      const alternatives=proposals.filter(r=>r.input===next.input&&r.from===next.from);
      const rivals=[next.from,...new Set(alternatives.map(x=>x.to))];
      const ask=probe({hypotheses:rivals,choices:[{cost:first.index+1,
        reserve:answer.steps.length-first.index-1}],project:v=>v,remaining:left});
      if(!ask)continue;
      result.reachable++;
      result.competing+=rivals.length-1;
      const candidate={goal,steps:answer.steps,uses,next,index:first.index,rivals,value:ask.value};
      if(!best||candidate.steps.length<best.steps.length||
        candidate.steps.length===best.steps.length&&candidate.value>best.value)best=candidate;
    }
    if(best)return {...result,best};
    if(result.expanded>=limit)break;
  }
  return result;
}
