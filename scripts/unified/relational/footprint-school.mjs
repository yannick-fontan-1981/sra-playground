// Examiner of induction. A receipt is given for the elected action only.
// The independent check below uses consumable matches, not histograms.
import assert from 'node:assert/strict';
import {digest,sum} from '../harness.mjs';
import {leased,room} from './sealed-room.mjs';
import {lessons} from './continuity-domains.mjs';
import {freshProof,validateProof} from '../../../src/gsa/knowledge/common/evidence-footprint.mjs';
import {limits} from '../../../src/gsa/knowledge/common/bounded-enquiry.mjs';

export const schoolroom=()=>room('fit-footprint',
  ['bounded-enquiry','evidence-footprint','acquire-footprint']);
export const field=()=>room('apply-footprint',
  ['bounded-enquiry','evidence-footprint','prepared-contrast','carry-footprint']);

export function charge(cost,probes){
  assert(cost.peak<=32);
  for(const [k,n]of Object.entries(cost.spent))assert(n>=0&&n<=limits[k]);
  assert.equal(cost.spent.probes,probes);
  assert.equal(cost.spent.investigations,probes);
  return cost.spent.edges;
}
export function universe(){
  return [[],[0],[1],[0,1],[2],[0,2],[1,2],[0,1,2]].flatMap(axes=>
    ['same','includes','represented'].map(test=>({axes,test})));
}
export function semantic(form,v,absolute=false){
  const {axes,test}=form;
  function fields(t){
    const out=[];
    for(const part of t.parts)for(const p of part){
      const item=[];
      for(const i of axes){
        const chart=absolute?[0,1]:t.landmarks[i];
        if(!chart)return;
        const [a,b]=chart;
        if(a===b)return;
        item.push((p[i]-a)/(b-a));
      }
      out.push(item.join(','));
    }
    return out;
  }
  const left=fields(v.before),available=fields(v.now);
  if(!left||!available||!left.length)return null;
  for(const atom of left){
    const i=available.indexOf(atom);
    if(i<0)return false;
    if(test!=='represented')available.splice(i,1);
  }
  return test!=='same'||!available.length;
}
export function majority(v){
  const n=v.filter(t=>t===true).length;
  return v.includes(null)||2*n===v.length?null:2*n>v.length;
}
export const trials=[
  ['A','loads',{}],['B','interlock',{}],
  ['firstA','loads',{first:true}],['firstB','interlock',{first:true}]
];
export function validateSchool(seed,record){
  const memory={cold:freshProof()},summary={};
  assert.deepEqual(record.manifest,schoolroom().manifest);
  for(const [id,domain]of trials){
    const data=lessons([seed,domain],domain),t=record.courses[id];
    assert.equal(digest(data),t.fingerprint);
    assert.equal(t.out.length,data.length);
    let rules=universe(),unique=null,count=0,hit=0;
    const returned=new Set();
    for(const [j,{pool,test}]of data.entries()){
      const {choice,response}=t.out[j],e=pool[choice.which];
      assert(e);
      if(id.startsWith('first'))assert.equal(choice.which,0);
      const votes=rules.map(p=>semantic(p,e.publicView));
      const prediction=majority(votes);
      assert.equal(choice.prior,rules.length);
      assert.equal(choice.prediction,prediction===null?null:prediction===e.publicView.old);
      if(!test){
        rules=rules.filter((p,i)=>votes[i]===e.held||votes[i]===null);
        if(rules.length===1&&unique===null)unique=j+1;
      }else{
        returned.add(e.held);count++;hit+=Number(e.actual===choice.prediction);
      }
      assert.equal(response.remaining,rules.length);
      assert.deepEqual(response.law,rules.length===1?rules[0]:null);
      charge(response.cost,1);
    }
    const snapshot=validateProof(t.snapshot);
    if(rules.length===1&&returned.size===2&&hit===count)
      assert.deepEqual(snapshot,{version:1,projection:rules[0],confirmations:count});
    else assert.deepEqual(snapshot,freshProof());
    memory[id]=snapshot;
    summary[id]={unique,correct:hit,checks:count,remaining:rules.length,
      edges:sum(t.out,v=>v.response.cost.spent.edges),peak:Math.max(...t.out.map(v=>v.response.cost.peak)),
      bytes:Buffer.byteLength(JSON.stringify(snapshot))};
  }
  return {memory,summary};
}
export async function acquire(seed){
  const courses={},bundle=schoolroom();
  for(const [id,domain,control]of trials){
    const data=lessons([seed,domain],domain);
    const {result,performance}=await leased(bundle,{control},async v=>{
      const out=[];
      for(const {pool,test}of data){
        const choice=(await v.send({menu:pool.map(t=>t.publicView),test})).result;
        const response=(await v.send({signal:pool[choice.which].actual})).result;
        out.push({choice,response});
      }
      return out;
    });
    const {state:snapshot,...cost}=performance;
    courses[id]={fingerprint:digest(data),out:result,snapshot,cost};
  }
  const result={manifest:bundle.manifest,courses};
  validateSchool(seed,result);
  return result;
}
