import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {verifyContactCounts} from '../../scripts/unified/contact-comparison.mjs';

test('Nomination withdrawal distinguishes changed choices from solved problems',()=>{
  const a=read('docs/unified/evidence/U623i-advice.json.gz');
  assert.equal(a.which,'hidden');
  assert.equal(a.roster.length,2);
  for(const r of a.runs){
    assert.equal(r.won,3);
    assert.equal(r.gestures,270);
    verifyContactCounts(r.counts,r.gestures,r.won);
    for(const record of r.records){
      assert.equal(record.active.length,record.counts.selected);
      verifyContactCounts(record.counts,record.gestures,record.won);
    }
  }
  const [observer,arrangements,inquiry]=a.runs;
  assert.equal(observer.counts.selected,0);
  assert.equal(arrangements.counts.selected,10);
  assert.equal(arrangements.counts.matched,10);
  assert.equal(arrangements.counts.ownCredit,0);
  assert.equal(inquiry.counts.restored,1);
  assert.equal(a.pairs[0].changes[0].first,12);
  assert.equal(a.pairs.at(-1).changes.length,0);
  assert.throws(()=>verifyContactCounts({...arrangements.counts,ownCredit:4},270,3));
  assert.throws(()=>verifyContactCounts({...inquiry.counts,offered:0},270,3));
});

test('A zero score veto stops a productive continuation and an additional protection interferes',()=>{
  const a=read('docs/unified/evidence/U624f-advice.json.gz');
  const past=read('docs/unified/evidence/U623i-advice.json.gz').runs[1];
  assert.deepEqual(a.runs[0].records.map(t=>t.hash),past.records.map(t=>t.hash));
  const [b,c,d,e]=a.runs;
  for(const r of a.runs){
    assert.equal(r.source,a.source);
    for(const t of r.records){
      verifyContactCounts(t.counts,t.gestures,t.won);
      assert.equal(t.reviews.length,t.counts.consulted);
      assert.equal(t.active.length,t.counts.selected);
    }
  }
  assert.equal(e.won-c.won-d.won+b.won,-4);
  const first=a.pairs[0].changes[0];
  assert.equal(first.first,7);
  const record=run=>run.records.find(x=>x.code===first.code);
  const step=(run,i)=>record(run).reviews.find(x=>x.at===i);
  assert.deepEqual(a.runs.map(x=>record(x).won),[0,4,3,3]);
  for(const i of [7,13]){
    assert.equal(step(b,i).comparison.continued,true);
    assert.equal(step(b,i).comparison.supported,false);
    assert.equal(step(b,i).admitted,false);
  }
  assert.equal(step(c,7).comparison.cause,'unsupported predecessor');
  assert.equal(step(d,7).comparison.cause,'verified transition');
  assert.equal(step(c,9).admitted,false);
  assert.equal(step(e,9).admitted,true);
  assert.deepEqual(record(c).active.filter(t=>t.credit).map(t=>t.at),[37,55,88]);
});

test('The reader learns on third-party moves but its initial authority does not change these forty trajectories',()=>{
  const a=read('docs/unified/evidence/U623j-advice.json.gz');
  const [prior,observer,arrangement,open]=a.runs;
  assert.equal(a.roster.length,40);
  const hashes=r=>r.records.map(x=>x.code+' '+x.hash).sort();
  assert.deepEqual(hashes(prior),hashes(observer));
  assert.deepEqual(hashes(prior),hashes(arrangement));
  assert.equal(arrangement.counts.selected,0);
  assert.equal(arrangement.counts.narrowed,530);
  assert.equal(arrangement.counts.contradictions,441);
  assert.equal(arrangement.counts.protected,588);
  assert.equal(open.counts.selected,23);
  assert.equal(open.won,267);
  assert.equal(open.counts.ownCredit,0);
  assert.equal(a.pairs.at(-1).losses,3);
  assert.equal(a.pairs.at(-1).gains,0);
  const lost=a.pairs.at(-1).changes.find(x=>x.delta<0);
  assert.equal(lost.first,178);
  assert.equal(lost.before.action,4);assert.equal(lost.after.action,1);
  for(const run of [observer,arrangement,open]){
    verifyContactCounts(run.counts,run.gestures,run.won);
    assert.equal(run.records.reduce((n,r)=>n+r.active.length,0),run.counts.selected);
  }
});

test('Real predecessors in the complete pilot and missing nominations are different controls',()=>{
  const a=read('docs/unified/evidence/U624h-advice.json.gz');
  const old=read('docs/unified/evidence/U623j-advice.json.gz');
  const [,b]=a.runs;
  const hashes=x=>x.records.map(t=>[t.code,t.hash].join('/')).sort();
  assert.deepEqual(hashes(b),hashes(old.runs[2]));
  const reviews=b.records.flatMap(t=>t.reviews);
  assert.equal(reviews.length,b.counts.consulted);
  const blocked=reviews.filter(t=>t.steps&&t.need!=='establish control'&&
    t.proposed.d!==t.incumbent?.d&&!t.admitted);
  assert.equal(blocked.length,b.counts.protected);
  assert.equal(blocked.filter(t=>t.comparison.cause==='trialInference').length,586);
  assert.equal(blocked.filter(t=>t.comparison.relation==='dependent').length,2);
});
test('The first action of an inherited arrangement succeeds but the second may be refused',()=>{
  const a=read('docs/unified/evidence/U626f-advice.json.gz');
  const earlier=read('docs/unified/evidence/U624f-advice.json.gz');
  const [control,marks,fixed,active]=a.runs;
  assert.deepEqual(control.records.map(t=>t.hash),earlier.runs[1].records.map(t=>t.hash));
  assert.equal(a.pairs[0].changes.length,0);
  assert.equal(marks.inheritance.recognized,3);
  assert.equal(fixed.inheritance.recognized,2);
  assert.equal(active.inheritance.recognized,3);
  assert.equal(active.inheritance.displaced,3);
  assert.equal(active.inheritance.selected,3);
  assert.equal(active.gestures-control.gestures,12);
  assert.equal(active.won,control.won);
  const change=a.pairs.find(x=>x.left===control.tag&&x.right===active.tag).changes[0];
  const altered=active.records.find(x=>x.code===change.code);
  const round=i=>altered.reviews.find(t=>t.at===i);
  assert.equal(change.first,38);
  assert.equal(round(38).admitted,true);
  assert.equal(round(38).steps,10);
  assert.equal(round(39).steps,9);
  assert.equal(round(39).comparison.continued,true);
  assert.equal(round(39).admitted,false);
});

