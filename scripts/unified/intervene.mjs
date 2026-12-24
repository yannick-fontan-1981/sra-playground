// Out-of-score experiments only. Each alternative starts at the same
// public observation. Never expose a result to the proposing program.
import assert from 'node:assert/strict';
import {baseline,game,digest} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {Knowledge} from '../../src/gsa/knowledge.mjs';
import {numberOf} from '../../src/gsa/law-program.mjs';

export async function intervene(code,Program,alternatives,analyze){
  const g=baseline.find(t=>t.code===code),budgets=game.get(code).budgets;
  const h=dispatcher(g.seed),lab=new Program(new Knowledge());
  const load=()=>h.send({type:'load',code,level:1});
  const go=c=>h.send({type:'action',actionId:numberOf(c),...(numberOf(c)===6?{data:c.data}:{})});
  const history=[],trials=[],path=[];
  let undo=0,rebuilt=0,ref=0;
  const board=(s,left)=>({o:{observation_ref:'trial/'+ ++ref,revision:ref,frame_hash:digest(s.frame),
    levels_completed:s.levelsCompleted,available_action_refs:s.availableActionIds.map(i=>'ACTION'+i),state:s.state},
    rows:s.frame,film:s.frames,left,canUndo:s.canUndo,canReset:true,
    inputs:s.availableActionIds.filter(i=>i!==6).map(i=>({action_ref:'ACTION'+i,data:{}}))});
  try{
    let r=await load();
    for(let l=1;l<=g.levels;l++){
      lab.boundary();
      let b=board(r,budgets[l-1]),won=false;
      while(b.left>0){
        const chosen=lab.propose(b);
        assert(chosen,'Missing autonomous decision at '+l+'/'+b.left);
        const m=lab.world,action=chosen.command,seen=new Set([JSON.stringify(action)]);
        for(const alt of alternatives(m,b,chosen)){
          const key=JSON.stringify(alt);
          if(seen.has(key))continue;
          seen.add(key);
          assert(b.o.available_action_refs.includes(alt.action_ref));
          const z=await go(alt),a=board(z,b.left-1);
          const credit=a.o.levels_completed>b.o.levels_completed;
          trials.push({l,turn:history.length,alt,credit,from:b.o.frame_hash,to:a.o.frame_hash,
            ...analyze(m,b,alt,a,credit,chosen)});
          let rebased=false;
          if(!credit&&z.canUndo){
            r=await h.send({type:'undo'});
            if(digest(r.frame)===b.o.frame_hash&&r.levelsCompleted===b.o.levels_completed){rebased=true;undo++}
          }
          if(!rebased){
            r=await load();
            for(const c of history)r=await go(c);
            assert.equal(r.levelsCompleted,b.o.levels_completed);
            assert.equal(digest(r.frame),b.o.frame_hash);
            rebuilt++;
          }
        }
        lab.issue(b,{action},chosen);
        r=await go(action);
        const a=board(r,b.left-1);
        won=a.o.levels_completed>b.o.levels_completed;
        path.push({l,turn:history.length,action,from:b.o.frame_hash,to:a.o.frame_hash,credit:won,
          ...analyze(m,b,action,a,won,chosen)});
        const effect=lab.observe(b,{action},a,won,chosen);
        assert(!effect.blocked,'This experiment requires an unbroken reference path');
        history.push(action);
        b=a;
        if(won)break;
      }
      assert(won,'Incomplete reference path');
    }
  }finally{h.close()}
  return {code,autonomous:false,undo,rebuilt,path,trials};
}
