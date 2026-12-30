import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {CreditedRelations} from '../../src/gsa/factors/credited-relations.mjs';
import {fitEnds} from '../../src/gsa/factors/required-observations.mjs';
import {contextFor,OpportunityMemory,translatedScene,difference,applyDifference,expected,fidelity} from '../../src/gsa/factors/opportunity-memory.mjs';
import {predict} from '../../scripts/unified/project-preparations.mjs';
const cmd=d=>({d}),right=cmd(4),left=cmd(3),down=cmd(2);
const world=(x,y=4,mark=8)=>{
  const scene=Array.from({length:10},()=>Array(12).fill(0));
  scene[y][x]=3;scene[4][mark]=2;
  return scan(scene);
};
const cues=(role,relation=[],delta=[])=>({role,relation,delta});
test('a donor contributes its change without erasing the other attributes of a new situation',()=>{
  const donor=cues(['push','clear'],['twin']),after=cues(['push','touch'],['twin'],['gain']);
  const other=cues(['push','clear','tall'],['new']);
  const change=difference(donor,after);
  assert.deepEqual(applyDifference(donor,change),after);
  const result=applyDifference(other,change);
  assert.deepEqual(result,cues(['push','tall','touch'],['new'],['gain']));
  assert.equal(fidelity(result,result),1);assert(fidelity(result,after)<1);
  assert.equal(expected({values:[]},'transform',q=>q.role.length,other),3);
});
test('only verified free space supports extending a motion and the observation stays unchanged',()=>{
  const m=new CreditedRelations(),a=world(3),b=world(4);
  assert(!translatedScene(m,a,right));
  m.advance(a,right,b,false);
  const p=translatedScene(m,b,right);
  assert.deepEqual(p.rows,world(5).rows);
  assert.deepEqual(b.rows,world(4).rows);
  assert(!translatedScene(m,b,{d:6,p:[3,2]}));
  const u=new CreditedRelations(),v=world(7);
  u.advance(world(6),right,v,false);
  assert(!translatedScene(u,v,right));
  u.advance(v,right,v,false);
  assert(!translatedScene(u,v,down));
});
test('the memory can be queried for a counterfactual successor before the destination is known',()=>{
  const h=new CreditedRelations(),a=world(3),b=world(4);
  const m=new OpportunityMemory(2,1),menu=[1,2,3,4];
  const cue=contextFor(h,a,right)(right);
  assert(!m.predict(cue).donors);
  const effect=h.branch(a,right,b)(right);
  m.observe(h,a,right,b,menu);
  const response=m.predict(cue);
  assert.equal(response.donors,1);
  assert.equal(response.fit,1);
  assert.equal(expected(response,'transform',v=>fidelity(v,effect),cue.parent),1);
  m.observe(h,a,left,world(2),menu);
  m.observe(h,a,down,world(3,5),menu);
  assert.equal(m.records.length,2);
  assert.throws(()=>new OpportunityMemory(0));
});
test('no frame after the offered choices enters prediction and reordering either pair permutes the results',()=>{
  const h=new CreditedRelations(),e=new OpportunityMemory(),a=world(3),b=world(4);
  h.advance(a,right,b,false);h.advance(b,right,undefined,true);
  e.observe(h,a,right,b,[1,2,3,4]);
  h.advance(a,right,b,false);
  const model={history:h,experience:e,fit:fitEnds(h.episodes)};
  const p=predict(b,model,[right,down],[right,left]);
  const r=predict(b,model,[down,right],[left,right]);
  assert.deepEqual(p.map(t=>t.scores),r.map(t=>t.scores).reverse());
  assert(p.every(t=>t.scores.measured===undefined));
  assert.equal(e.records.length,1);
});

