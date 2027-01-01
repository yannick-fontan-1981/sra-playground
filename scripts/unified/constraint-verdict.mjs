// Examiner-only qualification, including attempted suspensions and the
// first actual difference on the shared public prefix.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {digest,read,save,sum} from './harness.mjs';
import {verifyStudy} from './scope-verdict.mjs';
import {frozenBatch} from './open-batches.mjs';
import {divergence} from './reconstruction-verdict.mjs';
import {names,policies} from './constraint-trials.mjs';
import {asset as previous} from './service-verdict.mjs';

export const source='e1f548224d5244bb6f44a14dcce21bfdb9e50c21';
export const asset='docs/unified/evidence/U771b-native.json.gz';
const key='conditional-repair';
const norm=events=>digest(events.map(({reference,...x})=>x));
const eventCounts=rows=>Object.fromEntries([...Map.groupBy(rows,t=>t)].map(([k,v])=>[k,v.length]));
const authority=(x,k)=>x.find(t=>t.arm===k).result;
const costOf=t=>t.review?.cost??t.applied?.cost??t.proof.cost;

export function detail(r){
  const notes=[],receipts=[],refusals=[];
  let confirmed=0,revised=0,closed=0,reused=0,trials=0,paid=0;
  let openings=0,offered=0,turns=0,recorded=0,denied=0;
  for(const [i,t]of r.events.entries()){
    const {proof:p,review:feedback,reference:x}=t,at=i+1;
    if(x?.reason)refusals.push(x.reason);
    if(x?.rules){
      const m=p.requests.find(u=>u.rel==='constraint');
      assert(p.inputs.includes('constraint')&&x.defects>0);
      assert.equal(m?.missing.length,x.defects);
      assert.equal(m.test,'effect-and-reference');
      notes.push({at,defects:x.defects,sites:x.positions,fresh:x.fresh,revised:x.revised,
        reads:x.log.readings,retained:x.log.retrieved,branches:p.cost.branches});
      openings++;
    }
    const f=p.forecasts.find(t=>t.change===key);
    const q=p.project;
    if(!q||q.constraint!=='joint-membership')continue;
    offered++;
    const w=q.basis[0];
    assert.deepEqual(q.done,w.affected);
    assert.equal(w.disagreements.length,q.steps.length);
    assert.equal(w.disagreements.at(-1),0);
    assert.equal(w.steps.length,q.steps.length);
    assert(w.remaining.every(v=>w.sites.includes(v)));
    assert(w.steps.every(i=>Number.isInteger(i)&&i>=0&&i<w.projected.length));
    assert(w.affected.every(t=>t.length&&t.every(i=>Number.isInteger(i)&&i>=0&&i<w.projected.length)));
    if(!feedback){denied++;continue}
    assert(f);
    const receipt=feedback.reads.find(t=>t.relation==='constraint');
    assert(receipt);
    assert.equal(f.where,w.steps[0]);
    assert(f.possible.some(y=>y.order===w.direction&&digest(y.sites)===digest(w.affected[0])&&
      y.left===w.disagreements[0]));
    turns++;
    if(q.revalidated)reused++;
    if(q.revalidated){
      assert(i>0&&r.events[i-1].review.continued);
      assert.deepEqual(q.steps,r.events[i-1].proof.project.steps.slice(1));
    }
    const count=costOf(t);
    paid+=count.spent.edges;
    if(feedback.credit){
      assert(receipt.terminal&&receipt.status==='unmeasured');
      if(x?.closure?.predicted)closed++;
      if(x?.closure?.retained)recorded++;
    }else{
      if(receipt.status==='confirmed')confirmed++;
      if(receipt.revision)revised++;
      if(receipt.changed)trials++;
    }
    receipts.push({at,level:r.steps[i].level,charge:q.steps.length,remaining:w.remaining.length,
      actual:receipt.pending??null,expected:w.disagreements[0],verdict:receipt.status,reuse:!!q.revalidated,
      choices:p.candidates.length,select:p.decision.chosen,...receipt.revision&&{revision:receipt.revision}});
  }
  return {notes,receipts,refusals:eventCounts(refusals),openings,offered,turns,denied,
    trials,confirmed,revised,reused,closed,recorded,paid};
}
const modes=['all','A','B'];
export function examine(batch){
  const report=verifyStudy(batch,{source,names,policies,previous,control:'prior',factors:null});
  const base=read(previous).items.filter(t=>t.arm==='model');
  const details={},comparisons={},aggregate={};
  for(const [code,items]of Map.groupBy(batch.items,t=>t.origin.code)){
    const ref=base.find(t=>t.result.code===code).result;
    const find=arm=>authority(items,arm);
    const k=find('model'),prior=find('prior');
    assert.equal(norm(prior.events),norm(ref.events));
    const differences={};
    for(const {arm,result:r}of items){
      const a=detail(r);
      if(a.openings||a.denied)(details[arm]??={})[code]=a;
      const d=divergence(k,r);
      if(d)differences[arm]={at:d.at,gain:d.delta,with:d.left.marker,without:d.right.marker};
    }
    const arms=['together','unreserved','rebuild','model'];
    const [origin,a,b,all]=arms.map(z=>find(z).won);
    const comparisonsAt={differences,levels:[origin,a,b,all],interaction:all-a-b+origin};
    if(Object.keys(differences).length)comparisons[code]=comparisonsAt;
  }
  for(const arm of names){
    const rows=batch.items.filter(t=>t.arm===arm);
    aggregate[arm]={};
    for(const mode of modes){
      const items=rows.filter(t=>mode==='all'||t.origin.population===mode);
      const events=items.flatMap(t=>t.result.events);
      const z=events.filter(t=>t.proof.inputs.includes('constraint'));
      const selected=z.filter(t=>t.applied&&t.proof.project?.constraint==='joint-membership');
      const bills=selected.map(costOf);
      const attempts=events.flatMap(t=>t.proof.attempts).filter(t=>t.operation==='repetitions');
      const tests=events.map(t=>t.reference).filter(Boolean);
      const credits=selected.filter(t=>t.review?.credit);
      aggregate[arm][mode]={admitted:z.length,selected:selected.length,earned:credits.length,
        refreshed:tests.filter(t=>t.closure?.retained).length,
        starts:tests.filter(t=>t.rules).length,declines:eventCounts(tests.map(t=>t.reason).filter(Boolean)),
        rebuilt:attempts.length,expanded:sum(attempts,t=>t.visited),
        supported:selected.filter(t=>t.proof.project.revalidated).length,
        checked:sum(selected,t=>t.proof.project.steps.length),
        effort:sum(bills,t=>t.spent.edges),holds:sum(bills,t=>t.spent.walks),
        dormant:events.filter(t=>t.reference?.reason&&!t.applied).length,
        noStart:items.filter(t=>!t.result.steps.length).length,
        budget:events.filter(t=>t.proof.refusals.some(q=>q.cut)).length};
    }
  }
  return JSON.parse(JSON.stringify({...report,details,comparisons,aggregate}));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const batch=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(out);
  const report=examine(batch);
  if(root)save(out,{...batch,report});
  assert.equal(digest(read(out).report),digest(report));
  for(const key of names){
    const t=report.data[key].all;
    console.log(key,t.complete,t.won,t.steps,t.spent.edges,t.maxBranches,t.cuts);
  }
  console.log(report.total,report.audit.filter(t=>!t.direct||!t.stable).map(t=>t.code));
}
