import test from 'node:test';
import assert from 'node:assert/strict';
import {changes,interval,Intervals} from '../../src/gsa/factors/decision-intervals.mjs';
import {WitnessPaths} from '../../src/gsa/factors/witness-paths.mjs';
test('minimum positive stock through handover diverges from an early finish',()=>{
  const t=changes({ticks:[{j:2,gain:2}],charges:[{j:3,lost:1},{j:2,lost:1}]});
  assert(interval(2,2,t,{untilReturn:false}).complete);
  assert(!interval(2,2,t).complete);
  assert(!interval(2,1,t,{untilReturn:false}).complete);
  const h=new Intervals();h.observe('g',t,1);
  assert(h.project('g',2,2).unsafe&&h.project('g',2,2).returnMayDiffer);
  h.observe('g',t.slice(0,1),2,{cut:true});
  assert(!h.project('g',3,3).supported);
  assert(!h.project('g',2,2).unsafe);
  assert(h.project('g',2,3).completes);
});
test('omit preparation at a verified return, never use host controls in another history',()=>{
  const h=new WitnessPaths();
  h.note('origin','prepare','ready');
  h.note('ready','walk','x');
  h.note('x','undo','ready',{host:true});
  const plan=h.note('ready','finish','end');
  assert.deepEqual(plan.commands,['prepare','finish']);
  assert(h.check(plan,[{before:'origin',action:'prepare',after:'ready'},
    {before:'ready',action:'finish',after:'end'}]));
  assert(h.anticipate('origin','prepare'));
  h.note('origin','prepare','stranded');
  assert(!h.anticipate('origin','prepare'));
  assert.equal(h.route(h.identify('end')),undefined);
});
