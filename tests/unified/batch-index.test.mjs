import assert from 'node:assert/strict';
import test from 'node:test';
import {mkdtempSync,renameSync,unlinkSync,rmdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,basename} from 'node:path';
import {batchIndex} from '../../scripts/unified/open-batches.mjs';
import {save,read} from '../../scripts/unified/harness.mjs';
import {names} from '../../scripts/unified/secondary-projects.mjs';

test('a large study keeps its ordered choices without overflowing the temporary name',()=>{
  const root=mkdtempSync(join(tmpdir(),'study-'));
  assert.equal(batchIndex(root,['first','last']),join(root,'index-first,last.json.gz'));
  assert.equal(names.join(',').length,233);
  const p=batchIndex(root,names);
  assert.notEqual(p,batchIndex(root,names.toReversed()));
  assert(basename(p).length+16<=255);
  const legacy=join(root,'index-'+names.join(',')+'.json.gz');
  const alt=join(root,'old.json.gz');
  save(alt,{prior:true});
  renameSync(alt,legacy);
  assert.equal(batchIndex(root,names,true),legacy);
  save(p,{arms:names});
  assert.deepEqual(read(batchIndex(root,names,true)),{arms:names});
  assert.deepEqual(read(legacy),{prior:true});
  unlinkSync(legacy);
  unlinkSync(p);
  rmdirSync(root);
});