import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {EvolvingMeasures,populations} from '../../src/gsa/factors/evolving-measures.mjs';
import {OccasionStudy} from '../../src/gsa/factors/occasion-study.mjs';
import {CreditedRelations} from '../../src/gsa/factors/credited-relations.mjs';
import {rehearsalCounts,forecasts,intervention,visiblePatch,continuation} from '../../src/gsa/factors/enable-operation.mjs';

const sample=n=>scan([[0,0,0],[0,n,0],[0,0,0]]);
const original=sample(1),alternate=sample(2);
const c={d:2},b={d:3};
const choice=(next=c)=>({selected:{certain:next,possible:next,majority:next}});
const missed={selected:{}};
const first={c:b,change:choice(),idle:missed};
const teach=()=>{
  const memory=new CreditedRelations(),study=new OccasionStudy(memory),menu=[2,3];
  study.observe(original,b,false,menu);
  memory.advance(original,b,alternate,false);
  study.observe(alternate,c,true,menu);
  memory.advance(alternate,c,undefined,true);
  return {study,menu};
};

test('A trial must not change measured extrema, run length or a population in the enacted world',()=>{
  const u=new EvolvingMeasures(),v=new EvolvingMeasures();
  for(const m of [u,v])m.observe(populations(original));
  const w=u.fork();
  w.observe(populations(alternate));
  assert.deepEqual(u,v);
  assert.notDeepEqual(w,u);
  assert.deepEqual(u.observe(populations(original)),v.observe(populations(original)));
});
test('An invented change must enable an operation missing under an inert response',()=>{
  const {study,menu}=teach(),stats=rehearsalCounts();
  const changes=[[1,1,2]],projection={predict:(_,a)=>a.d===3?{changes}:undefined};
  const counts={used:0,asked:0};
  const batch=forecasts(study,projection,original,menu,stats,counts);
  const answer=intervention(batch);
  assert.deepEqual(answer,{first:b,next:c,laws:['change']});
  assert.equal(stats.predictions,2);
  assert.equal(stats.stationary,1);
  assert.equal(stats.shifts,0);
  assert.equal(study.episodes.length,1);
  const model=study.examine();
  assert.deepEqual(continuation(model,study,original,menu,b,alternate).selected.certain,c);
  assert.equal(continuation(model,study,original,menu,b,original).selected.certain,undefined);
  assert.equal(original.rows[1][1],1);
});
test('Competing laws can agree on a use without equal pixel maps, but a conflict suspends a choice',()=>{
  const entries=[{...first,shift:choice()}],q={entries,present:missed};
  assert.deepEqual(intervention(q).laws,['shift','change']);
  entries[0].shift=choice(b);
  assert.equal(intervention(q),undefined);
  assert.deepEqual(intervention(q,{sources:['change']}).next,c);
  entries[0].shift=missed;
  assert.equal(intervention(q),undefined);
});
test('A presently available operation, a second means and a no-effect response block unique credit',()=>{
  const q={entries:[first],present:choice()};
  assert.equal(intervention(q),undefined);
  q.present=missed;q.entries.push({...first,c});
  assert.equal(intervention(q),undefined);
  q.entries=[{...first,idle:choice()}];
  assert.equal(intervention(q),undefined);
  assert.deepEqual(intervention(q,{inert:false}).first,b);
});
test('Abort after an unobserved second use or an exhausted rehearsal',()=>{
  const {study,menu}=teach(),stats=rehearsalCounts();
  const model=study.examine();
  const options={predict:()=>({changes:[[1,1,2]]})};
  const limited={used:127,asked:0};
  assert.equal(forecasts(study,options,original,menu,stats,limited),undefined);
  assert.equal(stats.limits,1);
  assert.equal(limited.used,128);
  assert.equal(forecasts(study,options,original,menu,stats,limited),undefined);
  assert.equal(forecasts(study,options,original,menu,stats,{used:0,asked:24}),undefined);
  assert.equal(continuation(model,study,original,[3],b,alternate).selected.certain,undefined);
  assert.equal(visiblePatch(original,{changes:[[0,9,2]]}),undefined);
  assert.equal(visiblePatch(original,{changes:[]}),undefined);
});
