// Post-run accounting. Only explicit, fixed development receipts.
import './closed.mjs';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {pathToFileURL} from 'node:url';
import {digest,registry,openCode,sum,game,evidence} from './admissions.mjs';
import {arms,parameters,spent,audit} from './relay.mjs';

export const source='2dc43929d5a3b03454550b34d7384e595d115a42';
export const archive=evidence+'U926c-comparison.json.gz';
const scratch='../u-lab/U926-relay/';
const file=name=>JSON.parse(gunzipSync(readFileSync(name)));
const cnt=(xs,f)=>xs.filter(f).length;
const cpu=x=>x?x.user+x.system:0;
const peak=xs=>xs.reduce((n,x)=>Math.max(n,x),0);
const hist='history',base='active';
export function pack(){
  const index=file(scratch+'index-'+arms.join(',')+'.json.gz');
  const room=file(scratch+'room.json.gz');
  const items=index.plan.map(({arm,code})=>{
    openCode(code);assert(arms.includes(arm));
    return file(scratch+arm+'/'+code+'.json.gz');
  });
  return {index,room,items};
}
export function validate({index,items,room},names=arms,policy=parameters,revision=source){
  assert.equal(index.source,revision);
  assert.equal(index.policy,digest(policy));
  assert.equal(room.manifest.seal,policy.room);
  assert.equal(digest(room.manifest.listing),policy.room);
  assert.deepEqual(room.parameters,policy);
  assert(Number.isSafeInteger(index.count)&&index.count>=1&&index.count<=4);
  assert(Number.isFinite(index.elapsedMs)&&index.elapsedMs>0);
  assert.deepEqual(index.arms,names);
  const expected=registry.flatMap(({code},i)=>names.map((_,j)=>({code,arm:names[(i+j)%names.length]})));
  assert.deepEqual(index.plan,expected);assert.equal(items.length,expected.length);
  assert.deepEqual(items.map(t=>t.seal),index.receipts);
  for(const [i,{arm,origin,source,node,result,seal,policy:stamp}]of items.entries()){
    const {code}=result;
    assert.deepEqual(origin,openCode(code));
    assert.deepEqual({code,arm},expected[i]);assert.equal(source,index.source);
    assert.equal(node,index.node);assert.equal(stamp,index.policy);
    assert.equal(seal,digest(result));
    for(const n of ['elapsedMs','peakKiB','cpuUs'])assert(Number.isFinite(items[i][n])&&items[i][n]>0);
  }
}

