// Compare three matched native runs per game. Supplementary single-game
// interventions are deliberately kept outside the catalogue totals.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';

const [root,out]=process.argv.slice(2);
const read=f=>JSON.parse(readFileSync(f,'utf8').replace(/^\uFEFF/,''));
const load=f=>read(join(root,f));
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
const source='66f264189b852a9662a6f183401169867c18d7a0';
const local='afe76cbec121cab63eaae0866fe586b17f7b34f0';
const modes=['off','fresh','full'];
const catalog=read('docs/diagnostics/gsr-algebra/cooperation/integration/catalog.json');
const previous=read('docs/hid/HID-07.json').games;
const run=load('run.json'),jobs=load('jobs.json');
assert.equal(run.headSha,source);
assert.equal(run.conclusion,'success');
assert.equal(jobs.length,72);
const schedule=jobs.flatMap(j=>{
  assert.equal(j.conclusion,'success');
  return [[Date.parse(j.started_at),1],[Date.parse(j.completed_at),-1]];
}).sort(([a,x],[b,y])=>a-b||x-y);
let count=0,peak=0;
for(const [,d] of schedule) peak=Math.max(peak,count+=d);

function verify({receipt:r,sha256},mode,revision){
  assert.equal(sha256,hash(r));
  assert.equal(r.source,revision);
  assert.equal(r.impact.mode,mode);
  const s=r.summary,levels=r.impact.levels;
  assert.equal(s.mode,'gsa-only');
  assert.equal(s.code,'anonymous');
  assert.equal(s.authority,0);
  assert.equal(s.parallelWorkers,1);
  assert.equal(s.actions,r.steps.length);
  assert.equal(s.actions,sum(Object.values(r.methods),x=>x));
  assert.equal(s.levels,s.levelStats.filter(l=>l.won).length);
  assert.equal(r.levels,s.target);
  assert.equal(s.levelStats.length,Math.min(r.levels,s.levels+1));
  assert.equal(s.levelStats.length,levels.length);
  assert.equal(r.state==='WIN',s.levels===r.levels);
  assert.equal(sum(levels,l=>l.offers),r.events.length);
  assert.equal(r.events.length,r.methods['composed-landing']??0);
  if(mode==='off')assert.equal(r.events.length,0);
  let step=0;
  const credits=new Set();
  for(const [i,l] of s.levelStats.entries()){
    const probe=levels[i];
    assert.equal(probe.number,i+1);
    assert.equal(l.level,i+1);
    assert.equal(l.won,i<s.levels);
    assert.equal(l.budget.actions,r.budgets[i]);
    assert(l.actions<=l.budget.actions && probe.calls>=l.actions);
    assert(probe.offers<=probe.clickable && probe.clickable<=probe.calls);
    if(mode==='fresh') assert(!probe.prior && !probe.motifs);
    for(let k=0;k<l.actions;k++)assert.equal(r.steps[step++].level,i+1);
    if(l.won)credits.add('solo/'+step);
  }
  assert.equal(step,s.actions);
  const creditErrors=r.events.filter(e=>e.credit!==credits.has(e.ticket)).length;
  return {record:r,result:{won:s.levels,actions:s.actions,stop:s.reason,
    costs:s.levelStats.map(l=>l.actions),votes:r.events.length,creditErrors,
    playMs:sum(s.levelStats,l=>l.ms),trace:hash(r.steps)}};
}
function inputs(r){
  return [r.code,r.levels,r.group,r.seed,r.fold,r.budgets,r.opening,r.node,r.modules];
}
function difference(a,b){
  for(let i=0;i<Math.max(a.steps.length,b.steps.length);i++){
    if(JSON.stringify(a.steps[i])!==JSON.stringify(b.steps[i]))return i+1;
  }
  return null;
}
const sets={};
for(const mode of modes){
  const byCode=sets[mode]=new Map();
  for(let i=0;i<24;i++){
    const dir='impact-'+mode+'-'+i;
    for(const f of readdirSync(join(root,dir))){
      const data=verify(load(join(dir,f)),mode,source);
      const {record:r}=data;
      assert.equal(r.runner,source);
      assert.equal(r.batch,String(i));
      assert.equal(f,r.code+'.json');
      assert(!byCode.has(r.code));
      byCode.set(r.code,data);
    }
  }
  assert.equal(byCode.size,137);
}
const games=catalog.map(({code,levels,group})=>{
  const [a,b,c]=modes.map(m=>sets[m].get(code));
  const r=c.record;
  assert.deepEqual([r.code,r.levels,r.group],[code,levels,group]);
  for(const other of [a,b]){
    assert.deepEqual(inputs(other.record),inputs(r),code+' unmatched conditions');
    assert.equal(other.record.batch,r.batch);
  }
  const old=previous.find(g=>g.code===code);
  const diagnostics=r.impact.levels.map(l=>({
    at:!l.calls?'noDecision':!l.clickable?'noClick':l.offers?'used':l.world?'noPlan':l.rejectedAt,
    laterDistinct:l.laterDistinct??0,laterGeometry:l.laterGeometry??0,laterWorld:l.laterWorld??0,
  }));
  assert(diagnostics.every(l=>l.at));
  return {code,group,levels,off:a.result,fresh:b.result,full:c.result,
    delta:c.result.won-a.result.won,carry:c.result.won-b.result.won,
    first:difference(a.record,r),firstFresh:difference(a.record,b.record),
    previousMatch:old.before.trace===a.result.trace && old.after.trace===c.result.trace,
    diagnostics};
}).sort((a,b)=>a.code.localeCompare(b.code,'en'));
assert.equal(new Set(games.map(g=>g.code)).size,137);
assert.equal(sum(games,g=>g.levels),923);
const stats=rows=>Object.fromEntries(modes.map(m=>[m,{
  won:sum(rows,g=>g[m].won),solved:rows.filter(g=>g[m].won===g.levels).length,
  reached:sum(rows,g=>g[m].costs.length),actions:sum(rows,g=>g[m].actions),
  votes:sum(rows,g=>g[m].votes),creditErrors:sum(rows,g=>g[m].creditErrors),
  playMs:sum(rows,g=>g[m].playMs)}]));
