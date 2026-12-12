import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hash,address} from '../../../../scripts/sic-exact-field-catalogue.mjs';
import {withEleventhCampaign,checkLotTwoProjection} from '../campaign-11/import-reviews.mjs';
export {checkLotTwoProjection};

const file='docs/diagnostics/sic-clarity-lot-2/campaign-12/verdicts.json';
const digest='a2c36280dd6214ea8959be6f7312727b610994fef7323f298704f062d684c512';
const parent='17692c92e9d9a5fd00adeecd6e72d3ea6ccbeceaab821ccce64615b9280f3fa2';
function read(bytes){
  assert.equal(hash(bytes),digest,'C12 opinions or evidence changed');
  const changes=JSON.parse(bytes);
  // The prior display fixes the scope independently of the new editorial decisions.
  const {fullyOrange}=JSON.parse(readFileSync(new URL('../campaign-11/checks/proofs.json',import.meta.url))).display;
  const target=new Set();
  for(const [game,actions] of Object.entries(fullyOrange))for(const n of actions)
    for(const field of ['reason','expectation','result'])target.add(address(game,n,field));
  assert.equal(target.size,84);
  for(const {game,sequence,channel} of changes){
    const key=address(game,sequence,channel);
    assert.ok(target.delete(key),key+' duplicate or outside the C11 orange triplets');
  }
  assert.equal(target.size,0,'missing C12 field');
  return changes;
}

// Only for the closed historical snapshot. Never invert a joint registry.
export function eleventhRegistry(installed){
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

export function withTwelfthCampaign(base,bytes=readFileSync(file)){
  const changes=read(bytes);
  const joint=withEleventhCampaign(base);
  const {records,sources,lotTwoSignatures}=joint;
  const archives=JSON.parse(readFileSync(new URL('../campaign-4/sources.json',import.meta.url))).archives;
  sources[file]=digest;
  for(const item of changes){
    const {game,sequence,channel,previous,signature,beforeHash,before,level,after,afterHash,sourceSha,artifact}=item;
    const k=address(game,sequence,channel);
    assert.equal(previous,null,k+' C12 only adds missing fields');
    assert.ok(!lotTwoSignatures.has(k),k+' prior admission');
    assert.ok(archives.some(a=>a.games.includes(game)&&a.source===sourceSha&&a.artifact===artifact),k);
    const pattern=/^:epoch:(\d+):revision:(\d+):frame:([0-9a-f]{16})$/;
    const start=pattern.exec(before);
    assert.match(beforeHash,/^[a-f0-9]{64}$/,k);
    assert.ok(start && Number(start[1])===level && Number(start[2])===sequence && start[3]===beforeHash.slice(0,16),k);
    if(channel==='result'){
      const end=pattern.exec(after);
      assert.match(afterHash,/^[a-f0-9]{64}$/,k);
      assert.ok(end && end[1]===start[1] && Number(end[2])===Number(start[2])+1 && end[3]===afterHash.slice(0,16),k);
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
