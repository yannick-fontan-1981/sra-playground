// Reproduce an existing open reference with the new public channel.
// A second independent reader is deliberately denied every choice.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,sum} from './harness.mjs';
import {play,firstChange,referenceReader} from './continuous-play.mjs';
import {cohort} from './coupling-comparison.mjs';

export async function verifyChannels(roster=cohort){
  const source=read('docs/unified/evidence/U614b-isolated.json.gz');
  const witness=source.summaries.find(x=>x.name==='ordinary');
  const records=[];
  assert(roster.length&&new Set(roster).size===roster.length);
  for(const code of roster){
    assert(cohort.includes(code));
    const a=witness.records.find(x=>x.code===code);
    const b=await play(code,{factory:referenceReader,mode:'observe'});
    assert.equal(firstChange(a,b),undefined);
    assert.equal(a.hash,b.hash);
    assert.deepEqual(a.proof,b.proof);
    const meter=b.challenger.counts;
    assert.equal(meter.selected,0);assert.equal(meter.outsider,a.steps.length);
    assert.equal(meter.aligned,a.steps.length);assert.equal(meter.credits,a.won);
    assert.equal(meter.different,0);
    for(const [i,t]of b.decisions.entries()){
      assert.deepEqual(t.before.q,t.before.w);
      assert.deepEqual(t.before.candidate,t.before.ordinary);
      assert.deepEqual(t.before.candidate.proof,a.decisions[i].proof);
      assert.deepEqual(t.replyA,t.replyB);
    }
    records.push({code,opening:b.opening,proof:b.proof,
      challenger:b.challenger,incumbent:b.ordinary,stopped:b.stopped,
      cpuUs:b.cpuUs,elapsedMs:b.elapsedMs});
    console.log(code,b.won,meter.observed,meter.stopped);
  }
  return {scope:'Same reader twice, separate memory. Every commitment, choice and return compared. No added authority.',
    records,steps:sum(records,r=>r.proof.count),levels:sum(records,r=>r.proof.won)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [target,...codes]=process.argv.slice(2);
  const result=await verifyChannels(codes.length?codes:cohort);
  if(target)save(target,result);
  console.log(result.steps,result.levels);
}
