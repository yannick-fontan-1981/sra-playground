// Confirm the intended control was actually issued before counting its return.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const root='docs/unified/evidence/';
const read=id=>JSON.parse(gunzipSync(readFileSync(root+id+'-runs.json.gz'))).rows;
const [name,...cases]=process.argv.slice(2);
function measure(id) {
  const rows=read(id), counts={}, investigations={}, actors={};
  let assessed=0, options=0, decisions=0;
  for(const {code,decisions:ds} of rows){
    for(const d of ds){
      const w=d.exchange.expectations.world;
      const offer=w?.investigation;
      const obs=d.receipt.subscribers.world?.investigation;
      const by=id=>counts[id]??={triggered:0,bound:0,attempted:0,support:0,against:0,unknown:0};
      ++decisions;
      if(!offer) {assert(!obs);continue}
      assessed++;
      for(const q of d.triggered)by(q).triggered++;
      for(const q of d.bound)by(q).bound++;
      const ids=offer.programs.map(t=>t[1]);
      assert.equal(ids.length,new Set(ids).size);
      assert.deepEqual(ids.slice().sort(),d.issued.slice().sort());
      assert.deepEqual(ids.slice().sort(),Object.keys(obs).sort());
      for(const [claim,q,probe,prediction] of offer.programs){
        assert(claim.startsWith('claim/') && probe.length && prediction.length);
        const result=obs[q];
        assert([true,false,null].includes(result));
        const counter=by(q);
        counter.attempted++;
        counter[result===null?'unknown':result?'support':'against']++;
      }
      if(offer.opportunity){
        ++options;
        const z=offer.opportunity;
        assert(z.bits>0 && z.bits<=1 && z.goal>=1 && z.cost>=1);
        assert.equal(z.selected,d.strategy==='question-role');
        if(z.selected){
          assert.equal(d.exchange.command,z.proposed);
          assert.notEqual(d.exchange.command,z.original);
          const subject=actors[code]??={};
          subject[d.outcome]=(subject[d.outcome]??0)+1;
          (investigations[code]??=[]).push([d.ticket,z.original,z.proposed,d.outcome]);
        }
      }
    }
  }
  const programs=Object.fromEntries(Object.entries(counts).sort(([a],[b])=>a.localeCompare(b)));
  const coverage=Object.fromEntries(['triggered','bound','attempted','assessed'].map(k=>[k,
    Object.values(counts).filter(x=>k==='assessed'?x.against+x.support>0:x[k]>0).length]));
  return {id,decisions,assessed,options,changed:Object.values(investigations).flat().length,
    coverage,programs,actors,investigations};
}
const dest=root+name+'.json';
const update=cases.length>0;
const reports=(update?cases:JSON.parse(readFileSync(dest)).map(x=>x.id)).map(measure);
if(update)writeFileSync(dest,JSON.stringify(reports,null,2)+'\n');
else assert.deepEqual(reports,JSON.parse(readFileSync(dest)));
for(const {id,options,changed,coverage,programs}of reports)console.log(id,options,changed,coverage,programs.C12,programs.C25);
