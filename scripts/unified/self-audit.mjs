// Identify the public evidence behind a cross-interface projection.
// Multiple observations of the same group contribute a single vote.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { compare } from './contrasts.mjs';
import { study } from './treatments.mjs';
import { treatment,bankKeys } from './restrict.mjs';
import { digest,evidence,read,sum } from './harness.mjs';
import { refitted } from './refit.mjs';

const ledger=read(evidence+'U59e-register.json');
export function auditBridge(r){
  const arm=treatment(r.policy,true);
  const group=ledger.find(x=>x.test.includes(r.code));
  assert(group&&!group.origins.includes(r.code));
  const tables=refitted(arm,r.code);
  assert.equal(digest(tables),r.separation.digest);
  const entries=tables[bankKeys.relations].records;
  const uses=[];
  for(const [i,d]of r.unified.decisions.entries()){
    if(!d.routePrior)continue;
    const {bridge,choice,trail,projected,prior,span,locked}=d.routePrior;
    const matches=p=>p===bridge.path||p.startsWith(bridge.path+'/');
    const history=group.composition.filter(x=>matches(x.row[0]));
    assert(history.length&&history.every(x=>group.origins.includes(x.code)));
    const actual=entries.filter(t=>matches(t[0]));
    assert.deepEqual(actual,history.map(x=>x.row));
    const counts=new Map();
    for(const [,family,y,n]of actual)counts.set(family,(counts.get(family)??0)+y-n);
    assert.equal([...counts.values()].filter(x=>x>0).length,bridge.yes);
    assert.equal([...counts.values()].filter(x=>x<0).length,bridge.no);
    assert(bridge.yes>bridge.no&&!bridge.veto&&span[1]<=span[0]);
    if(choice==='route'&&!locked)assert.deepEqual(trail,projected);
    const donors=[...new Set(history.filter(x=>x.row[2]||x.row[3]).map(x=>x.code))];
    const interfaces=[...new Set(history.filter(x=>x.row[2]||x.row[3]).map(x=>x.row[0].split('/')[3]))];
    const kind=d.exchange.command.startsWith('ACTION6:')?'point':'key';
    uses.push({step:i+1,level:r.steps[i].level,kind,donors,interfaces,bridge,choice,span,
      changed:digest(prior)!==digest(projected),sent:choice==='route'&&digest(trail)===digest(projected)});
  }
  if(!entries.length||['nolink','opposedlink'].includes(arm))assert(!uses.length);
  return {uses,measured:group.arms[arm]};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const {cases,reference,groups}=study('induction');
  const label='U59e-controls';
  await compare(label,cases,reference,groups,auditBridge,{allTraces:true});
  const report=read(evidence+label+'.json'),proof=read(evidence+label+'-replay.json.gz');
  const rows=report.comparisons;
  console.log('cost',sum(rows,t=>t.ms),Math.round(sum(rows,t=>t.cpuMs)),proof.distinct);
  for(const t of report.trace.filter(r=>r.uses.length))
    console.log(t.view,t.code,t.policy,t.uses.length,t.uses.filter(q=>q.sent&&q.changed).map(q=>q.step));
}
