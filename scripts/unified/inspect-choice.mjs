// Offline observation of the ranked public menu. First lock the path
// from an isolated run. Assert each decision independently, then compare
// the recorded menus with external points. No target is supplied to GSA.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {trainingPacket} from './panel.mjs';
import {student} from './compare-sic-world.mjs';
import {replay} from './replay.mjs';
import {digest,save,read,game} from './harness.mjs';
import {agent,configuration} from '../../src/gsa/factors/agent.mjs';
import {board,instruction} from './novel-evaluation.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';

export function monitor(pilot){
  const receiver=pilot.world;
  let current=receiver.registerExperiments,record;
  Object.defineProperty(receiver,'registerExperiments',{
    configurable:true,get:()=>plans=>{
      record=plans.map((p,i)=>({rank:i+1,key:opKey(p.command),value:p.utility,relation:p.relation,
        route:p.route?.length,forecast:p.forecast?.score,operation:p.operation?.score,
        subjects:p.terms?.map(t=>t.bbox)}));
      return current?.(plans);
    },set:v=>{current=v}
  });
  return ()=>record;
}
export async function survey(root,code,suffix){
  const {row,receipt,source}=student(root,code,suffix);
  const packet=await trainingPacket(row.policy,code);
  const pilot=agent(configuration(row.policy.replace(/^counted-/,'')),packet);
  const events=[];
  let menu,b;
  const adapt=(view,i,film)=>{
    const s={rows:view.frame,ids:view.availableActionIds,won:view.levelsCompleted>0,
      left:game.get(code).budgets[0]-i,canUndo:i>0};
    const v=board(s,i+1);v.o.state=view.state;
    if(film?.length)v.film=film;
    return v;
  };
  await replay(row,(before,after,i,s,film)=>{
    assert.equal(s.level,1);
    if(!b){pilot.boundary();menu=monitor(pilot);b=adapt(before,0)}
    const choice=pilot.decide(b),q=choice.modeling?.question;
    assert(!q?.referenceFrame,'Use the public frame without reference remapping for this audit');
    const {d,point}=instruction(choice);
    assert.deepEqual([d,point],[s.action,s.point?[s.point.x,s.point.y]:undefined],'command '+(i+1));
    const key=opKey({d,p:point}),plans=menu();
    assert.equal(plans.length,q.alternatives);
    const picked=plans.find(t=>t.key===key&&t.relation===q.relation);
    assert(picked);
    events.push({key,plans,rank:picked.rank,proposal:q.relation,
      assessed:receipt.unified.decisions[i].modeling?.question?.responseChoice?.alternatives});
    b=adapt(after,i+1,film);pilot.feedback(b);
  });
  return {source,hash:row.hash,policy:row.policy,events};
}
export function examine({events,...source},inputs){
  const count=k=>events.filter(e=>e.plans.some(p=>p.key===k)).length;
  const controls=inputs.map(key=>{
    const ranks=events.map(e=>e.plans.find(t=>t.key===key)?.rank);
    return {key,proposed:count(key),chosen:events.filter(e=>e.key===key).length,
      opening:events[0].plans.find(t=>t.key===key),ranks};
  });
  return {scope:'Diagnostic replay of the raw proposal ordering, before any secondary selection. Check every selected command against the isolated public run before comparing other actions. Each intervention point is read only after replay.',...source,
    ledger:digest(events),controls,chosen:events.map(({key,rank,proposal,plans,assessed})=>({key,rank,proposal,count:plans.length,assessed}))};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,code,suffix,frames,out]=process.argv.slice(2);
  const data=await survey(dir,code,suffix);
  const clicks=read(frames).readings.filter(t=>t.entry.level===1&&t.entry.point);
  const keys=[...new Set(clicks.map(({entry:t})=>opKey({d:t.action,p:[t.point.x,t.point.y]})))];
  const result=examine(data,keys);save(out,result);
  console.log(result.chosen.length,JSON.stringify(result.controls));
}
