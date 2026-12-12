// Match the preserved optional candidates to the exact, archived C10 corpus.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
const bytes=readFileSync(process.argv[2]);
const hash=createHash('sha256').update(bytes).digest('hex');
const origin=new URL('../../campaign-10/checks/',import.meta.url);
const read=name=>JSON.parse(readFileSync(new URL(name,origin)));
const absent=read('candidate-absence.json'), available=read('candidate-fields.json');
assert.equal(hash,absent.corpusSha256);
const corpus=JSON.parse(gunzipSync(bytes));
assert.equal(corpus.sourceSha,absent.sourceSha);
assert.equal(corpus.comparisons.length,absent.comparisons);
const present={}, missing={};
for(const r of corpus.comparisons){
  const k=r.game+'/'+r.sequence;
  present[k]=Object.entries(r.fields).filter(([,v])=>v.candidate!=null).map(([f])=>f);
  const none=Object.entries(r.fields).filter(([,v])=>v.candidate==null).map(([f])=>f);
  if(none.length)missing[k]=none;
}
assert.deepEqual(present,available);
assert.deepEqual(missing,absent.absent);
console.log(JSON.stringify({source:corpus.sourceSha,corpusSha256:hash,comparisons:corpus.comparisons.length,
  present:Object.values(present).reduce((n,a)=>n+a.length,0),absent:Object.values(missing).reduce((n,a)=>n+a.length,0),verified:true}));