import {positions,methods,shortlist,nominate,evaluate} from '../../scripts/unified/own-preparations.mjs';
import {requests,summarize as outcomes} from '../../scripts/unified/verify-opportunities.mjs';
test('selection cannot look beyond a restoration or an episode, even on a two-step success',()=>{
  const path=[1,4,'reset',3,4,4,1,2,4,'undo',2,4].map((action,i)=>({action,credit:[4,8,11].includes(i)}));
  assert.deepEqual([...positions(path)],[3,7,6,10]);
  const history=new CreditedRelations(),s=world(3);
  const m={history,experience:new OpportunityMemory(),fit:fitEnds([])};
  const menu=[1,4,3,5,2,6];
  const q=nominate(s,menu,m);
  assert.deepEqual(q.actions,shortlist(s,menu,history));
  assert(q.actions.length<=8);
  for(const d of menu)assert(q.actions.some(c=>c.d===d));
  assert.equal(evaluate(q,left,down).selected.uniform.pair,1/q.actions.length**2);
  assert.equal(evaluate(q,left,{d:6,p:[-1,0]}).selected.uniform.pair,0);
  assert.equal(requests(q).length,0);
});
test('each distinct pair has a single paid trial, with unanimity and unavailability separated from wins',()=>{
  const options=Object.fromEntries(methods.map(k=>[k,[0,1]]));
  options.identity=[1];options.motion=[1];options.both=[2];
  const ask=requests({options,actions:[right,{d:6,p:[9,8]}]});
  assert.deepEqual(ask.map(t=>t.methods),[['identity','motion'],['both']]);
  assert.deepEqual(ask[0].commands,[{action:4},{action:6,point:{x:9,y:8}}]);
  const samples=[{code:'a',costs:{},cases:[
    {i:1,paid:3,terminal:true,results:[{arms:ask[0].methods,chosen:false,win:true,early:false,alone:false},
      {arms:ask[1].methods,blocked:true,win:false,chosen:false}]},
    {i:0,paid:1,terminal:false,results:[{arms:['motion'],chosen:false,win:true,early:true}]}]}];
  const r=outcomes(samples);
  assert.equal(r.paid,4);assert.equal(r.opportunities,1);
  assert.equal(r.groups.distinct.all.tested,3);assert.equal(r.groups.distinct.all.earned,2);
  assert.equal(r.groups.motion.all.enabled,1);assert.equal(r.groups.motion.all.early,1);
  assert.equal(r.groups.both.terminal.lost,1);assert.equal(r.groups.both.terminal.unavailable,1);
  assert.equal(r.groups.identity.all.otherEnabled,1);
});

import {read,evidence,digest} from '../../scripts/unified/harness.mjs';
import {summarize as nominees} from '../../scripts/unified/own-preparations.mjs';
test('the active preparation forecast is supported twice but both observations repeat a single command',()=>{
  const {records,summary}=read(evidence+'U450b-predictions.json.gz');
  const controls=read(evidence+'U444c-controls.json.gz').cases;
  assert.equal(digest(records),summary.proof);
  const proposed=records.flatMap(t=>t.proposals.flatMap((r,i)=>r.enabled>1-1e-8?[{t,r,i}]:[]));
  assert.equal(proposed.length,2);
  assert.equal(new Set(proposed.map(q=>q.t.code)).size,1);
  for(const {t,r,i}of proposed){
    assert.equal(i,0);assert(r.gained);
    const c=controls.find(x=>x.i===t.i&&x.from===t.code);
    assert(c.only&&c.gained&&!c.distinct);
  }
});
test('all and only single recommendations are examined once at the right prefix',()=>{
  const parent=read(evidence+'U450e-proposals.json.gz');
  const {list,summary}=read(evidence+'U450f-native.json.gz');
  assert.equal(parent.summary.proof,digest(parent.list));
  assert.deepEqual(nominees(parent.list),parent.summary.groups);
  assert.equal(summary.proof,digest(list));
  const {protocol,proof,...checked}=summary;
  assert.deepEqual(outcomes(list),checked);
  for(const t of list){
    const record=parent.list.find(p=>p.code===t.code);
    assert.equal(t.protocol,protocol);assert.equal(t.root,digest(record));
    assert.equal(t.cases.length,record.cases.filter(r=>requests(r).length).length);
    for(const q of t.cases){
      const spec=record.cases.find(p=>p.i===q.i);
      const ask=requests(spec);
      assert.deepEqual(q.results.map(t=>t.id),ask.map(t=>t.id));
      for(const [i,r]of q.results.entries()){
        assert.deepEqual(r.arms,ask[i].methods);
        if(r.history){
          assert.equal(r.history[0].before,q.base);
          assert.deepEqual(r.history.map(t=>t.cmd),ask[i].commands.slice(0,r.history.length));
          assert.equal(r.history.at(-1).credited,r.win);
        }
        if(r.control){
          assert.equal(r.control[0].before,q.base);
          assert.deepEqual(r.control[0].cmd,ask[i].commands[1]);
          assert.equal(r.alone,r.control[0].credited);
        }
      }
    }
  }
});
