import assert from 'node:assert/strict';
import {leased} from './sealed-room.mjs';
import {digest,sum} from '../harness.mjs';
import {emptyMemory,validateMemory} from '../../../src/gsa/knowledge/common/readable-effect.mjs';
import {survivors,answers} from './comparison-domain.mjs';
import {returnFor} from './observation-carriers.mjs';

// An instructed control and a permuted reading of learned terms. These
// transformations exist only in the examiner.
function knownWindow(){
  return {version:1,epochs:0,principle:{terms:[[2,1,1],[3,2,0]],
    expected:true,checks:0,correct:0},scopes:[]};
}
function permute(m){
  const t=structuredClone(m),order=[2,1,0,3];
  for(const a of [t.principle,...t.scopes.map(k=>k.law)].filter(Boolean))
    a.terms=a.terms.map(([i,j,c])=>[order[i],order[j],c]);
  return t;
}
const parent=t=>({...structuredClone(t),scopes:[]});
export function editions(s){
  return {cold:[s.S0],X:[s.X],Y:[s.Y],XY:[s.XY],YX:[s.YX],
    shadow:[s.XY,{withheld:true}],parent:[parent(s.XY)],children:[s.XY,{localOnly:true}],
    mixed:[permute(s.XY)],ordinary:[s.ordinary],explicit:[knownWindow()],
    revise:[s.XY,{revise:true}],corrected:[s.corrected],recovered:[s.recovered],
    information:[s.XY,{information:true}],informationCold:[s.S0,{information:true}],
    restoreEmpty:[emptyMemory()],restore:[structuredClone(s.XY)]};
}
export async function applyTasks(bundle,scenes,payload){
  const [memory,control={}]=payload;
  const initial=digest(validateMemory(memory));
  const {result,performance}=await leased(bundle,{memory,control},async reader=>{
    const out=[];
    for(const s of scenes){
      let v=await reader.send({task:s.g.input}),ms=v.ms;
      const offers=s.offers.map(list=>list.slice()),trail=[];
      while(v.result.reading!==null){
        const demand=v.result,index=demand.reading;
        assert(trail.length<4);
        const p=await reader.send({offer:{mode:s.mode,offers:offers[index]}});
        const {proposal,expected,bill}=p.result;
        const [row]=offers[index].splice(proposal.choice,1);
        const datum=returnFor(s,index,row);
        trail.push({index,choice:proposal.choice,preferred:proposal.preferred,route:proposal.route,
          expected,visible:datum!==null,observations:proposal.observations,rules:demand.rules,
          before:bill.spent,peak:bill.peak});
        v=await reader.send({signal:datum});ms+=p.ms+v.ms;
      }
      const t=await reader.send({transfer:s.g.transfer});
      assert.deepEqual(t.result.rules,v.result.rules);
      out.push({trail,answer:t.result,ms,applyMs:t.ms});
    }
    return out;
  });
  assert.equal(digest(memory),initial);
  return {initial,result,performance};
}
export function behavioral(group){
  return digest(group.result.map(({trail,answer})=>({trail,answer})));
}
export async function execute(bundle,states,scenes){
  const groups={};
  for(const [k,p]of Object.entries(editions(states))){
    const t=await applyTasks(bundle,scenes,p);
    groups[k]={...t,trace:behavioral(t)};
  }
  return groups;
}
const sort=a=>a.toSorted();
const known=(rules,pairs)=>Number(answers(rules,pairs).every(t=>t!==null));
function verify(s,effect,memory,control={}){
  const {g,g:{transfer},mode}=s;
  const observed=g.input.history.slice(),free=s.offers.map(a=>a.slice());
  const {answer,trail}=effect;
  const passed=[],success=[];
  let failed=false,visible=0,forecasts=0,rejections=0;
  const snapshot=()=>{
    const scope=survivors(observed);
    assert(scope.includes(g.hidden));
    passed.push(known(scope,transfer));
    success.push(Number(scope.length===1));
    return scope;
  };
  let active=snapshot();
  assert(trail.length<=4);
  for(const [i,t]of trail.entries()){
    assert.deepEqual(sort(t.rules),sort(active));
    assert.equal(t.before.probes,i);
    const sub=memory.scopes.find(t=>t.scheme===mode);
    const bound=failed&&control.revise?null:sub?.law??(control.localOnly?null:memory.principle);
    const values=free[t.index].map(v=>bound?bound.terms.every(([a,b,k])=>
      v[b]-v[a]>=k)===bound.expected:null);
    assert.deepEqual(t.observations,values);
    const recommended=Math.max(values.indexOf(true),0);
    assert.equal(t.preferred,recommended);
    assert.equal(t.choice,control.withheld?0:recommended);
    const [row]=free[t.index].splice(t.choice,1);
    const data=returnFor(s,t.index,row);
    assert.equal(t.visible,data!==null);
    assert.equal(t.expected,values[t.choice]);
    if(t.expected!==null){
      forecasts++;
      if(t.visible!==t.expected){failed=true;rejections++}
    }
    if(t.visible){
      visible++;
      observed.push({row:g.readable[t.index],visible:data});
    }
    active=snapshot();
  }
  assert.deepEqual(sort(answer.rules),sort(active));
  assert.equal(answer.cost.spent.probes,trail.length);
  assert(answer.cost.peak<=32);
  assert.deepEqual(answer.checks,answers(active,transfer));
  const open=answer.checks.filter(v=>v==null).length;
  for(let i=passed.length;i<=4;i++){passed.push(passed.at(-1));success.push(success.at(-1))}
  return {curve:passed,identified:success,paid:trail.length,visible,forecasts,rejections,
    taken:trail.filter(t=>t.choice!==0).length,rest:open,
    partial:Number(answer.interrupted),cost:answer.cost};
}
const levels=xs=>[0,1,2,3,4].map(j=>sum(xs,t=>t.curve[j]));
function stats(xs){
  const total=k=>sum(xs,t=>t[k]);
  const score=levels(xs);
  return {n:xs.length,score,final:score.at(-1),resolved:xs.length*16-total('rest'),
    identified:sum(xs,t=>t.identified[4]),paid:total('paid'),visible:total('visible'),
    spent:Object.fromEntries(Object.keys(xs[0].cost.spent).map(k=>[k,sum(xs,t=>t.cost.spent[k])])),
    forecasts:total('forecasts'),rejections:total('rejections'),switched:total('taken'),
    peak:Math.max(...xs.map(t=>t.cost.peak)),interrupted:total('partial'),
    dates:sum(xs,t=>t.curve.includes(1)?t.curve.indexOf(1):5)};
}
function changes(left,right){
  let plus=0,minus=0;
  for(const [i,r]of left.entries()){
    const delta=r.curve[4]-right[i].curve[4];
    if(delta>0)plus++;
    if(delta<0)minus++;
  }
  return {plus,minus};
}
export function analyze(scenes,groups,states){
  const menu=editions(states),data={};
  for(const [k,[m,control]]of Object.entries(menu)){
    const batch=groups[k];
    assert.equal(batch.initial,digest(m));
    assert.equal(batch.trace,behavioral(batch));
    assert.equal(batch.result.length,scenes.length);
    data[k]=batch.result.map((t,i)=>verify(scenes[i],t,m,control));
  }
  assert.equal(groups.cold.trace,groups.restoreEmpty.trace);
  assert.equal(groups.XY.trace,groups.restore.trace);
  let divergences=0,first=-1;
  for(const [i,a]of groups.XY.result.entries()){
    const b=groups.shadow.result[i],d=groups.cold.result[i];
    assert.deepEqual(b.answer.checks,d.answer.checks);
    assert.deepEqual(b.trail.map(t=>[t.index,t.choice]),d.trail.map(t=>[t.index,t.choice]));
    const at=a.trail.findIndex((t,j)=>t.choice!==b.trail[j]?.choice);
    if(at<0)continue;
    for(let j=0;j<=at;j++){
      const u=a.trail[j],v=b.trail[j];
      for(const f of ['index','rules','observations','preferred','before','peak'])
        assert.deepEqual(u[f],v[f]);
    }
    divergences++;
    if(first<0)first=i;
  }
  const keys=scenes.map(t=>t.mode+'-'+t.change);
  const by={};
  for(const group of new Set(keys)){
    const list=Object.fromEntries(Object.entries(data).map(([k,t])=>[k,t.filter((_,i)=>keys[i]===group)]));
    const conditions=Object.fromEntries(Object.entries(list).map(([k,xs])=>[k,stats(xs)]));
    const shifts=Object.fromEntries(Object.entries(list).map(([k,l])=>[k,changes(l,list.cold)]));
    by[group]={conditions,shifts,
      joint:conditions.XY.final-conditions.X.final-conditions.Y.final+conditions.cold.final,
      selection:conditions.information.final-conditions.XY.final-conditions.informationCold.final+
        conditions.cold.final};
  }
  return {first,divergences,by};
}
