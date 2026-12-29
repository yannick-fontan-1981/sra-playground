// Development controls only. Identify the first inequivalent public return,
// before attributing different end scores to a failure of perception.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {project,recognized} from '../hid/strategy-views.mjs';
import {read,digest,check,matchSet,sum,totals,save} from './harness.mjs';
import {pathFor,inspect} from './panel.mjs';
import {successes} from './admitted-games.mjs';
import {replay} from './replay.mjs';
import {scan,locus} from '../../src/gsa/factors/scene.mjs';
import {reference,inFrame} from '../../src/gsa/factors/reference-frame.mjs';

const count=(m,name)=>m[name]=(m[name]??0)+1;
const board=({frame,availableActionIds})=>({
  rows:frame,o:{available_action_refs:availableActionIds.map(i=>'ACTION'+i)},left:1
});
export function normalize(b,frame){
  const {rows,o}=inFrame(board(b),frame);
  const labels=new Map();
  return digest([o.available_action_refs.slice().sort(),rows.map(row=>row.map(ink=>{
    if(!labels.has(ink))labels.set(ink,labels.size);
    return labels.get(ink);
  }))]);
}
async function transform(b,view){
  return project({send:async()=>b},view).send({type:'load'});
}
export async function correspondence(b,view,locate=reference){
  const v=await transform(b,view);
  const natural=locate(scan(b.frame));
  const local=locate(scan(v.frame));
  return {natural,local,landmarks:natural&&local?'both':natural||local?'one':'none',
    aligned:normalize(b,natural)===normalize(v,local),opening:digest(v)};
}
export async function physical(row){
  const reverse=project({send:async req=>({req,frame:[],availableActionIds:[]})},row.view);
  return Promise.all(row.steps.map(async s=>{
    if(typeof s.action==='string')return [s.action,null,null];
    const {req}=await reverse.send({type:'action',actionId:s.action,data:s.point});
    return [req.actionId,req.data?.x??null,req.data?.y??null];
  }));
}
const request=s=>[s.action,s.point?.x??null,s.point?.y??null];
const type=d=>d===6?'address':d===5?'activate':typeof d==='string'?d:'motion';
const law=d=>d?.modeling?.question?.inference?.law??d?.modeling?.question?.relation??d?.strategy??'stop';
export function firstDifference(a,b,rows){
  if(!b)return 'stop';
  if(a[0]!==b[0])return type(a[0])===type(b[0])?'direction':'operation';
  if(a[0]!==6||a[1]===b[1]&&a[2]===b[2])return 'same';
  const s=scan(rows),u=locus(s,a.slice(1)),v=locus(s,b.slice(1));
  if(!u||!v)return 'unassigned';
  if(u.i===v.i)return 'inside';
  return u.kind===v.kind?'peer':u.shape===v.shape?'similar':'object';
}
export function cohort(root,view,policy){
  assert.equal(successes.length,60);
  assert(view==='native'||recognized(view));
  assert(/^counted-factored[a-z]+$/.test(policy));
  const folder=join(root,view,policy);
  const {manifest,summary,rows}=read(join(folder,'panel.json.gz'));
  assert.equal(manifest.view,view);assert.equal(manifest.policy,policy);
  matchSet(rows,successes);
  const proof=read(join(folder,'checked.json.gz'));
  matchSet(proof.runs,successes);
  assert.equal(proof.records,rows.length);assert.equal(proof.distinct,rows.length);
  assert.equal(proof.executed,sum(rows,r=>r.steps.length));assert.equal(proof.executed,proof.steps);
  for(const [key,val] of Object.entries(totals(rows)))assert.equal(summary[key],val);
  const checks=new Map(proof.runs.map(t=>[t.code,t]));
  for(const row of rows){
    check(row);const t=checks.get(row.code);
    assert.equal(row.source,manifest.source);assert.equal(row.fingerprint,manifest.fingerprint);
    for(const key of ['hash','view','policy','state','won'])assert.equal(t[key],row[key]);
    assert.equal(t.count,row.steps.length);
    assert.equal(row.view,view);assert.equal(row.policy,policy);
  }
  function decisions(r){
    assert(successes.includes(r.code));
    const raw=read(pathFor(root,policy,view,r.code));
    const checked=inspect(raw,manifest);
    assert.equal(checked.receipt,r.receipt);
    assert.equal(checked.hash,r.hash);
    assert.equal(checked.audit,r.audit);
    return raw.receipt.unified.decisions;
  }
  return {rows,checks,decisions,summary,manifest,receipt:digest([manifest,proof.runs.map(t=>[t.hash,t.physical,t.won])])};
}
export function comparison(a,b){
  matchSet(a,successes);matchSet(b,successes);
  const after=new Map(b.map(t=>[t.code,t]));
  const result={gained:0,lost:0,better:0,worse:0,added:0,dropped:0,common:0,before:0,after:0};
  for(const row of a){
    const next=after.get(row.code);
    assert.equal(row.seed,next.seed);assert.equal(row.levels,next.levels);
    if(row.view===next.view)assert.equal(row.opening,next.opening);
    const d=next.won-row.won;
    result.gained+=Math.max(0,d);result.lost+=Math.max(0,-d);
    result.better+=+(d>0);result.worse+=+(d<0);
    result.added+=+(!row.finished&&next.finished);result.dropped+=+(row.finished&&!next.finished);
    const prior=Math.min(row.won,next.won);
    result.common+=prior;
    result.before+=sum(row.cost.slice(0,prior));result.after+=sum(next.cost.slice(0,prior));
  }
  return result;
}
const measures=()=>({games:0,complete:0,won:0,levels:0,identicalCommands:0,
  identicalStable:0,early:0,drift:0,commonPrefix:0,equivalentSteps:0,
  first:{},departures:{},responses:{},laws:{},lostLaws:{}});
