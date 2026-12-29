import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {Script} from 'node:vm';
import {read} from '../../scripts/unified/harness.mjs';
import {checkMeter,packet,render,usage,pairedVerdicts} from '../../scripts/unified/variation-report.mjs';

test('the offline report retains both sides, each distinct proposal and its separate controls',()=>{
  const data=packet(),html=render(data);
  const embedded=html.split('<script id="dataset" type="application/json">')[1].split('</script>')[0];
  // Keep an exact round-trip check without expanding a multi-megabyte
  // object into a diff in the test worker when a single field changes.
  const decoded=JSON.parse(embedded);
  assert.deepEqual(Object.keys(decoded),Object.keys(data));
  for(const k of Object.keys(data))assert(isDeepStrictEqual(decoded[k],data[k]),'Export mismatch in '+k);
  const {initial,extra}=data.review.groups;
  assert.equal(initial.size,207);assert.equal(extra.size,7);
  assert.equal(initial.possible,14*207);
  assert.equal(initial.results.length,14);
  assert.equal(extra.results.length,14);
  const v=read('docs/unified/evidence/U324z-verdict.json');
  checkMeter(v,data.review);
  for(const mismatch of [{schema:'wrong'},{panel:12},{actions:1}])
    assert.throws(()=>checkMeter({...v,families:{...v.families,...mismatch}},data.review));
  const instrumented=data.joined.native.find(r=>r.tag==='U324z');
  const prior=data.joined.native.find(r=>r.tag==='U323z');
  assert.equal(instrumented.trajectory,prior.trajectory);
  assert.equal(instrumented.footprint,prior.footprint);
  assert.equal(instrumented.manifest,prior.manifest);
  assert.equal(instrumented.families.initial.twoAddressesTogether,134);
  assert.equal(instrumented.families.initial.twoAddressesDecision,109);
  assert.equal(data.references.entries.length,347);
  assert(data.references.entries.every(t=>t.path.at(-1)===(t.container??t.fn)));
  assert.equal(data.grounding.length,2);
  assert.deepEqual(data.grounding.map(t=>t.combined),[0,3]);
  assert.equal(data.diversity.projections,230);
  assert.equal(data.diversity.items,1399);
  assert.equal(data.diversity.bounds.all.numeric.indistinguishable,6055);
  assert.equal(data.diversity.neighbors.totals.scale.newFirst,3004);
  assert.equal(data.diversity.frames.native.at(-1).available,17);
  assert.equal(data.diversity.classes[data.diversity.groups['Q01.042']].length,35);
  assert.equal(data.diversity.curve.length,6);
  assert.deepEqual(data.diversity.native.map(r=>r.newFirst),[1,1,1,1,1,1]);
  assert.equal(data.diversity.native.at(-1).newCovered,7);
  assert.equal(data.routeEvidence.gestures,1999);
  assert(data.grounding.every(t=>t.trials.length>=18));
  assert.equal(data.joined.native.find(t=>t.tag==='U300z').activity.original,118);
  assert.equal(data.joined.native.find(t=>t.tag==='U301z').outcomes.installed,16);
  assert.equal(data.bindings.length,214);
  assert.equal(data.joined.all.pairs,299600);
  assert.equal(data.joined.primary.pairs,289800);
  assert.equal(data.joined.native.find(t=>t.tag==='U294z').ordering.measured,123);
  assert.equal(data.priority.rows.length,100);
  assert.equal(data.priority.totals.trials,700);
  assert.equal(data.experiments.rows.length,100);
  assert.equal(data.joined.native.find(t=>t.tag==='U298z').signals.rival,16);
  assert.equal(data.signals.frozen.flatWrong,924);
  assert.equal(data.experiments.rows[0].results[0].checks.length,4);
  assert.equal(data.experiments.counts.tested,2800);
  assert(html.includes('id="physicalSize"')&&html.includes('id="seeAnswer"'));
  assert(html.includes('id="studyMode"')&&html.includes('id="priorityChoice"'));
  assert.equal(data.priority.rows.find(t=>t.id==='C028525').results[0].decision,'keep');
  assert.equal(data.joined.native.find(t=>t.tag==='U293z').likeness.measured,123);
  assert.equal(data.joined.links.W015.evidence.length,2);
  assert.equal(Object.keys(data.joined.interventions).length,1400);
  assert(!html.includes('/*couplings*/'));
  assert.equal(data.stats.all.pairings,428**2);
  for(const [k,list] of Object.entries(data.variants))if(list.length){
    assert.equal(list.length,100);
    assert.equal(new Set(list.map(t=>t.id)).size,list.length);
    assert(list.every(t=>t.axis===+k&&t.model&&t.principle&&data.structures[t.bits].record.length===4));
  }
  new Script(html.split('<script>')[1].split('</script>')[0]);
  assert(!html.includes('/*records*/'));
  assert(!html.includes('/*selected*/'));
  const {blocks,summary}=data.selection;
  assert.equal(blocks.reduce((n,t)=>n+t.codes.length,0),360000);
  assert.equal(summary.stats.retained,360000);
  assert.equal(blocks.at(-1).start+blocks.at(-1).codes.length,360000);
  assert.equal(data.review.rows.filter(Boolean).length,data.review.both);
  assert.equal(data.anchors.counts.reduce((a,b)=>a+b),360000);
  assert(data.anchors.both.length>0&&data.anchors.both.length<data.anchors.counts[2]);
  const expected=[];
  for(const block of blocks){
    const a=data.review.rows[block.w]?.[block.role[0]],b=data.review.rows[block.z]?.[block.role[1]];
    if(!a||!b)continue;
    for(const [j,code]of block.codes.entries()){
      const source=data.variants[Math.floor(code/140000)][Math.floor(code/1400)%100];
      const target=data.variants[Math.floor(code%1400/100)][code%100];
      if(a.questions.includes(source.axis)&&b.questions.includes(target.axis))expected.push(block.start+j);
    }
  }
  assert.deepEqual(data.anchors.both,expected);
  assert(html.includes('Transmission figée'));
  assert(html.includes('Contre-exemple à rechercher'));
  assert(!html.includes('<script src='));
});
test('text from a card cannot close the data element in the report',()=>{
  const report=render({unsafe:'</script><script>malicious()</script>'});
  assert(!report.includes('<script>malicious()'));
});

