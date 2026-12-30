// Examiner only. Preserve the provenance of proposed actions after a
// complete replay, then release counts. There are no per-game outputs.
import assert from 'node:assert/strict';
import {digest,matchSet,selected,read} from './harness.mjs';

const stages=['unobserved','absent','unasked','unsatisfied','forecast','proposed','aligned','intervened'];
const grade={
  outside:1,absent:1,'no-contrast':2,sparse:3,alias:3,unexplained:3,limited:3,
  deferred:4,veto:5,passive:5,aligned:6,changed:7
};
const zeros=keys=>Object.fromEntries(keys.map(k=>[k,0]));
const sum=(xs,k)=>xs.reduce((s,x)=>s+x[k],0);
const scores=()=>({total:0,actualTrue:0,actualFalse:0,truePositive:0,trueNegative:0,majority:0,last:0});
const judged=(m,p,r)=>{
  assert.equal(typeof p.forecast,'boolean');
  assert.equal(typeof r.actual,'boolean');
  assert.equal(p.forecast===r.actual,r.matched);
  m.total++;
  m[r.actual?'actualTrue':'actualFalse']++;
  if(r.matched)m[r.actual?'truePositive':'trueNegative']++;
  m.majority+=Number(r.actual===p.majority);m.last+=Number(r.actual===p.last);
};
export function summarizeEpisodes(rows){
  const levels=Object.fromEntries(stages.map(s=>[s,{seen:0,passed:0,open:0}]));
  const responses=zeros(Object.keys(grade)),qualities=scores(),historical=scores(),extended=scores();
  const status={commands:0,receipts:0,consulted:0,untested:0,mixed:0,noProducer:0,
    asked:0,models:0,compared:0,divided:0,guarded:0,issued:0,changed:0,credit:0,
    afterChange:0,afterRefusal:0,reused:0,accurateReuse:0,changedImmediate:0};
  for(const row of rows){
    const {steps,intents,won,cost}=row;
    const m=row.learning.effectQuestions;
    assert.equal(steps.length,intents.length);
    assert.equal(cost.reduce((s,n)=>s+n,0),steps.length);
    const peak=cost.map(()=>0);
    let asked=0,consulted=0,models=0,changed=0;
    for(const [i,t]of intents.entries()){
      const p=t.effectRequest,r=t.effectAnswer,k=steps[i].level-1;
      assert(k>=0&&k<peak.length);
      status.commands++;
      if(!p){assert(!r);continue}
      assert(r&&typeof r.issued==='boolean');
      assert(Object.hasOwn(grade,p.status));
      const level=grade[p.status];
      peak[k]=Math.max(peak[k],level);
      responses[p.status]++;
      consulted++;
      status.receipts++;status.issued+=+r.issued;
      status.mixed+=+p.contrast;
      if(level===1&&p.contrast)status.noProducer++;
      if(level===2)assert(!p.contrast);
      if(level>=3){assert(p.contrast);asked++}
      if(level>=4){
        models++;
        status.guarded+=+p.locked;
        status.compared+=+(p.alternatives>1);
        status.divided+=+p.opposed;
        assert(p.count>0&&p.alternatives>0);
      }
      if(r.credit)status.credit++;
      if(level===7){
        changed++;
        assert(!p.locked&&p.chosen===p.proposed&&p.chosen!==p.original);
        if(r.issued){
          status.changed++;
          status.changedImmediate+=+!!r.credit;
          if(r.measured)status[r.actual?'afterChange':'afterRefusal']++;
        }
      }else assert.equal(p.original,p.chosen);
      if(r.matched!=null){
        assert(r.measured&&!r.credit);
        judged(qualities,p,r);judged(p.legacy?historical:extended,p,r);
      }
      if(r.reused!=null){
        assert.equal(r.reused,p.omission.ref);
        status.reused++;status.accurateReuse+=+r.matched;
      }
    }
    assert.equal(consulted,m.decisions);
    assert.equal(asked,m.requested);assert.equal(models,m.fitted);assert.equal(changed,m.switched);
    status.consulted+=consulted;status.asked+=asked;status.models+=models;
    status.untested+=steps.length-consulted;
    for(const [k,x]of peak.entries()){
      const item=levels[stages[x]];item.seen++;item[k<won?'passed':'open']++;
    }
  }
  assert.equal(sum(Object.values(levels),'passed'),sum(rows,'won'));
  for(const [k,n] of [['measured',qualities.total],['accurate',qualities.truePositive+qualities.trueNegative],
    ['decisive',status.reused],['mixed',status.mixed],['majority',qualities.majority],['recent',qualities.last]]){
    assert.equal(sum(rows.map(t=>t.learning.effectQuestions),k),n);
  }
  return {status,responses,levels,qualities,historical,extended};
}

