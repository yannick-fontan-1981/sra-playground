import test from 'node:test';
import assert from 'node:assert/strict';
import {lossScope} from '../../src/gsa/knowledge/common/availability.mjs';
import {materialize,validPath} from '../../src/gsa/knowledge/common/paths.mjs';
import {peer,recordArrival,renewRoutes} from '../../src/gsa/knowledge/common/distributed-contact.mjs';
import {packet} from '../../src/gsa/knowledge/common/relations.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
const meter=(budget={})=>measure({...initialEffort(),...budget},{direct:true});

test('a local loss requires prior availability and occupancy, and reopening cancels the active restriction',()=>{
  const memory=new Set(),spent=new Set();
  assert.deepEqual(lossScope(memory,spent,[],[1,4],meter()),[]);
  assert.deepEqual(lossScope(memory,spent,[1,2,3],[4],meter()),[]);
  spent.add(1);spent.add(2);
  assert.deepEqual(lossScope(memory,spent,[1,2,3],[4],meter()),[1]);
  assert.deepEqual(lossScope(memory,spent,[1,2,3],[1,4],meter()),[]);
  assert.equal(lossScope(memory,spent,[2],[3],meter({edges:0})),undefined);
  assert(!memory.has(3));
});
test('a covered endpoint can be projected for later, never assigned immediately by appearance history',()=>{
  const x={where:2,field:{base:1,condition:{tone:3},
    points:[0,1,2].map(i=>({bbox:[i*3,0,i*3+2,0],base:1}))},
    distributed:{bind:true,inverse:true,cover:true}};
  const scene={rows:[[1,2,1,3,2,3,1,0,1]]};
  const {symbol}=peer(x,scene,0,meter());
  recordArrival(x,0,1,symbol);
  x.where=1;scene.rows[0][4]=0;
  x.under={at:1,symbol};
  renewRoutes(x,scene,meter());
  assert.equal(x.covered,1);
  assert.deepEqual(x.redirects,[[0,1,true],[1,0,false]]);
  assert.notEqual(peer(x,scene,0,meter()).status,'candidate');
  const [y]=packet([{relation:'contact',places:[[0,0],[1,0],[2,0],[3,0]],at:1,visited:[1],
    links:[[3],[0,2],[1],[]],outlets:[3],open:[0,2],residue:'restored',
    association:null,effects:1,accepted:3,redirects:x.redirects,covered:1}]);
  const law={missing:[3]};
  assert(!validPath(y,[0,2,1,3],law,4));
  assert(validPath(y,[2,1,3],law,3));
  assert.deepEqual(materialize([{relation:y,law}],3,meter(),{}).paths,[[2,1,3]]);
  x.where=2;
  renewRoutes(x,scene,meter());
  assert.equal(x.under,undefined);
  assert.equal(x.redirects,undefined);
  assert.equal(x.covered,undefined);
  scene.rows[0][4]=2;
  renewRoutes(x,scene,meter());
  assert.deepEqual(x.redirects,[[0,1,true],[1,0,false]]);
});
