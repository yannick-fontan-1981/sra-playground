// Small, replayed development set for a read-only observer. No result or
// context from the masked panel can enter this exporter.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {read,save,digest,game} from './harness.mjs';
import {admitted} from './observed-repertoire.mjs';
import {inspect} from './panel.mjs';
import {replay} from './replay.mjs';
import {splitView} from './split-view.mjs';

const evidence='docs/unified/evidence/';
const version='AC/v1';
const project=b=>({rows:b.frame,menu:b.availableActionIds,state:b.state});
const command=s=>typeof s.action==='number'?{d:s.action,...s.point&&{p:[s.point.x,s.point.y]}}:{host:s.action};
const rights=Object.freeze({observe:true,predict:true,propose:false,act:false});
export function packet(i,b,s,a){
  return [
    {id:i,phase:'before',observation:project(b),rights},
    {id:i,phase:'chosen',command:command(s)},
    {id:i,phase:'after',observation:project(a),credit:a.levelsCompleted>b.levelsCompleted}
  ];
}
export function verify(v){
  assert.equal(v.version,version);
  const admissions=read(evidence+'U593a-protocol.json').paired;
  const official=read(evidence+'U593j-paired.json.gz');
  const historical=read(evidence+'U593l-native.json.gz').trials.find(t=>t.tag==='U593i');
  const arm=v.arm??'retained';
  assert(['retained','retainedWait'].includes(arm));
  const expected=new Set(admissions.flatMap(code=>(arm==='retained'?['native','first','second']:['first','second']).map(salt=>code+'/'+salt)));
  for(const sample of v.samples){
    const {audit,events}=sample;
    assert(expected.delete(audit.code+'/'+audit.salt));
    const original=audit.salt==='native';
    const source=original?historical.results.find(t=>t.code===audit.code):
      official.trials.find(t=>t.code===audit.code&&t.salt===audit.salt&&t.key===arm);
    assert.equal(audit.source,original?historical.manifest.source:official.stamp.source);
    assert.equal(audit.hash,original?source.hash:source.trace);
    assert.equal(audit.count,source.paid);
    assert.equal(audit.events,digest(events));
    assert.equal(events.length,3*audit.count);
    if(!original)assert.equal(audit.images,source.seen);
    let end,credits=0;
    for(let i=0;i<audit.count;i++){
      const [b,s,a]=events.slice(3*i,3*i+3);
      assert.deepEqual([b.phase,s.phase,a.phase],['before','chosen','after']);
      assert([b,s,a].every(x=>x.id===i));
      assert.deepEqual(Object.keys(b),['id','phase','observation','rights']);
      assert.deepEqual(Object.keys(s),['id','phase','command']);
      assert.deepEqual(Object.keys(a),['id','phase','observation','credit']);
      assert.deepEqual(b.rights,rights);
      for(const x of [a,b])assert.deepEqual(Object.keys(x.observation),['rows','menu','state']);
      if(i)assert.deepEqual(b.observation,end);
      if(s.command.host)assert(['undo','reset'].includes(s.command.host));
      else {
        assert(b.observation.menu.includes(s.command.d));
        if(s.command.d===6)assert.equal(s.command.p.length,2);
      }
      assert.equal(typeof a.credit,'boolean');
      credits+=+a.credit;end=a.observation;
    }
    assert.equal(credits,source.won);
    assert.equal(end.state==='WIN',source.won===game.get(audit.code).levels);
    assert.equal(audit.assignments.length,original?0:source.choices.length);
    if(!original)assert.deepEqual(audit.assignments,source.choices.map(q=>q.i));
  }
  assert.equal(expected.size,0);
  return true;
}
export async function prepare(root,arm='retained'){
  assert(['retained','retainedWait'].includes(arm));
  const dir=join(root,'U593i-development','native','counted-factoredrenewedsigns');
  const native=admitted(dir);
  const samples=[];
  for(const code of read(evidence+'U593a-protocol.json').paired){
    for(const salt of ['native','first','second']){
      if(salt==='native'&&arm!=='retained')continue;
      const lens=salt==='native'?null:splitView(salt);
      const path=lens?join(root,'U593g',salt,arm,code):join(dir,code);
      const raw=read(path+'.json.gz');
      const q=raw.receipt;
      assert.equal(q.code,code);assert.equal(q.summary.authority,0);
      const row=inspect(raw,lens?read(path+'-verified.json.gz').manifest:native.manifest);
      const assignments=[],events=[];
      let current;
      const physical=await replay(row,(before,after,i,s,frames)=>{
        if(!i)current=lens?lens.observe(before):before;
        const next=lens?lens.observe(after):after;
        if(lens&&frames?.length>1)for(const frame of frames)lens.observe({...after,frame});
        events.push(...packet(i,current,s,next));
        if(q.unified.decisions[i].modeling?.question?.access?.assignment)assignments.push(i);
        current=next;
      });
      assert.equal(physical.hash,row.hash);
      if(lens)assert.deepEqual(lens.seen,raw.pixels);
      const audit={code,salt,source:q.source,hash:row.hash,count:physical.count,physical:physical.physical,
        ...lens&&{images:digest(lens.seen)},events:digest(events),assignments};
      samples.push({audit,events});
    }
  }
  const result={version,samples,...arm!=='retained'&&{arm}};
  verify(result);
  return result;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [root,out,arm]=process.argv.slice(2);
  const v=await prepare(root,arm);
  if(out)save(out,v);
  console.log(v.samples.length,v.samples.reduce((s,t)=>s+t.audit.count,0),digest(v));
}
