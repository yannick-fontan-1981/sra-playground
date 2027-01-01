import test from 'node:test';
import assert from 'node:assert/strict';
import {clauses,permits,validateLessons} from '../../src/gsa/knowledge/common/lesson-contract.mjs';
import {digest,read} from '../../scripts/unified/harness.mjs';
import {path} from '../../scripts/unified/transmission/faculty.mjs';
import {convert,proposals} from '../../scripts/unified/transmission/extract.mjs';

test('only closed, canonical and independent claims survive import',()=>{
  const a=proposals();
  assert.deepEqual(validateLessons(a),a);
  assert.throws(()=>validateLessons([...a].reverse()));
  assert.throws(()=>validateLessons(a.concat(a)));
  for(const o of [{branch:[1,2]},{coordinates:[12,0]},{time:12},{code:'X'},{id:8},
    {comment:'use it now'},{roles:['a','7']},{status:'won'},{origin:'inferred'}]){
    assert.throws(()=>validateLessons([{...a[0],...o}]));
  }
  assert.throws(()=>validateLessons([null]));
  assert.throws(()=>clauses([['effect','my-code']]));
  assert.throws(()=>clauses([['aggregation','known-level']]));
  const read=permits(a);
  a[0].proposition.proposal='unknown';
  assert(read('action','symmetry'));
  assert(!read('action','unknown'));
  assert(read('aggregation','direction')&&read('aggregation','sum'));
});
test('orientation rivals can be proposed without binding their local interpretation',()=>{
  const c=clauses([['expression','absolute-axis'],['correspondence','same-order']]);
  assert.equal(validateLessons(c).length,2);
  assert(!permits(c)('expression','relative-axis'));
  assert.equal(permits([])('action','replacement'),false);
});
test('claims grounded in prospectively sealed questions, no retrospective insertion',()=>{
  const {sources}=read(path);
  const result=convert(sources);
  assert.equal(result.checksum,digest(proposals()));
  sources[0].questions[0].injected=true;
  assert.throws(()=>convert(sources));
});
