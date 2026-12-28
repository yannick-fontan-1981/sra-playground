// Exercise the decision side independently of the algebra. The observer
// receives either public outcomes or bounded symbolic predictions. The
// answer key is consumed by the examiner after the call. No case labels
// or stored action sequences are passed to a method.
import {methods} from '../../src/gsa/factors/inquiry-methods.mjs';
import {sameEncoding as same,encoded,indices} from '../../src/gsa/factors/collections.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';
const yes=(a,b)=>a!=null&&b!=null&&same(a,b);
const count=(a,b)=>Math.max(a.length,b.length);
const cyclic=(xs,n)=>xs.slice(n%xs.length).concat(xs.slice(0,n%xs.length));

// Execute the principle on candidate explanations or actions. Reversal
// swaps the desired branch. No answer is inferred from its array index.
export function investigate(method,options,baseline,target,seed){
  const use=methods[method];
  if(!use)throw Error('No inquiry method');
  const n=options.length,slot=indices(n);
  const candidates=cyclic(slot,seed);
  const maps=[k=>options[k],()=>baseline];
  const choices=candidates.map(input=>({input,cost:1}));
  switch(method){
    case 'probe':{
      const next=use({choices,hypotheses:maps,project:(h,t)=>h(t.input),remaining:1});
      return next?.choice.input;
    }
    case 'calibrate':{
      const problem={choices,hypotheses:maps,record:[],project:(h,i)=>h(i)};
      const result=use(problem);
      if(result.identified||!result.next)return;
      const i=result.next.choice.input;
      const after=use({...problem,record:[{input:i,observed:options[i]}]});
      return after.identified&&after.retained[0]===maps[0]?i:undefined;
    }
    case 'rebind':{
      const assignment=use({roles:[target,baseline],occurrences:candidates,eligible:(r,k)=>yes(r,options[k])});
      if(assignment&&!assignment.ambiguous)return assignment.assignment[0];
      return;
    }
    case 'regress':{
      const edges=candidates.map(i=>({start:i,end:encoded(options[i])}));
      const r=use({goals:[encoded(target)],edges});
      return candidates.find(i=>r.admissible(i,1)===true);
    }
    case 'simulate':{
      for(const i of candidates){
        const r=use({state:baseline,steps:[i],transition:(_s,k)=>options[k],terminal:z=>yes(z,target)});
        if(r.status==='terminal')return i;
      }
      return;
    }
    case 'restore':{
      const entries=candidates.map(i=>({i,value:options[i]}));
      const r=use({entries,undo:true,reset:true,left:n+2,informative:true,
        viable:(entry,left)=>left>0&&yes(entry.value,target)?{path:[entry.i],score:1}:undefined});
      return r?.entry.i;
    }
    case 'separate':{
      // A readout exposes the empirical model, an equivalent copy,
      // and the rival which says that the intervention is ineffective.
      for(const i of candidates){
        const r=use({hypotheses:[maps[0],maps[1],maps[0]],project:f=>f(i)});
        if(r.groups.length===2&&!r.unresolved.length)return i;
      }
      return;
    }
    case 'contrast':return candidates.find(i=>{
      const d=use({left:baseline,right:options[i]});
      return d.changes.length&&!d.open.length;
    });
    case 'isolate':{
      const cases=[{factors:[0,0],observed:baseline},...candidates.map(i=>({factors:[1,i],observed:options[i]}))];
      // Make matched controls even if observations share no absolute
      // origin. A differing pair alone does not identify the cause.
      cases.push(...candidates.map(i=>({factors:[0,i],observed:baseline})));
      const pair=use({cases}).find(r=>r.factor===0&&r.changed);
      if(pair)return cases[pair.i].factors[1];
      return;
    }
    case 'decompose':{
      const groups=indices(count(target,baseline)).map(i=>[i]);
      return candidates.find(i=>use({predicted:baseline,observed:options[i],groups}).some(g=>g.match===false));
    }
    case 'compose':{
      // A first intervention must create the full output required by
      // a second, independently applicable operation.
      const plans=candidates.map(i=>({i,applies:s=>s.phase===0,predict:()=>({phase:1,value:options[i]})}));
      plans.unshift({applies:s=>s.phase===1&&yes(s.value,target),predict:()=>({phase:2})});
      const result=use({initial:{phase:0},plans,goal:s=>s.phase===2,remaining:2});
      return result.path?.[0].i;
    }
    case 'reserve':{
      const r=use({resources:candidates,uses:[target,null],cost:(d,k)=>d==null?0:yes(d,options[k])?1:Infinity});
      return r?.assignment[0];
    }
    case 'verify':return candidates.find(i=>use({predicted:target,observed:options[i]})===true);
    case 'robust':return candidates.find(i=>use({worlds:[options[i],target],decide:q=>yes(q,target)})===true);
    case 'revise':{
      // The evidence is supplied after the action. This tests the
      // revision of the rival, not the value of choosing that action.
      const r=use({hypotheses:maps,record:candidates.map(input=>({input,observed:options[input]})),
        project:(h,i)=>h(i)});
      return r.retained.length===1?r.refuted[0]?.contradiction.input:undefined;
    }
    case 'minimize':{
      const estimate=use({choices:candidates,worlds:[0,1],remaining:2,
        cost:(i,extra)=>1+extra+Number(!yes(options[i],target))*(2+extra)});
      return estimate?.choice;
    }
  }
}

export function inverseProblem({samples,expected,contract},seed=0){
  const predicted=samples.map(t=>derive(contract.formula,t.values,t.law));
  if(predicted.some(v=>v==null))return {unbound:true};
  const picks=[];
  for(const target of [0,1]){
    const other=1-target;
    const choice=investigate(contract.method,predicted,predicted[other],expected[target],seed+target);
    picks.push({target,choice,solved:choice!=null&&yes(predicted[choice],expected[target])});
  }
  return {picks,solved:picks.every(t=>t.solved)};
}
