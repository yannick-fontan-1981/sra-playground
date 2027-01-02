import test from 'node:test';
import assert from 'node:assert/strict';
import {relief,retainEstimates} from '../../src/gsa/knowledge/common/contingent-marks.mjs';
import {discretion,paired,contrast} from '../../scripts/unified/transmission/discretion.mjs';
import {validateLessons} from '../../src/gsa/knowledge/common/extended-lessons.mjs';

function arrange(stock,options={},last=[12,17]){
  const g={w:6,count:36,conditions:[{plates:[5],linked:[{i:13}]}]};
  const walk={to:site=>site===5?{charges:[12]}:
    {walk:[12,13,17,site],charges:site===23?[12,17]:last}};
  const need={sites:[22,23],task:{law:{}},walk};
  const state={crates:Array.from({length:stock},(_,i)=>i+1)};
  let charged=0;
  const stats={},ledger={stats,pay:n=>(charged+=n)>0};
  const h=relief(g,{state},need,{},ledger,{deferSpare:true,...options});
  return {h,stats,fee:()=>charged};
}

test('a single additional deposit can impair a saturated supply but not a margin',()=>{
  const spare=arrange(3),tight=arrange(2);
  assert.equal(spare.h,undefined);
  assert.equal(spare.stats.margin.spare,1);
  assert.equal(spare.stats.replacement,undefined);
  assert.equal(tight.stats.margin.due,true);
  assert(tight.h({crates:[4],bridges:[8],mirrors:[]},3)>3);
  assert.equal(tight.h({crates:[4],bridges:[17],mirrors:[]},3),3);
  assert.equal(arrange(3,{},[12,8]).stats.margin.due,true);
  assert.equal(arrange(1).h,undefined);
});

test('debit-only evaluation can still crowd out a standing assessment',()=>{
  const cheap=arrange(3),full=arrange(3,{inspectSpare:true});
  const z={crates:[1],mirrors:[],bridges:[10]};
  assert.equal(full.h(z,7),7);
  assert.equal(full.stats.replacement.risks,1);
  assert(cheap.fee()<full.fee());
});

test('two assessments preserve the common baseline once, including an opposed preference',()=>{
  function evaluate(opt,n=8){
    const ledger={stats:{}},log=[];
    const h=retainEstimates(ledger,(_,b)=>{log.push('old');return b-3},
      (_,b)=>{log.push('new');return b+4},opt);
    return {score:h({},n),log,stats:ledger.stats.concurrence};
  }
  const f=evaluate({}),g=evaluate({reversePrices:true});
  assert.equal(f.score,9);
  assert.equal(f.score,g.score);
  assert.deepEqual(f.log,g.log.toReversed());
  assert.equal(f.stats.opposed,1);
  const mute=evaluate({muteEarlier:true});
  assert.deepEqual(f.stats,mute.stats);
  assert.equal(mute.score,12);
  assert.equal(evaluate({},Infinity).score,Infinity);
});

test('only two declarative differences and an explicit earlier reference',()=>{
  assert.equal(discretion.length,71);
  assert.deepEqual(validateLessons(discretion),discretion);
  assert.deepEqual(contrast.combined,paired.active);
  assert.deepEqual(contrast.previous,paired.previous);
  assert.deepEqual(contrast.previous.lessons,discretion.filter(t=>!['margin','concurrence'].includes(t.proposition.kind)));
  assert.equal(contrast.baseline.lessons.length,67);
});
