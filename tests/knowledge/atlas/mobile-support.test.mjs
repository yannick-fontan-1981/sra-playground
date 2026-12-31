import assert from 'node:assert/strict';
import {test} from 'node:test';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {account} from '../../../src/gsa/knowledge/atlas/consult.mjs';
import {directAccount} from '../../../src/gsa/knowledge/atlas/direct.mjs';
import {crossingDemand,jointStart,inspectReach,estimateRelocation} from '../../../src/gsa/knowledge/atlas/mobile-support.mjs';
import {initialEffort} from '../../../src/gsa/knowledge/atlas/projects.mjs';
const book=compileAtlas();
const direct=()=>directAccount({limit:32});
const all=[1,2,3,4,5,6];
function setup(width=7){
  const w=width,h=7,count=w*h;
  const cells=Array.from({length:count},(_,i)=>({p:[i%w,Math.floor(i/w)]}));
  const water=cells.map(({p:[x,y]})=>x===2&&y>0&&y<6);
  const wall=cells.map(({p:[x,y]})=>y===0||y===6||(x>2&&(y!==1||x>4)));
  const axis=[[0,0],[0,-1],[0,1],[-1,0],[1,0]];
  const step=axis.map(([u,v])=>cells.map(({p:[a,b]})=>{
    const x=a+u,y=b+v;
    return x<0||y<0||x>=w||y>=h?-1:y*w+x;
  }));
  const g={count,w,h,axis,water,wall,cells,step,gates:[],barrier:[],conditions:[],
    tones:[0,1],sites:[w+3,w+4]};
  const state={agents:[5*w+1,4*w],bridges:[4*w+2],turn:0,crates:[3*w+1],threats:[],mirrors:[]};
  const law={translation:true,from:[1,0],to:[2,0]};
  const live=[[law],[{},law]];
  return {g,state,live};
}
test('An installed support can be relevant even when no crate is next to the missing crossing',()=>{
  for(const w of [5,7,13]){
    const m=setup(w),q=account(book),fund=initialEffort();
    const need=crossingDemand(m,q,fund,32);
    assert.deepEqual(need.proof.sites,[w+2]);
    assert.equal(need.proof.minimum,1);
    assert.equal(need.proof.assignments,2);
    const cost=initialEffort().tests-fund.tests;
    assert(cost>0);
    const ask=(seen=new Set([0]),menu=all,avoid=new Set())=>
      inspectReach(m,need,seen,menu,8,avoid,fund,q);
    assert.equal(ask(new Set([0,1])),undefined);
    assert.equal(ask(undefined,[1,2,3,4]),undefined);
    assert.equal(ask(undefined,all,new Set([-2])),undefined);
    const trial=ask();
    const witness=trial.witnesses[0];
    assert.deepEqual([trial.who.index,witness.source,witness.after,witness.radius],[1,4*w+2,3*w+2,2]);
    assert.equal(witness.members,'bridges');
    assert.equal(m.live[1].length,2);
    assert.deepEqual(m.state.bridges,[4*w+2]);
    assert.equal(fund.investigations,3);
    assert.equal(fund.probes,11);
    assert(!estimateRelocation(m,need,q,fund));
    m.live[1].push({...m.live[1][1],area:2});
    assert(!ask());
    const selected=estimateRelocation(m,need,q,fund);
    const other=estimateRelocation(m,need,direct(),initialEffort());
    assert.deepEqual(selected.proof,other.proof);
    assert(selected.proof.fragile.includes(w+2));
    const lowered=selected.order();
    const installed={...m.state,bridges:[w+2]};
    assert(lowered(installed)<lowered(m.state));
    assert.equal(lowered(installed),other.order()(installed));
    const held=estimateRelocation(m,need,account(book,{withdraw:['world.shapes.joint']}),initialEffort());
    assert.equal(held.proof.considered,0);
  }
});

test('A union of alternative paths is not a joint installation demand',()=>{
  const m=setup();
  m.g.wall[17]=false;
  assert(!crossingDemand(m,account(book),initialEffort(),32));
  assert(!crossingDemand(setup(),account(book),{...initialEffort(),tests:0},32));
  assert(!crossingDemand(setup(),account(book),initialEffort(),3));
  const outside=setup();
  outside.state.bridges=[];
  assert(!crossingDemand(outside,account(book),initialEffort(),32));
});

test('The direct cut calculation agrees with removal in every three by three field',()=>{
  for(let mask=0;mask<(1<<9);mask++){
    const figure=Array.from({length:9},(_,i)=>[i%3,Math.floor(i/3)]).filter((_,i)=>mask&(1<<i));
    const read=q=>{
      const form=q.lookup('articulations:cells',['figure:cells'],true);
      return q.ask(form.output,{[form.inputs[0]]:figure}).value;
    };
    assert.deepEqual(read(account(book)),read(direct()));
  }
});

test('The missing operation can choose between two unseen actors with identical laws',()=>{
  for(const reverse of [false,true])for(const q of [account(book),direct()]){
    const m=setup(),w=m.g.w;
    m.g.wall[w+5]=false;
    m.g.sites.push(w+5);
    m.g.tones.push(2);
    m.live.push(m.live[1].map(t=>({...t})));
    m.state.agents.splice(reverse?2:1,0,w+1); // a wall above this actor prevents the required move
    const need=crossingDemand(m,q,initialEffort(),32);
    const query=options=>inspectReach(m,need,new Set([0]),all,50,new Set(),initialEffort(),q,options);
    const chosen=query({});
    assert.equal(chosen.who.place,4*w);
    assert.equal(chosen.who.index,reverse?1:2);
    assert.equal(chosen.witnesses[0].after,3*w+2);
    assert.equal(query({switchOnly:true}).who.index,1);
  }
});

test('A shared crossing has no joint demand while actors have separate starting banks',()=>{
  const m=setup(),fund=initialEffort();
  assert.equal(jointStart(m,fund),true);
  assert(fund.tests<initialEffort().tests);
  assert.equal(jointStart(m,{tests:0}),undefined);
  m.state.bridges=[];
  m.state.agents[1]=m.g.sites[0];
  const unconnected=initialEffort();
  assert.equal(jointStart(m,unconnected),false);
  assert(unconnected.tests>initialEffort().tests-m.g.count);
  m.state.bridges=[m.g.w+2];
  assert.equal(jointStart(m,initialEffort()),true);
});
