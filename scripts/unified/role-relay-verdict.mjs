// Offline F6 examiner. Prefix and recipient provenance are checked before
// reporting numbers. No controller imports this module.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {frozenBatch} from './open-batches.mjs';
import {registry,openCode} from './discovery-roster.mjs';
import {check,digest,read,save,game,sum} from './harness.mjs';
import {divergence} from './reconstruction-verdict.mjs';
import {asset as live} from './role-recall-verdict.mjs';
import {tailBudget} from './rescue.mjs';
import {settings,arms,pairs} from './role-relay.mjs';
import {acceptToken} from '../../src/gsa/knowledge/common/role-token.mjs';

export const asset='docs/unified/evidence/U750b-relay.json.gz';
const source='6cae0303da3330be8b32eae159994dcfe7329537';
const config={live,source,pairs,settings,arms};
const count=(t,f)=>t.filter(f).length;
const tidy=x=>JSON.parse(JSON.stringify(x));
const timing=ts=>{
  const a=ts.toSorted((a,b)=>a-b);
  const at=p=>a[Math.ceil(a.length*p)-1]??null;
  return {n:a.length,sum:sum(a),p50:at(.50),p95:at(.95),max:at(1)};
};
export function verify(r,{actor,allow},k,h,seal){
  check(r);
  assert.equal(r.opening,h.opening);
  assert.equal(r.code,k.code);
  assert.equal(r.linkage,k.linkage);
  assert.equal(r.proof.hash,r.hash);
  assert.equal(r.proof.count,r.steps.length);
  assert.equal(r.modelSteps,k.steps.length);
  assert.equal(r.modelCredits,k.won);
  assert.equal(r.modelSteps+r.delegated,r.steps.length);
  assert.equal(r.modelCredits+r.delegatedCredits,r.won);
  assert.equal(r.counts.selected,r.modelSteps);
  const n=r.modelSteps;
  assert.deepEqual(r.steps.slice(0,n).map(({film,images,...s})=>s),k.steps);
  for(const [j,event]of k.events.entries()){
    assert.equal(r.events[j].before,digest(event.proof));
    if(j<n)assert.equal(r.events[j].receipt,digest([event.applied,event.review]));
  }
  assert(r.events.every(t=>t.branches<=32&&Object.values(t.bill).every(v=>Number.isSafeInteger(v)&&v>=0)));
  assert.deepEqual(r.decisions,r.steps.map((_,i)=>i<n?'model':'history'));
  const {hand,history:y}=r;
  if(!hand){
    assert(!y&&!r.delegated);
    assert.deepEqual(r.retention,{});
    return;
  }
  assert.equal(y.won,r.delegatedCredits);
  assert.equal(y.memoryDigest,h.memoryDigest);
  assert.equal(hand.won,k.won);
  assert.equal(hand.at,n+1);
  assert.equal(hand.received,n?k.steps.at(-1).after:k.opening);
  assert.equal(hand.used,count(k.steps,s=>s.level===k.won+1));
  assert.deepEqual(hand.remaining,tailBudget(game.get(r.code).budgets,k.won,hand.used));
  assert.equal(k.stopped,'abstention');
  const {held,claims}=r.retention;
  const last=k.events.at(-1).proof;
  assert.equal(claims.prior.length,64);
  assert.deepEqual(claims.asked,last.roles?.question??null);
  assert.deepEqual(claims.offered,last.roles?.offered??[]);
  assert.deepEqual(claims.recognition,last.recognition);
  const present=last.recognition?.status==='present';
  if(present){
    const u=last.recognition;
    assert(!claims.offered.includes('receiver'));
    assert(['earlier','visible'].includes(u.preserve));
    assert.deepEqual(held,[u[u.preserve]]);
    assert.equal(u.earlier.pattern,u.visible.pattern);
    for(const t of [u.earlier,u.visible])assert.deepEqual(t,acceptToken(t));
    assert.deepEqual(u.contrast,{base:u.visible.base!==u.earlier.base,
      channels:u.visible.inks.flatMap((k,i)=>k===u.earlier.inks[i]?[]:[i])});
  }
  assert.equal(held.length,Number(present||claims.offered.includes('receiver')));
  for(const v of held){
    assert.deepEqual(acceptToken(v),v);
    assert.equal(v.pattern,present?last.recognition.earlier.pattern:last.roles.receiver);
    const earlier=k.events.filter(t=>t.review?.credit&&t.review.induction?.measured==='receiver'&&
      t.review.induction.identity===v.pattern);
    assert(new Set(earlier.map(t=>t.proof.scope)).size>=2);
    if(present)for(const t of earlier)assert.deepEqual(t.applied.prospect.mark,last.recognition.earlier);
  }
  if(!n){
    assert.equal(y.decisions,seal.decisions);
    assert.equal(y.questions,seal.questions);
    assert.equal(r.hash,h.hash);return;
  }
  assert.equal(y.allow,allow);
  assert.equal(y.input,digest(held));
  assert.equal(y.notes.length,r.delegated);
  const charged=hand.remaining.map(()=>0);
  for(const [j,note]of y.notes.entries()){
    const s=r.steps[n+j],p=note.request;
    assert.equal(s.action,p.type==='action'?p.actionId:p.type);
    assert.deepEqual(s.point,p.data);
    const idx=s.level-hand.won-1;
    assert(++charged[idx]<=hand.remaining[idx]);
    if(!j){
      assert.equal(note.revision,1);
      assert.deepEqual(note.spatial.landmarks,allow?held.map(t=>digest(t.pattern)):[]);
      assert.deepEqual(note.spatial.laws,[]);
    }
  }
}
function metrics(items,refs){
  const rows=items.map(t=>t.result);
  const active=rows.filter(t=>t.modelSteps&&t.hand);
  const changes=rows.map(r=>r.won-refs.get(r.code).won);
  const actions=rows.flatMap(r=>r.steps);
  const costs=rows.flatMap(r=>r.events);
  return {games:rows.length,full:count(rows,r=>r.finished),won:sum(rows,r=>r.won),levels:sum(rows,r=>r.levels),
    added:sum(changes,v=>Math.max(0,v)),lost:sum(changes,v=>Math.max(0,-v)),
    modelStarts:count(rows,r=>r.modelSteps),modelLevels:sum(rows,r=>r.modelCredits),modelSteps:sum(rows,r=>r.modelSteps),
    tailLevels:sum(rows,r=>r.delegatedCredits),tailSteps:sum(rows,r=>r.delegated),steps:actions.length,
    reset:count(actions,t=>t.action==='reset'),undo:count(actions,t=>t.action==='undo'),
    abstentions:count(rows,r=>r.hand),afterSteps:active.length,
    released:sum(active,r=>r.retention.held.length),used:sum(active,r=>r.history.notes[0]?.spatial.landmarks.length??0),
    peakBranches:Math.max(...costs.map(t=>t.branches)),opportunities:costs.length,
    cost:Object.fromEntries(Object.keys(costs[0].bill).map(k=>[k,sum(costs,t=>t.bill[k])])),
    live:timing(rows.map(t=>t.elapsedMs)),model:timing(rows.map(t=>t.wall)),total:timing(items.map(t=>t.elapsedMs)),
    workerCpuMs:sum(items,t=>t.cpuUs)/1000,workerPeakKiB:Math.max(...items.map(t=>t.peakKiB)),
    tailChildCpuMs:sum(active,t=>(t.history.stats.cpu.user+t.history.stats.cpu.system))/1000,
    tailPeakKiB:Math.max(0,...active.map(t=>t.history.stats.peakKiB))};
}

