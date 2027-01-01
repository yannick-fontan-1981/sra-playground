// An occurrence is an address inside one of the visible terms. When
// two outside terms are fixed, the very same equalities constrain the
// intermediate witnesses. Domains hold whole attainable replacements.
import {paths,transduce} from '../../factors/equations.mjs';
import {constrain} from '../../factors/synthesis.mjs';
import {restrict} from './binding-domains.mjs';

const signature=JSON.stringify;
const same=(a,b)=>a.length===b.length&&a.every((t,i)=>t===b[i]);
export function allowance(cost){
  const used={expanded:0,edges:0,parses:0,valuations:0,rechecked:0};
  function charge(expanded=0,edges=1){
    if(used.cut)return false;
    const paid=Math.min(expanded,cost.budget.search);
    cost.budget.search-=paid;
    used.expanded+=paid;
    if(paid<expanded||!cost.assess(0,edges)){
      used.cut=paid<expanded?'term-frontier':'term-transitions';
      return false;
    }
    used.edges+=edges;
    return true;
  }
  function parse(items,route,read,opts={}){
    if(!charge(1))return;
    const limit=Math.min(16384,cost.budget.search,cost.budget.edges);
    const p=transduce(items,route,read,{...opts,limit});
    used.parses++;
    if(!charge(Math.min(limit,p.work),p.work))return;
    if(p.cut){used.cut='segmentation-frontier';return}
    return p.answers;
  }
  return {charge,parse,used,cost};
}

function functional(route,values){
  for(const {edges}of route){
    const map=new Map();
    for(const [i,j]of edges){
      const k=signature(values[i]);
      if(map.has(k)&&!same(map.get(k),values[j]))return false;
      map.set(k,values[j]);
    }
  }
  return true;
}
const converse=route=>route.slice().reverse().map(t=>({edges:t.edges.map(([i,j])=>[j,i])}));
function corroborated(ways,value){return !!ways?.length&&ways.every(t=>same(t.word,value))}

