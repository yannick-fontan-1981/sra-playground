// Offline causal assay, deliberately assisted. A single public trajectory
// is used to expose different lengths of the teacher's experience. The
// substitution happens only in this laboratory harness, before the pilot
// records its forecast. No label, next frame or target enters its memory.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {student} from './compare-sic-world.mjs';
import {dispatcher} from '../hid/native.mjs';
import {trainingPacket} from './panel.mjs';
import {board,instruction} from './novel-evaluation.mjs';
import {digest,read,save,game} from './harness.mjs';
import {agent,configuration} from '../../src/gsa/factors/agent.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';

const cmd=t=>({d:t.action,...(t.point?{p:[t.point.x,t.point.y]}:{})});
const fingerprint=({frame,level,levelsCompleted,state,availableActionIds})=>digest({frame,level,levelsCompleted,state,availableActionIds});
export function prefixes(entries){
  const taps=entries.map((t,i)=>t.point?i:-1).filter(i=>i>=0);
  const lengths=[...new Set([0,1,...taps.flatMap(i=>[i,i+1])])].sort((a,b)=>a-b);
  return lengths.filter(n=>n<entries.length);
}
function intervention(pilot,prefix) {
  // Preserve the exploration policy, forecasts, observations and operation
  // mapping. Restrict the offline choice to an existing public alternative.
  assert(!pilot.encounters,'An active chooser must not be overwritten');
  const e=pilot.world;
  let capture=e.registerExperiments,slate,index=0;
  Object.defineProperty(e,'registerExperiments',{
    configurable:true,get:()=>plans=>{slate=plans;return capture?.(plans)},set:f=>{capture=f}
  });
  let record;
  pilot.encounters={
    decide(scene,plan,open,left,actual){
      const desired=prefix[index++],key=p=>opKey(actual(p.command,p));
      const own=key(plan),target=desired?opKey(cmd(desired)):own;
      const p=slate?.find(t=>key(t)===target);
      record={own,target,rank:p?slate.indexOf(p)+1:null,assigned:!!desired,
        changed:target!==own,proposed:!!p};
      slate=undefined;
      if(!desired||own===target)return;
      assert(p,'No identical command among the alternatives at '+index);
      return {choice:p,proof:{margin:0,external:true}};
    },observe(){},boundary(){}
  };
  return ()=>{const r=record;record=undefined;return r};
}

export async function challenge(root,info,frames,suffix){
  const {code,seed,opening}=info,{row,source}=student(root,code,suffix);
  assert.equal(row.opening,opening);assert.equal(row.seed,seed);
  const path=frames.readings.filter(t=>t.entry.level===1).map(t=>t.entry);
  const menu=await trainingPacket(row.policy,code);
  const engine=dispatcher(seed),budget=game.get(code).budgets[0];
  const goals=new Set(path.filter(t=>t.point).map(t=>opKey(cmd(t))));
  const results=[];
  try{
    for(const n of prefixes(path)){
      const pilot=agent(configuration(row.policy.replace(/^counted-/,'')),structuredClone(menu));
      pilot.boundary();
      const tap=intervention(pilot,path.slice(0,n));
      let view=await engine.send({type:'load',code,level:1});
      assert.equal(fingerprint(view),opening);
      const events=[],digests=[];
      function adapt(i){
        const b=board({ids:view.availableActionIds,rows:view.frame,won:!!view.levelsCompleted,
          left:budget-i,canUndo:!!view.canUndo},i+1);
        b.o.state=view.state;
        return b;
      }
      let b=adapt(0);
      for(let i=0;i<budget&&!view.levelsCompleted&&view.state==='NOT_FINISHED';i++){
        const pick=pilot.decide(b);
        if(!pick)break;
        const z=tap(),{d,point}=instruction(pick),q=pick.modeling?.question;
        const key=opKey({d,p:point});
        if(i<n)assert.equal(key,opKey(cmd(path[i])));
        if(!n)assert.equal(key,opKey(cmd(row.steps[i])));
        const host=['undo','reset'].includes(d);
        if(!host)assert(view.availableActionIds.includes(d));
        view=await engine.send(host?{type:d}:{type:'action',actionId:d,...point&&{data:{x:point[0],y:point[1]}}});
        const current=fingerprint(view);digests.push(current);
        if(i<n)assert.equal(current,path[i].after);
        if(!n)assert.equal(current,row.steps[i].after);
        const t=adapt(i+1);pilot.feedback(t);b=t;
        events.push({...z,key,relation:q?.relation,steps:q?.steps?.length??0,
          chosenControl:i>=n&&goals.has(key),match:path[i]&&key===opKey(cmd(path[i]))});
      }
      if(!n)assert.equal(events.length,row.steps.length);
      assert(events.length>=n);
      const rest=events.slice(n),other=rest.findIndex(t=>!t.match);
      const result={prefix:n,overrides:events.filter(t=>t.changed).length,
        controlExposures:events.slice(0,n).filter(t=>goals.has(t.key)).length,
        agreement:other<0?rest.length:other,remaining:rest.length,
        chosenControls:rest.filter(t=>t.chosenControl).length,
        nonTrivialRoutes:rest.filter(t=>t.steps>1).length,
        choices:rest.map(t=>t.key),relations:rest.map(t=>t.relation),
        credit:view.levelsCompleted,frames:digest(digests),evidence:digest(events)};
      results.push(result);
      console.log(n,result.overrides,rest.length,result.agreement,result.chosenControls,result.nonTrivialRoutes,result.credit);
    }
  }finally{engine.close()}
  return {scope:'Assisted prefix interventions on one opened level. Each public command must already be a candidate of the student. Prefix observations and actions count against the same budget. Agreement is the exact initial match of the remaining sequence, not a necessity test. Route count uses the public steps field only. Zero prefix reproduces the original isolated run. All arms excluded from blind scores.',
    code,source,policy:row.policy,budget,opening,teacher:info.sic.hash,baseline:row.hash,results};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [root,summary,frames,suffix,out]=process.argv.slice(2);
  save(out,await challenge(root,read(summary),read(frames),suffix));
}
