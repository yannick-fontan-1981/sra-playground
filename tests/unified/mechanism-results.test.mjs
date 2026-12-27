import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {collapse,contrast,corrections,score} from '../../scripts/unified/mechanism-results.mjs';
import {trialsFile,comparisons} from '../../scripts/unified/mechanism-tests.mjs';
import {differing} from '../../scripts/unified/visual-consistency.mjs';

test('visiting again is different from staying put and shared approach is excluded',()=>{
  assert.deepEqual(collapse(['A','A','B','A','A']),['A','B','A']);
  const path=seq=>({prior:2,frames:[...'xy'+seq].map(t=>[t])});
  const base=path('ABBC');
  assert.equal(contrast({base,other:path('AABCCC')}).distinct,false);
  const twice=contrast({base,other:path('ABAC')});
  assert.equal(twice.distinct,true);
  assert.equal(twice.novel,0);
  assert.equal(twice.recurring,1);
  assert.equal(contrast({base,other:path('AxC')}).novel,1);
});

test('divergence compares physical gestures including unequal length',()=>{
  assert.equal(differing([[1]],[[1,null]]),1);
  assert.equal(differing([[1,undefined]],[[1,null]]),0);
  assert.equal(differing([[6,8,3]],[[6,8,3],[1]]),2);
  assert.equal(differing([[6,8,3]],[[6,3,8]]),1);
});

test('a revised claim requires the exact replay and its matching public observations',()=>{
  const file=read(comparisons),plans=read(trialsFile),notes=read(corrections);
  assert.equal(digest(score(plans,file.records,notes)),digest(file));
  const [name,index]=Object.keys(notes)[0].split('/');
  const trace=file.records[name].traces[index-1];
  trace.images[1][0]='';
  assert.throws(()=>score(plans,file.records,notes),assert.AssertionError);
  assert.throws(()=>score({...plans,previous:'wrong'},file.records),assert.AssertionError);
});