function record(s,row,r){
  s.games++;s.complete+=+row.finished;s.won+=row.won;s.levels+=row.levels;
  s.identicalCommands+=+r.same;s.identicalStable+=+!r.drift;
  s.early+=+(r.drift?.index===0);s.drift+=+!!r.drift;
  s.commonPrefix+=r.index;s.equivalentSteps+=r.equivalent;
  if(r.action)count(s.first,r.action);
  if(r.drift){
    count(s.departures,r.drift.change);count(s.responses,r.drift.kind);
    count(s.laws,r.drift.law);if(!row.finished)count(s.lostLaws,r.drift.law);
  }
}
export async function paired(native,trial,locate=reference){
  assert.equal(native.manifest.view,'native');assert(recognized(trial.manifest.view));
  for(const name of ['source','fingerprint','policy','node'])
    assert.equal(native.manifest[name],trial.manifest[name]);
  const aggregate=measures(),groups={};
  for(const a of native.rows){
    assert(a.finished);
    const b=trial.rows.find(t=>t.code===a.code);
    const rev=await physical(b),view=b.view;
    const left=native.decisions(a),right=trial.decisions(b);
    assert.equal(digest(rev),trial.checks.get(a.code).physical);
    let frames,drift,action,index=0,equivalent=0;
    const full=await replay(a,async(before,after,i,s)=>{
      if(i===0){
        frames=await correspondence(before,view,locate);
        assert.equal(frames.opening,b.opening);
      }
      if(drift)return;
      const change=firstDifference(request(s),rev[i],before.frame);
      if(!action&&change==='same')index++;
      else if(!action)action=change;
      // Verify all observations through the first different public result.
      // Public images can agree even if hidden states or films have diverged.
      const differs=!b.steps[i]||b.steps[i].after!==digest(await transform(after,view));
      if(!differs){equivalent++;return}
      const u=law(left[i]),v=law(right[i]);
      drift={index:i,change,law:u,kind:u===v?'sameLaw':v==='stop'?'stopped':'otherLaw'};
    });
    assert.equal(full.physical,native.checks.get(a.code).physical);
    assert.equal(full.count,a.steps.length);
    const same=full.physical===trial.checks.get(a.code).physical;
    if(same)assert(!drift);
    if(!drift)assert(b.finished&&a.steps.length===b.steps.length);
    const r={same,drift,index,equivalent,action};
    record(aggregate,b,r);
    const group=frames.landmarks+(frames.aligned?'Aligned':'Unaligned');
    record(groups[group]??=measures(),b,r);
  }
  return {manifest:trial.manifest,native:native.summary,transformed:trial.summary,
    receipts:[native.receipt,trial.receipt],delta:comparison(native.rows,trial.rows),aggregate,groups};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [root,policy,view,output]=process.argv.slice(2);
  const data=await paired(cohort(root,'native',policy),cohort(root,view,policy));
  if(output)save(output,data);
  console.log(JSON.stringify({native:data.native,transformed:data.transformed,delta:data.delta,aggregate:data.aggregate}));
}
