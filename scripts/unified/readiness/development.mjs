// Offline development inventory. No native runner, scenario loader,
// qualification entry, supplied input path or caller-defined population.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {pathToFileURL} from 'node:url';

const base='docs/unified/evidence/';
const sources=Object.freeze({
  'U828-integrated':'60fe2924bdb990cdaefaae28bbbe070f270252ec1edea4739565357150d26ebb',
  'U924b-general':'f928b92c0c3be1142bd90a86778b1ce2b0388e03359acd2137e956140e30b9b2',
  'U924b-levels':'86dabd52d6849eb9baadfc6a4340fc9b9f098b57eb993a3ed746f2b18fe1beef'
});
export const output=base+'U926a-development.json';
const hash=buf=>createHash('sha256').update(buf).digest('hex');
const digest=x=>hash(JSON.stringify(x));
function input(stem){
  assert(Object.hasOwn(sources,stem));
  const b=readFileSync(base+stem+'.json.gz');
  assert.equal(hash(b),sources[stem]);
  return JSON.parse(gunzipSync(b));
}
const sum=(xs,f=t=>t)=>xs.reduce((a,t,i)=>a+f(t,i),0);
const compare=(x,y)=>String(x.code).localeCompare(String(y.code),'en');
const key=({code,levels,opening,seed,set})=>({code,levels,opening,seed,set});
function validate(xs){
  assert(xs.length>0&&new Set(xs.map(r=>r.code)).size===xs.length);
  for(const x of xs){
    assert(Number.isSafeInteger(x.levels)&&x.levels>0);
    assert(Number.isSafeInteger(x.won)&&x.won>=0&&x.won<=x.levels);
    assert.equal(x.complete,x.won===x.levels);
    assert.equal(x.native,true);
    for(const f of ['steps','undo','reset'])assert(Number.isSafeInteger(x[f])&&x[f]>=0);
    assert(x.steps>=x.undo+x.reset);
  }
}
export function compareDevelopment(left,right){
  validate(left);validate(right);
  const a=[...left].sort(compare),b=[...right].sort(compare);
  assert.deepEqual(a.map(key),b.map(key));
  const extend=f=>{
    const diffs=b.map((t,i)=>f(t)-f(a[i]));
    const from=sum(a,f),to=sum(b,f);
    const gained=sum(diffs,d=>Math.max(0,d)),lost=sum(diffs,d=>Math.max(0,-d));
    assert.equal(to-from,gained-lost);
    return {from,to,gained,lost,delta:to-from};
  };
  const levels=extend(t=>t.won),games=extend(t=>Number(t.complete));
  const finish=b.filter(t=>t.complete),partial=b.filter(t=>!t.complete&&t.won>0);
  const split={none:b.filter(t=>!t.won).length,partial:partial.length,complete:finish.length,
    creditsComplete:sum(finish,t=>t.won),creditsPartial:sum(partial,t=>t.won)};
  assert.equal(split.none+split.partial+split.complete,b.length);
  assert.equal(split.creditsComplete+split.creditsPartial,levels.to);
  return {levels,games,split,noLoss:!levels.lost&&!games.lost,
    commands:{before:sum(a,t=>t.steps),after:sum(b,t=>t.steps)},
    same:b.filter((r,i)=>r.commands&&r.commands===a[i].commands).length,
    undo:sum(b,t=>t.undo),reset:sum(b,t=>t.reset)};
}
// Prefix units are identical public commands and resulting frame hashes.
// Never assign the same causal status to later credits by subtraction.
function costs(batch,arm){
  const before=batch.items.filter(t=>t.arm==='empty').map(t=>t.result);
  const active=batch.items.filter(t=>t.arm===arm).map(t=>t.result);
  const prefix={base:0,alternative:0,equal:0},paths={};
  function add(k,r,i){
    const ok=r.won>i,entered=r.cost[i]!=null;
    const z=paths[k]??={size:0,opened:0,credits:0,steps:0};
    z.size++;z.opened+=Number(entered);z.credits+=Number(ok);
    z.steps+=r.cost[i]??0;
  }
  let known=0,downstream=0;
  for(const r of active){
    const v=before.find(t=>t.code===r.code);
    assert.equal(r.levels,v.levels);
    let index=0;
    while(index<Math.min(v.steps.length,r.steps.length)&&
      JSON.stringify(r.steps[index])===JSON.stringify(v.steps[index]))index++;
    prefix.equal+=index;prefix.base+=v.steps.length-index;prefix.alternative+=r.steps.length-index;
    if(r.won>v.won){known++;downstream+=r.won-v.won-1}
    for(let i=0;i<r.levels;i++){
      const key=v.won>i?r.won>i?'both':'lost':r.won>i?'added':'neither';
      add('reference-'+key,v,i);add('candidate-'+key,r,i);
    }
  }
  const report=batch.report[arm];
  return {prefix,paths,firstPositive:known,downstream,queries:report.queries,
    cpu:report.measuredCpuMs,cpuWithBoot:report.cpuMs,peak:report.readerPeakKiB,
    consideration:report.consider,spent:report.spent,branches:report.branches};
}
export function development(){
  const old=input('U828-integrated'),batch=input('U924b-general'),ledger=input('U924b-levels');
  const first=old.matrix.H.list;
  const controls=Object.fromEntries(['H','K','F'].map(k=>[k,old.matrix[k].list.map(t=>({...t,native:true}))]));
  const approved=new Map(first.map(t=>[t.code,t]));
  assert.equal(approved.size,40);assert.equal(sum(first,t=>t.levels),270);
  const cases=Object.groupBy(ledger.table,t=>t.code);
  assert.equal(Object.keys(cases).length,40);
  const native={};
  for(const [arm,field] of Object.entries({empty:'reference',previous:null,active:'trained',restart:'trained',passive:null,unlinked:null})){
    native[arm]=batch.items.filter(t=>t.arm===arm).map(({source,result:r})=>{
      const row=approved.get(r.code),lines=cases[r.code];
      assert.equal(source,ledger.source);assert.equal(r.view,'native');
      assert.equal(r.proof.view,'native');assert.equal(r.proof.hash,r.hash);
      assert.equal(r.hash,digest(r.steps));
      assert.equal(r.proof.count,r.steps.length);assert.equal(r.proof.won,r.won);
      assert.equal(r.proof.state,r.state);
      assert.equal(r.room,batch.room.manifest.seal);
      assert.equal(lines.length,row.levels);
      assert.deepEqual(lines.map(t=>t.level),Array.from({length:row.levels},(_,i)=>i+1));
      // The old 'historical' status refers to K at the initial survey.
      // H comes from the independently verified historical edition.
      assert(lines.every(t=>t.group===row.set));
      assert.equal(row.won,row.levels);
      assert.deepEqual(r.proof.reached,r.cost.slice(0,r.won).map((_,i)=>sum(r.cost.slice(0,i+1))));
      assert.equal(sum(r.cost),r.steps.length);
      if(field){
        assert.equal(sum(lines,t=>+(t[field].status==='credit')),r.won);
        assert.equal(sum(lines,t=>t[field].n??0),r.steps.length);
      }
      assert(r.steps.every(t=>Number.isInteger(t.action)&&t.action>=1&&t.action<=7));
      return {code:r.code,set:row.set,levels:r.levels,seed:r.seed,opening:r.opening,
        won:r.won,complete:r.state==='WIN',steps:r.steps.length,undo:0,reset:0,native:true,menuSeven:r.steps.filter(t=>t.action===7).length,hash:r.hash,commands:digest(r.steps.map(t=>[t.level,t.action,t.point?[t.point.x,t.point.y]:null,t.after]))};
    });
  }
  assert.deepEqual([...native.active].sort(compare),[...native.restart].sort(compare));
  const measure=(a,b)=>Object.fromEntries(['A','B','both'].map(arm=>{
    const use=t=>arm==='both'||arm===t.set;
    return [arm,compareDevelopment(a.filter(use),b.filter(use))];
  }));
  const evidence=Object.fromEntries(['H','K','F'].map(k=>[k,old.sources[k].revision]));
  const paid=batch.report.active;
  const summary={scope:'A+B only',sources,evidence,student:{source:ledger.source,
    seal:batch.room.manifest.seal,lessons:batch.room.arms.active.lessons.length,
    instruction:digest(batch.room.arms.active),
    restart:'same step hashes, fresh process',spent:paid.spent,branches:paid.branches},
    paired:digest(first.map(key).sort(compare)),
    compatibility:Object.fromEntries(Object.entries({...controls,...native}).map(([k,v])=>[k,measure(controls.H,v)])),
    menuSeven:sum(native.active,t=>t.menuSeven),
    costs:Object.fromEntries(Object.keys(native).map(k=>[k,costs(batch,k)])),
    history:Object.fromEntries(['H','K','F'].map(k=>[k,old.matrix[k].table.all])),
    againstPrior:measure(native.previous,native.active),
    againstEmpty:measure(native.empty,native.active),
    relay:{student:old.matrix.F.table.all.fromK,history:old.matrix.F.table.all.fromH},
    qualification:'unassessed',activation:false};
  assert.equal(summary.relay.student+summary.relay.history,270);
  return summary;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  assert(process.argv.length===2||process.argv.length===3&&process.argv[2]==='--write');
  const v=development();
  if(process.argv[2]==='--write')writeFileSync(output,JSON.stringify(v,null,2)+'\n',{flag:'wx'});
  assert.deepEqual(JSON.parse(readFileSync(output)),v);
  for(const [key,condition] of Object.entries(v.compatibility))
    console.log(key,condition.both.levels.to,condition.both.games.to,condition.both.commands.after);
  console.log(digest(v));
}
