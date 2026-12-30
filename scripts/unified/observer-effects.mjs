// Off-line only. Distinguish reading, acceptance and the counterfactual effect of passing data on.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {read,save,digest} from './harness.mjs';

export const windows=[['intact','observed','full'],['once','observeOnce','carryOnce'],
  ['twice','observeTwice','carryTwice']];

export function contrast(record,groups=windows) {
  const {source,checks,inputs,fingerprint,replayed}=record;
  assert.match(source,/^[0-9a-f]{40}$/);assert.match(fingerprint,/^[0-9a-f]{64}$/);
  const sorted=Object.keys(inputs).sort(),arms=new Map();
  let n=0;
  for(const {mode,policy,results,summary,receipt} of checks) {
    assert(!arms.has(mode));assert.match(receipt,/^[0-9a-f]{64}$/);
    assert.deepEqual(results.map(r=>r.code).sort(),sorted);
    const rows=new Map();
    for(const r of results) {
      const {code,hash,physical,paid,won,choices,witnesses:w}=r;
      assert.match(hash,/^[0-9a-f]{64}$/);assert.match(physical,/^[0-9a-f]{64}$/);
      assert.equal(inputs[code].budgets.length,r.levels);
      assert.equal(r.reached.length,won);assert.equal(won===r.levels,r.finished);
      assert(choices.every(x=>x.i>=0&&x.i<paid&&x.level>=1&&x.level<=r.levels));
      assert.equal(new Set(choices.map(x=>x.i)).size,choices.length);
      assert.equal(choices.length,r.counts.acted);
      const uses=choices.filter(x=>x.priorObservations>0);
      assert.equal(uses.length,w?.fromOther??0);
      if(w){
        assert.equal(w.available,w.accepted+w.denied);
        // Partial forecasts count at issue, including transitions that end the level.
        assert(w.received<=w.watched);
        assert(w.exact+w.wrong<=w.received);
        assert(w.exact+w.wrong+w.partial<=w.watched);
        assert(w.received-w.exact-w.wrong<=w.partial);
        assert(w.used<=w.accepted);
        assert(!uses.length||w.used);
      }
      n+=paid;rows.set(code,r);
    }
    for(const [k,f] of [['gestures',r=>r.paid],['won',r=>r.won],['finished',r=>+r.finished]])
      assert.equal(summary[k],results.reduce((a,r)=>a+f(r),0));
    arms.set(mode,{policy,rows,summary});
  }
  assert.equal(n,replayed);assert.deepEqual([...arms.keys()].sort(),groups.flat().sort());
  const contrasts=groups.map(modes=>{
    const [off,listen,carry]=modes.map(k=>arms.get(k));
    assert.equal(new Set([off.policy,listen.policy,carry.policy]).size,3);
    const counts={},effects=[];
    for(const code of sorted) {
      const a=off.rows.get(code),b=listen.rows.get(code),c=carry.rows.get(code);
      assert(!a.witnesses&&b.witnesses&&c.witnesses);
      assert.equal(b.witnesses.accepted,0);assert.equal(c.witnesses.denied,0);
      for(const [k,v]of Object.entries(c.witnesses)){
        assert(Number.isSafeInteger(v)&&v>=0);
        counts[k]=(counts[k]??0)+v;
      }
      // Equal physical replay but different hashes can signal a change in bookkeeping.
      const paired=(l,r)=>{
        const same=l.hash===r.hash;
        if(same)assert.deepEqual([l.physical,l.paid,l.reached],[r.physical,r.paid,r.reached]);
        return {same,sameReplay:l.physical===r.physical,levels:r.won-l.won,gestures:r.paid-l.paid};
      };
      effects.push({code,listening:paired(a,b),passing:paired(b,c),combined:paired(a,c),
        decisions:c.witnesses.fromOther,levelsUsed:new Set(c.choices.filter(x=>x.priorObservations).map(x=>x.level)).size});
    }
    const delta=key=>({changed:effects.filter(x=>!x[key].same).length,
      gained:effects.reduce((s,x)=>s+Math.max(0,x[key].levels),0),
      lost:effects.reduce((s,x)=>s+Math.max(0,-x[key].levels),0)});
    return {modes,counts,effects,listening:delta('listening'),passing:delta('passing'),combined:delta('combined'),
      costs:[off,listen,carry].map(x=>x.summary.pilotCpuMs)};
  });
  return {source,fingerprint,replayed,binding:digest(record),contrasts};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [input,output]=process.argv.slice(2);
  const result=contrast(read(input));
  if(output)save(output,result);
  for(const {modes,counts,passing,combined,costs} of result.contrasts)
    console.log(modes[2],counts.used,counts.fromOther,passing,combined,costs);
}
