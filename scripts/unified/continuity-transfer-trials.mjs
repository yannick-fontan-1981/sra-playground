// Examiner. A fresh public convention is learned from scratch on X, Y,
// Z for each run. Only this process knows which opportunities are paired.
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {existsSync,mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gzipSync} from 'node:zlib';
import {open,seal,checksum} from './continuity-seals.mjs';
import {orders,token,readArchive,manifest as oldManifest} from './continuity-trials.mjs';
import {session,replay} from './continuity-session.mjs';
import {optimum} from './continuity-chamber.mjs';
import {sequence,protocol,primary} from './continuity-transfer-schedule.mjs';
import {tests,transfer,conditions} from './continuity-transfer-draw.mjs';
import {draw,range,menus} from './continuity-draw.mjs';
import {opening,alternative,reunion} from './continuity-examples.mjs';
import {structural} from './continuity-structures.mjs';
import {prefix} from './continuity-schedule.mjs';

const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
const file=(root,name)=>join(root,name+'.json.gz');
export const read=(root,name)=>readArchive(file(root,name));
function save(root,name,value){
  writeFileSync(file(root,name),gzipSync(JSON.stringify(value),{level:8}),{flag:'wx'});
}
function check(revision){
  assert.match(revision,/^[a-f0-9]{40}$/);
  assert.equal(git('rev-parse','HEAD'),revision);
  assert.equal(git('status','--porcelain','--untracked-files=all'),'');
}
export function manifest(root){
  const x=open(read(root,'manifest'));
  assert.deepEqual(x.protocol,protocol);
  return x;
}
function prepare(root,revision){
  check(revision);
  mkdirSync(root,{recursive:true});
  if(!existsSync(file(root,'manifest')))save(root,'manifest',seal({
    source:revision,protocol,node:process.version,seed:randomBytes(32).toString('hex')
  }));
  const m=manifest(root);
  assert.equal(m.source,revision);
  return m;
}
function verifyEpisode(problem,t,again){
  const {view}=problem;
  const {actions,report}=t;
  assert.equal(t.opening,checksum(view));
  assert(report.stop&&t.cycle.length===actions.length+1);
  assert.equal(report.left,view.horizon-actions.length);
  assert(report.left>=0);
  for(const [key,n] of Object.entries(protocol.allowance)){
    const k=report.cost[key];
    assert(Number.isSafeInteger(k)&&k>=0&&k<=n);
  }
  assert.equal(report.attempts,report.receipts.length);
  let used=0;
  for(const [i,p]of report.proposals.entries()){
    assert.equal(p.budget,view.horizon-used-Number(p.restart));
    if(!p.forecast){assert.equal(i,report.proposals.length-1);continue}
    const route=p.applied?p.inferred:p.cold;
    const start=used;
    if(p.restart)assert.equal(actions[used++],'reset');
    assert.deepEqual(actions.slice(used,used+route.ops.length),route.ops);
    used+=route.ops.length;
    assert.equal(used-start,report.receipts[i].cost);
    assert.deepEqual(route.properties,report.receipts[i].features);
  }
  assert.equal(actions.length,used);
  if(again)replay(problem,t);
}
function basedOnView(trial){
  const p=trial.report.proposals[0];
  return checksum([trial.opening,p,trial.actions.slice(0,trial.report.receipts[0]?.cost)]);
}
function verifyRow(input,row,again){
  const {name,options,type,snapshot,problems}=input;
  assert.equal(name,row.name);
  assert.equal(row.load.loaded,snapshot.sha256);
  assert.equal(type,row.type);
  assert.deepEqual(row.options,options);
  assert.equal(row.packet,prefix(snapshot,problems,options));
  assert.equal(problems.length,row.episodes.length);
  for(const [i,t]of row.episodes.entries()){
    verifyEpisode(problems[i],t,again);
    if(type==='evaluation'&&i%(conditions.length*2)>=2)
      assert.equal(basedOnView(t),basedOnView(row.episodes[i-2]));
  }
}
export async function run(bundle,index,progress){
  const plan=sequence(bundle,index),started=performance.now(),rows=[];
  let next=plan.next();
  while(!next.done){
    const {name,type,snapshot,problems,options}=next.value;
    const measured=await session(problems,snapshot,options);
    const row={name,type,packet:prefix(snapshot,problems,options),...measured};
    verifyRow(next.value,row,false);
    rows.push(row);
    progress?.(name,rows.length);
    next=plan.next(row);
  }
  return {bundle:checksum(bundle),rows,index,records:next.value,ms:performance.now()-started};
}
export function verify(bundle,raw){
  assert.equal(raw.bundle,checksum(bundle));
  const schedule=sequence(bundle,raw.index);
  let next=schedule.next();
  const policies={};
  for(const row of raw.rows){
    assert(!next.done);
    verifyRow(next.value,row,true);
    if(row.type==='evaluation')policies[row.name]=row;
    next=schedule.next(row);
  }
  assert(next.done);
  assert.deepEqual(Object.keys(policies).sort(),Object.keys(protocol.arms).sort());
  for(const key of ['stages','trace','cache','prior'])assert.deepEqual(raw.records[key],next.value[key]);
  const charge=t=>checksum(t.episodes.map(v=>{
    const p=v.report.proposals[0];
    return [p?.preview,p?.charge];
  }));
  const first=charge(policies.original);
  for(const name of primary)assert.equal(charge(policies[name]),first);
  return policies;
}

