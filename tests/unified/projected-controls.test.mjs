import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {FieldStudy} from '../../src/gsa/factors/field-study.mjs';
import {projectMotion} from '../../src/gsa/factors/motion-field.mjs';
import {directions,Meanings} from '../../src/gsa/factors/control-alphabet.mjs';
import {ProjectedControls,partitionEffects} from '../../src/gsa/factors/projected-controls.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

const options={projectedTransfer:true,projectedInquiry:true};
const study=x=>new ProjectedControls(new Meanings({trust:{belief:.875,yes:6,no:6}},'contrast'),x);
function surface(n,scale,color,index=Math.floor(n*n/2)){
  const start={objects:[{i:index,type:color}],hazards:[],force:0,held:true};
  const g={w:n,h:n,start,ground:0,values:Array(n*n).fill(0),goals:Array.from({length:n*n},()=>[]),
    walls:new Set(),paint:new Map(),sides:[null,1,2,3,4],pockets:[],scale,x:0,y:0};
  const law={release:false,autonomous:false,wrap:false,settle:false,transmit:false,retain:false};
  const field=new FieldStudy();
  field.g=g;field.focus={state:g.start,law};
  const future=d=>projectMotion(g,g.start,d,law);
  function frame(d,i){
    const square=d?future(d).objects[0].i:index;
    const rows=Array.from({length:n*scale},(_,y)=>Array.from({length:n*scale},(_,x)=>
      Math.floor(y/scale)*n+Math.floor(x/scale)===square?color:0));
    return {rows,left:24-i,canReset:true,canUndo:true,o:{state:'NOT_FINISHED',levels_completed:0,
      observation_ref:'p'+i,frame_hash:JSON.stringify(rows),available_action_refs:directions.map(k=>'ACTION'+k)}};
  }
  const choose=(intent,k=intent)=>({meaning:{intent,pressed:k},observation:frame(0,0).o,s:scan(frame(0,0).rows),
    plan:{study:field,trialInference:{future:future(intent),proof:{phase:'projection'}}}});
  return {field,frame,choose};
}
test('counterfactuals are produced before the command, survive live changes and expose only classes',()=>{
  for(const [n,m,color]of [[5,1,3],[7,2,4],[9,3,6]]){
    const {field,frame,choose}=surface(n,m,color);
    const c=study(options),p=choose(2),before=JSON.stringify(field.g);
    const q=c.prepare(p);
    assert.equal(JSON.stringify(field.g),before);
    assert.deepEqual(q,{roles:directions,effects:[0,1,2,3]});
    field.focus=undefined;
    for(const d of directions)assert.equal(p.counterfactual.measure(scan(frame(d,1).rows)),d-1);
    assert.equal(p.counterfactual.measure(scan(frame(0,1).rows)),undefined);
  }
});
test('two blocked directions do not become distinguishable merely by simulating their hidden roles',()=>{
  const {choose,frame}=surface(5,2,6,0);
  const c=study(options),p=choose(2);
  const r=c.prepare(p);
  assert.equal(r.effects[0],r.effects[2]);assert.notEqual(r.effects[0],r.effects[1]);
  assert.equal(p.counterfactual.measure(scan(frame(0,1).rows)),r.effects[0]);
  assert(!partitionEffects({expected:3,predict:()=>1},1));
  assert(!partitionEffects({expected:1,predict:()=>1},1));
});
test('a true result on another key identifies the missing action even when no part of the image travels',()=>{
  const {choose,frame}=surface(5,2,6);
  const replace=d=>({rows:Array.from({length:12},(_,y)=>Array.from({length:12},(_,x)=>
    x===5&&y===5?d+2:0))});
  const c=study(options),p=choose(1),perm=[2,4,1,3];
  const before={...frame(0,0),...replace(0)};
  p.observation=before.o;
  p.s=scan(before.rows);
  p.plan.study={publicAlternatives:()=>({predict:d=>d,read:s=>s.rows[5][5]-2,expected:1})};
  c.initial(before,4);assert(c.prepare(p));
  let i=1,b={...frame(perm[0],1),...replace(perm[0])};
  c.observe(p,scan(b.rows));
  while(i<12){
    const d=c.propose(b);if(!d)break;
    if(d.host)b={...frame(0,++i),...replace(0)};
    else{
      const t=d.modeling.question.meaningTest;
      assert(t.contrast.next.separated>0);
      const answer=perm[t.pressed-1];b={...frame(answer,++i),...replace(answer)};
    }
    c.learn(b);
  }
  assert(c.replan);assert(c.metrics.probes>0);c.boundary();
  assert.equal(c.advise(1).key,3);
});
test('unrecognized scenes and failed replays cannot teach an assignment',()=>{
  const {choose,frame}=surface(7,1,5);
  const c=study(options),p=choose(3);
  c.initial(frame(0,0));c.prepare(p);
  c.observe(p,scan(frame(0,1).rows));assert.equal(c.metrics.unobserved,1);
  assert(!c.propose(frame(0,1)));assert.equal(c.log.length,0);
  c.observe(p,scan(frame(2,1).rows));assert(c.propose(frame(2,1)).host);
  assert(!c.learn(frame(1,2)).exact);
  assert(!c.assignments.size);assert(!c.log.length);
});
test('a new scene can reuse the remaining key by exclusion, then withdraw a contradictory assignment',()=>{
  const c=study({projectedTransfer:true});
  const record=(input,observed)=>({input,observed,context:{forecast:d=>d}});
  c.commit([record(1,3),record(2,4),record(3,1)]);
  const a=c.advise(2);assert.equal(a.key,4);assert(a.implied);
  c.boundary();assert.equal(c.advise(1).key,3);
  c.commit([record(1,2)]);
  assert.equal(c.advise(2).key,1);assert.equal(c.advise(1).key,3);
  assert(c.metrics.withdrawn>0);
});
test('the active intervention can measure without transferring, or transfer without forcing an experiment',()=>{
  const {choose,frame}=surface(7,1,5);
  for(const x of [{projectedTransfer:true},{projectedInquiry:true}]){
    const c=study(x),p=choose(1);c.initial(frame(0,0));c.prepare(p);
    c.observe(p,scan(frame(2,1).rows));
    assert.equal(c.log.length,+!!x.projectedTransfer);
    assert.equal(!!c.propose(frame(2,1)),!!x.projectedInquiry);
  }
  const base=configuration('factoredchoiceprior');
  assert.deepEqual(configuration('factoredprojectedroles'),{...base,...options});
  assert.deepEqual(configuration('factoredprojectedroleswithoutprojectedtransferprojectedinquiry'),base);
  assert.deepEqual(configuration('factoredjointprojection'),{...configuration('factoredjointcontrols'),...options});
});
