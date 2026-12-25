// Offline only. The evaluation parent owns identities, budgets, projections
// and the comparison arms. No decision module imports this file.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, renameSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { gzipSync, gunzipSync } from 'node:zlib';

export const lab = 'docs/diagnostics/gsr-algebra/cooperation/integration/';
export const evidence = 'docs/unified/evidence/';
export const digest = x => createHash('sha256').update(JSON.stringify(x)).digest('hex');
export const read = f => JSON.parse(f.endsWith('.gz') ? gunzipSync(readFileSync(f)) : readFileSync(f,'utf8'));
export const save = (file,data) => {
  mkdirSync(dirname(file),{recursive:true});
  const text = JSON.stringify(data)+'\n';
  const tmp = file + '.' + process.pid + '.tmp';
  writeFileSync(tmp,file.endsWith('.gz') ? gzipSync(text,{level:9}) : text);
  renameSync(tmp,file);
};
export const sum = (a,f=x=>x) => a.reduce((s,x)=>s+f(x),0);
export const panel = read(lab+'AN741-panel.json');
export const game = new Map(panel.map(x=>[x.code,x]));
export const joint = read(lab+'AN753-SYNC-HID13.json.gz');
export const reference = new Map(joint.games.map(g=>[g.code,g]));
const witnesses = new Map(joint.witnesses.map(g=>[g.code,g.joint]));
export const initial = read(lab+'AN753-SYNC-HID13.json');
const added = initial.interactions;
export const selected = {
  all: panel.map(g=>g.code),
  composition:initial.comparison.composition.gained,
  revision:added.usedRevisions,
  transformed:[...initial.comparison.composition.gained,...added.usedRevisions],
  intersection:added.usedComposition.filter(c=>added.usedRevisions.includes(c)),
  active:added.usedComposition,
  partial:joint.games.filter(g=>g.won>0&&!g.complete).map(g=>g.code),
  unopened:joint.games.filter(g=>!g.won).map(g=>g.code),
  unfinished:joint.games.filter(g=>!g.complete).map(g=>g.code),
  probe:joint.games.filter(g=>g.simulations?.some(v=>v.hypothesis==='change-view')).map(g=>g.code),
  observed:read(lab+'AN753-SYNC-HID13-feedback.json').changes.map(g=>g.code),
};
assert.deepEqual([game.size,reference.size,witnesses.size,sum(panel,g=>g.levels)],[138,138,138,931]);
assert.deepEqual([selected.composition.length,selected.revision.length,new Set(selected.transformed).size],[10,12,22]);
assert.equal(sum(selected.transformed,x=>game.get(x).levels),149);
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
export function capture(r,view,policy) {
  const g=game.get(r.code), s=r.summary;
  assert.equal(s.mode,'gsa-only');
  assert.equal(s.authority,0);
  assert.equal(s.code,'anonymous');
  assert.equal(s.parallelWorkers,1);
  assert.equal(s.actions,r.steps.length);
  assert.equal(s.actions,sum(Object.values(r.methods)));
  assert.equal(s.actions,sum(Object.values(r.feedback)));
  for(const p of ['levels','fold','group','budgets'])assert.deepEqual(r[p],g[p]);
  const cost=s.levelStats.map((l,i)=>{
    assert.equal(l.level,i+1);
    assert.equal(l.won,i<s.levels);
    assert.equal(l.budget.actions,g.budgets[i]);
    return l.actions;
  });
  return check({
    code:r.code, levels:r.levels, view, policy, seed:r.seed, opening:r.opening,
    state:r.state, finished:r.state==='WIN', won:s.levels, reason:s.reason,
    cost, steps:r.steps, hash:digest(r.steps), methods:r.methods, feedback:r.feedback,
    revisions:digest(r.revisions??[]), simulations:digest(r.simulations??[]),
    ms:r.ended-r.started, decisionAndReturnMs:sum(s.levelStats,l=>l.ms),
  });
}
export const baseline=joint.games.map(g=>check({
  code:g.code, levels:g.levels, view:'native', policy:'legacy', seed:witnesses.get(g.code).seed,
  opening:g.opening, state:g.state, finished:g.complete, won:g.won, reason:g.reason,
  cost:g.native, steps:g.controls, hash:g.hash, methods:g.methods,
  revisions:witnesses.get(g.code).revision, simulations:witnesses.get(g.code).composition
}));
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
export function compare(before,after) {
  matchSet(after,before.map(g=>g.code));
  const changes=[],gains=[],losses=[],newWins=[],lostWins=[],paths=[];
  let common=0,from=0,to=0,shorter=0,longer=0;
  for (const a of before) {
    const b=after.find(g=>g.code===a.code);
    for(const k of ['levels','view','seed','opening'])assert.equal(a[k],b[k],a.code+'/'+k);
    if(a.hash!==b.hash)paths.push(a.code);
    if(a.won!==b.won||a.steps.length!==b.steps.length)changes.push([a.code,a.won,b.won,a.steps.length,b.steps.length]);
    if(a.won<b.won)gains.push(a.code);
    if(a.won>b.won)losses.push(a.code);
    if(!a.finished&&b.finished)newWins.push(a.code);
    if(a.finished&&!b.finished)lostWins.push(a.code);
    for(let i=0;i<Math.min(a.won,b.won);i++) {
      common++;from+=a.cost[i];to+=b.cost[i];
      shorter+=+(a.cost[i]>b.cost[i]);longer+=+(a.cost[i]<b.cost[i]);
    }
  }
  return {before:totals(before),after:totals(after),gains,losses,newWins,lostWins,
    changedPaths:paths,changes,shared:{common,from,to,shorter,longer}};
}
// A and B are independently withdrawn. Keep the signed interaction per game,
// including the cost of failed attempts. A negative cost interaction saves actions.
export function factorial(z,a,b,ab){
  for(const rows of [a,b,ab])compare(z,rows);
  const values=z.map(({code})=>{
    const runs=[z,a,b,ab].map(rs=>rs.find(r=>r.code===code));
    const diff=f=>f(runs[3])-f(runs[1])-f(runs[2])+f(runs[0]);
    const gain=runs[3].won>Math.max(runs[1].won,runs[2].won);
    return {code,levels:diff(x=>x.won),wins:diff(x=>+x.finished),gestures:diff(x=>x.steps.length),
      aboveBoth:gain,necessary:runs[3].finished&&runs.slice(0,3).every(x=>!x.finished),
      lower:runs[3].won<Math.max(runs[1].won,runs[2].won)};
  });
  const ids=f=>values.filter(f).map(r=>r.code);
  return {jointWins:ids(r=>r.necessary),aboveBoth:ids(r=>r.aboveBoth),belowBest:ids(r=>r.lower),
    effects:values.filter(r=>r.wins||r.levels||r.gestures)};
}
