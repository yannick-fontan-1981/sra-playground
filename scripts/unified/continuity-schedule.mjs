// Frozen chronology for C. The only permitted feedback for a new
// acquisition is the public receipt of the corresponding training arm.
import assert from 'node:assert/strict';
import {blank,update,reconstruct,withoutBatch} from '../../src/gsa/knowledge/common/temporal-records.mjs';
import {seal,open,checksum} from './continuity-seals.mjs';
import {presentations} from './continuity-draw.mjs';

const cold=reconstruct(blank).parent;
export const origin=seal(cold);
export const generation=['inquiry','ordinary','forget','repeat','specific'];
export const bytes=data=>Buffer.byteLength(JSON.stringify(data));
const hist=()=>({log:blank,parent:cold,local:cold});
const serialized=x=>JSON.parse(JSON.stringify(x));
function scramble(source){
  const other=structuredClone(source);
  for(const t of other.entries)for(const c of t.cards)
    for(const fact of c.conditions.necessary)if(fact[0]==='service')fact[2]=!fact[2];
  return other;
}
const arms={
  prior:['base',{}],
  kept:['parent',{}],
  withdraw:['parent',{withdraw:true}],
  collapse:['parent',{representation:'forget'}],
  neither:['parent',{withdraw:true,representation:'forget'}],
  full:['parent',{representation:'full'}],
  direct:['parent',{direct:true}],
  flat:['parent',{flat:true}],
  simple:['base',{fixed:['available','continuous']}],
  single:['base',{fixed:['available','constant']}],
  shuffled:['inverted',{}],
  common:['broad',{}],
  noMarks:['parent',{unbind:true}],
  noSocket:['parent',{unlinked:true}],
  separate:['local',{}],
  trust:['parent',{abstain:true}],
  active:['parent',{challenge:true}],
  noRetry:['parent',{noRestart:true}],
  priorNoRetry:['base',{noRestart:true}]
};
export const boundaries=['T0','M1','M2','M3'];
export const scores=['M0','M1','M2','M3','M1withdraw','M2withdraw','M1local','M2local',
  'T5a','T5b','T5c','ordinary','forget','repeat','specific',...Object.keys(arms)];
export const prefix=(snapshot,examples,options)=>checksum([snapshot.sha256,
  examples.map(t=>checksum(t.view)),options]);
const assessment=(name,memory,problems,options={})=>({
  type:'evaluation',name,snapshot:seal(memory),problems,options
});

function revert(log,n){
  let recovery=log;
  for(let i=0;i<n;i++)recovery=withoutBatch(recovery,recovery.batches.length-1);
  return reconstruct(recovery);
}

export function* series(bundle,order){
  const targets=presentations([...bundle.hold,...bundle.twins]);
  const lessons=[],profiles=[],times=[];
  const cache=new Map();
  const measure=(id,procedure)=>{
    const t=performance.now(),cpu=process.cpuUsage(),answer=procedure();
    times.push({id,ms:performance.now()-t,cpu:process.cpuUsage(cpu)});
    return answer;
  };
  const reversed=order[0]==='Y';
  let learned;
  yield assessment('M0',cold,targets);
  for(const method of generation){
    // Each method restarts with an empty memory. No example or update
    // from the preceding method, rotation or order is available.
    let state=hist();
    let stage=0;
    const inspector=[];
    for(const family of order){
      stage++;
      if(method==='forget')state=hist();
      for(const [index,batch]of bundle.train[family].entries()){
        const name=[method,stage,index].join('.');
        const options={challenge:method!=='ordinary'&&method!=='repeat'};
        const available=method==='specific'?state.local:state.parent;
        const problems=presentations(batch);
        const {episodes}=yield {type:'acquisition',name,snapshot:seal(available),options,problems};
        const before=checksum(state.parent);
        if(method==='repeat'){
          for(const t of episodes)cache.set(t.opening,t.actions);
        }else{
          // No truth, address, family, solution path or evaluation
          // episode enters synthesis. Zero-measurement attempts stay empty.
          state=measure(name,()=>open(serialized(seal(update(state.log,
            episodes.map(t=>t.report.receipts))))));
        }
        inspector.push({name,before,after:checksum(state.parent),revision:state.log.revision,
          parentBytes:bytes(state.parent),localBytes:bytes(state.local),logBytes:bytes(state.log),
          parentCost:state.parent.effort,localCost:state.local.effort});
      }
      if(method==='inquiry'){
        const checkpoint=seal(state);
        lessons.push(checkpoint);
        const copy=open(serialized(checkpoint));
        yield assessment('M'+stage,copy.parent,targets);
        if(stage<3){
          yield assessment('M'+stage+'withdraw',copy.parent,targets,{withdraw:true});
          yield assessment('M'+stage+'local',copy.local,targets);
        }
      }
    }
    profiles.push({method,inspector,parent:seal(state.parent),local:seal(state.local)});
    if(method==='inquiry'){
      learned=open(serialized(lessons.at(-1)));
      // The version before the third source, then before the second,
      // can be reconstructed by deleting only the corresponding records.
      const previous=measure('restore-two',()=>revert(learned.log,bundle.train[order[2]].length));
      const early=measure('restore-one',()=>revert(learned.log,
        bundle.train[order[2]].length+bundle.train[order[1]].length));
      assert.deepEqual(previous.parent,open(lessons[1]).parent);
      assert.deepEqual(early.parent,open(lessons[0]).parent);
      yield assessment('T5a',early.parent,targets);
      yield assessment('T5b',previous.parent,targets);
      yield assessment('T5c',open(serialized(lessons[2])).parent,targets);
    }else{
      const version=method==='specific'?state.local:state.parent;
      yield assessment(method,version,targets);
    }
  }
  const memory={parent:learned.parent,local:learned.local,
    inverted:scramble(learned.parent),
    broad:measure('no-guard',()=>reconstruct(learned.log,{noGuards:true}).parent),
    base:cold};
  const extra=Object.entries(arms);
  for(const [name,[scope,options]]of reversed?extra.reverse():extra)
    yield assessment(name,memory[scope],targets,options);
  const hits=targets.flatMap(({view},i)=>cache.has(checksum(view))?[i]:[]);
  return {lessons,profiles,times,cache:{entries:cache.size,bytes:bytes([...cache]),hits}};
}