const supplementary={};
for(const mode of ['motionOnly','noMotion','noPair','noEffects']){
  const {record,result}=verify(load('local/'+mode+'.json'),mode,local);
  const ref=sets.full.get(record.code).record;
  assert.equal(record.code,'CAVA');
  assert.deepEqual(inputs(ref),inputs(record));
  supplementary[mode]={...result,firstVsFull:difference(ref,record)};
}
const transfer=games.filter(g=>g.code!=='CAVA');
const levels=transfer.flatMap(g=>g.diagnostics);
const stages=Object.fromEntries(Object.entries(Object.groupBy(levels,l=>l.at)).map(([k,v])=>[k,v.length]));
const summary={source,url:run.url,peak,seconds:(Date.parse(run.updatedAt)-Date.parse(run.createdAt))/1000,
  all:stats(games),outside:stats(transfer),stages,
  gamesWithClick:transfer.filter(g=>g.diagnostics.some(l=>!['noDecision','noClick'].includes(l.at))).length,
  laterDistinct:sum(levels,l=>l.laterDistinct),laterGeometry:sum(levels,l=>l.laterGeometry),
  laterWorld:sum(levels,l=>l.laterWorld),gains:games.filter(g=>g.delta>0).length,
  losses:games.filter(g=>g.delta<0).length,unchangedTraces:games.filter(g=>!g.first).length,
  unchangedFresh:games.filter(g=>!g.firstFresh).length,previousMatch:games.filter(g=>g.previousMatch).length};
writeFileSync(out,JSON.stringify({summary,local,supplementary,games})+'\n');
console.log(summary);
console.table(supplementary);
