// Start with a passive measurement. All recorded commands come from the native engine.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {run,digest} from './ss11-native.mjs';
import {voice} from '../iv03/ss11-voice.mjs';
const v=voice(),r=await run({observer:v});
const old=JSON.parse(await readFile(new URL('../iv03/ss11.json',import.meta.url)));
assert.deepEqual(r.receipts,old.receipts);
assert.deepEqual(r.batches,old.base.batches);
assert.equal(digest(r.triplets),old.base.fields);
assert.equal(r.trace,old.base.trace);
const inspect=n=>{
  const {offer,remaining,facts,effect,forecast}=v.history[n-1];
  return {n,remaining,kind:offer.kind,offer:offer.steps.at(-1),target:offer.target,contact:facts.contact,
    alternativeCount:offer.choiceSelection?.alternatives?.length,forecast,from:effect.from,to:effect.to,
    otherChanges:effect.otherChanges};
};
const facts=[16,17,18,25,27,35,36,43,44,51,53,54,61,62,63,70].map(inspect);
assert.deepEqual(facts.find(x=>x.n===36).forecast.samePhysicalInput,[27]);
console.log('PASSIVE',JSON.stringify({facts,trace:r.trace,wall:r.wall,observer:r.overhead}));
