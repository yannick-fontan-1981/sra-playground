import {test} from 'node:test';
import assert from 'node:assert/strict';
import {consistentExclusion,exclude,inheritExclusion,orderSteps} from '../../src/gsa/knowledge/atlas/address-recovery.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {createAddressReader} from '../../src/gsa/knowledge/atlas/address-reader.mjs';
import {PublicLearner} from '../../src/gsa/factors/public-learner.mjs';

const graph=()=>({where:0,field:{edges:[[{to:1},{to:2}],[{to:3},{to:2,barrier:true}],[{to:3}],[]]},
  visited:new Set([0])});
const proof={expanded:2,required:3,complete:true};
const read=(s,allowed=[3],left=4,end=3)=>consistentExclusion(s,allowed,left,end,measure(initialEffort()));
function extended(){
  const s=graph();
  exclude(s,[1],5,3,proof);
  inheritExclusion(s,0,1);
  s.where=1;s.visited.add(1);
  return s;
}

test('a proved absence survives a legal prefix only under the same restrictions',()=>{
  assert.equal(read(extended()).extended,1);
  assert.equal(read(extended(),[3,2]),undefined);
  assert.equal(read(extended(),[3],5),undefined);
  assert.equal(read(extended(),[3],4,2),undefined);
  const changed=extended();
  changed.field=graph().field;
  assert.equal(read(changed),undefined);
  const outsider=graph();
  exclude(outsider,[1],5,3,proof);
  inheritExclusion(outsider,0,2);
  assert.equal(outsider.exclusion,undefined);
});

test('cutoffs, unsatisfied certificate and repeated places cannot install a proof',()=>{
  for(const changes of [{cut:true},{complete:false},{required:0},{lack:'empty'}]){
    const s=graph();
    exclude(s,[1],5,3,{...proof,...changes});
    assert.equal(s.exclusion,undefined);
  }
  const s=extended();
  s.visited.add(3);
  inheritExclusion(s,1,3);
  assert.equal(s.exclusion,undefined);
});

test('axis preferences break ties without changing the accessible sites',()=>{
  const points=[[0,0],[1,0],[1,1],[0,1]].map(p=>({p}));
  const all=[];
  for(let order=0;order<8;order++){
    const edges=[points.map((_,to)=>({to}))];
    orderSteps(points,edges,order);
    const ids=edges[0].map(t=>t.to);
    assert.deepEqual(ids.toSorted(),[0,1,2,3]);
    all.push(ids.join());
  }
  assert.equal(new Set(all).size,8);
  assert.throws(()=>orderSteps(points,[],8));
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

test('recovered bindings after the event do not count as prior correct predictions',()=>{
  const r=new PublicLearner(createAddressReader({firstOnly:true,reacquire:true}));
  const a=r.consider(opening({visited:[0]}));
  const {receipt}=r.commit(a.command);
  assert.equal(receipt.claims.length,1);
  const at=receipt.target;
  const next=opening({at,visited:[0,at]});
  const q=r.receive({...next,credit:false});
  assert.equal(q.displaced,false);
  assert.equal(q.recovery.track.id,'observed');
  const b=r.consider(next);
  assert.equal(b.proof.forecast.claims[0].id,'observed');
});
