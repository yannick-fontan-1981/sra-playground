// Offline audit of historical teaching, separate from results of the common pilot.
// A linked machine claim is not a reconstruction of a private conversation.
import assert from 'node:assert/strict';
import {existsSync,writeFileSync} from 'node:fs';
import {read,evidence,digest,selected,matchSet,sum} from './harness.mjs';
import {teachers} from './teach-forecasts.mjs';
import {loadRegister,verifiedSources} from './graduate-register.mjs';
import {inspectSession} from './hid-ledger.mjs';
import {readJournal,journal} from './hid-review.mjs';

const root='docs/unified/distillation/';
const subject=s=>read(root+s+'.json');
const rate=(n,d)=>d&&n!=null?Number((n*100/d).toFixed(2)):null;
const unique=xs=>{
  const index=new Map(xs.map(t=>[t.code,t]));
  assert.equal(index.size,xs.length);
  return index;
};
const admissible=t=>['retain','narrow'].includes(t.status);
const keys=['model','principle'];
const sumOf=(xs,k)=>sum(xs,t=>t[k]);
export function matchingReviews(ticket,reviews,model){
  // Require the selected program's own advance prediction. A bystander's
  // observation, an unresolved question or a trial on another level cannot count.
  const links=new Set(),readings=[];
  for(const [i,p] of ticket.issued.entries()){
    if(!p.own)continue;
    const a=ticket.reviews[i];
    assert.equal(p.program,ticket.strategy);
    assert.equal(a.program,p.program);
    assert(a.participated);
    assert.equal(p.questions.length,a.results.length);
    for(const [j,q] of p.questions.entries()){
      const actual=a.results[j];
      assert.equal(actual.claim,q.claim);
      assert.equal(actual.relation,q.relation);
      if(typeof actual.matched!=='boolean')continue;
      assert(actual.proof);
      const used=[];
      if(q.rival&&Object.hasOwn(q,'expected'))for(const [k,v] of reviews.entries()){
        if(admissible(v)&&model.includes(k+1)&&v.levels.includes(ticket.level)&&q.laws.includes(v.law)){
          links.add(k+1);
          used.push(k+1);
        }
      }
      readings.push({claim:q.claim,relation:q.relation,proof:actual.proof,match:actual.matched,used});
    }
  }
  return {links:[...links],reviewed:readings.length>0,
    supported:readings.some(r=>r.match),tested:readings.length,evidence:digest(readings)};
}
export function restore(m,i){
  const step=m.steps[i];
  assert(['reset','undo'].includes(step.action));
  const start=m.steps.findIndex(t=>t.level===step.level);
  assert(i>start);
  const origin=step.action==='undo'?i-1:start;
  const expected=origin?m.steps[origin-1].after:m.opening;
  assert.equal(step.after,expected);
  return {step:i+1,level:step.level,action:step.action,restoredFrom:origin,expected};
}
function teacher(m,legacy,ground){
  assert.equal(m.hash,digest(m.steps));
  assert.equal(ground.record,m.hash);
  assert.equal(new Set(m.steps.map(t=>t.level)).size,m.levels);
  const {reviews}=subject('cases/'+m.code),model=subject('models/'+m.code);
  assert(model.reviews.every(i=>reviews[i-1]));
  assert.equal(ground.reviews.length,reviews.length);
  for(const [k,v]of reviews.entries()){
    assert.equal(ground.reviews[k].index,k+1);
    assert.equal(ground.reviews[k].law,v.law);
    assert.deepEqual(ground.reviews[k].scope,v.levels);
    assert.equal(ground.reviews[k].teacher,v.status);
    assert([v.proposal,v.rival,v.test,v.assessment,v.principle].every(t=>t?.trim()));
  }
  const witnesses=teachers(m);
  const actions=m.steps.length;
  if(!witnesses.length){
    const record=legacy.find(r=>r.receipt.code===m.code),r=record.receipt;
    assert.equal(record.sha256,m.receipt);
    assert.equal(digest(r),m.receipt);
    assert.equal(digest(r.steps),m.hash);
    for(const k of ['levels','policy','source','opening','seed'])assert.equal(r[k],m[k]);
    assert.equal(r.state,'WIN');
    assert.equal(r.unified.decisions.length,actions);
    for(const [i,w]of r.unified.decisions.entries()){
      assert(w.prediction&&w.exchange.proposals.some(p=>p.author===w.strategy&&p.predicts));
      assert.equal(w.ticket,'solo/'+(i+1));
      assert.equal(w.receipt.seq,i+1);
      assert.equal(w.receipt.after,w.after);
      assert.equal(w.receipt.outcome,w.outcome);
      assert(['credit','confirmed','refuted'].includes(w.outcome));
    }
    return {path:m.hash,levels:m.levels,actions,checked:actions,linked:null,
      linkedPercent:null,source:'older receipt without teaching law identifiers'};
  }
  const archive=read(evidence+m.evidence).details.find(t=>t.trajectory.code===m.code&&
    t.trajectory.hash===m.hash&&t.trajectory.policy===m.policy&&t.trajectory.view==='native');
  const {trajectory:r,replay}=archive;
  assert.equal(r.receipt,m.receipt);
  assert.equal(replay.won,m.levels);assert.equal(replay.count,actions);assert.equal(replay.state,'WIN');
  const ws=new Map(witnesses.map(t=>[t.ticket,t]));
  assert.equal(ws.size,witnesses.length);
  const recovery=[],receipts=[];
  for(const [i,s] of m.steps.entries()){
    const w=ws.get('solo/'+(i+1));
    if(typeof s.action==='string'){
      assert(!w);
      recovery.push(restore(m,i));
      continue;
    }
    assert(w?.source&&w.after&&w.after!==w.source);
    assert.equal(w.level,s.level);
    const item=matchingReviews(w,reviews,model.reviews);
    assert(item.reviewed);
    receipts.push({step:i+1,level:s.level,...item});
  }
  assert.equal(recovery.length,r.feedback.restored??0);
  for(const key of ['undo','reset'])assert.equal(recovery.filter(t=>t.action===key).length,r.methods['restore-'+key]??0);
  const checked=receipts.length+recovery.length;
  assert.equal(checked,actions);
  const linked=receipts.filter(t=>t.links.length).length+recovery.length;
  return {path:m.hash,levels:m.levels,actions,checked,linked,linkedPercent:rate(linked,actions),source:m.evidence,
    program:r.policy,receipt:m.receipt,recovery,
    linkedByLevel:replay.reached.map((end,i)=>({level:i+1,actions:end-(replay.reached[i-1]??0),
      linked:receipts.filter(t=>t.level===i+1&&t.links.length).length+recovery.filter(t=>t.level===i+1).length})),
    unlinked:receipts.filter(t=>!t.links.length).map(t=>t.step),
    observations:sumOf(receipts,'tested'),noPositive:receipts.filter(t=>!t.supported).length,
    evidence:digest(receipts)};
}
export function adoption(assessment,proposals,calls){
  assert.equal(proposals.length,assessment.links.length);
  const values={model:{full:0,partial:0,unproven:0},principle:{full:0,partial:0,unproven:0}};
  let excluded=0,withoutCall=0;
  for(const [i,t]of assessment.links.entries()){
    const v=proposals[i];
    assert.equal(t.index,i+1);
    assert.equal(t.record,digest(v));
    assert.equal(t.relation,v.law??v.rule??'synthesis');
    assert(t.reason?.trim());
    const omit=assessment.kind==='case'&&!admissible(v);
    if(omit){
      assert(keys.every(k=>t[k]==='excluded'));
      excluded++;
      continue;
    }
    for(const k of keys){
      assert(Object.hasOwn(values[k],t[k]));
      values[k][t[k]]++;
    }
    for(const name of t.modules)assert(/^[a-z0-9-]+$/.test(name)&&existsSync('src/gsa/factors/'+name+'.mjs'));
    if(keys.some(k=>t[k]==='full')){
      assert(t.modules.length);
      if(!t.modules.some(n=>Object.keys(calls).some(key=>key.startsWith(n+'/')&&calls[key]>0)))
        withoutCall+=keys.filter(k=>t[k]==='full').length;
    }
  }
  const pairs=proposals.length-excluded;
  const count=key=>sum(keys,k=>values[k][key]),full=count('full'),partial=count('partial'),missing=count('unproven');
  assert.equal(full+partial+missing,2*pairs);
  return {kind:assessment.kind,pairs,excluded,...values,full,partial,missing,
    fullPercent:rate(full,2*pairs),withoutCall,assessment:digest(assessment)};
}
function graduate(record,entry,hasJournal){
  const folder=subject('graduates/'+entry.code);
  assert.equal(folder.source,entry.hash);
  assert.equal(folder.levels.length,entry.levels);
  assert.equal(record.steps.length,entry.steps);
  const data={levels:entry.levels,actions:entry.steps,path:entry.hash,retrospectiveAnchors:folder.levels.length};
  if(!hasJournal)return data;
  const log=readJournal(journal(entry.code));
  const session=inspectSession(record,log,folder.oracle);
  const rules=log.events.filter(t=>t.type==='revision'&&t.definition).map(t=>({rule:t.rule,...t.definition}));
  assert.deepEqual(rules.map(r=>r.rule),session.rules);
  return {...data,session,rules};
}
function totals(rows){
  const entries=rows.map(t=>t.common).filter(Boolean),sumKey=k=>sumOf(entries,k);
  const pairs=sumKey('pairs'),full=sumKey('full');
  const teachers=rows.map(t=>t.teacher).filter(Boolean);
  const verifiable=teachers.filter(t=>t.linked!=null);
  const linked=sumOf(verifiable,'linked'),base=sumOf(verifiable,'actions');
  return {games:rows.length,assessed:entries.length,pairs,full,partial:sumKey('partial'),unproven:sumKey('missing'),
    models:sum(entries,t=>t.model.full),principles:sum(entries,t=>t.principle.full),
    adoptionPercent:rate(full,2*pairs),withoutCall:sumKey('withoutCall'),
    ...teachers.length&&{levels:sumOf(teachers,'levels'),checked:sumOf(teachers,'checked'),
      actions:sumOf(teachers,'actions'),applicable:verifiable.length,
      complete:verifiable.filter(t=>t.linked===t.actions).length,linked,base,linkedPercent:rate(linked,base)}};
}
export function coverage(){
  const index=read(evidence+'U209n-milestones.json');
  const samples=unique(read(evidence+'U210c-calls.json.gz'));
  const legacy=read(evidence+'U210c-legacy.json.gz');
  const mentors=unique(read(evidence+'U60-mentors.json.gz'));
  const links=unique(read(evidence+'U63-grounding.json.gz').reports);
  const assessment=subject('common-review');
  const papers=subject('sources').games;
  const chosen=index.rows.filter(t=>!t.teacher&&t.won===t.levels).map(t=>t.code);
  const entries=loadRegister().filter(t=>chosen.includes(t.code));
  const records=unique(verifiedSources(entries));
  const graduates=unique(entries);
  matchSet(entries,chosen);
  matchSet(index.rows,selected.all);
  assert.equal(samples.size,mentors.size+records.size);
  assert.deepEqual(Object.keys(assessment).sort(),[...samples.keys()].sort());
  const rows=[...index.rows].sort((a,b)=>a.code.localeCompare(b.code,'en')).map(t=>{
    const code=t.code,m=mentors.get(code),g=graduates.get(code);
    assert.equal(t.teacher,!!m);
    const sample=samples.get(code),review=assessment[code];
    const item={code,levels:t.levels,oracle:!!papers[code]};
    if(!m&&!g){
      assert(!sample&&!review);
      return {...item,scope:'outside',common:null};
    }
    assert(sample.calls['agent/decide']>0);
    assert.equal(sample.source,index.manifest.source);
    assert.equal(sample.path,t.hash);
    const f=m?teacher(m,legacy,links.get(code)):null;
    const {rules,...data}=g?graduate(records.get(code),g,review.kind==='guided'):{};
    const kind=rules?'guided':papers[code]?'case':'graduate';
    assert.equal(review.kind,kind);
    const proposals=rules??(kind==='case'?subject('cases/'+code).reviews:[subject('graduates/'+code)]);
    const common=adoption(review,proposals,sample.calls);
    return {...item,scope:m?'teacher':'graduate',...m?{teacher:f}:{graduate:data},
      common,trace:digest(sample)};
  });
  return {pilot:index.manifest,teachers:totals(rows.filter(t=>t.teacher)),
    guided:totals(rows.filter(t=>t.common?.kind==='guided')),
    graduateCases:totals(rows.filter(t=>t.graduate&&t.common.kind==='case')),
    graduateSummaries:totals(rows.filter(t=>t.common?.kind==='graduate')),
    outside:rows.filter(t=>!t.common).length,rows};
}
if(import.meta.main){
  const [mode='--check']=process.argv.slice(2);
  assert(['--check','--write'].includes(mode));
  const report=coverage(),file=evidence+'U210c-coverage.json';
  if(mode==='--write')writeFileSync(file,JSON.stringify(report,null,2)+'\n');
  else assert.deepEqual(read(file),report);
  const {rows,...summary}=report;
  console.log(summary);
}
