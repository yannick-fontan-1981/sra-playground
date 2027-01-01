import assert from 'node:assert/strict';
import test from 'node:test';
import {packet} from '../../src/gsa/knowledge/common/relations.mjs';
import {geometry,advance,key,expenditure,command,controls} from '../../src/gsa/knowledge/common/surface-facts.mjs';
import {accountFor,transact} from '../../src/gsa/knowledge/common/supply.mjs';
import {reconstruct} from '../../scripts/unified/surface-agreement.mjs';

const base=(w,n,sites=[n-1])=>({
  relation:'mobility',places:Array.from({length:n},(_,i)=>[i%w,Math.floor(i/w)]),
  pool:{w,walls:[],water:[],conditions:[],gates:[],reflectors:[],simultaneous:false,disproved:[]},
  marks:sites.map(site=>({site,role:'agent',layer:null})),
  state:{turn:0,agents:[0],crates:[],mirrors:[],threats:[],bridges:[]},laws:[[{}]]
});
test('minimum expenditures and travel agree with a separate relaxation on all small maps',()=>{
  const x=base(3,9);
  const neighbors=x.places.map(([u,v])=>x.places.flatMap(([a,b],j)=>
    Math.abs(u-a)+Math.abs(v-b)===1?[j]:[]));
  for(let k=0;k<3**7;k++){
    x.pool.walls=[];x.pool.water=[];
    let code=k;
    for(let i=1;i<8;i++){
      const cell=code%3;code=Math.floor(code/3);
      if(cell===1)x.pool.walls.push(i);
      if(cell===2)x.pool.water.push(i);
    }
    const g=geometry(x),result=expenditure(g,x.state);
    const scores=[0,...Array(8).fill(Infinity)];
    for(let z=0;z<8;z++)for(let j=0;j<9;j++){
      if(!g.wall[j])scores[j]=Math.min(scores[j],
        ...neighbors[j].map(i=>scores[i]+(g.water[j]?11:1)));
    }
    assert(result.visited<=9);
    for(let i=0;i<9;i++){
      const t=result.to(i);
      assert.equal(t?t.count*10+t.steps:Infinity,scores[i]);
      if(t)assert(t.walk.every((p,j)=>!j?p===0:neighbors[p].includes(t.walk[j-1])));
    }
  }
});
test('a supporter may enter the usable supply only after a real conversion',()=>{
  const x=base(7,7);
  x.pool.water=[2,5];x.state.crates=[1,4,6];
  const law={from:[1,0],to:[2,0],translation:true,permute:false,axial:true};
  x.laws=[[law,{}]];
  const [v]=packet([x]),g=geometry(v),s=v.state;
  const stock=accountFor(g,s);
  assert.deepEqual(stock.balance,[1,2,0]);
  const t=advance(g,s,4,[law]);
  assert.deepEqual(t.bridges,[2]);
  assert.deepEqual(transact(stock,s,t).expected,[1,1,1]);
  assert.deepEqual(expenditure(g,t).to(6).charges,[5]);
  assert.deepEqual(accountFor(g,t).available,[4]);
  assert.deepEqual(stock.release(5),[]);
  const event=reconstruct(v,{d:4},true);
  assert.deepEqual(event.atStart.marks,[2]);
  assert.deepEqual(event.variants.find(u=>u.id===key(t)).transaction.released,[4]);
});
test('multiple actors can pay from different regions and select each other at moved positions',()=>{
  const x=base(4,8);
  x.state.agents.push(7);x.pool.water=[1,5];
  x.laws.push([{}]);
  const [v]=packet([x]),g=geometry(v);
  assert.deepEqual(controls([1,4,5,6],g,v.state),[1,4,-2]);
  assert.deepEqual(expenditure(g,v.state).to(3).charges,[]);
  const t=advance(g,v.state,-2);
  assert.equal(t.turn,1);
  const u=advance(g,t,1,[{},{}]);
  assert.deepEqual(command(v,u,-2),{d:6,p:[3,0]});
  assert.equal(reconstruct(v,{d:6,p:[2,0]},false).missing,'unanchored-action');
  assert.equal(reconstruct(v,command(v,t,-1),false).op,-1);
});
test('a reconstituted condition preserves the live rule and does not calibrate itself against a plan',()=>{
  const x=base(4,4);
  x.pool.gates=[{i:2,open:false,dir:0,reversed:false,submerged:false,layered:false}];
  x.pool.conditions=[{gates:[2],plates:[1],op:'all'}];
  const [v]=packet([x]);
  const g=geometry(v),s=advance(g,v.state,4,[{}]);
  assert.equal(g.barrier[2].condition,g.conditions[0]);
  assert.equal(g.conditions[0].op,'all');
  assert.equal(g.barrier[2].reversed,false);
  assert.equal(s.agents[0],1);
  assert.equal(advance(g,s,4,[{}]),undefined);
  assert.throws(()=>packet([{...x,pool:{...x.pool,path:[4]}}]));
});

test('accounting stops before an unobserved or ambiguous handoff',async()=>{
  const {followUse}=await import('../../scripts/unified/surface-agreement.mjs');
  const action=(crates,bridges=[],status='confirmed')=>({
    forecast:{from:{crates:[1,2],bridges:[]}},after:{actual:{crates,bridges},status}
  });
  assert.equal(followUse([{}],0,1).status,'unmeasured');
  assert.equal(followUse([action([2],[3],'contradicted')],0,1).status,'contradicted');
  assert.equal(followUse([action([4],[3])],0,1).status,'ambiguous');
  assert.equal(followUse([action([2],[3])],0,1).status,'converted');
  assert.equal(followUse([action([1,2])],0,1).status,'censored');
});
