import '../readiness/closed.mjs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {versioned,digest} from './anticipation-log.mjs';
import {learning,profiles,signature} from './port-learning.mjs';
import {law} from './port-observations.mjs';
import {tasks} from './port-tasks.mjs';
const seed='efbf0f592d20d13d3d3c1aedbdce331059c6e3ca';
export const ids={
  learning:'d99840804445c8d84d9b0c431ef7f26984d3a3e40ee5d8fd911644764dc7643c',
  profiles:'ad0d0d31e9cdbf7fd781f3202a81aa4c43d78e328841cdb5d247243c82ecdfe8'
};
export function check(){
  const history=versioned(learning),actors=versioned(profiles);
  assert.equal(history.hash,ids.learning);assert.equal(actors.hash,ids.profiles);
  const {learned,room}=history.record;
  assert.equal(actors.record.hash,ids.learning);
  assert.equal(history.record.seed,seed);assert.equal(actors.record.seed,seed);
  assert.equal(room.seal,signature);assert.deepEqual(actors.record.manifest,room);
  const physics=law(seed),suite=tasks(seed),checks=[];
  const tags=new Set();
  for(const [name,entry]of Object.entries(learned)){
    assert.equal(entry.pulses,48);assert(entry.charge.branches<=32);
    const source=physics.traces(entry.context);
    assert.equal(entry.input,digest(source));
    for(const v of source)tags.add(digest(v.marks));
    if(entry.memory){
      const keys=Object.keys(entry.memory);
      assert.deepEqual(keys.sort(),['domains','input','spent']);
      for(const k of ['input','spent'])for(const t of entry.memory[k]){
        assert.deepEqual(Object.keys(t).sort(),['mask','values']);
        assert(Number.isInteger(t.mask)&&t.mask>=0&&t.mask<32);
        assert(Object.values(t.values).every(x=>x===0||x===1));
      }
    }
    checks.push({name,edges:entry.charge.spent.edges,bytes:Buffer.byteLength(JSON.stringify(entry.memory))});
  }
  assert.equal(actors.record.offers,digest(suite.map(r=>({tools:r.tools}))));
  const faces=new Set(),contrasts={};
  for(const row of suite)for(const tool of row.tools){
    const key=digest(tool.marks);assert(!tags.has(key));faces.add(key);
  }
  for(const [k,items]of Object.entries(actors.record.quoted)){
    assert.equal(items.length,suite.length);
    const by=[0,1].map(()=>({seen:0,entered:0,direction:0,complete:0,contrary:0}));
    for(const [i,y]of items.entries()){
      const row=suite[i],rev=by[row.band];
      for(const e of row.actual.catalog){
        rev.seen++;
        const c=y.catalog.find(t=>t.id===e.id);
        if(!c)continue;
        rev.entered++;
        if(digest(e.needs)===digest(c.needs)&&digest(e.gives)===digest(c.gives))rev.direction++;
        if(digest(e)===digest(c))rev.complete++;
        if(e.removes.length!==c.removes.length)rev.contrary++;
      }
    }
    contrasts[k]=by;
  }
  return {sources:tags.size,held:faces.size,checks,contrasts,
    order:digest(learned.AB.memory)===digest(learned.BA.memory)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify(check()));
