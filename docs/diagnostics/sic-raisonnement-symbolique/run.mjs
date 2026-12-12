// Independent cold run. Neither planning nor comparison reads a solution path.
import {setup} from '../inner-voice/iv07/policy.mjs';
import {measure} from '../inner-voice/iv07/lab.mjs';
import {induce} from '../inner-voice/iv07/effect.mjs';
import {explore} from './projection.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const [output] = process.argv.slice(2);
assert.ok(output);
const {policy,obs}=setup('full');
let plan,at=0,credits=0,tries=0;
const projections=[];
const after=obs.after;
obs.after=(before,effect,previous,current)=>{
  after(before,effect,previous,current);
  if(effect.credit){credits++;plan=null;tries=0;}
};
const consider=policy.consider;
policy.consider=function(ordinary,offers,scene,h,o,rows,remaining) {
  const first=consider.call(policy,ordinary,offers,scene,h,o,rows,remaining);
  if(first)return first;
  const role=obs.learned;
  if(!credits||!role||!induce(role.proof)||tries>=10)return;
  const api=obs.offerSource(),n=obs.log.length;
  const actual=[role.agent,scene.actors.find(a=>a.ink!==role.agent)?.ink].map(ink=>scene.actors.find(a=>a.ink===ink)?.cell);
  const step=plan?.[n-at];
  if(!step||step.before.actors.join()!==actual.join()||step.before.selected!==scene.active.ink){
    at=n;tries++;
    const result=explore(scene,h,role,api.directions(role.agent).map(d=>d.axis),600);
    plan=result?.path;
    projections.push({n:n+1,source:role.n,count:result?.count,length:plan?.length,revision:!!step});
  }
  if(!plan)return;
  const pref=api.joint(plan.slice(n-at),[role.reference,o.observation_ref]);
  if(!pref){plan=null;return;}
  offers.push(pref);
  return pref;
};
const run=await measure(policy,obs,{credits:3,perLevel:240});
const report={credits:run.receipts.filter(t=>t.credit).map(t=>t.n),projections,
  tickets:run.receipts.map((t,i)=>({command:run.commands[i],transition:t.transition,credit:t.credit}))};
writeFileSync(output,JSON.stringify(report));
console.log(report.credits,report.projections);
