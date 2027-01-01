// No transfer from an assessment or between experiments. Each policy is
// replayed from an isolated copy of the same checkpoint or its ablation.
import assert from 'node:assert/strict';
import {blank,update,reconstruct,withoutBatch} from '../../src/gsa/knowledge/common/temporal-records.mjs';
import {allowance} from '../../src/gsa/knowledge/common/service-network.mjs';
import {tests,conditions,samples,excluded,external,kinds} from './continuity-transfer-draw.mjs';
import {menus,sequences,presentations} from './continuity-draw.mjs';
import {origin,bytes} from './continuity-schedule.mjs';
import {seal,open,checksum} from './continuity-seals.mjs';

const policy=(preview='defer',more={})=>({recourse:{open:true},preview,...more});
export const arms={
  M0:['prior',policy()],
  M1:['first',policy()],
  M2:['second',policy()],
  reactive:['final',{recourse:{open:true}}],
  original:['final',policy('original')],
  agree:['final',policy('agree')],
  insured:['final',policy('insured')],
  shared:['final',policy('shared')],
  defer:['final',policy()],
  neutral:['final',policy('neutral')],
  cheapest:['final',policy('cheapest')],
  accelerate:['final',policy('defer',{economy:true,continueProof:true})],
  direct:['final',policy('defer',{direct:true})],
  economyDirect:['final',policy('defer',{economy:true,continueProof:true,direct:true})],
  local:['children',policy()],
  inverted:['scrambled',policy()],
  noMarks:['final',policy('defer',{unbind:true})],
  noBinding:['final',policy('defer',{unlinked:true})],
  always:['prior',policy('defer',{fixed:['available','continuous']})],
  permanent:['prior',policy('defer',{fixed:['available','constant']})],
  blind:['prior',{recourse:{open:true}}],
  restored:['restore',policy()]
};
export const protocol={name:'continuity-new-mechanisms-v1',origin,allowance,menus,sequences,
  kinds,conditions,samples,excluded,external,arms};
export const primary=['original','agree','insured','shared','defer','neutral','cheapest'];
const copy=x=>JSON.parse(JSON.stringify(x));
function inverted(memory){
  const m=structuredClone(memory);
  for(const e of m.entries)for(const card of e.cards)
    for(const c of card.conditions.necessary)if(c[0]==='service')c[2]=!c[2];
  return m;
}
export function* sequence(bundle,index){
  const targets=tests(bundle),stages=[],times=[],trace=[];
  function measure(label,apply){
    const start=performance.now(),before=process.cpuUsage(),v=apply();
    times.push({label,cpu:process.cpuUsage(before),ms:performance.now()-start});
    return v;
  }
  const evaluate=(name,memory)=>({type:'evaluation',name,options:arms[name][1],
    problems:targets,snapshot:seal(memory)});
  const prior=open(origin);
  let state={log:blank,parent:prior};
  yield evaluate('M0',prior);
  const observations=new Map();
  for(const family of sequences[index]){
    for(const [j,batch]of bundle.train[family].entries()){
      assert(batch.length&&!batch.some(w=>w.context===excluded));
      const name=['training',stages.length,j].join('.');
      const examples=presentations(batch);
      const {episodes}=yield {name,type:'acquisition',problems:examples,snapshot:seal(state.parent),options:{}};
      for(const t of episodes)observations.set(t.opening,t.actions);
      const before=checksum(state.parent);
      state=measure(name,()=>open(copy(seal(update(state.log,episodes.map(t=>t.report.receipts))))));
      trace.push({name,before,after:checksum(state.parent),parentBytes:bytes(state.parent),
        localBytes:bytes(state.local),receipts:bytes(state.log),revision:state.log.revision,
        parentEffort:state.parent.effort,localEffort:state.local.effort});
    }
    stages.push(seal(state));
    if(stages.length<3)yield evaluate('M'+stages.length,open(copy(stages.at(-1))).parent);
  }
  const final=open(copy(stages[2]));
  const restore=measure('restore',()=>{
    let log=final.log;
    for(const _ of bundle.train[sequences[index][2]])log=withoutBatch(log,log.revision-1);
    return reconstruct(log).parent;
  });
  assert.deepEqual(restore,open(stages[1]).parent);
  const memory={prior,final:final.parent,children:final.local,restore,scrambled:inverted(final.parent)};
  const names=Object.keys(arms).slice(3);
  if((bundle.id+index)%2)names.reverse();
  for(const name of names)yield evaluate(name,memory[arms[name][0]]);
  const hits=targets.flatMap((p,i)=>observations.has(checksum(p.view))?[i]:[]);
  return {stages,trace,times,cache:{count:observations.size,hits},prior:origin.sha256};
}
