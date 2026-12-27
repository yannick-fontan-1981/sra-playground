import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence,digest} from '../../scripts/unified/harness.mjs';
import {coverage,matchingReviews,restore,adoption} from '../../scripts/unified/hid-coverage.mjs';

test('frozen roster counts one tested proposal per action and labels the evidence',()=>{
  const r=coverage();
  assert.deepEqual(r,read(evidence+'U210c-coverage.json'));
  assert.equal(r.rows.length,138);
  const a=r.rows.filter(t=>t.teacher),m=read(evidence+'U209n-milestones.json').rows;
  assert.equal(a.length,50);
  assert.equal(a.reduce((n,t)=>n+(t.teacher.recovery?.length??0),0),8);
  const group=r.rows.filter(t=>m.some(u=>u.code===t.code&&u.won===u.levels));
  assert.equal(group.length,60);
  assert.equal(group.reduce((n,t)=>n+(t.teacher??t.graduate).actions,0),10888);
  assert.equal(group.reduce((n,t)=>n+t.common.partial,0),86);
  for(const {teacher:t} of a)if(t.linked!=null){
    assert.equal(t.linked,t.linkedByLevel.reduce((n,v)=>n+v.linked,0));
    assert.equal(t.unlinked.length+t.linked,t.actions);
  }
});
test('refutation counts as a test, never as confirmation or as an unrelated model',()=>{
  const v={status:'narrow',levels:[3],law:'known'};
  const q={claim:'a',relation:'move',expected:false,rival:'movement',laws:['known']};
  const r={claim:'a',relation:'move',matched:false,proof:'1'};
  const t={level:3,strategy:'p',issued:[{program:'p',own:true,questions:[q]}],
    reviews:[{program:'p',participated:true,results:[r]}]};
  const hit=matchingReviews(t,[v],[1]);
  assert.deepEqual(hit.links,[1]);assert(hit.reviewed&&!hit.supported);
  assert.deepEqual(matchingReviews(t,[v],[]).links,[]);
  assert.deepEqual(matchingReviews(t,[{...v,status:'open'}],[1]).links,[]);
  assert.deepEqual(matchingReviews({...t,level:4},[v],[1]).links,[]);
  r.matched=null;assert(!matchingReviews(t,[v],[1]).reviewed);
  t.issued[0].own=false;r.matched=true;assert(!matchingReviews(t,[v],[1]).reviewed);
});
test('a verified reset is not an undo and preserves the correct opening',()=>{
  const steps=['a','b','c','a'].map((after,i)=>({after,level:i?2:1,action:i===3?'reset':6}));
  assert.equal(restore({steps},3).expected,'a');
  steps[3].action='undo';assert.throws(()=>restore({steps},3));
  steps[3].after='b';assert.equal(restore({steps},3).expected,'b');
});
test('a partial mechanism cannot be promoted by calls or a changed source',()=>{
  const source={law:'x',status:'retain'};
  const a={kind:'case',links:[{index:1,relation:'x',record:digest(source),model:'full',
    principle:'partial',modules:['search'],reason:'the counterfactual is missing'}]};
  const r=adoption(a,[source],{'search/alternatives':500});
  assert.equal(r.fullPercent,50);assert.equal(r.partial,1);
  assert.equal(adoption(a,[source],{}).withoutCall,1);
  assert.throws(()=>adoption(a,[{...source,status:'reject'}],{}));
});
