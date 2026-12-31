import assert from 'node:assert/strict';
import test from 'node:test';
import {isDeepStrictEqual} from 'node:util';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {verifyComparison} from '../../scripts/unified/project-comparison.mjs';

const revisions={
  U664:'d6c926bd99e26eb29f7ea2d45f44554567226e18',
  U663:'a03be96ebee88af58e55f66b3915d595b6c9b0ee',
  U662:'825c0920c561a270bf536f91fe67107458bcc453',
  U661:'8cf8357377e3d1fba9404255bd93c1b9c122fe30',
  U659:'fe4acf18b7bfabbd83cc6db53f48cf08ece25ddd',
  U657:'691427ad768f233056ea1bf81bf1cc9cb88ae5e1',
  U658:'f39d3893258db07b6e453653bf535297a6efe196',
  U654:'993d2474bbf4930791a09d8aa4a709f50bd3963f',
  U655:'e58c12fc17f19610189acb81b82c2587eea1927f',
  U656:'179bce9b6d30f6e4e7c6454a54b53f4e4b8d3dda'
};
const row=(x,k,id,v='native')=>x.arms[k].records.find(r=>r.code===id&&r.view===v);
function checked(tag,ref,main,direct){
  const x=read('docs/unified/evidence/'+tag+'-projects.json.gz');
  const key=tag.slice(0,-1),earlier=({U661:'U659'})[key]??'U'+(Number(key.slice(1))-1);
  for(const [arm,rev] of Object.entries(x.sources))assert.equal(rev,revisions[arm===ref?earlier:key]);
  const pair=verifyComparison(x);
  assert.equal(pair(ref,main).lost,0);
  assert(pair(main,direct).differences.every(t=>t.review&&t.equal));
  for(const arms of Object.values(x.arms))assert(arms.metrics.maxBranches<=32);
  for(const t of x.details??[]){
    const r=row(x,main,t.code,t.view);
    assert.equal(t.hash,r.hash);
    assert.equal(t.proof.count,r.proof.count);
    for(const item of t.samples){
      assert.equal(item.seal,digest(item.prior));
      const i=item.i-1,steps=x.sequences[r.hash];
      assert.equal(item.prior.state,i?steps[i-1].after:r.opening);
      assert.equal(item.prior.proposed.d,steps[i].action);
    }
  }
  return {x,pair};
}
const activation=label=>checked('U655'+label,'warranted','actors','directActors');
test('U655 compares admitted public starts and transformed views separately',()=>{
  for(const [tag,n,actions,won]of [['b',10,2011,43],['d',100,19216,416]]){
    const {x,pair}=activation(tag);
    const m=x.arms.actors.metrics;
    assert.deepEqual([m.attempts,m.actions,m.won],[n,actions,won]);
    const changes=pair('warranted','actors').differences.filter(d=>d.delta);
    assert.equal(changes.length,tag==='b'?1:3);
    for(const d of changes){
      assert.equal(d.code,'SS10');
      assert.equal(d.first.at,66);
      assert.equal(d.first.old,undefined);
      assert.equal(d.first.issued.action,6);
    }
  }
});
test('U655 keeps the regressions of premature staging and the equivalent simpler control',()=>{
  const {x,pair}=activation('c');
  assert.equal(x.details.length,55);
  assert.equal(pair('warranted','staged').lost,80);
  assert.equal(pair('warranted','terminal').lost,36);
  assert.equal(pair('actors','whole').lost,4);
  assert.equal(pair('actors','assigned').lost,4);
  assert(pair('actors','geometric').differences.every(t=>t.equal));
  assert(pair('actors','unchanged').differences.every(t=>t.equal));
  const r=row(x,'actors','SS10'),event=x.observations[r.trace].find(t=>t.i===66);
  const query=event.prior.project.phases.supply;
  assert.equal(query.impasse.expanded,query.impasse.limit);
  assert.deepEqual(query.cuts[0].plates,[243,252]);
  assert.deepEqual(query.changes,[{after:12,active:[252],passage:[2]}]);
  assert.deepEqual([query.cost.expanded,query.cost.steps],[36,418]);
  const price=row(x,'priced','SS10').cuts[0].price;
  assert.deepEqual([price.old,price.price],[28,14]);
  assert.equal(row(x,'unpriced','SS10').cuts[0].price.price,undefined);
  const samples=x.details.find(t=>t.code==='SS10'&&t.view==='native').samples;
  assert.deepEqual(samples.filter(t=>t.i>65).map(t=>[t.i,t.result.status]),
    [[68,'narrowed'],[74,'narrowed'],[131,'credit']]);
});

