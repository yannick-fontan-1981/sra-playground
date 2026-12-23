// Offline audit of the native receipts. Never imports the pilot.
import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';

const [root,out]=process.argv.slice(2);
const read=f=>JSON.parse(readFileSync(f,'utf8').replace(/^\uFEFF/,''));
const digest=v=>createHash('sha256').update(typeof v==='string'?v:JSON.stringify(v)).digest('hex');
const sum=(rows,fn)=>rows.reduce((n,v)=>n+fn(v),0);
const source='51158f609aa3d4a1d6e29101b89bb55a37bca2a5';
const ref=read('docs/hid/HID-11/results.json').games;
const focus=read('docs/hid/HID-12/focus.json');
assert.deepEqual(focus,ref.filter(g=>!g.runs.full.won).map(g=>g.code));
assert.equal(focus.length,81);assert.equal(ref.length,137);
assert.equal(sum(ref,g=>g.levels),923);
const names=['base','focus','full','fixed','fresh','reference','outside'];
const byCode=new Map(ref.map(g=>[g.code,g]));
const run=read(join(root,'run.json')),jobs=read(join(root,'jobs.json'));
assert.equal(run.headSha,source);assert.equal(run.conclusion,'success');
assert.equal(jobs.length,names.length*24);
const times=jobs.flatMap(j=>{
  assert.equal(j.conclusion,'success');
  return [[Date.parse(j.started_at),1],[Date.parse(j.completed_at),-1]];
}).sort(([a,x],[b,y])=>a-b||x-y);
let peak=0,n=0;
for(const [,d] of times)peak=Math.max(peak,n+=d);

const first=jobs.filter(j=>j.name.startsWith('blocked'));
assert.equal(first.length,24);
assert(Math.max(...first.map(j=>Date.parse(j.completed_at)))<=
 Math.min(...jobs.filter(j=>j.name.startsWith('catalogue')).map(j=>Date.parse(j.started_at))));
