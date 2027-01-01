import assert from 'node:assert/strict';
import test from 'node:test';
import {indexed} from '../../src/gsa/knowledge/common/symbol-index.mjs';
import {guard} from '../../scripts/unified/index-retention.mjs';
import {detached} from '../../scripts/unified/detached-model.mjs';

const cost={assess:()=>true};
const keys=[1,2,3,4];
function scene(rotate=false){
  const objects=[],all=objects;
  function put(x,y,a,b,kind,links=[]){
    if(rotate)[x,y,a,b]=[y,x,b,a];
    const t={kind,x,y,a,b,r:x+a-1,s:y+b-1,rectangular:false,
      neighbors:new Set(links),copies:2,i:objects.length};
    objects.push(t);
    return t.i;
  }
  for(const y of [3,9]){
    const left=put(0,y,4,4,'l'),right=put(6,y,8,4,'r'),extra=put(4,y-3,5,3,'extra');
    put(4,y+1,2,1,'arm',[left,right,extra]);
  }
  return {objects,all,frames:[],cells:new Map()};
}
test('extra neighbours cannot conceal required contacts in either axis',()=>{
  for(const rotate of [false,true]){
    const s=scene(rotate);
    assert.equal(indexed(s,keys,cost).reason,'bridge');
    s.objects.at(-1).kind='other';
    assert(!indexed(s,keys,cost).admit);
  }
});
test('the index never uses one eligible link or a lone exterior value',()=>{
  const s=scene();
  s.objects.at(-1).neighbors.delete(4);
  s.frames.push({members:[1,2,3,4],size:[3,3]});
  s.cells.set('3,3',Array(5));
  assert(!indexed(s,[...keys,6],cost).admit);
  s.cells.get('3,3').push(null);
  assert.equal(indexed(s,[...keys,6],cost).reason,'lattice');
  assert(!indexed(s,keys,cost).admit);
});
test('failure to pay is a cut distinct from exclusion of an impossible layout',()=>{
  const s=scene();
  const refused={assess:()=>false};
  const bill=indexed(s,keys,refused);
  assert(!bill.admit&&bill.work>0);
  assert.equal(bill.reason,'index-budget');
  const record={early:0,reasons:{},work:0};
  assert.equal(guard(s,keys,refused,record).lack,bill.reason);
  assert.equal(record.work,bill.work);
  assert.deepEqual(record.reasons,{'index-budget':1});
});
test('only a search for observations is added to the detached model',async()=>{
  const {receipt,createCommon}=await detached('expression-inquiry');
  assert(receipt['gsa/knowledge/common/symbol-index.mjs']);
  assert.throws(()=>createCommon({expression:{game:true,indexed:true}}));
  assert.throws(()=>createCommon({expression:{indexed:{claim:true}}}));
});