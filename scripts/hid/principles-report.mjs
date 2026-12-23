// Audit the paired games without loading any solver or generating any action.
// Run from the project root with Node 24, a directory of receipts and an output path.
import {readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const [root,out]=process.argv.slice(2);
const read=f=>JSON.parse(readFileSync(f,'utf8').replace(/^\uFEFF/,''));
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
const catalog=read('docs/diagnostics/gsr-algebra/cooperation/integration/catalog.json');
const previous=read('docs/hid/HID-impact.json').games;
const seven=new Set(['DIM5','DIM6','RSWP','SS16','SS21','SS24','SS25']);
const run=read(join(root,'run.json')),jobs=read(join(root,'jobs.json'));
const revisions={before:'ebe2ff0346f9cdcc971d2fd643c673bd68dbe112',after:'1b532634de7394561c523b981baa73359ae9c90f'};
assert.equal(run.headSha,revisions.after);
assert.equal(run.conclusion,'success');
assert.equal(jobs.length,48);
const times=jobs.flatMap(j=>{
  assert.equal(j.conclusion,'success');
  return [[Date.parse(j.started_at),1],[Date.parse(j.completed_at),-1]];
}).sort(([a,x],[b,y])=>a-b||x-y);
let peak=0,n=0;
for(const [,d] of times) peak=Math.max(peak,n+=d);

function collect(arm) {
  const games=new Map();
  for(let i=0;i<24;i++){
    const dir=join(root,'principles-'+arm+'-'+i);
    const files=readdirSync(dir);
    assert(files.length>0);
    for(const file of files){
      const {receipt:r,sha256}=read(join(dir,file));
      assert.equal(hash(r),sha256);
      assert.equal(r.code+'.json',file);
      assert.equal(r.source,revisions[arm]);
      assert.equal(r.runner,run.headSha);
      assert.equal(r.batch,String(i));
      assert(!games.has(r.code));
      const s=r.summary;
      assert.equal(s.mode,'gsa-only');
      assert.equal(s.code,'anonymous');
      assert.equal(s.parallelWorkers,1);
      assert.equal(s.authority,0);
      assert.equal(s.target,r.levels);
      assert.equal(s.actions,r.steps.length);
      assert.equal(s.actions,sum(Object.values(r.methods),v=>v));
      assert.equal(s.levelStats.length,Math.min(r.levels,s.levels+1));
      assert.equal(r.state==='WIN',s.levels===r.levels);
      let t=0;
      for(const [k,l] of s.levelStats.entries()){
        assert.equal(l.level,k+1);
        assert.equal(l.won,k<s.levels);
        assert.equal(l.budget.actions,r.budgets[k]);
        assert(l.actions<=l.budget.actions);
        for(let j=0;j<l.actions;j++)assert.equal(r.steps[t++].level,k+1);
      }
      assert.equal(t,s.actions);
      assert.equal(new Set(r.principles.map(p=>p.ticket)).size,r.principles.length);
      for(const rule of ['probe-motion','probe-focus','subgoal-local','subgoal-joint'])
        assert.equal(r.methods[rule]??0,r.principles.filter(p=>p.rule===rule).length);
      if(arm==='before') assert.equal(r.principles.length,0);
      games.set(r.code,r);
    }
  }
  assert.equal(games.size,137);
  return games;
}
const before=collect('before'),after=collect('after');
const settings=r=>[r.group,r.levels,r.seed,r.fold,r.budgets,r.opening,r.batch,r.node];
const details=r=>({won:r.summary.levels,steps:r.steps.length,stop:r.summary.reason,
  costs:r.summary.levelStats.map(l=>l.actions),still:r.steps.filter(s=>!s.changed).length,
  playMs:sum(r.summary.levelStats,l=>l.ms),trace:hash(r.steps)});
const games=catalog.map(({code,levels,group})=>{
  const a=before.get(code),b=after.get(code);
  assert.deepEqual([a.levels,a.group],[levels,group]);
  assert.deepEqual(settings(a),settings(b),code);
  const x=details(a),y=details(b);
  const common=Math.min(x.won,y.won);
  const commonSame=a.summary.levelStats.slice(0,common).every((l,k)=>
    l.prefixHash===b.summary.levelStats[k].prefixHash);
  const commonCost=r=>sum(r.costs.slice(0,common),v=>v);
  let i=0;
  while(i<Math.min(x.steps,y.steps)&&hash(a.steps[i])===hash(b.steps[i]))i++;
  const first=i===x.steps&&i===y.steps?null:i+1;
  const uses=b.principles.map(p=>{
    const ticket=Number(p.ticket.split('/')[1]),s=b.steps[ticket-1];
    assert(s && p.outcome);
    return {ticket,level:s.level,rule:p.rule,cost:p.cost,outcome:p.outcome,changed:s.changed};
  });
  return {code,levels,group,initial:seven.has(code),before:x,after:y,first,uses,commonSame,
    delta:y.won-x.won,commonDelta:commonCost(y)-commonCost(x),
    reference:x.trace===previous.find(g=>g.code===code).full.trace};
}).sort((a,b)=>a.code.localeCompare(b.code,'en'));
assert.equal(new Set(games.map(g=>g.code)).size,137);
assert.equal(sum(games,g=>g.levels),923);
function report(rows){
  const stats=arm=>({won:sum(rows,g=>g[arm].won),complete:rows.filter(g=>g[arm].won===g.levels).length,
    reached:sum(rows,g=>g[arm].costs.length),actions:sum(rows,g=>g[arm].steps),
    still:sum(rows,g=>g[arm].still),playMs:sum(rows,g=>g[arm].playMs)});
  const using=rows.filter(g=>g.uses.length);
  const uses=rows.flatMap(g=>g.uses);
  const rules=Object.fromEntries(Object.entries(Object.groupBy(uses,x=>x.rule)).map(([k,v])=>[k,{
    actions:v.length,changed:v.filter(x=>x.changed).length,
    outcomes:Object.fromEntries(Object.entries(Object.groupBy(v,x=>x.outcome)).map(([a,l])=>[a,l.length]))}]));
  return {count:rows.length,before:stats('before'),after:stats('after'),
    gains:rows.filter(g=>g.delta>0).length,losses:rows.filter(g=>g.delta<0).length,
    changed:rows.filter(g=>g.first).length,used:using.length,rules,
    commonDelta:sum(rows,g=>g.commonDelta),matched:rows.filter(g=>g.reference).length,
    differentWinningPrefixes:rows.filter(g=>!g.commonSame).map(g=>g.code)};
}
const summary={revisions,run:run.url,peak,wallSeconds:(Date.parse(run.updatedAt)-Date.parse(run.createdAt))/1000,
  all:report(games),initial:report(games.filter(g=>g.initial)),others:report(games.filter(g=>!g.initial))};
writeFileSync(out,JSON.stringify({summary,games})+'\n');
console.log(JSON.stringify(summary.all));
for(const g of games.filter(g=>g.first || g.uses.length))
  console.log(g.code,g.before.won,g.after.won,g.first,g.uses.length,g.commonDelta,g.after.still-g.before.still);