const action=t=>[t.action,t.point?.x??null,t.point?.y??null];
// No identity or step leaves this reducer. Require a real divergence at
// the first intervention and a genuine unchanged public prefix.
export function pairedCounts(active,passive,reference){
  assert(active.length===passive.length&&active.length>1);
  const others=new Map(passive.map(t=>[t.code,t]));
  assert.equal(others.size,passive.length);
  const seen=new Set(),stats={paired:0,same:0,diverged:0,changedLevels:0,passedBoth:0,failedBoth:0,
    directGains:0,directLosses:0,gains:0,losses:0,gamesGained:0,gamesLost:0,steps:0,
    beyondReference:0,additionalGames:0};
  for(const t of active){
    const p=others.get(t.code);
    assert(p&&!seen.has(t.code));seen.add(t.code);
    for(const k of ['seed','source','fingerprint','view','levels','opening','memoryDigest'])assert.equal(t[k],p[k]);
    assert.equal(t.hash,digest(t.steps));assert.equal(p.hash,digest(p.steps));
    stats.paired++;stats.steps+=t.steps.length-p.steps.length;
    const limit=Math.min(t.steps.length,p.steps.length);
    let i=0;
    while(i<limit&&digest(t.steps[i])===digest(p.steps[i]))i++;
    if(i===limit){
      assert.equal(t.hash,p.hash);assert.equal(t.won,p.won);
      assert.equal(t.learning.effectQuestions.switched,0);
      stats.same++;continue;
    }
    const a=t.intents[i]?.effectRequest,b=p.intents[i]?.effectRequest;
    assert.equal(t.steps[i].level,p.steps[i].level);
    assert.notDeepEqual(action(t.steps[i]),action(p.steps[i]));
    assert.equal(a?.status,'changed');assert.equal(b?.status,'passive');
    for(const k of ['original','effect','proposed','values','wouldRead','support','criteria','reason','charge'])
      assert.deepEqual(a[k],b[k]);
    assert.equal(a.proposed,a.chosen);assert.equal(b.original,b.chosen);
    assert(t.intents[i]?.effectAnswer?.issued);
    assert(t.intents.slice(0,i).every(x=>x.effectRequest?.status!=='changed'));
    stats.diverged++;
    const k=t.steps[i].level,y=t.won>=k,z=p.won>=k;
    stats[y?z?'passedBoth':'directGains':z?'directLosses':'failedBoth']++;
    stats.changedLevels+=+(y!==z);
    stats.gains+=Math.max(0,t.won-p.won);stats.losses+=Math.max(0,p.won-t.won);
    stats.gamesGained+=+(t.finished&&!p.finished);stats.gamesLost+=+(!t.finished&&p.finished);
    const floor=reference?.get(t.code);
    if(floor!=null){
      stats.beyondReference+=Math.max(0,t.won-Math.max(p.won,floor));
      stats.additionalGames+=+(t.finished&&!p.finished&&floor<t.levels);
    }
  }
  return stats;
}
export function examine(active,passive,session){
  matchSet(active,selected.all);
  const report=summarizeEpisodes(active);
  if(!passive)return report;
  matchSet(passive,selected.all);
  let reference;
  if(session?.floor&&session.anchor==='U447z'){
    const codes=active.map(r=>r.code).sort();
    assert.equal(codes.length,session.floor.length);
    assert.equal(digest(codes.map((c,i)=>[c,session.floor[i]])),
      read('docs/unified/evidence/U447z-verdict.json').footprint);
    const open=new Set(read('docs/unified/distillation/active-hid.json').rows.map(r=>r.code));
    reference=new Map(codes.flatMap((c,i)=>open.has(c)?[]:[[c,session.floor[i]]]));
  }
  return {...report,paired:pairedCounts(active,passive,reference),referenceChecked:!!reference};
}
