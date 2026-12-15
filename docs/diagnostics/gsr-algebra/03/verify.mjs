// Offline only. A forecast can see the pre-click raster and completed past trials.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { equal } from '../../../../src/logos-engine/kernel.ts';
import { episodes } from '../../../../src/sic/algebra/episodes.ts';
import { projectTransition } from '../../../../src/sic/algebra/transition.ts';
import { induce, predict } from '../../../../src/sic/algebra/conditions.ts';
import { contactFields } from '../../../../src/sic/algebra/contact-fields.ts';

const read = path => readFileSync(new URL(path,import.meta.url));
const {click,limits} = JSON.parse(read('../../../../tests/fixtures/gsr-algebra/protocol.json'));
const budget = {...limits,nodes:limits.assignmentNodes,pairs:28};
const domain = {scope:'click/1',role:'cell',command:'ACTION6'};
function forecast(history, query, before) {
  const memory = episodes(history);
  const past = memory(query).trials.filter(t=>t.outcome !== undefined);
  const fit = induce(memory,query,budget);
  // Same warm-up and observations. The direct lookup memorizes the whole context.
  const same = past.filter(t=>equal(t.before,before));
  const direct = past.length>=2 && same.length && same.every(t=>t.outcome===same[0].outcome)
    ? same[0].outcome : undefined;
  const value = fit.status==='complete' ? predict(fit.models,before) : {status:'incomplete'};
  return {fit,value,direct,lookups:past.length};
}

const table = [];
const history = [];
for (const [i,x] of click.x.entries()) {
  const before = {color:click.initial,x,neighbor:click.neighbor[i]};
  const {value,direct} = forecast(history,{...domain,asOf:i},before);
  const outcome = click.result[i];
  history.push({...domain,before,revision:i+1,source:'trial/'+(i+1),outcome});
  table.push([value.outcome ?? null,direct ?? null,outcome]);
}
assert.deepEqual(table.map(t=>t[0]),[null,null,null,4,3,3,4,4]);

// An independent fixture supplies a raster. Only the fixture and its scoring
// function know the orientation, the palette and the law.
function scene(rotation,signal,noise,at) {
  const rows = Array.from({length:12},()=>Array(12).fill(0));
  const [x,y] = at;
  rows[y][x] = 1;
  const mask = [[1,0],[0,1],[-1,0],[0,-1]];
  const colors = [signal,noise&1,noise>>1,(noise&1)^(noise>>1)];
  for (const [i,bit] of colors.entries()) {
    const [dx,dy] = mask[(rotation+i)%4];
    rows[y+dy][x+dx] = 2 + ((2*i + bit + rotation)%8);
  }
  return {rows,at};
}
function returned(rotation,signal) {
  return 1 + ((rotation*3 + signal + 2)%9);
}
function effect(r,{rows,at:[x,y]}) {
  const [dx,dy] = [[1,0],[0,1],[-1,0],[0,-1]][r];
  const pixel = rows[y+dy][x+dx];
  const bit = [0,1].find(b=>2+((b+r)%8)===pixel);
  assert.notEqual(bit,undefined);
  return returned(r,bit);
}
const observe = s => contactFields(s.rows,s.at);
const scenes = [];
for (let r=0;r<4;r++) {
  const prefix = [];
  for (const [i,bit] of [0,0,1,1,0,0,1,1].entries()) {
    const sample = scene(r,bit,(i&1)+2*(i>>2),[2+(i%4),2+(i>>2)]);
    prefix.push({...domain,revision:i+1,source:'frame/'+i,before:observe(sample),outcome:effect(r,sample)});
  }
  const query = {...domain,asOf:8};
  const fit = induce(episodes(prefix),query,budget);
  assert.equal(fit.status,'complete');
  assert.equal(fit.models.length,1);
  const options = [scene(r,0,1,[8,8]),scene(r,1,2,[3,8])];
  // Disturb an irrelevant contact in both options, never the learned one.
  for (const s of options) {
    const [x,y] = s.at;
    const [dx,dy] = [[0,1],[-1,0],[0,-1],[1,0]][r];
    s.rows[y+dy][x+dx] = 14;
  }
  const board = options[0].rows;
  options[1].rows.forEach((line,y)=>line.forEach((pixel,x)=>{ if (pixel) board[y][x]=pixel; }));
  options[1].rows = board;
  if (r%2) options.reverse();
  const candidates = options.map(observe);
  const predictions = candidates.map(b=>forecast(prefix,query,b));
  const goal = returned(r,1);
  const choose = values => values.flatMap((v,i)=>v===goal?[i]:[]);
  const choice = choose(predictions.map(p=>p.value.outcome));
  assert.equal(choice.length,1);
  const selected = choice[0];
  assert.deepEqual(choose(predictions.map(p=>p.direct)),[]);
  const decisive = predictions[selected].value.answers[0].sources;
  const cut = prefix.filter(t=>!decisive.includes(t.source));
  const without = choose(candidates.map(b=>forecast(cut,query,b).value.outcome));
  assert.deepEqual(without,[]);
  const verified = predictions.map((p,i)=>p.value.outcome===effect(r,options[i]));
  assert.deepEqual(verified,[true,true]);
  assert.equal(effect(r,options[selected]),goal);
  const [first,second] = options.map(s=>s.at);
  const [dx,dy] = fit.models[0].keys[0].split(',').map(Number);
  const swap = (p,q) => {
    const a = board[p[1]+dy], b = board[q[1]+dy];
    [a[p[0]+dx],b[q[0]+dx]] = [b[q[0]+dx],a[p[0]+dx]];
  };
  swap(first,second);
  const reversed = choose(options.map(s=>predict(fit.models,observe(s)).outcome));
  assert.deepEqual(reversed,[1-selected]);
  assert.equal(effect(r,options[reversed[0]]),goal);
  const {rows,at:[x,y]} = options[selected];
  rows[y+dy][x+dx] = -1;
  assert.equal(predict(fit.models,observe(options[selected])).status,'unknown');
  scenes.push({r,keys:fit.models[0].keys,choice,without,reversed,verified});
}

