// A preferred continuation is the one documented by a winning
// demonstration. Alternatives are NOT labelled as losing states.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,digest,sum} from './harness.mjs';
import {successes} from './success-contrasts.mjs';
import {reference} from './teaching-sources.mjs';
import {decode,inspect} from './distill-records.mjs';
import {summarize,contrast,names} from '../../src/gsa/factors/scene-order.mjs';

export const type=d=>d===6?'point':d===5?'operate':'move';
export function alternatives(t,u,a){
  if(!u||t.credit||a.after.state!=='NOT_FINISHED'||t.frame===u.frame||t.w!==u.w||t.h!==u.h)return [];
  const current=new Set([t.frame,u.frame]),out=[];
  for(const q of a.forks){
    const d=q.command.action;
    if(!Number.isInteger(d)||d<1||d>6||current.has(q.frame)||
       q.result.won!==a.after.won||q.result.state!==a.after.state||
       q.result.menu.join()!==a.after.menu.join())continue;
    assert(t.menu.includes(d));
    assert.equal(q.frame.length,t.w*t.h);
    assert.equal(q.restored,a.before.hash);
    current.add(q.frame);
    out.push(q);
  }
  return out;
}
export function extract({source,trace,audit}){
  inspect(source,trace);
  assert.equal(audit.rows.length,trace.events.length);
  const cases=[],cache=new Map();
  const describe=(image,w)=>{
    if(!cache.has(image))cache.set(image,summarize(decode(image,w)));
    return cache.get(image);
  };
  for(const [i,t]of trace.events.entries()){
    const u=trace.events[i+1],a=audit.rows[i],rivals=alternatives(t,u,a);
    if(!rivals.length)continue;
    assert.equal(a.after.hash,t.ref);
    assert.equal(source.steps[i].level,source.steps[i+1].level);
    const goal=describe(u.frame,u.w),origin=describe(t.frame,t.w);
    const reply=q=>{
      const after=describe(q.frame,t.w);
      return {kind:q.kind,channel:type(q.command.action),target:0,
        terms:[contrast(goal,after),contrast(after,goal)],
        change:[contrast(after,origin),contrast(origin,after)]};
    };
    cases.push({i,level:source.steps[i].level,opening:!i||source.steps[i-1].level!==source.steps[i].level,
      creditNext:!!u.credit,channel:type(t.d),choices:rivals.map(reply),
      preferred:[contrast(goal,origin),contrast(origin,goal)]});
  }
  return {code:source.code,hash:source.hash,cases,read:cache.size};
}
export function assemble(cache){
  return successes.map(code=>{
    const item=extract(cache?read(join(cache,code+'.json.gz')):reference(code));
    assert.equal(item.code,code);
    return item;
  });
}
if(import.meta.main){
  const [file,cache]=process.argv.slice(2);
  const examples=assemble(cache);
  const data=examples.flatMap(t=>t.cases);
  if(file)save(file,examples);
  console.log({hash:digest(examples),features:names.flat().length,groups:examples.filter(t=>t.cases.length).length,
    states:sum(examples,t=>t.read),decisions:data.length,contrasts:sum(data,t=>t.choices.length)});
}
