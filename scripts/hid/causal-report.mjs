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
const source='52319b4b079032125b9107ca6096c62b8796dc77';
const ref=read('docs/hid/HID-09/results.json').games;
const focus=read('docs/hid/HID-10/focus.json');
assert.deepEqual(focus,ref.filter(g=>!g.runs.E.won).map(g=>g.code));
assert.equal(focus.length,86);assert.equal(ref.length,137);
assert.equal(sum(ref,g=>g.levels),923);
const names=['base','focus','full','fresh','reference','outside'];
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
    const dir=join(root,'causal-'+name+'-'+batch);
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
      if(name==='base')assert.equal(hash,byCode.get(r.code).runs.E.hash,r.code+' reference');
      if(name==='focus')assert(g.blocked);
      if(name==='full'&&g.blocked)assert.equal(hash,g.runs.focus.hash,r.code+' replication');
      const tests=r.experiments;
      if(['base','reference'].includes(name))assert.equal(tests.length,0);
      assert.equal(tests.length,sum(Object.keys(r.methods).filter(k=>k.startsWith('causal-')),k=>r.methods[k]));
      const ids=new Set();
      const actions=tests.map(p=>{
        const k=+p.ticket.split('/')[1]-1,a=r.steps[k];
        assert(a&&p.outcome&&!ids.has(k));ids.add(k);
        assert.equal(p.path[0],a.action);
        const success=a.level<=s.levels&&r.steps[k+1]?.level!==a.level;
        assert.equal(p.outcome==='credit',success);
        return {step:k+1,level:a.level,role:p.kind,action:a.action,reuse:p.reused??false,terminal:p.terminal,outcome:p.outcome};
      });
      assert.equal(r.explanations.length,r.steps.length);
      const outcome=r.explanations.map((h,i)=>{
        const a=r.steps[i],v=h.observed;
        assert(v&&h.law&&h.support>=0);
        const credit=a.level<=s.levels&&r.steps[i+1]?.level!==a.level;
        assert.equal(v.label==='credit',credit);
        if(!credit){
          assert.equal(v.label==='fixed',!a.changed);
          assert(Number.isFinite(v.error)&&Number.isFinite(v.baseline));
        }
        return {...h,level:a.level};
      });
      const scored=outcome.filter(t=>t.observed.label!=='credit');
      const disputed=scored.filter(t=>t.support>=2&&t.expect!=='open'&&t.rival!=='open'&&t.expect!==t.rival);
      const error=sum(scored,t=>t.observed.error),baseline=sum(scored,t=>t.observed.baseline);
      g.runs[name]={won:s.levels,reached:s.levelStats.length,steps:s.actions,hash,ms:sum(s.levelStats,l=>l.ms),
        actions,n:scored.length,error,baseline,competitions:disputed.length,
        specific:disputed.filter(t=>t.observed.label===t.expect).length,
        clock:disputed.filter(t=>t.observed.label===t.rival).length,
        attempted:scored.filter(t=>t.expect!=='open'&&t.support>=2).length};
    }
  }
  assert.equal(seen.size,name==='focus'?86:137);
}
function compare(rows,name,base){
 const a=g=>g.runs[name],b=g=>g.runs[base],delta=g=>a(g).won-b(g).won;
 const greater=rows.filter(g=>delta(g)>0),less=rows.filter(g=>delta(g)<0);
 const tot=k=>sum(rows,g=>a(g)[k]);
 const scored=tot('n');
 return {games:rows.length,won:tot('won'),before:sum(rows,g=>b(g).won),reached:tot('reached'),
   complete:rows.filter(g=>a(g).won===g.levels).length,blocked:rows.filter(g=>!a(g).won).length,
   actions:tot('steps'),previous:sum(rows,g=>b(g).steps),playMs:tot('ms'),
   gains:sum(greater,delta),losses:-sum(less,delta),better:greater.map(g=>g.code),worse:less.map(g=>g.code),
   different:rows.filter(g=>a(g).hash!==b(g).hash).map(g=>g.code),
   active:rows.filter(g=>a(g).actions.length).map(g=>g.code),
   reuse:sum(rows,g=>a(g).actions.filter(p=>p.reuse).length),
   explanations:{scored,attempted:tot('attempted'),error:tot('error')/scored,baseline:tot('baseline')/scored,
     improved:rows.filter(g=>a(g).error<a(g).baseline).length,
     degraded:rows.filter(g=>a(g).error>a(g).baseline).length,
     disputed:tot('competitions'),specific:tot('specific'),clock:tot('clock')}};
}
const reports={};
for(const name of names)reports[name]=compare(name==='focus'?games.filter(g=>g.blocked):games,name,name==='outside'?'reference':'base');
reports.memory=compare(games,'full','fresh');
reports.solvedBefore=compare(games.filter(g=>!g.blocked),'full','base');
const summary={source,url:run.url,wallSeconds:(Date.parse(run.updatedAt)-Date.parse(run.createdAt))/1000,
  peak,playMs:sum(names,k=>reports[k].playMs),reports};
writeFileSync(out,JSON.stringify({summary,games})+'\n');
for(const [k,t] of Object.entries(reports))console.log(k,t.won,t.gains,t.losses,t.better,t.worse,t.different.length);
