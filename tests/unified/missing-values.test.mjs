import test from 'node:test';
import assert from 'node:assert/strict';
import {complete} from '../../src/gsa/factors/synthesis.mjs';
import {inferWord} from '../../src/gsa/factors/equations.mjs';
import {record,successor,orbit,change} from '../../src/gsa/factors/operators.mjs';
import {anticipate,measures,quantity,bindTime} from '../../src/gsa/factors/progression.mjs';
import {conclusion,continuations} from '../../src/gsa/factors/phrases.mjs';
import {ink} from '../../src/gsa/factors/notation.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {confirmed,receipt} from '../../scripts/unified/series-results.mjs';
import {intent,tablet,focusHistory} from '../../src/gsa/factors/reconstruction.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';

const side=(kind,text)=>({kind,members:[...text].map(mark=>({mark}))});
const domain=xs=>xs.split(' ').map((str,cost)=>({word:[...str],cost}));
const options=(...lists)=>lists.map(domain);
test('U106 synthesizes an intermediate value from two relations and rejects impossible couplings',()=>{
  const words=[side(1,'x'),side(2,'ff'),side(2,'n'),side(3,'e'),side(1,'y'),side(3,'tt')];
  const links=[[0,1],[2,3]],question=[4,5],data={words,links,question};
  const allowed=options('x y','ff aa bb','n b','e t','y','tt');
  const solution=complete(data,allowed);
  assert.deepEqual(solution.assignments.map(t=>t.word.join('')),['y','bb','b','t','y','tt']);
  assert.equal(solution.visits.length,2);
  assert.equal(solution.visits[1].length,2);
  assert(!complete(data,allowed,{limit:1}));
  assert(!complete(data,allowed,{noCompose:true}));
  assert(!complete(data,allowed.with(1,domain('fa ba'))));
  const revised=solution.assignments.map((x,i)=>side(words[i].kind,x.word.join('')));
  assert.deepEqual(inferWord({...data,words:revised},'mark',4,5).desired,['t','t']);
});

test('U106 roles can change, and a rejected assignment is excluded without changing the relation',()=>{
  const words=[side(1,'u'),side(2,'p'),side(1,'v'),side(2,'q'),side(1,'uv'),side(2,'pq')];
  const data={words,links:[[0,1],[2,3]],question:[4,5]};
  const allowed=options('u v','p q','v u','q p','uv','pq');
  const first=complete(data,allowed);
  assert.equal(first.cost,0);
  const excluded=new Set([JSON.stringify(first.assignments.map(t=>t.word))]);
  const revision=complete(data,allowed,{excluded});
  assert.equal(revision.cost,4);
  assert.equal(complete(data,allowed).cost,0);
});

test('U106 a hypothesized inverse is withdrawn on contradiction and discovery is bounded',()=>{
  const learning=new Map();
  record(learning,1,['a','b'],['b','c'],'t0');
  record(learning,1,['c'],['a'],'t1');
  assert.deepEqual(successor(learning,2,'b'),{v:'a',assumed:true});
  assert.equal(successor(learning,2,'b',{noInverse:true}),undefined);
  const reachable=orbit(learning,[1,2],['b','c']);
  assert.equal(reachable.active.length,3);
  assert.equal(change(reachable,['a','b']).d,2);
  assert.equal(change(reachable,['a','a']),undefined);
  assert(!orbit(learning,[1],['a'],{limit:2}));
  record(learning,2,['b'],['x'],'t2');
  assert.equal(successor(learning,2,'c'),undefined);
  assert.deepEqual(successor(learning,2,'b'),{v:'x',assumed:false});
  record(learning,2,['b'],['z'],'t3');
  assert.equal(successor(learning,2,'b'),undefined);
});

const tile=(cells,background=0)=>ink(cells,[0,0,cells[0].length-1,cells.length-1],background);
test('U106 independent quantities and identities can constrain an unseen term together',()=>{
  const bar=(n,color)=>tile([Array.from({length:9},(_,j)=>j<n?color:0)]);
  const terms=Array.from({length:5},(_,j)=>bar(j+1,1+j%2));
  const choices=[bar(6,1),bar(6,2),bar(5,2),bar(4,1)];
  const t=conclusion(terms,choices);
  assert.equal(t.index,1);
  assert(t.answers.some(x=>x.rule==='translation'));
  assert(t.answers.some(x=>x.rule==='period'));
  assert(!conclusion(terms,[choices[1],choices[1]]));
  assert(!continuations(terms,choices,{noCardinality:true}).some(x=>x.field==='count'));
  assert(!conclusion([],choices));
});
test('U106 extrapolation from motion can be refuted by the next observation',()=>{
  const history=[],asks=[],pixels=x=>[Array.from({length:12},(_,i)=>i===x?1:0)];
  for(const x of [1,3,5])anticipate(history,pixels(x),{d:4});
  const p=anticipate(history,pixels(7),{d:4}).find(t=>t.c===1&&t.j===1);
  assert.equal(p.wanted,18);
  assert.equal(quantity(measures(pixels(9)),p.c,p.j),18);
  bindTime((...a)=>asks.push(a),[p]);
  assert.equal(asks[0][4]({rows:pixels(8)}),16);
  assert.equal(p.wanted,18);
});

test('U106 a short cyclic sequence with a hidden coincidence requires independent witnesses',()=>{
  const around=[[2,0],[4,0],[4,2],[4,4],[2,4],[0,4],[0,2],[0,0]];
  function depict(a,b,unknown=false){
    const pixels=Array.from({length:5},()=>Array(5).fill(0));
    for(const [x,y]of around)pixels[y][x]=4;
    const mark=(j,c)=>{const [x,y]=around[j];pixels[y][x]=c};
    mark(a,2);mark(b,3);
    if(a===b)mark(a,unknown?4:8);
    return tile(pixels);
  }
  const terms=[0,1,2,3,4].map(i=>depict(i,4-i));
  const options=[depict(4,0),depict(2,2),depict(5,7)];
  const t=conclusion(terms,options);
  assert.equal(t.index,2);
  assert.equal(t.answers.filter(x=>x.meta.partial).length,2);
  assert(!continuations(terms.with(2,depict(2,2,true)),options).some(x=>x.meta.partial));
  assert(!continuations(terms,options,{noRing:true}).some(x=>x.meta.partial));
});

test('U106 no edit is proposed without relational evidence and independent controls',()=>{
  const empty=scan([[0,0],[0,1]]);
  assert(!intent(empty,[1,2],tablet(),focusHistory()));
  const base=configuration('factoredregularity');
  assert(!base.completion);
  assert(!configuration('factoredcompletionwithoutcompletion').completion);
  const options=configuration('factoredcompletionwithoutequationsgaps');
  assert(options.noGap&&options.noEquations&&!options.noSynthesis);
  const record={modeling:{question:{hypotheses:[{relation:'completeValue',id:4,expect:true}]}},
    modelReceipt:{observed:[{id:4,actual:null,matched:null}]}};
  assert.equal(confirmed(receipt(record,'completeValue')[0],null),null);
  assert.throws(()=>confirmed(receipt(record,'completeValue')[0],true));
  record.modelReceipt.observed[0].id=5;
  assert.throws(()=>receipt(record,'completeValue'));
});
