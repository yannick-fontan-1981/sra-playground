// A projection is a fresh autonomous run. A physical trajectory is
// measured after translating the public commands back to the native grid.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {project,projections} from '../hid/strategy-views.mjs';
import {check,matchSet,read,save,sum,digest,totals} from './harness.mjs';
import {response} from './robustness.mjs';
import {collect,joint} from './factored-results.mjs';
import {grade} from './terminal-receipts.mjs';
import {transferScore} from './transfer-score.mjs';

export async function physical(steps,view){
  const unit=project({send:async req=>({req,frame:[],availableActionIds:[]})},view);
  const actions=[];
  for(const {action,point} of steps){
    if(action==='reset'||action==='undo')actions.push([action,undefined,undefined]);
    else{
      const {req}=await unit.send({type:'action',actionId:action,data:point});
      actions.push([req.actionId,req.data?.x,req.data?.y]);
    }
  }
  return digest(actions);
}

export async function validate(arm,base,view,receipts){
  const {rows,manifest,proof,summary}=arm;
  assert(projections.includes(view));
  assert.deepEqual(manifest,{...base.manifest,view});
  const native=new Map(base.rows.map(r=>[r.code,r]));
  const runs=[];
  assert.equal(receipts.length,rows.length);
  for(const [i,r] of rows.entries()){
    check(r);
    const z=receipts[i];
    for(const k of ['code','hash','audit','won','finished'])assert.equal(z[k],r[k]);
    for(const k of ['view','source','fingerprint','policy'])assert.equal(r[k],manifest[k]);
    for(const k of ['memoryDigest','seed','levels'])assert.equal(r[k],native.get(r.code)[k]);
    assert.equal(r.physical,await physical(r.steps,view));
    let count=0;
    assert.deepEqual(r.reached,r.cost.slice(0,r.won).map(x=>count+=x));
    runs.push({code:r.code,view,hash:r.hash,count:r.steps.length,physical:r.physical,
      reached:r.reached,won:r.won,state:r.state,policy:r.policy});
  }
  for(const [k,v] of Object.entries(totals(rows)))assert.equal(summary[k],v);
  const records=rows.length,steps=summary.gestures;
  assert.deepEqual(proof,[digest({runs,records,distinct:records,steps,executed:steps})]);
}

function pack(root,bases,view){
  const folders=bases.map(({manifest:{policy}})=>
    join(root+'-'+policy.replace(/^counted-/,'')+'-'+view,view,policy));
  const result=joint(folders.map(collect),{crossed:false});
  const proof=result.arms.map((a,i)=>a.rows.map(r=>grade(r,read(join(folders[i],r.code+'.json.gz')))));
  return {view,result,proof};
}

export function compareViews(frames,bases,views=projections){
  assert.deepEqual(frames.map(t=>t.view).sort(),views.slice().sort());
  assert(views.length&&new Set(views).size===views.length);
  const cases=frames[0].result.arms[0].rows.map(t=>t.code);
  assert(cases.length);
  const selected=bases.map(a=>matchSet(a.rows.filter(t=>cases.includes(t.code)),cases));
  const pairs=Object.fromEntries(cases.map(code=>[code,[]]));
  const details=frames.map(({view,result:{arms}})=>{
    assert.equal(arms.length,2);
    const [old,next]=arms.map(t=>matchSet(t.rows,cases));
    const before=new Map(old.map(t=>[t.code,t]));
    for(const r of next){
      const prior=before.get(r.code);
      assert.equal(prior.opening,r.opening);
      pairs[r.code].push([prior.won,r.won]);
    }
    const counts=arms.map(({rows},i)=>{
      const {paths,missing,extra,losses}=response(rows,selected[i]);
      const {finished,won,gestures}=totals(rows);
      return {finished,won,gestures,samePathAsNative:paths,missing,extra,losses};
    });
    const {wins,losses,improved,degraded}=response(next,old);
    return {view,before:counts[0],after:counts[1],wins,losses,improved,degraded};
  });
  const byTitle=selected[1].map(t=>{
    const native=selected.map(rows=>rows.find(r=>r.code===t.code).won);
    const levels=pairs[t.code];
    const completed=[0,1].map(i=>levels.filter(pair=>pair[i]===t.levels).length);
    return {code:t.code,native,available:t.levels,completed,levels};
  });
  const ids=rows=>rows.map(t=>t.code);
  const summary=key=>Object.fromEntries(['finished','won','gestures','samePathAsNative','missing','extra']
    .map(k=>[k,sum(details,t=>t[key][k])]));
  const losses=details.filter(t=>t.degraded.length).map(t=>[t.view,t.degraded]);
  return {cases:cases.length,views:frames.length,observations:frames.length*cases.length,
    before:summary('before'),after:summary('after'),losses,
    robust:ids(byTitle.filter(t=>t.completed[1]===frames.length)),
    robustGains:ids(byTitle.filter(t=>t.native[0]<t.available&&t.native[1]===t.available&&
      t.completed[1]===frames.length)),details,byTitle};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [replica,student,archive,output,root,list]=process.argv.slice(2);
  const bases=[];
  for(const path of [replica,student]){
    const data=read(path);
    await transferScore(data);
    bases.push(data.arms[1]);
  }
  for(const k of ['source','fingerprint','node'])assert.equal(bases[0].manifest[k],bases[1].manifest[k]);
  const views=list?list.split(','):projections;
  assert(views.every(v=>projections.includes(v)));
  const frames=root&&root!=='-'?views.map(v=>pack(root,bases,v)):read(archive);
  for(const {view,result,proof} of frames){
    for(const [i,a] of result.arms.entries())await validate(a,bases[i],view,proof[i]);
  }
  const {details,byTitle,...summary}=compareViews(frames,bases,views);
  if(root&&root!=='-')save(archive,frames);
  if(output)save(output,{source:bases[1].manifest.source,policies:bases.map(t=>t.manifest.policy),...summary,details,byTitle});
  console.log(summary);
  if(summary.losses.length)process.exitCode=1;
}
