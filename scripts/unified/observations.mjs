// Verify every offered event against the decision and public return.
// The target cohort is never involved in deciding which events count.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { digest,evidence,game,read,save,sum } from './harness.mjs';
import { armSummary,checked } from './campaign.mjs';
import { projectEpisodes } from '../../src/gsa/episode-memory.mjs';

export const ledgerFile=evidence+'U59a-experiences.json';
export function reconstruct(row){
  const events=[];
  for(const [i,d]of row.decisions.entries()){
    const q=d.exchange.expectations.world?.episode;
    const r=d.receipt.subscribers.world?.episode;
    assert.equal(!!q,!!r);
    if(!q)continue;
    assert.equal(d.exchange.seq,d.receipt.seq);
    assert.equal(d.exchange.seq,i+1);
    assert.equal(r.record,events.length);
    assert(['advance-together','remain','identity-lost','unresolved'].includes(r.result));
    assert(['ACTION1','ACTION2','ACTION3','ACTION4'].includes(d.exchange.command));
    assert.equal(q.prediction,'advance-together');
    assert.deepEqual(q.step,[null,[0,-1],[0,1],[-1,0],[1,0]][Number(d.exchange.command.at(-1))]);
    if(d.receipt.credit)assert.equal(r.result,'unresolved');
    if(r.result==='advance-together')assert(row.steps[i].changed);
    events.push({source:d.exchange.source,ref:d.receipt.after,seq:i+1,...q,result:r.result});
  }
  return events;
}

export function acquisitions(){
  const arm=checked('U59a-native',true);
  assert.equal(arm.policy,'counted-nobanks-recording');
  const powers=[];
  const archive=read(evidence+'U59a-learning-receipts.json.gz');
  assert.equal(archive.length,arm.rows.length);
  for(const [i,r]of arm.rows.entries()){
    const {receipt}=archive[i];
    assert.equal(digest(receipt),r.receipt);
    const events=reconstruct(r);
    assert.deepEqual(events,receipt.unified.knowledge.episodes);
    const projected=projectEpisodes(events,1);
    if(events.length)powers.push({code:r.code,fold:game.get(r.code).fold,
      audit:r.audit,receipt:r.receipt,finished:r.finished,events,accepted:projected.length});
  }
  const events=powers.flatMap(t=>t.events);
  const counts=Object.fromEntries(Object.entries(Object.groupBy(events,t=>t.result)).map(([k,l])=>[k,l.length]));
  assert.equal(sum(powers,x=>x.accepted),counts['advance-together']??0);
  const donors=powers.filter(t=>t.accepted);
  return {source:armSummary(arm),counts,total:events.length,proposed:powers.length,
    eligible:donors.length,unfinished:donors.filter(t=>!t.finished).map(t=>t.code),powers};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const result=acquisitions();
  if(process.argv.includes('--write'))save(ledgerFile,result);
  assert.deepEqual(result,read(ledgerFile));
  const {powers,source,...summary}=result;
  console.log(summary);
  for(const t of powers)console.log(t.code,t.accepted,t.events.length);
}
