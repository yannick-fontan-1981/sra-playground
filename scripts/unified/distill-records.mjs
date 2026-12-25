// Formation hors ligne. Jamais chargé par le décideur. Les cadres publics
// reconstruits restent locaux. Seules les abstractions après exclusion du
// destinataire et de ses proches peuvent entrer dans un nouvel essai.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {read,save,evidence,digest,game} from './harness.mjs';

export const mentors=read(evidence+'U60-mentors.json.gz');
const observable=({frame,level,levelsCompleted,state,availableActionIds})=>
  ({frame,level,levelsCompleted,state,availableActionIds});
const encode=frame=>frame.flat().map(x=>x.toString(16)).join('');
export const decode=(frame,width)=>frame.match(new RegExp('.{'+width+'}','g')).map(s=>[...s].map(c=>parseInt(c,16)));
export function inspect(m,trace){
  assert.equal(digest(m.steps),m.hash);
  assert.equal(trace.mentor,m.hash);
  assert.equal(trace.events.length,m.steps.length);
  assert.equal(trace.events.filter(e=>e.credit).length,m.levels);
  assert.equal(trace.proof,digest(trace.events));
  for(const [i,e] of trace.events.entries()){
    const step=m.steps[i];
    assert.equal(e.d,step.action);
    assert.deepEqual(e.xy,step.point?[step.point.x,step.point.y]:undefined);
    assert.equal(e.ref,step.after);
    assert.equal(e.frame.length,e.w*e.h);
  }
}
export function recordAt(dir,m){
  const trace=read(join(dir,m.code+'.json.gz'));
  inspect(m,trace);return trace;
}
export async function replay(m,dir){
  const file=join(dir,m.code+'.json.gz');
  if(existsSync(file))return recordAt(dir,m);
  const h=dispatcher(m.seed);
  const events=[];
  try{
    let s=await h.send({type:'load',code:m.code,level:1});
    assert.equal(digest(observable(s)),m.opening);
    assert.equal(s.levelsCompleted,0);
    assert.equal(m.levels,game.get(m.code).levels);
    for(const k of m.steps){
      const host=typeof k.action==='string';
      const before=s;
      assert.equal(s.level,k.level);
      if(host)assert(['undo','reset'].includes(k.action));
      else assert(s.availableActionIds.includes(k.action));
      s=await h.send(host?{type:k.action}:{type:'action',actionId:k.action,...(k.point?{data:k.point}:{})});
      assert.equal(digest(observable(s)),k.after);
      if(k.film)assert.equal(digest(s.frames),k.film);
      const credit=s.levelsCompleted>before.levelsCompleted;
      events.push({w:before.frame[0].length,h:before.frame.length,frame:encode(before.frame),
        menu:before.availableActionIds,d:k.action,...(k.point?{xy:[k.point.x,k.point.y]}:{}),
        changed:k.changed,credit,ref:k.after});
    }
    assert.equal(s.state,'WIN');
    const trace={mentor:m.hash,proof:digest(events),events};
    inspect(m,trace);save(file,trace);return trace;
  }finally{h.close()}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,offset=0,total=1]=process.argv.slice(2);
  for(const [i,m] of mentors.entries()){
    if(i%Number(total)!==Number(offset))continue;
    const v=await replay(m,dir);
    console.log(m.code,m.levels,v.events.length,v.proof.slice(0,12));
  }
}
