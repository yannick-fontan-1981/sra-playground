import test from 'node:test';
import assert from 'node:assert/strict';
import {Recovery,remedies} from '../../src/gsa/recovery.mjs';
import {Knowledge} from '../../src/gsa/knowledge.mjs';
import {EffectField,patches} from '../../src/gsa/effect-field.mjs';
import {modelSession} from '../../src/gsa/model-session.mjs';

const actions=[1,4,7].map(action=>({action_ref:'ACTION'+action,data:{}}));
const [move,other,seven]=actions;
let count=0;
function board(mark,extra={}){
  const rows=[[mark,0,0],[0,0,0],[0,0,0]];
  return {o:{available_action_refs:actions.map(x=>x.action_ref),frame_hash:String(mark),
      levels_completed:0,state:'NOT_FINISHED',observation_ref:'frame-'+ ++count,...extra},
    rows,inputs:actions,left:6,canUndo:true,canReset:true};
}
const stopped={state:'GAME_OVER',available_action_refs:[]};
const reason={learned:true,blocked:true,reason:'prerequisite consumed'};

test('an explicit discovery licenses a return, an adverse estimate alone does not', async()=>{
  const k=new Knowledge(),r=new Recovery(k);
  const a=board(0),b=board(1),c=board(2);
  r.learn(a,seven,b,'change',{learned:false,blocked:true});
  assert.equal(await r.request(b),undefined);
  r.learn(b,move,c,'change',reason);
  const t=await r.request(c);
  assert.equal(t.host,'undo');
  assert.equal(t.restoration.retained,1);
  assert.throws(()=>r.verify(c),/Unpaired/);
  const d=board(1);
  assert.equal(r.verify(d),'restored');
  assert.equal(r.alternative(d).command,other);
  assert.equal(r.avoid(d,move),true);
  assert.equal(r.avoid(a,move),false);
  assert.equal(k.status(k.find('led-to-dead-end')[0]).yes,1);
  r.learn(d,move,board(2),'change',reason);
  assert.equal(await r.request(board(2)),undefined);
});
test('a fatal experiment can restore its starting point without banning its useful prefix',async()=>{
  const r=new Recovery(new Knowledge());
  const a=board(0),b=board(1),lost=board(2,stopped);
  r.learn(a,move,b,'change');
  r.learn(b,seven,lost,'change',{...reason,back:2});
  assert.equal((await r.request(lost)).host,'reset');
  assert.equal(r.verify(board(0)),'restored');
  assert.equal(r.avoid(a,move),false);
  assert.equal(r.avoid(b,seven),true);
});
test('a new attempt can start with Reset when backtracking costs more, within budget',async()=>{
  const r=new Recovery(new Knowledge());
  const [a,b,c,d]=[0,1,2,3].map(x=>board(x));
  r.learn(a,move,b,'change');
  r.learn(b,seven,c,'change');
  r.learn(c,other,d,'change',{...reason,back:3});
  const t=await r.request(d);
  assert.equal(t.host,'reset');
  const home=board(0);
  assert.equal(r.verify(home),'restored');
  assert.equal(r.avoid(home,move),true);
  const base={back:1,depth:3,canUndo:true,canReset:true,left:1};
  assert.deepEqual(remedies(base),[]);
  assert.equal(remedies({...base,repair:{cost:1}})[0].method,'repair');
  assert.equal(remedies({...base,repair:{cost:1},terminal:true}).length,0);
  assert.equal(remedies({...base,left:2})[0].method,'undo');
});
test('a visually altered or differently actionable restoration is not accepted',async()=>{
  const k=new Knowledge(),r=new Recovery(k),b=board(2,stopped);
  r.learn(board(0),move,b,'change');
  assert.equal((await r.request(b)).host,'undo');
  const missed=board(2,stopped);
  assert.equal(r.verify(missed),'restore-mismatch');
  assert.equal((await r.request(missed)).host,'reset');
  const changed=board(0,{available_action_refs:['ACTION7']});
  assert.equal(r.verify(changed),'restore-mismatch');
  assert.equal(r.alternative(changed),undefined);
  assert.equal(k.find('restores-public-view').filter(id=>k.status(id).no).length,2);
});
test('session counts the restoration, obtains fresh evidence and avoids the lost action',async()=>{
  const knowledge=new Knowledge();
  const agent={
    boundary(){},report:()=>({}),receipt:()=>undefined,feedback:async()=> 'change',
    decide:async b=>({action:move,source:b.o.observation_ref,strategy:'colleague'}),
  };
  const session=modelSession(agent,{knowledge},{recovery:true});
  session.boundary();
  assert.equal((await session.decide(board(0))).action,move);
  const lost=board(1,stopped);
  await session.feedback(lost);
  assert.equal((await session.decide(lost)).host,'undo');
  const home=board(0);
  assert.equal(await session.feedback(home),'restored');
  assert.equal(session.modelReceipt().exact,true);
  assert.equal((await session.decide(home)).action,other);
  assert.equal(await session.feedback(board(0,{levels_completed:1})),'credit');
  const r=session.report().modeling;
  assert.deepEqual([r.actual,r.interventions,r.restorations,r.exact],[2,1,1,1]);
  session.boundary();
  assert.equal((await session.decide(board(0))).action,move);
});
test('public effects propose a path but retire a contradictory effect and censor credit',()=>{
  const k=new Knowledge(),field=new EffectField(k);
  const a=board(0),b=board(1);
  assert.deepEqual(patches(a.rows,b.rows).map(x=>x.box),[[0,0,0,0]]);
  assert.equal(field.anticipate(a,move).length,0);
  const effect=field.record(a,move,b,false).learned[0];
  field.anticipate(b,other);
  const a2=board(0);
  assert.equal(field.record(b,other,a2,false).learned[0].returning,effect.claim);
  const target=()=>true;
  assert.deepEqual(field.closure(a2,target).actions,[move]);
  assert.equal(field.anticipate(a2,move)[0].claim,effect.claim);
  assert.equal(field.record(a2,move,board(1),true).assessments[0].matched,null);
  const a3=board(0);
  field.anticipate(a3,move);
  assert.equal(field.record(a3,move,board(0),false).assessments[0].matched,false);
  assert.equal(k.status(effect.claim).state,'contested');
  assert.equal(field.closure(a3,target),undefined);
});
