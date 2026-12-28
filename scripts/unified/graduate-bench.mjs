// Off-policy, retrospective HID investigations. The logged action is
// a witnessed proposal. Create alternatives from its public prefix only.
// Never restore a hidden snapshot or give fork results to the acting pilot.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {read,save,digest,evidence,matchSet,check} from './harness.mjs';
import {bench,signature,pixels} from './interventions.mjs';
import {replay as record,inspect} from './distill-records.mjs';
import {cohort} from './self-teaching.mjs';

const population=read(evidence+'U146s-results.json.gz').arms.find(r=>r.manifest.policy==='counted-factoredrelative');
export const sources=matchSet(population.rows.filter(r=>cohort.fresh.includes(r.code)),cohort.fresh);
for(const r of sources){
  check(r);assert(r.finished&&r.view==='native');
  assert.equal(r.intents.length,r.steps.length);
}
const same=(a,b)=>a.action===b.action&&a.point?.x===b.point?.x&&a.point?.y===b.point?.y;
const turn=[0,4,3,1,2];
export function questions(board,decision,previous,index){
  const {availableActionIds:menu,state,frame}=board;
  const {action:d,point:p}=decision;
  const list=[];
  if(state!=='NOT_FINISHED')return list;
  const offer=(kind,action,point)=>{
    const command={action,...point&&{point}};
    if(!menu.includes(action)||same(command,decision)||list.some(t=>same(t.command,command)))return;
    list.push({kind,command});
  };
  if(previous)offer('repeat',previous.action,previous.point);
  if(d>=1&&d<=4){
    const lateral=turn[d],inverse=turn[lateral];
    offer('perpendicular',index%2?lateral:turn[inverse]);
    offer('reverse',inverse);
  }
  if(p){
    const {x,y}=p;
    const inside=(a,b)=>a>=0&&b>=0&&b<frame.length&&a<frame[b].length;
    // A neighbouring point can select the same region. A point across
    // a colour boundary tests whether position or object matters.
    const directions=[[1,0],[0,1],[-1,0],[0,-1]];
    const points=[];
    for(let r=1;r<=Math.max(frame.length,frame[0].length);r++)for(let j=0;j<4;j++){
      const [u,v]=directions[(index+j)%4],a=x+r*u,b=y+r*v;
      if(inside(a,b))points.push({x:a,y:b});
    }
    const local=points.find(t=>frame[t.y][t.x]===frame[y][x]);
    const different=points.find(t=>frame[t.y][t.x]!==frame[y][x]);
    if(local)offer('same-tone',6,local);
    if(different)offer('boundary',6,different);
  }
  for(const a of menu)if(a!==6&&a!==7)offer('alternative',a);
  if(menu.includes(6)&&!p)offer('different-channel',6,{x:frame[0].length>>1,y:frame.length>>1});
  return list.slice(0,p?3:2);
}
function skim(x){
  return {hash:signature(x),state:x.state,version:x.level,won:x.levelsCompleted,menu:x.availableActionIds};
}
export function validate(r,file){
  assert.equal(file.source,r.hash);
  assert.equal(file.proof,digest(file.rows));
  assert.equal(file.end,r.steps.at(-1).after);
  assert.equal(file.rows.length,r.steps.length);
  for(let i=0;i<file.rows.length;i++){
    const t=file.rows[i];
    const from=i?r.steps[i-1].after:r.opening;
    assert.equal(t.index,i);
    assert.equal(t.before.hash,from);
    assert.equal(t.after.hash,r.steps[i].after);
    for(let {kind,command,result,restored,method,frame}of t.forks){
      assert(kind&&!same(command,r.steps[i]));
      assert(t.before.menu.includes(command.action));
      assert.equal(restored,from);
      assert(['prefix','undo','reset'].includes(method));
      assert.equal(typeof frame,'string');
      assert.equal(result.won-t.before.won,Number(result.won>t.before.won));
    }
  }
  return file;
}
export async function audit(r,source,ask=questions){
  inspect(r,source);
  const h=dispatcher(r.seed);
  const {call,costs,prefix,advance,restore}=bench(h,r);
  try{
    let current=await prefix(0),opening=true,previous;
    const rows=[];
    for(const [index,step]of r.steps.entries()){
      const from=index?r.steps[index-1].after:r.opening;
      assert.equal(signature(current),from);
      assert.equal(pixels(current),source.events[index].frame);
      const before=skim(current),forks=[];
      const requested=ask(current,step,previous,index);
      for(const {kind,command}of requested){
        const alt=await call(command),credit=alt.levelsCompleted>before.won;
        const result=skim(alt),frame=pixels(alt);
        const back=await restore(index,alt,credit,opening,opening&&!forks.length);
        current=back.state;
        assert.equal(signature(current),from);
        forks.push({kind,command,result,frame,method:back.restoration,restored:signature(current)});
      }
      current=await advance(index);
      const after=skim(current);
      rows.push({index,before,after,forks});
      opening=after.won>before.won;
      previous=opening?undefined:step;
    }
    assert.equal(current.state,'WIN');
    return validate(r,{source:r.hash,events:source.proof,rows,proof:digest(rows),end:signature(current),costs});
  }finally{h.close()}
}
export const file=(dir,c)=>join(dir,c+'.json.gz');
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,list,records]=process.argv.slice(2);
  for(const code of list.split(',')){
    const r=sources.find(t=>t.code===code);assert(r);
    const source=await record(r,records),path=file(dir,code);
    const data=existsSync(path)?validate(r,read(path)):await audit(r,source);
    assert.equal(data.events,source.proof);
    save(path,data);
    console.log(code,data.rows.length,data.rows.flatMap(t=>t.forks).length,JSON.stringify(data.costs));
  }
}