test('U656 separates exposed perception and an invented law from control selection',()=>{
  for(const [tag,won,gestures,gains]of [['b',44,2031,1],['d',424,19376,8],['c',55,2891,9]]){
    const {x,pair}=checked('U656'+tag,'actors','extent','directExtent');
    const data=x.arms.extent.metrics;
    assert.deepEqual([data.won,data.actions],[won,gestures]);
    assert.equal(pair('actors','extent').gained,gains);
    assert(pair('extent','conjecture').differences.every(d=>d.equal));
    assert(pair('conjecture','directConjecture').differences.every(d=>d.equal&&d.review));
    const wins=pair('actors','extent').differences.filter(d=>d.delta>0);
    assert(wins.every(d=>d.code==='SS09'&&d.delta===1));
    if(tag!=='c')continue;
    for(const k of ['mute','switchMute','withhold','smaller','larger']){
      assert.deepEqual([pair('extent',k).lost,pair('extent',k).gained],[9,0]);
    }
    assert.equal(pair('extent','switchOnly').lost,0);
    assert.equal(pair('extent','switchOnly').differences.filter(t=>!t.equal).length,13);
    const accepted=x.arms.conjecture.records.filter(r=>r.code==='SS09'&&r.won===2);
    assert.equal(accepted.length,9);
    for(const r of accepted){
      const traces=x.observations[r.trace];
      const question=traces.find(t=>t.after.receipt.extent);
      const predicted=question.prior.project.phases.supply.question.witnesses[0];
      assert.equal(predicted.radius,2);
      const reading=question.after.receipt.extent;
      assert.equal(reading.status,'conjectured');
      assert.equal(reading.measured,undefined);
      assert.equal(reading.live,2);
      assert.equal(traces.filter(t=>t.after.receipt.blindExtent).length,3);
      assert(!traces.some(t=>t.i>=question.i&&t.after.receipt.scope));
    }
    const r=row(x,'extent','SS09'),test=x.observations[r.trace].find(t=>t.i===60);
    assert.deepEqual(test.prior.proposed,{d:6,p:[21,33]});
    const w=test.prior.project.phases.supply.question.witnesses[0];
    assert.equal(w.local.crates,'[165,246]');
    assert.equal(w.extended.crates,'[166,247]');
    assert.equal(test.after.receipt.extent.measured,2);
    const next=x.details.find(t=>t.code==='SS09'&&t.view==='native').samples.find(t=>t.i===61);
    assert.deepEqual([next.prior.proposed.d,next.result.prior,next.result.left],[4,6,1]);
  }
});

test('U657 rebuilds each remaining obligation and tests rival scopes',()=>{
  for(const [tag,won,actions,gain] of [['b',45,2111,1],['c',64,3652,9],['d',432,20070,8]]){
    const {x,pair}=checked('U657'+tag,'extent','retained','directRetained');
    const m=x.arms.retained.metrics;
    assert.deepEqual([m.won,m.actions,pair('extent','retained').gained],[won,actions,gain]);
    assert(pair('extent','retained').differences.filter(d=>d.delta).every(d=>d.code==='SS09'&&d.delta===1));
    if(tag!=='c')continue;
    for(const key of ['hiddenRange','directHiddenRange','smallestExtent'])
      assert(pair('retained',key).differences.every(d=>d.equal));
    for(const key of ['dryOnly','afterLimit','noMode'])
      assert.equal(pair('retained',key).lost,9);
    assert.equal(pair('retained','firstExtent').lost,2);
    assert.equal(x.arms.noCarry.metrics.won,64);
    assert(x.arms.noCarry.metrics.expanded>m.expanded);
    const events=x.observations[row(x,'retained','SS09').trace],find=i=>events.find(t=>t.i===i).prior;
    const p=find(86).project.phases.supply;
    assert.deepEqual(p.question.witnesses.map(t=>t.radius),[2,2,6]);
    assert.deepEqual(p.question.unmet,[103,189,263]);
    assert.deepEqual([87,90,94].map(i=>find(i).project.length),[3,4,14]);
  }
});

