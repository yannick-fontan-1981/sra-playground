import assert from 'node:assert/strict';
import test from 'node:test';
import {normalize,derive} from '../../scripts/unified/term-readings.mjs';
import {ledger} from '../../scripts/unified/term-verdict.mjs';
import {form,orient} from '../../src/gsa/factors/orbits.mjs';
import {policies,names} from '../../scripts/unified/term-study.mjs';

test('a rectangular matrix check agrees with every rotation and reflection',()=>{
  for(let a=1;a<5;a++)for(let b=1;b<5;b++){
    const patch={a,b,tokens:Array.from({length:a*b},(_,i)=>(i*i+3*i)%7)};
    for(const n of [1,4,8]){
      const first=[0,3,5,6,1,2,4,7].slice(0,n).map(d=>form(orient(patch,d))).sort()[0];
      assert.equal(normalize({patch},n),first);
    }
  }
});
test('an equal endpoint is insufficient without legal aligned witnesses',()=>{
  const x={links:[[0,1],[2,3]],words:[0,1,1,2,0,2].map(kind=>({kind})),focus:{word:0}};
  const t=[[3],[7,8],[7,8],[2],[3,3],[2,2]];
  const proof=[[{edge:[0,1],input:0,output:0},{edge:[0,1],input:1,output:2}],
    [{edge:[2,3],input:0,output:0},{edge:[2,3],input:2,output:1}]];
  assert(derive(x,t,proof));
  const late=structuredClone(proof);late[1][1].input=1;
  assert(!derive(x,t,late));
  const missing=structuredClone(x);missing.links.pop();
  assert(!derive(missing,t,proof));
  const wrong=structuredClone(x);wrong.words[2].kind=0;
  assert(!derive(wrong,t,proof));
  assert(!derive(x,t,proof.slice(0,1)));
  assert(!derive(x,t.with(5,[2,3]),proof));
});
test('a public transition must precede a precise prediction including a borrowed inverse',()=>{
  const log=ledger();
  const f={width:4,kind:3,before:['q'],predictions:['v'],partial:false,inverse:false,prior:false};
  assert.throws(()=>log.inspect(f,1));
  const r={actual:['v'],learned:{status:'new',added:1}};
  assert.throws(()=>log.add(f,1,{...r,terminal:true},2));
  log.add(f,1,r,2);
  assert.equal(log.inspect(f,1)[0].at,2);
  log.close(false);
  assert.throws(()=>log.inspect(f,1));
  const g={...f,before:['v'],predictions:['q'],inverse:true,prior:true};
  assert.deepEqual(log.inspect(g,2),[{component:0,at:2,inverse:true,prior:true}]);
  log.close(true);
  assert.throws(()=>log.inspect(g,2));
});
test('all study labels satisfy the public examiner and no control bundles options',()=>{
  assert.match(names.join(','),/^[a-z,]+$/);
  assert.equal(names.length,17);
  for(const [arm,policy]of Object.entries(policies)){
    const interventions=Object.keys(policy.terms);
    assert.equal(interventions.length,['direct','model','permuted'].includes(arm)?0:1);
  }
});