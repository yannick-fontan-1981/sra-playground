import assert from 'node:assert/strict';
import {join} from 'node:path';
import {admitted} from './observed-repertoire.mjs';
import {digest,evidence,save,read} from './harness.mjs';
const weak=new Set(['response','responseTo','activation']);
const command=t=>t.point?[t.point.x,t.point.y]:t.action;
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function access(q,a,b){
  const sent=q.steps?.length??0;
  const ordinary=weak.has(q.relation);
  const eligible=ordinary&&!q.steps&&!q.inference&&!q.course&&!q.access&&!q.continuationTest&&!q.accessChanges;
  const first=sent>=1&&eq(q.steps[0],command(a));
  return {ordinary,eligible,trace:!!q.steps,sent,first,explicit:sent>=2,
    exact:first&&sent>=2&&eq(q.steps[1],command(b)),multiple:q.alternatives>1,
    course:!!q.course,inferred:!!q.inference};
}
const fields=['ordinary','eligible','trace','first','explicit','exact','multiple','course','inferred','adjacent','projection','content'];
function tally(items){
  return {n:items.length,...Object.fromEntries(fields.map(k=>[k,items.filter(t=>t[k]).length])),
    projectedWeak:items.filter(t=>t.eligible&&t.content).length,
    projectedExact:items.filter(t=>t.exact&&t.content).length,
    compressedExact:items.filter(t=>t.exact&&!t.adjacent).length};
}
export function analyze(records){
  const combined=records.flatMap(t=>t.items);
  const group=rows=>Object.fromEntries([...Map.groupBy(rows,t=>t.relation)].map(([k,v])=>[k,tally(v)]));
  return {all:tally(combined),required:tally(combined.filter(t=>t.required)),
    both:tally(combined.filter(t=>t.both)),worlds:records.length,
    related:records.filter(t=>t.items.some(i=>i.eligible)).length,
    generated:records.filter(t=>t.items.some(i=>i.exact)).length,
    relations:group(combined),requiredRelations:group(combined.filter(t=>t.required))};
}
export function main(input){
  const a=read(evidence+'U496b-readings.json.gz'),b=read(evidence+'U493b-schedules.json.gz');
  const p=read(evidence+'U498a-protocol.json');
  assert.equal(a.summary.proof,digest(a.records));assert.equal(b.summary.proof,digest(b.all));
  const records=admitted(input).rows.map(t=>{
    const {receipt,sha256}=read(join(input,t.code+'.json.gz'));
    assert.equal(sha256,t.receipt);assert.equal(digest(receipt),sha256);
    const {decisions}=receipt.unified;
    assert.equal(t.audit,digest(decisions));
    const pairs=a.records.find(r=>r.code===t.code),controls=b.all.find(r=>r.code===t.code);
    assert.equal(t.hash,pairs.source);assert.equal(t.hash,controls.source);
    const items=pairs.items.map(({i,j,record})=>{
      const q=decisions[i].modeling.question;
      const c=controls.cases.find(z=>z.i===i),trial=c.trials[0];
      assert.equal(c.base,i?t.steps[i-1].after:t.opening);
      assert.equal(c.original.sequence[1],j);assert.equal(trial.at,1);
      const measured=trial.inserted&&!trial.blocked&&!trial.creditedBefore;
      return {i,j,relation:q.relation,...access(q,t.steps[i],t.steps[j]),adjacent:j===i+1,
        projection:!!record.projected,content:record.changed,
        required:measured&&!trial.won,both:measured&&trial.won};
    });
    return {code:t.code,receipt:sha256,items};
  });
  const summary={protocol:digest(p),parents:[a.summary.proof,b.summary.proof],proof:digest(records),...analyze(records)};
  if(process.argv.includes('--save')){
    save(evidence+'U498b-sites.json',summary);save(evidence+'U498b-sites.json.gz',{summary,records});
  }
  console.log(JSON.stringify([summary.all,summary.required,summary.both]));
}
if(import.meta.main)main(process.argv[2]);