test('U658 prices finite support separately from the value of earlier planning',()=>{
  for(const [tag,won,actions,gain] of [['b',46,2191,1],['c',51,2756,4],['d',435,20310,3]]){
    const {x,pair}=checked('U658'+tag,'retained','banking','directBanking');
    const m=x.arms.banking.metrics;
    assert.deepEqual([m.won,m.actions,pair('retained','banking').gained],[won,actions,gain]);
    assert(pair('retained','banking').differences.filter(d=>d.delta).every(d=>d.code==='SS10'&&d.delta===1));
    assert(pair('banking','consume').differences.every(d=>d.equal));
    if(tag!=='c')continue;
    for(const key of ['anyBank','remainingRoute','lostMethod'])assert.equal(pair('banking',key).lost,4);
    assert.equal(x.arms.saturateOnce.metrics.won,51);
    assert(pair('banking','onlyPrices').differences.every(d=>d.equal));
    const events=x.observations[row(x,'banking','SS10').trace];
    const plan=i=>events.find(t=>t.i===i).prior.project.phases.supply;
    assert.equal(plan(125).bank.required,plan(125).bank.available);
    assert.deepEqual([125,133,147,153].map(i=>plan(i).changes.at(-1).placed),[[148],[108],[209],[229]]);
    assert.deepEqual([133,147,153].map(i=>plan(i).changes.at(-1).stock),[2,1,0]);
  }
});

test('U659 revises both the agent and the dependent access relation following a failed hand-off',()=>{
  for(const [tag,won,actions,gain]of [['b',47,2237,1],['c',90,4216,4],['d',438,20448,3]]){
    const {x,pair}=checked('U659'+tag,'banking','rebound','directRebound');
    const m=x.arms.rebound.metrics;
    assert.deepEqual([m.won,m.actions,pair('banking','rebound').gained],[won,actions,gain]);
    const changes=pair('banking','rebound').differences.filter(d=>!d.equal);
    assert.equal(changes.length,gain);
    assert(changes.every(t=>t.code==='SS10'&&t.delta===1&&t.first.at===196));
    if(tag!=='c')continue;
    for(const k of ['reassign','leftAsIs','unlinkedMarks'])assert.equal(x.arms[k].metrics.won,86);
    for(const name of ['reassign','unlinkedMarks']){
      const changed=pair('rebound',name).differences.filter(t=>!t.equal);
      assert.equal(changed.length,4);
      assert(changed.every(d=>d.delta===-1&&d.first.at===(name==='reassign'?201:197)));
    }
    assert(pair('banking','leftAsIs').differences.every(t=>t.equal));
    assert.equal(x.arms.noAnalogy.metrics.won,58);
    const winning=x.arms.rebound.records.filter(t=>t.code==='SS10'&&t.won===4);
    assert.equal(winning.length,4);
    for (const r of winning){
      const observed=x.observations[r.trace],find=i=>observed.find(t=>t.i===i);
      const question=find(195).prior.project.control;
      assert.equal(question.members.length,3);
      assert.equal(find(195).after.receipt.control.contradicted,true);
      assert.equal(find(196).after.receipt.status,'retained');
      const reading=find(197).after.receipt;
      assert.equal(reading.status,'reassigned');
      assert.equal(reading.relation.status,'conjectured');
      assert.equal(reading.relation.site,question.site);
      assert.deepEqual(reading.revision.released,[question.site]);
      assert(question.members.some(t=>t.site===reading.active&&t.condition===-1));
      const tests=observed.filter(t=>t.after.receipt.dependencies);
      assert.deepEqual(tests.map(t=>t.i),[222,229,237]);
      for(const [i,event]of tests.entries()){
        const before=event.prior.project.dependencyTest[0],after=event.after.receipt.dependencies[0];
        assert.equal(before.site,question.site);
        assert.equal(before.receiver,reading.relation.targets[0]);
        assert.equal(after.receiver,before.receiver);
        assert.equal(after.status,'consistent');
        assert.equal(after.open,i!==1);
        assert.equal(before.before,!after.open);
        assert(before.options.length&&before.options.every(t=>t.open===after.open));
      }
    }
  }
});

