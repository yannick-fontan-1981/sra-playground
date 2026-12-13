// Re-expose existing IV-06 offers and the public grid. No new intervention.
import {laboratory} from '../iv06/lab.mjs';
import {regulator} from '../iv06/obligations.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const policy=regulator({info:true,cost:true,memory:true,write:true});
const prior=policy.consider, findings=[];
policy.needAlternatives=()=>true;
policy.consider=function(p,pool,scene,h,o,rows,remaining){
  const n=this.observer.history.length+1;
  const brief=q=>[q.ink,q.kind,q.target,q.steps.map(s=>s.action.action_ref.at(-1)).join(''),q.steps.at(-1).from];
  const record={n,actors:scene.actors,goals:scene.goals,plates:scene.plates,active:scene.active.ink,
    normal:brief(p),options:pool.map(brief),directions:h.directions,shape:h.shape,
    tiles:[...scene.tiles].filter(([,t])=>!t.uniform).map(([c,t])=>[c,t.pixels.map(x=>x.toString(16)).join(''),t.passable,t.object,t.gate])};
  findings.push(record);
  if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(findings));
  return prior.call(this,p,pool,scene,h,o,rows,remaining);
};
const r=await laboratory(policy);
const ref=JSON.parse(readFileSync(new URL('../iv06/exchange-full.json',import.meta.url)));
assert.equal(r.trace,ref.trace);
console.log('ICM',r.trace);
