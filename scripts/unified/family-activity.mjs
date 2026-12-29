// Never return an individual outcome, address list, game subset or
// per-program count. Only complete-panel totals are public.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {read,selected,matchSet} from './harness.mjs';

const hash=data=>createHash('sha256').update(JSON.stringify(data)).digest('hex');
const safe=x=>Number.isSafeInteger(x)&&x>=0;
const unique=a=>[...new Set(a)];
export function meterTotals({functions,pairs},packets,expected){
  assert(safe(expected)&&expected>1&&packets.length===expected);
  assert(functions.length&&unique(functions).length===functions.length&&pairs.length);
  const counts=Array(functions.length).fill(0),schema=hash(functions);
  const pair=t=>[t.M.slot,t.P.slot];
  const stats=pairs.map(()=>({together:0,decision:0,receipt:0,split:0,sameGame:false}));
  const decision=new Set(),receipt=new Set(),loaded=new Set();
  const initial=t=>Number(t.id.slice(1))<=207;
  const frequency=Array(functions.length).fill(0);
  for(const t of pairs)for(const k of pair(t))frequency[k]++;
  let actions=0,active=0,paired=0;
  const stepsWith={initial:0,distinct:0,before:0,dedicated:0};
  const hasSides=t=>frequency[t.M.slot]===1&&frequency[t.P.slot]===1;
  const slots=arr=>{
    assert(Array.isArray(arr)&&arr.every(i=>safe(i)&&i<counts.length));
    assert.equal(arr.length,new Set(arr).size);
    return new Set(arr);
  };
  for(const t of pairs)assert(pair(t).every(v=>safe(v)&&v<counts.length));
  for(const {measurement,steps}of packets){
    const {totals,windows,tail,schema:id}=measurement;
    assert.equal(id,schema);
    const opened=slots(measurement.loaded);
    for(const k of opened)loaded.add(k);
    assert(safe(steps)&&totals.length===counts.length&&totals.every(safe));
    const seen=Array(counts.length).fill(0);
    let n=0;
    for(const [pre,post,freq]of windows){
      assert(safe(freq)&&freq);
      const a=slots(pre),b=slots(post);
      for(const j of a){decision.add(j);seen[j]+=freq}
      for(const j of b){receipt.add(j);seen[j]+=freq}
      n+=freq;
      if(a.size+b.size)active+=freq;
      let any=false,atLeast=false,different=false,before=false,dedicated=false;
      for(const [i,t]of pairs.entries()){
        const [m,p]=pair(t);
        if(!(a.has(m)||b.has(m))||!(a.has(p)||b.has(p)))continue;
        const u=stats[i];u.together+=freq;any=true;
        if(initial(t)){
          atLeast=true;
          if(m!==p){
            different=true;
            if(a.has(m)&&a.has(p))before=true;
            if(hasSides(t))dedicated=true;
          }
        }
        if(a.has(m)&&a.has(p))u.decision+=freq;
        if(b.has(m)&&b.has(p))u.receipt+=freq;
        if(a.has(m)&&b.has(p)||a.has(p)&&b.has(m))u.split+=freq;
      }
      if(any)paired+=freq;
      if(atLeast)stepsWith.initial+=freq;
      if(different)stepsWith.distinct+=freq;
      if(before)stepsWith.before+=freq;
      if(dedicated)stepsWith.dedicated+=freq;
    }
    assert.equal(n,steps);actions+=n;
    for(const j of slots(tail))seen[j]++;
    for(const [j,k]of totals.entries()){
      assert(safe(k)&&k>=seen[j]&&!!k===!!seen[j]);
      if(k)assert(opened.has(j));
      counts[j]+=k;
    }
    for(const [i,t]of pairs.entries())if(pair(t).every(j=>totals[j]>0))stats[i].sameGame=true;
  }
  function summary(filter){
    const included=pairs.map((t,i)=>({t,i})).filter(({t})=>filter(t));
    const indices=unique(included.flatMap(({t})=>pair(t)));
    function total(f){return included.filter(({t,i})=>f(t.M.slot,t.P.slot,stats[i])).length}
    return {pairs:included.length,functions:indices.length,loaded:indices.filter(k=>loaded.has(k)).length,
      invoked:indices.filter(k=>counts[k]>0).length,pre:indices.filter(k=>decision.has(k)).length,
      post:indices.filter(k=>receipt.has(k)).length,
      model:total(m=>counts[m]>0),principle:total((m,p)=>counts[p]>0),
      both:total((m,p)=>counts[m]&&counts[p]),sameGame:total((m,p,t)=>t.sameGame),
      together:total((m,p,t)=>t.together),decision:total((m,p,t)=>t.decision),
      receipt:total((m,p,t)=>t.receipt),split:total((m,p,t)=>t.split),
      sameAddress:total((m,p)=>m===p),
      twoAddressesTogether:total((m,p,t)=>m!==p&&t.together>0),
      twoAddressesDecision:total((m,p,t)=>m!==p&&t.decision>0),
      unshared:total((m,p)=>frequency[m]===1&&frequency[p]===1),
      unsharedTogether:total((m,p,t)=>frequency[m]===1&&frequency[p]===1&&t.together)};
  }
  const axes=unique(pairs.flatMap(t=>t.M.axes.concat(t.P.axes))).sort();
  const byAxis=Object.fromEntries(axes.map(k=>[k,summary(t=>initial(t)&&t.M.axes.includes(k)&&t.P.axes.includes(k))]));
  // Some model questions have no principle counterpart and conversely.
  // Keep their denominators separate from the intersection in byAxis.
  function axisSide(k,s){
    const addresses=pairs.filter(t=>initial(t)&&t[s].axes.includes(k)).map(t=>t[s].slot);
    return {contracts:addresses.length,called:addresses.filter(i=>counts[i]).length,
      before:addresses.filter(i=>decision.has(i)).length,after:addresses.filter(i=>receipt.has(i)).length,
      distinct:unique(addresses).length,distinctCalled:unique(addresses).filter(i=>counts[i]).length};
  }
  const sidesByAxis=Object.fromEntries(axes.map(k=>[k,{M:axisSide(k,'M'),P:axisSide(k,'P')}]));
  return {schema,stepsWith,sidesByAxis,definition:'calls only, no claim of semantic attribution or influence on the action',
    panel:expected,actions,active,paired,initial:summary(initial),extra:summary(t=>!initial(t)),byAxis};
}
export function wholePanel(folder,rows,bindings){
  matchSet(rows,selected.all);
  const samples=rows.map(t=>{
    const measurement=read(join(folder,t.code+'.json.gz')).receipt.unified.familyMeter;
    return {steps:t.steps.length,measurement};
  });
  return meterTotals(bindings,samples,selected.all.length);
}
