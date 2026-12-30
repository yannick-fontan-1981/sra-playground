// Pair public, already-admitted episodes with their withdrawals. The
// masked comparison consumes only whole-panel verdicts. Neither data set
// is supplied to the agent. This report never opens a masked trajectory.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {read,digest,sum,evidence} from './harness.mjs';
import {games,policies,frozen} from './transport-transfer.mjs';

const root='docs/unified/transport/',result=root+'resultats.json';
const book=file=>read(root+file);
const code=(a,b)=>digest(a)===digest(b);
const unique=xs=>[...new Set(xs)];
function total(list,metric){
  const filtered=list.filter(t=>Number.isSafeInteger(t[metric]));
  if(filtered.length)return sum(filtered,t=>t[metric]);
}
function metrics(r,reference){
  assert.equal(r.source,frozen);
  const names=['support','matchings','removed','expanded','checks','refused','blocked','ranked',
    'developed','pricing','recipients','verified','reused','temporary'];
  const calculations=Object.fromEntries(names.flatMap(k=>{
    const count=total(r.metrics,k);
    return count==null?[]:[[k,count]];
  }));
  const action=s=>[s.level,s.action,s.point];
  const changed=r.steps.flatMap((t,i)=>code(action(t),action(reference.steps[i]))?[]:[i+1]);
  return {won:r.won,gestures:r.steps.length,changed,calculations};
}
export function admissions(transfer){
  const {episodes,runs}=transfer;
  assert.equal(digest(episodes),transfer.hash);
  assert.equal(episodes.length,runs.length);
  const same=k=>{const values=unique(episodes.map(t=>t[k]));assert.equal(values.length,1);return values[0]};
  const overviews=[];
  for(const name of games){
    const get=(id,view='native')=>episodes.find(t=>t.code===name&&t.view===view&&t.id===id);
    const control=get('control'),active=get('active');
    assert.equal(control.audit,get('neither').audit);
    const withdrawal=name==='HANO'?'noContinuation':'noReservation';
    assert.equal(control.audit,get(withdrawal).audit);
    assert.notEqual(control.audit,active.audit);
    const interventions=Object.fromEntries(Object.keys(policies).map(id=>{
      const r=get(id);
      assert.equal(r.policy,'counted-'+policies[id]);
      assert.deepEqual(r.cost,control.cost);
      return [id,metrics(r,control)];
    }));
    const representations={};
    for(const view of ['native','mirror','combined','palette']){
      const a=get('active',view),b=get('control',view);
      const run=r=>runs.find(z=>z.id===r.id&&z.view===view&&z.code===name);
      for(const r of [a,b]){
        assert.equal(r.memory,control.memory);
        assert.equal(run(r).count,r.steps.length);
        assert.equal(run(r).state,'WIN');
        assert.equal(run(r).hash,r.hash);
        assert.equal(r.opening,b.opening);
        assert.deepEqual(r.cost,control.cost);
      }
      representations[view]={changed:metrics(a,b).changed,physicalChange:run(a).physical!==run(b).physical};
    }
    overviews.push({code:name,costs:control.cost,budgets:control.budgets,memory:control.memory,
      withdrawal,interventions,representations});
  }
  const a=episodes.filter(t=>t.id==='active'&&t.view==='native');
  return {source:same('source'),node:same('node'),inputs:same('fingerprint'),modules:same('modules'),
    trajectories:episodes.length,replayed:sum(runs,t=>t.count),games:a.length,levels:sum(a,t=>t.levels),
    achieved:sum(a,t=>t.won),commands:sum(a,t=>t.steps.length),overviews};
}