// Compute independent reachability only after every policy is archived.
// Distinct checks cover exact views, structural coincidence with prior C
// inputs, and repetitions within this new draw (including across groups).
export function audit(seed){
  const applied=[opening,alternative,reunion].map(structural);
  const previous=new Set(applied),source=new Set(),observations=new Set(),replicas=new Map();
  const old=oldManifest('docs/unified/evidence/U800');
  const data=range(menus.length).map(id=>transfer(seed,id));
  for(const {id,train,bases}of data){
    const exposed=draw(old.seed,id);
    for(const t of [...Object.values(exposed.train).flat(2),...exposed.hold])previous.add(t.graph);
    for(const w of Object.values(train).flat(2)){
      source.add(w.graph);
      observations.add(checksum(w.views[0]));
    }
    for(const w of bases){
      assert.equal(w.graph,structural(w.views[1]));
      replicas.set(w.graph,(replicas.get(w.graph)??0)+1);
    }
  }
  const bounds=data.map(bundle=>{
    const cases=tests(bundle).map(({view,law})=>{
      const v=optimum(view,law);
      return {possible:v.possible,minimum:v.ops?.length??null,visits:v.count,edges:v.edges};
    });
    for(let i=0;i<cases.length;i+=2){
      const a=cases[i],b=cases[i+1];
      if(a.possible!=null&&b.possible!=null){
        assert.equal(a.possible,b.possible);
        assert.equal(a.minimum,b.minimum);
      }
    }
    const catalog=bundle.bases.map(t=>({address:t.address,graph:t.graph,
      prior:previous.has(t.graph),training:source.has(t.graph),same:replicas.get(t.graph),
      identical:t.views.some(w=>observations.has(checksum(w)))}));
    return {id:bundle.id,signature:checksum(bundle),cases,catalog};
  });
  return {prior:previous.size,training:source.size,distinct:replicas.size,bounds};
}
export async function examine(root,revision){
  const state=revision?prepare(root,revision):manifest(root);
  for(const [id,index]of orders){
    const name=token(id,index),bundle=transfer(state.seed,id);
    if(revision&&!existsSync(file(root,name))){
      check(revision);
      const result=await run(bundle,index,(arm,n)=>{
        if(n%5===0||n===1)console.log(name,n,arm);
      });
      check(revision);
      save(root,name,result);
    }
    const record=read(root,name);
    assert.equal(record.index,index);
    const entries=verify(bundle,record);
    console.log('verified',name,Object.keys(entries).length,record.rows.length,Math.round(record.ms));
  }
  const report=audit(state.seed);
  if(revision&&!existsSync(file(root,'audit')))save(root,'audit',report);
  assert.deepEqual(read(root,'audit'),report);
  if(revision)check(revision);
  console.log('all controls',state.source,report.distinct);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  assert(process.argv[2]);
  await examine(process.argv[2],process.argv[3]);
}