const models=key=>['08','09'].map(stage=>readFileSync('docs/hid/HID-'+stage+'/'+key+'.mjs','utf8').replaceAll('\r\n','\n'));
const games=ref.map(({code,levels,group})=>({code,levels,group,blocked:focus.includes(code),runs:{}}));
const index=new Map(games.map(g=>[g.code,g]));
const settings=new Map();
for(const name of names){
  const seen=new Set();
  for(let batch=0;batch<24;batch++){
    assert(jobs.some(j=>j.name===(name==='focus'?'blocked (':'catalogue (')+name+', '+batch+')'));
    const dir=join(root,'competition-'+name+'-'+batch);
    const files=readdirSync(dir);
    assert(files.length);
    for(const f of files){
      const {receipt:r,sha256}=read(join(dir,f)),s=r.summary;
      assert.equal(digest(r),sha256);
      const g=index.get(r.code);
      assert.equal(f,g.code+'.json');assert(!seen.has(g.code));seen.add(g.code);
      assert.equal(r.arm,name);assert.equal(r.source,source);assert.equal(r.runner,source);
      assert.equal(r.batch,String(batch));assert.equal(r.group,g.group);
      assert.equal(r.modelDigest,digest(models(['reference','outside'].includes(name)?'outside-'+g.group:'E')));
      assert.equal(s.mode,'gsa-only');assert.equal(s.authority,0);
      assert.equal(s.parallelWorkers,1);assert.equal(s.code,'anonymous');
      const fixed=[r.opening,r.seed,r.budgets,r.fold,r.node,batch,r.levels];
      if(name==='base') settings.set(g.code,fixed);
      assert.deepEqual(fixed,settings.get(g.code));
      assert.equal(s.target,g.levels);assert.equal(s.actions,r.steps.length);
      assert.equal(r.state==='WIN',s.levels===g.levels);
      assert.equal(s.levelStats.length,Math.min(s.levels+1,g.levels));
      let count=0;
      for(const [i,l] of s.levelStats.entries()){
        assert.equal(l.level,i+1);assert.equal(l.won,i<s.levels);
        assert.equal(l.budget.actions,r.budgets[i]);assert(l.actions<=l.budget.actions);
        for(let k=0;k<l.actions;k++)assert.equal(r.steps[count++].level,i+1);
      }
      assert.equal(count,s.actions);
      assert.equal(s.actions,sum(Object.values(r.methods),v=>v));

      const hash=digest(r.steps);
      if(name==='base')assert.equal(hash,byCode.get(r.code).runs.full.hash,r.code+' reference');
      if(name==='focus')assert(g.blocked);
      if(name==='full'&&g.blocked)assert.equal(hash,g.runs.focus.hash,r.code+' replication');
      const tests=r.competitions;
      if(['base','reference'].includes(name))assert.equal(tests.length,0);
      if(name==='fixed')assert(tests.every(t=>t.kind==='template'||(t.kind==='intercept'&&t.fixed)||t.fixedCost!=null));
      if(name==='fresh')assert(tests.every(t=>!t.prior));
      assert.equal(tests.length,sum(Object.keys(r.methods).filter(k=>k.startsWith('compete-')),k=>r.methods[k]));
      const ids=new Set();
      const actions=tests.map(p=>{
        const k=+p.ticket.split('/')[1]-1,a=r.steps[k];
        assert(a&&p.outcome&&!ids.has(k));ids.add(k);
        const matches=(v,step)=>Array.isArray(v)?step?.action===6&&step.point.x===v[0]&&step.point.y===v[1]:step?.action===v;
        assert(p.roles.length>=2&&p.rivals.length>=2&&p.forecast.length>0);
        assert(matches(p.forecast[0],a));
        assert(['transport','template','intercept'].includes(p.kind));
        assert(['refuted','confirmed','credit'].includes(p.outcome));
        if(p.prior)assert(a.level>1&&p.kind==='template');
        const success=a.level<=s.levels&&r.steps[k+1]?.level!==a.level;
        assert.equal(p.outcome==='credit',success);
        const path=p.forecast.every((id,i)=>r.steps[k+i]?.level===a.level&&matches(id,r.steps[k+i]));
        const exact=path&&a.level<=s.levels&&r.steps[k+p.forecast.length]?.level!==a.level;
        return {step:k+1,level:a.level,kind:p.kind,intent:p.intent,length:p.forecast.length,
          matches:exact,prior:!!p.prior,probe:!!p.probe,bridge:!!p.bridge,marked:!!p.marked,outcome:p.outcome};
      });
      const plans=s.levelStats.flatMap((l,i)=>{
        const aa=actions.filter(p=>p.level===i+1);
        if(!aa.length)return [];
        const start=r.steps.findIndex(t=>t.level===i+1),initial=aa[0];
        const first=tests[actions.indexOf(initial)];
        assert(aa.every(p=>p.marked||p.length+p.step-1-start<=l.budget.actions));
        return [{level:i+1,kind:initial.kind,intent:initial.intent,firstStep:initial.step-start,prior:initial.prior,
          projected:initial.length,matched:initial.matches,forecast:first.forecast,
          chosen:first.target,roles:first.roles,rivals:first.rivals,
          revisions:aa.filter(t=>t.outcome==='refuted').length,correct:aa.filter(t=>t.matches).length,
          actions:l.actions,issued:aa.length,won:l.won}];
      });
      g.runs[name]={won:s.levels,reached:s.levelStats.length,steps:s.actions,hash,ms:sum(s.levelStats,l=>l.ms),
        actions,plans,native:s.levelStats.map(l=>[l.actions,l.budget.actions])};
    }
  }
  assert.equal(seen.size,name==='focus'?81:137);
}
function compare(rows,name,base){
 const a=g=>g.runs[name],b=g=>g.runs[base],delta=g=>a(g).won-b(g).won;
 const greater=rows.filter(g=>delta(g)>0),less=rows.filter(g=>delta(g)<0);
 const tot=k=>sum(rows,g=>a(g)[k]);
 return {games:rows.length,won:tot('won'),before:sum(rows,g=>b(g).won),reached:tot('reached'),
   complete:rows.filter(g=>a(g).won===g.levels).length,blocked:rows.filter(g=>!a(g).won).length,
   actions:tot('steps'),previous:sum(rows,g=>b(g).steps),playMs:tot('ms'),
   gains:sum(greater,delta),losses:-sum(less,delta),better:greater.map(g=>g.code),worse:less.map(g=>g.code),
   different:rows.filter(g=>a(g).hash!==b(g).hash).map(g=>g.code),
   active:rows.filter(g=>a(g).actions.length).map(g=>g.code),

   decisions:sum(rows,g=>a(g).actions.length),
   confirmed:sum(rows,g=>a(g).actions.filter(t=>t.outcome==='confirmed').length),
   refuted:sum(rows,g=>a(g).actions.filter(t=>t.outcome==='refuted').length),
   credited:sum(rows,g=>a(g).actions.filter(t=>t.outcome==='credit').length),
   fromOpening:sum(rows,g=>a(g).plans.filter(p=>p.firstStep===1&&p.matched).length)};
}
const reports={};
for(const name of names)reports[name]=compare(name==='focus'?games.filter(g=>g.blocked):games,name,name==='outside'?'reference':'base');
reports.mobility=compare(games,'full','fixed');
reports.memory=compare(games,'full','fresh');
reports.progressBefore=compare(games.filter(g=>!g.blocked),'full','base');
const summary={source,url:run.url,wallSeconds:(Date.parse(run.updatedAt)-Date.parse(run.createdAt))/1000,
  peak,playMs:sum(names,k=>reports[k].playMs),reports};
writeFileSync(out,JSON.stringify({summary,games})+'\n');
for(const [k,t] of Object.entries(reports))console.log(k,t.won,t.gains,t.losses,t.better,t.worse,t.different.length);
