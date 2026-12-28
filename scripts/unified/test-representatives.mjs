// Coverage upper bound. The selected object is supplied after the
// demonstration for this test only. A successful substitution does not
// mean a pilot has found that object. Use the same point policy as play.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {save,read,evidence,sum,digest,matchSet} from './harness.mjs';
import {successes} from './success-contrasts.mjs';
import {reference} from './teaching-sources.mjs';
import {decode} from './distill-records.mjs';
import {runPath} from './branch-tests.mjs';
import {key,locus,scan,taxicab} from '../../src/gsa/factors/scene.mjs';

export const file=evidence+'U221a-points.json.gz';
const known=read(evidence+'U216d-physical.json.gz');
const matched=read(evidence+'U220c-neighbors.json.gz');
const equal=(a,b)=>key(a)===key(b);
const point=c=>[c.point.x,c.point.y];
export function nominate(scene,p){
  const local=locus(scene,p);
  const candidates=local?[local]:scene.objects;
  if(!candidates.length)return {method:'absent'};
  const best=candidates.reduce((a,b)=>taxicab(a.point,p)<=taxicab(b.point,p)?a:b);
  return {method:!local?'nearest':scene.label(p)===best?'component':'enclosed',p:best.point};
}
export function samples({source,trace,audit}){
  const data=known.find(v=>v.code===source.code),pairs=matched.find(v=>v.code===source.code);
  if(data)assert.equal(data.source,source.hash);
  if(pairs)assert.equal(pairs.source,source.hash);
  const plans=[];
  for(const [i,t]of trace.events.entries()){
    if(t.d!==6)continue;
    const a=audit.rows[i],reference=source.steps[i];
    const {method,p}=nominate(scan(decode(t.frame,t.w)),t.xy);
    assert.deepEqual(t.xy,point(reference));
    assert.equal(t.ref,reference.after);
    const sample={i,method,p,terminal:t.credit,base:a.before.hash,expected:reference.after};
    plans.push(sample);
    if(!p)continue;
    if(equal(p,t.xy)){
      sample.from='identical';sample.after=reference.after;continue;
    }
    const capture=(from,hash)=>{
      if(sample.after)assert.equal(sample.after,hash);
      else Object.assign(sample,{from,after:hash});
    };
    for(const b of a.forks)if(b.command.action===6&&equal(point(b.command),p)){
      assert.equal(b.restored,a.before.hash);capture('audit',b.result.hash);
    }
    const trial=data?.events.find(q=>q.i===i);
    if(trial){
      assert.equal(trial.base,sample.base);
      for(const q of trial.controls)if(equal(p,q.p))capture('prior',q.result.hash);
    }
    const group=pairs?.cases.find(q=>q.i===i);
    if(group){
      assert.equal(group.base,sample.base);
      for(const q of group.trials)if(equal(p,point(q.history[0].cmd)))capture('peer',q.history[0].after);
    }
  }
  return plans;
}
export async function execute(article,plans=samples(article)){
  const r=article.source;
  assert(successes.includes(r.code));assert.equal(digest(r.steps),r.hash);
  const missing=new Map(plans.filter(t=>t.p&&!t.after).map(t=>[t.i,t]));
  if(!missing.size)return {code:r.code,source:r.hash,cases:[],costs:{paid:0}};
  const {costs,cases}=await runPath(r,r.steps,async({i,branch})=>{
    const q=missing.get(i);
    if(!q)return;
    const [x,y]=q.p;
    const proof=await branch([{action:6,point:{x,y}}],s=>s.levelsCompleted);
    return {proof};
  });
  return {code:r.code,source:r.hash,cases,costs};
}
export function verify(article,row,plans=samples(article)){
  const missing=plans.filter(t=>t.p&&!t.after);
  assert.equal(article.source.hash,row.source);
  assert.deepEqual(row.cases.map(t=>t.i),missing.map(t=>t.i));
  const result=new Map();
  for(const [j,t]of missing.entries()){
    const {base,proof}=row.cases[j];
    const [h]=proof.history;
    assert.equal(proof.history.length,1);assert.equal(base,t.base);
    assert.equal(base,proof.restored);assert.equal(h.before,base);
    assert(proof.rollbacks.length);assert.equal(h.cmd.action,6);
    assert.deepEqual(point(h.cmd),t.p);
    result.set(t.i,h.after);
  }
  const {paid,attempted,repeated}=row.costs;
  assert.equal(paid,missing.length?article.source.steps.length+missing.length+attempted+repeated:0);
  return plans.map(t=>({...t,...result.has(t.i)&&{from:'new',after:result.get(t.i)},code:row.code}));
}
export function summary(samples){
  const group=g=>({trials:g.length,exact:g.filter(t=>t.from==='identical').length,
    matched:g.filter(t=>t.after===t.expected).length,changed:g.filter(t=>t.after&&t.after!==t.base).length,
    other:g.filter(t=>t.after&&t.after!==t.expected&&t.after!==t.base).length,
    absent:g.filter(t=>!t.p).length});
  return {total:group(samples),changedPoint:group(samples.filter(t=>t.from!=='identical')),
    finals:group(samples.filter(t=>t.terminal)),
    where:Object.fromEntries(Object.entries(Object.groupBy(samples,t=>t.method)).map(([k,g])=>[k,group(g)])),
    sources:Object.fromEntries(Object.entries(Object.groupBy(samples,t=>t.from??'missing')).map(([k,g])=>[k,g.length]))};
}
if(import.meta.main){
  const [op,dir,cache,arg,count]=process.argv.slice(2);
  const item=c=>cache?read(join(cache,c+'.json.gz')):reference(c);
  const record=c=>join(dir,c+'.json.gz');
  if(op==='--run'){
    for(const [j,c]of successes.entries()){
      if(j%Number(count)!==Number(arg))continue;
      const article=item(c),plans=samples(article);
      const row=existsSync(record(c))?read(record(c)):await execute(article,plans);
      verify(article,row,plans);
      if(!existsSync(record(c)))save(record(c),row);
      if(row.cases.length)console.log(c,row.cases.length,row.costs.paid);
    }
  }else{
    const data=op==='--pack'?successes.map(t=>read(record(t))):read(file);
    matchSet(data,successes);
    const all=data.flatMap(t=>verify(item(t.code),t));
    if(op==='--pack')save(file,data);
    console.log('new cost',sum(data,t=>t.costs.paid),summary(all));
  }
}
