// Reconcile the comparison files from the Actions artifact against both signed readings.
// node docs/diagnostics/sic-clarity-lot-1/campaign-10/verifier-decisions.mjs /tmp/lot1-c9
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {applyReading} from '../../../../src/sic-lot-1-projection.ts';

const load=path=>JSON.parse(readFileSync(path));
const dir='docs/diagnostics/sic-clarity-lot-1/', pub='public/sic-lot-1-review/campaign-2/';
const hash=b=>createHash('sha256').update(b).digest('hex');
const unzip=p=>gunzipSync(readFileSync(pub+p+'.json.gz'));
const channels=['reason','expectation','result'];
const admissions=load(dir+'campaign-10/admissions.json');
const ledger=new Map(admissions.map(a=>[a.game+'/'+a.action+'/'+a.field,a]));
assert.equal(ledger.size,admissions.length);
const refused=load(dir+'campaign-10/refus.json');
const earlier=load(dir+'campaign-9/refus.json').proposedButRetained;
const totals={preserved:0,unchanged:0,reworded:0,added:0,keptWhite:0,rejected:0,noProposal:0,previouslyRefusedNowAccepted:0};
const remaining=[0,0,0],seen=new Set();
for(const {game:g,comparisonDigest,orange} of load(dir+'campaign-10/counts.json')){
  assert(!seen.has(g));seen.add(g);
  const raw=unzip('viewer/'+g.toLowerCase()),v=JSON.parse(raw);
  const reading=which=>{
    const patch=unzip(which+'/'+g);
    assert.equal(hash(patch),load('src/sic-lot-1-'+which+'-seals.json')[g]);
    const s=applyReading(v,JSON.parse(patch),hash(raw),which);
    return s.actions.flatMap(x=>[x,...x.recoveries??[]]);
  };
  const before=reading('ninth'),after=reading('tenth');
  assert.equal(before.length,after.length);
  const bytes=readFileSync(process.argv[2]+'/'+g+'-comparisons.json');
  assert.equal(hash(bytes),comparisonDigest);
  const pairs=JSON.parse(bytes);
  const keyed=new Map(pairs.map(p=>[p.n+'/'+p.field,p]));
  assert.equal(keyed.size,pairs.length);
  const expected=new Set();
  for(const entry of Object.values(refused.orangeByCriterion[g]??{}))for(const [f,ids] of Object.entries(entry))
    for(const n of ids){const k=n+'/'+f;assert(!expected.has(k));expected.add(k);}
  assert.equal(expected.size,orange);
  for(const [i,op] of before.entries())for(const [j,f] of channels.entries()){
    const now=after[i],a=op.fields[f],b=now.fields[f],n=op.sequence,k=n+'/'+f;
    assert.equal(op.operation,now.operation);assert.equal(a.id,b.id);assert.equal(a.legacy,b.legacy);
    const white=a.verdict==='approved',approved=b.verdict==='approved',p=op.operation?undefined:keyed.get(k);
    if(p){
      assert.equal(p.approvedBefore,white);assert.equal(p.prior,a.candidate);assert.equal(p.displayed,white?a.candidate:a.legacy);assert.equal(p.legacy,a.legacy);
      keyed.delete(k);
      if(!p.accepted)assert(refused.proposedButRetained.some(o=>o.game===g&&o.action===n&&o.field===f&&o.reason?.trim()));
      if(!p.accepted){if(white)totals.keptWhite++;else totals.rejected++;}
    }
    if(white){assert(approved);totals.preserved++;}
    if(p?.accepted){
      const key=g+'/'+k,admission=ledger.get(key);
      assert(admission);assert.equal(admission.criterion,p.criterion);
      assert.equal(hash(p.displayed),admission.before);assert.equal(hash(p.text),admission.after);
      ledger.delete(key);
      assert(approved);assert.equal(b.candidate,p.text);assert.notEqual(p.text,white?a.candidate:a.legacy);
      assert(b.reviewNotes.trim());
      if(white)totals.reworded++;else totals.added++;
      if(earlier.some(o=>o.game===g&&o.action===n&&o.field===f))totals.previouslyRefusedNowAccepted++;
    }else{
      assert.deepEqual(b,a);
      if(white)totals.unchanged++;
    }
    if(!approved){
      assert(expected.delete(k));remaining[j]++;
      if(!p)totals.noProposal++;
      else assert(refused.proposedButRetained.some(o=>o.game===g&&o.action===n&&o.field===f&&o.reason));
    }
  }
  assert(!expected.size&&!keyed.size);
}
assert.equal(seen.size,21);assert.equal(ledger.size,0);
assert.equal(totals.preserved,11661);
assert.equal(totals.keptWhite,refused.proposedButRetained.length);
assert.deepEqual(totals,refused.totals);
console.log(JSON.stringify({games:seen.size,remaining,...totals}));