test('equal totals do not certify identical results, interventions or a neutral meter',()=>{
  const from=tag=>{
    const v=read('docs/unified/evidence/'+tag+'-verdict.json');
    return {...v,tag,cohort:v.reference,history:v.prior,manifest:v.code.manifest};
  };
  const a=from('U323z'),b=from('U324z');
  assert.deepEqual(usage(b),[162,21,8,16]);
  const compare=changed=>pairedVerdicts([a,{...b,...changed}],a.tag)[1];
  assert(compare({}).identical);
  assert(!compare({trajectory:'1'.repeat(64)}).moves);
  assert(!compare({footprint:'a'.repeat(64)}).scores);
  assert(!compare({history:'new'}).control);
  assert(!compare({manifest:'c'.repeat(64)}).control);
  assert.throws(()=>compare({cohort:'other'}));
  assert.throws(()=>compare({tag:a.tag}));
  assert.throws(()=>compare({totals:{...a.totals,gestures:a.totals.gestures+1}}));
  assert.throws(()=>usage({families:{initial:{...b.families.initial,both:b.families.initial.model+1}}}));
});

test('register counts separate reading changes, judged actions and comparable effects',async()=>{
  const {checkedUnits}=await import('../../scripts/unified/variation-report.mjs');
  const {unitCounts}=await import('../../src/gsa/factors/register-units.mjs');
  const data={...unitCounts(),inspections:9,splits:6,unresolved:2,revised:1,proposals:6,selected:4,
    accepted:3,failed:1,compared:2,recovered:1,overturned:1,witnessed:2,acquired:1};
  const read=changed=>checkedUnits({totals:{gestures:8},unitChecks:{...data,...changed}});
  assert.deepEqual(read({unused:4}),data);
  assert.equal(checkedUnits({}),undefined);
  for(const change of [{selected:5},{compared:5},{recovered:2},{splits:1},
    {marked:10},{witnessed:4},{acquired:3},{refuted:-1},{credit:.5}])assert.throws(()=>read(change));
});

