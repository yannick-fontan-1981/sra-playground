import test from 'node:test';
import assert from 'node:assert/strict';
import {decisionCycle} from '../../src/gsa/knowledge/common/decision-cycle.mjs';

function illustration(){
  const frame=Array.from({length:64},()=>Array(64).fill(0));
  for(let j=0;j<9;j++)for(let i=0;i<9;i++){
    const v=i===2&&j===6?7:1+(i%3)+3*(j%2);
    for(let y=0;y<4;y++)for(let x=0;x<4;x++)frame[4+6*j+y][4+6*i+x]=v;
  }
  return frame;
}
function measure(correspondence){
  const project=(requests,context,state)=>{
    assert.deepEqual(Object.keys(state).sort(),['available','missing','scene']);
    return {offers:[],refusals:[],attempts:[],eligible:0};
  };
  const p=decisionCycle({correspondence},project);
  p.consider({frame:illustration(),menu:[6],remaining:21});
  return p.trace().proof;
}
test('provenance of the inferred transformation stays outside the decision and its charge',()=>{
  const {formation,...without}=measure({audit:true});
  assert.deepEqual(without,measure({}));
  assert.deepEqual(formation,{cells:81,explanations:14,
    versions:[{operation:{repeat:[3,2]},disagreement:1,masked:1,weakest:12}]});
});
test('one shared target can be recovered from two very differently supported correspondences',()=>{
  const onlyShift=measure({audit:true,noReflection:true});
  const other=measure({audit:true,noTranslation:true});
  const neither=measure({audit:true,noTranslation:true,noReflection:true});
  assert.deepEqual(onlyShift.formation.versions[0].operation,{repeat:[3,2]});
  assert.deepEqual(other.formation.versions[0].operation,{symmetry:[4]});
  assert.equal(other.formation.versions[0].weakest,1);
  assert.equal(neither.missing.match,'no-correspondence');
  assert.equal(neither.formation,undefined);
});
test('controls can remove a transformation but cannot designate its period, direction or site',()=>{
  for(const p of [{period:2},{target:1},{game:'label'},{noReflection:3},{audit:'yes'},{order:[1,4]}])
    assert.throws(()=>decisionCycle({correspondence:p},()=>{}));
});
