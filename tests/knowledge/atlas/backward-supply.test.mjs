import test from 'node:test';
import assert from 'node:assert/strict';
import {account} from '../../../src/gsa/knowledge/atlas/consult.mjs';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {directAccount} from '../../../src/gsa/knowledge/atlas/direct.mjs';
import {reasoning} from '../../../src/gsa/knowledge/atlas/function-relations.mjs';
import {contactPlaces,suppliers,contactFrame} from '../../../src/gsa/knowledge/atlas/backward-supply.mjs';
import {step} from '../../../src/gsa/knowledge/atlas/pledges.mjs';
import {createLearner} from '../../../src/gsa/knowledge/atlas/learner.mjs';

const book=compileAtlas();
const ledger=()=>account(book);
const budget=()=>({tests:1000});
function lattice(w,h){
  const owners=Array(w*h).fill(0);
  const vectors=[[0,0],[0,-1],[0,1],[-1,0],[1,0]];
  return {owners,ties:[],step:vectors.map(([dx,dy])=>owners.map((_,k)=>{
    const x=k%w+dx,y=Math.floor(k/w)+dy;
    return x>=0&&x<w&&y>=0&&y<h?y*w+x:-1;
  }))};
}

test('All inverse contact witnesses match the corresponding forward law including at an edge',()=>{
  for(const [w,h]of [[2,2],[1,5],[4,3],[4,4]]){
    const g=lattice(w,h);
    for(const law of [1,-1])for(const d of [1,2,3,4]){
      const arrivals=new Map();
      for(const a of g.owners.keys())for(const b of g.owners.keys())if(a!==b){
        const v=step(g,{turn:0,agents:[a],boxes:[[b]]},d,{laws:[law]});
        if(v&&v.boxes[0][0]!==b){
          const target=v.boxes[0][0];
          assert(!arrivals.has(target));
          arrivals.set(target,{from:b,actor:a,next:v.agents[0],target,dir:d});
        }
      }
      for(const target of g.owners.keys())assert.deepEqual(
        contactPlaces(g.step,target,d,law),arrivals.get(target));
    }
  }
});

test('Two distinct effects cannot both consume one reachable item, even with an unused spare',()=>{
  const stock=[{id:0,at:1},{id:1,at:4}];
  const terms=[{site:1,stock},{site:2,stock}];
  const edge=(_,x,d)=>d===4&&x===2?1:undefined;
  for(const q of [ledger(),directAccount({limit:32})]){
    const r=suppliers(terms,edge,budget(),reasoning(q));
    assert.equal(r.status,'missing');
    assert.equal(r.deficit,1);
    const other=suppliers(terms,(_,x,d)=>x===2&&d===3?4:edge(_,x,d),budget(),reasoning(q));
    assert.equal(other.status,'possible');
    assert.deepEqual(other.chosen,[0,1]);
  }
});

test('Exhaustion and a withdrawn relationship preserve ignorance',()=>{
  const terms=[{site:0,stock:[{at:1,id:0}]}];
  const expand=(_,x,d)=>x===0&&d===4?1:undefined;
  const low={tests:7};
  assert.equal(suppliers(terms,expand,low,reasoning(ledger())).status,'limited');
  assert.equal(low.tests,0);
  const decoder=reasoning(ledger(),{detach:['compatible']});
  assert.equal(suppliers(terms,expand,budget(),decoder).status,'open');
  assert.equal(decoder.events[0].status,'unretrieved');
});

function row(law,destination=3){
  const g={...lattice(4,1),cargo:[{sites:[destination]}]};
  return {g,state:{agents:[1],turn:0,boxes:[[2]]},signs:[{axis:[law,0]}],
    rules:{laws:[law],supports:[[{role:'ground'}]]}};
}

test('Only the lack of a provider and a distinct feasible interpretation warrant a revised preference',()=>{
  const m=row(-1);
  const answer=contactFrame(m,ledger(),budget(),{});
  assert.deepEqual(answer.original.empty,[0]);
  assert.deepEqual(answer.proposed,[1]);
  assert.deepEqual(m.rules.laws,[-1]);
  assert.deepEqual(contactFrame(m,directAccount({limit:32}),budget(),{}),answer);
  assert.equal(contactFrame(row(1),ledger(),budget(),{}).proposed,undefined);
  assert.equal(contactFrame(row(-1,2),ledger(),budget(),{}),undefined);
  m.g.owners[1]=-1;
  const blocked=contactFrame(m,ledger(),budget(),{});
  assert.equal(blocked.candidate.status,'missing');
  assert.equal(blocked.proposed,undefined);
});

test('A diagram without an axis cannot authorize a guessed orientation',()=>{
  const m=row(-1);
  m.signs=[undefined];
  assert.equal(contactFrame(m,ledger(),budget(),{}).proposed,undefined);
  assert.throws(()=>createLearner({reverseContact:true}));
  assert.throws(()=>createLearner({silhouettes:true,reverseContact:true,swapAfterFailure:true}));
});