test('Reusing a relationship need not change the intervention in the complete pilot',()=>{
  const a=read('docs/unified/evidence/U626h-advice.json.gz');
  const [before,after]=a.runs;
  assert.equal(a.pairs[0].changes.length,0);
  assert.equal(after.records.length,40);
  assert.equal(after.won,270);
  assert.equal(after.gestures,7144);
  assert.deepEqual(after.records.map(t=>t.hash),before.records.map(t=>t.hash));
  const t=after.inheritance;
  assert.deepEqual([t.stored,t.requested,t.recognized,t.changedScale],[7,6,5,3]);
  assert.deepEqual([t.selected,t.effective,t.displaced,t.repeatCredit,t.forecastCredit],[0,5,5,5,5]);
  assert.equal(after.counts.selected,0);
});
test('Preceding credit plus local progress does not prevent a third interruption',()=>{
  const a=read('docs/unified/evidence/U628g-advice.json.gz');
  const [before,joint,loan,persistent,active]=a.runs;
  assert.deepEqual(a.runs.map(t=>t.won),[7,6,7,6,6]);
  assert.deepEqual(a.runs.map(t=>t.gestures),[438,346,450,330,336]);
  for(const r of [before,joint,loan,persistent,active]){
    assert.equal(r.records[0].hash,before.records[0].hash);
    verifyContactCounts(r.counts,r.gestures,r.won);
  }
  const {recognized,repeatCredit,forecastCredit}=active.inheritance;
  assert.deepEqual([recognized,repeatCredit,forecastCredit],[3,2,2]);
  const round=n=>active.records[1].reviews.find(t=>t.at===n);
  assert.equal(round(67).steps,18);
  assert.equal(round(70).incumbent.d,round(70).proposed.d);
  const r=round(71);
  assert.equal(r.steps,14);
  assert(r.comparison.continued&&r.comparison.earlier);
  assert.equal(r.comparison.relation,'correspondence');
  assert.equal(r.admitted,false);
  assert.equal(r.comparison.supported,false);
});

test('A feasible but uncredited destination no longer breaks an evidenced continuation',()=>{
  const a=read('docs/unified/evidence/U630f-advice.json.gz');
  const previous=read('docs/unified/evidence/U628g-advice.json.gz').runs.at(-1);
  const [before,split,active,local]=a.runs;
  assert.deepEqual(previous.records.map(t=>t.hash),before.records.map(t=>t.hash));
  assert.deepEqual(a.runs.map(t=>t.records[1].won),[3,4,6,6]);
  assert.deepEqual(a.runs.map(t=>t.records[1].gestures),[146,260,124,118]);
  for(const r of a.runs){
    assert.equal(r.records[0].hash,before.records[0].hash);
    verifyContactCounts(r.counts,r.gestures,r.won);
  }
  const changed=(left,right)=>a.pairs.find(x=>x.left===left.tag&&x.right===right.tag).changes;
  const at=(r,n)=>r.records[1].reviews.find(t=>t.at===n);
  assert.equal(changed(before,active)[0].first,71);
  assert.equal(at(before,71).admitted,false);
  const r=at(active,71);
  assert.deepEqual(r.comparison.destination,{basis:'observed convergence',tentative:true,split:true,length:5});
  assert.deepEqual([r.admitted,r.steps,r.incumbent.d,r.proposed.d],[true,14,2,4]);
  assert.equal(changed(split,active)[0].first,39);
  assert.equal(at(split,39).comparison.destination.split,false);
  assert.equal(at(split,39).admitted,false);
  assert.equal(at(active,39).admitted,true);
  for(const r of [active,local]){
    assert.equal(r.inheritance.forecastCredit,5);
    assert.equal(r.records[1].counts.ownCredit,3);
    assert.equal(r.records[1].counts.complete,3);
  }
});

test('No credited ongoing plan encounters a different command in the intact forty',()=>{
  const {runs:[prior,current],pairs}=read('docs/unified/evidence/U630h-advice.json.gz');
  assert.equal(pairs[0].changes.length,0);
  assert.deepEqual([current.won,current.gestures,current.counts.selected],[270,7144,0]);
  assert.deepEqual(prior.records.map(t=>t.hash),current.records.map(t=>t.hash));
  assert.equal(current.inheritance.forecastCredit,5);
  const relevant=current.records.flatMap(t=>t.reviews).filter(t=>t.comparison.earlier&&t.comparison.continued);
  assert(relevant.length>0);
  assert.equal(relevant.filter(t=>t.proposed?.d!==t.incumbent?.d).length,0);
});