test('U661 separates the new reading of persistent marks from a new ordering after search exhaustion',()=>{
  for(const [tag,won,actions,gain]of [['b',48,2381,1],['c',140,7196,9],['d',446,21516,8]]){
    const {x,pair}=checked('U661'+tag,'rebound','revisedOrder','directOrder');
    const m=x.arms.revisedOrder.metrics;
    assert.deepEqual([m.won,m.actions,pair('rebound','revisedOrder').gained],[won,actions,gain]);
    const diff=pair('rebound','revisedOrder').differences.filter(d=>!d.equal);
    assert(diff.length&&diff.every(t=>t.code==='SS03'));
    assert.equal(row(x,'revisedOrder','SS03')?.won,tag==='d'?undefined:8);
    if(tag!=='c')continue;
    const delta=diff.find(t=>t.view==='native');
    assert.deepEqual([delta.first.at,delta.first.old.action,delta.first.issued.action],[332,4,3]);
    const score=k=>x.arms[k].metrics.won;
    const home=k=>row(x,k,'SS03').won;
    for(const k of ['rebound','restored','methodOnly','exactly','formation','orderedOnly',
      'repeatOrder','noIsolation','noApproach','oneGroup'])assert.equal(home(k),7);
    assert.equal(home('allColours'),8);
    assert.equal(score('revisedOrder')-score('restored')-score('methodOnly')+score('rebound'),9);
    assert(pair('revisedOrder','allColours').differences.every(t=>t.equal));
    assert.equal(score('noApproach'),132);
    assert.deepEqual(x.arms.revisedOrder.records.filter(r=>r.code==='SS03'&&r.won===7)
      .map(t=>t.view).sort(),['counterclockwise','transpose']);
    const trace=x.observations[row(x,'revisedOrder','SS03').trace];
    const detail=x.details.find(t=>t.code==='SS03'&&t.view==='native');
    const clash=detail.samples.find(t=>t.i===331);
    const repair=clash.result.reinterpretation;
    assert.equal(clash.result.explained,false);
    assert.equal(repair.status,'reconstructed');
    assert.deepEqual(repair.missing.map(r=>r.site),[186,211]);
    assert.deepEqual(repair.checked.map(r=>r.reason),['unexplained-occupancy','candidate']);
    const next=trace.find(t=>t.i===334).prior.project.phases.reconsideration;
    assert.equal(next.cause.expanded,next.cause.limit);
    assert.equal(next.cap,next.cause.limit);
    assert.deepEqual([next.expanded,next.transitions,next.initial.deficit],[9426,37704,2]);
    assert.deepEqual([next.assembly.length,next.transfer.after,next.transfer.status],[6,153,'forecast']);
    const run=detail.samples.filter(t=>t.prior.tracking);
    assert.equal(run.length,161);
    for(const [j,t]of run.entries()){
      assert.equal(t.i,334+j);
      const predictions=t.prior.forecast.filter(f=>f.live);
      assert.equal(predictions.length,1);
      if(j+1===next.transfer.after){
        assert(next.assembly.every(i=>t.prior.priorPosition.crates.includes(i)));
        assert(!t.prior.priorPosition.crates.includes(next.requested));
        assert(predictions[0].positions.crates.includes(next.requested));
        assert(next.target.includes(predictions[0].positions.agents[0]));
      }
      if(j===run.length-1){
        assert.equal(predictions[0].credit,true);
        assert.equal(t.result.status,'credit');
        assert.equal(t.result.predicted,true);
      }else{
        assert(t.result.explained&&t.result.continued);
        assert.deepEqual(predictions[0].positions,run[j+1].prior.priorPosition);
      }
    }
  }
});

