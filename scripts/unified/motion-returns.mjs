// Reuse exactly the preregistered direction probes, including stills,
// missing markers and terminal frames. No new states chosen by outcome.
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {read,save,check,evidence,digest,sum} from './harness.mjs';
import {bench,signature,visible} from './interventions.mjs';

const packet=s=>({observation:visible(s),film:s.frames??[]});
const openings=row=>row.cases.flatMap(c=>c.trials);
export function confirm(sample,panels){
  assert.equal(sample.planned,digest(panels));
  const active=panels.rows.filter(r=>openings(r).length);
  assert.equal(active.length,sample.data.length);
  for(const [i,r]of active.entries()){
    const trace=sample.data[i],origins=openings(r);
    assert.equal(r.code,trace.code);
    assert.equal(trace.points.length,origins.length);
    for(const [j,t]of origins.entries()){
      const {index,before,branches}=trace.points[j];
      assert.equal(index,t.index);
      assert.equal(digest(before),t.before);
      assert.equal(branches.length,t.returns.length);
      for(const [v,m]of t.returns.entries()){
        const {action,observation,film}=branches[v];
        assert(before.availableActionIds.includes(action));
        assert.equal(action,m.action);
        assert.equal(digest(observation),m.after);
        assert.equal(observation.levelsCompleted-before.levelsCompleted,m.credit);
        assert(Array.isArray(film));
      }
    }
  }
}
async function capture(r,plan){
  const h=dispatcher(r.seed),task=bench(h,r),points=[];
  try{
    let state=await task.prefix(0),at=0;
    for(const {index,before,returns}of openings(plan)){
      assert(at<=index);
      while(at<index){state=await task.advance(at);at++}
      assert.equal(signature(state),before);
      const data=visible(state),branches=[];
      for(const {action,after,credit}of returns){
        const b=await task.call({action});
        assert.equal(signature(b),after);
        branches.push({action,...packet(b)});
        ({state}=await task.restore(index,b,credit,false));
        assert.equal(signature(state),before);
      }
      points.push({index,before:data,branches});
    }
    return {code:r.code,points,costs:task.costs};
  }finally{h.close()}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [mode,source]=process.argv.slice(2);
  assert(['--write','--replay','--check'].includes(mode));
  const panels=read(evidence+'U205a-motion.json.gz');
  const file=evidence+'U205b-films.json.gz';
  let data;
  if(mode==='--check')data=read(file);
  else{
    const {manifest,rows}=existsSync(source+'/panel.json.gz')?read(source+'/panel.json.gz'):read(source).arms.at(-1);
    assert.deepEqual(manifest,panels.manifest);
    assert.equal(rows.length,panels.rows.length);
    data={planned:digest(panels),data:[]};
    for(const [i,t]of panels.rows.entries()){
      if(!openings(t).length)continue;
      const r=check(rows[i]);
      assert.equal(r.code,t.code);
      assert.equal(r.hash,t.hash);
      const result=await capture(r,t);
      data.data.push(result);
      console.log(i+1,t.code,result.points.length,result.costs.paid);
    }
  }
  confirm(data,panels);
  if(mode==='--write')save(file,data);
  if(mode==='--replay')assert.equal(digest(data),digest(read(file)));
  const resp=data.data.flatMap(t=>t.points.flatMap(u=>u.branches));
  console.log(data.data.length,resp.length,sum(data.data,r=>r.costs.paid),sum(resp,t=>t.film.length),
    resp.filter(t=>t.film.length>1).length);
}
