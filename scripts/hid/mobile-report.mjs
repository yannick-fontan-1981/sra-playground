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
const previous=read('docs/hid/HID-principles.json').games;
const run=read(join(root,'run.json')),jobs=read(join(root,'jobs.json'));
const revisions={before:'45806e2e487559ed9a795f6e14d241d9668805c7',after:'016ab1da0f48e7e126c1624a6622bfb54f44ebcf'};
assert.equal(run.headSha,revisions.after);
assert.equal(run.conclusion,'success');
assert.equal(jobs.length,58);
const times=jobs.flatMap(j=>{
  assert.equal(j.conclusion,'success');
  return [[Date.parse(j.started_at),1],[Date.parse(j.completed_at),-1]];
}).sort(([a,x],[b,y])=>a-b||x-y);
let peak=0,n=0;
for(const [,d] of times) peak=Math.max(peak,n+=d);

function collect(arm) {
  const games=new Map();
  const first=arm==='ss';
  for(let i=0;i<(first?10:24);i++){
    const dir=join(root,'mobile-'+arm+'-'+i);
    const files=readdirSync(dir).filter(f=>f!=='control-audit.json');
    const checks=arm==='after'?read(join(dir,'control-audit.json')):[];
    if(arm==='after')assert.equal(checks.length,files.length);
    assert(files.length>0);
    for(const file of files){
      const {receipt:r,sha256}=read(join(dir,file));
      assert.equal(hash(r),sha256);
      assert.equal(r.code+'.json',file);
      assert.equal(r.source,first?revisions.after:revisions[arm]);
      assert.equal(r.runner,run.headSha);
      assert.equal(r.batch,first?arm+'-'+i:String(i));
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
      const ids=new Set(r.controls.map(c=>c.ticket));
      assert.equal(ids.size,r.controls.length);
      for(const rule of ['control-select','control-check','control-use'])
        assert.equal(r.methods[rule]??0,r.controls.filter(c=>c.rule===rule).length);
      if(arm==='before') assert(!r.controls.length);
      if(arm==='after'){
        const audit=checks.find(a=>a.code===r.code);
        assert.equal(audit.sha256,sha256);
        const predictions=r.controls.filter(c=>c.forecast);
        assert.equal(predictions.length,audit.trials.length);
        r.trials=audit.trials.map((trial,i)=>{
          const c=predictions[i],k=Number(c.ticket.split('/')[1])-1;
          assert.equal(trial.ticket,c.ticket);
          assert.equal(trial.rule,c.rule);
          assert.equal(r.steps[k-1].action,6);
          assert.equal(r.steps[k-1].level,r.steps[k].level);
          assert.equal(c.forecast.action,'ACTION'+r.steps[k].action);
          const hit=trial.selected==='selected-moved';
          const strong=hit && trial.omitted==='previous-moved' && trial.retained==='previous-moved';
          return {...trial,hit,strong,level:r.steps[k].level,forecast:c.forecast};
        });
      }
      games.set(r.code,r);
    }
  }
  assert.equal(games.size,first?25:137);
  return games;
}
const ss=collect('ss'),before=collect('before'),after=collect('after');
const settings=r=>[r.group,r.levels,r.seed,r.fold,r.budgets,r.opening,r.node];
const details=r=>({won:r.summary.levels,steps:r.steps.length,stop:r.summary.reason,
  costs:r.summary.levelStats.map(l=>l.actions),still:r.steps.filter(s=>!s.changed).length,
  playMs:sum(r.summary.levelStats,l=>l.ms),trace:hash(r.steps)});
