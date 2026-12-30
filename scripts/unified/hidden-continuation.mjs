// If one initially silent action changes a later response, identify what
// survives a change of first action, undo and reset. All prefixes originate
// in known, fully replayed admissions. No access to the environment state.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {admitted} from './observed-repertoire.mjs';
import {bench,signature} from './interventions.mjs';
import {digest,read,save} from './harness.mjs';
import {count} from './hidden-prefix.mjs';

const input=({action,point})=>({action,...point&&{point}});
const same=(s,expect)=>signature(s)===expect;
export function choices(entry,menu){
  const other=menu.filter(d=>d!==6&&!entry.actions.some(t=>t.action===d));
  const all=[...entry.actions,...other.map(action=>({action}))];
  return [
    {policy:'omit',steps:[]},
    ...all.map((t,i)=>({policy:'substitute',probe:i,steps:[t]})),
    ...['undo','reset'].flatMap(action=>all.map((t,i)=>({policy:action,probe:i,steps:[t,{action}]})))
  ];
}

async function attempt(b,row,item,end,choice){
  const {index,before}=item;
  const initial=await b.prefix(index);
  assert(same(initial,before));
  const path=[],first=[];
  let s=initial;
  for(const step of choice.steps){
    if(s.levelsCompleted!==initial.levelsCompleted)return {choice,reason:'earlier-credit',first};
    if(step.action==='undo'&&!s.canUndo)return {choice,reason:'no-undo',first};
    if(typeof step.action==='number'&&(!s.availableActionIds.includes(step.action)||s.state!=='NOT_FINISHED'))
      return {choice,reason:'unavailable',first};
    s=await b.call(step);first.push(signature(s));
  }
  const aligned=same(s,before);
  const finish=reason=>({choice,first,aligned,reason,follow:path[0],tail:path.length,
    identified:path.length>0&&path[0]===row.steps[index+1]?.after,hash:digest(path)});
  if(s.levelsCompleted>initial.levelsCompleted)return finish('earlier-credit');
  for(let i=index+1;i<end;i++){
    if(s.state==='GAME_OVER')return finish('stopped');
    const t=row.steps[i];
    if(typeof t.action!=='number'||!s.availableActionIds.includes(t.action))return finish('unavailable');
    s=await b.call(input(t));
    const mark=signature(s);path.push(mark);
    if(choice.policy==='substitute'&&choice.probe===0)assert.equal(mark,t.after);
    if(s.levelsCompleted>initial.levelsCompleted)return finish('credit');
  }
  return finish(s.state==='GAME_OVER'?'stopped':'open');
}

export function summary(trials){
  const table={};
  for(const t of trials){
    const a=table[t.choice.policy]??={cases:0,unavailable:0,credited:0,same:0,reply:0,continued:0};
    a.cases++;
    if(t.reason==='unavailable'||t.reason==='no-undo'){a.unavailable++;continue}
    a.credited+=+(t.reason==='credit');
    if(!t.aligned)continue;
    a.same++;a.reply+=+t.identified;a.continued+=+(t.reason==='credit');
  }
  return table;
}
export async function continueFrom(folder){
  const {rows,manifest}=admitted(folder);
  const data=[],checks=[];
  for(const id of ['U602a','U602b']){
    const trials=read('docs/unified/evidence/'+id+'-pairs.json.gz');
    assert.equal(digest(trials.data),trials.records);
    assert.deepEqual(count(trials.data),trials.summary);
    assert.equal(manifest.source,trials.source);
    checks.push(trials.records);
    for(const x of trials.data){
      const row=rows.find(r=>r.code===x.code);
      assert.equal(row.hash,x.hash);
      for(const item of x.items.filter(t=>t.evidence.altered)){
        const i=item.index,stop=row.steps.findIndex((t,j)=>j>i&&t.level!==item.level);
        const end=stop<0?row.steps.length:stop;
        assert(end>i+1);
        const h=dispatcher(row.seed),b=bench(h,row);
        try{
          const opening=await b.prefix(i);
          const results=[];
          for(const c of choices(item,opening.availableActionIds))
            results.push(await attempt(b,row,item,end,c));
          assert.equal(results[1].reason,'credit');
          data.push({code:x.code,hash:x.hash,index:i,end,opening:item.before,results,
            costs:b.costs,summary:summary(results)});
        }finally{h.close()}
      }
    }
  }
  return {source:manifest.source,checks,data};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [folder,target]=process.argv.slice(2);
  const q=await continueFrom(folder);
  if(target)save(target,q);
  for(const r of q.data)console.log(r.code,r.index,JSON.stringify(r.summary),r.costs.paid);
}
