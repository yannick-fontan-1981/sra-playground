// Lower bounds come from a relaxed problem: one unit, an operator
// everywhere, no capacity or contention. Forward planning restores
// simultaneity, occupancy and the actual number of mobile operators.
import {alternatives} from './search.mjs';
import {actions,order,target,transition,argument,destination} from './setting-pairs.mjs';

const id=JSON.stringify;
const distinct=xs=>[...new Set(xs)];
export function relax(model,bags){
  const kinds=distinct(bags.flat().concat(model.outputs.flatMap(r=>[r.item,r.yields])).filter(x=>x!=null));
  const vertices=model.sites.flatMap(site=>kinds.map(item=>[site,item]));
  const lengths=new Map();
  const length=(site,item)=>lengths.get(id([site,item]))??Infinity;
  let changed;
  do{
    changed=false;
    for(const [site,item]of vertices)for(const r of actions(model,site,item)){
      const cost=r.kind==='use'?1:1+length(destination(r),r.yields??item);
      if(length(site,item)<=cost)continue;
      lengths.set(id([site,item]),cost);changed=true;
    }
  }while(changed);
  return length;
}

export function estimateEdits(control,op){
  const current=control.marks.find(t=>t.row===control.mark);
  if(!op)return current&&(current.symbol.arity||current.target!=null)&&control.item!=null?1:0;
  const move=control.item!==op.item;
  const mark=control.marks.find(t=>t.row===op.sign);
  if(!control.inputs.some(t=>t.ink===op.item))return Infinity;
  if(!move&&!mark)return Infinity;
  let changes=Number(move)+Number(control.mark!==op.sign);
  if(op.kind==='carry'){
    if(!move&&!mark.args.some(t=>t.ink===op.dest))return Infinity;
    if(mark?.target!==argument(op))changes++;
  }
  return changes;
}
function* parallel(model,state,opportunities,limit){
  const {places}=state;
  const used=new Set(),chosen=[];
  let tested=0;
  function* assign(i){
    if(tested>=limit)return;
    if(i===places.length){
      tested++;
      if(chosen.some(t=>t)||state.blocked.length)yield chosen.slice();
      return;
    }
    for(const r of opportunities[i]){
      if(r?.kind==='use'&&used.has(r.at))continue;
      if(r?.kind==='use')used.add(r.at);
      chosen.push(r);
      yield* assign(i+1);
      chosen.pop();
      if(r?.kind==='use')used.delete(r.at);
    }
  }
  yield* assign(0);
}

export function program(model,initial,controls,{delay=0,blocked=[],rounds,limit=120,myopic=false,serial=false}={}){
  const distance=relax(model,initial.bags);
  const n=initial.places.length;
  if(!n||!Number.isSafeInteger(limit)||limit<=0||initial.bags.length!==model.sites.length||n>8)return;
  const effort=({bags})=>bags.flatMap((items,i)=>items.map(t=>distance(model.sites[i],t)));
  const total=costs=>costs.reduce((s,n)=>s+n,0);
  const lower=costs=>Math.max(...costs,Math.ceil(total(costs)/n));
  const first=effort(initial);
  if(!first.length||!Number.isFinite(lower(first)))return;
  const goal={holds:target,worth:()=>0,charge:(cost,risk)=>cost+risk};
  const identify=q=>id([order(q.places),q.bags,order(q.blocked)]);
  const estimate=q=>q.estimate;
  const start={...initial,blocked,estimate:lower(first)};
  const max=myopic?Infinity:rounds??Math.min(total(first)*2,lower(first)+n+1);
  let expanded=0,best;
  for(let depth=max;depth>=lower(first);){
    function options(state,budget,first){
      const remaining=budget-1;
      const possible=state.places.map((site,i)=>{
        const bag=state.bags[model.sites.indexOf(site)];
        return distinct(bag).flatMap(item=>actions(model,site,item)).filter(r=>{
          if(r.kind==='use'&&state.blocked.includes(site))return false;
          if(r.kind!=='use'&&distance(destination(r),r.yields??r.item)>remaining)return false;
          return !first||Number.isFinite(estimateEdits(controls[i],r));
        }).concat(null);
      });
      const out=[];
      for(const commands of parallel(model,state,possible,4096)){
        if(serial&&commands.filter(Boolean).length>1)continue;
        const updated=transition(model,state,commands,state.blocked);
        if(!updated)continue;
        const q=updated.state,work=effort(q);
        if(lower(work)>remaining)continue;
        const blocked=delay?updated.used:[];
        const stranded=q.bags.filter((bag,i)=>bag.length&&!q.places.includes(model.sites[i])).length;
        if(stranded&&remaining<2)continue;
        const estimate=lower(work)+total(work)/n+stranded;
        const changes=first?commands.reduce((sum,r,i)=>sum+estimateEdits(controls[i],r),0):0;
        const edge={state:{...q,blocked,estimate},cost:1,risk:changes/(1+3*n)};
        out.push({command:commands,project:()=>edge});
      }
      return out;
    }
    if(myopic){
      const choices=options(start,Infinity,true);
      const score=t=>{
        const x=t.project();
        return x.state.estimate+x.risk;
      };
      choices.sort((a,b)=>score(a)-score(b));
      if(!choices.length)return;
      return {expanded:1,depth:1,path:[choices[0].command]};
    }
    const result=alternatives(start,options,[goal],{identify,remaining:depth,
      limit:Math.max(1,limit-expanded),estimate,complete:target});
    expanded+=result.expanded;
    if(result.paths.length){
      const path=result.paths[0].path.map(t=>t.command);
      best=path;depth=path.length-1;
    }
    if(!result.paths.length||result.cut||expanded>=limit)break;
  }
  if(best)return {expanded,depth:best.length,path:best};
}
