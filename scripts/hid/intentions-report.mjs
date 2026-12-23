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
const previous=read('docs/hid/HID-mobile.json').games;
const run=read(join(root,'run.json')),jobs=read(join(root,'jobs.json'));
const revisions={before:'621098d34093a5dcd9d8df68b8ee4262119c23cc',after:'926ab7a64aaca1ea54077154fdc5ef6a2a29dec9'};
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
    const dir=join(root,'intentions-'+arm+'-'+i);
    const files=readdirSync(dir);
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
      if(arm==='before') assert(!r.intents.length);
      const forecasts=new Map();
      for(const e of r.intents) {
        const k=Number(e.ticket.split('/')[1])-1;
        const l=s.levelStats[r.steps[k].level-1];
        assert(!forecasts.has(k));
        assert.equal(e.win,e.horizon===1);
        assert.equal(e.arrival.length,e.goals.length);
        assert.equal(new Set(e.goals).size,e.goals.length);
        assert(e.goals.every(p=>e.arrival.includes(p)));
        let active=e.active;
        const sequence=[];
        for(const [actor,action] of e.route){
          if(actor!==active)sequence.push([6,actor]);
          sequence.push([Number(action.slice(6)),actor]);
          active=actor;
        }
        assert.equal(sequence.length,e.horizon);
        assert.equal(sequence[0][0],r.steps[k].action);
        assert.equal(e.role==='select',r.steps[k].action===6);
        const start=r.steps.findIndex(x=>x.level===l.level);
        assert(k-start+e.horizon<=l.budget.actions);
        assert.equal(e.outcome==='credit',l.won && k===start+l.actions-1);
        forecasts.set(k,{...e,sequence,level:l.level,step:k-start+1,k});
      }
      // Only count an uninterrupted plan when every intermediate check
      // agrees, the scheduled actor/command pairs match, and the native
      // environment credits the last action at the predicted horizon.
      r.plans=[];
      for(const [k,e] of forecasts){
        const prev=forecasts.get(k-1);
        if(prev && prev.outcome==='confirmed' && prev.level===e.level &&
            hash(prev.sequence.slice(1))===hash(e.sequence))continue;
        let length=0,last;
        for(const [j,pair] of e.sequence.entries()){
          const next=forecasts.get(k+j);
          if(!next || next.level!==e.level || hash(pair)!==hash(next.sequence[0]) ||
             hash(e.sequence.slice(j))!==hash(next.sequence))break;
          last=next;
          length++;
          if(next.outcome!=='confirmed')break;
        }
        r.plans.push({level:e.level,step:e.step,horizon:e.horizon,length,
          required:e.required,goals:e.goals,arrival:e.arrival,
          success:length===e.horizon && last.outcome==='credit',outcome:last.outcome,
          selections:e.sequence.filter(([a])=>a===6).length});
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
    assert.deepEqual(b.intents,r.intents);
    assert.equal(b.summary.levels,r.summary.levels);
  }
  const x=details(a),y=details(b);
  const common=Math.min(x.won,y.won);
  const commonSame=a.summary.levelStats.slice(0,common).every((l,k)=>l.prefixHash===b.summary.levelStats[k].prefixHash);
  let i=0;
  while(i<Math.min(x.steps,y.steps)&&hash(a.steps[i])===hash(b.steps[i]))i++;
  const first=i===x.steps&&i===y.steps?null:i+1;
  const t=b.intents;
  return {code,levels,group,initial,before:x,after:y,first,commonSame,
    delta:y.won-x.won,reference:x.trace===previous.find(g=>g.code===code).after.trace,
    forecasts:t.length,confirmed:t.filter(e=>e.outcome==='confirmed').length,
    refuted:t.filter(e=>e.outcome==='refuted').length,measured:t.filter(e=>e.measured).length,
    terminal:t.filter(e=>e.win).length,hits:t.filter(e=>e.win&&e.outcome==='credit').length,
    resumed:b.methods['control-route']??0,plans:b.plans};
}).sort((a,b)=>a.code.localeCompare(b.code,'en'));
assert.equal(new Set(games.map(g=>g.code)).size,137);
assert.equal(sum(games,g=>g.levels),923);
function report(rows){
  const stats=arm=>({won:sum(rows,g=>g[arm].won),complete:rows.filter(g=>g[arm].won===g.levels).length,
    reached:sum(rows,g=>g[arm].costs.length),actions:sum(rows,g=>g[arm].steps),
    still:sum(rows,g=>g[arm].still),playMs:sum(rows,g=>g[arm].playMs)});
  const plans=rows.flatMap(g=>g.plans);
  return {count:rows.length,before:stats('before'),after:stats('after'),
    changed:rows.filter(g=>g.first).length,matched:rows.filter(g=>g.reference).length,
    differentWinningPrefixes:rows.filter(g=>!g.commonSame).map(g=>g.code),
    gains:rows.filter(g=>g.delta>0).length,losses:rows.filter(g=>g.delta<0).length,
    moreStill:rows.filter(g=>g.after.still>g.before.still).map(g=>g.code),
    lessStill:rows.filter(g=>g.after.still<g.before.still).length,
    gamesWithPlans:rows.filter(g=>g.plans.length).length,
    plans:plans.length,uninterrupted:plans.filter(p=>p.success).length,
    ...Object.fromEntries(['forecasts','confirmed','refuted','measured','terminal','hits','resumed']
      .map(k=>[k,sum(rows,g=>g[k])]))};
}
const summary={revisions,url:run.url,peak,wallSeconds:(Date.parse(run.updatedAt)-Date.parse(run.createdAt))/1000,
  ssFirstMs:sum([...ss.values()],r=>sum(r.summary.levelStats,l=>l.ms)),
  all:report(games),ss:report(games.filter(g=>g.initial)),others:report(games.filter(g=>!g.initial))};
writeFileSync(out,JSON.stringify({summary,games})+'\n');
console.log(JSON.stringify(summary.all));
console.log(JSON.stringify(summary.ss));
for(const g of games.filter(g=>g.first || g.plans.length))
  console.log(g.code,g.before.won,g.after.won,g.first,g.plans.length,g.hits,g.terminal,g.after.still-g.before.still);