// PRSM: predict the actual reading verdict, not the next color or the credit.
const runs = JSON.parse(gunzipSync(read('../../sic-raisonnement-symbolique/rs10l/temoins.json.gz')));
function stamp(ref) {
  const [,epoch,rev] = ref.match(/:epoch:(\d+):revision:(\d+):frame:/);
  return {observation_ref:ref,level_epoch:+epoch,revision:+rev,levels_completed:+epoch-1,state:'IN_PROGRESS'};
}
const score = (prediction,truth) => prediction===undefined?'abstain':prediction===truth?'right':'wrong';
const totals = {additional:0, afterConflict:0, answeredAfterConflict:0, unrepresentable:0, identicalInputs:0};
let example;
for (const run of runs) {
  const prior = [];
  for (const [i,t] of run.tickets.entries()) {
    const before = stamp(t.ref), frame = run.frames[i], {x,y} = t.click;
    assert.ok(t.ref.endsWith(':frame:' + await publicFrameHash(frame)));
    const query = {scope:t.ref.split(':revision:')[0],asOf:before.revision,command:t.action,role:'acquired'};
    const features = contactFields(frame,[x,y]);
    const {fit,value,direct,lookups} = forecast(prior,query,features);
    const feedback = run.returns[i];
    assert.equal(feedback.at,t.ref);
    const truth = feedback.review?.acquired;
    const after = stamp(t.after);
    if (feedback.status==='credit') after.state='WIN';
    const p = projectTransition({before,after,command:{action_ref:t.action,data:t.click}},
      {role:query.role,before:features,outcome:truth});
    if (p.status==='boundary') continue;
    assert.equal(p.status,'observed');
    prior.push(p.trial);
    if (typeof truth!=='boolean') continue;
    if (fit.conflicts?.length) {
      totals.afterConflict++;
      if (value.outcome!==undefined) totals.answeredAfterConflict++;
      if (!fit.models.length) {
        totals.unrepresentable++;
        const pair = fit.conflicts.map(ids=>ids.map(id=>prior.find(t=>t.source===id)))
          .find(([a,b])=>equal(a.before,b.before));
        if (pair) {
          totals.identicalInputs++;
          example ??= {trace:runs.indexOf(run),cutoff:query.asOf,measurements:pair[0].before,
            returns:pair.map(t=>[t.revision,t.outcome])};
        }
      }
    }
    for (const [name,v] of [['induced',value.outcome],['direct',direct]]) {
      const key = name+'_'+score(v,truth);
      totals[key] = (totals[key]??0)+1;
    }
    if (value.outcome!==undefined && direct===undefined) totals.additional = (totals.additional??0)+1;
    totals.pairs = (totals.pairs??0)+(fit.examined??0);
    totals.nodes = (totals.nodes??0)+(fit.visited??0);
    totals.directRows = (totals.directRows??0)+lookups;
  }
}
assert.equal(totals.induced_right + totals.induced_wrong + totals.induced_abstain,132);
assert.equal(totals.direct_right + totals.direct_wrong + totals.direct_abstain,132);
console.log(JSON.stringify({table,scenes,PRSM:totals,example},null,2));
