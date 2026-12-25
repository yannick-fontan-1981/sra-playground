// Fixed budgets from the first scene. The host rollback costs a command.
// Only the public observation of a newly surveyed floor may survive it.
import assert from 'node:assert/strict';
import {baseline,game,digest,save} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {Knowledge} from '../../src/gsa/knowledge.mjs';
import {OrientedLandings} from '../../src/gsa/oriented-landings.mjs';
import {reachable,arrived} from '../../src/gsa/landing-search.mjs';
import {numberOf} from '../../src/gsa/law-program.mjs';

const [code,file]=process.argv.slice(2);
const g=baseline.find(t=>t.code===code),limits=game.get(code).budgets;
const host=dispatcher(g.seed);
async function arm(continuity,undo){
  const lab=new OrientedLandings(new Knowledge(),{continuity});
  let r=await host.send({type:'load',code,level:1}),ref=0,count=0;
  const obs=(s,left)=>({o:{observation_ref:'trial/'+ ++ref,revision:ref,frame_hash:digest(s.frame),
    levels_completed:s.levelsCompleted,available_action_refs:s.availableActionIds.map(i=>'ACTION'+i),state:s.state},
    rows:s.frame,film:s.frames,left,canUndo:undo&&s.canUndo,canReset:true,inputs:[]});
  const levels=[];
  for(let l=1;l<=g.levels;l++){
    lab.boundary();
    let b=obs(r,limits[l-1]),won=false;
    const path=[];
    while(b.left>0){
      const chosen=lab.propose(b);
      if(!chosen)break;
      const action=chosen.command;
      lab.issue(b,{action},chosen);
      r=await host.send({type:'action',actionId:numberOf(action)});
      let a=obs(r,b.left-1);
      won=a.o.levels_completed>b.o.levels_completed;
      const effect=lab.observe(b,{action},a,won,chosen);
      path.push({action:numberOf(action),before:b.o.frame_hash,after:a.o.frame_hash,
        map:chosen.evidence.floors,exits:chosen.evidence.choices,continuity:chosen.evidence.oppositeGround,
        complete:chosen.evidence.complete,discrepancies:effect.results.filter(t=>t.matched===false)});
      if(won)break;
      if(effect.blocked&&a.canUndo&&a.left>0){
        r=await host.send({type:'undo'});
        const before=a,charts=lab.world.maps.size;
        a=obs(r,a.left-1);
        assert.equal(a.o.frame_hash,b.o.frame_hash);
        assert.equal(a.o.levels_completed,b.o.levels_completed);
        lab.resume(a,true,{host:'undo'});
        assert.equal(lab.world.maps.size,charts);
        path.push({action:'undo',before:before.o.frame_hash,after:a.o.frame_hash,charts});
        count++;
      }
      b=a;
    }
    const m=lab.world;
    const required=!won&&m?reachable(m,m.s,s=>arrived(m,s),Infinity).path?.length:null;
    levels.push({l,won,path,available:limits[l-1],allowance:m?.allowance,required});
    if(!won)break;
  }
  return {continuity,undo,count,won:levels.filter(q=>q.won).length,levels};
}
const arms=[];
try{
  for(const a of [false,true])for(const b of [false,true]){
    const v=await arm(a,b);arms.push(v);
    console.log(a,b,v.won,v.count,v.levels.map(t=>t.path.length),v.levels.flatMap(t=>t.path).filter(t=>t.discrepancies?.length).length);
  }
}finally{host.close()}
const interaction=arms[3].won-arms[1].won-arms[2].won+arms[0].won;
save(file,{code,arms,interaction});
