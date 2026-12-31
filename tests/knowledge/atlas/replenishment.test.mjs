import assert from 'node:assert/strict';
import {test} from 'node:test';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {account} from '../../../src/gsa/knowledge/atlas/consult.mjs';
import {directAccount} from '../../../src/gsa/knowledge/atlas/direct.mjs';
import {initialEffort} from '../../../src/gsa/knowledge/atlas/projects.mjs';
import {createLearner} from '../../../src/gsa/knowledge/atlas/learner.mjs';
import {invest,replenishment} from '../../../src/gsa/knowledge/atlas/replenishment.mjs';
import {testExtent} from '../../../src/gsa/knowledge/atlas/contact-extent.mjs';
import {transition} from '../../../src/gsa/factors/processes.mjs';

const book=compileAtlas();
function strip(n=2,reverse=false,vertical=false){
  const count=n*4+3,w=vertical?1:count,h=vertical?count:1;
  const at=i=>reverse?count-1-i:i;
  const step=[[0,0],[0,-1],[0,1],[-1,0],[1,0]].map(([u,v])=>
    Array.from({length:count},(_,i)=>{
      const x=i%w+u,y=Math.floor(i/w)+v;
      return x<0||x>=w||y<0||y>=h?-1:x+y*w;
    }));
  const loads=Array.from({length:n},(_,i)=>4*i+2);
  const sites=[at(count-1)],state={agents:[at(0)],turn:0,crates:loads.map(at).sort((a,b)=>a-b),
    bridges:[],mirrors:[],threats:[]};
  const g={count,w,h,sites,step,water:Array.from({length:count},(_,i)=>Number(at(i)%4===3)),
    wall:new Array(count).fill(0),barrier:[],reflectors:[],conditions:[]};
  const candidates=[[{},{translation:true,from:[1,0],to:[2,0]}]];
  return {g,state,candidates,live:candidates.map(a=>a.slice())};
}
const trial=(m,q=account(book),budget=initialEffort(),settings={})=>
  invest(m,{role:'agents',sites:m.g.sites},[1,2,3,4],40,null,budget,q,32,settings,{});

test('A bank that becomes accessible supplies later action. New stores are counted once',()=>{
  for(const n of [2,3,5])for(const reversed of [false,true])for(const vertical of [false,true]){
    const m=strip(n,reversed,vertical),budget=initialEffort(),q=account(book);
    const proposal=trial(m,q,budget);
    assert.equal(proposal.intent,'complete');
    assert.equal(proposal.path.length,m.g.count-1);
    assert.equal(proposal.phases.resources.required,n);
    assert.deepEqual(proposal.phases.resources.chain.map(t=>t.available),Array(n).fill(1));
    assert.deepEqual(proposal.phases.resources.chain.map(t=>t.gain),Array(n-1).fill(1).concat(0));
    assert.deepEqual(proposal.phases.resources.spending.map(t=>t.after),
      Array.from({length:n},(_,i)=>4*i+2));
    assert.deepEqual(proposal,trial(m,directAccount({limit:32})));
    assert(budget.walks===7&&budget.search<60000&&budget.edges<300000&&budget.tests<12288);
    assert(q.records.some(t=>t.used.includes('reasoning.navigation.weighted')));
    assert.equal(m.state.bridges.length,0);
  }
});

test('Available stock is neither total stock nor an unconditionally reusable service',()=>{
  const stranded=strip(3);
  stranded.state.crates.splice(1,1,12);
  assert(!replenishment(stranded,account(book),initialEffort()));
  assert(!trial(strip(),account(book),initialEffort(),{fixedStock:true}));
  for(const term of ['world.network.quotient','reasoning.navigation.weighted','world.flow.demand'])
    assert(!trial(strip(),account(book,{withdraw:[term]})));
  assert(!trial(strip(),account(book),{...initialEffort(),tests:1}));
  const enough=strip();enough.state.bridges=[3];
  assert(!trial(enough));
  const denied=strip();denied.g.wall[4]=1;
  assert(!trial(denied));
});

test('A chain is questioned only when the forward model predicts a different result',()=>{
  const m=strip(),budget=initialEffort();
  m.state.agents=[0,1];
  m.g.water.fill(0);
  assert.equal(testExtent(m,3,budget),undefined);
  const r=testExtent(m,4,budget);
  assert.deepEqual([r.roles,r.predicted,r.original,r.alternative],
    [['agents','crates'],[1,0],1,2]);
  assert.equal(m.live[0].length,3);
  assert.equal(m.candidates[0][2].chain,false);
  assert.equal(m.candidates[0][1].chain,undefined);
  assert.equal(testExtent(m,4,budget),undefined);
  assert.equal(budget.edges,299998);
  const after=transition(m.g,{...m.state,agents:[0,1],crates:[5]},4,[m.candidates[0][2]]);
  assert.deepEqual(after.agents,[1,2]);
  const blocked=strip();blocked.state.agents=[0,1];blocked.g.wall[3]=1;
  assert(!testExtent(blocked,4,budget));
  assert(!testExtent(strip(),4,{...budget,edges:1}));
  assert.throws(()=>createLearner({localDeposit:true}),/Missing reconstruction/);
});
