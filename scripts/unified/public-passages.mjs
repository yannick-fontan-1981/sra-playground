// Known development diagnosis only. Keep the role, decision boundary
// and projected path outside the packets seen by the observer.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {read,digest,save} from './harness.mjs';
import {inspect} from './panel.mjs';
import {replay} from './replay.mjs';
import {packet} from './public-questions.mjs';
const experiment=()=>read('docs/unified/evidence/U575g-comparison.json.gz');
const reference=(v,group)=>v.runs[group].find(x=>x.code==='M0R0');

export function verify(x){
  const v=experiment();assert.equal(x.version,'AC/v1');
  assert.deepEqual(x.samples.map(s=>s.audit.group),['active','silent']);
  for(const {audit,events}of x.samples){
    const r=reference(v,audit.group);
    assert.deepEqual(audit,{group:audit.group,code:r.code,source:v.source,hash:r.run.hash,
      count:r.run.count,physical:r.run.physical,events:digest(events)});
    assert.equal(events.length,r.run.count*3);
    const actions=[],reached=[];
    for(let i=0;i<r.run.count;i++){
      const [b,c,a]=events.slice(3*i,3*i+3);
      assert([b,c,a].every(t=>t.id===i));
      if(i)assert.deepEqual(events[3*i-1].observation,b.observation);
      assert.deepEqual([b.phase,c.phase,a.phase],['before','chosen','after']);
      assert.deepEqual(b.rights,{observe:true,predict:true,propose:false,act:false});
      assert.deepEqual(Object.keys(b),['id','phase','observation','rights']);
      assert.deepEqual(Object.keys(c),['id','phase','command']);
      assert.deepEqual(Object.keys(a),['id','phase','observation','credit']);
      for(const o of [b.observation,a.observation])assert.deepEqual(Object.keys(o),['rows','menu','state']);
      assert.equal(typeof a.credit,'boolean');if(a.credit)reached.push(i+1);
      const {d,p,host}=c.command;
      if(!host)assert(b.observation.menu.includes(d));
      actions.push([host??d,p?.[0],p?.[1]]);
    }
    assert.equal(digest(actions),r.run.physical);
    assert.deepEqual(reached,r.run.reached);
    assert.equal(events.at(-1).observation.state,'WIN');
  }
  return true;
}
export async function exportPairs(root){
  const v=experiment(),samples=[];
  for(const group of ['active','silent']){
    const r=reference(v,group);
    const folder=join(root,'native',r.policy);
    const raw=read(join(folder,r.code+'.json.gz'));
    const row=inspect(raw);
    assert.equal(row.source,v.source);assert.equal(row.fingerprint,v.fingerprint);
    assert.equal(row.hash,r.run.hash);assert.deepEqual(raw.receipt.budgets,r.budgets);
    const events=[];
    const run=await replay(row,(b,a,i,s)=>events.push(...packet(i,b,s,a)));
    assert.deepEqual({...run,policy:row.policy},r.run);
    samples.push({audit:{group,code:r.code,source:row.source,hash:row.hash,count:run.count,
      physical:run.physical,events:digest(events)},events});
  }
  const value={version:'AC/v1',samples};verify(value);
  return value;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const v=await exportPairs(process.argv[2]);
  if(process.argv[3])save(process.argv[3],v);
  console.log(v.samples.map(s=>s.audit.count),digest(v));
}