const aggregate=(tag,v)=>{
  for(const key of ['footprint','trajectory','prior','reference'])assert.match(v[key],/^[a-f0-9]{64}$/);
  const {games,finished,won,levels,gestures,cumulativeMs}=v.totals;
  const {cpuUs,undo,reset}=v.cost;
  assert.equal(v.source,frozen);assert.equal(v.examined,138);
  assert.equal(games,v.examined);assert.equal(levels,931);
  assert.equal(v.code.literalMatches.length,0);
  assert.equal(v.replay.length,1);assert.match(v.replay[0],/^[a-f0-9]{64}$/);
  return {tag,digest:digest(v),policy:v.policy,games,finished,won,levels,gestures,undo,reset,
    cumulativeMs,cpuUs,recordedAt:v.recordedAt,codeManifest:v.code.manifest,files:v.code.files,
    lostGamesAgainstU209n:v.lostGames,lostLevelsAgainstU209n:v.lostLevels,
    candidates:v.candidates.length,recoveries:v.recovered.length,enrolled:v.enrolled.length};
};
export function paired(a,b){
  assert.equal(a.policy,'counted-'+policies.control);
  assert.equal(b.policy,'counted-'+policies.active);
  assert.equal(a.reference,b.reference);
  if(!a.enrolled.length)assert.equal(a.prior,b.prior);
  const before=aggregate('U235hta',a),after=aggregate('U235htb',b);
  const delta=Object.fromEntries(['finished','won','gestures','undo','reset'].map(k=>[k,after[k]-before[k]]));
  const equalScores=a.footprint===b.footprint,equalTrajectories=a.trajectory===b.trajectory;
  if(equalScores)assert.equal(delta.finished||delta.won,0);
  if(equalTrajectories)assert.equal(delta.gestures||delta.undo||delta.reset,0);
  return {before,after,delta,equalScores,equalTrajectories,equalPrior:a.prior===b.prior,
    sameModules:before.codeManifest===after.codeManifest};
}

export function summary(){
  const ledger=book('decisions.json.gz'),questions=book('widening.json.gz'),held=book('reserve.json.gz');
  const transfer=book('transfer.json.gz'),links=book('equivalences.json');
  const source=ledger.report;
  assert.equal(links.study,source.proof);
  assert.equal(links.episodes,transfer.hash);
  assert.equal(questions.ancestry.reviewed,source.proof);
  assert.equal(questions.frozen,frozen);
  const {bySource}=questions;
  const roles=unique(questions.applications.map(r=>r.from));
  const counts=rows=>({asked:sum(rows,r=>r.asked),model:sum(rows,r=>r.applied),principle:sum(rows,r=>r.distinguished)});
  const first=read(evidence+'U235hta-verdict.json'),second=read(evidence+'U235htb-verdict.json');
  assert.equal(first.reference,digest(read(evidence+'U209n-milestones.json')));
  if(!first.enrolled.length&&!second.enrolled.length)
    assert.equal(first.prior,digest(read('docs/unified/distillation/graduate-register.json').entries));
  return {frozen,hid:{teacher:book('teacher.json.gz').hash,ledger:digest(ledger),
      levels:questions.ancestry.levels.map(q=>({level:q.level,gestures:q.reviewed,pushes:q.pushes,
        alternatives:q.other,undo:q.undo})),gestures:source.decisions,probes:source.forks,undo:source.costs.undo,
      restored:source.costs.recovered,unchanged:source.costs.unchanged,losses:source.losses,
      differentDates:source.different,shortages:source.shortage,collective:source.collective},
    widening:{witness:digest(questions),design:questions.tests,gestures:source.rules,
      technical:questions.rows.length-source.rules,gestureAxes:counts(bySource.gesture),technicalAxes:counts(bySource.source),
      activeOrigins:roles,heldOut:{seed:held.seed,proof:digest(held),representations:held.representations.count,
        differentInputs:held.representations.distinct,measurements:held.measurements}},
    admissions:admissions(transfer),masked:paired(first,second)};
}
if(import.meta.main){
  const mode=process.argv[2]??'--check';
  assert(['--check','--write'].includes(mode));
  const report=summary();
  if(mode==='--write')writeFileSync(result,JSON.stringify(report,null,2)+'\n');
  else assert.deepEqual(report,read(result));
  const {before,after,delta, ...conditions}=report.masked;
  console.log(digest(report),delta,conditions);
}
