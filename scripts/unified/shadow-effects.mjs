// Factorial diagnostic on the same decision program, separate from the
// scored pilot. Suppress transmission of the extrapolated fields, not
// observations themselves. Actual interception always resets the scene.
import {baseline,digest,game,save} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {IntervalEscape} from '../../src/gsa/interval-escape.mjs';
import {Knowledge} from '../../src/gsa/knowledge.mjs';
import {numberOf} from '../../src/gsa/law-program.mjs';
import assert from 'node:assert/strict';

const [code,file]=process.argv.slice(2),g=baseline.find(t=>t.code===code);
const h=dispatcher(g.seed);
async function trial(undo,forecast){
  const lab=new IntervalEscape(new Knowledge());
  const steps=[],levels=[];
  let ref=0;
  const board=(s,left)=>({o:{observation_ref:'projection/'+ ++ref,frame_hash:digest(s.frame),
    levels_completed:s.levelsCompleted,state:s.state,available_action_refs:s.availableActionIds.map(i=>'ACTION'+i)},
    rows:s.frame,film:s.frames,left,canUndo:s.canUndo,canReset:true});
  let v=await h.send({type:'load',code,level:1});
  for(let l=1;l<=g.levels;l++){
    lab.boundary();
    const limit=game.get(code).budgets[l-1];
    let b=board(v,limit),won=false,before=steps.length;
    while(b.left>0){
      const m=lab.enter(b);
      if(!forecast)m.extension.predicted.clear();
      const chosen=lab.propose(b);
      if(!chosen)break;
      const action=chosen.command;
      lab.issue(b,{action},chosen);
      v=await h.send({type:'action',actionId:numberOf(action),data:action.data});
      let a=board(v,b.left-1);
      won=a.o.levels_completed>b.o.levels_completed;
      const result=lab.observe(b,{action},a,won,chosen);
      steps.push({l,action,won,intercepted:result.intercepted,ticks:result.ticks??result.elapsed,
        at:chosen.evidence.started,until:chosen.evidence.timeline,after:a.o.frame_hash,film:digest(v.frames),
        prior:chosen.evidence.tracks,errors:result.results.filter(t=>t.matched===false).map(t=>t.relation)});
      if(!won&&undo&&result.blocked&&a.left>1&&v.canUndo){
        v=await h.send({type:'undo'});a=board(v,a.left-1);
        assert.equal(a.o.frame_hash,b.o.frame_hash);
        lab.resume(a,true,{host:'undo'});
        steps.push({l,undo:true,after:a.o.frame_hash});
      }
      b=a;
      if(won)break;
    }
    levels.push({l,won,n:steps.length-before});
    if(!won)break;
  }
  const totals={won:levels.filter(t=>t.won).length,gestures:steps.length,loss:steps.filter(s=>s.intercepted).length,
    undo:steps.filter(s=>s.undo).length};
  console.log(undo,forecast,totals,levels.map(x=>x.n));
  return {undo,forecast,totals,levels,steps};
}
const arms=[];
try{
  for(const a of [false,true])for(const b of [false,true])arms.push(await trial(a,b));
  if(file)save(file,{code,arms,scored:false});
}finally{h.close()}
