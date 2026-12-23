// Offline audit of the native receipts. Never imports the pilot.
import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';

const [root,guard,out]=process.argv.slice(2);
const read=f=>JSON.parse(readFileSync(f,'utf8').replace(/^\uFEFF/,''));
const digest=v=>createHash('sha256').update(typeof v==='string'?v:JSON.stringify(v)).digest('hex');
const sum=(rows,fn)=>rows.reduce((n,v)=>n+fn(v),0);
const source='773eb25e814c00d879f6dece6b59c8cf7792ca5e';
const waves=read('docs/hid/HID-08-waves.json');
const order=Object.values(waves).flat();
const ref=read('docs/hid/HID-intentions.json').games;
const data='docs/hid/HID-08/';
const inventory=read(data+'inventory.json');
const lessons=JSON.parse(gunzipSync(readFileSync(data+'lessons.json.gz')));
const byCode=new Map(ref.map(g=>[g.code,g]));
const names=['base',...Object.keys(waves),'cross','safe','blind'];
assert.deepEqual([...order].sort(),ref.map(g=>g.code).sort());
assert.deepEqual(order,lessons.map(g=>g.code));
assert.deepEqual(order,inventory.map(g=>g.code));
assert.equal(order.length,137);
assert.equal(sum(ref,g=>g.levels),923);
assert.deepEqual(Object.values(waves).map(v=>v.length),[10,20,30,40,37]);
for(const [i,g] of lessons.entries()){
  const entry=inventory[i];
  assert.equal(g.levels.length,byCode.get(g.code).levels);
  assert.equal(g.levels.filter(t=>t.won).length,entry.won);
  assert.equal(sum(g.levels,t=>t.rows.length),entry.steps);
  for(const [j,t] of g.levels.entries()){
    assert.equal(t.level,j+1);
    assert(t.rows.length);
    for(const [k,row] of t.rows.entries()){
      const [ctx,choice,action,features,forecast,other,line,actual,verdict,from,to]=row;
      assert(ctx&&choice&&action&&Array.isArray(features)&&forecast&&other&&actual);
      assert(!line||Object.values(g.doc.mentions).includes(line));
      assert.equal(verdict,actual==='credit'?'credit':forecast===actual?'match':other===actual?'rival':'refuted');
      assert.equal(actual==='credit',t.won&&k===t.rows.length-1);
      if(k)assert.equal(from,t.rows[k-1][10]);
      if(actual!=='credit')assert.equal(from===to,actual==='still');
    }
  }
}
const fix='15df10a6ff71854bf150f6cb777fc23cf8cfa24c';
const extra=read(join(guard,'run.json')),more=read(join(guard,'jobs.json'));
assert.equal(extra.headSha,fix);assert.equal(extra.conclusion,'success');
assert.equal(more.length,48);
const run=read(join(root,'run.json')),jobs=read(join(root,'jobs.json'));
assert.equal(run.headSha,source);assert.equal(run.conclusion,'success');
assert.equal(jobs.length,168);
function concurrency(timeline){
const times=timeline.flatMap(j=>{
  assert.equal(j.conclusion,'success');
  return [[Date.parse(j.started_at),1],[Date.parse(j.completed_at),-1]];
}).sort(([a,x],[b,y])=>a-b||x-y);
let peak=0,n=0;
for(const [,d] of times)peak=Math.max(peak,n+=d);
return peak;
}
const text=name=>name==='base'?'export default {actions:{},sites:{},effects:{},support:{}};\n':
  readFileSync(data+name+'.mjs','utf8').replaceAll('\r\n','\n');
assert.equal(text('E'),readFileSync('src/gsa/taught-model.mjs','utf8').replaceAll('\r\n','\n'));
const games=order.map((code,i)=>({code,group:byCode.get(code).group,levels:byCode.get(code).levels,
  wave:Object.keys(waves).find(k=>waves[k].includes(code)),teaching:inventory[i],runs:{}}));
