// Laboratory ablations only. Each arm uses a fresh model, and all
// interventions, including undo, come out of the same action budget.
import assert from 'node:assert/strict';
import {baseline,game,digest} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {Knowledge} from '../../src/gsa/knowledge.mjs';
import {act,numberOf} from '../../src/gsa/law-program.mjs';

export async function armsFromStart(code,cases,make,{seed,quiet=false}={}){
  const g=baseline.find(t=>t.code===code),limits=game.get(code).budgets;
  seed??=g.seed;
  assert(Number.isInteger(seed)&&seed>=0&&seed<=0xffffffff);
  const host=dispatcher(seed),arms=[];
  async function run(config){
    const lab=make(new Knowledge(),config);
    let r=await host.send({type:'load',code,level:1}),ref=0;
    function board(s,left){
      const frame_hash=digest(s.frame);
      return {o:{observation_ref:'trial/'+ ++ref,revision:ref,frame_hash,levels_completed:s.levelsCompleted,
        available_action_refs:s.availableActionIds.map(i=>'ACTION'+i),state:s.state},
        rows:s.frame,film:s.frames,left,canUndo:s.canUndo&&config.undo!==false,canReset:true,
        inputs:s.availableActionIds.filter(i=>i!==6).map(i=>act(i))};
    }
    const levels=[];
    for(let l=1;l<=g.levels;l++){
      lab.boundary();
      let b=board(r,limits[l-1]),won=false;
      const path=[],history=[];
      while(b.left>0){
        const chosen=lab.propose(b);
        if(!chosen||chosen.cost>b.left)break;
        const action=chosen.command,actionId=numberOf(action);
        assert(b.o.available_action_refs.includes(action.action_ref));
        const questions=lab.issue(b,{action},chosen);
        r=await host.send({type:'action',actionId,...(actionId===6?{data:action.data}:{})});
        let a=board(r,b.left-1);
        won=a.o.levels_completed>b.o.levels_completed;
        const effect=lab.observe(b,{action},a,won,chosen);
        path.push({action,before:b.o.frame_hash,after:a.o.frame_hash,questions,
          evidence:chosen.evidence,observed:effect.results,blocked:effect.blocked});
        history.push(b.o);
        if(won)break;
        if(effect.blocked&&a.canUndo&&effect.back<=a.left){
          for(let i=0;i<effect.back;i++){
            assert(a.canUndo);
            const before=a,origin=history.pop();
            r=await host.send({type:'undo'});
            a=board(r,a.left-1);
            assert.equal(a.o.frame_hash,origin.frame_hash);
            assert.equal(a.o.levels_completed,origin.levels_completed);
            lab.resume(a,true,{host:'undo'});
            path.push({action:'undo',before:before.o.frame_hash,after:a.o.frame_hash});
          }
        }
        b=a;
        if(r.state==='GAME_OVER')break;
      }
      levels.push({l,won,path,available:limits[l-1]});
      if(!won)break;
    }
    return {config,won:levels.filter(t=>t.won).length,levels,
      cost:levels.reduce((s,t)=>s+t.path.length,0),stats:lab.summary()};
  }
  try{
    for(const c of cases){
      const v=await run(c);arms.push(v);
      if(!quiet)console.log(c,v.won,v.cost,v.levels.map(t=>t.path.length).join(),
        v.levels.flatMap(t=>t.path).filter(t=>t.action==='undo').length,
        v.levels.flatMap(t=>t.path).filter(t=>t.observed?.some(u=>u.matched===false)).length);
    }
  }finally{host.close()}
  return arms;
}
