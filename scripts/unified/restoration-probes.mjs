// Offline counterfactual. From X the withheld command B failed to
// change the interior. Try every distinct intervention previously
// observed to work, followed by B. Never enter the learner's memory.
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {digest,read,save} from './harness.mjs';
import {mentors,decode} from './distill-records.mjs';
import {readProbes,consequence} from './precedence-probes.mjs';
import {signature,pixels,bench} from './interventions.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';

const file=(dir,m)=>join(dir,'restoration',m.code+'.json.gz');
export const command=e=>({d:e.d,...e.xy&&{p:e.xy}});
export function central(a,b,w){
  if(!a||!b||a.length!==b.length)return;
  const h=a.length/w,r=Math.ceil(Math.min(w,h)/16);
  for(let y=r;y<h-r;y++)for(let x=r;x<w-r;x++){
    const i=y*w+x;
    if(a[i]!==b[i])return true;
  }
  return false;
}
// The reference selects which failed action to study. Neither the
// identity of the teacher's preparation nor the outcome after that
// preparation enters the alternatives or their features.
export function questions({events},controls){
  const results=[],available=new Map(),rows=new Map(controls.map(t=>[t.index,t]));
  let start=0;
  for(const [i,x] of events.entries()){
    if(!events[i+1])break;
    const r=rows.get(i);
    if(!Number.isInteger(x.d)||x.credit){
      available.clear();
      start=i+1;
      continue;
    }
    if(r&&!r.same&&!r.credit&&central(x.frame,r.frame,x.w)===false){
      const b=command(events[i+1]),key=opKey(b);
      const candidates=[...available].filter(([k,j])=>k!==key&&x.menu.includes(events[j].d)).map(([,j])=>j);
      if(available.has(key)&&candidates.length)
        results.push({index:i,start,failed:r.after,target:i+1,candidates});
    }
    if(central(x.frame,events[i+1].frame,x.w))available.set(opKey(command(x)),i);
  }
  return results;
}
const image=s=>({id:signature(s),frame:pixels(s),w:s.frame[0].length,menu:s.availableActionIds,
  state:s.state,level:s.level,earned:s.levelsCompleted});
function confirm(t){
  assert.equal(digest({frame:decode(t.frame,t.w),level:t.level,levelsCompleted:t.earned,
    state:t.state,availableActionIds:t.menu}),t.id);
}
const allowed=(state,d)=>state.state==='NOT_FINISHED'&&state.menu.includes(d);
export function verify(m,ref,output){
  const {events}=ref.source;
  assert.equal(output.hash,m.hash);
  assert.equal(output.parent,ref.proof);
  assert.equal(output.proof,digest(output.rows));
  const cases=questions(ref.source,ref.rows);
  assert.equal(output.rows.length,cases.length);
  let tested=0,probes=0;
  for(const [j,c] of cases.entries()){
    const {index:i,target,candidates}=c;
    const {question,trials}=output.rows[j];
    assert.deepEqual(c,question);
    const control=ref.rows.find(t=>t.index===i);
    consequence(m,ref.source,control);
    assert.deepEqual(trials.map(t=>t.preparation),candidates);
    for(const t of trials){
      assert.equal(t.from,control.from);
      assert.equal(t.from,t.restored);
      const {after,next}=t,at=m.steps[i].level;
      confirm(after);
      assert(events[i].menu.includes(events[t.preparation].d));
      assert([at-1,at].includes(after.earned));
      assert.equal(!!next,after.earned===at-1&&allowed(after,events[target].d));
      if(next){
        confirm(next);
        assert([at-1,at].includes(next.earned));
        tested++;
      }
      if(opKey(command(events[t.preparation]))===opKey(command(events[i]))){
        assert.equal(after.id,events[i].ref);
        assert.equal(next?.id,events[target].ref);
      }
      probes++;
    }
  }
  assert.equal(output.paid,output.demo+probes+tested+output.attempted+output.repeated);
  assert.equal(output.demo,cases.length?m.steps.length:0);
  if(cases.length)assert.equal(output.end,m.steps.at(-1).after);
  return output;
}
// Restoration for long command histories. A public reset must reproduce
// the recorded opening of this episode. Re-execute and verify every
// intermediate observation before admitting a new intervention.
export async function restartAt(m,index,tools){
  const {call,costs,expected,advance,prefix}=tools;
  const start=m.steps.findIndex(t=>t.level===m.steps[index].level);
  assert(start>=0&&start<=index);
  costs.attempted++;
  let state=await call({action:'reset'});
  if(signature(state)!==expected(start)){
    costs.rebuild++;
    return {state:await prefix(index),restoration:'prefix'};
  }
  costs.reset++;
  for(let j=start;j<index;j++){
    state=await advance(j);
    costs.repeated++;
  }
  assert.equal(signature(state),expected(index));
  return {state,restoration:'reset'};
}
export async function probe(dir,m,make=dispatcher,{restart=false,progress}={}){
  const path=file(dir,m),ref=readProbes(dir,m);
  if(existsSync(path))return verify(m,ref,read(path));
  const questionsByIndex=new Map(questions(ref.source,ref.rows).map(c=>[c.index,c]));
  const rows=[],h=questionsByIndex.size&&make(m.seed);
  const {call,costs,prefix,advance,restore,expected}=bench(h,m);
  let end,demo=0;
  try{
    if(h){
      let s=await prefix(0);
      for(const [i,e] of ref.source.events.entries()){
        const question=questionsByIndex.get(i);
        assert.equal(signature(s),expected(i));
        if(question){
          const trials=[],from=signature(s);
          for(const preparation of question.candidates){
            const a=m.steps[preparation],b=m.steps[question.target];
            assert(s.availableActionIds.includes(a.action));
            const u=await call(a),after=image(u);
            let returned;
            let v,next,again=u,rebuild=u.levelsCompleted!==s.levelsCompleted;
            if(!rebuild&&allowed(after,b.action)){
              v=await call(b);
              next=image(v);
              if(restart&&next.earned===after.earned)
                returned=await restartAt(m,i,{call,costs,expected,advance,prefix});
              else if(next.earned!==after.earned||!v.canUndo)rebuild=true;
              else{
                costs.attempted++;
                again=await call({action:'undo'});
                if(signature(again)!==after.id)rebuild=true;
                else costs.undo++;
              }
            }
            returned??=await restore(i,again,rebuild,false);
            s=returned.state;
            assert.equal(signature(s),from);
            trials.push({from,preparation,after,next,restoration:returned.restoration,restored:signature(s)});
          }
          rows.push({question,trials});
          progress?.(m.code,i,rows.length,questionsByIndex.size,costs.paid,costs.reset);
        }
        s=await advance(i);
        demo++;
      }
      assert.equal(s.state,'WIN');
      end=signature(s);
    }
    const result=verify(m,ref,{hash:m.hash,parent:ref.proof,proof:digest(rows),rows,end,demo,...costs});
    save(path,result);
    return result;
  }finally{if(h)h.close()}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,offset='0',total='1',games,method]=process.argv.slice(2);
  for(const [i,m] of mentors.entries()){
    if(games?!games.split(',').includes(m.code):i%Number(total)!==Number(offset))continue;
    try{
      const t=await probe(dir,m,dispatcher,{restart:method==='--restart',progress:method?console.log:undefined});
      console.log(m.code,t.rows.length,t.rows.flatMap(r=>r.trials).length,t.paid,t.undo,t.repeated,t.rebuild);
    }catch(error){console.error(m.code,error);process.exitCode=1}
  }
}
