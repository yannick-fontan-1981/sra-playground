// Controlled tests of one capability, not additions to the native score.
// The proposer receives a rendered frame, the click menu and a remaining
// budget. Campaigns do not share scenes, expected fields or actions.
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {scan,contains} from '../../src/gsa/factors/scene.mjs';
import {offer,reflect} from '../../src/gsa/factors/insets.mjs';
import {read,save,evidence,digest} from './harness.mjs';

const series={
  local:(dx,dy)=>!dx&&!dy,
  adjacent:(dx,dy)=>dx+dy<=1,
  distant:(dx,dy)=>dx+dy===1,
  strip:(dx,dy)=>dx<=1&&!dy,
  diagonal:(dx,dy)=>dx===dy&&dx<2,
  square:(dx,dy)=>Math.max(dx,dy)<2
};
const reserve={
  cross:(dx,dy)=>!dx||!dy,
  hollow:(dx,dy)=>Math.max(dx,dy)===1,
  second:(dx,dy)=>dx+dy===2,
  bounded:(dx,dy)=>dx+dy<=2,
  oblique:(dx,dy)=>dx===dy,
  remote:(dx,dy)=>dx===1&&!dy
};
const goals={
  constant:()=>0,
  repeat:(x,y)=>(x+y)%2,
  bands:(x,y)=>Math.floor(x/2)%2,
  cycle:(x,y)=>(x+2*y)%3
};
const range=n=>Array.from({length:n},(_,i)=>i);
function field(w,h,tones,time){
  const u=2+time%2,step=u+1;
  const id=(x,y)=>Math.floor(y/step)*w+Math.floor(x/step);
  return {
    address:([x,y])=>x%step&&y%step?id(x,y):null,
    visible:v=>scan(range(h*step+1).map(y=>range(w*step+1).map(x=>x%step&&y%step?tones[v[id(x,y)]]:12)))
  };
}
export function exercise({group='design',law,goal,trial},options){
  const hit=(group==='design'?series:reserve)[law];
  const colors=goal==='cycle'?3:2;
  const [w,h]=trial%2?[8,10]:[9,9];
  const point=i=>[i%w,Math.floor(i/w)];
  const values=range(w*h).map(i=>goals[goal](...point(i)));
  const {address,visible}=field(w,h,trial%2?[14,3,6]:[8,2,5],trial);
  const mutate=(q,k)=>{
    const [x,y]=point(k);
    return q.map((t,i)=>hit(Math.abs(i%w-x),Math.abs(Math.floor(i/w)-y))?(t+1)%colors:t);
  };
  const edits=[[4*w+4],[w+1,6*w+4],[0,w+3,5*w+6],[0,w-1,w*h-1]][trial];
  let v=edits.reduce(mutate,values);
  const solved=()=>values.every((a,i)=>a===v[i]);
  const path=[],predicted=[],costs=[],revised=[],observations=[],seen=new Map();
  const e={transmitted:{}};
  const outcome=why=>({group,law,goal,trial,why,path,predicted,costs,revised,observations});
  if(solved())return outcome('unchanged');
  for(let left=16;left;left--){
    const s=visible(v),plans=[];
    if(!seen.has(v.join()))seen.set(v.join(),new Map());
    e.tried=seen.get(v.join());
    offer(s,[6],options,e,plans,left);
    const plan=plans.filter(p=>p.reconcile?.issue).sort((a,b)=>b.utility-a.utility)[0];
    if(!plan)return outcome('abstain');
    const {proof}=plan.reconcile;
    const p=plan.command.p,i=address(p);
    assert(i!=null&&contains(proof.sites[proof.index],p));
    const stamp='6@'+p.join();
    e.tried.set(stamp,(e.tried.get(stamp)??0)+1);
    path.push(i);
    const next=mutate(v,i);
    const edited=next.flatMap((x,j)=>x!==v[j]?[j]:[]);
    const expected=proof.scope.map(j=>address(proof.sites[j].slice(0,2))).sort((a,b)=>a-b);
    predicted.push(edited.join()===expected.join());
    costs.push(proof.path.length);
    revised.push(!!proof.revision);
    observations.push(digest(v));
    v=next;
    const credit=solved();
    reflect(e,{plan},visible(v),credit,path.length,options.scopeRevision);
    if(credit)return outcome('restored');
  }
  return outcome('budget');
}
export function scenarios(group){
  return Object.keys(group==='design'?series:reserve).flatMap(law=>
    Object.keys(goals).flatMap(goal=>range(4).map(trial=>({group,law,goal,trial}))));
}
export function aggregate(runs){
  return {total:runs.length,unchanged:runs.filter(t=>t.why==='unchanged').length,
    restored:runs.filter(t=>t.why==='restored').length,abstained:runs.filter(t=>t.why==='abstain').length,
    revised:runs.filter(t=>t.revised.some(Boolean)).length,steps:runs.flatMap(t=>t.path).length,
    exact:runs.flatMap(t=>t.predicted).filter(Boolean).length};
}
if(import.meta.main){
  const [op,policy,group,tag]=process.argv.slice(2);
  assert(['reserve','design'].includes(group));
  const options=configuration(policy);
  const runs=scenarios(group).map(t=>exercise(t,options));
  const out={policy,group,runs};
  const path=evidence+tag+'-pattern.json.gz';
  if(op==='--write')save(path,out);
  else if(op==='--check')assert.deepEqual(read(path),out);
  console.log(aggregate(runs));
  if(group==='design')for(const [k,a] of Object.entries(Object.groupBy(runs,t=>t.goal)))console.log(k,aggregate(a));
}
