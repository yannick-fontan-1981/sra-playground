// Examiner only. Arrange two publications with a known interleaving,
// without racing an evaluation or writing to any student's directory.
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,realpathSync,existsSync,readdirSync,unlinkSync,rmdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {publishRoom} from '../../scripts/unified/transmission/room.mjs';

test('the verified name is absent until publication and never partially populated',()=>{
  const root=realpathSync(mkdtempSync(resolve(tmpdir(),'room-test-')));
  const hash=s=>createHash('sha256').update(s).digest('hex');
  const files=[['only.mjs','void 0'],['sub/item.mjs','void 1']];
  const listing=files.map(([path,body])=>[path,hash(body)]);
  const seal=hash(JSON.stringify(listing)),dir=resolve(root,seal);
  function* interrupted(){
    yield files[0];
    assert(!existsSync(dir));
    publishRoom(root,dir,files,listing);
    yield files[1];
  }
  publishRoom(root,dir,interrupted(),listing);
  assert.deepEqual(readdirSync(root),[seal]);
  assert.throws(()=>publishRoom(root,resolve(root,'not-the-seal'),files,listing));
  assert.equal(realpathSync(dir),dir);
  for(const [p]of files)unlinkSync(resolve(dir,p));
  rmdirSync(resolve(dir,'sub'));
  rmdirSync(dir);
  rmdirSync(root);
});
