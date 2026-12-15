import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { predict } from '../../../../src/sic/algebra/conditions.ts';
import { locateDisplays, observeLinks, portSignature, reading, fieldState } from '../../../../src/sic/linked-displays.ts';
import { episodes } from '../../../../src/sic/algebra/episodes.ts';
import { projectTransition } from '../../../../src/sic/algebra/transition.ts';
import { contactFields } from '../../../../src/sic/algebra/contact-fields.ts';
import { linkContext, temporalFields } from '../../../../src/sic/algebra/context.ts';
import { forecast, stamp, budget } from '../03/forecast.mjs';

const read = path => readFileSync(new URL(path,import.meta.url));
const runs = JSON.parse(gunzipSync(read('../../sic-raisonnement-symbolique/rs10l/temoins.json.gz')));
const protocol = JSON.parse(read('protocol.json'));
assert.equal(budget.pairs,protocol.maxPairs);
const views = Object.entries(protocol.arms);
const perView = fn => Object.fromEntries(views.map(([name,keys])=>[name,fn(name,keys)]));
const scores = () => ({right:0,wrong:0,abstain:0});
const results = [];
const recoveries = [];
const exceptions=process.argv.includes('--exceptions');
const selection=(exceptions || process.argv.includes('--applicability')) &&
  (await import('../07b/clicks.mjs')).clicks(protocol.development,
    exceptions && (await import('../07c/clicks.mjs')).competition());
const order=selection ? [...protocol.development,...protocol.comparison] : [...runs.keys()];
for (const trace of order) {
  const run=runs[trace];
  const histories = perView(()=>[]), past = [];
  let layout, entry;
  for (const [i,t] of run.tickets.entries()) {
    const before = stamp(t.ref), frame = run.frames[i], {x,y} = t.click;
    assert.ok(t.ref.endsWith(':frame:' + await publicFrameHash(frame)));
    if (i) assert.equal(run.tickets[i-1].after,t.ref);
    if (!i || run.tickets[i-1].level !== t.level) {
      layout = locateDisplays(frame);
      entry = before.revision;
    }
    const query = {scope:t.ref.split(':revision:')[0],asOf:before.revision,command:t.action,role:'acquired'};
    const scene = observeLinks(frame,layout), control = [x,y].join(',');
    const link = linkContext(scene.links,control);
    const identity = link?.identity ?? {};
    const time = temporalFields(episodes(past),{...query,entry},identity);
    const states = fieldState(frame,layout);
    const measures = {
      ...contactFields(frame,[x,y]), ...time.values,
      shared:link?.shared, mark:portSignature(frame,layout,control),
      display:reading(frame,layout)!==null,
      distinctFields:states.includes(-1) ? undefined : new Set(states).size,
    };
    const features = perView((_,keys)=>Object.fromEntries(keys.filter(k=>measures[k]!=null).map(k=>[k,measures[k]])));
    const predictions = perView(name=>forecast(histories[name],query,features[name]));
    // Exploratory retry, specified after the four frozen comparisons.
    const {local,time:temporal} = predictions;
    const retry = local.fit.status==='complete' && local.fit.models.length===0;
    const proof = {};
    if (retry && temporal.value.status==='common') {
      for (const a of temporal.value.answers) for (const key of a.keys) {
        const masked = {...features.time};
        delete masked[key];
        const verdict = predict(temporal.fit.models,masked);
        assert.equal(verdict.status,'unknown');
        proof[key] = {value:features.time[key], prior:time.sources[key], learnedFrom:a.sources,
          without:verdict.status};
      }
    }

    const review=selection && selection.prepare(trace,query.asOf,measures,predictions);
    // No return, next image or terminal flag is read before all four forecasts.
    const feedback = run.returns[i];
    assert.equal(feedback.at,t.ref);
    const truth = feedback.review?.acquired, after = stamp(t.after);
    if (feedback.status==='credit') after.state='WIN';
    const p = projectTransition({before,after,command:{action_ref:t.action,data:t.click}},
      {role:query.role,before:identity,outcome:truth});
    if (p.status==='boundary') continue;
    assert.equal(p.status,'observed');
    past.push(p.trial);
    for (const [name] of views) histories[name].push({...p.trial,before:features[name]});
    if (typeof truth !== 'boolean') continue;
    if(review)review(truth);
    const diagnostics = perView(name=>{
      const {fit,value,direct} = predictions[name];
      return {guess:value.outcome,direct,conflict:fit.status==='complete' && !fit.models.length,
        keys:fit.models?.map(m=>m.keys),pairs:fit.examined??0,nodes:fit.visited??0};
    });
    if (trace===2 && [24,26].includes(query.asOf)) {
      assert.equal(t.level,6);
      assert.equal(link.shared,query.asOf===24);
      assert.equal(time.values.linkChanged,query.asOf===26);
    }
    if (retry && temporal.value.status==='common')
      recoveries.push({trace,asOf:query.asOf,truth,forecast:temporal.value.outcome,proof});
    results.push({trace,asOf:query.asOf,truth,diagnostics});
  }
}

function report(rows) {
  return perView(name=>{
    const score = scores(), direct = scores();
    let conflicts=0, regained=0, gained=0, lost=0, pairs=0, nodes=0;
    for(const {diagnostics,truth} of rows) {
      const d=diagnostics[name], local=diagnostics.local;
      const grade=v=>v===undefined?'abstain':v===truth?'right':'wrong';
      score[grade(d.guess)]++;
      direct[grade(d.direct)]++;
      if (d.conflict) conflicts++;
      if (local.conflict && d.guess===truth) regained++;
      if (local.guess!==truth && d.guess===truth) gained++;
      if (local.guess===truth && d.guess!==truth) lost++;
      pairs+=d.pairs;
      nodes+=d.nodes;
    }
    return {score,direct,conflicts,regained,gained,lost,pairs,nodes};
  });
}
const total = report(results);
assert.deepEqual(total.local.score,{right:19,wrong:5,abstain:108});
assert.equal(total.local.conflicts,9);
assert.equal(results.length,132);
const exploratory = {score:scores(),retries:0,extraPairs:0,extraNodes:0,peakPairs:0,peakNodes:0};
for (const {diagnostics:{local,time},truth} of results) {
  const {guess} = local.conflict ? time : local;
  exploratory.score[guess===undefined?'abstain':guess===truth?'right':'wrong']++;
  if (local.conflict) {
    exploratory.retries++;
    exploratory.extraPairs+=time.pairs;
    exploratory.extraNodes+=time.nodes;
  }
  exploratory.peakPairs=Math.max(exploratory.peakPairs,local.pairs+(local.conflict?time.pairs:0));
  exploratory.peakNodes=Math.max(exploratory.peakNodes,local.nodes+(local.conflict?time.nodes:0));
}
assert.ok(exploratory.peakPairs<=budget.pairs && exploratory.peakNodes<=budget.nodes);
assert.deepEqual(exploratory.score,{right:22,wrong:5,abstain:105});
const part = ids=>report(results.filter(r=>ids.includes(r.trace)));
if(selection)selection.report();
else console.log(JSON.stringify({
  total, development:part(protocol.development), comparison:part(protocol.comparison),
  exploratory, recoveries,
  conflicts:results.filter(r=>r.diagnostics.local.conflict).map(({trace,asOf,truth,diagnostics:d})=>({
    trace,asOf,truth,views:perView(name=>({forecast:d[name].guess??null,keys:d[name].keys}))
  }))
},null,2));