const index=new Map(games.map(g=>[g.code,g]));
const settings=new Map();
for(const name of names){
  const guarded=name==='safe'||name==='blind',rev=guarded?fix:source;
  const variant=guarded?(name==='safe'?'E':'cross'):name;
  const seen=new Set();
  for(let batch=0;batch<24;batch++){
    assert((guarded?more:jobs).some(j=>j.name==='catalogue ('+variant+', '+batch+')'));
    const dir=join(guarded?guard:root,(guarded?'guard-':'wave-')+variant+'-'+batch);
    const files=readdirSync(dir);
    assert(files.length);
    for(const f of files){
      const {receipt:r,sha256}=read(join(dir,f)),s=r.summary;
      assert.equal(digest(r),sha256);
      const g=index.get(r.code);
      assert.equal(f,g.code+'.json');assert(!seen.has(g.code));seen.add(g.code);
      assert.equal(r.arm,variant);assert.equal(r.source,rev);assert.equal(r.runner,rev);
      assert.equal(r.batch,String(batch));assert.equal(r.group,g.group);
      assert.equal(r.modelDigest,digest(text(variant==='cross'?'outside-'+g.group:variant)));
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
      const interventions=r.lessons??[];
      assert.equal(interventions.length,r.methods['taught-inquiry']??0);
      if(name==='base')assert.equal(interventions.length,0);
      const ids=new Set();
      for(const p of interventions){
        assert(!ids.has(p.ticket));ids.add(p.ticket);
        const k=+p.ticket.split('/')[1]-1;
        assert(r.steps[k]&&p.schema==='responseTo'&&p.ctx&&p.outcome);
        assert.equal(p.role.includes('point'),r.steps[k].action===6);
        assert.equal(p.outcome==='credit',r.steps[k].level<=s.levels&&r.steps[k+1]?.level!==r.steps[k].level);
      }
      const hash=digest(r.steps);
      if(name==='base')assert.equal(hash,byCode.get(g.code).after.trace,g.code+' baseline');
      g.runs[name]={won:s.levels,steps:s.actions,still:r.steps.filter(t=>!t.changed).length,
        reached:s.levelStats.length,ms:sum(s.levelStats,l=>l.ms),hash,
        probes:interventions.length,confirmed:interventions.filter(p=>p.outcome==='confirmed').length,
        credited:interventions.filter(p=>p.outcome==='credit').length};
    }
  }
  assert.equal(seen.size,137);
}
function compare(rows,name,base='base'){
  const v=g=>g.runs[name],u=g=>g.runs[base],delta=g=>v(g).won-u(g).won;
  const gains=rows.filter(g=>delta(g)>0),losses=rows.filter(g=>delta(g)<0);
  return {count:rows.length,won:sum(rows,g=>v(g).won),before:sum(rows,g=>u(g).won),
    complete:rows.filter(g=>v(g).won===g.levels).length,reached:sum(rows,g=>v(g).reached),
    gain:sum(gains,delta),loss:-sum(losses,delta),net:sum(rows,delta),
    better:gains.map(g=>g.code),worse:losses.map(g=>g.code),
    changed:rows.filter(g=>v(g).hash!==u(g).hash).length,
    probes:sum(rows,g=>v(g).probes),confirmed:sum(rows,g=>v(g).confirmed),credited:sum(rows,g=>v(g).credited),
    actions:sum(rows,g=>v(g).steps),still:sum(rows,g=>v(g).still),playMs:sum(rows,g=>v(g).ms)};
}
const reports=[];
for(const [i,name] of names.entries()){
  const trained=g=>!['blind','cross'].includes(name)&&names.indexOf(g.wave)<=i;
  const known=games.filter(trained),held=games.filter(g=>!trained(g));
  reports.push({name,all:compare(games,name),previous:compare(games,name,name==='safe'?'E':name==='blind'?'cross':i&&name!=='cross'?names[i-1]:'base'),
    trained:compare(known,name),transfer:compare(held,name),group:['cross','blind'].includes(name)?
    Object.fromEntries(Object.entries(Object.groupBy(games,g=>g.group)).map(([k,rows])=>[k,compare(rows,name)])):undefined});
}
const summary={source,url:run.url,wallSeconds:(Date.parse(run.updatedAt)-Date.parse(run.createdAt))/1000,
  peak:concurrency(jobs),playMs:sum(reports.slice(0,7),t=>t.all.playMs),
  guard:{source:fix,url:extra.url,wallSeconds:(Date.parse(extra.updatedAt)-Date.parse(extra.createdAt))/1000,
    peak:concurrency(more),playMs:sum(reports.slice(7),t=>t.all.playMs)},reports};
writeFileSync(out,JSON.stringify({summary,games})+'\n');
for(const t of reports)console.log(t.name,t.all.won,t.all.complete,t.all.better,t.all.worse,t.transfer.net,t.all.probes);
