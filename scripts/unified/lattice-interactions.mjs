// Four paired policies measure the new spatial pathways at fixed access to
// the lexicon. The other four repeat the comparison with it withdrawn.
// This file never supplies an action, a prior or a game id to a solver.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {collect,joint} from './factored-results.mjs';
import {verifyArm} from './transfer-score.mjs';
import {digest,evidence,read,save,selected,sum} from './harness.mjs';
import {csv} from './progress-audit.mjs';

const strategy='factoredregisters';
const policy=absent=>strategy+(absent?'without'+absent:'');
const switches=['gridframes','latticebuildcrossingplanregisterplan','glyphslexicon'];
const effects=['rectangular','oblique','signs'];
const law=['projectedLattice','lineContact','orderedResponses'];
export const settings=Array.from({length:8},(_,i)=>
  policy([2,0,1].map(k=>i&(1<<k)?'':switches[k]).join('')));
const contact=['crossingplanregisterplan','registerplan','crossingplan',''].map(policy);

function verify(series,names){
  assert.deepEqual(series.map(a=>a.manifest.policy),names.map(t=>'counted-'+t));
  const m=series[0].manifest;
  return series.map(arm=>{
    for(const key of ['fingerprint','source','node','view'])assert.equal(m[key],arm.manifest[key]);
    return verifyArm(arm);
  });
}
function similar(rows){
  const t=rows[0];
  assert(t.memoryDigest&&t.opening);
  for(const r of rows)for(const k of ['code','levels','seed','opening','memoryDigest'])
    assert.equal(t[k],r[k],k+' / '+t.code);
}
function first(a,b){
  if(a.physical===b.physical){assert.equal(a.hash,b.hash);return 0}
  for(let i=0;i<Math.min(a.steps.length,b.steps.length);i++){
    const x=a.steps[i],y=b.steps[i];
    if(x.action!==y.action||x.point?.x!==y.point?.x||x.point?.y!==y.point?.y)return i+1;
    assert.equal(x.after,y.after);
  }
  assert.notEqual(a.steps.length,b.steps.length);
  return Math.min(a.steps.length,b.steps.length)+1;
}
const summary=arms=>arms.map(({manifest:{policy},summary:{finished,won,gestures,undo,reset,cpuUs}})=>
  ({policy,finished,won,gestures,undo,reset,cpuUs}));
