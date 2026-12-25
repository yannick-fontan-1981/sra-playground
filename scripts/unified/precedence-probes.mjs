// Out-of-score chronological control. In X-A-Y-B-Z, would B have had
// the same effect from X? The game is never asked to expose a state,
// to invert an operation or to resume an unseen intermediate level.
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {digest,read,save} from './harness.mjs';
import {mentors,recordAt,decode} from './distill-records.mjs';

const publicPart=({frame,level,levelsCompleted,state,availableActionIds})=>
  ({frame,level,levelsCompleted,state,availableActionIds});
const encode=s=>s.frame.flat().map(t=>t.toString(16)).join('');
export const placebo=(a,b)=>a.d===b.d&&String(a.xy)===String(b.xy);
export function eligible(a,b){
  return !!(a&&b&&!a.credit&&typeof a.d==='number'&&typeof b.d==='number'&&a.menu.includes(b.d));
}
const send=(h,k)=>h.send(typeof k.action==='string'?{type:k.action}:
  {type:'action',actionId:k.action,...k.point&&{data:k.point}});
// The reverse comparison asks what repeating the *last* command from
// the current state would do, even where the teacher chose to change.
export function candidate(events,i,mode='precedence'){
  const a=events[i];
  if(mode==='precedence')return eligible(a,events[i+1])?i+1:undefined;
  assert.equal(mode,'repeat');
  const last=events[i-1];
  if(last&&!last.credit&&typeof last.d==='number'&&typeof a.d==='number'&&a.menu.includes(last.d))return i-1;
}
const file=(dir,m,mode)=>join(dir,mode,m.code+'.json.gz');
// Reconstruct the public outcome independently of its author's label.
// A successful contact replaces the image with the next opening.
export function consequence(m,source,row){
  const i=row.index;
  const a=source.events[i],level=m.steps[i].level;
  if(row.credit){
    const reached=m.steps.find((k,j)=>k.level===level&&source.events[j].credit);
    assert(reached&&reached.after===row.after);
    return 'advance';
  }
  const view={frame:decode(row.frame,a.w),level,levelsCompleted:level-1,state:'NOT_FINISHED',availableActionIds:a.menu};
  if(digest(view)===row.after)return 'continue';
  assert.equal(digest({...view,state:'GAME_OVER'}),row.after);
  return 'stopped';
}
export function verify(m,observations,output,mode='precedence'){
  assert.equal(output.hash,m.hash);
  assert.equal(output.proof,digest(output.rows));
  assert.equal(output.end,m.steps.at(-1).after);
  const wanted=observations.events.flatMap((e,i)=>candidate(observations.events,i,mode)!=null?[i]:[]);
  assert.deepEqual(output.rows.map(t=>t.index),wanted);
  for(const c of output.rows){
    const i=c.index,a=observations.events[i],b=observations.events[candidate(observations.events,i,mode)];
    assert.equal(c.from,i?m.steps[i-1].after:m.opening);
    assert.equal(c.reference,b.ref);
    assert.equal(c.same,placebo(a,b));
    if(c.same){assert.equal(c.after,a.ref);assert.equal(c.credit,a.credit)}
    if(!c.credit)assert.equal(c.frame.length,a.w*a.h);
    assert.equal(c.restored,c.from);
  }
  return output;
}
export function readProbes(dir,m,mode='precedence'){
  const source=recordAt(dir,m);
  return {source,...verify(m,source,read(file(dir,m,mode)),mode)};
}
export async function probe(dir,m,make=dispatcher,mode='precedence'){
  const path=file(dir,m,mode);
  if(existsSync(path))return readProbes(dir,m,mode);
  const source=recordAt(dir,m);
  const {events}=source,h=make(m.seed);
  let paid=0,repeated=0,undo=0,reset=0,rebuild=0;
  const call=k=>{paid++;return send(h,k)};
  const id=s=>digest(publicPart(s));
  async function prefix(n){
    let s=await h.send({type:'load',code:m.code,level:1});
    assert.equal(id(s),m.opening);
    for(let i=0;i<n;i++){
      s=await call(m.steps[i]);
      assert.equal(id(s),m.steps[i].after);
      repeated++;
    }
    return s;
  }
  try{
    const rows=[];
    let s=await prefix(0),start=0;
    for(const [index,k] of m.steps.entries()){
      const a=events[index],substitute=candidate(events,index,mode);
      const from=index?m.steps[index-1].after:m.opening;
      assert.equal(id(s),from);
      assert.equal(encode(s),a.frame);
      if(substitute!=null){
        const b=events[substitute],same=placebo(a,b);
        const effect=same?undefined:await call(m.steps[substitute]);
        const credit=effect?effect.levelsCompleted>s.levelsCompleted:a.credit;
        let restoration='shared';
        if(effect){
          let restored;
          if(!credit&&effect.canUndo){
            const z=await call({action:'undo'});
            if(id(z)===from){restored=z;undo++;restoration='undo'}
          }
          if(!restored&&!credit&&start===index){
            const z=await call({action:'reset'});
            if(id(z)===from){restored=z;reset++;restoration='reset'}
          }
          if(!restored){restored=await prefix(index);rebuild++;restoration='prefix'}
          s=restored;
        }
        assert.equal(id(s),from);
        rows.push({index,from,reference:b.ref,same,credit,after:effect?id(effect):a.ref,
          ...!credit&&{frame:effect?encode(effect):events[index+1].frame},restoration,restored:id(s)});
      }
      s=await call(k);
      assert.equal(id(s),k.after,'reference no longer reproduced at '+m.code+' '+index);
      if(k.film)assert.equal(digest(s.frames),k.film);
      if(a.credit)start=index+1;
    }
    assert.equal(s.state,'WIN');
    const result=verify(m,source,{rows,proof:digest(rows),hash:m.hash,end:id(s),paid,repeated,undo,reset,rebuild},mode);
    save(path,result);
    return result;
  }finally{h.close()}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,offset='0',total='1',selection,mode='precedence']=process.argv.slice(2);
  assert(['repeat','precedence'].includes(mode));
  const subset=selection==='all'?undefined:selection?.split(',');
  for(const [i,m] of mentors.entries()){
    if(subset?!subset.includes(m.code):i%Number(total)!==Number(offset))continue;
    try{
      const a=await probe(dir,m,dispatcher,mode);
      console.log(m.code,a.rows.length,a.paid,a.undo,a.reset,a.rebuild,a.proof.slice(0,10));
    }catch(e){console.error(m.code,e);process.exitCode=1}
  }
}
