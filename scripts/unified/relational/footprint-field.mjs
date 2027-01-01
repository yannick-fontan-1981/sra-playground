// Four paid readings at most. Freeze one prospective judgement after
// each prefix. The examiner never returns the result of that judgement.
import assert from 'node:assert/strict';
import {sum,digest} from '../harness.mjs';
import {leased} from './sealed-room.mjs';
import {cases} from './continuity-domains.mjs';
import {field,charge,semantic,majority,universe} from './footprint-school.mjs';

export const strata={
  cargo:['loads'],barrier:['interlock'],roster:['dispatch'],
  individual:['loads','identity'],limited:['dispatch','saturated'],
  obscured:['dispatch','masked'],cosmetic:['dispatch','cosmetic'],
  suddenIdentity:['loads','shift'],suddenLimit:['dispatch','shift']
};
export const scenes=seed=>Object.entries(strata).flatMap(([group,[domain,mode]])=>
  cases([seed,domain],domain,mode).map(t=>({group,...t})));
export function editions(m){
  return {cold:[m.cold],A:[m.A],B:[m.B],
    shadow:[m.A,{withheld:true}],generic:[m.A,{generic:true}],open:[m.A,{anyDimension:true}],
    literal:[m.A,{literal:true}],
    absolute:[m.A,{absolute:true}],reflexOff:[m.A,{ignoreReview:true}],
    frozen:[m.A,{stubborn:true}],strict:[m.A,{strict:true}],first:[m.A,{first:true}],
    restart:[structuredClone(m.A)],backToCold:[structuredClone(m.cold)]};
}

async function measure(bundle,data,[memory,control={}]){
  const {result,performance}=await leased(bundle,{memory,control},async v=>{
    const records=[];
    for(const {query,systems}of data){
      const {result:initial}=await v.send({begin:query.publicView});
      const tests=[];
      let stopped=null;
      for(const offers of systems){
        const pick=(await v.send({menu:offers.map(t=>t.publicView)})).result;
        if(pick.stop){stopped=pick.stop;break}
        const {review,forecast}= (await v.send({signal:offers[pick.which].actual})).result;
        tests.push({pick,review,forecast});
      }
      const cost=(await v.send({release:true})).result;
      records.push({initial,tests,stopped,cost});
    }
    return records;
  });
  const {state,...time}=performance;
  assert.deepEqual(state,{});
  return {result,time};
}
export async function apply(memory,data){
  const groups={},bundle=field();
  for(const [arm,settings]of Object.entries(editions(memory)))
    groups[arm]=await measure(bundle,data,settings);
  return {groups,manifest:bundle.manifest};
}