// Narrow before branching. In particular, match BOTH ends during the
// final segmentation. Checking the output only after enumerating all
// segmentations makes an extensive search even for short observations.
function assignments(route,start,end,domains,bill,emit){
  const ref=domains.map(([t],i)=>t.word.map((_,j)=>[i,j]));
  const root={domains,constraints:[]};
  const last=route.at(-1),finish=ref[end];
  const unify=(s,a,b)=>bill.charge(0,a.length)?constrain(s,a,b):undefined;
  function value(s,trace){
    if(!bill.charge(1))return;
    const members=new Set(s.constraints.flatMap(([a,b])=>[a[0],b[0]]));
    let choice;
    for(const i of members){
      if(s.domains[i].length===1)continue;
      if(choice==null||s.domains[i].length<s.domains[choice].length)choice=i;
    }
    if(choice==null){
      bill.used.valuations++;
      emit(s.domains.map(d=>d[0]),trace);
      return;
    }
    for(const element of s.domains[choice]){
      const fixed=s.domains.slice();
      fixed[choice]=[element];
      const next=unify({...s,domains:fixed},[],[]);
      if(next)value(next,trace);
      if(bill.used.cut)return;
    }
  }
  function join(state,items,trace){
    const steps=[];
    function extend(s,u,v){
      if(!bill.charge(1))return;
      if(u===items.length||v===finish.length){
        if(u===items.length&&v===finish.length)value(s,[...trace,steps.slice()]);
        return;
      }
      for(const [i,j]of last.edges){
        if(!bill.charge())return;
        const p=u+ref[i].length,q=v+ref[j].length;
        if(p>items.length||q>finish.length)continue;
        const left=unify(s,ref[i],items.slice(u,p));
        const both=left&&unify(left,ref[j],finish.slice(v,q));
        if(!both)continue;
        steps.push({edge:[i,j],input:u,output:v});
        extend(both,p,q);
        steps.pop();
      }
    }
    extend(state,0,0);
  }
  if(route.length===1)join(root,ref[start],[]);
  else bill.parse(ref[start],route.slice(0,-1),i=>ref[i],{initial:root,match:unify,accept:join});
}
function infer(route,values,from,to,bill){
  const variants=bill.parse(values[from],route,i=>values[i]);
  if(!variants)return [];
  return variants.filter(v=>v.word.length===values[to].length).map(t=>({
    values:values.map((v,i)=>i===to?t.word:v),trace:t.visits
  }));
}
function selectBindings(inverse,rows,bill,options){
  if(rows.length<2)return rows;
  // Prefer a correspondence that explains the reverse reading too,
  // unless all alternatives fail it. Only then compare intervention cost.
  const n=rows.length;
  const filters=[];
  if(inverse&&!options.noConverse)filters.push({basis:{field:'return'},weight:2,
    accepts:rows.map(t=>t.reversible)});
  if(filters.length){
    const pass=restrict(n,filters,bill.cost);
    if(pass.cut)bill.used.cut=pass.cut;
    rows=pass.live.map(i=>rows[i]);
  }
  if(!inverse&&rows.length>1)return [];
  return rows;
}
export function projectTerms(request,values,domains,bill,options={},excluded=new Set(),witness,screen){
  const {relation:x,law:{free,fixed}}=request;
  const [from,to]=!fixed&&x.focus.word===free[0]?[free[1],free[0]]:free;
  const routes=paths(x.links,x.words,x.words[from].kind,x.words[to].kind,options.oneHop?1:4);
  // A retained valuation is not an instruction. Every concrete
  // replacement must remain reachable in the present domains. Recheck
  // the derivation and its rivals under the currently visible links.
  if(fixed&&witness&&!options.rebuild&&!excluded.has(signature(witness.target))){
    const {target}=witness;
    const reachable=target.length===domains.length&&target.every((value,i)=>
      domains[i].some(t=>same(t.word,value)));
    if(!bill.charge(0,domains.reduce((n,d)=>n+d.length,0)))return {rows:[]};
    // Weaker control. Honour only local reachability, even if the
    // stored correspondence no longer accounts for the outside terms.
    if(options.cacheOnly&&target.length===domains.length&&
      request.law.missing.every(i=>domains[i].some(t=>same(t.word,target[i]))))
      return {rows:[witness],cached:true,admissible:1,routes:routes.length,length:witness.trace.length};
    if(reachable)for(const route of routes){
      if(!bill.cost.open()){bill.used.cut='term-route';return {rows:[]}}
      if(!functional(route,target))continue;
      const read=i=>target[i];
      const live=bill.parse(read(from),route,read);
      bill.used.rechecked++;
      if(!corroborated(live,read(to)))continue;
      if(witness.reversible&&(!options.noConverse||options.payConverse)){
        const back=converse(route);
        if(!functional(back,target)||!corroborated(bill.parse(read(to),back,read),read(from)))continue;
      }
      if(!options.discardCheck)
        return {rows:[{target,reversible:witness.reversible,trace:live[0].visits}],resumed:true,
          admissible:1,routes:routes.length,length:route.length};
    }
  }
  const accepted=[],seen=new Set();
  let length,ambiguous=false;
  for(const route of routes){
    if(length&&route.length>length)break;
    if(!bill.cost.open()){bill.used.cut='term-route';break}
    const check=(target,trace)=>{
      const key=signature(target);
      if(seen.has(key)||excluded.has(key))return;
      if(!bill.charge(0,x.links.length))return;
      if(fixed&&!functional(route,target))return;
      // Only a single route can safely use a route-specific negative
      // fact before evaluation. Another route may read the same target
      // differently and the first verified derivation owns that target.
      let back,invertible;
      const mayReverse=()=>{
        if(routes.length!==1)return true;
        if(!bill.charge(0,x.links.length))return true;
        back=converse(route);
        invertible=functional(back,target);
        return invertible;
      };
      const ticket=screen?.offer(target,mayReverse);
      if(screen&&!ticket)return;
      let reversible=false;
      if(fixed){
        const read=i=>target[i];
        bill.used.rechecked++;
        if(!corroborated(bill.parse(read(from),route,read),read(to)))return;
        back??=converse(route);
        reversible=(invertible??functional(back,target))&&corroborated(bill.parse(read(to),back,read),read(from));
      }
      seen.add(key);
      length=route.length;
      accepted.push({target,trace,reversible});
      ticket?.confirmed(reversible);
    };
    if(fixed)assignments(route,from,to,domains,bill,(a,v)=>check(a.map(t=>t.word),v));
    else for(const t of infer(route,values,from,to,bill))check(t.values,t.trace);
    if(bill.used.cut)break;
  }
  if(!fixed&&accepted.length>1)ambiguous=true;
  // Matched-computation control. Pay for the same restriction on the
  // same unpruned set, but let forward consistency alone decide.
  if(!bill.used.cut&&fixed&&options.noConverse&&options.payConverse)
    selectBindings(true,accepted,bill,{...options,noConverse:false});
  const rows=bill.used.cut?[]:selectBindings(fixed,accepted,bill,options);
  return {rows,ambiguous,admissible:accepted.length,routes:routes.length,length,
    ...options.payConverse&&fixed&&{valued:accepted,eligible:new Set(rows)}};
}