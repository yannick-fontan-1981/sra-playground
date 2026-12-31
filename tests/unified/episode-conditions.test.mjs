import {test} from 'node:test';
import assert from 'node:assert/strict';
import {conditions,anticipate,visibleClaim,measureClaim} from '../../src/gsa/knowledge/atlas/episode-conditions.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {PublicLearner} from '../../src/gsa/factors/public-learner.mjs';
import {createAddressReader} from '../../src/gsa/knowledge/atlas/address-reader.mjs';
const meter=(direct=false)=>measure(initialEffort(),{direct});
function fresh(){
  const list=conditions({roles:[[3,8],[1,8],[2],[2,3,7],[3,8]],receiver:3,context:[2,7]},meter());
  assert.equal(list.length,1);
  const [c]=list;
  assert.deepEqual(c.parts,[0,4]);
  return c;
}

test('a proposed common attribute is sufficient for an experiment, not a proven condition',()=>{
  const c=fresh(),start=visibleClaim(c);
  const first=anticipate(c,4,meter());
  assert.deepEqual(first.models.map(t=>t.change),[true,false,false]);
  assert.deepEqual(visibleClaim(c),start);
  const x=measureClaim(c,first,{reached:true,changed:false},meter());
  assert.deepEqual(x.contradicted,[1]);
  const same=anticipate(c,4,meter());
  assert(!same.advances);
  assert.equal(same.count,1);
  measureClaim(c,same,{reached:true,changed:false},meter());
  const end=anticipate(c,0,meter());
  assert.deepEqual(end.models.map(t=>t.change),[true,false]);
  const update=measureClaim(c,end,{reached:true,changed:true},meter());
  assert.deepEqual(update.threshold,[2,2]);
  assert.deepEqual(update.contradicted,[null]);
  assert.throws(()=>measureClaim(c,end,{reached:true,changed:true},meter()),/Stale/);
});

test('a lost observation leaves an interval instead of inventing a threshold',()=>{
  for(const direct of [false,true]){
    const c=fresh(),a=anticipate(c,0,meter());
    assert(measureClaim(c,a,{reached:true},meter()).unmeasured);
    const b=anticipate(c,4,meter());
    assert.deepEqual(measureClaim(c,b,{reached:true,changed:true},meter(direct)).threshold,[1,2]);
  }
});

test('a refusal is not a contribution and an unchanged sign need not be a lock',()=>{
  const c=fresh();
  measureClaim(c,anticipate(c,0,meter()),{reached:false,changed:false},meter());
  assert.equal(c.observed.size,0);
  for(const i of c.parts)measureClaim(c,anticipate(c,i,meter()),{reached:true,changed:false},meter());
  assert.equal(c.invalid,'no-change-after-completion');
  assert.equal(c.constant,true);
  assert(!c.released);
});

test('a change elsewhere before contact falsifies this dependency',()=>{
  const c=fresh();
  const q=measureClaim(c,anticipate(c,1,meter()),{reached:true,changed:true},meter());
  assert.equal(q.invalid,'unexplained-change');
  assert.equal(anticipate(c,0,meter()),undefined);
});

test('a withdrawn marker cannot be treated as permanent after it reappears',()=>{
  const c=fresh();
  measureClaim(c,anticipate(c,4,meter()),{reached:true,changed:true},meter());
  const next=measureClaim(c,anticipate(c,0,meter()),{reached:true,changed:false},meter());
  assert.equal(next.invalid,'unexplained-change');
});

test('one threshold for every feasible count and a genuine no-response control',()=>{
  for(let n=1;n<=10;n++)for(let k=1;k<=n+1;k++)for(const direct of [false,true]){
    const [c]=conditions({receiver:n,roles:Array.from({length:n+1},()=>[5])},meter(direct));
    for(let i=0;i<n;i++){
      const p=anticipate(c,i,meter(direct));
      const reached=i+1>=k;
      assert(p.models.some(t=>t.change===reached));
      measureClaim(c,p,{reached:true,changed:reached},meter(direct));
    }
    if(k<=n)assert.deepEqual(c.threshold,[k,k]);
    else assert.equal(c.invalid,'no-change-after-completion');
  }
});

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

function position(at=0,done=[],signal=true,left=7){
  const input=opening({at,beacon:signal?9:12},left);
  for(const i of [1,6]){
    if(done.includes(i))continue;
    const x=2+10*(i%3),y=2+10*Math.floor(i/3);
    input.frame[y+3][x+4]=input.frame[y+3][x+5]=9;
  }
  return input;
}
function trial(options={}){
  const traces=[];
  const reader=new PublicLearner(createAddressReader({dependencies:true,...options,trace:t=>traces.push(t)}));
  const a=reader.consider(position());
  if(!a)return traces[0];
  const b=reader.commit(a.command);
  const at=b.receipt.target;
  const next=position(at,[at],false,6);
  const c=reader.receive({credit:false,...next});
  const d=reader.consider(next);
  return {a,b,c,d,traces};
}

test('a discriminating signal shortens a projected path without seeing a demonstration',()=>{
  const full=trial(),locked=trial({fixedRequirement:true}),blind=trial({noSignal:true});
  assert.deepEqual(full.a,locked.a);
  assert.deepEqual(full.b,blind.b);
  assert(full.b.receipt.condition.distinguishes);
  assert.deepEqual(full.c.condition.threshold,[1,1]);
  assert.deepEqual(full.d.proof.path,[4,7,8]);
  assert.deepEqual(locked.d.proof.path,[4,7,6,7,8]);
  assert.deepEqual(blind.d.proof.path,locked.d.proof.path);
  assert(!full.d.proof.path.includes(6));
  assert.deepEqual(trial({direct:true}).d.proof.path,full.d.proof.path);
});

test('with only enough time to go straight, a resemblance cannot force an expensive detour',()=>{
  const reader=new PublicLearner(createAddressReader({dependencies:true}));
  const a=reader.consider(position(0,[],true,4));
  assert.equal(a.proof.reason,'reach');
  assert.equal(a.proof.path.length,4);
  assert(!a.proof.path.includes(1)||!a.proof.path.includes(6));
});
