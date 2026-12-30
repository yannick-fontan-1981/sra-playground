import test from 'node:test';
import assert from 'node:assert/strict';
import {characterize} from '../../scripts/unified/recognition-evidence.mjs';
import {inspectNext,nearCounts} from '../../src/gsa/factors/receiver-approach.mjs';
import {separateRoles} from '../../src/gsa/factors/compare-roles.mjs';

test('an unassigned role with a vote does not count as a named forecast',()=>{
  const fallback=['actor','C09','unassigned','candidate','contact'];
  const q={echoes:['enclosure'],recognition:{recognized:fallback,votes:[
    {branch:fallback,channel:'finish',probability:.9,evidence:3,fixed:2}],switched:true}};
  const c=characterize(q);
  assert.ok(c.exposed&&c.voted&&c.fallback&&!c.named&&!c.endorsesFinish&&c.laterGraph&&!c.switchedPaid);
  q.recognition.votes.push({branch:['pair','C20','contrast','exception','address'],channel:'related',
    probability:.75,evidence:2,fixed:2});
  const t=characterize(q);
  assert.ok(t.supportsRemote&&t.namedVotes&&t.withDonor&&t.switchedPaid);
  assert.ok(t.differentRoots&&!t.mixedParents);
});
test('identify the first loss of a reachable gesture from the public view',()=>{
  const held={description:'3,1|X',steps:2};
  const view={actor:{p:[2,1]},m:{at:()=>({code:'X'})}};
  const allow=new Map([[4,{}]]),plans=[{description:held.description,steps:1}];
  const probe=(menu=allow,listed=plans,seen=new Set(),refused=new Set())=>
    inspectNext(held,view,true,menu,listed,{},seen,refused,null,{continued:true});
  assert.equal(probe(),'retained');assert.equal(probe(new Map()),'unavailable');
  assert.equal(probe(allow,[]),'absent');
  assert.equal(probe(allow,[],new Set([held.description])),'attempted');
  assert.equal(probe(allow,[],new Set(),new Set(['2,1>3,1|X'])),'refused');
  assert.equal(inspectNext(held,view,false),'protected');
  assert.equal(inspectNext(held,undefined,false),'missing');
  assert.equal(nearCounts().retained,0);
});
test('recognition of a possible function cannot prescribe an unaffordable action',()=>{
  assert.equal(separateRoles([{predictions:{site:'credit'},cost:4,first:1,strength:.9,risk:0}],3),undefined);
});
