import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createAddressReader} from '../../src/gsa/knowledge/atlas/address-reader.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {PublicLearner} from '../../src/gsa/factors/public-learner.mjs';
import {digest} from '../../scripts/unified/harness.mjs';

function scene({n=3,step=10,at=0,visited=[],ink=5,beacon=9,frame=7,floor=2,wall=4,pin=1}={}){
  const edge=step*n+5;
  const rows=Array.from({length:edge},()=>Array(edge).fill(wall));
  for(let j=0;j<n*n;j++){
    const u=2+j%n*step,v=2+Math.floor(j/n)*step,r=step/2;
    for(let y=1;y<step;y++)for(let x=1;x<step;x++){
      const d=Math.max(Math.abs(x-r),Math.abs(y-r));
      let c=floor;
      if(j===n*n-1&&d===2)c=beacon;
      if(visited.includes(j)&&d<=3)c=ink;
      if(j===at)c=d===2?frame:d<2?pin:c;
      rows[v+y][u+x]=c;
    }
  }
  return rows;
}
const opening=(s={},remaining=32)=>({frame:scene(s),menu:[6],remaining});

function first(options={},s={visited:[0]},residue=true){
  const log=[];
  const r=new PublicLearner(createAddressReader({...options,trace(t){log.push(t)}}));
  const a=r.consider(opening(s));
  const b=r.commit(a.command);
  const frozen=digest([a,b]);
  const at=a.proof.path[0];
  const next=opening({...s,at,visited:residue?[0,at]:[]},31);
  const c=r.receive({...next,credit:false});
  assert.equal(digest([a,b]),frozen);
  const again=r.consider(next);
  return {a,b,c,again,log};
}

test('the foreground that stays behind cannot be the transported part',()=>{
  const {b,c,again}=first();
  assert(b.receipt.claims.length>1);
  assert.deepEqual(c.retained,[1]);
  assert(c.values[0].failed&&c.values[1].arrival&&c.values[1].released);
  assert.deepEqual(again.proof.given.tracks.map(t=>t.id),[1]);
  assert.equal(first({firstOnly:true}).again,undefined);
});

test('visit and exhaustion initially share a continuation and separate after the return',()=>{
  const positive=first({},{}),negative=first({},{},false);
  assert.deepEqual(positive.a,negative.a);
  assert.deepEqual(positive.b,negative.b);
  assert.equal(positive.a.proof.reason,'both');
  assert.equal(positive.c.scope,'trail');
  assert.equal(negative.c.scope,'restored');
  assert.equal(positive.again.proof.path.length,7);
  assert.equal(negative.again.proof.path.length,3);
  assert.equal(negative.again.proof.reason,'reach');
});

test('the public experiment can be part of the path proposed for another objective',()=>{
  const {a,c,again}=first({noProtection:true},{});
  assert.equal(a.proof.reason,'reach');
  assert.equal(c.scope,'trail');
  assert.equal(again.proof.reason,'marked');
  const removed=first({noProtection:true,withdraw:['reasoning.abduction.difference']},{});
  assert.equal(removed.c.trail.lack,'difference');
  assert.equal(removed.again.proof.path.length,3);
});

test('a later loss of the common sign reopens the scope of the target',()=>{
  const u=new PublicLearner(createAddressReader()),seen=[0];
  let at=0;
  for(let j=0;j<2;j++){
    const c=u.consider(opening({at,visited:seen},32-j));
    u.commit(c.command);
    at=c.proof.path[0];seen.push(at);
    const review=u.receive({credit:false,...opening({at,visited:j?seen.slice(1):seen})});
    if(j){
      assert.equal(review.scope,'restored');
      assert.deepEqual(review.trail.lost,[5]);
    }
  }
});

test('visible equality denies this edge and leaves the other offers open',()=>{
  const r=new PublicLearner(createAddressReader());
  const a=r.consider(opening());
  r.commit(a.command);
  const q=r.receive({credit:false,...opening()});
  assert(!q.displaced);
  assert(q.values.every(t=>t.stationary));
  assert.deepEqual(q.denied,[0,a.proof.path[0]]);
  const b=r.consider(opening({},31));
  assert.notDeepEqual(a.command,b.command);
});

test('if another organ points elsewhere its return belongs to its actual choice',()=>{
  const u=new PublicLearner(createAddressReader());
  const a=u.consider({...opening(),agent:'foreign',level:8,goal:0,source:'test'});
  const actual=a.proof.path[0]===1?3:1;
  const c={d:6,p:a.proof.field.points[actual]};
  const commit=u.commit(c);
  assert.equal(commit.receipt.target,actual);
  const r=u.receive({credit:false,...opening({at:actual})});
  assert(r.displaced);
  const b=u.consider(opening({at:actual},31));
  assert.equal(b.proof.given.where,actual);
  assert.equal(b.proof.assessment.revalidated,undefined);
});

test('sampling cost and proof are budgeted with the return, credit is not an observed arrival',()=>{
  const r=new PublicLearner(createAddressReader());
  const a=r.consider(opening());
  r.commit(a.command);
  const response=r.receive({credit:true});
  assert.equal(response.measured,false);
  assert(response.cost.branches<=32);
  assert(response.cost.spent.walks&&response.cost.spent.probes);
  assert.deepEqual(r.consider(opening()),a);
  r.restore('undo');
  const after=r.consider(opening());
  assert(after.proof.cost.left.probes<a.proof.cost.left.probes);
  assert.equal(after.proof.given.confirmedMovements,0);
});

test('direct-equivalent calculation and color renaming preserve the chosen actions',()=>{
  for(const s of [{visited:[0]},{ink:1,pin:6,frame:4,floor:3,wall:2,beacon:0}]){
    const plain=first({},s),direct=first({direct:true},s);
    for(const arm of ['a','again']){
      assert.deepEqual(plain[arm].command,direct[arm].command);
      assert.deepEqual(plain[arm].proof.path,direct[arm].proof.path);
      assert.equal(plain[arm].proof.cost.branches,direct[arm].proof.cost.branches);
    }
    assert.deepEqual(plain.c.trail,direct.c.trail);
  }
});

test('without an available projection or discrimination no claim of control is made',()=>{
  const a=new PublicLearner(createAddressReader({withdraw:['world.motion.drift']}));
  assert.equal(a.consider(opening()),undefined);
  const b=new PublicLearner(createAddressReader({withdraw:['reasoning.revision.disprove']}));
  const p=b.consider(opening());
  b.commit(p.command);
  const r=b.receive({credit:false,...opening({at:p.proof.path[0]})});
  assert.equal(r.lack,'no-identity-test');
  assert.equal(r.measured,false);
  assert.equal(b.consider(opening({at:p.proof.path[0]},31)),undefined);
});

test('last unit of time cannot be used for an ungrounded experiment',()=>{
  const u=new PublicLearner(createAddressReader({nearest:true}));
  assert.equal(u.consider(opening({},1)),undefined);
  const e=measure(initialEffort());
  for(let i=0;i<32;i++)assert(e.open());
  assert(!e.open());
  assert.equal(e.report().branches,32);
});
