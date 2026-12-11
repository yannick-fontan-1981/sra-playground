import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hash,address} from '../../../../scripts/sic-exact-field-catalogue.mjs';
import {withSixthCampaign,checkLotTwoProjection} from '../campaign-6/import-reviews.mjs';
export {checkLotTwoProjection};

const file='docs/diagnostics/sic-clarity-lot-2/campaign-7/verdicts.json';
const digest='71e1a24e0fdb59794c465b89693446985df7151a3b6f5bb60b3090b278fdda9f';
const parent='9218da8d98c61b6f5cb45f31533c693eae97edd104395f17fe5e3c661cf8c6ef';
function read(bytes){
  assert.equal(hash(bytes),digest,'C7 opinions or evidence changed');
  return JSON.parse(bytes);
}

// Only for the closed historical snapshot. Never invert a joint registry.
export function sixthRegistry(installed){
  const previous=structuredClone(installed);
  for(const {game,sequence,channel,signature,previous:old} of read(readFileSync(file))){
    const tokens=previous[game][channel];
    assert.equal(tokens[sequence-1],signature,address(game,sequence,channel));
    tokens[sequence-1]=old;
  }
  assert.equal(hash(JSON.stringify(previous)+'\n'),parent);
  return previous;
}

export function withSeventhCampaign(base,bytes=readFileSync(file)){
  const changes=read(bytes);
  const joint=withSixthCampaign(base);
  const {records,sources,lotTwoSignatures}=joint;
  const archives=JSON.parse(readFileSync(new URL('../campaign-4/sources.json',import.meta.url))).archives;
  const seen=new Set();
  sources[file]=digest;
  for(const item of changes){
    const {game,sequence,channel,previous,signature,beforeHash,before,level,after,afterHash,sourceSha,artifact}=item;
    const k=address(game,sequence,channel);
    assert.ok(!seen.has(k) && ['reason','result'].includes(channel),k);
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
    if(lotTwoSignatures.has(k))assert.equal(lotTwoSignatures.get(k),previous,k+' prior signature');
    assert.match(signature,/^[a-f0-9]{64}$/);
    assert.notEqual(item.composedHash,item.legacyHash);
    assert.notEqual(signature,previous);
    records.set(k,[{...item,lot:2,file,reviewId:k,...(channel==='reason'?{projection:'plan'}:{})}]);
    lotTwoSignatures.set(k,signature);
  }
  return joint;
}
