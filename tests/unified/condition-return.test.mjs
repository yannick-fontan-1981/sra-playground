import test from 'node:test';
import assert from 'node:assert/strict';
import {returnPath,returningQuestion,revisionOnReturn} from '../../src/gsa/factors/condition-return.mjs';
import {conditionFamily} from '../../src/gsa/factors/condition-branches.mjs';
import {signal} from '../../scripts/unified/condition-unfamiliar.mjs';

const pose=n=>({agents:[n],crates:[],threats:[],mirrors:[],bridges:[]});
const command=(d,n)=>({command:d,edge:{state:pose(n)}});

test('reverse paths pay their full cost and finish at the observed positions',()=>{
  const q={path:[command(2,4),command(4,5)],input:[{},{}]};
  const {path,outward}=returnPath(q,pose(1));
  assert.deepEqual(path.map(t=>[t.command,t.edge.state.agents[0]]),[[2,4],[4,5],[3,4],[1,1]]);
  assert.equal(outward,2);assert.equal(q.path.length,2);
});
test('a useful opening interrupts a return but a hidden gate cannot certify success',()=>{
  const g={barrier:[{i:0}],floor:0},order={outputs:[0]};
  const map={cells:[{center:0}]};
  assert(revisionOnReturn(g,{map,state:pose(1)},order));
  assert(!revisionOnReturn(g,{map,state:pose(0)},order));
  assert(!revisionOnReturn(g,{map:{cells:[]},state:pose(1)},order));
});
test('a short reversible probe can choose between two roles even when their initial counts coincide',()=>{
  const scope=conditionFamily(1,{op:'all',subjects:['active','material'],delays:[0],responses:['state']});
  const prefix=[{active:0,material:0}];
  const choices=['active','material'].map((key,j)=>({commands:[j+1],cost:1,restore:1,
    input:[{...prefix[0],[key]:1}],path:[command(j+1,j+2)]}));
  const probe=returningQuestion(scope,[],prefix,choices,pose(1),3);
  assert.equal(probe.path.length,2);assert(probe.proof.gain>0);
  assert(!returningQuestion(scope,[],prefix,choices,pose(1),2));
});
test('a delay of two commands can follow a previous excursion across an apparent reset',()=>{
  const q={input:[{active:0}]},secret={lag:2,predicate:'arrival',subject:'active'};
  assert.deepEqual(signal(secret,[{active:0},{active:1},{active:0}],q,2),[true]);
  assert.deepEqual(signal(secret,[{active:1},{active:1},{active:0}],q,2),[false]);
});
