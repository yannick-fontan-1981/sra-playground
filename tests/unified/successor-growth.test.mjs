import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {asset} from '../../scripts/unified/transmission/successor-growth.mjs';

const dir='docs/unified/evidence/U898b-';
const {comparison,links,extra,inverse}=read(asset);
const complete=read(dir+'cases.json.gz');
const result=complete.report.combined;
const {source:s,evidence:e}=result;

test('one new completion and a conditional interaction, including later levels',()=>{
  assert.equal(comparison.same,39);
  assert.equal(comparison.totals.complete,33);
  assert.equal(comparison.totals.reached,229);
  assert.equal(comparison.totals.steps,5506);
  assert.equal(extra.declarations.length,49);
  assert.equal(extra.proofs.length,22);
  assert.equal(inverse.filter(x=>!x.closed).length,7);
  assert(inverse.find(x=>x.code==='LS19').closed);
  assert.deepEqual(comparison.addressed.filter(q=>q.called),[
    {code:'LS19',called:43,received:29,terms:['alteration']}]);
  assert.deepEqual(result.interaction,{without:1,alteration:1,stock:1,both:8,levels:7});
  assert.deepEqual(s.combined.levels,[5,32,42,65,32,49,68,61]);
  assert.deepEqual(s.combined.unmeasured,e.credits);
  assert.equal(s.combined.confirmed.length,335);
  assert.equal(s.combined.contradictions.length,0);
  assert.equal(e.margins.length,15);
  assert.equal(e.contacts.length,53);
});
test('deny the projected result after computing it, or charge repeated verification',()=>{
  const arms=Object.fromEntries(comparison.consulted.map(t=>[t.arm,t.rows]));
  assert.equal(arms.parent.filter(t=>t.queried).length,20);
  assert.equal(arms.parent.filter(t=>t.predicted).length,0);
  assert.equal(arms.withheld.filter(t=>t.computed==='projected').length,9);
  assert(!arms.withheld.some(t=>t.predicted));
  assert.equal(arms.test.filter(t=>t.predicted).length,9);
  for(const arm of ['parent','withheld','test']){
    const {difference:d,won}=s[arm];
    assert.equal(won,3);
    assert.equal(d.command,131);
    assert.deepEqual(d.remaining,[4,0]);
    assert.equal(d.probe.at,60);
    if(arm==='test')assert.equal(d.forecast,null);
    else{
      assert.equal(d.forecast.at,58);
      assert.equal(d.forecast.treated.expectsDifference,false);
      assert.equal(d.forecast.control.expectsDifference,true);
    }
  }
  assert(s.direct.tests<s.combined.tests);
  assert.equal(s.direct.first,null);
  assert.equal(s.reverse.first,null);
  assert.equal(s.wired.first,null);
});
test('a supported path is distinct from a forecast with a measurable return',()=>{
  assert.equal(e.bindings.length,43);
  assert.equal(e.bindings.filter(t=>t.phase.length).length,9);
  assert.equal(e.bindings.filter(t=>!t.selected.length).length,12);
  assert.equal(e.bindings.filter(t=>t.verdict==='unresolved').length,2);
  assert.equal(e.forecasts.length,29);
  assert(e.forecasts.every(t=>t.received.join()===t.forecast.join()));
  assert.deepEqual(e.forecasts.filter(t=>t.map).map(t=>t.at),[180,305,307,309,311]);
  assert.equal(s.noinverse.won,7);
  assert.equal(s.noinverse.difference.forecast.at,180);
  assert.equal(s.noinverse.difference.probe.at,307);
  assert.equal(s.noinverse.first,344);
  assert.deepEqual(s.noinverse.difference.remaining,[3,0]);
  assert.deepEqual(links.map(x=>x.contrasts[0].delta),[7,7,5,5,5,1,2,5,3,0,-6,0]);
  assert.equal(links[0].id,'L74');
  assert.equal(links.at(-1).id,'L85');
  assert(links.every(x=>!x.independent));
  assert.deepEqual(result.effects,[{code:'LS20',arm:'all',first:15,base:7,won:1,levels:[15,45]}]);
});

test('change only and exact successor are both confirmed but differ in precision',()=>{
  const target=k=>complete.items.find(x=>x.arm===k&&x.result.code==='LS19').result;
  for(const [arm,index]of [['parent',58],['withheld',58],['noinverse',180]]){
    const read=(k,i)=>target(k).events[i-1].review.reads.find(q=>q.relation==='registration');
    const prior=read(arm,index-1).actual.seen,after=read(arm,index).actual.seen;
    assert.deepEqual(prior,read('combined',index-1).actual.seen);
    assert.deepEqual(after,read('combined',index).actual.seen);
    assert.notDeepEqual(prior,after);
    const {treated,control}=s[arm].difference.forecast;
    assert.equal(control.expectsDifference,true);
    assert.deepEqual(control.forecast,prior);
    assert.equal(treated.expectsDifference,false);
    assert.deepEqual(treated.forecast,after);
    assert.equal(read(arm,index).status,'confirmed');
    assert.equal(read('combined',index).status,'confirmed');
    assert.equal(read(arm,index).transition.reused,0);
    assert.equal(read('combined',index).transition.reused,1);
  }
});
