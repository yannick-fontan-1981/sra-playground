// C only. Freeze before drawing. No access to native panels or inputs.
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gunzipSync,gzipSync} from 'node:zlib';
import {draw,menus,sequences,range} from './continuity-draw.mjs';
import {series,origin,scores,prefix} from './continuity-schedule.mjs';
import {open,checksum,seal} from './continuity-seals.mjs';
import {session,replay} from './continuity-session.mjs';
import {optimum} from './continuity-chamber.mjs';
import {structural} from './continuity-structures.mjs';
import {opening,alternative,reunion} from './continuity-examples.mjs';
import {allowance} from '../../src/gsa/knowledge/common/service-network.mjs';

export const protocol={name:'service-lifetimes-v1',origin,allowance,sequences,menus,scores};
export const orders=range(menus.length).flatMap(id=>[id%2,1-id%2].map(index=>[id,index]));
export const token=(id,index)=>id+'-'+sequences[index].join('');
export function readArchive(file){return JSON.parse(gunzipSync(readFileSync(file)))}
function save(file,value){
  writeFileSync(file,gzipSync(JSON.stringify(value),{level:8}),{flag:'wx'});
}
const file=(root,label)=>join(root,label+'.json.gz');
const git=(...cmd)=>execFileSync('git',cmd,{encoding:'utf8'}).trim();
function source(revision){
  assert.match(revision,/^[a-f0-9]{40}$/);
  assert.equal(git('rev-parse','HEAD'),revision);
  assert.equal(git('status','--porcelain','--untracked-files=all'),'');
}
export function manifest(root){
  const m=open(readArchive(file(root,'manifest')));
  assert.deepEqual(m.protocol,protocol);
  return m;
}
export function prepare(root,revision){
  source(revision);
  if(!existsSync(root))mkdirSync(root,{recursive:true});
  if(!existsSync(file(root,'manifest'))){
    const value={source:revision,protocol,node:process.version,seed:randomBytes(32).toString('hex')};
    save(file(root,'manifest'),seal(value));
  }
  const state=manifest(root);
  assert.equal(state.source,revision);
  return state;
}
export const worldSignature=bundle=>checksum(bundle);
function assessment({view},trial,checks){
  const {report,actions}=trial;
  assert.equal(trial.opening,checksum(view));
  assert.equal(trial.cycle.length,actions.length+1);
  assert.ok(actions.length<=view.horizon&&actions.length>=0);
  for(const [key,n]of Object.entries(allowance))
    assert(Number.isSafeInteger(report.cost[key])&&report.cost[key]<=n&&report.cost[key]>=0);
  assert.equal(report.attempts,report.receipts.length);
  let used=0;
  for(const [j,d]of report.proposals.entries()){
    assert.equal(d.restart,j>0);
    assert.equal(d.budget,view.horizon-used-Number(d.restart));
    const route=d.applied?d.inferred:d.cold;
    // A veto on an infeasible inferred route produces no new action.
    if(!d.forecast)continue;
    if(d.restart)assert.equal(actions[used++],'reset');
    assert.deepEqual(actions.slice(used,used+route.ops.length),route.ops);
    used+=route.ops.length;
  }
  assert.equal(used,actions.length);
  if(checks)assert.ok(report.stop);
}
export function verifyRow(input,row,again=true){
  const {name,type,problems,options,snapshot}=input;
  assert.equal(row.type,type);
  assert.equal(row.name,name);
  assert.equal(row.load.loaded,snapshot.sha256);
  assert.equal(row.packet,prefix(snapshot,problems,options));
  assert.deepEqual(row.options,options);
  assert.equal(row.episodes.length,problems.length);
  for(const [j,v] of row.episodes.entries()){
    assessment(problems[j],v,again);
    if(again)replay(problems[j],v);
  }
}
export const trajectory=t=>checksum([t.actions,t.returns,t.report.stop]);
function concordance(rows){
  const group=new Map(rows.filter(t=>t.type==='evaluation').map(t=>[t.name,t]));
  assert.deepEqual([...group.keys()].sort(),[...scores].sort());
  const comparisons={};
  for(const [a,b]of [['M0','prior'],['M0','repeat'],['M1','T5a'],['M2','T5b'],['M3','T5c'],
    ['M3','kept'],['kept','direct'],['kept','flat'],['M0','withdraw'],['M0','M1withdraw'],
    ['M0','M2withdraw'],['kept','full']]){
    const x=group.get(a).episodes,y=group.get(b).episodes;
    comparisons[a+'-'+b]=x.flatMap((v,i)=>trajectory(v)===trajectory(y[i])?[]:[i]);
  }
  return comparisons;
}
export async function conduct(bundle,index,log){
  const run=series(bundle,sequences[index]);
  const rows=[],start=performance.now();
  let next=run.next();
  while(!next.done){
    const {type,name,problems,snapshot,options}=next.value;
    const measured=await session(problems,snapshot,options);
    const row={type,name,packet:prefix(snapshot,problems,options),...measured};
    verifyRow(next.value,row,false);
    rows.push(row);
    if(log&&(rows.length%10===0||rows.length===1))log(name,rows.length);
    next=run.next(row);
  }
  return {bundle:worldSignature(bundle),index,rows,records:next.value,
    comparisons:concordance(rows),totalMs:performance.now()-start};
}
export function verify(bundle,record){
  assert.equal(record.bundle,worldSignature(bundle));
  const run=series(bundle,sequences[record.index]);
  let next=run.next();
  for(const row of record.rows){
    assert(!next.done);
    verifyRow(next.value,row);
    next=run.next(row);
  }
  assert(next.done);
  for(const field of ['lessons','profiles','cache'])assert.deepEqual(record.records[field],next.value[field]);
  assert.deepEqual(record.comparisons,concordance(record.rows));
  return record;
}
export function intrinsic(bundle){
  const sources=Object.values(bundle.train).flat(2),seen=sources.map(t=>t.graph);
  const dry=[opening,alternative,reunion].map(structural);
  const observations=new Set(sources.map(t=>checksum(t.views[0])));
  const targets=[...bundle.hold,...bundle.twins];
  const tally={};
  for(const v of bundle.hold)tally[v.graph]=(tally[v.graph]??0)+1;
  const data=targets.map(w=>{
    const [a,b]=w.views;
    assert.equal(structural(b),w.graph);
    const x=optimum(a,w.law);
    const y=optimum(b,w.law);
    assert.equal(x.possible,y.possible);
    assert.equal(x.ops?.length,y.ops?.length);
    return {address:w.address,fromPrior:seen.includes(w.graph),fromDry:dry.includes(w.graph),
      duplicates:tally[w.graph],identical:w.views.some(v=>observations.has(checksum(v))),
      minimum:x.ops?.length??null,possible:x.possible,visits:[x.count,y.count],edges:[x.edges,y.edges]};
  });
  return {bundle:worldSignature(bundle),sourceStructures:new Set(seen).size,targets:data,
    targetStructures:Object.keys(tally).length};
}

export const loadRun=(root,id,index)=>readArchive(file(root,token(id,index)));
export const inventory=(root,id)=>readArchive(file(root,'bounds-'+id));
export async function study(root,revision){
  const state=revision?prepare(root,revision):manifest(root);
  for(const [id,index]of orders){
    const bundle=draw(state.seed,id);
    const key=token(id,index),out=file(root,key);
    if(revision&&!existsSync(out)){
      source(revision);
      const completed=await conduct(bundle,index,(name,n)=>console.log(key,n,name));
      source(revision);
      save(out,completed);
    }
    const row=verify(bundle,loadRun(root,id,index));
    assert.equal(row.index,index);
    console.log('replayed',key,row.rows.length,Math.round(row.totalMs));
  }
  // Compute the exact bounds after all sessions. They never enter a worker.
  for(const id of range(menus.length)){
    const data=intrinsic(draw(state.seed,id));
    const out=file(root,'bounds-'+id);
    if(revision&&!existsSync(out))save(out,data);
    assert.deepEqual(data,inventory(root,id));
  }
  if(revision)source(revision);
  console.log('verified',state.source,orders.length,'orders and rotations');
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  assert(process.argv[2]);
  await study(process.argv[2],process.argv[3]);
}
