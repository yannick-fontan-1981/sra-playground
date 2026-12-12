import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hash,address} from '../../../../scripts/sic-exact-field-catalogue.mjs';
import {withTenthCampaign,checkLotTwoProjection} from '../campaign-10/import-reviews.mjs';
export {checkLotTwoProjection};

const file='docs/diagnostics/sic-clarity-lot-2/campaign-11/verdicts.json';
const digest='dba613df93333bdec892f1e13063c1e75b2c3facfc710aea7f6462c7b804c1ac';
const parent='ac99a5f7ab2d4dbfb32f6a2e490e6335d8e6c1c2058a5a0abcd5057c26d8d1e4';
function read(bytes){
  assert.equal(hash(bytes),digest,'C11 opinions or evidence changed');
  return JSON.parse(bytes);
}

// Only for the closed historical snapshot. Never invert a joint registry.
export function tenthRegistry(installed){
  const previous=structuredClone(installed);
  const changes=read(readFileSync(file));
  for(const {game,sequence,channel,signature,previous:old} of changes){
    const tokens=previous[game][channel];
    assert.equal(tokens[sequence-1],signature,address(game,sequence,channel));
    tokens[sequence-1]=old;
  }
  // A first signature beyond a sparse array's old tail creates null slots.
  // Remove those slots only after checking every changed token.
  for(const {game,channel,priorLength} of changes){
    const values=previous[game][channel];
    assert.ok(values.length>=priorLength && values.slice(priorLength).every(v=>v===null));
    values.length=priorLength;
  }
  assert.equal(hash(JSON.stringify(previous)+'\n'),parent);
  return previous;
}

export function withEleventhCampaign(base,bytes=readFileSync(file)){
  const changes=read(bytes);
  const joint=withTenthCampaign(base);
  const {records,sources,lotTwoSignatures}=joint;
  const archives=JSON.parse(readFileSync(new URL('../campaign-4/sources.json',import.meta.url))).archives;
  const seen=new Set();
  sources[file]=digest;
  for(const item of changes){
    const {game,sequence,channel,previous,signature,beforeHash,before,level,after,afterHash,sourceSha,artifact}=item;
    const k=address(game,sequence,channel);
    assert.ok(!seen.has(k) && ['reason','expectation','result'].includes(channel),k);
    assert.equal(previous,null,k+' C11 only adds missing fields');
    assert.ok(!lotTwoSignatures.has(k),k+' prior admission');
    seen.add(k);
    assert.ok(archives.some(a=>a.games.includes(game)&&a.source===sourceSha&&a.artifact===artifact),k);
    const pattern=/^:epoch:(\d+):revision:(\d+):frame:([0-9a-f]{16})$/;
    const start=pattern.exec(before);
    assert.ok(start && Number(start[1])===level && start[3]===beforeHash.slice(0,16),k);
    if(channel==='result'){
      const end=pattern.exec(after);
      assert.ok(end && Number(end[2])===Number(start[2])+1 && end[3]===afterHash.slice(0,16),k);
      assert.match(item.animationHash,/^[a-f0-9]{64}$/);
    }else assert.ok(!after && !afterHash && !item.animationHash);
    assert.ok(!records.has(k)||records.get(k).every(r=>r.lot===2),k+' foreign review');
    assert.match(signature,/^[a-f0-9]{64}$/);
    assert.notEqual(item.composedHash,item.legacyHash);
    assert.notEqual(signature,previous);
    records.set(k,[{...item,lot:2,file,reviewId:k,...(channel!=='result'?{projection:'plan'}:{})}]);
    lotTwoSignatures.set(k,signature);
  }
  return joint;
}
