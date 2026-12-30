import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cross,candidates,investigate,report} from '../../scripts/unified/compare-motion-changes.mjs';
const challenge=(d,truth)=>{
  const t={yes:0,no:0,permitted:true,facts:['ordinary']};
  const f={yes:0,no:1,permitted:false,facts:['negative']};
  return {d,repeat:false,claims:[{left:t,right:d===1?t:f,facts:d===1?[]:['other material']}],
    answers:[{left:'predicted',right:truth?'predicted':'stayed'}]};
};
const toy=()=>Array.from({length:8},(_,k)=>({code:String(k),records:[
  {i:0,mode:'move',queries:[challenge(1,true),challenge(2,false)]}
]}));
const identities=toy().map(({code},i)=>({code,group:code,shape:String(i||1),fold:i}));
test('changing future measurements or the labels of an excluded sibling cannot affect the predictions',()=>{
  const worlds=toy();
  const a=cross(worlds,identities);
  const read=data=>data.rows.slice(0,2).flatMap(t=>t.groups[0].results.map(r=>r.forecasts));
  const q=worlds[0].records[0].queries,s=a.folds[0].trees;
  const x=candidates(q,s);
  for(const w of worlds.slice(0,2))for(const t of w.records[0].queries)t.answers[0].right='elsewhere';
  assert.deepEqual(x,candidates(q,s));
  assert.deepEqual(read(a),read(cross(worlds,identities)));
  assert(!JSON.stringify(s.tree).includes('negative'));
});
test('a question can be informative only on one of the actions, a tied rank receives fractional credit',()=>{
  const a=cross(toy(),identities);
  const r=report(a.rows);
  assert.equal(r.movement.n,16);
  assert.equal(r.change.support,8);
  assert.equal(r.experiment.methods.random.hit,4);
  assert.equal(r.experiment.methods.paired.hit,8);
  assert.equal(r.experiment.methods.paired.withoutBest,3.5);
  assert.equal(r.experiment.selective,8);
});
test('a missing reading is neither a denial nor a verified change. An unbound option remains eligible for the control',()=>{
  const a=cross(toy(),identities);
  const {results:menu}=a.rows[0].groups[0];
  menu[0].answers[0].right='credit';
  menu.push({forecasts:[],answers:[],d:3,repeat:false});
  const output=investigate([{code:'a',menu}]);
  assert.equal(output.methods.random.observed,.333333);
  assert.equal(output.methods.random.hit,.333333);
  assert.equal(output.methods.paired.hit,1);
});
