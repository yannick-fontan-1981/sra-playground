import test from 'node:test';
import assert from 'node:assert/strict';
import {roleExperiment,vocabulary} from '../../src/gsa/factors/role-experiment.mjs';
import {RoleControls,contrastInputs} from '../../src/gsa/factors/role-controls.mjs';
import {directions,Meanings} from '../../src/gsa/factors/control-alphabet.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {unit,scan} from '../../src/gsa/factors/scene.mjs';

const schema=vocabulary(['tool','C11','actuator','instrument','activation'],
  ['switch','plate','key'],['move','open','close']);
const rec=(input,observed)=>({input,observed});
const actions=['switch','plate','key'].map(input=>({input,cost:1,restore:1}));
const perm=x=>x.length?x.flatMap(d=>perm(x.filter(i=>i!==d)).map(p=>[d,...p])):[[]];
const f=[3,4,2,1];
test('counterpart of a condition is inferred without knowing the missing token or its position',()=>{
  const one=[rec('plate','move')];
  const p=roleExperiment(schema,one,'move',actions);
  assert(!p.supported);assert(p.constant);assert.equal(p.key,undefined);
  assert(p.next);assert.notEqual(p.next.choice,'plate');
  const a=roleExperiment(schema,[...one,rec('key','open')],'close',actions);
  assert(a.supported);assert(a.implied);assert.equal(a.key,'switch');
  assert.equal(a.next,undefined);
  const q=roleExperiment(schema,[...one,rec('key','move')],'move',actions);
  assert(q.constant);assert(!q.supported);assert.equal(q.key,undefined);
  const revoked=roleExperiment(schema,[...one,rec('key','open'),rec('switch','open')],'close',actions);
  assert.equal(revoked.compatible,0);assert.equal(revoked.key,undefined);
  assert.throws(()=>roleExperiment(schema,[rec('other','close')],'move',actions));
});
test('no recognition from a truncated search, a missing reading or an unavailable action',()=>{
  const labels=Array.from({length:6},(_,k)=>k);
  assert(!vocabulary(schema.path,labels,labels));
  assert.throws(()=>vocabulary(schema.path,[1,1],[2,3]));
  const q=roleExperiment(schema,[rec('switch',undefined)],'open',actions,{remaining:4,reserve:3});
  assert.equal(q.key,undefined);assert(!q.next);
});
test('a discriminating test can stop once the requested role is identified, leaving other bindings unknown',()=>{
  for(const p of perm(directions))for(const seek of directions){
    const records=[],available=directions.slice();
    for(let j=0;j<4;j++){
      const q=contrastInputs(records,seek,available,8-j*2,1);
      if(q.key!=null){
        assert.equal(p[q.key-1],seek);assert(q.supported);break;
      }
      assert(q.next);assert(j<3);
      const control=q.next.choice;
      assert(available.includes(control));
      records.push({control,effects:new Map([['pose/3',p[control-1]],['pose/4',1]])});
      available.splice(available.indexOf(control),1);
    }
  }
});
test('unrelated movement, loss of measurement and an unaffordable test do not establish a binding',()=>{
  const records=[1,2].map(control=>({control,effects:new Map([['pose/4',4]])}));
  const q=contrastInputs(records,4,[3,4],2,1);
  assert(!q.key);assert(!q.next);
  const vague=contrastInputs([{control:3,effects:new Map()}],2,[1,2,4],4,2);
  assert(!vague.key);assert(vague.next);
});
function board(d,i){
  const rows=Array.from({length:20},()=>Array(19).fill(0));
  const [x,y]=unit[d];rows[9+2*y][10+2*x]=4;
  return {rows,left:38-i,canReset:true,canUndo:false,o:{state:'NOT_FINISHED',levels_completed:0,
    observation_ref:'o'+i,frame_hash:JSON.stringify(rows),available_action_refs:directions.map(i=>'ACTION'+i)}};
}
function enter(roleTransfer,roleInquiry){
  const m=new Meanings({trust:{belief:.875,yes:6,no:6}},'contrast');
  const c=new RoleControls(m,{roleTransfer,roleInquiry});
  const origin=board(0,0),start=board(f[0],1);
  c.initial(origin,8);m.note(1,[{heading:f[0],mask:0}]);
  c.observe({s:scan(origin.rows),meaning:{intent:1,pressed:1},observation:origin.o},scan(start.rows),true,false);
  return {c,m,start};
}
test('a plan can transfer after two different ordinary actions without paying a new experiment',()=>{
  const {c,m,start}=enter(true,false);
  assert(!c.propose(start));assert(!c.advise(3).key);
  m.note(2,[{heading:f[1],mask:0}]);
  c.observe({s:scan(board(0,0).rows),meaning:{intent:2,pressed:2},observation:start.o},scan(board(4,2).rows),true,false);
  const answer=c.advise(3);assert(answer.roleTransfer);assert.equal(answer.key,1);
  assert.equal(c.advise(4).key,2);assert(!c.advise(2).key);
  c.observe({s:scan(board(0,0).rows),meaning:{...answer,pressed:1},observation:start.o},scan(board(2,3).rows),true,false);
  assert(!c.advise(3).roleTransfer);assert(c.advise(4).roleTransfer);
});
test('the active arm can ask the same question whether or not the provisional answer can steer the plan',()=>{
  for(const allow of [false,true]){
    const {c,start}=enter(allow,true);
    let b=start,i=1;
    const paid=[];
    while(i<12){
      const d=c.propose(b);
      if(!d)break;
      let step=0;
      if(d.host)assert.equal(d.host,'reset');
      else{
        const t=d.modeling.question.meaningTest;
        assert(t.contrast.next.separated>0);assert.equal(t.pressed,t.contrast.next.choice);
        paid.push(t.pressed);step=f[t.pressed-1];
      }
      b=board(step,++i);c.learn(b);
    }
    assert(paid.length>0);assert(paid.length<=3);assert.equal(c.counts.verified,paid.length+1);
    assert(c.replan);c.boundary();
    if(allow)assert.equal(c.advise(1).key,4);
    else{assert(!c.advise(1).roleTransfer);assert(!c.advise(1).paired)}
  }
});
test('the two interventions form an independently switchable factorial design',()=>{
  const base=configuration('factoredchoiceprior');
  assert.deepEqual(configuration('factoredreboundroles'),{...base,roleTransfer:true});
  assert.deepEqual(configuration('factoredprobingroles'),{...base,roleInquiry:true});
  assert.deepEqual(configuration('factoreddiscoverroles'),{...base,roleTransfer:true,roleInquiry:true});
  assert.deepEqual(configuration('factoreddiscoverroleswithoutroletransferroleinquiry'),base);
});
