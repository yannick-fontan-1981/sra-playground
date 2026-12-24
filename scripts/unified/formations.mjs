// Attribute a result to a testable conjecture. Distinguish the statement
// "a combination forms" from a prediction of the exact product.
import assert from 'node:assert/strict';
import { casesFor, compare } from './contrasts.mjs';
import { diagnose } from './distillation.mjs';

const modes=['filtered-generated','filtered-unguided','filtered-matched','filtered-reinforced','filtered-singlesupply',
  'filtered-nohiddeninput','filtered-directinput','nobanks-generated','nobanks-unguided','nobanks-matched'];
const views=['native','combined'];
const experiments=[
  ['filtered-unguided','filtered-matched','filtered-generated','filtered-reinforced'],
  ['filtered-directinput','filtered-nohiddeninput','filtered-singlesupply','filtered-generated'],
  ['nobanks-unguided','filtered-unguided','nobanks-generated','filtered-generated'],
  ['nobanks-unguided','filtered-unguided','nobanks-matched','filtered-matched'],
];
function evidence(r){
  const report=diagnose(r);
  const {decisions}=r.unified;
  const preset=r.policy.split('-').at(-1);
  const taught=['matched','reinforced'].includes(preset);
  const derives=!['unguided','matched'].includes(preset);
  const origins=new Set();
  const plans=[];
  const verdicts={};
  let tests=0,answers=0;
  for(const [i,d]of decisions.entries()){
    const v=d.exchange.inference;
    if(v?.method!=='partition')continue;
    const n=i+1;
    const f=v.forecast;
    assert.equal(f.source,d.exchange.source);
    const received=d.receipt.subscribers.world?.network?.tests??[];
    for(const p of v.assumptions){
      if(!taught)assert.equal(p.origin,'inferred');
      if(!derives)assert.notEqual(p.origin,'inferred');
      origins.add(p.origin);
    }
    for(const t of f.trials)assert(v.assumptions.some(x=>x.id===t.id&&x.origin===t.origin));
    for(const a of received)assert(f.trials.some(t=>t.id===a.id&&t.origin===a.origin));
    tests+=f.trials.length;
    answers+=received.length;
    verdicts[d.outcome]=(verdicts[d.outcome]??0)+1;
    if(v.from!==d.exchange.source)continue;
    const route=report.routes.find(a=>a.n===n);
    assert(route);
    const p=v.derivation;
    if(!p){
      if(preset==='generated')assert.fail('Missing derivation');
      continue;
    }
    assert(derives);
    const inputs=route.assignments.flatMap(a=>a.places);
    const demands=route.assignments.flatMap(a=>a.goals);
    assert.equal(inputs.length,p.sources);
    assert.equal(new Set(inputs).size,p.sources);
    assert.equal(demands.length,p.receivers);
    assert.equal(new Set(demands).size,p.receivers);
    assert.equal(route.assignments.length,p.classes);
    assert.equal(route.assignments.filter(a=>a.inputs.length===2).length,p.surplus);
    assert.equal(route.assignments.filter(a=>!a.inputs.includes(a.result)).length,p.missing);
    assert.equal(p.duplicate,p.receivers-p.classes);
    assert.equal(p.possible,route.tried);
    assert(p.possible>=route.feasible&&route.feasible>0&&p.work>0);
    plans.push({n,level:route.level,...p});
  }
  assert.equal(answers,Object.values(report.teaching).reduce((s,v)=>s+v,0));
  return {...report,origins:[...origins],plans,verdicts,tests,answers};
}
await compare('U57f-controls',views.flatMap(v=>casesFor(['TRCP'],modes,v)),'filtered-generated',
  views.flatMap(v=>experiments.map(arms=>['TRCP',v,arms])),evidence,{allTraces:true});