export function evaluate({items,index},protocol=config){
  const {source,settings,live,arms,pairs}=protocol;
  const h=read('docs/unified/evidence/U722b-intact.json.gz');
  const previous=read(live).items;
  const refs=new Map(h.run.records.map(t=>[t.code,t]));
  const k=new Map(previous.map(t=>[t.origin.code+'/'+t.arm,t.result]));
  const byCode=new Map(registry.map(t=>[t.code,{}]));
  assert.equal(source,index.source);
  assert.equal(digest(settings),index.policy);
  assert.deepEqual(index.arms,arms);
  for(const list of [items,index.receipts,index.plan])assert.equal(list.length,registry.length*arms.length);
  for(const [i,item]of items.entries()){
    const {arm,origin,result:r}=item,{code}=origin;
    assert(arms.includes(arm));
    assert.deepEqual(origin,openCode(r.code));
    assert.deepEqual(index.plan[i],{code,arm});
    assert.equal(item.seal,digest(r));assert.equal(item.seal,index.receipts[i]);
    assert.equal(item.source,index.source);
    assert.equal(item.policy,index.policy);
    assert.equal(item.node,index.node);
    const data=byCode.get(code);
    assert(!data[arm]);data[arm]=r;
    verify(r,pairs[arm],k.get(code+'/'+pairs[arm].actor),refs.get(code),h.seals.find(t=>t.code===code));
  }
  const audit={};
  for(const [code,r]of byCode){
    const h=refs.get(code),toH={};
    for(const a of arms)toH[a]=divergence(r[a],h);
    const changes={};
    for(const [i,a]of arms.entries()){
      for(const b of arms.slice(0,i)){
        if(pairs[a].actor===pairs[b].actor){
          assert.deepEqual(r[a].retention,r[b].retention);
          assert.deepEqual(r[a].hand,r[b].hand);
          assert.deepEqual(r[a].events.slice(0,r[a].modelSteps),r[b].events.slice(0,r[b].modelSteps));
          if(!r[a].retention.held?.length)assert.equal(r[a].hash,r[b].hash);
        }
        const difference=divergence(r[a],r[b]);
        if(difference)changes[a+'/'+b]=difference;
      }
    }
    const z=arms.map(a=>r[a].won);
    const mix=z.length===4?z[3]-z[2]-z[1]+z[0]:null;
    audit[code]={toH,changes,levels:z,mix};
  }
  const stats=Object.fromEntries(arms.map(a=>[a,Object.fromEntries(['A','B','all'].map(g=>
    [g,metrics(items.filter(t=>t.arm===a&&(g==='all'||t.origin.population===g)),refs)]))]));
  return tidy({stats,audit});
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const batch=root?frozenBatch(root,arms):read(out);
  const report=evaluate(batch);
  if(root)save(out,{...batch,report});
  assert.deepEqual(read(out).report,report);
  for(const [arm,{all:t}]of Object.entries(report.stats))console.log(arm,t.full,t.won,
    t.modelLevels,t.tailLevels,t.modelSteps,t.tailSteps,t.steps,t.released,t.used,t.lost,t.workerCpuMs);
}