export function interaction(values){
  const [base,a,b,both]=values;
  return both-a-b+base;
}
export function outcome([base,a,b,both]){
  if(both<Math.max(a,b))return 'interference';
  if(both>Math.max(a,b)&&interaction([base,a,b,both])>0)return 'synergy';
  if(a===both&&b===both&&both>base)return 'redundant';
  if(a>base&&b>base&&both>Math.max(a,b))return 'complementary';
  if(a===base&&b===base&&both===base)return 'unchanged';
  if(a===base&&b===both||b===base&&a===both)return 'independent';
  return 'other';
}
function pairs(rows,specs){
  const output={};
  for(const [name,indexes]of Object.entries(specs)){
    const entries=rows.map(t=>{
      const v=indexes.map(i=>t.values[i]),wins=v.map(k=>Number(k===t.levels));
      const cost=indexes.map(i=>t.gestures[i]);
      return {code:t.code,v,levels:interaction(v),wins:interaction(wins),actions:interaction(cost),
        contribution:outcome(v),both:wins[3]===1&&wins.slice(0,3).every(z=>!z)};
    });
    const listed=entries.filter(t=>t.contribution!=='unchanged'||t.wins||t.levels);
    const positive=entries.filter(t=>t.levels>0),negative=entries.filter(t=>t.levels<0);
    output[name]={indexes,won:sum(entries,t=>t.levels),finished:sum(entries,t=>t.wins),
      positive:sum(positive,t=>t.levels),negative:sum(negative,t=>t.levels),
      actions:sum(entries,t=>t.actions),joint:entries.filter(t=>t.both).map(t=>t.code),listed};
  }
  return output;
}
function delta(rows,from,to){
  const select=f=>rows.filter(t=>f(t.values[from],t.values[to],t)).map(t=>t.code);
  return {from,to,higher:select((a,b)=>b>a),lower:select((a,b)=>a>b),
    completed:select((a,b,t)=>b>a&&b===t.levels),lost:select((a,b,t)=>a>b&&a===t.levels),
    changed:select((a,b,t)=>t.hashes[from]!==t.hashes[to]),
    extraCost:select((a,b,t)=>a===b&&t.gestures[to]>t.gestures[from]),
    levels:sum(rows,t=>t.values[to]-t.values[from]),actions:sum(rows,t=>t.gestures[to]-t.gestures[from])};
}
function observations(r){
  return Object.fromEntries(law.map(k=>{
    const active=r.intents.flatMap((intent,i)=>intent.inference?.law===k?[{intent,i}]:[]);
    return [k,{chosen:active.length,confirmed:active.filter(t=>t.intent.response?.ok).length,
      credited:active.filter(t=>r.reached.includes(t.i+1)).length}];
  }));
}
function paired(rows){
  similar(rows);
  const {code,levels}=rows[0];
  return {code,levels,values:rows.map(r=>r.won),gestures:rows.map(r=>r.steps.length),
    hashes:rows.map(r=>r.physical)};
}
export function analyse(arms,subtraction=false){
  const names=subtraction?contact:settings,indices=verify(arms,names);
  const rows=selected.all.map(code=>{
    const tests=indices.map(m=>m.get(code)),t=tests.at(-1);
    const results=paired(tests),used=observations(t);
    if(subtraction)return {...results,used};
    for(const [i,u]of tests.entries()){
      const audit=u.learning.gridAudit;
      assert.equal(audit.withhold,!(i&1));
      if(!(i&1))assert.equal(audit.returned,0);
      if(!(i&2))assert(!u.intents.some(x=>law.includes(x.inference?.law)));
    }
    const signChanges=[0,1,2,3].map(i=>first(tests[i],tests[i+4]));
    const required=effects.filter((e,i)=>tests[7-(1<<i)].won<t.won);
    return {...results,used,first:first(tests[4],t),returned:t.learning.gridAudit.returned,
      firstRectangle:first(tests[6],t),firstOblique:first(tests[5],t),
      firstSigns:signChanges[3],signChanges,required};
  });
  const main=subtraction?{contacts:delta(rows,2,3),registers:delta(rows,1,3),both:delta(rows,0,3)}:
    {space:delta(rows,4,7),rectangular:delta(rows,6,7),oblique:delta(rows,5,7),signs:delta(rows,3,7),
      isolatedRectangle:delta(rows,4,5),isolatedOblique:delta(rows,4,6),spaceWithoutSigns:delta(rows,0,3)};
  const comparisons=subtraction?{contactsRegisters:[0,1,2,3]}:{
    rectangleOblique:[4,5,6,7],rectangleObliqueNoSigns:[0,1,2,3],
    signsOblique:[1,5,3,7],signsObliqueNoRectangle:[0,4,2,6],
    signsRectangle:[2,6,3,7],signsRectangleNoOblique:[0,4,1,5],
    signsSpace:[0,4,3,7]};
  const active=Object.fromEntries(law.map(k=>[k,rows.filter(t=>t.used[k].chosen).map(t=>t.code)]));
  return {version:arms.at(-1).manifest,proof:digest(arms),summary:summary(arms),main,active,
    comparisons:pairs(rows,comparisons),rows};
}
function table({rows}){
  return csv({rows:rows.map(t=>({
    code:t.code,levels:t.levels,withoutSpace:t.values[4],rectangleOnly:t.values[5],obliqueOnly:t.values[6],
    withSpace:t.values[7],gain:t.values[7]-t.values[4],firstChange:t.first,firstRectangle:t.firstRectangle,
    firstOblique:t.firstOblique,withoutSigns:t.values[3],firstSigns:t.firstSigns,
    withoutAll:t.values[0],rectangleNoSigns:t.values[1],obliqueNoSigns:t.values[2],
    gesturesWithoutSpace:t.gestures[4],gesturesWithSpace:t.gestures[7],
    rectangularFits:t.returned,projected:t.used.projectedLattice.chosen,
    lineContact:t.used.lineContact.chosen,orderedResponses:t.used.orderedResponses.chosen,
    contribution:t.required.join('+')||'-',interaction:interaction(t.values.slice(4))
  }))});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [op,suite,dir]=process.argv.slice(2);
  assert(['--write','--check'].includes(op)&&['cube','contact'].includes(suite));
  const subtraction=suite==='contact',target=evidence+'U203p-'+suite;
  const batch=target+'.json.gz',audit=target+'.json';
  const arms=op==='--write'?(subtraction?contact:settings).map(name=>
    joint([collect(join(dir,'U203p-'+name+'-native','native','counted-'+name))]).arms[0]):read(batch).arms;
  const report=analyse(arms,subtraction);
  if(op==='--write'){
    save(batch,{arms});
    save(audit,report);
    if(!subtraction)writeFileSync(target+'.csv',table(report));
  }else{
    assert.equal(digest(report),digest(read(audit)));
    if(!subtraction)assert.equal(table(report),readFileSync(target+'.csv','utf8').replaceAll('\r\n','\n'));
  }
  console.log(report.main,report.active);
  for(const [k,t]of Object.entries(report.comparisons))console.log(k,t.won,t.finished,t.positive,t.negative,t.joint);
}

// Fixed-version intervention helpers also used to test implicit alignment.
export {verify,similar,first,summary,pairs,delta,paired};