const games=catalog.map(({code,levels,group})=>{
  const a=before.get(code),b=after.get(code);
  assert.deepEqual([a.levels,a.group],[levels,group]);
  assert.deepEqual(settings(a),settings(b),code);
  assert.equal(a.batch,b.batch);
  const initial=/^SS\d\d$/.test(code);
  assert.equal(initial,ss.has(code));
  if(initial){
    const r=ss.get(code);
    assert.deepEqual(settings(b),settings(r),code);
    assert.equal(hash(b.steps),hash(r.steps),code+' SS replication');
    assert.deepEqual(b.controls,r.controls);
    assert.equal(b.summary.levels,r.summary.levels);
  }
  const x=details(a),y=details(b);
  const common=Math.min(x.won,y.won);
  const commonSame=a.summary.levelStats.slice(0,common).every((l,k)=>l.prefixHash===b.summary.levelStats[k].prefixHash);
  let i=0;
  while(i<Math.min(x.steps,y.steps)&&hash(a.steps[i])===hash(b.steps[i]))i++;
  const first=i===x.steps&&i===y.steps?null:i+1;
  const decisions=b.controls.filter(c=>c.rule.startsWith('control-'));
  return {code,levels,group,initial,before:x,after:y,first,commonSame,
    delta:y.won-x.won,reference:x.trace===previous.find(g=>g.code===code).after.trace,
    select:b.methods['control-select']??0,check:b.methods['control-check']??0,
    use:b.methods['control-use']??0,decisions:decisions.length,trials:b.trials,
    continued:decisions.filter(c=>c.rule==='control-use' && c.outcome==='confirmed').length};
}).sort((a,b)=>a.code.localeCompare(b.code,'en'));
assert.equal(new Set(games.map(g=>g.code)).size,137);
assert.equal(sum(games,g=>g.levels),923);
const distribution=a=>Object.fromEntries(Object.entries(Object.groupBy(a,x=>x)).map(([k,v])=>[k,v.length]));
function evidence(trials){
  return {forecasts:trials.length,hits:trials.filter(t=>t.hit).length,strong:trials.filter(t=>t.strong).length,
    outcomes:distribution(trials.map(t=>t.selected)),
    controls:distribution(trials.filter(t=>t.hit).map(t=>[t.omitted,t.retained].join('/')))};
}
function report(rows){
  const stats=arm=>({won:sum(rows,g=>g[arm].won),complete:rows.filter(g=>g[arm].won===g.levels).length,
    reached:sum(rows,g=>g[arm].costs.length),actions:sum(rows,g=>g[arm].steps),
    still:sum(rows,g=>g[arm].still),playMs:sum(rows,g=>g[arm].playMs)});
  const trials=rows.flatMap(g=>g.trials);
  return {count:rows.length,before:stats('before'),after:stats('after'),
    changed:rows.filter(g=>g.first).length,matched:rows.filter(g=>g.reference).length,
    differentWinningPrefixes:rows.filter(g=>!g.commonSame).map(g=>g.code),
    gains:rows.filter(g=>g.delta>0).length,losses:rows.filter(g=>g.delta<0).length,
    moreStill:rows.filter(g=>g.after.still>g.before.still).map(g=>g.code),
    lessStill:rows.filter(g=>g.after.still<g.before.still).length,
    gamesWithPredictions:rows.filter(g=>g.trials.length).length,
    gamesWithContrast:rows.filter(g=>g.trials.some(t=>t.strong)).length,
    select:sum(rows,g=>g.select),use:sum(rows,g=>g.use),continued:sum(rows,g=>g.continued),
    total:evidence(trials),checks:evidence(trials.filter(t=>t.rule==='control-check'))};
}
const summary={revisions,url:run.url,peak,wallSeconds:(Date.parse(run.updatedAt)-Date.parse(run.createdAt))/1000,
  ssFirstMs:sum([...ss.values()],r=>sum(r.summary.levelStats,l=>l.ms)),
  all:report(games),ss:report(games.filter(g=>g.initial)),others:report(games.filter(g=>!g.initial))};
writeFileSync(out,JSON.stringify({summary,games})+'\n');
console.log(JSON.stringify(summary.all));
console.log(JSON.stringify(summary.ss));
for(const g of games.filter(g=>g.first || g.trials.length))
  console.log(g.code,g.before.won,g.after.won,g.first,g.trials.length,g.trials.filter(t=>t.strong).length,g.after.still-g.before.still);
