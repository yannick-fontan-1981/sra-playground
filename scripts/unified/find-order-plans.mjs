// Read only a fully replayed development run. The matching information
// was recorded looking backwards inside the chooser's representation.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {digest,evidence,read,save} from './harness.mjs';
import {admitted} from './observed-repertoire.mjs';

export function locate(v){
  if(!v)return 'missing';
  if(!v.distinct)return 'alias';
  if(v.chosen)return 'chosen';
  if(!v.available)return 'unknown';
  if(v.proposed)return 'other';
  if(v.standalone)return 'separate';
  return 'absent';
}
export function analyze(items){
  const n=f=>items.filter(f).length;
  const cases=['missing','alias','chosen','unknown','other','separate','absent'];
  const frequencies=Object.fromEntries(cases.map(k=>[k,n(t=>t.site===k)]));
  const short=t=>t.site==='separate'||t.site==='absent';
  const reverse=t=>!!t.record?.reverse;
  return {n:items.length,...frequencies,explicit:n(t=>t.exact),eligible:n(t=>t.eligible),
    differentReading:n(t=>t.content),chosenAndReading:n(t=>t.site==='chosen'&&t.content),
    reverse:n(reverse),reverseOnly:n(t=>short(t)&&reverse(t)),
    separateFirstThree:n(t=>t.site==='separate'&&t.record.standalone.i<3),
    separateHigh:n(t=>t.site==='separate'&&t.record.standalone.ranked),
    separateAndReading:n(t=>t.site==='separate'&&t.content),
    missingDespiteReading:n(t=>t.site==='absent'&&t.content),
    routeElsewhere:n(t=>t.record?.expected&&!t.record.chosen),
    localChange:n(t=>t.site!=='missing'&&t.exact!==t.record.chosen)};
}
export function main(input){
  const p=read(evidence+'U502a-protocol.json');
  const ref=read(evidence+'U498b-sites.json.gz');
  assert.equal(ref.summary.proof,digest(ref.records));
  const data=admitted(input),records=[];
  assert.equal(data.manifest.policy,'counted-factoredtraceorderplans');
  const align=read(evidence+'U496b-readings.json.gz');
  assert.equal(digest(align.records),ref.summary.parents[0]);
  for(const row of data.rows){
    const {receipt,sha256}=read(join(input,row.code+'.json.gz'));
    assert.equal(sha256,row.receipt);assert.equal(digest(receipt),sha256);
    const {decisions}=receipt.unified;
    assert.equal(row.audit,digest(decisions));assert.equal(decisions.length,row.steps.length);
    const pairs=ref.records.find(t=>t.code===row.code);
    const baseline=align.records.find(t=>t.code===row.code);
    const same=row.hash===baseline.source;
    const items=!same?[]:pairs.items.map(t=>{
      const {i,j,relation}=t;
      const q=decisions[i].modeling.question;
      assert.equal(q.relation,relation);
      assert(j>i&&j-i<=p.history&&row.steps[i].level===row.steps[j].level);
      const record=decisions[j].modeling.question.formerPlans?.[j-i-1];
      return {...t,record,site:locate(record)};
    });
    records.push({code:row.code,trajectory:row.hash,receipt:row.receipt,same,n:pairs.items.length,items});
  }
  const all=records.flatMap(t=>t.items),needed=all.filter(t=>t.required);
  const families=ts=>Object.fromEntries([...Map.groupBy(ts,t=>t.relation)].map(([k,v])=>[k,analyze(v)]));
  const summary={protocol:digest(p),parent:ref.summary.proof,proof:digest(records),fingerprint:data.manifest.fingerprint,
    games:records.length,identical:records.filter(r=>r.same).length,unchecked:records.filter(r=>!r.same).map(t=>t.code),
    all:analyze(all),required:analyze(needed),both:analyze(all.filter(t=>t.both)),
    adjacent:analyze(needed.filter(t=>t.adjacent)),families:families(all),requiredFamilies:families(needed),
    separateWorlds:records.filter(r=>r.items.some(t=>t.site==='separate'&&t.required)).length};
  if(process.argv.includes('--save')){
    save(evidence+'U502b-inventory.json',summary);save(evidence+'U502b-inventory.json.gz',{summary,records});
  }
  console.log(JSON.stringify([summary.identical,summary.all,summary.required,summary.both]));
}
if(import.meta.main)main(process.argv[2]);
