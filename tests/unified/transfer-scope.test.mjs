import test from 'node:test';
import assert from 'node:assert/strict';
import {analogy,accumulate} from '../../src/gsa/factors/portability.mjs';
import {contingent} from '../../src/gsa/factors/transfer-scope.mjs';
import {evidence,learnScope,influences} from '../../src/gsa/factors/interventions.mjs';
import {experiment,solve} from '../../scripts/unified/transfer-contradictions.mjs';
import {example,demonstrate,transition} from '../../scripts/unified/transfer-conduits.mjs';
const exchange={
  spec:{neighbors:[[1],[0]],needs:[2,1],alphabet:[1,2,3]},
  state:{values:[1,2],active:2},budget:8
};
const trial={spec:{neighbors:[[1,2],[0],[0,3],[2]],needs:[8,8,4,8],alphabet:[8,4,6]},
  state:{active:8,values:[6,6,6,6]},budget:8};

test('past evidence can suggest a law without excluding its alternatives',()=>{
  const a=['carry','exchange','erase'],b=['exchange','erase'],c=['carry','exchange'];
  const projection=analogy(b,c);
  assert.equal(projection.confirmed,undefined);
  assert.equal(projection.suggested,'exchange');
  assert.deepEqual(projection.local,b);
  assert.deepEqual(accumulate(b,c),['exchange']);
  assert.deepEqual(accumulate(a,[]),undefined);
  assert.equal(analogy(['carry'],b).refuted,true);
  assert.deepEqual(accumulate(b,['carry']),['carry']);
});

test('a quiet selector change can prepare an irreversible merger',()=>{
  const {spec,state}=exchange,h=evidence(),options={relayTrials:true};
  const q=contingent(spec,state,h,options,['direct']);
  assert.equal(q.path[0].select,3);
  assert(q.transfer.tried[0].risk);
  assert.equal(h.forms.size,0);
  assert(experiment(exchange,'unfiltered','direct').served);
  assert(!experiment(exchange,'unfiltered','direct',{guard:false}).served);
  // There is no active protection once a local observation excludes it.
  h.forms.set('assignment',['direct']);
  const t=contingent(spec,state,h,options,['flood']);
  assert.equal(t.path[0].variable,0);
  assert(t.transfer.refuted);
});

test('an impossible goal under one model is not an observation excluding the model',()=>{
  const h=evidence(),q=contingent(trial.spec,trial.state,h,{relayTrials:true},['flood']);
  assert(q.transfer.tried[0].absent);
  assert(q.forms.includes('flood'));
  assert.equal(h.samples.length,0);
  assert(q.path.length);
});

test('use the measured footprint to revise even a unique external explanation',()=>{
  const {spec,state}=trial,op=influences(spec.neighbors,state.values,spec.needs,0);
  const h=evidence(),wrong=demonstrate('single');
  const result=transition(trial,state,{variable:0},'shared');
  const observed=learnScope(h,op,0,state.values,result.values,'ref');
  assert.deepEqual(observed.kept,['filtered']);
  const q=contingent(spec,result,h,{relayTrials:true},[wrong]);
  assert(q.transfer.refuted);
  assert.equal(q.form,demonstrate('shared'));
  assert.equal(q.transfer.suggested,undefined);
});

test('an observation outside the available alternatives suspends this plan',()=>{
  const log=[];
  const t=solve(trial,()=>({active:8,values:[6,6,6,6]}),'direct',{trace:log});
  assert(t.unknown&&!t.served);
  assert.equal(t.cost,1);
});

test('same first command prior to the first new observation, independent of the target law',()=>{
  const q=example(123,'mesh'),a=[],b=[];
  const x=experiment(q,'single','filtered',{trace:a});
  const y=experiment(q,'restricted','filtered',{trace:b});
  assert.deepEqual(a[0].command,b[0].command);
  assert(x.cost<=q.budget&&y.cost<=q.budget);
});

test('a real deadline can make the only timely path a deliberate gamble',()=>{
  const q=contingent(exchange.spec,exchange.state,evidence(),{horizon:3,relayTrials:true},['direct']);
  assert.equal(q.transfer.urgent,true);
  assert(q.transfer.tried.some(t=>t.risk));
  assert.equal(q.path.length,3);
  assert.equal(q.form,'direct');
  const longer=contingent(exchange.spec,exchange.state,evidence(),{horizon:8,relayTrials:true},['direct']);
  assert(!longer.transfer.urgent);
  assert(longer.path.length>q.path.length);
});

test('a paid retraction keeps the footprint that refuted the previous route',()=>{
  for(const [i,shape,law,host]of [[9,'serial','single','undo'],[28,'fan','unfiltered','reset']]){
    const trace=[],sample=example(6793+i,shape);
    const result=experiment(sample,law,null,{guard:false,restore:true,trace});
    assert.equal(result[host],1);
    assert(result.served&&result.isolated&&result.cost===trace.length);
    const k=trace.findIndex(t=>t.host===host);
    assert(k>0&&trace[k].matched);
    assert.deepEqual(trace[k+1].transfer.local,[demonstrate(law)]);
    assert(trace.slice(0,k).some(t=>t.counter));
  }
});

test('paying for prevention requires either evidence or a discriminating trial',()=>{
  const {spec,state}=exchange;
  const q=contingent(spec,state,evidence(),{relayTrials:true,warrantTests:true});
  assert.equal(q.transfer.declined,3);
  assert.equal(q.path[0].variable,0);
  const learned=contingent(spec,state,evidence(),{relayTrials:true,warrantTests:true},['flood']);
  assert.equal(learned.path[0].select,3);
  const contrary=contingent(spec,state,evidence(),{relayTrials:true,warrantTests:true},['direct']);
  assert.equal(contrary.path[0].select,3);
});

test('discount a particular hazard only when evidence points away from that hazard',()=>{
  const {spec,state}=exchange;
  const choose=prior=>contingent(spec,state,evidence(),{
    relayTrials:true,warrantTests:true,directedEvidence:true},prior);
  const contrary=choose(['equivalent','direct']);
  const supportive=choose(['equivalent','flood']);
  assert(contrary.transfer.declined);
  assert(contrary.forms.includes('flood'));
  assert(contrary.transfer.tried[0].risk);
  assert(!supportive.transfer.declined);
  assert.equal(supportive.path[0].select,3);
});
