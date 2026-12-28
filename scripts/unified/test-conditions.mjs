// Does an operation become effective after a visible intervention?
// Select controls on the two adjacent public scenes alone. Do not use
// the demonstrated second address to select them or add it afterwards.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {save,read,matchSet,digest,evidence,sum} from './harness.mjs';
import {reference} from './teaching-sources.mjs';
import {decode} from './distill-records.mjs';
import {bench,signature} from './interventions.mjs';
import {laboratory} from './branch-tests.mjs';
import {dispatcher} from '../hid/native.mjs';
import {cohort} from './test-natural-actions.mjs';
import {scan,key} from '../../src/gsa/factors/scene.mjs';
import {continuation,linkFacts} from '../../src/gsa/factors/action-chains.mjs';
import {orderEffects} from '../../src/gsa/factors/controlled-pairs.mjs';

const archive=evidence+'U218b-conditions.json.gz';
const file=(folder,c)=>join(folder,c+'.json.gz');
const scene=r=>scan(decode(r.frame,r.w));
const pools=['introduced','affected','neighbor','rest'];
// A representative for each relevant stratum irrespective of whether
// the operation shown by the teacher used it. Sampling has no access
// to an outcome, a menu label, a prior learned policy or a game name.
export function sample(before,p,after,phase){
  const relation=continuation(before,p,after);
  if(!relation)return [];
  const groups=new Map(pools.map(k=>[k,[]]));
  for(const t of after.objects){
    const facts=linkFacts(relation,t.point);
    if(!facts)continue;
    const k=facts.introduced?'introduced':relation.changed.has(t.i)?'affected':
      facts.nearbyEffect?'neighbor':'rest';
    groups.get(k).push(t.point);
  }
  const controls=[];
  for(const [name,points]of groups){
    if(!points.length)continue;
    const n=points.length;
    controls.push({name,n,p:points[Math.floor((phase+1)*.6180339887498949%1*n)]});
  }
  return controls;
}
export function agenda({source:r,trace}){
  const tasks=[],plans=Array.from({length:r.steps.length},()=>new Map());
  let last;
  for(const [i,t]of trace.events.entries()){
    if(t.d!==6){last=undefined;continue}
    const now=scene(t),level=r.steps[i].level;
    if(last&&last.level===level){
      const probes=sample(last.scene,last.p,now,i);
      tasks.push({i,probes});
      for(const {p}of probes)for(const j of [i-1,i])plans[j].set(key(p),p);
    }
    last={scene:now,p:t.xy,level};
  }
  return {tasks,plans};
}
const old=read(evidence+'U216d-physical.json.gz');
const same=(c,p)=>c?.action===6&&c.point.x===p[0]&&c.point.y===p[1];
function earlier(article){
  const {source:r,audit}=article;
  const previous=old.find(t=>t.code===r.code);
  assert.equal(previous.source,r.hash);
  const witnessed=new Map(previous.events.map(t=>[t.i,t]));
  return (i,p)=>{
    const a=audit.rows[i],q=witnessed.get(i);
    assert.equal(q.base,a.before.hash);
    if(same(r.steps[i],p))return {from:'reference',hash:r.steps[i].after,won:a.after.won};
    const candidate=a.forks.find(t=>same(t.command,p));
    if(candidate){
      assert.equal(candidate.restored,q.base);
      return {from:'fork',hash:candidate.result.hash,won:candidate.result.won};
    }
    const known=q.controls.find(t=>key(t.p)===key(p));
    if(known){
      const {hash,won}=known.result;
      return {from:'control',hash,won};
    }
  };
}
export async function paired(article,report=()=>{}){
  const {source:r}=article;
  assert(cohort.includes(r.code));assert.equal(digest(r.steps),r.hash);
  const {tasks,plans}=agenda(article);
  const native=dispatcher(r.seed),b=bench(native,r),lookup=earlier(article),tests=[];
  try{
    let state=await b.prefix(0);
    for(const [i,probes]of plans.entries()){
      assert.equal(signature(state),b.expected(i));
      if(probes.size){
        assert(state.availableActionIds.includes(6));
        const branch=laboratory(b,r,i,state);
        for(const p of probes.values()){
          let result=lookup(i,p);
          if(!result){
            const c={action:6,point:{x:p[0],y:p[1]}};
            const {history,restored,rollbacks}=await branch([c],s=>s.levelsCompleted);
            assert.equal(history.length,1);
            const [t]=history;
            result={from:'probe',hash:t.after,won:t.effect,restored,rollbacks};
          }
          tests.push({i,p,...result});
        }
        if(i%10===0)report(i,tests.length,b.costs.paid);
      }
      state=await b.advance(i);
    }
    assert.equal(state.state,'WIN');
    return {code:r.code,source:r.hash,tasks,tests,costs:b.costs,proof:digest([tasks,tests])};
  }finally{native.close()}
}
export function rows(row,article){
  assert.equal(row.source,article.source.hash);
  const table=new Map(row.tests.map(t=>[t.i+'/'+key(t.p),t]));
  assert.equal(table.size,row.tests.length);
  return row.tasks.map(({i,probes})=>{
    const prev=article.audit.rows[i-1].before,next=article.audit.rows[i].before;
    const goal=article.audit.rows[i].after;
    const entries=probes.map(t=>{
      const a=table.get((i-1)+'/'+key(t.p)),b=table.get(i+'/'+key(t.p));
      const effects=orderEffects(prev.hash,next.hash,a.hash,b.hash,undefined);
      return {...t,old:effects.b,changed:effects.bGivenA,enabled:effects.enables,
        match:b.hash===goal.hash||b.won>next.won,credit:b.won>next.won};
    });
    return {i,entries};
  });
}
export function verify(row,article){
  const {tasks,plans}=agenda(article),lookup=earlier(article);
  assert.deepEqual(tasks,row.tasks);
  assert.equal(row.proof,digest([row.tasks,row.tests]));
  const restored=row.tests.filter(t=>t.from==='probe').length;
  const {paid,repeated,attempted}=row.costs;
  assert.equal(paid,article.source.steps.length+restored+repeated+attempted);
  assert.deepEqual(row.tests.map(({i,p})=>[i,p]),plans.flatMap((m,i)=>[...m.values()].map(p=>[i,p])));
  for(const t of row.tests){
    const result=lookup(t.i,t.p);
    if(result)assert.deepEqual(t,{i:t.i,p:t.p,...result});
    else{
      assert.equal(t.from,'probe');assert.match(t.hash,/^[0-9a-f]{64}$/);
      const before=article.audit.rows[t.i].before;
      assert.equal(t.restored,before.hash);assert(t.rollbacks.length);
      assert(t.won===before.won||t.won===before.won+1);
    }
  }
  return rows(row,article);
}
export function summarize(data,source=reference){
  matchSet(data,cohort);
  const cases=data.flatMap(t=>verify(t,source(t.code)));
  const samples=cases.flatMap(t=>t.entries);
  const metrics=Object.fromEntries(pools.map(name=>{
    const g=samples.filter(t=>t.name===name);
    return [name,{n:g.length,before:g.filter(t=>t.old).length,changed:g.filter(t=>t.changed).length,
      enabled:g.filter(t=>t.enabled).length,disabled:g.filter(t=>t.old&&!t.changed).length,
      match:g.filter(t=>t.match).length,credit:g.filter(t=>t.credit).length}];
  }));
  return {games:data.length,tasks:cases.length,arms:samples.length,tests:sum(data,t=>t.tests.length),
    probes:sum(data,t=>t.tests.filter(r=>r.from==='probe').length),metrics,
    cost:Object.fromEntries(Object.keys(data[0].costs).map(k=>[k,sum(data,t=>t.costs[k])]))};
}
if(import.meta.main){
  const [op,dir,offset='0',stride='1',cache]=process.argv.slice(2);
  if(op==='--run'){
    for(const [j,c]of cohort.entries()){
      if(j%Number(stride)!==Number(offset))continue;
      const path=file(dir,c);
      if(!existsSync(path)){
        const r=cache?read(file(cache,c)):reference(c);
        save(path,await paired(r,(i,n,paid)=>console.log(c,i,n,paid)));
      }
      const row=read(path);console.log(c,'complete',row.tasks.length,row.tests.length,row.costs.paid);
    }
  }else{
    const data=op==='--pack'?cohort.map(c=>read(file(dir,c))):read(archive);
    const report=summarize(data);
    if(op==='--pack')save(archive,data);
    console.log(report);
  }
}
