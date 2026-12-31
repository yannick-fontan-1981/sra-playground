// Scheduling and one-at-a-time withdrawals only, never a selector for
// an action. The intervention is fixed BEFORE the first observation.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {openCode} from './discovery-roster.mjs';
import {runAdmissions} from './open-batches.mjs';
import {read,digest} from './harness.mjs';
import {examine} from './coexistence.mjs';
import {file} from './coexistence-verdict.mjs';

export const accounts={restored:{},small:{narrow:true},tail:{reserveTail:true},
  both:{narrow:true,reserveTail:true},direct:{direct:true}};
export const groups=['west','south','east','north'];
let evidence;
function baseline(code){
  openCode(code);
  evidence??=read(file);
  const x=evidence.items.find(t=>t.arm==='relay'&&t.origin.code===code);
  assert.equal(x.seal,digest(x.result));
  assert.equal(x.source,evidence.index.source);
  return x.result;
}
export function allocation(ids,group){
  assert(groups.includes(group));
  return ids.filter((_,i)=>i%groups.length===groups.indexOf(group));
}
export async function measure(group,code){
  const h=baseline(code);
  if(Object.hasOwn(accounts,group)){
    const r=await examine('relay',code,accounts[group]);
    if(group==='restored'){
      assert.equal(r.hash,h.hash);
      assert.deepEqual(r.data,h.data);
    }
    return r;
  }
  const tests=allocation(h.data.interest,group),replies=[];
  for(const id of tests){
    try{
      const r=await examine('relay',code,{withdraw:[id]});
      assert(!r.data.used.includes(id),'Still consulted after removal');
      const {won,finished,hash,stopped,steps,cost,data,proof,cpuUs,elapsedMs,duration}=r;
      const first=r.events.findIndex((e,i)=>digest([e.actual])!==digest([h.events[i]?.actual]));
      const at=first>=0?first:steps.length!==h.steps.length?Math.min(steps.length,h.steps.length):-1;
      if(at>=0)assert.equal(h.events[at]?.input,r.events[at]?.input);
      const before=at>=0?h.events[at]:undefined,after=at>=0?r.events[at]:undefined;
      replies.push({id,won,finished,hash,stopped,steps,cost,data,proof,cpuUs,elapsedMs,duration,
        ...at>=0&&{at:at+1,prior:before?.actual,now:after?.actual,reasons:after?.reasons,public:before?.input}});
    }catch(error){
      // A private assumption which fails when a rule disappears is a
      // defect in the intervention, never a loss of the corresponding game.
      replies.push({id,invalid:error.message.slice(0,125),where:error.stack.split('\n')[1]?.split('/').at(-1)});
    }
  }
  return {code,hash:h.hash,replies};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await runAdmissions(import.meta.url,[...Object.keys(accounts),...groups],measure,
    {accounts,groups,file,selected:'all terms targeted or used on the frozen public relay'});
