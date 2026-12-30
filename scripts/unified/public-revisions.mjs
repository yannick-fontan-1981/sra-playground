// Fixed commands from the development set. Only the individual events
// belong in a read-only observer. Admission and necessity stay with the
// examiner. U601a contains the separate, after-the-fact witness.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from './harness.mjs';
import {admitted} from './observed-repertoire.mjs';
import {packet} from './public-questions.mjs';
import {subset} from './condition-admissions.mjs';
import {replay} from './replay.mjs';

const ref=()=>read('docs/unified/evidence/U601a-revision.json.gz');
function selected(){
  const v=ref();
  assert.equal(v.part,'development');
  assert.deepEqual(v.proof.map(r=>r.code),subset('development'));
  const codes=new Set(v.data.map(x=>x.code));
  const source=read('docs/unified/evidence/U596e-admissions.json.gz');
  assert.equal(source.manifest.source,v.source);
  const picked=v.proof.filter(q=>q.replayed);
  assert.deepEqual(new Set(picked.map(p=>p.code)),codes);
  for(const row of picked)assert.equal(row.hash,source.data.find(r=>r.code===row.code).hash);
  return {source:v.source,picked};
}

export function validateEvents(events,run){
  assert.equal(events.length,3*run.count);
  const actions=[],reached=[];
  for(let i=0;i<run.count;i++){
    const [b,c,a]=events.slice(i*3,i*3+3);
    assert.deepEqual([b.id,c.id,a.id],[i,i,i]);
    assert.deepEqual([b.phase,c.phase,a.phase],['before','chosen','after']);
    assert.deepEqual(Object.keys(b),['id','phase','observation','rights']);
    assert.deepEqual(b.rights,{observe:true,predict:true,propose:false,act:false});
    assert.deepEqual(Object.keys(c),['id','phase','command']);
    assert.deepEqual(Object.keys(a),['id','phase','observation','credit']);
    for(const o of [b.observation,a.observation])assert.deepEqual(Object.keys(o),['rows','menu','state']);
    if(i)assert.deepEqual(events[3*i-1].observation,b.observation);
    const {host,d,p}=c.command;
    if(host){
      assert(['reset','undo'].includes(host));
      assert.deepEqual(Object.keys(c.command),['host']);
    }else{
      assert(b.observation.menu.includes(d));
      assert.deepEqual(Object.keys(c.command),p?['d','p']:['d']);
      if(p)assert(p.length===2&&p.every(Number.isSafeInteger));
    }
    actions.push([host??d,p?.[0],p?.[1]]);
    assert.equal(typeof a.credit,'boolean');if(a.credit)reached.push(i+1);
  }
  assert.deepEqual(reached,run.reached);assert.equal(digest(actions),run.physical);
  assert.equal(events.at(-1).observation.state,'WIN');
}
export function verify(publicSet,checks){
  assert.equal(publicSet.version,'AC/v1');assert.deepEqual(Object.keys(publicSet),['version','samples']);
  const {source,picked}=selected();
  assert.deepEqual(publicSet.samples.map(s=>s.audit.code),picked.map(p=>p.code));
  assert.deepEqual(checks.map(c=>c.code),picked.map(p=>p.code));
  for(const [i,{audit,events}]of publicSet.samples.entries()){
    const {code,hash,steps:count}=picked[i],run=checks[i];
    assert.deepEqual(Object.keys(publicSet.samples[i]),['audit','events']);
    assert.deepEqual(audit,{code,source,hash,count,physical:run.physical,events:digest(events)});
    assert.equal(run.hash,hash);assert.equal(run.count,count);
    assert.equal(run.view,'native');assert.equal(run.state,'WIN');
    validateEvents(events,run);
  }
  return true;
}

export async function emit(folder){
  const {source,picked}=selected();
  const {rows}=admitted(folder);
  const {runs}=read(join(folder,'checked.json.gz'));
  const samples=[],checks=[];
  for(const {code,hash,steps:count}of picked){
    const row=rows.find(r=>r.code===code),events=[];
    assert.equal(row.hash,hash);assert.equal(row.source,source);
    const run=await replay(row,(b,a,i,s)=>events.push(...packet(i,b,s,a)));
    assert.deepEqual({...run,policy:row.policy},runs.find(r=>r.code===code));
    checks.push(run);
    samples.push({audit:{code,source,hash,count,physical:run.physical,events:digest(events)},events});
  }
  const value={version:'AC/v1',samples};
  verify(value,checks);
  return {value,checks};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [folder,target,control]=process.argv.slice(2);
  const {value,checks}=await emit(folder);
  if(target)save(target,value);
  if(control)save(control,checks);
  console.log(checks.length,checks.reduce((s,t)=>s+t.count,0),digest(value));
}
