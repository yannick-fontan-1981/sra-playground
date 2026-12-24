// Offline causal intervention, deliberately excluded from the autonomous
// score. Select a *simulated* dead end on the first board, then release
// control. No chosen screen point, suffix or solution is supplied.
import assert from 'node:assert/strict';
import {baseline,game,digest,save} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {Knowledge} from '../../src/gsa/knowledge.mjs';
import {Recovery} from '../../src/gsa/recovery.mjs';
import {MobileRelay} from '../../src/gsa/mobile-relay.mjs';
import {applyJump,jumps} from '../../src/gsa/relay-search.mjs';
const code=process.argv[2],out=process.argv[3];
async function trial(allowUndo){
  const host=dispatcher(baseline.find(t=>t.code===code).seed);
  const k=new Knowledge(),recovery=new Recovery(k),lab=new MobileRelay(k);
  const limit=game.get(code).budgets[0],records=[];
  const expose=(r,step)=>({left:limit-step,rows:r.frame,canUndo:allowUndo&&r.canUndo,
    canReset:true,inputs:[],o:{observation_ref:'i'+step,frame_hash:digest(r.frame),
      available_action_refs:r.availableActionIds.map(i=>'ACTION'+i),state:r.state,levels_completed:r.levelsCompleted}});
  try{
    let b=expose(await host.send({type:'load',code,level:1}),0);
    const m=lab.enter(b);
    const move=jumps(m,m.state).find(t=>!jumps(m,applyJump(m.state,t)).length);
    assert(move);
    m.plan={steps:[move],expanded:0,purpose:'intervention'};
    while(b.left&&b.o.levels_completed===0){
      const control=await recovery.request(b),step=records.length+1;
      if(control){
        const next=expose(await host.send({type:control.host}),step);
        const result=recovery.verify(next);
        records.push({control:control.host,from:b.o.frame_hash,to:next.o.frame_hash,
          retained:control.restoration.retained,reason:control.restoration.reason,result});
        assert.equal(result,'restored');
        lab.resume(next,true,control);
        assert.equal(lab.world,m);
        assert.equal(m.rejected.size,1);
        b=next;
        continue;
      }
      const chosen=lab.propose(b),action=chosen.command;
      assert(!recovery.avoid(b,action));
      const facts=lab.issue(b,{action},chosen);
      const next=expose(await host.send({type:'action',actionId:Number(action.action_ref.slice(6)),data:action.data}),step);
      const credit=next.o.levels_completed>b.o.levels_completed;
      const review=lab.observe(b,{action},next,credit,chosen);
      recovery.learn(b,action,next,credit?'credit':'change',review);
      records.push({purpose:chosen.evidence.purpose,action,from:b.o.frame_hash,to:next.o.frame_hash,
        questions:facts.questions,results:review.results,credit});
      b=next;
    }
    assert.equal(b.o.levels_completed,1);
    assert.deepEqual(records.filter(r=>r.control).map(t=>t.control),[allowUndo?'undo':'reset']);
    assert.equal(records[2].retained,1);
    return {allowUndo,cost:records.length,limit,records};
  }finally{host.close()}
}
const trials=[await trial(true),await trial(false)];
if(out)save(out,{code,trials,autonomous:false});
for(const {cost,limit,records} of trials)console.log(records[2].control,cost,limit,records[2].result,records.at(-1).credit);
