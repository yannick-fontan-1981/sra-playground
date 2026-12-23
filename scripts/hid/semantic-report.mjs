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
const source='379fff5060938e719ab5b032f871469ecaa4c690';
const waves=read('docs/hid/HID-08-waves.json');
const order=Object.values(waves).flat();
const ref=read('docs/hid/HID-08/results.json').games;
const data='docs/hid/HID-09/';
const inventory=read(data+'teachers.json').stats;
const byCode=new Map(ref.map(g=>[g.code,g]));
const names=['base',...Object.keys(waves),'cross'];
assert.deepEqual([...order].sort(),ref.map(g=>g.code).sort());

assert.deepEqual(order,inventory.map(g=>g.code));
assert.equal(order.length,137);
assert.equal(sum(ref,g=>g.levels),923);
assert.deepEqual(Object.values(waves).map(v=>v.length),[10,20,30,40,37]);
const run=read(join(root,'run.json')),jobs=read(join(root,'jobs.json'));
assert.equal(run.headSha,source);assert.equal(run.conclusion,'success');
assert.equal(jobs.length,names.length*24);
const times=jobs.flatMap(j=>{
  assert.equal(j.conclusion,'success');
  return [[Date.parse(j.started_at),1],[Date.parse(j.completed_at),-1]];
}).sort(([a,x],[b,y])=>a-b||x-y);
let peak=0,n=0;
for(const [,d] of times)peak=Math.max(peak,n+=d);
const text=name=>name==='base'?'export default {};\n':
  readFileSync(data+name+'.mjs','utf8').replaceAll('\r\n','\n');
assert.equal(text('E'),readFileSync('src/gsa/semantic-prior.mjs','utf8').replaceAll('\r\n','\n'));
const games=order.map((code,i)=>({code,group:byCode.get(code).group,levels:byCode.get(code).levels,
  wave:Object.keys(waves).find(k=>waves[k].includes(code)),teaching:inventory[i],runs:{}}));
const index=new Map(games.map(g=>[g.code,g]));
const settings=new Map();
for(const name of names){
  const seen=new Set();
  for(let batch=0;batch<24;batch++){
    assert(jobs.some(j=>j.name==='catalogue ('+name+', '+batch+')'));
    const dir=join(root,'semantic-'+name+'-'+batch);
    const files=readdirSync(dir);
    assert(files.length);
    for(const f of files){
      const {receipt:r,sha256}=read(join(dir,f)),s=r.summary;
      assert.equal(digest(r),sha256);
      const g=index.get(r.code);
      assert.equal(f,g.code+'.json');assert(!seen.has(g.code));seen.add(g.code);
      assert.equal(r.arm,name);assert.equal(r.source,source);assert.equal(r.runner,source);
      assert.equal(r.batch,String(batch));assert.equal(r.group,g.group);
      assert.equal(r.modelDigest,digest(text(name==='cross'?'outside-'+g.group:name)));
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
      const interventions=r.semantics??[];
      assert.equal(interventions.length,sum(Object.keys(r.methods).filter(k=>k.startsWith('semantic-')),k=>r.methods[k]));
      if(name==='base')assert.equal(interventions.length,0);
      const ids=new Set();
      for(const p of interventions){
        assert(!ids.has(p.ticket));ids.add(p.ticket);
        const k=+p.ticket.split('/')[1]-1;
        assert(r.steps[k]&&p.relation&&p.rates.length===3&&p.outcome);
        assert.equal(p.type==='quota',r.steps[k].action===6);
        assert(p.rates.every(v=>v>=0&&v<=1));
        if(p.forecast){
          const actions=p.forecast.map((a,i)=>{
            const step=r.steps[k+i];
            return step?.level===r.steps[k].level&&(Array.isArray(a)?
              step.action===6&&a[0]===step.point.x&&a[1]===step.point.y:step.action===a);
          });
          p.exact=actions.every(Boolean)&&r.steps[k+p.forecast.length]?.level!==r.steps[k].level&&r.steps[k].level<=s.levels;
        }
        assert.equal(p.outcome==='credit',r.steps[k].level<=s.levels&&r.steps[k+1]?.level!==r.steps[k].level);
      }
      const hash=digest(r.steps);
      if(name==='base')assert.equal(hash,byCode.get(g.code).runs.safe.hash,g.code+' baseline');
      g.runs[name]={won:s.levels,steps:s.actions,still:r.steps.filter(t=>!t.changed).length,
        reached:s.levelStats.length,ms:sum(s.levelStats,l=>l.ms),hash,
        plans:s.levelStats.flatMap(l=>{
          const observed=interventions.filter(p=>r.steps[+p.ticket.split('/')[1]-1].level===l.level);
          if(!observed.length)return [];
          const first=observed.find(p=>p.forecast);
          return [{level:l.level,kind:observed[0].type,steps:l.actions,firstSpan:first?.forecast.length??0,
            exact:first?.exact??false,forecasts:observed.filter(p=>p.forecast).length,
            matched:observed.filter(p=>p.exact).length,last:observed.at(-1).terminal&&observed.at(-1).outcome==='credit'}];
        }),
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
  const trained=g=>name!=='cross'&&names.indexOf(g.wave)<=i;
  const known=games.filter(trained),held=games.filter(g=>!trained(g));
  reports.push({name,all:compare(games,name),previous:compare(games,name,i&&name!=='cross'?names[i-1]:'base'),
    trained:compare(known,name),transfer:compare(held,name),group:name==='cross'?
    Object.fromEntries(Object.entries(Object.groupBy(games,g=>g.group)).map(([k,rows])=>[k,compare(rows,name)])):undefined});
}
const summary={source,url:run.url,wallSeconds:(Date.parse(run.updatedAt)-Date.parse(run.createdAt))/1000,
  peak,playMs:sum(reports,t=>t.all.playMs),reports};
writeFileSync(out,JSON.stringify({summary,games})+'\n');
for(const t of reports)console.log(t.name,t.all.won,t.all.complete,t.all.better,t.all.worse,t.transfer.net,t.all.probes);
