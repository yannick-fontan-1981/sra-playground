// Independent experiment. The solver never sees these paired forks.
// Rebuild the public prefix whenever undo would cross a credit boundary
// or fails to reproduce every visible field.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature,pixels} from './interventions.mjs';
import {evidence,read,save,digest,check,sum} from './harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {decant} from '../../src/gsa/factors/meters.mjs';
import {decode} from './distill-records.mjs';

export const observations=evidence+'U179-forks.json.gz';
const compress=s=>({visible:pixels(s),width:s.frame[0].length,menu:s.availableActionIds,
  level:s.level,completed:s.levelsCompleted,state:s.state});
const unpack=p=>({frame:decode(p.visible,p.width),availableActionIds:p.menu,
  level:p.level,levelsCompleted:p.completed,state:p.state});
const model=s=>decant(scan(s.frame),s.availableActionIds,true);
export const parse=p=>model(unpack(p));

async function capture(r){
  const h=dispatcher(r.seed),b=bench(h,r),rows=[],states={};
  function put(s){
    const id=signature(s);
    states[id]=compress(s);
    return id;
  }
  try{
    for(const [i,t]of r.steps.entries()){
      if(i&&r.steps[i-1].level===t.level)continue;
      const opening=await b.prefix(i),root=put(opening);
      async function visit(before,route){
        const g=model(before);
        assert(g);
        for(const action of g.directions){
          const s=await b.call({action});
          const row={start:i,route,action,before:put(before),after:put(s),
            film:(s.frames??[]).map(frame=>pixels({frame}))};
          rows.push(row);
          const credit=s.levelsCompleted===before.levelsCompleted+1;
          if(!credit&&signature(s)!==root){
            assert.equal(model(s)?.choices.length,g.choices.length-1);
            await visit(s,route.concat(action));
          }
          let parent;
          if(!credit&&s.canUndo){
            parent=await b.call({action:'undo'});
            b.costs.attempted++;
            if(signature(parent)===row.before){b.costs.undo++;row.restore='undo'}
          }
          if(!row.restore){
            parent=await b.prefix(i);
            b.costs.rebuild++;
            for(const d of route){
              parent=await b.call({action:d});b.costs.repeated++;
            }
            assert.equal(signature(parent),row.before);
            row.restore='prefix';
          }
        }
      }
      await visit(opening,[]);
      console.log('level',t.level,'total',rows.length,'paid',b.costs.paid);
    }
  }finally{h.close()}
  return {source:r.hash,states,rows,costs:b.costs};
}

export function verify(data,r){
  const {states,rows}=data,training=[];
  if(r)assert.equal(data.source,r.hash);
  for(const [key,packet] of Object.entries(states))assert.equal(signature(unpack(packet)),key);
  const identity=(start,route)=>start+'/'+route.join('.');
  const map=new Map();
  for(const row of rows){
    const {before,after,route,action,start}=row,p=states[before],q=states[after];
    assert.equal(p.completed,p.level-1);
    assert([0,1].includes(q.completed-p.completed));
    const id=identity(start,route);
    if(!map.has(id))map.set(id,[]);
    map.get(id).push(row);
    assert(row.film.length>0);
    assert(row.film.every(s=>s.length===p.visible.length&&/^[0-9a-f]+$/.test(s)));
    assert.equal(row.film.at(-1),q.visible);
    assert.equal(p.width,q.width);
  }
  for(const pair of map.values()){
    const {before,start,route}=pair[0];
    assert(pair.every(t=>t.before===before));
    const g=parse(states[before]);
    assert.deepEqual(pair.map(t=>t.action),g.directions);
    if(!route.length&&r){
      assert.equal(before,start?r.steps[start-1].after:r.opening);
      assert(!start||r.steps[start].level>r.steps[start-1].level);
    }
    if(route.length){
      const parent=map.get(identity(start,route.slice(0,-1)));
      assert.equal(parent.find(t=>t.action===route.at(-1))?.after,before);
    }
    for(const t of pair){
      const credit=states[t.after].completed>states[before].completed;
      const restart=t.after===map.get(identity(start,[]))[0].before;
      const child=map.has(identity(start,route.concat(t.action)));
      assert.equal(child,!credit&&!restart);
      if(child)assert.equal(parse(states[t.after]).choices.length,g.choices.length-1);
    }
  }
  if(r)for(const [i,t]of r.steps.entries()){
    const start=r.steps.findIndex(u=>u.level===t.level);
    const route=r.steps.slice(start,i).map(s=>s.action);
    const edge=map.get(identity(start,route))?.find(u=>u.action===t.action);
    assert(edge);
    assert.equal(edge.before,i?r.steps[i-1].after:r.opening);
    assert.equal(edge.after,t.after);
    if(t.film)assert.equal(digest(edge.film.map(x=>decode(x,states[edge.before].width))),t.film);
    training.push(rows.indexOf(edge));
  }
  return {training,pairs:map.size,commands:rows.length,images:sum(rows,t=>t.film.length)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode,target,temporary]=process.argv.slice(2);
  assert(['--capture','--write','--check','--replay'].includes(mode));
  const r=check(read(evidence+'U173p-results.json.gz').arms.at(-1).rows.find(t=>t.code===target));
  const kept=['--check','--replay'].includes(mode)?read(observations):null;
  const data=mode==='--check'?kept:mode==='--write'?read(temporary):await capture(r);
  if(mode==='--capture')save(temporary,data);
  const report=verify(data,r);
  if(kept)assert.equal(digest(kept),digest(data));
  if(mode==='--write')save(observations,data);
  console.log(report,data.costs);
}
