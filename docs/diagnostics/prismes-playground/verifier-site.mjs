// Vérification hors moteur des relevés publiés et du préfixe commun.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const load = name => JSON.parse(readFileSync(new URL(name + '.json', import.meta.url), 'utf8'));
const digest = x => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const manual = load('site-manuel');
const { run, timeline: t, version, main } = load('site-sic');
const { events } = load('sic-integration');
assert.deepEqual([manual.site,manual.github],[version,main]);
assert.deepEqual(manual.actions.map(a=>a.levelAfter),[1,1,1,2]);
assert.deepEqual(manual.indicatorChecks.map(a=>[a.point,a.visibleChanges,a.levelAfter]),
  [12,20,28,36,44,52].map(x=>[[x,3],0,2]));
assert.deepEqual(run.initial,[1,0,0,0]);
assert.deepEqual(run.checks.at(-1).slice(1),[2,494,1,494]);
assert.equal(run.end.levels.reduce((n,x)=>n+x.actions,0),run.end.actions);
assert.equal(run.end.levels.filter(l=>l.status==='Completed').length,run.end.levelsSolved);
assert.match(run.end.status,/level_active_time_budget/);
assert.equal(digest(t.points),t.projectionSha256);
const values=t.points.join('').match(/../g);
assert.equal(values.length,t.rows);
assert.equal(t.rows,run.end.actions);
const plans=values.map(pair=>{
  if (pair==='..'||pair==='??') return null;
  const xy=Array.from(pair,c=>t.alphabet.indexOf(c));
  assert.ok(xy.every(n=>n>=0&&n<64));
  return xy;
});
const first=plans.slice(0,25);
assert.equal(digest(first),t.pointsFirst25Sha256);
assert.deepEqual(first,plans.slice(34,59));
assert.deepEqual(first,events.slice(0,25).map(e=>e.action));
assert.equal(t.planWhyA1through25,t.planWhyA35through59);
for (const n of [25,31,34,35,56,58,59,70,123,124,131]) assert.deepEqual(plans[n-1],events[n-1].action);
const noPixel=values.filter(p=>p==='..').length;
const noWhy=values.filter(p=>p==='??').length;
const explicit=plans.filter(Boolean).length;
assert.deepEqual([explicit,noPixel,noWhy],[254,199,41]);
console.log({version,main,actions:t.rows,explicit,noPixel,noWhy,stop:run.end.stopCondition});
