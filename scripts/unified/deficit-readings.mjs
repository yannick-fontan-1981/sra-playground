// Separate examiner. Reuse the independent decoding of the shapes
// after public gestures, without feeding a hint back into the run.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {audit} from './term-readings.mjs';
import {asset} from './deficit-verdict.mjs';
import {read,save} from './harness.mjs';

export const images='docs/unified/evidence/U822b-readings.json.gz';
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const archive=read(asset),results=await audit(archive);
  if(process.argv[2]){
    assert(!existsSync(process.argv[2]));
    save(process.argv[2],results);
  }
  assert.deepEqual(read(process.argv[2]??images),results);
  for(const [arm,group]of Object.entries(results))
    for(const [code,r]of Object.entries(group))console.log(arm,code,r.stat.steps,r.stat.derived,r.stat.rejected);
}