function score(xs){
  const games=xs.length,zero=cnt(xs,x=>!x.won),full=cnt(xs,x=>x.finished);
  const closed=sum(xs,x=>x.finished?x.won:0),partial=sum(xs,x=>!x.finished?x.won:0);
  const won=sum(xs,x=>x.won),steps=sum(xs,x=>x.steps.length);
  const middle=cnt(xs,x=>x.won>0&&!x.finished);
  assert.equal(zero+full+middle,games);
  assert.equal(closed+partial,won);
  return {games,levels:sum(xs,x=>x.levels),won,full,steps,zero,middle,closed,partial};
}
export function accounts(items){
  const rows=items.map(x=>x.result);
  const money=(who,receipts)=>{
    const data=receipts.filter(t=>t.who===who);
    const bills=data.map(t=>spent(t.before,t.left));
    return {calls:data.length,actions:cnt(data,r=>!!r.committed),credits:cnt(data,r=>r.credit),
      ceased:cnt(data,r=>!!r.lack),branches:sum(data,r=>r.branches),
      work:Object.fromEntries(Object.keys(bills[0]??{}).map(k=>[k,sum(bills,x=>x[k])]))};
  };
  const receipts=rows.flatMap(x=>x.receipts);
  const K=money('K',receipts),H=money('H',receipts);
  const whole=score(rows);
  assert.equal(H.actions+K.actions,whole.steps);
  assert.equal(H.credits+K.credits,whole.won);
  const handed=rows.filter(x=>x.hand),reasons=Object.groupBy(handed,x=>x.hand.reason);
  const all=rows.flatMap(r=>r.steps);
  const cpuK=sum(rows,x=>cpu(x.K?.state.cpu)),cpuH=sum(rows,x=>cpu(x.H?.cpu)+cpu(x.interruption?.first.cpu));
  const hostCPU=sum(items,t=>t.cpuUs);
  return {...whole,K,H,peakBranch:peak(receipts.map(t=>t.branches+(t.prior??0))),
    undo:cnt(all,x=>x.action==='undo'),reset:cnt(all,x=>x.action==='reset'),
    menuSeven:cnt(all,x=>x.action===7),replayed:sum(rows,x=>x.proof.count),
    soleK:cnt(rows,x=>!x.hand&&x.finished),soleH:cnt(rows,x=>x.hand?.at===1&&x.finished),
    mixed:cnt(rows,x=>x.hand?.at>1&&x.finished),
    hands:Object.fromEntries(Object.entries(reasons).map(([k,v])=>[k,v.length])),
    stops:Object.fromEntries(Object.entries(Object.groupBy(rows,x=>x.stop)).map(([k,v])=>[k,v.length])),
    byGroup:Object.fromEntries(['A','B'].map(p=>[p,score(rows.filter(t=>openCode(t.code).population===p))])),
    cpuK,cpuH,hostCPU,readerCPU:cpuK+cpuH,accountedCPU:hostCPU+cpuK+cpuH,
    readerKiB:peak(rows.map(t=>Math.max(t.H?.peakKiB??0,t.K?.state.peakKiB??0,t.interruption?.first.peakKiB??0))),
    hostKiB:peak(items.map(t=>t.peakKiB)),sumCaseMs:sum(items,t=>t.elapsedMs),maxCaseMs:peak(items.map(t=>t.elapsedMs))};
}
const action=s=>s&&[s.action,s.point?.x??null,s.point?.y??null,s.after];
export function compare(prior,current){
  assert.equal(prior.length,current.length);
  const rows=current.map(y=>{
    const x=prior.find(t=>t.code===y.code);
    assert(x&&x.seed===y.seed&&x.levels===y.levels&&x.opening===y.opening);
    let common=0;
    while(common<Math.min(x.steps.length,y.steps.length)&&digest(action(x.steps[common]))===digest(action(y.steps[common])))common++;
    const delta=y.won-x.won,change=+y.finished-Number(x.finished),equal=common===x.steps.length&&common===y.steps.length;
    return {code:y.code,won:y.won,delta,change,common,equal,
      first:equal?null:{at:common+1,prior:action(x.steps[common])??null,current:action(y.steps[common])??null},
      commands:y.steps.length-x.steps.length};
  });
  return {identical:cnt(rows,r=>r.equal),common:sum(rows,r=>r.common),commands:sum(rows,r=>r.commands),
    added:sum(rows,r=>Math.max(0,r.delta)),lost:sum(rows,r=>Math.max(0,-r.delta)),
    firstPlus:cnt(rows,r=>r.delta>0),firstMinus:cnt(rows,r=>r.delta<0),
    downstreamPlus:sum(rows,r=>Math.max(0,r.delta-1)),downstreamMinus:sum(rows,r=>Math.max(0,-r.delta-1)),
    newGames:rows.filter(t=>t.change===1).map(t=>t.code),lostGames:rows.filter(t=>t.change===-1).map(t=>t.code),rows};
}
// Development only. Attribute each action to the level actually played.
// Costs at an unreachable level stay absent, never an inferred attempt.
export function segments(prior,current){
  const result={};
  for(const y of current){
    const x=prior.find(t=>t.code===y.code);
    assert(x&&x.seed===y.seed&&x.levels===y.levels&&x.opening===y.opening);
    for(let l=0;l<y.levels;l++){
      const group=l<x.won?(l<y.won?'both':'lost'):(l<y.won?'added':'neither');
      const w=result[group]??={levels:0,prior:0,current:0,attempts:[0,0]};
      w.levels++;
      if(l<x.cost.length){w.prior+=x.cost[l];w.attempts[0]++}
      if(l<y.cost.length){w.current+=y.cost[l];w.attempts[1]++}
    }
  }
  for(const [key,rows]of [['prior',prior],['current',current]])
    assert.equal(sum(Object.values(result),w=>w[key]),sum(rows,r=>r.steps.length));
  return result;
}
export function priorTable(){
  const {run}=file(evidence+'U722b-intact.json.gz');
  assert.equal(run.manifest.source,'5ed49b8d5eed6533df53c833e6c0c0db76cdc551');
  assert.equal(run.records.length,40);
  return run.records;
}
export function inspectReceipts(rows){
  const {items}=file(evidence+'U924b-general.json.gz');
  const cases={},events={switched:[],unmeasured:[],contradicted:[],revised:[],initial:[],tight:[]};
  for(const {arm,result:x} of items){
    if(!['active','empty'].includes(arm))continue;
    const y=rows[arm].find(t=>t.code===x.code);
    assert.equal(y.proof.physical,x.proof.physical);
    assert.equal(y.won,x.won);assert.deepEqual(y.proof.reached,x.proof.reached);
    assert.equal(y.receipts.length,x.events.length);
    for(const [j,e] of x.events.entries()){
      const t=y.receipts[j];assert.equal(t.fingerprint,digest(e));
      assert.equal(t.remaining,e.proof.remaining);
      if(!j&&t.lack)events.initial.push({code:x.code,arm,reason:t.lack});
      if(arm!=='active')continue;
      const base={code:x.code,at:j+1,left:t.remaining,level:x.steps[j]?.level??x.won+1};
      if(t.lack&&Object.values(t.left).includes(0))
        events.tight.push({...base,reason:t.lack,balance:t.left});
      if(!e.review||e.review.credit)continue;
      for(const q of e.review.reads){
        if(q.status==='unmeasured'||q.status==='contradicted')
          events[q.status].push({...base,relation:q.relation??null});
        if(q.revision)events.revised.push({...base,revision:q.revision});
        if(q.actual?.turn==null||x.steps[j]?.action!==6||!j||x.steps[j-1].level!==base.level)continue;
        const from=x.events[j-1].review.reads.find(r=>r.actual?.turn!=null)?.actual.turn;
        if(from!=null&&from!==q.actual.turn)
          events.switched.push({...base,from,to:q.actual.turn});
      }
    }
    (cases[arm]??=[]).push(y.code);
  }
  for(const f of ['active','empty'])assert.equal(new Set(cases[f]).size,40);
  return events;
}
export function evaluate(input){
  validate(input);
  const totals={},rows={},comparisons={};
  for(const a of arms){
    const used=input.items.filter(t=>t.arm===a);
    rows[a]=used.map(t=>audit(a,t.result));
    totals[a]=accounts(used);
    assert.equal(totals[a].games,40);
    assert.equal(totals[a].levels,270);
    assert.equal(totals[a].steps,totals[a].replayed);
  }
  const prior=priorTable();
  for(const name of [hist,'meter'])for(const r of rows[name]){
    const p=prior.find(t=>t.code===r.code);
    assert.equal(game.get(p.code).memoryDigest,p.memoryDigest);
    assert.equal(p.hash,r.hash);assert.deepEqual(r.proof.reached,p.reached);
    assert.equal(r.proof.physical,p.physical);assert.deepEqual(r.H.stats,p.advice);
  }
  const checks=inspectReceipts(rows);
  for(const a of arms){
    comparisons[a]={};
    for(const k of [hist,'empty',base])comparisons[a][k]=compare(rows[k],rows[a]);
    if(['decline','credit','reserve','restart'].includes(a)){
      for(const x of rows[a]){
        const y=rows[base].find(t=>t.code===x.code);
        const prefix=x.receipts.filter(t=>t.who==='K');
        assert.deepEqual(prefix,y.receipts.slice(0,prefix.length));
        if(!x.hand)assert.equal(x.hash,y.hash);
        else assert(x.hand.at===prefix.filter(t=>!!t.committed).length+1);
      }
    }
  }
  assert.equal(comparisons.restart.active.identical,40);
  return {totals,comparisons,checks,
    cases:input.items.length,commands:sum(input.items,t=>t.result.steps.length),
    sessions:sum(input.items,t=>+!!t.result.H+Number(!!t.result.K))};
}
export function verify(data){
  const report=evaluate(data);
  assert.deepEqual(JSON.parse(JSON.stringify(report)),data.report);
  return report;
}
export function record(path,body){
  writeFileSync(path,gzipSync(JSON.stringify(body)+'\n',{level:9}),{flag:'wx'});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  if(process.argv[2]==='--write'){
    const body=pack();body.report=evaluate(body);record(archive,body);
  }
  const r=verify(file(archive));
  console.log(r.cases,r.commands,r.sessions);
  for(const [name,x]of Object.entries(r.totals))
    console.log(name,x.won,x.full,x.steps,x.readerCPU,x.readerKiB,x.hands);
}
