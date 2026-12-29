// Compose observed spatial relations into supports for *all* possible
// controls. A model must account for unaffected sites as well as hits.
import {ConditionalWorlds,encodeContext} from './conditional-worlds.mjs';
import {scopeFamilies} from './response-patterns.mjs';
import {togglePlan} from './interventions.mjs';

const key=a=>a.join(',');
const same=(u,v)=>u.length===v.length&&u.every((x,i)=>x===v[i]);
const maskKey=m=>m.map(key).join(';');
export function maskContexts([x,y],[u,v]){
  const a=Math.abs(x-u),b=Math.abs(y-v),r=a+b,d=Math.max(a,b);
  return [
    [!r,!a,!b,r===1,d===1,a===b],
    [!r,r===1,d<=1,a===b,r%2===0,a%2===b%2&&a%2===1],
    [x===u,y===v,x<u,y<v,d<=1,r===1],
    [!a,!b,a===1,b===1,d===2,r===2]
  ].map(encodeContext);
}
export function candidateMasks(points,history,operation){
  if(!points.length||!history.length||new Set(points.map(key)).size!==points.length)return [];
  const size=points.length;
  const choices=new Map(),indices=points.map((_,i)=>i);
  function retain(masks,basis,price,unknown=0){
    if(!masks.some(a=>a.length)||masks.every(a=>same(a,masks[0])))return;
    const id=maskKey(masks),prior=choices.get(id);
    if(prior){if(price<prior.price)Object.assign(prior,{price,basis,unknown});return}
    choices.set(id,{masks,price,basis,unknown});
  }
  for(const {masks,forms,censored} of scopeFamilies(points,history)){
    const open=censored.reduce((a,b)=>a+b,0);
    retain(masks,forms[0],1+open/(size*size),open);
  }
  const rows=points.map(a=>points.map(b=>maskContexts(a,b)));
  for(let k=0;k<rows[0][0].length;k++){
    const space=new ConditionalWorlds();
    for(const {variable,changed,before} of history){
      const hit=new Set(changed);
      for(const j of indices){
        // When an assignment writes an existing value, no visual
        // difference can tell us whether the site was addressed.
        if(operation!=null&&operation!=='toggle'&&before[j]===operation&&!hit.has(j))continue;
        space.learn(rows[variable][j][k],Number(hit.has(j)));
      }
    }
    // Distinct bindings can induce the same actual transition table.
    for(const h of space.hypotheses){
      const masks=rows.map(line=>indices.filter(j=>h.output[line[j][k]]));
      const unseen=new Set(rows.flatMap(line=>line.map(t=>t[k])).filter(x=>!space.records.has(x)));
      retain(masks,'condition/'+[k,h.a,h.b,h.op].join('/'),h.factors.length+unseen.size/size,unseen.size);
    }
  }
  return [...choices.values()].sort((a,b)=>a.price-b.price||a.unknown-b.unknown);
}

// Different operations on the same support need different inverse
// planners. Setting a value may be irreversible. The cover is bounded
// and cannot knowingly destroy an already required opposite value.
export function coverPlan(masks,values,goal,to,budget){
  const need=goal.flatMap((v,i)=>v!==values[i]?[i]:[]);
  if(need.some(i=>goal[i]!==to))return;
  const allowed=masks.flatMap((m,i)=>m.length&&m.every(j=>goal[j]===to)?[i]:[]);
  const left=new Set(need),plan=[];
  while(left.size){
    if(plan.length>=budget)return;
    let best,count=0;
    for(const i of allowed){
      const gain=masks[i].reduce((n,j)=>n+Number(left.has(j)),0);
      if(gain>count){count=gain;best=i}
    }
    if(!count)return;
    plan.push(best);
    for(const j of masks[best])left.delete(j);
  }
  return plan;
}
export function advance(values,mask,op){
  const next=values.slice();
  for(const i of mask)next[i]=op==='toggle'?1-next[i]:op;
  return next;
}
export function runModel(model,values,path){
  let future=values;
  for(const v of path)future=advance(future,model.masks[v],model.op);
  return future;
}
export function mechanisms(points,history){
  const to=new Set();
  for(const t of history)for(const j of t.changed)to.add(t.after[j]);
  const ops=to.size===1?[...to,'toggle']:['toggle'];
  const out=[];
  for(const op of ops)for(const law of candidateMasks(points,history,op)){
    if(!history.every(t=>same(t.after,advance(t.before,law.masks[t.variable],op))))continue;
    out.push({...law,op,price:law.price+Number(op==='toggle'&&to.size===1)});
  }
  return out.sort((a,b)=>a.price-b.price);
}
export function solveResponse(models,current,goals,left,avoid=new Set(),limit=48){
  const plans=new Map(),toggles=new Map();
  let computed=0;
  for(const goal of goals){
    if(same(goal.values,current)||goal.values.length!==current.length)continue;
    const demands=goal.values.map((v,i)=>v!==current[i]?1:0);
    for(const m of models){
      if(computed>=limit)break;
      const mk=key(goal.values)+'/'+maskKey(m.masks);
      let path;
      if(m.op==='toggle'){
        if(!toggles.has(mk)){
          // A huge null space is not useful for this bounded search.
          if(new Set(m.masks.map(key)).size+10<m.masks.length)continue;
          toggles.set(mk,togglePlan(m.masks,demands)?.path);
          computed++;
        }
        path=toggles.get(mk);
      }else{
        path=coverPlan(m.masks,current,goal.values,m.op,left);computed++;
      }
      if(!path?.length||path.length>left)continue;
      if(!same(runModel(m,current,path),goal.values))continue;
      const id=key(path)+'/'+key(goal.values);
      const score=goal.evidence-.12*m.price-.04*path.length;
      if(!plans.has(id)||score>plans.get(id).score)plans.set(id,{path,model:m,goal,score});
    }
  }
  let best;
  for(const t of plans.values()){
    const {path,goal}=t;
    const cost=path.length;
    const surviving=models.filter(m=>same(runModel(m,current,path),goal.values));
    const support=surviving.length/models.length;
    // On commuting operations reorder the prefix to maximize diagnostic
    // value, without changing the suffix price or the predicted target.
    for(const i of path){
      // The same action sequence can reach a goal in several worlds
      // although they disagree on intermediate values. Report the
      // simplest compatible forecast instead of the first plan found.
      const model=surviving.reduce((a,b)=>a.price<=b.price?a:b);
      const next=advance(current,model.masks[i],model.op);
      if(avoid.has(i)||same(next,current))continue;
      const agree=models.filter(m=>same(advance(current,m.masks[i],m.op),next)).length/models.length;
      const score=t.score+.6*support+.3*agree;
      if(!best||score>best.score)best={...t,model,path:[i,...path.filter(j=>j!==i)],score,next,cost,agree,support};
    }
  }
  return {best,plans:plans.size,computed};
}