test('U662 tests a fresh projected mark on the common prefix and separates alignment from gain',()=>{
  for(const [tag,won,actions,gain]of [['b',49,2402,1],['c',81,3651,4],['d',449,21588,3]]){
    const {x,pair}=checked('U662'+tag,'revisedOrder','projectedSigns','directSigns');
    const m=x.arms.projectedSigns.metrics;
    assert.deepEqual([m.won,m.actions,pair('revisedOrder','projectedSigns').gained],[won,actions,gain]);
    const changed=pair('revisedOrder','projectedSigns').differences.filter(t=>!t.equal);
    assert(changed.every(t=>t.code==='SS06'));
    assert(changed.filter(t=>t.delta).every(t=>t.first.at===50));
    if(tag!=='c')continue;
    const score=k=>x.arms[k].metrics.won;
    for(const k of ['oldFrame','withoutPrediction','allAssignments'])assert.equal(score(k),81);
    for(const k of ['frameOnly','ignoreImage'])assert.equal(score(k),77);
    assert.equal(score('visibleCore'),82);
    assert.equal(score('projectedSigns')-score('oldFrame')-score('frameOnly')+score('revisedOrder'),0);
    assert(pair('projectedSigns','withoutPrediction').differences.every(t=>t.equal));
    const wins=pair('projectedSigns','ignoreImage').differences.filter(t=>t.delta);
    assert.equal(wins.length,4);
    for(const event of wins){
      const {samples}=x.details.find(t=>t.code===event.code&&t.view===event.view);
      const pre=samples.filter(t=>t.prior.rivals);
      assert.equal(pre.length,16);
      assert(pre.slice(0,-1).every(t=>t.result.distinction.status==='retain'));
      const contrast=pre.at(-1),diagnosis=contrast.result.distinction;
      const {mark,live,material}=contrast.prior.rivals[0],after=diagnosis.outcomes[0];
      assert.equal(diagnosis.status,'revised');
      assert.equal(contrast.i+1,event.first.at);
      assert.equal(diagnosis.selected,material);
      assert.equal(mark.before.uniform,false);
      assert.equal(mark.hue,diagnosis.primary);
      assert.equal(after.check.site,mark.site);
      assert(after.check.values.length===4&&after.check.values.every(v=>v===mark.hue));
      assert(after.check.matches&&after.agrees&&!diagnosis.agrees);
      assert.equal(live.length,1);
      assert.deepEqual(live[0],after.reading);
      assert(diagnosis.reading.crates.includes(mark.site));
      assert(!after.reading.crates.includes(mark.site));
      assert.deepEqual(diagnosis.reading.agents,after.reading.agents);
      assert.equal(row(x,'projectedSigns',event.code,event.view).won,2);
    }
    const v=x.details.find(t=>t.code==='SS06'&&t.view==='native');
    assert.deepEqual(row(x,'projectedSigns','SS06').cost,[33,38,3]);
    const origin=v.samples.find(t=>t.i===72).prior.registration;
    assert.deepEqual([origin.prior,origin.phase,origin.d],[[2,0],[2,2],3]);
    assert.equal(v.samples.find(t=>t.i===71).result.status,'credit');
  }
});

test('U663 revisits one relaxed witness, then prices the realized geometry on a live forecast',()=>{
  for(const [tag,won,actions,gain]of [['b',50,2444,1],['c',70,3885,7],['d',455,21840,6]]){
    const {x,pair}=checked('U663'+tag,'projectedSigns','otherMeans','directMeans');
    const m=x.arms.otherMeans.metrics, main=pair('projectedSigns','otherMeans');
    assert.deepEqual([m.won,m.actions,main.gained],[won,actions,gain]);
    const changed=main.differences.filter(t=>!t.equal);
    assert.equal(changed.length,gain);
    assert(changed.every(t=>t.code==='SS06'&&t.delta===1));
    if(tag!=='c')continue;
    const score=k=>x.arms[k].metrics.won;
    for(const k of ['alternativeOnly','pricesOnly','measureOnly','oldSurface','allOpen'])assert.equal(score(k),63);
    assert.equal(score('otherMeans')-score('alternativeOnly')-score('pricesOnly')+score('projectedSigns'),7);
    for(const k of ['earlySupply','oneTarget','unitCost'])assert.equal(score(k),70);
    assert.equal(score('quickMeans'),72);
    for(const event of changed){
      const {samples}=x.details.find(t=>t.code===event.code&&t.view===event.view);
      const d=samples.filter(t=>t.prior.tracking);
      assert.deepEqual([d[0].i,d.length],[event.first.at,44]);
      const {means}=d[0].prior;
      assert.equal(means.status,'alternative');
      assert.deepEqual(means.trials.solutions,[[2],[3]]);
      assert.deepEqual(means.poses.map(r=>r.supported),[false,false]);
      for(const [k,t]of d.slice(0,-1).entries()){
        assert(t.result.explained);
        assert(t.prior.forecast.some(w=>w.live&&isDeepStrictEqual(w.positions,d[k+1].prior.priorPosition)));
      }
      assert(d.at(-1).prior.forecast.some(w=>w.live&&w.credit));
      assert.equal(d.at(-1).result.status,'credit');
      if(event.view!=='native')continue;
      assert.deepEqual([event.first.old.action,event.first.issued.action],[2,6]);
      const r=row(x,'otherMeans','SS06'), log=i=>x.observations[r.trace].find(t=>t.i===i).prior;
      assert.deepEqual(r.cost,[33,38,44,1]);
      const a=log(72),b=log(76);
      assert.deepEqual(a.project.phases.supply.changes.map(t=>[t.after,t.placed,t.stock]),[[4,[106],2]]);
      assert.deepEqual(d[4].prior.priorPosition.bridges,[106]);
      const v=b.project.phases.valuation;
      assert.deepEqual([v.holds,v.table,v.price,v.estimates],[[106],[[21,22],[17,18]],39,134]);
      assert.equal(v.excluded.length,7);
      assert.deepEqual([60000-b.effort.search,300000-b.effort.edges],[46,343]);
    }
  }
});