const ratio=(a,b)=>b?a/b:0;
function initial(forms,memory,c){
  const f=memory.projection;
  return f?forms.filter(t=>(c.generic||f.test===t.test)&&(c.anyDimension||(c.literal?
    String(f.axes)===String(t.axes):f.axes.length===t.axes.length))):forms;
}
export const perspectives=r=>[r.initial,...r.tests.map(t=>t.forecast)];
function verify(v,task,[memory,control={}]){
  let forms=universe(),warm=initial(forms,memory,control),original=warm;
  const {query,systems}=task;
  const use=warm=>warm.length?warm:forms;
  let rejected=false;
  const vote=(f,t=query)=>semantic(f,t.publicView,control.absolute);
  const predictions=perspectives(v);
  assert(v.tests.length<=4);
  for(const [n,p]of predictions.entries()){
    const votes=use(warm).map(t=>vote(t)),cold=forms.map(t=>vote(t));
    const backed=majority(votes),fallback=majority(cold);
    const result=control.withheld?fallback:control.stubborn?
      majority(original.map(t=>vote(t))):control.strict&&new Set(votes).size>1?null:backed;
    assert.equal(p.plain,fallback);assert.equal(p.warm,backed);
    assert.equal(p.decision,result);assert.equal(p.action,result===null?null:result===query.publicView.old);
    assert.equal(p.rejected,rejected);
    assert.equal(p.available,forms.length);
    assert.equal(p.probes,n);charge(p.cost,n);
    const stage=v.tests[n];
    if(!stage)continue;
    const {pick,review}=stage;
    assert.equal(pick.available,use(warm).length);
    if(control.first)assert.equal(pick.which,0);
    const t=systems[n][pick.which];assert(t);
    const forecast=majority(use(warm).map(rule=>vote(rule,t)));
    assert.equal(pick.prediction,forecast===null?null:forecast===t.publicView.old);
    const ok=rule=>vote(rule,t)===null||vote(rule,t)===t.held;
    forms=forms.filter(ok);
    if(warm.length){
      warm=warm.filter(ok);rejected||=!warm.length;
    }
    assert.deepEqual(review,{live:forms.length,transferred:warm.length,rejected});
  }
  charge(v.cost,v.tests.length);
  if(v.tests.length<4)assert(!forms.length&&v.stopped==='failed-domain');
}
function result(t,r,n){
  const v=perspectives(r)[Math.min(n,r.tests.length)];
  const left=v.action===null;
  return {won:v.action===t.query.actual,failed:!left&&v.action!==t.query.actual,left,
    rejected:v.rejected,read:v.probes,cost:v.cost.spent.edges,decision:v.action};
}
export function tabulate(data,records,plain,n){
  let won=0,wrong=0,refused=0,revoked=0,read=0,prices=0,gained=0,lost=0,changed=0;
  for(const [j,t]of data.entries()){
    const p=result(t,records[j],n),cold=result(t,plain[j],n);
    won+=Number(p.won);wrong+=Number(p.failed);refused+=Number(p.left);
    revoked+=Number(p.rejected);read+=p.read;prices+=p.cost;
    gained+=Number(p.won&&!cold.won);lost+=Number(!p.won&&cold.won);
    changed+=Number(cold.decision!==p.decision);
  }
  return {n:data.length,won,wrong,refused,revoked,read,prices,gained,lost,changed};
}
const curve=(s,r,c)=>[0,1,2,3,4].map(n=>tabulate(s,r,c,n));
export function audit(data,exam,memory){
  const {groups,manifest}=exam;
  assert.deepEqual(manifest,field().manifest);
  assert.deepEqual(groups.A.result,groups.restart.result);
  assert.deepEqual(groups.cold.result,groups.backToCold.result);
  const result={};
  for(const [name,settings]of Object.entries(editions(memory))){
    const {result:items}=groups[name];
    assert.equal(data.length,items.length);
    for(const [i,r]of items.entries()){
      verify(r,data[i],settings);
      if(name==='shadow'){
        const active=groups.A.result[i];
        assert.deepEqual(r.cost,active.cost);
        assert.deepEqual(r.tests.map(t=>t.pick),active.tests.map(t=>t.pick));
        assert.deepEqual(perspectives(r).map(t=>t.cost),perspectives(active).map(t=>t.cost));
      }
    }
    const select=group=>list=>list.filter((_,j)=>data[j].group===group);
    const regions=Object.fromEntries(Object.keys(strata).map(k=>{
      const take=select(k);
      const series=curve(take(data),take(items),take(groups.cold.result));
      const threshold=series.findIndex((x,i)=>series.slice(i).every(t=>ratio(t.won,t.n)>=0.9));
      return [k,{series,threshold:threshold===-1?5:threshold}];
    }));
    const total=curve(data,items,groups.cold.result);
    result[name]={regions,total,peak:Math.max(...items.map(t=>t.cost.peak)),
      operations:sum(items,t=>t.cost.spent.edges),trace:digest(items)};
  }
  for(const [ordinary,opposite]of [['cargo','suddenIdentity'],['roster','suddenLimit']]){
    const split=k=>data.map((v,i)=>v.group===k?[v,i]:null).filter(Boolean);
    const a=split(ordinary),b=split(opposite);
    for(const [i,[u,j]]of a.entries()){
      const [w,k]=b[i];
      assert.deepEqual(u.query.publicView,w.query.publicView);
      assert.deepEqual(u.systems,w.systems);
      for(const v of Object.values(groups))assert.deepEqual(v.result[j],v.result[k]);
    }
  }
  return result;
}
