// Node 24. Read the three unmodified sets downloaded by gh run download.
// No traces or identities from this analysis are imported into the decision process.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';

const [root,output]=process.argv.slice(2);
const read=f=>JSON.parse(readFileSync(f,'utf8').replace(/^\uFEFF/,''));
const lab='docs/diagnostics/gsr-algebra/cooperation/integration/';
const catalog=read(lab+'catalog.json');
const archive=read(lab+'AN228c.json');
const sum=(rows,f)=>rows.reduce((s,x)=>s+f(x),0);
const sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const pilot={
  before:'6a324d75455f57302c4e4c332003689155083473',
  passive:'6eb91a3f546c47d4a2c258058abced30f17f4e73',
  after:'dfeb99a894af0bcdcc73336d5efb8b3ee374a03c',
};
const runners={paired:'bcd73ac3aeafd111a4b48f534228e6564bc9cd50',shadow:'ce10ba154b5661e44b56af9b2ea7366f48a6c636'};
const runs={paired:51370678853,shadow:51370993009};
const arms=Object.keys(pilot);
const results={};
const intervals=[];
function peak(jobs) {
  let now=0,max=0;
  for(const [,delta] of jobs.flatMap(([a,b])=>[[a,1],[b,-1]]).sort(([a,x],[b,y])=>a-b||x-y))
    max=Math.max(max,now+=delta);
  return max;
}
const metadata={};
for (const [pair,id] of Object.entries(runs)){
  const run=read(join(root,id+'.json'));
  const jobs=read(join(root,id+'-jobs.json'));
  assert.equal(run.headSha,runners[pair]);
  assert.equal(run.conclusion,'success');
  assert.equal(jobs.length,pair==='paired'?48:24);
  const times=jobs.map(j=>{
    assert.equal(j.conclusion,'success');
    return [Date.parse(j.started_at),Date.parse(j.completed_at)];
  });
  intervals.push(...times);
  metadata[pair]={url:run.url,runner:run.headSha,jobs:times.length,peak:peak(times),
    wallSeconds:(Date.parse(run.updatedAt)-Date.parse(run.createdAt))/1000};
}
for (const arm of arms){
  const rows=new Map();
  for(let k=0;k<24;k++){
    const dir=join(root,'hid07-'+arm+'-'+k);
    const files=readdirSync(dir);
    assert(files.length>0);
    for(const name of files){
      const {receipt:r,sha256}=read(join(dir,name));
      assert.equal(sha(r),sha256);
      assert.equal(name,r.code+'.json');
      assert(!rows.has(r.code));
      assert.equal(r.batch,String(k));
      assert.equal(r.runner,arm==='passive'?runners.shadow:runners.paired);
      assert.equal(r.source,pilot[arm]);
      assert.equal(r.node,'v24.22.3');
      assert.equal(r.landingLoaded,arm!=='before');
      const s=r.summary;
      assert.equal(s.code,'anonymous');
      assert.equal(s.mode,'gsa-only');
      assert.equal(s.authority,0);
      assert.equal(s.parallelWorkers,1);
      assert.equal(s.target,r.levels);
      assert.equal(s.actions,r.steps.length);
      assert.equal(s.actions,sum(Object.values(r.methods),x=>x));
      assert.equal(s.levels,s.levelStats.filter(x=>x.won).length);
      assert.equal(s.levelStats.length,Math.min(s.levels+1,r.levels));
      assert.equal(r.state==='WIN',s.levels===r.levels);
      assert.equal(r.events.length,r.methods['composed-landing']??0);
      if(arm!=='after') assert.equal(r.events.length,0);
      assert.equal(r.budgets.length,r.levels);
      let offset=0;
      for(const [i,l] of s.levelStats.entries()){
        assert.equal(l.level,i+1);
        assert.equal(l.won,i<s.levels);
        assert.equal(l.budget.actions,r.budgets[i]);
        assert(l.actions<=l.budget.actions);
        for(let j=0;j<l.actions;j++) assert.equal(r.steps[offset++].level,l.level);
      }
      assert.equal(offset,s.actions);
      rows.set(r.code,{...r,sha256});
    }
  }
  assert.equal(rows.size,137);
  results[arm]=rows;
}

