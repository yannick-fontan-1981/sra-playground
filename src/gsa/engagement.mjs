// Derive a work space of required contacts from the visible loads.
// First try to satisfy the original laws. A missing complementary edge
// can implicate a symmetric tool, a mistaken force law or an incomplete
// search. New variants must replay every step in the transition model.
import { bestFirst } from './best-first.ts';

const axis=[1,0,3,2];
const id=s=>String.fromCharCode(s.u,...s.p,...s.f.flat().map(x=>x+6));

export function missingFaces(m,s,imprint) {
  if(m.turns.size)return [];
  const available=s.f.slice(0,m.size).concat([...m.fixtures.values()].map(t=>imprint(m,[t])));
  const missing=[];
  for(let i=m.size;i<s.p.length;i++){
    if(m.goals.some(g=>g.ink===m.inks[i-m.size]&&g.p===s.p[i]))continue;
    const edges=s.f[i];
    let count=0;
    const lacks=[];
    for(const [d,v] of edges.entries()){
      if(!v)continue;
      if(available.some(row=>row[axis[d]]===-v))count++;
      else lacks.push({load:i,face:axis[d],value:-v});
    }
    if(count<m.effort[i-m.size])missing.push(...lacks);
  }
  return missing;
}

function transforms(m,s,missing,imprint) {
  const alternatives=[];
  for(const [p,t] of m.fixtures){
    if(t.style!=='pin')continue;
    const inverted={...t,k:-t.k};
    const row=imprint(m,[inverted]);
    if(!missing.some(x=>row[x.face]===x.value))continue;
    const copy={...m,fixtures:new Map(m.fixtures).set(p,inverted)};
    if(missingFaces(copy,s,imprint).length>=missing.length)continue;
    alternatives.push({model:copy,change:{p,from:t.k,to:inverted.k}});
  }
  return alternatives;
}

// Compile free walks separately from loaded movements. Crossing a
// fastening in transit still has an entry and an exit condition.
function transits(m,s,u){
  const origin=s.p[u],form=s.f[u];
  const others=new Map(s.p.map((p,j)=>[p,j]));
  others.delete(origin);
  // Travel over cells with no passenger. Entering a joint must respect
  // the release direction. A move carrying another body is deferred.
  const enter=new Map(),exit=new Map(),contacts=new Set();
  for(const [p,j]of others){
    for(let a=0;a<4;a++){
      const q=p-m.deltas[a];
      const left=form[a],right=s.f[j][axis[a]];
      if(!left&&!right)continue;
      if(left&&left===-right){
        const free=Math.abs(left)>=5?axis[a]:left>0?left-1:axis[-left-1];
        const onset=axis[free];
        enter.set(q, (enter.get(q)??15)&(Math.abs(left)<5&&form[onset]===5?0:1<<onset));
        exit.set(q,(exit.get(q)??15)&(1<<free));
        contacts.add(q);
      }else if(left>0||right>0)enter.set(q,0);
    }
  }
  const seen=new Map([[origin,null]]);
  for(const p of seen.keys()){
    const open=exit.get(p)??15;
    for(let d=0;d<4;d++){
      if(!(open&1<<d))continue;
      const q=p+m.deltas[d];
      if(seen.has(q)||others.has(q)||!m.walk.has(q)||!((enter.get(q)??15)&1<<d))continue;
      seen.set(q,d);
    }
  }
  function arrive(p){
    const path=[];
    let q=p;
    while(q!==origin){
      const d=seen.get(q);
      const pos=s.p.slice();pos[u]=q;
      path.push({d:d+1,to:{...s,p:pos,u}});
      q-=m.deltas[d];
    }
    if(s.u!==u)path.push({select:u,to:{...s,u}});
    return path.reverse();
  }
  return {origin,seen,contacts,arrive};
}
function opportunities(m,s){
  const needs=s.f.slice(m.size).map((edges,i)=>({i:i+m.size,edges,done:m.goals.some(g=>g.ink===m.inks[i]&&g.p===s.p[i+m.size])})).filter(t=>!t.done);
  const wanted=(d,e)=>needs.some(t=>t.edges[axis[d]]===-e);
  return {needs,wanted};
}
function* approaches(m,s,jointMove){
 const old=opportunities(m,s);
 const use=jointMove(m,s,5);
 if(use)yield[{d:5,to:use}];
 for(let u=0;u<m.size;u++){
    const {origin,seen,contacts,arrive}=transits(m,s,u);
    for(const p of new Set([...m.turns.keys(),...m.fixtures.keys(),...contacts])){
      if(!seen.has(p))continue;
      const steps=arrive(p),t=steps.at(-1)?.to??s;
      if(p!==origin){
        const applied=(m.turns.has(p)||m.fixtures.has(p))&&jointMove(m,t,5);
        if(applied&&applied.f[u].some((v,d)=>v&&v!==s.f[u][d]&&old.wanted(d,v)))yield steps.concat({d:5,to:applied});
        if(contacts.has(p)&&old.needs.some(({i,edges})=>m.effort[i-m.size]>1&&edges.some((x,d)=>x&&p===s.p[i]+m.deltas[d]&&x===-s.f[u][axis[d]])))yield steps;
      }
      if(!contacts.has(p))continue;
      for(let d=1;d<=4;d++){
        const to=jointMove(m,t,d);
        if(to&&to.p.some((v,i)=>i!==u&&v!==s.p[i]))yield steps.concat({d,to});
      }
    }
  }
}

