// The removed components must change the evidence actually present
// in the decision, not just the suffix of a policy.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,evidence,sum} from './harness.mjs';
import {verifyReplay} from './transfer-score.mjs';
import {withdrawals} from '../../src/gsa/factors/editions.mjs';

export function compare(bundle){
  const {arms}=bundle;
  const {manifest,rows:[reference]}=arms[0];
  const variants=[[],['sightmemory'],['exposureplan'],['sightmemory','exposureplan'],
    ['disambiguation'],['blankevidence'],['partialfigures']];
  assert.equal(arms.length,variants.length);
  const results=arms.map((arm,i)=>{
    const policy=arm.manifest.policy,removed=withdrawals(policy);
    assert.deepEqual(removed,variants[i]);
    assert.deepEqual(arm.manifest,{...manifest,policy});
    verifyReplay(arm,[[reference.code]],'native');
    const [r]=arm.rows;
    for(const key of ['seed','opening','code','memoryDigest','levels'])assert.equal(r[key],reference[key]);
    const reveal=[],focus=[],answers=[];
    let reduced=0,failures=0;
    for(const [j,entry]of r.intents.entries()){
      const f=entry.inference;
      if(f?.law!=='partialFigure'){
        assert(i>0);
        continue;
      }
      assert(!removed.includes('partialfigures'));
      const {phase,visual,surviving,chosen}=f,step=r.steps[j];
      assert(surviving.length>0&&surviving.every(t=>visual.includes(t)));
      if(removed.includes('sightmemory'))assert.deepEqual(surviving,visual);
      if(surviving.length<visual.length)reduced++;
      if(!entry.response?.ok)failures++;
      const at=j+1;
      if(phase==='reveal'){
        assert(!removed.includes('disambiguation'));
        assert(surviving.length>1);
        if(removed.includes('exposureplan'))assert.equal(f.probe.gain,undefined);
        else assert(f.probe.gain>0&&f.probe.gain<=f.probe.pairs);
        reveal.push(at);
      }else if(phase==='focus'){
        assert.notEqual(f.focus,f.ink);
        focus.push(at);
      }else{
        assert.equal(phase,'identify');
        assert.deepEqual(surviving,[chosen]);
        assert(f.offers.includes(chosen));
        answers.push({at,level:step.level,visible:visual.length,
          marked:!!entry.response?.ok,complete:!!entry.response?.complete});
      }
    }
    if(!i){
      assert.equal(failures,0);
      assert.equal(answers.filter(t=>t.complete).length,r.won);
    }
    return {removed,won:r.won,actions:r.steps.length,cpuUs:r.cpuUs,physical:r.physical,
      reveal,focus,answers,reduced,failures};
  });
  const [both,rank,memory,none]=results;
  const total=key=>sum(results,r=>r[key]);
  return {manifest,source:digest(arms),code:reference.code,results,
    interaction:both.won-rank.won-memory.won+none.won,
    needsHistory:both.answers.filter(a=>a.visible>1).map(a=>a.at),
    commands:total('actions'),cpuUs:total('cpuUs')};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode]=process.argv.slice(2);
  assert(['--write','--check'].includes(mode));
  const f=evidence+'U180g-comparisons.json';
  const value=compare(read(evidence+'U180g-results.json.gz'));
  if(mode==='--write')save(f,value);
  else assert.equal(digest(value),digest(read(f)));
  const {needsHistory,interaction,commands,cpuUs}=value;
  console.log({needsHistory,interaction,commands,cpuUs});
}
