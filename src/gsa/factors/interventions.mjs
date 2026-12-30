import {sameSequence as same,distinct} from './collections.mjs';
import {prepare,assess,separate} from './temporary-links.mjs';
import {obligations} from './scope-study.mjs';
import {changeAmount} from './capacity-routes.mjs';
// Each action is a column. Omit rows without a required final value.
// The returned alternatives differ only in their unconstrained choices.
export function togglePlan(masks,demands){
  const n=masks.length;
  const rows=demands.flatMap((goal,i)=>goal==null?[]:
    [[...masks.map(set=>Number(set.includes(i))),Number(goal)]]);
  const pivots=[];
  for(let i=0;i<n;i++){
    const j=pivots.length,k=rows.findIndex((a,t)=>t>=j&&a[i]);
    if(k<0)continue;
    [rows[j],rows[k]]=[rows[k],rows[j]];
    for(const t of rows)if(t!==rows[j]&&t[i])for(let q=i;q<=n;q++)t[q]^=rows[j][q];
    pivots.push(i);
  }
  if(rows.slice(pivots.length).some(t=>t[n]))return;
  const free=masks.flatMap((_,i)=>pivots.includes(i)?[]:[i]);
  const limit=Math.min(14,free.length);
  let best,other;
  for(let v=0;v<(1<<limit);v++){
    const used=free.filter((_,k)=>k<limit&&(v>>k&1));
    const path=used.slice();
    for(const [j,i] of pivots.entries()){
      if(used.reduce((a,k)=>a^rows[j][k],rows[j][n]))path.push(i);
    }
    if(!best||path.length<best.length){other=best;best=path}
    else if(!other||path.length<other.length)other=path;
  }
  return {path:best,rank:pivots.length,free:free.length,alternative:other?.length??null,other:other??null,exhaustive:free.length<=limit};
}
// A set of observed values and a set of permitted values define
// discrepancies. A proposed operation can act on several variables.
// Binary effects add modulo two. For independent effects of unknown
// order we reobserve after a single intervention.
export const different=(a,b)=>a.flatMap((v,i)=>v!==b[i]?[i]:[]);
const ascending=list=>distinct(list).sort((a,b)=>a-b);
// Relaying and receiving need not have the same extent. A site
// removed as a receiver can still carry a message to its successors.
export function relayEffects(links,start,{cut=[],muted=[]}={}){
  const blocked=new Set(cut),silent=new Set(muted);
  if(!links[start]||blocked.has(start))return [];
  return extend(start,links,i=>!blocked.has(i),i=>!silent.has(i));
}
export function courses(signals,options={}){
  const links=options.capacityLaws&&!options.noSpread&&signals.length<=128?
    signals.map(t=>t.linked):null;
  return signals.map(({linked,origin,sign})=>{
    const predictions={
      direct:origin==null?[]:[origin],
      union:ascending([origin,...linked].filter(x=>x!=null)),
      remote:ascending(linked),
    };
    if(links&&origin!=null&&linked.length){
      predictions.chain=relayEffects(links,origin);
      predictions.relay=predictions.chain.filter(t=>t!==origin);
    }
    return {sign,predictions};
  });
}
export function evidence(){
  return {failed:new Set(),forms:new Map(),specific:new Map(),successors:new Map(),samples:[]};
}
export function learnScope(history,op,variable,values,after,ref){
  if(!after||values.length!==after.length||after.some(v=>v==null))return;
  const changed=different(values,after);
  const forms=history.forms.get(op.sign)??Object.keys(op.predictions);
  const kept=forms.filter(form=>op.predictions[form]&&same(changed,op.predictions[form]));
  history.forms.set(op.sign,kept);
  history.specific.set(variable,changed);
  if(!changed.length)history.failed.add(variable);
  for(const j of changed){
    const v=values[j];
    if(!history.successors.has(v))history.successors.set(v,new Set());
    history.successors.get(v).add(after[j]);
  }
  const result={ref,variable,changed,before:changed.map(i=>values[i]),after:changed.map(i=>after[i]),sign:op.sign,
    tested:forms,kept};
  history.samples.push(result);
  return result;
}
export function estimates(op,variable,h,options){
  if(h.failed.has(variable))return [];
  const local=h.specific.get(variable);
  if(local)return [local];
  const names=options.noSpread?undefined:h.forms.get(op.sign);
  const candidates=new Map();
  for(const k of names??Object.keys(op.predictions).filter(k=>k!=='chain'&&k!=='relay')){
    const a=op.predictions[k];
    if(a?.length)candidates.set(a.join(),a);
  }
  return [...candidates.values()].sort((a,b)=>b.length-a.length);
}
export function proposeInterventions(values,allowed,signals,history,options={}){
  const demand=obligations(values,allowed);
  if(!demand?.wrong.length)return;
  const {wrong}=demand;
  const ops=courses(signals,options);
  const guesses=ops.map((op,i)=>estimates(op,signals[i].variable,history,options));
  const masks=guesses.map(list=>list[0]??[]);
  const domain=distinct([...values,...allowed.flatMap(v=>v??[]),...history.successors.keys(),
    ...[...history.successors.values()].flatMap(x=>[...x])]);
  const gain=i=>masks[i].reduce((z,j)=>z+(wrong.includes(j)?1:allowed[j]?-1:0),0);
  const information=i=>guesses[i].length>1?masks[i].length:0;
  let solution;
  if(!options.noCoupling&&domain.length===2&&masks.some(t=>t.length>1)&&ops.length<=128){
    const demands=allowed.map((list,i)=>list?.length===1?Number(list[0]!==values[i]):null);
    const system=togglePlan(masks,demands);
    if(system?.path.length){
      const {path,other,...basis}=system;
      path.sort((i,j)=>information(j)-information(i)||gain(j)-gain(i)||i-j);
      solution={path,basis,other};
    }
  }
  if(!solution){
    const jobs=masks.flatMap((set,i)=>gain(i)>0?[i]:[]);
    if(!jobs.length)return;
    jobs.sort((i,j)=>gain(j)-gain(i)||information(j)-information(i)||i-j);
    solution={path:jobs.slice(0,1)};
  }
  const index=solution.path[0],scope=masks[index];
  const prediction=values.slice();
  for(const j of scope){
    const before=values[j],seen=history.successors.get(before);
    prediction[j]=seen?.size===1?[...seen][0]:domain.length===2?domain.find(v=>v!==before):null;
  }
  return {...solution,index,op:ops[index],scope,alternatives:guesses[index],
    masks,wrong,domain,prediction,...options.correctionTests&&{demand}};
}
// Take a connected component in the current state. The relation that
// permits transmission need not be the relation that receives its effect.
export function extend(seed,neighbors,passes,receives=()=>true){
  const reached=new Set([seed]);
  for(const i of reached)for(const j of neighbors[i])if(!reached.has(j)&&passes(j))reached.add(j);
  return [...reached].filter(receives).sort((a,b)=>a-b);
}
export function influences(neighbors,values,needs,seed){
  const equal=j=>values[j]===values[seed],sameTarget=j=>needs[j]===needs[seed];
  return {sign:'assignment',predictions:{
    direct:[seed],
    equivalent:extend(seed,neighbors,i=>equal(i)&&sameTarget(i)),
    filtered:extend(seed,neighbors,equal,sameTarget),
    flood:extend(seed,neighbors,equal),
  }};
}
export const success=(goal,values)=>goal.every((v,i)=>v===null||values[i]===v);
function assigned(state,op,mask){
  const values=state.values.slice();
  for(const j of mask)values[j]=op.value;
  return {active:op.value,values};
}
function applyTask(spec,state,variable,value,form,path){
  const {neighbors,needs}=spec;
  if(state.active!==value)path.push({select:value});
  const op=influences(neighbors,state.values,needs,variable);
  const mask=op.predictions[form];
  const step={variable,value,mask};
  path.push(step);
  return assigned(state,step,mask);
}
// Group changes which demand one setting. Consider the orders in which
// to make these changes. Already connected recipients can lower the
// cost. Reject actions that undo a completed group in this search.
function schedule(spec,start,form,stats,limit,cache=new Map()){
  const {needs,alphabet}=spec;
  function visit(q){
    if(success(needs,q.values))return [];
    const key=q.active+'/'+q.values.join();
    if(cache.has(key))return cache.get(key);
    if(stats.states>=limit){stats.cut=true;return}
    stats.states++;
    cache.set(key,undefined);
    const tasks=new Set(needs.filter((v,i)=>v!=null&&v!==q.values[i]));
    let best;
    for(const v of tasks){
      if(!alphabet.includes(v))continue;
      const prefix=[];
      let z=q;
      for(const [i,k]of needs.entries()){
        if(v!==k||z.values[i]===k)continue;
        const next=applyTask(spec,z,i,k,form,prefix);
        if(next.values.some((x,j)=>x!==needs[j]&&z.values[j]===needs[j])){z=undefined;break}
        z=next;
      }
      if(!z||best&&prefix.length>=best.length)continue;
      const tail=visit(z);
      if(tail&&(!best||prefix.length+tail.length<best.length))best=prefix.concat(tail);
    }
    cache.set(key,best);
    return best;
  }
  return visit(start);
}
function bridges(spec,state,form){
  const result=[];
  const {needs,neighbors,alphabet}=spec;
  if(form!=='filtered')return result;
  for(const [i,group]of neighbors.entries()){
    if(needs[i]==null||group.length<2)continue;
    const colors=new Set(group.map(j=>state.values[j]));
    for(const hue of colors){
      if(hue===state.values[i]||hue===needs[i]||!alphabet.includes(hue))continue;
      const parts=new Map();
      for(const j of group){
        if(state.values[j]!==hue||needs[j]==null||needs[j]===hue)continue;
        const k=needs[j];
        if(!parts.has(k))parts.set(k,new Set());
        parts.get(k).add(influences(neighbors,state.values,needs,j).predictions[form].join());
      }
      const linked=[...parts.values()].reduce((n,s)=>n+s.size-1,0);
      if(linked>0)result.push({variable:i,value:hue,linked});
    }
  }
  return result.sort((a,b)=>b.linked-a.linked);
}
export function assign(spec,state,history,options={}){
  const {needs,neighbors}=spec;
  if(!needs.length||needs.length!==state.values.length||success(needs,state.values))return;
  const applicable=history.forms.get('assignment');
  const forms=options.noSpread?['direct']:applicable?.length?applicable:['direct','equivalent','filtered','flood'];
  const stats={states:0,cut:false,detours:0};
  const limit=options.limit??1536;
  let best;
  function attempt(s,form,prefix,borrowed){
    const path=schedule(spec,s,form,stats,limit);
    if(!path)return;
    const full=prefix.concat(path);
    if(!best||full.length<best.path.length)best={form,path:full,borrowed};
  }
  // Identical predictions for the current state may differ later.
  // Resolve this on the first discriminating observation.
  for(const form of forms)attempt(state,form,[],[]);
  if(!options.noBridge&&best){
    for(const form of forms){
      if(form!=='filtered')continue;
      for(const edge of bridges(spec,state,form).slice(0,8)){
        const prefix=[],z=applyTask(spec,state,edge.variable,edge.value,form,prefix);
        if(prefix.length>=best.path.length)continue;
        stats.detours++;
        attempt(z,form,prefix,[edge]);
      }
    }
  }
  if(!best&&options.relayTrials&&forms.length===1&&forms[0]==='flood'&&!options.noBridge){
    const staging=separate(spec,state,(s,i,v,path)=>applyTask(spec,s,i,v,'flood',path),success);
    if(staging.path){
      const {path,...test}=staging;
      best={form:'flood',path,borrowed:[],staging:test};
    }
  }
  if(!best)return;
  let audit;
  if(options.relayTrials&&forms.includes('filtered')&&!options.noBridge){
    const trial={states:0,cut:false},cache=new Map();
    const finish=q=>schedule(spec,q,'filtered',trial,options.relayBudget??6000,cache);
    const direct=finish(state);
    if(direct){
      const old=best.path.length;
      const {best:path,selected,attempts,visits,limited}=prepare(spec,state,best.path,{
        apply:(s,i,v,path)=>applyTask(spec,s,i,v,'filtered',path),finish,
        targets:s=>bridges(spec,s,'filtered')
      },options.preparations);
      const conditional=!!selected&&forms.length>1;
      const proposal=selected?{form:'filtered',path,borrowed:selected}:best;
      const proof=proposal.form==='filtered'?assess(spec,state,proposal.form,path,influences,extend):undefined;
      if(proof?.missing.length)throw Error('Inconsistent propagation');
      // Until other mechanisms have been excluded, keep the previously
      // qualified proposal in control. The new branch is only a forecast.
      if(!conditional||options.speculative)best=proposal;
      audit={direct:direct.length,prior:old,price:best.path.length,conditional,
        ...conditional&&{forecast:path},visits,attempts,limited,
        schedule:trial,proof};
    }
  }
  const first=best.path[0],next=first.select!=null?{...state,active:first.select}:assigned(state,first,first.mask);
  const op=first.select==null?influences(neighbors,state.values,needs,first.variable):undefined;
  return {...best,next,op,forms,stats,...audit&&{conduits:audit},done:success(needs,next.values)};
}
// An intervention can supply several units of each attribute. Two
// hypotheses survive until an overflow distinguishes them. Carrying a
// value beyond capacity may wrap or stop at capacity.
export function increment(before,amount,capacity,law){
  if(law!=='cycle'&&law!=='clip')throw Error('Unknown successor');
  return before.map((v,i)=>changeAmount(v,amount[i],capacity[i],law));
}
// Use a binary elimination whenever possible. With other capacities,
// retain only the shortest prefix for a given state and available suffix.
// Both operations commute and every column is available once. Only plan
// with the controls which are currently visible.
export function fillPlan(before,capacity,columns,law,limit=4096){
  const valid=v=>Number.isSafeInteger(v)&&v>=0;
  if(!before.length||before.length!==capacity.length||
      before.some((x,i)=>!valid(x)||!valid(capacity[i])||x>capacity[i])||
      columns.some(t=>t.length!==before.length||!t.every(valid)))return;
  const goal=capacity.join();
  if(before.join()===goal)return {path:[],states:1,exhaustive:true};
  if(law==='cycle'&&capacity.every(k=>k===1)&&columns.length<=64){
    const masks=columns.map(v=>v.flatMap((n,i)=>n%2?[i]:[]));
    const system=togglePlan(masks,before.map(k=>1-k));
    if(system)return {path:system.path,rank:system.rank,exhaustive:system.exhaustive};
    return;
  }
  let active=new Map([[before.join(),{values:before,path:[]}]]),states=0;
  for(const [i,column] of columns.entries()){
    const next=new Map(active);
    for(const {values,path} of active.values()){
      if(++states>limit)return;
      const after=increment(values,column,capacity,law),k=after.join();
      if(!next.has(k)||next.get(k).path.length>path.length+1)
        next.set(k,{values:after,path:path.concat(i)});
    }
    active=next;
  }
  const q=active.get(goal);
  if(q)return {path:q.path,states,exhaustive:true};
}
