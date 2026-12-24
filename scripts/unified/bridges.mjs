// Targeted replication on the first matched loss with all statistics removed.
// Identities occur only in this offline evaluator, never in the child.
import assert from 'node:assert/strict';
import { compare, casesFor } from './contrasts.mjs';
import { digest, evidence, read, panel, sum } from './harness.mjs';
import { subset } from './withdrawals.mjs';
import { slices } from './restrict.mjs';

const codes=['LS19'];
const views=['native','combined'];
const modes=['filtered',...slices,'nobanks'];
const factorials=[
  ['nobanks','treeonly','treeminus','filtered'],
  ['nobanks','compositiononly','compositionminus','filtered'],
];
function diagnose(r){
  const votes=[];
  const group=read(evidence+'U56-separation.json').summaries.find(x=>x.test.includes(r.code));
  const {records,source}=read('src/gsa/relational-sources.json');
  const support=records.filter(([p,f])=>p.startsWith('compose/C28/')&&group.folds.includes(f));
  const matches=panel.filter(g=>support.some(([,f])=>f===g.fold));
  assert(matches.every(g=>group.train.includes(g.code)&&!group.test.includes(g.code)));
  assert(support.length>0);
  const projected=subset('compositiononly',r.code)['gsa/relational-sources.json'].records;
  assert.deepEqual(support.map(([p,f,...ns])=>[p,group.folds.indexOf(f)+1,...ns]),projected);
  for(const [i,d]of r.unified.decisions.entries()){
    if(!d.routePrior)continue;
    const {bridge,prior,projected,choice,locked,span,trail}=d.routePrior;
    assert(!bridge.veto);
    const histogram=new Map();
    for(const [p,f,y,n]of support)if(p===bridge.path||p.startsWith(bridge.path+'/'))
      histogram.set(f,(histogram.get(f)??0)+y-n);
    assert.equal([...histogram.values()].filter(v=>v>0).length,bridge.yes);
    assert.equal([...histogram.values()].filter(v=>v<0).length,bridge.no);
    assert(span[1]<=span[0]);
    const different=digest(prior)!==digest(projected);
    if(choice==='route'&&!locked)assert.deepEqual(trail,projected);
    votes.push({n:i+1,level:r.steps[i].level,choice,locked,span,different,
      issued:choice==='route'&&digest(trail)===digest(projected),path:bridge.path});
  }
  if(['nobanks','treeminus','compositionminus','reversecomposition'].includes(r.policy.slice(8)))
    assert.equal(votes.length,0);
  return {corpus:source,available:matches.map(g=>g.code),admissible:support,
    confirmations:sum(support,t=>t[2]),unknown:sum(support,t=>t[4]),votes};
}
await compare('U56g-controls',views.flatMap(v=>casesFor(codes,modes,v)),'filtered',
  codes.flatMap(c=>views.flatMap(v=>factorials.map(f=>[c,v,f]))),diagnose,{allTraces:true});
