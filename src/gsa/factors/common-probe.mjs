// Plan on the common part of competing models. Ask for the effects of
// only the latent variable read by an operation. A product of unrelated
// roles is unnecessary when a gesture can read only one of them.
import {partitionBy} from './opportunity.mjs';

export const probeBounds=Object.freeze({models:16,fields:96,states:128,tests:4096,commands:16,horizon:10});
const known=x=>Number.isFinite(x)||typeof x==='boolean'||typeof x==='string';

// Derive the measuring instrument before acting. Only values on which
// live models disagree can distinguish them. A false shared premise is
// reported separately and cannot train that part of the model.
export function instrument(rows,{fields=probeBounds.fields}={}){
  if(!rows.length||rows.length>probeBounds.models)return {status:'unavailable'};
  const names=new Set();
  for(const row of rows){
    if(!row)return {status:'unavailable'};
    for(const k of Object.keys(row)){
      names.add(k);
      if(names.size>fields)return {status:'limited'};
    }
  }
  const different=[],shared=[],incomplete=[];
  for(const k of names){
    const column=rows.map(t=>t[k]);
    if(!column.every(known)){incomplete.push(k);continue}
    (new Set(column).size>1?different:shared).push(k);
  }
  const codes=rows.map(r=>JSON.stringify(different.map(k=>r[k])));
  const {groups,separation,worst}=partitionBy(codes);
  return {status:different.length?'contrast':'common',groups,separation,worst,
    different,shared,incomplete,rows};
}

export function answer(question,measured,{strict=false,required=[]}={}){
  if(!question?.rows||!measured)return {status:'missing'};
  const {rows,different,shared}=question;
  const invalid=shared.filter(k=>known(measured[k])&&measured[k]!==rows[0][k]);
  if(required.some(k=>!known(measured[k])||!shared.includes(k)&&!different.includes(k)))
    return {status:'missing',invalid};
  if(invalid.some(k=>strict||required.includes(k)))return {status:'premise',invalid};
  const used=different.filter(k=>known(measured[k]));
  if(!used.length)return {status:different.length?'missing':invalid.length?'premise':'common',invalid};
  const indices=rows.flatMap((row,i)=>used.every(k=>row[k]===measured[k])?[i]:[]);
  return {status:!indices.length?'outside':indices.length===rows.length?'open':'narrowed',
    invalid,used,indices,complete:used.length===different.length&&!invalid.length};
}

// Every expanded prefix must predict a single successor. Divergent
// steps are possible experiments, never assumed to have succeeded.
// A query can require a recovery allowance, or be rejected as unsafe.
export function commonProbe(start,{identify,actions,project,goal,allow=()=>true,worth=()=>1},
    {remaining,reserve=1,bounds=probeBounds}={}){
  if(!Number.isSafeInteger(remaining)||remaining<0||!Number.isSafeInteger(reserve)||reserve<0)
    throw Error('Missing public budget');
  for(const [k,n]of Object.entries(probeBounds))
    if(!Number.isSafeInteger(bounds[k])||bounds[k]<0||bounds[k]>n)throw Error('Invalid probe bound');
  const meter={expanded:0,tested:0,blocked:0,repeated:0,unseen:0,divided:0,limited:false};
  const walk=[{state:start,prefix:[]}],seen=new Set([identify(start)]);
  let best;
  search:for(const {state,prefix}of walk){
    const price=prefix.length+1;
    if(price>remaining)continue;
    if(best&&price>best.path.length+1&&price*best.value>=1)break;
    if(price>bounds.horizon||meter.expanded>=bounds.states){meter.limited=true;break}
    meter.expanded++;
    const controls=actions(state);
    if(controls.length>bounds.commands){meter.limited=true;break}
    for(const op of controls){
      if(!allow(state,op,prefix)){meter.blocked++;continue}
      const outcomes=[];
      for(const p of project(state,op)){
        if(meter.tested>=bounds.tests||outcomes.length>=bounds.models){meter.limited=true;break search}
        meter.tested++;
        outcomes.push(p);
      }
      if(!outcomes.length||outcomes.some(x=>!x||x.risk)){meter.blocked++;continue}
      const view=instrument(outcomes.map(t=>t.reading),bounds);
      if(view.status==='limited'){meter.limited=true;break search}
      if(!view.rows||view.incomplete.length){meter.unseen++;continue}
      const path=prefix.concat([op]),v=outcomes[0].state;
      const id=identify(v);
      if(outcomes.every(x=>identify(x.state)===id)){
        if(goal(v))return {status:'plan',path,meter};
        if(seen.has(id)){meter.repeated++;continue}
        if(walk.length>=bounds.states){meter.limited=true;continue}
        seen.add(id);walk.push({state:v,prefix:path});continue;
      }
      if(view.status!=='contrast'){meter.unseen++;continue}
      meter.divided++;
      if(price+reserve>remaining&&!outcomes.every(x=>goal(x.state)))continue;
      const benefit=worth(state,op,outcomes);
      if(!(benefit>=0&&benefit<=1))throw Error('Unbounded inquiry value');
      const value=view.separation*benefit/price;
      if(value>0&&(!best||value>best.value))
        best={status:'test',path,view,value};
    }
  }
  if(best)return {...best,meter};
  return {status:meter.limited?'limited':'open',meter};
}

// Split a set-valued field only at memberships where the predictions
// disagree. Preserve the shared remainder as a separately falsifiable
// premise. Never choose the partition using the actual observation.
export function memberships(rows,collections,{fields=probeBounds.fields}={}){
  const axes=[];
  let count=Object.keys(rows[0]??{}).length;
  const encode=x=>JSON.stringify(x);
  for(const name of collections){
    const lists=rows.map(r=>r[name]);
    if(!lists.every(a=>Array.isArray(a)&&a.every(known)))return;
    const sets=lists.map(a=>new Set(a));
    if(sets.some((s,i)=>s.size!==lists[i].length))return;
    const items=new Set(lists.flat().filter(x=>sets.some(s=>!s.has(x))));
    count+=items.size;
    if(count>fields)return;
    const entries=Array.from(items,x=>[x,encode([name,x])]);
    if(entries.some(([,k])=>rows.some(t=>k in t)))return;
    axes.push({name,entries,items});
  }
  function measure(row){
    const record={...row};
    for(const {name,entries,items}of axes){
      const list=row[name];
      if(!Array.isArray(list)||!list.every(known)||new Set(list).size!==list.length){
        delete record[name];continue;
      }
      const other=list.filter(x=>!items.has(x)).map(encode).sort();
      record[name]=encode(other);
      for(const [x,k]of entries)record[k]=list.includes(x);
    }
    return record;
  }
  return {measure,rows:rows.map(measure)};
}
