// Native development only. The examiner consumes a fixed A+B extract.
// Preserve the public serialisation, amounts, validation and replay rules.
// No lookup in a full evaluation manifest or in any other population.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, renameSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { gzipSync, gunzipSync } from 'node:zlib';

export const lab = 'docs/diagnostics/gsr-algebra/cooperation/integration/';
export const evidence = 'docs/unified/evidence/';
export const digest = x => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const plain = f => JSON.parse(f.endsWith('.gz') ? gunzipSync(readFileSync(f)) : readFileSync(f,'utf8'));
export const save = (file,data) => {
  mkdirSync(dirname(file),{recursive:true});
  const text = JSON.stringify(data)+'\n';
  const tmp = file + '.' + process.pid + '.tmp';
  writeFileSync(tmp,file.endsWith('.gz') ? gzipSync(text,{level:9}) : text);
  renameSync(tmp,file);
};
export const sum = (a,f=x=>x) => a.reduce((s,x)=>s+f(x),0);
const allowed=plain(evidence+'U926b-allowances.json');
assert.equal(digest(allowed),'366e424234bf93b7af5601aac8a0ed983e257d780c3fd70183065e5e7e4ef415');
assert.deepEqual([allowed.length,sum(allowed,x=>x.levels)],[40,270]);
for(const x of allowed){
  assert(x.budgets.length===x.levels&&x.budgets.every(n=>Number.isSafeInteger(n)&&n>0));
  Object.freeze(x.budgets);Object.freeze(x);
}
export const game=new Map(allowed.map(x=>[x.code,x]));
const witnesses=game;
export const reference=game,baseline=Object.freeze(allowed);
export const registry=Object.freeze(allowed.map(({code,levels,fold,population})=>Object.freeze({
  code,levels,fold,population,rights:'development-native',exposed:true
})));
assert.equal(game.size,40);
assert.equal(registry.filter(x=>x.population==='A').length,10);
assert.equal(registry.filter(x=>x.population==='B').length,30);
export function openCode(code){
  const entry=registry.find(x=>x.code===code);
  assert(entry,'Development registry only');return entry;
}
// Only the historical pilot may receive its ordinary compiled priors.
// Each packet is verified against the historical receipt before use.
const teaching=new Set((
  'U61-role-priors U62-operations U64-conditions U68-sites U72-purposes U73-precedence U75-delivery U77-rewrite '+
  'U81-recurrence U83-analogy U86-invariance U88-dyads U89-passages U90-contrasts U91-relations U99-judges '+
  'U102-normalized U104-weights U105-scopes U106-credence U108-orientation U109-selection U115-selection U116-selection U120-identity '+
  'U138-inferences U139-inferences U141-inferences U142-inferences U161-inferences U225c-control U350a-learning U447a-weights'
).split(' ').map(stem=>evidence+stem+'.json.gz'));
export const consulted=new Set();
export function read(name){
  const f=name.replaceAll('\\','/');
  if(teaching.has(f))consulted.add(f);
  else if(!/^docs\/unified\/instruction\/[a-z-]+\.json$/.test(f)){
    const row=/^\.\.\/u-lab\/(?:U926-relay|U928-interruption|U929-initiation)\/[a-z]+\/([A-Z0-9]+)\.json\.gz$/.exec(f);
    assert(row,'Unavailable input '+f);
    openCode(row[1]);
  }
  return plain(name);
}
export const selected=Object.freeze({});
export function capture(){throw Error('No general collection in the development host')}
export function check(row) {
  const g = game.get(row.code);
  assert(g,'Unknown game in evaluation');
  assert.equal(row.levels,g.levels);
  assert.equal(row.seed,witnesses.get(row.code).seed);
  if (row.view==='native') assert.equal(row.opening,reference.get(row.code).opening);
  assert.equal(row.finished,row.won===g.levels);
  assert.equal(row.state==='WIN',row.finished);
  assert.equal(row.steps.length,sum(row.cost));
  assert.equal(row.hash,digest(row.steps));
  assert.equal(row.cost.length,Math.min(row.won+1,g.levels));
  let i=0;
  for (const [k,n] of row.cost.entries()) {
    assert(Number.isSafeInteger(n)&&n>=0&&n<=g.budgets[k]);
    if (k<row.won) assert(n>0);
    for(let j=0;j<n;j++){
      const action=row.steps[i++];
      assert.equal(action.level,k+1);
      assert(Number.isSafeInteger(action.action)||
        (/(^|-)(modeling|remedial|factored[a-z]*)$/.test(row.policy)&&['undo','reset'].includes(action.action)));
      assert.equal(action.action===6,!!action.point);
      if(action.point)assert([action.point.x,action.point.y].every(x=>Number.isInteger(x)&&x>=0&&x<64));
      assert.match(action.after,/^[0-9a-f]{64}$/);
    }
  }
  return row;
}
export function matchSet(rows,list) {
  assert.deepEqual(rows.map(r=>r.code).sort(),list.slice().sort());
  assert.equal(new Set(list).size,list.length);
  return rows;
}
export function totals(rows) {
  return {games:rows.length,finished:sum(rows,g=>+g.finished),won:sum(rows,g=>g.won),
    levels:sum(rows,g=>g.levels),gestures:sum(rows,g=>g.steps.length),
    ...(rows.every(r=>Number.isFinite(r.ms))?{cumulativeMs:sum(rows,g=>g.ms)}:{})};
}
export {unavailable as compare,unavailable as factorial};

// Some legacy libraries statically import tools for generating priors.
// No donor records or extra cohorts are available to this experiment.
export const successes=Object.freeze(registry.map(x=>x.code));
const unavailable=()=>{throw Error('Outside the development interface')};
export const mentors=new Proxy({},{get:unavailable});
export {unavailable as recordAt,unavailable as decode,unavailable as inspect,unavailable as replay,unavailable as learn};

export const cohort=registry.filter(x=>x.population==='A').map(x=>x.code).sort();
export {unavailable as pairing,unavailable as assessCouplings};
import {checkRules} from '../../../src/gsa/factors/conditions.mjs';
// Public packet reader of teach-conditions, independent of fitting.
export const location=evidence+'U64-conditions.json.gz';
let cached;
export function conditionsFor(c,control){
  openCode(c);
  cached??=read(location);
  const [fold,...more]=cached.folds.filter(f=>f.test.includes(c));
  assert(!more.length&&!fold.donors.includes(c)&&digest(fold.rules)===fold.hash);
  if(control){
    assert(['selected','blind','broad'].includes(control)&&!fold.controls.exposure.includes(c));
    return checkRules(fold.controls[control]);
  }
  return checkRules(fold.rules);
}
