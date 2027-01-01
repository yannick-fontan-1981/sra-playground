// Audit only. Compare the elected relation and the actual public move
// on a common prefix. No forecast or move returns to an autonomous run.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {identity,schedule} from './historical-withdrawals.mjs';
import {ledger,reference} from './distillation-sources.mjs';
import {openCode} from './discovery-roster.mjs';
import {read,digest,save,check} from './harness.mjs';
import {inspect,pathFor} from './panel.mjs';
import {replay} from './replay.mjs';

export const source='05206bcb52eb3edb752bc95aad8ee21d6a1451db';
export const authority='docs/unified/evidence/U769b-authority.json.gz';
const sum=(xs,f)=>xs.reduce((s,v)=>s+f(v),0);
const command=s=>[s.action,s.point?.x??null,s.point?.y??null];
const tag=t=>t.relation??t.host;
const union=(x,k)=>Object.fromEntries([...Map.groupBy(x,k)].map(([v,a])=>[v,a.length]));
const seal=x=>assert.match(x,/^[0-9a-f]{64}$/);

export function assemble(root){
  const study=read(join(root,'study.json.gz'));
  const {base,plan}=study;
  assert.equal(base.source,source);
  assert.deepEqual(plan,schedule());
  const rows=plan.map(({code,policy})=>{
    openCode(code);
    const packet=read(pathFor(root,policy,'native',code));
    const r=inspect(packet,{...base,policy,view:'native'});
    const {receipt:{unified,memoryDigest}}=packet;
    const events=unified.decisions.map((d,i)=>{
      const q=d.modeling?.question;
      if(!q){
        assert(['undo','reset'].includes(r.steps[i].action));
        return {host:r.steps[i].action};
      }
      assert.match(q.relation,/^[a-zA-Z]+$/);
      return {relation:q.relation};
    });
    const proof=read(join(root,'proof',policy,code+'.json.gz'));
    return {r,events,memoryDigest,proof};
  });
  return {version:1,study,rows};
}
function verifyRow(row,index,study,old,published,referenceEvents){
  const {base,plan,receipts}=study,t=plan[index];
  const {r,events,memoryDigest,proof}=row;
  const {code,policy,relation}=t;
  assert.equal(openCode(code).rights,'development-native');
  check(r);
  assert.equal(r.source,source);
  assert.equal(r.fingerprint,base.fingerprint);
  assert.equal(r.view,'native');
  assert.equal(r.policy,policy);
  assert.equal(r.code,code);
  assert.equal(old.opening,r.opening);
  assert.equal(old.seed,r.seed);
  assert.equal(old.memoryDigest,memoryDigest);
  assert(Number.isFinite(r.cpuUs)&&r.cpuUs>=0&&r.peakKiB>0&&r.ms>=0);
  seal(r.receipt);seal(r.audit);
  assert.equal(events.length,r.steps.length);
  for(const [i,e]of events.entries()){
    if(typeof r.steps[i].action==='string')assert.deepEqual(e,{host:r.steps[i].action});
    else assert.match(e.relation,/^[a-zA-Z]+$/);
  }
  if(!relation){
    assert.equal(r.hash,old.hash);
    assert.equal(r.audit,published.decisions);
    assert.deepEqual(events.map(tag),referenceEvents.map(tag));
  }
  const reached=r.cost.slice(0,r.won).map((_,i)=>sum(r.cost.slice(0,i+1),t=>t));
  const physical={code,view:r.view,hash:r.hash,count:r.steps.length,
    physical:digest(r.steps.map(command)),reached,won:r.won,state:r.state};
  assert.deepEqual(proof,{...t,source,seal:r.receipt,physical});
  assert.deepEqual(receipts[index],{code,policy,seal:r.receipt,proof:digest(proof)});
}
export function compare(a,b,relation){
  const h=a.r,r=b.r;
  assert.equal(h.code,r.code);
  assert.equal(h.opening,r.opening);
  assert.equal(h.seed,r.seed);
  let role=null,motion=null;
  for(let i=0;i<Math.max(h.steps.length,r.steps.length);++i){
    const x=h.steps[i],y=r.steps[i];
    const from=x?tag(a.events[i]):'stop',to=y?tag(b.events[i]):'stop';
    const entry={at:i+1,level:(x??y).level,from,to};
    if(!role&&from!==to)role=entry;
    if(!x||!y||JSON.stringify(command(x))!==JSON.stringify(command(y))){
      motion={...entry,before:x?command(x):null,after:y?command(y):null};
      break;
    }
    // The same physical move must receive the same public return until
    // the first difference, otherwise a causal contrast is invalid.
    assert.deepEqual(x,y);
  }
  const times=a.events.filter(e=>tag(e)===relation).length;
  const remaining=b.events.filter(e=>tag(e)===relation).length;
  assert(times>0);
  if(!motion)assert.equal(h.hash,r.hash);
  return {code:r.code,relation,times,remaining,role,motion,unchanged:h.audit===r.audit,
    reference:h.steps.length,steps:r.steps.length,cpu:[h.cpuUs,r.cpuUs],levels:r.levels,won:r.won,
    lost:h.won-r.won,controls:b.events.filter(t=>t.host).length};
}
export function verdict(data=read(authority)){
  const {version,study,rows}=data;
  assert.equal(version,1);
  assert.equal(study.identity,identity);
  assert.equal(study.base.source,source);
  assert.deepEqual(study.plan,schedule());
  assert.equal(study.plan.length,rows.length);
  assert.equal(study.receipts.length,rows.length);
  const prior=read(reference),declared=read(ledger);
  const refs=new Map(),pairs=[];
  for(const [i,row]of rows.entries()){
    const {code,relation}=study.plan[i];
    verifyRow(row,i,study,prior.run.records.find(x=>x.code===code),
      prior.seals.find(x=>x.code===code),declared.rows.find(x=>x.code===code).events);
    if(!relation)refs.set(code,row);
    else pairs.push(compare(refs.get(code),row,relation));
  }
  const costs=xs=>({actions:sum(xs,t=>t.events.length),cpuMs:Math.round(sum(xs,t=>t.r.cpuUs)/1000),
    restorations:union(xs.flatMap(t=>t.events.filter(e=>e.host)),e=>e.host),
    peakKiB:Math.max(...xs.map(t=>t.r.peakKiB))});
  const survivors=pairs.filter(t=>t.remaining);
  const loss=pairs.filter(t=>t.lost),free=pairs.filter(t=>!t.lost&&!t.remaining);
  const byRelation=union(loss,t=>t.relation),byGame=union(loss,t=>t.code);
  const info={source,controls:costs([...refs.values()]),total:costs(rows),
    comparisons:pairs.length,decisions:pairs.filter(t=>t.motion).length,
    replacement:pairs.filter(t=>t.role).length,unchanged:pairs.filter(t=>t.unchanged).length,
    survivors:union(survivors,t=>t.relation),loss:loss.length,byRelation,byGame,
    affected:Object.keys(byGame).length,free:free.length,
    smaller:free.filter(t=>t.steps<t.reference).length,larger:free.filter(t=>t.steps>t.reference).length};
  return {info,pairs,refs};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [input,out=authority]=process.argv.slice(2);
  const data=input&&input!=='--replay'?assemble(input):read(out);
  const {info}=verdict(data);
  if(input==='--replay'){
    for(const {r,proof}of data.rows)assert.deepEqual(await replay(r),proof.physical);
  }else if(input){
    if(!existsSync(out))save(out,data);
    assert.equal(digest(read(out)),digest(data));
  }
  console.log(digest(data),info);
}
