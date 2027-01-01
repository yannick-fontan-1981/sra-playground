import {test} from 'node:test';
import assert from 'node:assert/strict';
import {launch} from '../../scripts/unified/continuity/isolate.mjs';
import {isolate,start,inspect,checkSource} from '../../scripts/unified/transmission/room.mjs';
import {policies} from '../../scripts/unified/retention-study.mjs';

const room=await isolate();
test('no teacher, solution archive, tool or unstripped dependency in the materialized student',()=>{
  const {listing,receipt,bytes}=room.manifest;
  assert.equal(Object.keys(receipt).length,255);
  assert.equal(listing.length,257);
  assert(bytes>0);
  assert.equal(new Set(listing.map(([p])=>p)).size,listing.length);
  assert(listing.every(([p])=>!/(?:historical|linked-indicators|accord|superposition|evidence\/|\.json|\.gz)/.test(p)));
  assert.throws(()=>inspect(room.dir,listing.slice(1)));
  for(const src of ["import fs from 'node:fs'","import('where')","const h=process.env","globalThis.fetch(uri)"])
    assert.throws(()=>checkSource('probe.mjs',src));
});
test('a clean process denies both external import and file read',async()=>{
  const channel=await start(room);
  const {state}=await channel.finish();
  assert.equal(state.counts.opportunities,0);
  assert.equal(state.counts.outsider,0);
});
test('startup rejects answer, identity and arbitrary options',async()=>{
  await assert.rejects(launch(room,{settings:policies.model,code:'identity'}),/Invalid isolation/);
  await assert.rejects(launch(room,{settings:{...policies.model,move:'hint'}}),/Invalid isolation/);
});
test('no callback to nominate a gesture or extra fields in the public image',async()=>{
  for(const message of [{command:{d:1}},{input:{frame:[[0]],menu:[1],remaining:3,level:1}}]){
    const channel=await start(room);
    try{await assert.rejects(channel.send(message),/Invalid isolation/)}finally{channel.abort()}
  }
});