test('U664 ranks new pairs and excludes futures that require an unjustified timing assumption',()=>{
  for(const [tag,won,actions,gain] of [['b',51,2475,1],['c',77,4102,7],['d',461,22026,6]]){
    const {x,pair}=checked('U664'+tag,'otherMeans','jointRanking','directRanking');
    const m=x.arms.jointRanking.metrics,main=pair('otherMeans','jointRanking');
    assert.deepEqual([m.won,m.actions,main.gained],[won,actions,gain]);
    const changed=main.differences.filter(t=>!t.equal);
    assert.equal(changed.length,gain);
    assert(changed.every(t=>t.code==='SS06'&&t.delta===1));
    if(tag!=='c')continue;
    const count=key=>x.arms[key].metrics.won;
    assert.equal(count('jointRanking')-count('onlyFacts')-count('onlyTime')+count('thirdDistance'),7);
    for(const key of ['thirdDistance','onlyTime','onlyFacts','oneFact','noDelivery','noInstalled',
      'partitionStocks','firstCost','seenOnly','blockedAlias'])assert.equal(count(key),70);
    for(const key of ['firstLaw','flatGoal','givenFeatures'])assert.equal(count(key),77);
    assert.equal(count('quickRanking'),80);
    const r=row(x,'jointRanking','SS06'), i=116;
    const log=x.observations[r.trace].find(t=>t.i===i).prior;
    const a=log.project.phases.ordering.alias;
    assert.equal(a.form,'mobilization.relevance.ambiguity');
    assert.deepEqual(a.contrast.map(t=>[t.at,t.score,t.stock,t.installed,t.transfer]),[
      [[224,204],6,5,[],[[209,190]]],[[224,204],6,4,[190],[[208,170]]]
    ]);
    assert.deepEqual(a.affected,['installed','transfer']);
    assert.equal(a.count,15);
    const trial=a.trial;
    assert.deepEqual([trial.cost.expanded,trial.cost.steps,trial.temporal.checks,
      trial.temporal.diverged,trial.entries,trial.checks],[3930,42124,3920,769,8215,618690]);
    assert.deepEqual(trial.conditions,[{step:3,index:1,count:1,of:5}]);
    assert.deepEqual(trial.retained,[[0,1,2,3,4],[2]]);
    assert.deepEqual(r.cost,[33,38,44,28,4]);
    assert.deepEqual(row(x,'firstLaw','SS06').cost,[33,38,44,30,4]);
    for(const event of changed){
      const {samples}=x.details.find(t=>t.code===event.code&&t.view===event.view);
      const d=samples.filter(t=>t.i>=event.first.at&&t.prior.tracking);
      assert.deepEqual([d[0].i,d.length],[event.first.at,28]);
      for(const [k,t]of d.slice(0,-1).entries()){
        assert(t.result.explained);
        assert(t.prior.forecast.some(w=>w.live&&isDeepStrictEqual(w.positions,d[k+1].prior.priorPosition)));
      }
      assert(d.at(-1).prior.forecast.some(w=>w.live&&w.credit));
      assert.equal(d.at(-1).result.status,'credit');
      if(event.view!=='native')continue;
      assert.deepEqual([event.first.old.action,event.first.issued.action],[1,5]);
      assert.deepEqual([d[3].result.prior,d[3].result.left],[5,1]);
      assert(d[4].result.concurrent&&d[4].result.recheck.keep);
      assert.equal(d[4].result.recheck.checked,23);
    }
  }
});
