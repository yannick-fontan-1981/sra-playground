// Physical affordances, measured independently of the teacher's choice.
// For each demonstrated level opening, test the same observable address
// set the common reasoner can generate. Never label an untried site inert.
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {digest,read,save} from './harness.mjs';
import {mentors,recordAt,decode} from './distill-records.mjs';
import {bench,signature,pixels,visible} from './interventions.mjs';
import {scan,move} from '../../src/gsa/factors/scene.mjs';

export function commands(scene,menu){
  const direct=menu.filter(d=>move(d)||d===5).map(d=>({d}));
  if(!menu.includes(6))return direct;
  return direct.concat(scene.objects.map(t=>({d:6,p:t.point})));
}
const sceneOf=a=>scan(decode(a.frame,a.w));
const file=(dir,m)=>join(dir,'openings',m.code+'.json.gz');
const isFirst=(events,i)=>i===0||events[i-1].credit;
const request=({d,p})=>({action:d,...p&&{point:{x:p[0],y:p[1]}}});
function evidence(s){
  const {frame,...rest}=visible(s);
  return {...rest,w:frame[0].length,frame:pixels(s)};
}
export function verify(m,{events},record){
  const {hash,end,rows,observations,costs}=record;
  assert.equal(hash,m.hash);
  assert.equal(end,m.steps.at(-1).after);
  assert.equal(record.proof,digest(rows));
  for(const [id,t] of Object.entries(observations)){
    assert.equal(id,signature({...t,frame:decode(t.frame,t.w)}));
  }
  const opened=new Set();
  let n=0;
  for(let i=0;i<events.length;i++){
    if(!isFirst(events,i))continue;
    const a=events[i],s=sceneOf(a);
    for(const command of commands(s,a.menu)){
      const r=rows[n++];
      assert.equal(r.index,i);
      assert.deepEqual(r.command,command);
      assert.equal(r.from,i?events[i-1].ref:m.opening);
      assert.equal(r.restored,r.from);
      assert(['prefix','undo','reset'].includes(r.restoration));
      const z=observations[r.after];
      assert(z);
      opened.add(r.after);
      assert.equal(r.credit,z.levelsCompleted>m.steps[i].level-1);
      if(r.credit)assert.equal(r.restoration,'prefix');
      if(a.d===command.d&&String(a.xy)===String(command.p))assert.equal(r.after,a.ref);
    }
  }
  assert.equal(n,rows.length);
  assert.equal(opened.size,Object.keys(observations).length);
  for(const [key,method] of [['rebuild','prefix'],['undo','undo'],['reset','reset']]){
    assert.equal(costs[key],rows.filter(t=>t.restoration===method).length);
  }
  assert.equal(costs.paid,m.steps.length+n+costs.attempted+costs.repeated);
  assert.equal(costs.repeated,rows.reduce((s,r)=>s+(r.restoration==='prefix'?r.index:0),0));
  return record;
}
export function readOpenings(dir,m){
  const source=recordAt(dir,m);
  return {source,...verify(m,source,read(file(dir,m)))};
}
export async function examine(dir,m,make=dispatcher,progress=()=>{}){
  const path=file(dir,m);
  if(existsSync(path))return readOpenings(dir,m);
  const source=recordAt(dir,m),{events}=source,h=make(m.seed);
  const {costs,call,expected,advance,prefix,restore}=bench(h,m);
  try{
    const rows=[],observations={};
    let s=await prefix(0);
    for(const index of m.steps.keys()){
      const a=events[index],from=expected(index);
      assert.equal(signature(s),from);
      assert.equal(pixels(s),a.frame);
      if(isFirst(events,index)){
        const choices=commands(sceneOf(a),s.availableActionIds);
        for(const command of choices){
          assert.equal(signature(s),from);
          const result=await call(request(command));
          const credit=result.levelsCompleted>s.levelsCompleted;
          const after=signature(result);
          observations[after]??=evidence(result);
          const {state,restoration}=await restore(index,result,credit,true,true);
          s=state;
          const restored=signature(s);
          assert.equal(restored,from);
          rows.push({index,command,from,after,credit,restoration,restored});
        }
        progress(m.code,m.steps[index].level,choices.length,costs.paid,costs.rebuild);
      }
      s=await advance(index);
    }
    assert.equal(s.state,'WIN');
    const record=verify(m,source,{rows,proof:digest(rows),hash:m.hash,end:signature(s),observations,costs});
    save(path,record);
    return record;
  }finally{h.close()}
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,offset='0',total='1',selection]=process.argv.slice(2);
  const names=selection?.split(',');
  for(const [i,m] of mentors.entries()){
    if(names?!names.includes(m.code):i%Number(total)!==Number(offset))continue;
    try{
      const r=await examine(dir,m,dispatcher,console.log);
      console.log('done',m.code,r.rows.length,r.costs.paid,r.costs.reset,r.costs.rebuild,r.proof.slice(0,10));
    }catch(e){console.error(m.code,e);process.exitCode=1}
  }
}
