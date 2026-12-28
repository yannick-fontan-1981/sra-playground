// Offline program for one-use symbols with competing readings. Maintain
// a live set of explanations over the recorded prefix. A separate lab
// tests the alternatives and never supplies the surviving law to a plan.
import assert from 'node:assert/strict';
import {read,evidence,digest} from './harness.mjs';
import {scan,contains} from '../../src/gsa/factors/scene.mjs';
import {combine} from '../../src/gsa/factors/inventory.mjs';
import {fillPlan,increment} from '../../src/gsa/factors/interventions.mjs';
import {Quantity,externalScale} from '../../src/gsa/factors/quantity.mjs';

const id=h=>[h.channel,h.law,h.single?'sign':'count'].join('/');
const same=(a,b)=>a!=null&&b!=null&&a.join()===b.join();
const press=(q,s,h,i)=>i==null?s.values:increment(s.values,h.amounts[i],q.capacity,h.law);
const parse=(q,s,c)=>c[0]===6?s.active.find(i=>contains(q.controls[i].box,c.slice(1))):undefined;
function solution(q,values,active,h){
  const result=fillPlan(values,q.capacity,active.map(j=>h.amounts[j]),h.law);
  if(!result)return null;
  const path=result.path.map(j=>active[j]);
  let shadow=values;
  const future=path.map(i=>shadow=increment(shadow,h.amounts[i],q.capacity,h.law));
  assert(same(shadow,q.capacity));
  return {path,future,exhaustive:result.exhaustive};
}
function delta(a,b,command){
  const indices=[];
  for(const [y,line]of a.rows.entries())for(const [x,t]of line.entries())if(t!==b.rows[y][x])indices.push([x,y]);
  return {old:a,next:b,edits:{indices},command:{d:command[0],p:command.slice(1)}};
}
export function inventoryReader(frame){
  const e={};
  const scene=scan(frame);
  combine(e,scene,[],{consensus:true,reinterpret:true});
  assert.equal(e.inventories.length,1);
  return e.inventories[0];
}
export function choices(q,s,bank,meter){
  return [null,...s.active].map(i=>{
    const active=s.active.filter(k=>k!==i);
    const predictions=bank.map(h=>{
      const values=press(q,s,h,i);
      const tail=solution(q,values,active,h);
      const terminal=same(q.capacity,values);
      const within=meter&&tail?tail.path.length+Number(i!=null)<=meter.remaining:undefined;
      return {id:id(h),values,terminal,tail,within};
    });
    return {i,active,predictions,
      split:new Set(predictions.map(p=>p.values.join())).size,
      lost:predictions.filter(t=>!t.tail||t.within===false).length};
  });
}
// The independent controls are read only after the decision has been signed.
export function labReview(q,row){
  const sameInput=row.pairs.map(({i})=>{
    const halves=row.rows.filter(t=>t.kind==='half'&&t.i===i);
    assert.equal(halves.length,2);
    return halves[0].to===halves[1].to;
  });
  let excluded=0;
  let bank=[...q.original];
  for(const step of row.rows){
    for(const h of q.original)assert.deepEqual(press(q,{values:step.before},h,step.i),step.forecasts[id(h)]);
    if(!step.observed||step.restored){excluded++;continue}
    bank=bank.filter(h=>same(press(q,{values:step.before},h,step.i),step.observed));
  }
  assert.deepEqual(bank.map(id),row.all);
  const pair=row.rows.filter(t=>t.kind==='next').map(t=>[t.preceded,t.i,t.to])
    .concat(row.wins.map(t=>[t.i,t.j,t.to]));
  const order=pair.filter(([i,j])=>i<j).map(([i,j,p])=>pair.some(([a,b,v])=>a===j&&b===i&&v===p));
  assert.equal(order.length,q.controls.length*(q.controls.length-1)/2);
  const prior=bank.map(id);
  if(row.challenge){
    const {path,observed}=row.challenge;
    bank=bank.filter(h=>same(path.reduce((values,i)=>press(q,{values},h,i),q.first.values),observed));
    assert.deepEqual(bank.map(id),row.challenge.fits);
  }
  return {sameInput,order,excluded,prior,after:bank.map(id),probe:row.challenge?.path};
}
export function counters(code){
  let q,bank,memory,limit,lab,runtime;
  const meter=new Quantity();
  return {
    propose({before,local,law}){
      const scene=scan(before.frame);
      if(!local.length){
        q=inventoryReader(before.frame);bank=q.original;memory=[];limit=undefined;meter.clear();
      }
      const now=q.state(scene),c=before.command;
      assert(now.values);
      const detected=externalScale(meter,scene,q.slots.flat().concat(q.controls.map(t=>t.box)));
      const spent=q.first.active.length-now.active.length;
      const allowance=detected&&detected.seen===spent?{remaining:detected.remaining,capacity:detected.capacity}:
        limit==null?undefined:{capacity:limit,remaining:limit-spent};
      const features={now,capacity:q.capacity,models:bank.map(id),remembered:memory.slice(),allowance};
      if(!local.length)Object.assign(features,{controls:q.controls,variables:q.slots});
      const host=typeof c[0]==='string';
      runtime={scene,now,allowance,host};
      if(host){
        assert.equal(law.kind,c[0]);
        const pivot=c[0]==='reset'?local[0]:local.at(-1);
        return {facts:features,proposals:[{id:'host',expected:pivot.proposal.before},
          {id:'variables',expected:pivot.proposal.facts.now}]};
      }
      const i=parse(q,now,c)??null;
      assert.equal(law.kind,i==null?'background':'control',before.index+' '+i);
      const options=choices(q,now,bank,allowance),v=options.find(t=>t.i===i);
      runtime.i=i;runtime.v=v;
      const proposals=[{id:'elements',expected:v.active}];
      for(const p of v.predictions){
        proposals.push({id:'effect/'+p.id,expected:p.values},{id:'credit/'+p.id,expected:p.terminal});
        if(allowance&&i!=null)proposals.push({id:'exhausted/'+p.id,expected:!p.terminal&&allowance.remaining===1});
      }
      if(i==null)proposals.push({id:'quiet',expected:false});
      for(const [j,f]of before.alternatives.entries()){
        if(f.command[0]!==6)continue;
        const k=parse(q,now,f.command);
        for(const h of bank)proposals.push({id:'fork/'+j+'/'+id(h),expected:press(q,now,h,k)});
      }
      return {facts:{...features,i},options,proposals};
    },
    observe({before,after,local}){
      const {scene,now,allowance,host,i,v}=runtime;
      const frame=after.frame&&scan(after.frame);
      const measured=frame&&q.state(frame);
      if(host){
        meter.clear();
        return {returns:[{id:'host',actual:after.after},{id:'variables',actual:measured}],
          preserved:bank.map(id),evidence:memory.slice(),limit};
      }
      const returns=[{id:'elements',actual:measured?.active}];
      const over=after.state==='GAME_OVER';
      if(i==null)returns.push({id:'quiet',actual:after.changed});
      for(const p of v.predictions){
        returns.push({id:'effect/'+p.id,actual:measured?.values},{id:'credit/'+p.id,actual:after.credit});
        if(allowance&&i!=null)returns.push({id:'exhausted/'+p.id,actual:over});
      }
      for(const [j,f]of after.alternatives.entries()){
        if(f.command[0]!==6)continue;
        const values=f.credit?undefined:q.state(scan(f.frame)).values;
        for(const h of bank)returns.push({id:'fork/'+j+'/'+id(h),actual:values});
      }
      const old=bank.map(id),total=q.first.active.length;
      const rollback=measured&&now.active.length<measured.active.length&&same(measured.active,q.first.active);
      let judgement;
      if(measured&&!rollback&&i!=null){
        const kept=bank.filter(h=>same(press(q,now,h,i),measured.values));
        if(kept.length)bank=kept;
        if(old.length!==kept.length)memory.push(before.index);
        judgement=meter.observe(delta(scene,frame,before.command),before.before);
        if(over&&measured.active.length<now.active.length)limit=total-measured.active.length;
      }
      if(rollback)meter.clear();
      // Offline, after the last gesture only. Do not fold this bank into
      // the next level or use a terminal image as a measured quantity.
      let paired;
      if(after.credit){
        if(!lab){
          const v=read(evidence+'U148g-controls.json.gz');
          assert.equal(digest(v.results),v.proof);
          lab=v.results.find(r=>r.code===code);
        }
        const row=lab.levels[before.level-1];
        assert.equal(row.level,before.level);assert.deepEqual(q.first,row.first);
        paired=labReview(q,row);
      }
      return {returns,now:measured,kept:bank.map(id),eliminated:old.filter(k=>!bank.map(id).includes(k)),
        meter:judgement,estimate:meter.current,rollback,limit,paired};
    }
  };
}
