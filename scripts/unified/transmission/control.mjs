// Replay the complete contemporary K before exposing it to any lesson.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {isolate} from './room.mjs';
import {trial} from './trial.mjs';
import {runAdmissions} from '../open-batches.mjs';
import {save} from '../harness.mjs';

export async function run(url,arms,codes){
  const names=Object.keys(arms);
  assert.deepEqual(names,process.argv[3].split(','));
  const room=await isolate(Object.values(arms).some(a=>a.lessons));
  const {manifest}=room;
  await runAdmissions(url,names,(arm,code)=>trial(code,room,arms[arm]),
    {arms,room:manifest.seal},process.argv.slice(2),codes);
  if(process.argv.length===5)save(process.argv[2]+'/room.json.gz',{manifest,arms,ms:room.ms});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await run(import.meta.url,{empty:{}});
