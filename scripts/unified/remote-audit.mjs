import assert from 'node:assert/strict';
import { casesFor,compare } from './contrasts.mjs';
import { evidence,read,sum } from './harness.mjs';

const label='U58f-controls';
const arms=['recording','relativewalk','trace','coupledtrace'].map(x=>'filtered-'+x);
const views=['native','combined'];
const cases=views.flatMap(v=>casesFor(['SS09'],arms,v));
const comparisons=views.map(v=>['SS09',v,arms]);

function transfer(r){
  const {decisions,knowledge}=r.unified;
  const tests=knowledge.journal.filter(q=>['remote-trace','remote-check'].includes(q.source?.kind)).map(q=>{
    const i=decisions.findIndex(d=>d.receipt.after===q.source.ref);
    assert(i>=0);
    assert.equal(decisions[i].source,q.source.source);
    const {witness,companion,axis,span,kind}=q.source;
    if(kind==='remote-trace'){
      assert.notEqual(witness,companion);
      assert([1,-1,64,-64].includes(axis));
    }
    return {claim:q.claim,decision:i+1,level:r.steps[i].level,kind,witness,companion,axis,span};
  });
  const used=[];
  for(const [i,d]of decisions.entries()){
    const proposal=d.exchange.inference;
    if(proposal?.method!=='joint-displacement')continue;
    for(const {id,span,actor}of proposal.evidence){
      const witness=tests.find(t=>t.kind==='remote-trace'&&t.claim===id&&t.span===span&&t.decision<i+1);
      assert(witness);
      const earlier=t=>t.claim==='against/'+id&&t.decision<i+1;
      assert(!tests.some(earlier));
      const plan=r.intents.find(p=>p.ticket===d.ticket);
      assert(plan&&plan.required.length);
      const prev=used.at(-1);
      if(prev?.end!==i)assert(plan.route.some(([x])=>x===actor));
      if(prev?.end===i&&prev.claim===id) {
        prev.end++;
        prev.verdict=d.outcome;
      }else used.push({claim:id,actor,from:witness.decision,start:i+1,end:i+1,
        level:r.steps[i].level,fromLevel:witness.level,horizon:plan.horizon,verdict:d.outcome});
    }
  }
  for(const u of used)if(u.verdict==='credit')assert.equal(u.end-u.start+1,u.horizon);
  return {tests,used};
}
await compare(label,cases,arms.at(-1),comparisons,transfer,{allTraces:true});
const report=read(evidence+label+'.json');
const replay=read(evidence+label+'-replay.json.gz');
for(const t of report.trace)if(t.used.length)console.log(t.view,t.policy,t.used);
const rows=report.comparisons;
console.log(sum(rows,t=>t.ms),Math.round(sum(rows,t=>t.cpuMs)),replay.distinct,
  rows.map(x=>rows.findIndex(y=>x.physical===y.physical)));
