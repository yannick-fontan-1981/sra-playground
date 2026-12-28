import test from 'node:test';
import assert from 'node:assert/strict';
import {Deferred} from '../../src/gsa/factors/deferred.mjs';

const operation={target:['channel',7],value:'marked',version:'seen',proof:'v1',operation:['add',9],request:true};
test('a diverted request must be resumed with the same operation, target and evidence',()=>{
  const d=new Deferred();
  d.execute(operation,'a');
  assert.equal(d.inspect({...operation,operation:['add',8]}),undefined);
  d.execute({target:operation.target},'b');
  assert.equal(d.inspect(operation).diverted,'b');
  assert.equal(d.inspect({...operation,version:'changed'}),undefined);
  assert.equal(d.result(operation,true,'premature'),undefined);
  assert.equal(d.execute({...operation,proof:'v2'},'c').resumed,'b');
  assert.equal(d.result(operation,undefined,'invisible'),undefined);
  assert.deepEqual(d.result(operation,true,'shown'),{
    origin:'a',proof:'v1',seen:2,verified:true,ref:'shown',resumed:'c'});
  assert.equal(d.inspect(operation),undefined);
});
test('a visible revision invalidates pending work, an imagined revision cannot',()=>{
  const d=new Deferred();
  d.execute(operation,'a');
  const other={...operation,version:'revision',value:'open',request:false};
  d.execute(other,'b');
  assert(d.inspect(operation));
  assert.deepEqual(d.execute({...other,visible:true},'c').invalidated,['a']);
  assert(!d.inspect(operation));
  d.execute(operation,'d');
  d.clear();
  assert.equal(d.inspect(operation),undefined);
});
