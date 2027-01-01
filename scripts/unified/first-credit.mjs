// Native examiner only. No export of examples to the C laboratory.
import assert from 'node:assert/strict';
import {read,digest,sum,save} from './harness.mjs';
import {asset as reuse} from './reuse-results.mjs';
import {asset as questions} from './expectation-results.mjs';
import {reportCost} from './reconstruct.mjs';

const output='docs/unified/evidence/U843a-premiers-niveaux.json';
function episode(events,start){
  const until=events.findIndex((e,i)=>i>=start&&e.review?.credit);
  const v=events.slice(start,until<0?undefined:until+1),n=v.filter(e=>e.proof.command);
  const money=v.map(e=>reportCost(e).spent);
  return {
    start:start+1,creditAt:until>=0?until+1:null,
    steps:n.length,commands:digest(n.map(e=>e.proof.command)),
    events:digest(v),peak:Math.max(...v.map(e=>reportCost(e).branches)),
    cost:Object.fromEntries(Object.keys(money[0]).map(k=>[k,sum(money,h=>h[k])])),
    resumed:n.filter(e=>e.proof.project?.revalidated).length,
    changes:n.flatMap((e,k)=>{
      const r=e.review.reads.find(t=>t.relation==='response');
      if(!r)return [];
      const transfer=r.revision?.transfer?.witness;
      const applied=e.proof.project?.uses;
      return [{at:start+k+1,action:e.proof.command,forecast:e.proof.forecasts[0].change,
        status:r.status,credit:e.review.credit,...transfer&&{transfer},
        ...applied&&{from:applied.from,intended:applied.destination,expected:applied.expected,
          probe:applied.probe,actual:r.actual??null,resumed:e.proof.attempts[0].resumed},
        ...r.revision?.continuity?.proposal&&{crossing:r.revision.continuity.proposal.site}}];
    })};
}
function extract(archive,arms){
  const {index,items}=read(archive),result={source:index.source,examples:{}};
  for(const c of ['LS19','LS20','MEMO']){
    const row=Object.fromEntries(items.filter(v=>v.origin.code===c&&arms.includes(v.arm))
      .map(v=>[v.arm,v.result]));
    assert.equal(Object.keys(row).length,arms.length);
    const model=row.model,first=episode(model.events,0);
    assert(first.creditAt);
    const second=episode(model.events,first.creditAt);
    const observations={};
    for(const arm of arms){
      const r=row[arm],p=episode(r.events,0);
      assert.equal(model.opening,r.opening);
      const diff=model.events.findIndex((e,i)=>digest([e.proof.command])!==digest([r.events[i]?.proof.command]));
      observations[arm]={won:r.won,steps:r.steps.length,creditAt:p.creditAt,identical:p.commands===first.commands,
        firstChange:diff<0?null:diff+1,proposed:diff<0?null:model.events[diff]?.proof.command??null,
        actual:diff<0?null:r.events[diff]?.proof.command??null,work:p.cost};
    }
    result.examples[c]={first,second,observations};
  }
  return result;
}
const a=extract(reuse,['model','absent','prior','ordinary','uniform','bothoff','loose','fixed',
  'single','insistent','noresume','probes','withheld','reticle','masked','direct','permuted']);
const b=extract(questions,['model','prior','plain','join','expect','constant','forget','recall','stale',
  'transfer','alone','direct','long','short']);
for(const [name,t]of Object.entries(a.examples)){
  const {first,observations:o}=t;
  assert.equal(first.commands,b.examples[name].first.commands);
  assert(o.loose.identical&&o.direct.identical&&o.permuted.identical);
  assert(!o.prior.won&&!o.withheld.won);
  assert.equal(first.changes.at(-1).status,'unmeasured');
}
assert(!a.examples.LS19.observations.single.creditAt);
assert(!a.examples.LS20.observations.insistent.creditAt);
assert(!a.examples.MEMO.observations.masked.creditAt);
assert.equal(b.examples.MEMO.second.creditAt,20);
assert.equal(b.examples.MEMO.observations.constant.won,2);
assert.equal(b.examples.MEMO.observations.forget.won,1);
const report={reuse:a,expectation:b};
if(process.argv[2]==='--write')save(output,report);
assert.deepEqual(read(output),report);
console.log(digest(report));