test('headline tracks the most recent complete candidate, never an ablation or the highest score',async()=>{
  const {headline}=await import('../../scripts/unified/variation-report.mjs');
  const side={method:'a',test:'b'},review={initial:1,groups:{initial:{size:1}},rows:[{M:side,P:side},{M:side,P:side}]};
  const base={tag:'U313z',policy:'counted-factoredframecomparisons',cohort:'a',totals:{finished:4,games:8,levels:40}};
  const a={...base,tag:'first',policy:'counted-factoredcoupledchecks'};
  const control={...a,tag:'partial',policy:a.policy+'withouttapetrials'};
  const b={...a,tag:'second',policy:'counted-factoredunitchecks',totals:{...base.totals,finished:3},
    manifest:'versions',history:'past',trajectory:'trace',footprint:'results'};
  const meter={...b,tag:'counter',families:{}};
  assert.deepEqual(headline(review,[base]),{n:1,models:1,principles:1});
  assert.equal(headline(review,[base,a,control]).tag,'first');
  const v=headline(review,[base,a,b,control,meter]);
  assert.equal(v.tag,'second');assert.equal(v.meter,'counter');
  for(const name of ['policy','manifest','trajectory','history','footprint'])
    assert.equal(headline(review,[base,b,{...meter,[name]:'other'}]).meter,null);
  assert.throws(()=>headline(review,[base,{...b,cohort:'new'}]));
  assert.throws(()=>headline({...review,rows:[{P:side}]},[base,b]));
});

test('partial unit counts concern a subset of measured edits, with no extra details',async()=>{
  const {checkedPartial}=await import('../../scripts/unified/variation-report.mjs');
  const {unitCounts}=await import('../../src/gsa/factors/register-units.mjs');
  const unitChecks={...unitCounts(),inspections:8,proposals:4,selected:4,accepted:4,compared:4};
  const totals={gestures:5};
  const data={proposed:2,compared:2,marked:1,ambiguous:1,recovered:1,overturned:1};
  const read=x=>checkedPartial({unitChecks,totals,partialUnits:{...data,...x}});
  assert.deepEqual(read({source:'unused'}),data);
  assert.equal(checkedPartial({unitChecks,totals}),undefined);
  assert.throws(()=>checkedPartial({totals,partialUnits:data}));
  for(const changes of [{proposed:5},{compared:5},{recovered:2},{ambiguous:2},{marked:-1},{overturned:0.8}]){
    assert.throws(()=>read(changes));
  }
});

test('balanced rotations count one observation per target at full width and keep learned ranking separate',async()=>{
  const {forecastSizes}=await import('../../scripts/unified/variation-report.mjs');
  const {readFileSync}=await import('node:fs');
  const receipt=JSON.parse(readFileSync('docs/unified/evidence/U337z-verdict.json'));
  const study=forecastSizes(receipt),full=study.native.at(-1);
  assert.equal(full.width,100);
  assert.equal(full.pairs,123);assert.equal(full.newCases,35);
  assert.equal(full.newCovered,7);assert.equal(full.newFirst,1);
  assert.equal(study.right,48);assert.equal(full.first,45);assert.equal(study.baseline,42);
  const change=curve=>forecastSizes({...receipt,curve:{...receipt.curve,...curve}});
  for(const mutation of [{newCases100:701},{newCovered100:2},{newFirst100:200},{pairs5:0}])
    assert.throws(()=>change(mutation));
  assert.equal(change({supported100:2400,newCovered100:0}).ranked,false);
});
