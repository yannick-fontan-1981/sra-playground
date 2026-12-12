// Match the preserved optional candidates to the exact, archived C12 corpus.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
const bytes=readFileSync(process.argv[2]);
const hash=createHash('sha256').update(bytes).digest('hex');
const origin=new URL('../../campaign-12/checks/',import.meta.url);
const read=name=>JSON.parse(readFileSync(new URL(name,origin)));
assert.equal(hash,'3ee219643dcb3981130f522aa93275d2ec219954983e6d45fbb49acd1f020b9d');
const corpus=JSON.parse(gunzipSync(bytes));
assert.equal(corpus.sourceSha,'24dac89a1085a61895925e26fd35749ae5360801');
assert.equal(corpus.comparisons.length,63);
const present={}, missing={};
for(const r of corpus.comparisons){
  const k=r.game+'/'+r.sequence;
  present[k]=Object.entries(r.fields).filter(([,v])=>v.candidate!=null).map(([f])=>f);
  const none=Object.entries(r.fields).filter(([,v])=>v.candidate==null).map(([f])=>f);
  if(none.length)missing[k]=none;
}
if(process.argv.includes('--extract')){
  console.log('FIELDS='+JSON.stringify(present));
  console.log('ABSENT='+JSON.stringify({corpusSha256:hash,sourceSha:corpus.sourceSha,comparisons:63,absent:missing}));
}else{
  assert.deepEqual(present,read('candidate-fields.json'));
  assert.deepEqual(missing,read('candidate-absence.json').absent);
}
console.log(JSON.stringify({source:corpus.sourceSha,corpusSha256:hash,comparisons:corpus.comparisons.length,
  present:Object.values(present).reduce((n,a)=>n+a.length,0),absent:Object.values(missing).reduce((n,a)=>n+a.length,0),verified:true}));
