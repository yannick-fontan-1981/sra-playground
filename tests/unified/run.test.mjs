import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync,readFileSync,unlinkSync,rmdirSync,writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { argumentsFor,prepare } from '../../scripts/unified/run.mjs';

test('the default and the negative control share a pilot and fixed public budgets',()=>{
  const a=argumentsFor([]),b=argumentsFor(['--memory','none','--view','combined']);
  assert.equal(a.codes.length,138);
  assert.deepEqual(a.codes,b.codes);
  assert.equal(a.policy,'counted-reliable-coupledtrace');
  assert.equal(b.policy,'counted-nobanks-coupledtrace');
  assert.equal(a.view,'native');
  assert.equal(b.view,'combined');
  assert.deepEqual(argumentsFor(['--games','CAVA,PORT']).codes,['CAVA','PORT']);
  assert.equal(argumentsFor(['--games','transformed']).codes.length,22);
});
test('exclude manual authority, goal alteration and out-of-panel claims',()=>{
  for(const bad of [['--memory','sic'],['--level','4'],['--jobs','0'],['--view','unknown'],
    ['--check','.','--view','native'],['--games','CAVA,CAVA'],['--games','DOES_NOT_EXIST']])
    assert.throws(()=>argumentsFor(bad));
  assert(argumentsFor(['--check','.']).check);
});
test('a run can resume its own evidence without reusing a different version or replacing files',()=>{
  const root=mkdtempSync(join(tmpdir(),'unified-check-'));
  const other=join(root,'another.txt'),file=join(root,'unified-run.json');
  const spec={view:'native',source:'a',codes:['X']};
  writeFileSync(other,'existing');
  assert.throws(()=>prepare(root,spec));
  assert.equal(readFileSync(other,'utf8'),'existing');
  unlinkSync(other);
  prepare(root,spec);
  prepare(root,spec);
  assert.throws(()=>prepare(root,{...spec,source:'b'}));
  assert.throws(()=>prepare(root,{...spec,codes:['Y']}));
  assert.deepEqual(JSON.parse(readFileSync(file,'utf8')),spec);
  unlinkSync(file);
  rmdirSync(root);
});