// Expand a visit to the next condition that matters, instead of stopping
// at every free cell. The allowance is spent only on a transport detour.
// A work station can be a necessary intermediate goal for a load too.
function* stages(m,s,jointMove,cost,allowance) {
  const cur=cost(s);
  for(const path of approaches(m,s,jointMove)){
    const t=path.at(-1).to,left=cost(t);
    if(left>cur+allowance)continue;
    const j=t.p.findIndex((p,i)=>i>=m.size&&s.p[i]!==p);
    if(j<0){
      if(t.f!==s.f||!m.fixtures.has(t.p[t.u])||!allowance)yield path;
      continue;
    }
    if(left===cur)continue;
    const landed=q=>m.goals.some(g=>g.ink===m.inks[j-m.size]&&q.p[j]===g.p);
    const seen=new Set([id(t)]),queue=[path];
    for(const through of queue){
      const q=through.at(-1).to;
      if(landed(q)){yield through;continue}
      if(m.fixtures.has(q.p[j])||m.turns.has(q.p[j])){
        const use=jointMove(m,q,5);
        if(use&&cost(use)<cost(q))yield through.concat({d:5,to:use});
      }
      for(let d=1;d<=4;d++){
        const to=jointMove(m,q,d);
        if(!to||to.p[j]===q.p[j])continue;
        if(allowance){
          const length=through.length-path.length+2;
          if(cost(to)>cost(q)+1||cost(to)+length>cur+2*allowance)continue;
        }else if(cost(to)>=cost(q))continue;
        const key=id(to);
        if(seen.has(key))continue;
        seen.add(key);
        queue.push(through.concat({d,to}));
      }
    }
  }
}

export function validateSteps(m,start,path,jointMove){
  let s=start;
  for(const step of path){
    const t=step.d?jointMove(m,s,step.d):Number.isInteger(step.select)&&step.select>=0&&step.select<m.size?
      {...s,u:step.select}:undefined;
    if(!t||id(t)!==id(step.to))return false;
    s=t;
  }
  return m.goals.every(g=>s.p.some((p,i)=>i>=m.size&&p===g.p&&m.inks[i-m.size]===g.ink));
}

export function diagnoseContacts(m,s,system) {
  const missing=missingFaces(m,s,system.imprint);
  const multi=s.f.slice(m.size).reduce((n,f)=>Math.max(n,f.filter(Boolean).length),0);
  const variants=transforms(m,s,missing,system.imprint);
  return {missing,multi,variants};
}

export function restorePlan(m,s,left,source,system,world,problem) {
  const {diagnosis,options}=world;
  const {jointMove,objective,connect}=system;
  const {missing,multi,variants}=problem;
  const tests=[],repairs=[];
  if(missing.length)repairs.push(diagnosis.investigate('premise',source,{missing}));
  if(variants.length)repairs.push(diagnosis.investigate('orientation',source,{
    variants:variants.map(v=>v.change)}));
  if(multi>2)repairs.push(diagnosis.investigate('law',source,{observedFaces:multi,priorMaximum:2}));
  if(!repairs.length)return;
  const candidates=variants.length&&options.adaptFaces?variants:[{model:m}];
  // Diagnostic lookahead may find an over-budget solution. Such a
  // solution can explain a failure but cannot supply even a first action.
  const horizon=left+Math.floor(left/4);
  let best;
  for(const {model,change}of candidates){
    const cost=objective(model,options.adaptFaces);
    let expanded=0,path;
    if(Number.isFinite(cost(s))){
      if(options.prepareContacts){
        const allowance=Number(!!change);
        const weight=allowance?1:20;
        const expand=t=>{
          expanded++;
          return [...stages(model,t,jointMove,cost,allowance)]
            .map(step=>({pose:step.at(-1).to,price:step.length,step}));
        };
        // The weighted estimate may prefer a route which is too long.
        // Search inside the actual remaining budget first in that case.
        const tryPlan=n=>bestFirst(s,id,t=>cost(t)*weight,t=>!cost(t),expand,n,allowance?40000:24000)?.flat();
        path=tryPlan(allowance?horizon:left);
        if(!allowance&&!path&&horizon>left&&expanded<14000)path=tryPlan(horizon);
        if(allowance&&path?.length>left)path=tryPlan(left)??path;
      }else if(change||options.adaptFaces)path=connect(model,s,left,undefined,options.adaptFaces);
    }
    const verified=!!path&&validateSteps(model,s,path,jointMove);
    tests.push({method:'prepare-contacts',change,cost:path?.length??null,verified,expanded});
    if(verified&&path.length&&(!best||path.length<best.path.length))best={path,model,change};
  }
  if(!best||best.path.length>left){
    diagnosis.investigate(best?'horizon':'exhausted',source,{left,horizon,tests});
    return;
  }
  return {...best,evidence:{from:source,method:'prepare-contacts',tests,
    repairs:repairs.map(x=>x.reason),assumption:best.change}};
}
