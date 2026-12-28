// Lower bounds come from a relaxed problem: one unit, an operator
// everywhere, no capacity or contention. Forward planning restores
// simultaneity, occupancy and the actual number of mobile operators.
import {allocations} from './material-flow.mjs';
import {total,distinct} from './collections.mjs';
import {costGoal,alternatives} from './search.mjs';
import {actions,order,target,transition,argument,destination} from './setting-pairs.mjs';

const id=JSON.stringify;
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
  const demand=r=>r?.kind==='use'?[r.at]:[];
  for(const commands of allocations(opportunities,model.sites,{demand,limit}))
    if(commands.some(Boolean)||state.blocked.length||state.pending?.length)yield commands;
}

export function program(model,initial,controls,{delay=0,blocked=[],rounds,limit=120,myopic=false,serial=false,deliveryLag}={}){
  const distance=relax(model,initial.bags.concat([(initial.pending??[]).map(t=>t.item)]));
  const n=initial.places.length;
  if(!n||!Number.isSafeInteger(limit)||limit<=0||initial.bags.length!==model.sites.length||n>8)return;
  const effort=({bags,pending})=>bags.flatMap((items,i)=>items.map(t=>distance(model.sites[i],t)))
    .concat((pending??[]).map(t=>distance(model.sites[t.site],t.item)));
  const lower=costs=>Math.max(...costs,Math.ceil(total(costs)/n));
  const first=effort(initial);
  if(!first.length||!Number.isFinite(lower(first)))return;
  const goal=costGoal(target,{risk:1});
  const identify=q=>id([deliveryLag?q.places:order(q.places),q.bags,order(q.blocked),q.pending]);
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
        const updated=transition(model,state,commands,state.blocked,deliveryLag);
        if(!updated)continue;
        const q=updated.state,work=effort(q);
        if(lower(work)>remaining||q.pending?.some(t=>t.left+distance(model.sites[t.site],t.item)>remaining))continue;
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

// Current edit prices are grounded in the visible controls. Later
// edits assume persistence and are re-priced at every new observation.
export function settingPrice(controls,before,commands){
  if(before==null)return commands.reduce((n,t,i)=>n+estimateEdits(controls[i],t),0);
  let changes=0;
  for(const [i,op]of commands.entries()){
    const last=before[i];
    if(!op){changes+=Number(!!last);continue}
    if(last?.item!==op.item)changes++;
    if(last?.sign!==op.sign)changes++;
    if(op.kind==='carry'&&last?.dest!==op.dest)changes++;
  }
  return changes;
}
