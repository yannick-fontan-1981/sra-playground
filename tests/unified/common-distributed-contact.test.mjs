import test from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {packet} from '../../src/gsa/knowledge/common/relations.mjs';
import {arrivals,materialize,validPath} from '../../src/gsa/knowledge/common/paths.mjs';
import {peer,recordArrival,renewRoutes} from '../../src/gsa/knowledge/common/distributed-contact.mjs';
import {roleHistory} from '../../src/gsa/knowledge/common/role-history.mjs';

const meter=(budget={})=>measure({...initialEffort(),...budget},{direct:true});
function pair(){
  const field={base:9,condition:{tone:5},points:[0,1,2,3].map(i=>({
    p:[3*i+1,0],bbox:[3*i,0,3*i+2,0],base:9
  }))};
  const scene={rows:[[9,6,9,5,6,5,9,1,9,9,9,9]]};
  const x={field,where:2,distributed:{bind:true,inverse:true}};
  const {symbol}=peer(x,scene,0,meter());
  return {x,scene,symbol};
}
test('require a unique counterpart on current evidence, pay for every cell and withhold under occlusion',()=>{
  const {x,scene,symbol}=pair();
  assert(symbol);
  assert.equal(peer(x,scene,0,meter()).site,1);
  assert.equal(peer(x,scene,0,meter({edges:8})).status,'capacity');
  assert.equal(peer(x,scene,3,meter()).status,'unmarked');
  recordArrival(x,0,1,symbol);
  renewRoutes(x,scene,meter());
  assert.deepEqual(x.redirects,[[0,1,true],[1,0,false]]);
  scene.rows[0][10]=6;
  assert.equal(peer(x,scene,0,meter()).status,'ambiguous');
  renewRoutes(x,scene,meter());
  assert(!x.redirects);
  scene.rows[0][10]=9;
  x.where=1;
  renewRoutes(x,scene,meter());
  assert(!x.redirects&&x.routes.size===2);
  x.where=3;
  renewRoutes(x,scene,meter());
  assert.deepEqual(x.redirects,[[0,1,true],[1,0,false]]);
});
test('a one-way observation defeats only the conjectured reverse, repeated forward evidence cannot resurrect it',()=>{
  const {x,scene,symbol}=pair();
  recordArrival(x,0,1,symbol);
  recordArrival(x,1,1,symbol);
  recordArrival(x,0,1,symbol);
  renewRoutes(x,scene,meter());
  assert.deepEqual(x.redirects,[[0,1,true]]);
  recordArrival(x,1,0,symbol);
  renewRoutes(x,scene,meter());
  assert.deepEqual(x.redirects,[[0,1,true],[1,0,true]]);
  recordArrival(x,0,0,symbol);
  renewRoutes(x,scene,meter());
  assert.deepEqual(x.redirects,[[1,0,true]]);
  recordArrival(x,1,1,symbol);
  renewRoutes(x,scene,meter());
  assert(!x.redirects);
});
const incidence={relation:'contact',places:[[0,0],[1,0],[2,0],[3,0],[4,0]],at:0,visited:[0],
  links:[[1],[0],[3],[4],[]],outlets:[4],open:[1],residue:'restored',
  association:null,effects:1,accepted:3,redirects:[[1,2,false],[2,1,true]]};
test('only the attained site can discharge a spatial obligation, including when reusing a continuation',()=>{
  const x=packet([incidence])[0];
  const law={missing:[2,3,4],contacts:[2,3],end:4},commands=[1,3,4];
  const request={id:'transfer',relation:x,law};
  assert.deepEqual(arrivals(x,commands),[2,3,4]);
  assert.deepEqual(materialize([request],3,meter(),{}).paths,[commands]);
  assert(validPath(x,commands,law,3));
  assert(!validPath(x,commands,law,2));
  assert(!validPath(x,commands,{...law,missing:[1,3,4]},3));
  const closed={...x,access:{closed:[1],bans:[],controls:[],opened:[]}};
  assert(!validPath(closed,commands,law,3));
  const stale={...request,relation:{...x,redirects:[[2,1,true]]}};
  assert.deepEqual(materialize([stale],3,meter(),{},commands).paths,[]);
  assert.throws(()=>packet([{...x,redirects:[[1,1,false]]}]));
  assert.throws(()=>packet([{...x,redirects:[[1,2,true],[1,3,true]]}]));
});
test('a credit hides the last position, and cannot choose between rival locations',()=>{
  const h=roleHistory({mode:'both',minimum:1});
  const read=h.after({ambiguousArrival:true,mark:{base:3,inks:[1],pattern:'1x1/0,0=1'}},
    {credit:true,reads:[]});
  assert.equal(read.reason,'unseen-arrival');
  assert.deepEqual(h.facts().receivers,[]);
});