const games=catalog.map(({code,levels,group})=>{
  const [b,p,a]=arms.map(arm=>results[arm].get(code));
  const params=r=>[r.code,r.levels,r.group,r.seed,r.fold,r.budgets,r.opening,r.batch];
  assert.deepEqual([b.code,b.levels,b.group],[code,levels,group]);
  for(const r of [p,a]) assert.deepEqual(params(b),params(r),code+' inputs');
  const prefixes=r=>r.summary.levelStats.map(l=>[l.level,l.actions,l.won,l.prefixHash]);
  assert.deepEqual(prefixes(p),prefixes(b),code+' passive credits');
  assert.equal(sha(p.steps),sha(b.steps),code+' passive steps');
  assert.deepEqual(p.methods,b.methods);
  assert.equal(a.modules,p.modules);
  const old=archive.games.find(g=>g.code===code);
  assert.equal(old.won,b.summary.levels);
  assert.equal(old.reason,b.summary.reason);
  assert.deepEqual(old.methods,b.methods);
  assert.deepEqual(archive.levels.filter(g=>g.code===code && g.actions!==undefined).map(l=>l.actions),
    b.summary.levelStats.map(l=>l.actions));
  let i=0;
  while(i<Math.min(b.steps.length,a.steps.length)&&sha(b.steps[i])===sha(a.steps[i])) i++;
  const first=i===b.steps.length&&i===a.steps.length?null:i+1;
  const common=Math.min(a.summary.levels,b.summary.levels);
  const armData=Object.fromEntries(arms.map(arm=>{
    const r=results[arm].get(code),s=r.summary;
    return [arm,{won:s.levels,reason:s.reason,actions:s.actions,byLevel:s.levelStats.map(l=>l.actions),
      commonActions:sum(s.levelStats.slice(0,common),l=>l.actions),elapsedMs:r.ended-r.started,
      playMs:sum(s.levelStats,l=>l.ms),receipt:r.sha256,trace:sha(r.steps)}];
  }));
  const creditTickets=new Set();
  let ticket=0;
  for(const l of a.summary.levelStats){
    ticket+=l.actions;
    if(l.won)creditTickets.add('solo/'+ticket);
  }
  const errors=a.events.filter(e=>e.credit!==creditTickets.has(e.ticket)).length;
  return {code,levels,group,fold:b.fold,batch:Number(b.batch),...armData,
    delta:a.summary.levels-b.summary.levels,first,
    passiveOffers:p.shadows.length,passiveMatches:p.shadows.filter(s=>s.match).length,
    votes:a.events.length,creditErrors:errors,
    feedback:a.events.length?a.feedback:undefined};
}).sort((x,y)=>x.code.localeCompare(y.code,'en'));
assert.equal(new Set(games.map(g=>g.code)).size,137);
assert.equal(sum(games,g=>g.levels),923);
function total(rows) {
  return {games:rows.length,levels:sum(rows,g=>g.levels),
    ...Object.fromEntries(arms.map(arm=>[arm,{
      solved:rows.filter(g=>g[arm].won===g.levels).length,
      won:sum(rows,g=>g[arm].won),attempted:sum(rows,g=>g[arm].byLevel.length),
      actions:sum(rows,g=>g[arm].actions),commonActions:sum(rows,g=>g[arm].commonActions),
      elapsedMs:sum(rows,g=>g[arm].elapsedMs),playMs:sum(rows,g=>g[arm].playMs),
    }])),
    gains:rows.filter(g=>g.delta>0).length,losses:rows.filter(g=>g.delta<0).length,
    identical:rows.filter(g=>g.first===null).length,used:rows.filter(g=>g.votes).length,
    votes:sum(rows,g=>g.votes),creditErrors:sum(rows,g=>g.creditErrors),
    passiveOffers:sum(rows,g=>g.passiveOffers),passiveMatches:sum(rows,g=>g.passiveMatches)};
}
const grouped=key=>Object.fromEntries(Object.entries(Object.groupBy(games,g=>g[key])).map(([k,v])=>[k,total(v)]));
const report={pilot,metadata,peak:peak(intervals),all:total(games),transfer:total(games.filter(g=>g.code!=='CAVA')),
  groups:grouped('group'),folds:grouped('fold'),games};
writeFileSync(output,JSON.stringify(report,null,2)+'\n');
console.log(report.all);
console.log(games.filter(g=>g.first||g.votes||g.passiveOffers).map(g=>[g.code,g.delta,g.first,g.votes,g.passiveOffers]));
