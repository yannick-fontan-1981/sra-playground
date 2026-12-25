import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {baseline,save,digest} from './harness.mjs';
import {ReservedDocking} from '../../src/gsa/reserved-docking.mjs';
import {Knowledge} from '../../src/gsa/knowledge.mjs';
import {command,initial,route,translation} from '../../src/gsa/packing-system.mjs';
import {numberOf} from '../../src/gsa/law-program.mjs';
const [code,file]=process.argv.slice(2);
const game=baseline.find(t=>t.code===code),h=dispatcher(game.seed);
const lab=new ReservedDocking(new Knowledge());
let ref=0;
const board=s=>({o:{observation_ref:'f'+ ++ref,frame_hash:digest(s.frame),levels_completed:s.levelsCompleted,
  available_action_refs:s.availableActionIds.map(i=>'ACTION'+i)},rows:s.frame,film:s.frames,left:100,
  inputs:[],canUndo:s.canUndo,canReset:true});
function serialize(g,moves){
  const path=[];
  let {p,u}=initial(g);
  for(const e of moves){
    if(u!==e.u){
      u=e.u;path.push({select:p[u]+g.blocks[u].profile[0],u,p});
    }
    const t=translation(g,p,u,e.d);
    if(!t.allowed||p[0]===g.goal)return;
    p=t.next;path.push({p,u,d:e.d});
  }
  if(p[0]===g.goal&&path.length<=g.meter.length)return path;
}
function alternatives(m){
  const g=m.g,limit=g.meter.length;
  const best=route(g,initial(g),limit);
  const direct=route(g,initial(g),limit,210000,(_,i,d)=>i===0&&d===1);
  if(direct?.length>best.length)return {best,alt:direct,rule:'no upward move of the matching body'};
  const moves=best.filter(t=>t.d);
  let alt=best;
  for(let i=0;i<moves.length;i++)for(let j=0;j<moves.length;j++){
    const reordered=moves.slice(),[move]=reordered.splice(i,1);
    reordered.splice(j,0,move);
    const v=serialize(g,reordered);
    if(v?.length>alt.length)alt=v;
  }
  return {best,alt,rule:alt===best?'minimum':'one translation moved within the schedule'};
}
try{
  let b=board(await h.send({type:'load',code,level:1}));
  const out=[];
  for(let i=0;i<game.levels;i++){
    lab.boundary();
    const m=lab.enter(b),{alt,best,rule}=alternatives(m),events=[];
    const moves=p=>p.filter(t=>t.d).length;
    let won=false;
    for(const t of alt){
      const action=command(m,t),before=b,actionId=numberOf(action);
      const q=lab.issue(b,{action});
      const r=await h.send({type:'action',actionId,...(actionId===6?{data:action.data}:{})});
      b=board(r);won=b.o.levels_completed>before.o.levels_completed;
      const effect=lab.observe(before,{action},b,won);
      assert(effect.results.every(t=>t.matched));
      events.push({action,before:before.o.frame_hash,after:b.o.frame_hash,won,
        checks:q.questions.map((v,j)=>[v.relation,v.expected,effect.results[j].actual])});
    }
    assert(won);
    out.push({rule,minimum:best.length,moves:moves(best),cost:alt.length,translated:moves(alt),events});
    console.log(i+1,rule,best.length,moves(best),alt.length,moves(alt));
  }
  save(file,{code,out});
}finally{h.close()}
