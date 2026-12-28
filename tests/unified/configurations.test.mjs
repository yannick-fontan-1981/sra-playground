import test from 'node:test';
import assert from 'node:assert/strict';
import {Configurations} from '../../src/gsa/factors/versions.mjs';
import {indexPairs} from '../../src/gsa/factors/pair-history.mjs';

const keys=['one','two','three'];
const read=values=>values.map((value,i)=>({slot:keys[i],value,visible:true}));
const a=read(['red','cool',2]),b=read(['red','hot',3]),c=read(['blue','hot',3]);
const operation={control:'turn',amount:0.5};
const via=source=>({source,operation});

test('a change of context can reactivate a law, a contradiction only suspends that law',()=>{
  const book=new Configurations();
  assert.equal(book.observe(keys,a,'a').status,'new');
  assert.equal(book.observe(keys,b,'b',via('a')).from,1);
  book.interrupt();
  const again=book.observe([...keys].reverse(),[...a].reverse(),'a1',via('b'));
  assert.deepEqual([again.version,again.status,again.transition],[1,'reactivated',undefined]);
  assert.deepEqual(book.predict(operation),{from:1,to:2,proof:'b',tests:1});
  assert.equal(book.observe(keys,b,'b1',via('a1')).transition.matches,true);
  book.observe(keys,a,'a2',via('b1'));
  assert.equal(book.predict(operation).tests,2);
  const conflict=book.observe(keys,c,'c',via('a2'));
  assert.equal(conflict.transition.matches,false);
  assert.equal(conflict.transition.conflicts,1);
  book.observe(keys,a,'a3');
  assert.equal(book.predict(operation),undefined);
  book.observe(keys,b,'b3');
  assert.equal(book.predict(operation).to,1);
  assert.throws(()=>book.observe(keys,a,'b3'));
});
test('a masked reading cannot write, duplicate evidence or bridge an observation gap',()=>{
  const book=new Configurations();
  book.observe(keys,a,'a');
  book.observe(keys,b,'b');
  const partial=[a[0],{...a[1],visible:false}];
  assert.equal(book.inspect(keys,partial).lookup('three'),undefined);
  assert.equal(book.inspect(keys,[]).lookup('two'),undefined);
  assert.equal(book.inspect(keys,a.slice(1)).lookup('one').value,'red');
  assert.equal(book.inspect(keys,[a[0],c[0]]),undefined);
  assert.equal(book.observe(keys,partial,'f',via('b')),undefined);
  assert.equal(book.observe(keys,b,'b2',via('f')).transition,undefined);
  assert.equal(book.predict(operation),undefined);
  assert.equal(book.observe(keys,b,'b2',via('b')).tests,2);
  const t=book.inspect(keys,[a[1]]).lookup('one');
  t.value='invented';
  assert.equal(book.inspect(keys,[a[1]]).lookup('one').value,'red');
  assert.equal(book.inspect(keys.slice(0,2),a).known,0);
});
test('the other sites can disambiguate an occupied exit despite a changed local pairing',()=>{
  const trace={obligations:new Set(['1,0','2,0','3,0','4,0'])},book=new Configurations();
  const view=(s)=>({trace,related:[...s].flatMap((label,i)=>label==='-'?[]:
    [{source:[i+1,0],label,core:{vector:[1,0]}}]),covered:[2,0]});
  indexPairs(view('aabb'),'a',null,book);
  indexPairs(view('abba'),'b',null,book);
  const unseen=view('a-bb');
  indexPairs(unseen,'first');
  assert.equal(unseen.related[0].possiblePeer,undefined);
  const v=view('a-bb');
  indexPairs(v,'next',null,book);
  const recalled=v.related[0].possiblePeer;
  assert.equal(recalled.previous,'a');
  assert.deepEqual(recalled.configuration.versions,[1]);
  assert.equal(trace.relations.read([1,0],['a',[1,0]]).last,'b');
  for(const s of ['a---','a-cb','a-ba']){
    const w=view(s);
    indexPairs(w,'unseen',null,book);
    assert.equal(w.related[0].possiblePeer,undefined);
  }
});
