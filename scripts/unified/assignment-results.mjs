import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,digest,save,sum} from './harness.mjs';
import {replay} from './replay.mjs';
import {collect} from './factored-results.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {propose,observe,read as observeValues} from '../../src/gsa/factors/topology.mjs';
import {influences,success,different} from '../../src/gsa/factors/interventions.mjs';
import {matchCases} from '../../src/gsa/factors/cases.mjs';

const normal=x=>JSON.parse(JSON.stringify(x));
const equal=isDeepStrictEqual;
export function simulate(q,options={}){
  const {examples,queries,model,needs,alphabet,neighbors,roles,path,form}=q;
  assert.deepEqual(matchCases(examples,queries,{noOrder:options.noOrder,noAmount:options.noCardinality,
    quantities:['width','height','area','adjacency']}),model);
  assert(!model.conflicts&&q.forms.includes(form));
  assert.equal(needs.length,neighbors.length);
  assert.equal(needs.length,q.state.values.length);
  assert.equal(roles.length,needs.length);
  const z=normal(q.state);
  for(const [j,a]of path.entries()){
    if(a.select!=null){
      assert(alphabet.includes(a.select));
      assert.notEqual(a.select,z.active);
      z.active=a.select;
    }else{
      assert.equal(z.active,a.value);
      const affected=influences(neighbors,z.values,needs,a.variable).predictions[form];
      assert.deepEqual(affected,a.mask);
      assert.notEqual(z.values[a.variable],a.value);
      for(const i of affected)z.values[i]=a.value;
    }
    if(j===0)assert.deepEqual(z,q.next);
  }
  assert(path.length&&success(needs,z.values));
  assert.equal(success(needs,q.next.values),q.done);
  return z;
}
const counts=()=>({plans:0,estimates:0,exact:0,failures:0,terminal:0,claimed:0,
  selects:0,joint:0,credited:0,latent:0,bridges:0,extraSteps:0,cuts:0,
  tested:0,suppressed:0,executed:0,opening:0,longest:0});
export async function verify(row,decisions,options){
  const {hash,code,won}=row,totals=counts(),samples=[];
  if(!decisions.some(d=>d.modeling?.question?.assignment))return {hash,code,won,totals,samples};
  let level,e;
  const witnesses=new Map();
  const checked=await replay(row,(before,after,i,x)=>{
    if(level!==x.level){e={tried:new Map()};level=x.level}
    const d=decisions[i],q=d.modeling?.question?.assignment;
    if(!q)return;
    const credit=after.levelsCompleted!==before.levelsCompleted;
    const s=scan(before.frame),plans=[];
    propose(s,before.availableActionIds,options,e,plans);
    assert.equal(plans.length,1);
    const [plan]=plans;
    assert.equal(x.action,6);
    assert.deepEqual([x.point.x,x.point.y],plan.command.p);
    assert.deepEqual(q,normal(plan.assignment.proof));
    simulate(q,options);
    const n=credit?undefined:scan(after.frame);
    const result=observe(e,{plan},n,credit,d.after);
    assert.deepEqual(normal(result),d.modelReceipt.assignment);
    const now=n&&observeValues(n,plan.assignment.spec);
    const actual=now&&different(q.state.values,now.values);
    const correct=now?equal(now,q.next):null;
    const first=q.path[0];
    const point={i,level,credit,opening:i===0||row.steps[i-1].level!==level,
      form:q.form,size:q.path.length,value:first,expected:q.done,
      actual,correct,borrowed:q.borrowed,states:q.stats.states,cut:q.stats.cut,
      hidden:q.examples.filter(t=>t.implicit).length,terms:q.model.claim.left,
      alternatives:q.model.alternatives.length,kept:result.consequence?.kept};
    witnesses.set(i,{point,q});
    samples.push(point);
    totals.plans++;totals.terminal+=+credit;
    totals.claimed+=+q.done;totals.credited+=+(q.done&&credit);
    totals.cuts+=+q.stats.cut;
    if(now){totals.estimates++;totals.exact+=+correct;totals.failures+=+!correct}
    if(first.select!=null)totals.selects++;
    else{
      totals.joint+=+(first.mask.length>1);
      if(first.value!==q.needs[first.variable])totals.extraSteps++;
      const a=result.consequence;
      if(a){totals.tested++;totals.suppressed+=a.tested.length-a.kept.length}
    }
    if(point.opening&&point.hidden)totals.latent++;
    totals.bridges+=+(q.borrowed.length>0);
  });
  // Replanning the remainder can keep, improve or invalidate a route.
  // Count only exact executed continuations ending on the promised move.
  for(const [i,{point,q}]of witnesses){
    let followed=true;
    for(const [k,op]of q.path.entries()){
      const w=witnesses.get(i+k),end=k===q.path.length-1;
      if(!w||w.point.level!==point.level||!equal(w.q.path[0],op)||
         (!end&&!w.point.correct)||end!==w.point.credit){followed=false;break}
    }
    point.followed=followed;
    if(followed){
      totals.executed++;
      totals.longest=Math.max(totals.longest,point.size);
      totals.opening+=+point.opening;
    }
  }
  return {hash,code,won,totals,samples,checked};
}
export function aggregate(rows){
  return {...Object.fromEntries(Object.keys(counts()).map(k=>[k,k==='longest'?
    Math.max(...rows.map(t=>t.totals[k])):sum(rows,t=>t.totals[k])])),
    replayed:sum(rows,t=>t.checked?.count??0),used:rows.filter(t=>t.samples.length).map(t=>t.code)};
}
export async function inspect(folder){
  const {manifest,proof,rows:source}=collect(folder);
  const options=configuration(manifest.policy.replace(/^counted-/,'')),rows=[];
  for(const row of source){
    const list=read(join(folder,row.code+'.json.gz')).receipt.unified.decisions;
    rows.push(await verify(row,list,options));
  }
  return {manifest,proof,summary:aggregate(rows),rows,hash:digest(rows)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [file,...folders]=process.argv.slice(2),show=folders[0]==='--show';
  const arms=show?read(file):[];
  if(!show)for(const name of folders)arms.push(await inspect(name));
  for(const arm of arms){
    assert.equal(digest(arm.rows),arm.hash);
    assert.deepEqual(aggregate(arm.rows),arm.summary);
    console.log(arm.manifest.policy,arm.manifest.view,arm.summary);
  }
  if(!show)save(file,arms);
}
