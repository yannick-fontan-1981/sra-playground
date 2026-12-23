import test from 'node:test';
import assert from 'node:assert/strict';
import {readEdges,readWords,readChains,wordStep,jointWord,solveChains,edgePlan,slide,settled} from '../src/gsa/semantic-relations.mjs';
import {SemanticPolicy,prefixObserved} from '../src/gsa/semantic-policy.mjs';
import {distill,context,poolContexts,anticipate} from '../src/gsa/semantic-laws.mjs';
import {WorldGraph} from '../src/gsa/world-schema.mjs';

test('credit is a joint condition, not the sum of local advances',()=>{
  const w=[{symbols:['a','b','c']},{symbols:['b','a']}];
  assert.deepEqual(wordStep(w,[2,1],'a',true),[0,2]);
  assert.deepEqual(wordStep(w,[2,1],'a',false),[2,2]);
  const via=jointWord(w,[0,0],true,5);
  assert.deepEqual(via.reduce((s,a)=>wordStep(w,s,a,true),[0,0]),[3,2]);
  assert.equal(jointWord(w,[0,0],true,via.length-1),undefined);
});
test('global marginals, contiguous prefix, failed suffix and negative space',()=>{
  const m={n:2,cells:[[0,0],[1,0],[0,1],[1,1]],chains:[[0,1],[3,2]],lines:[1,1],cols:[1,1]};
  assert.deepEqual(solveChains(m).map(p=>p.prefix),[[0],[3]]);
  assert.equal(solveChains({...m,lines:[0,1],cols:[1,0]}),undefined);
  assert.equal(prefixObserved(m,[[0,0],[0,0]],[[1,0],[0,1]],[0]),false);
});
test('retained border contact affects the next trajectory, with release and blocking',()=>{
  const m={w:4,h:4,walls:new Set([5])};
  const s={hold:true,pieces:[{side:1,p:0},{side:4,p:9}]};
  const t=slide(m,s,2);
  assert.deepEqual(t.pieces.map(x=>x.p),[13,0]);
  assert.equal(slide(m,t,5).pieces.find(x=>x.side===1).p,12);
  assert.equal(slide(m,s,1).pieces.find(x=>x.side===4).p,9);
  assert.deepEqual(edgePlan(m,s,1,true),[4]);
  assert(settled(m,slide(m,s,4)));
});
test('an unstructured display grants no intervention',()=>{
  const rows=Array.from({length:64},()=>Array(64).fill(1));
  assert.equal(readEdges(rows),undefined);assert.equal(readChains(rows),undefined);
  assert.deepEqual(readWords(rows),[]);
  assert.equal(new SemanticPolicy().propose({rows,o:{available_action_refs:[1,2,3,4,6].map(x=>'ACTION'+x)},left:99}),undefined);
});
test('different roles for the same event and alternative to a causal claim',()=>{
  const g=new WorldGraph('example',1);
  const m=g.echo(g.link(g.node('a','intervention'),'enablesResponse',g.node('b','intervention')));
  assert.equal(m.status,'open');assert.match(m.alternative,/time/);
});
test('multiple observations from one donor do not establish transfer',()=>{
  const v={directed:{yes:10,tests:20,levels:2}};
  assert(!distill([v]).directed.admitted);assert(distill([v,v]).directed.admitted);
  const p=Array(4096).fill(1);p[100]=8;
  assert.deepEqual(context(p,3),context(p.map(x=>15-x),2));
  const table={axis:{directed:{yes:3,tests:10}}};
  assert.equal(anticipate({contexts:poolContexts([table])},['axis'],'directed'),.5);
  assert(anticipate({contexts:poolContexts([table,table])},['axis'],'directed')<.5);
});
