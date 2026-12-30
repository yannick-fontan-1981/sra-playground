// Requalification after merging two histories. Never rewrite the HT07
// archive or ask its checker to accept a different source identity.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {digest,read,save} from './harness.mjs';
import {trainingPacket} from './panel.mjs';
import {games,policies} from './transport-transfer.mjs';

const experiments=[['a','control',policies.control],['b','active',policies.active],
  ['c','reference','factoredcreditagreement'],['d','neither',policies.neither]];
const crossed=[['b','control','factoredcreditagreement'],['c','active','factoredsharedobligations'],
  ['d','resumption','factoredreturnjoint'],['e','combined','factoredsharedrecovery']];
export async function convergence(root,common=false){
  const memory=new Map();
  const origin=read('docs/unified/transport/transfer.json.gz');
  const data=[];
  let fingerprint,source,gestures=0;
  for(const [suffix,mode,edition] of common?crossed:experiments){
    const policy='counted-'+edition,path=join(root,(common?'diag-U587':'diag-U586')+suffix,'native',policy);
    const {manifest,rows,summary}=read(join(path,'panel.json.gz'));
    const checked=read(join(path,'checked.json.gz'));
    assert.equal(manifest.policy,policy);
    assert.equal(manifest.view,'native');
    source??=manifest.source;fingerprint??=manifest.fingerprint;
    assert.equal(source,manifest.source);
    assert.equal(fingerprint,manifest.fingerprint);
    assert.equal(checked.executed,summary.gestures);
    assert.deepEqual(rows.map(t=>t.code).sort(),games);
    assert.deepEqual(checked.runs.map(t=>t.code).sort(),games);
    const records=[];
    for(const {code,hash,audit,steps,opening,won,finished} of rows){
      const prior=common?(['control','resumption'].includes(mode)?'control':'active'):mode==='reference'?'control':mode;
      const match=origin.episodes.find(t=>t.view==='native'&&t.code===code&&t.id===prior);
      const replay=origin.runs.find(t=>t.view==='native'&&t.code===code&&t.id===prior);
      const actual=checked.runs.find(t=>t.code===code);
      const {receipt}=read(join(path,code+'.json.gz'));
      assert.equal(digest(steps),hash);
      assert.equal(digest(receipt.steps),hash);
      assert.equal(hash,actual.hash);assert.equal(hash,match.hash);
      assert.equal(audit,match.audit);assert.equal(opening,match.opening);
      assert.equal(won,actual.won);assert.equal(won,match.won);
      assert.equal(finished,true);assert.equal(replay.physical,actual.physical);
      assert.deepEqual(receipt.budgets,match.budgets);
      assert.equal(receipt.memoryDigest,digest(await trainingPacket(policy,code)));
      if(common){
        if(!memory.has(code))memory.set(code,receipt.memoryDigest);
        assert.equal(receipt.memoryDigest,memory.get(code));
      }else if(mode!=='reference')assert.equal(receipt.memoryDigest,match.memory);
      assert(!receipt.factorModules.some(t=>/\/games\/|\/transport\/|\/scripts\//.test(t)));
      for(const name of ['gsa/exclusive-resources.ts','gsa/incidence-capacity.ts','gsa/verified-continuation.ts'])
        assert(receipt.factorModules.includes(name));
      const first=steps[0];
      records.push({code,opening,won,gestures:steps.length,first:[first.action,first.point?.x,first.point?.y],
        memory:receipt.memoryDigest,sameMemoryAsHT:receipt.memoryDigest===match.memory,hash,audit,physical:actual.physical});
      gestures+=steps.length;
    }
    data.push({mode,policy,node:manifest.node,summary,records,checked:digest(checked)});
  }
  return {scope:'Native admitted full games after union, compared to HT07 outside the pilot.',
    ...common&&{common:true},source,fingerprint,origin:origin.hash,gestures,data};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [root,file,mode]=process.argv.slice(2);
  assert(!mode||mode==='crossed');
  const result=await convergence(root,mode==='crossed');
  save(file,result);
  console.log(result.source,result.gestures);
}
