// Examiner only. Validate the intervention, not only the final score.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {paired,contrast,focus} from './supply.mjs';
import {execute} from './matched.mjs';
import {by} from './impact.mjs';

const source='f7cb3d121e31602d0890e676a9942b5d629b115e';
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U876b-'+k+'.json.gz');
const previous='docs/unified/evidence/U874b-general.json.gz';


import {general as earlier} from './sequence-results.mjs';
const contrastSource='86a066a958a695d465065f09105a091f4a30a450';
const reading=t=>t.review?.reads?.find(v=>v.relation==='registration');
const planned=t=>t.proof.acquisition?.planned;

// Independent interpretation. Sets of labels, no bitwise operation,
// no calls to the perception or simulation code being tested.
function interpret(p,h,index,state){
  const row=p.roles[index],part=row[h.field];
  assert(part);
  const points=new Set(p.signs.filter((_,j)=>Math.floor(state/2**j)%2));
  for(const v of h.units==='all'?part:new Set(part)){
    assert(p.signs.includes(v));
    if(h.change==='invert'&&points.has(v))points.delete(v);
    else points.add(v);
  }
  return p.signs.reduce((s,v,i)=>s+(points.has(v)?2**i:0),0);
}
function verifyTree(p,path,laws,menu,state,length){
  assert(length>0&&menu.includes(path.choice));
  const after=laws.map(law=>({law,state:interpret(p,p.interpretations[law],path.choice,state)}));
  assert.deepEqual(after,path.after);
  const left=menu.filter(k=>k!==path.choice);
  const labels=[...new Set(after.filter(q=>q.state!==p.target).map(t=>t.state))];
  assert.deepEqual(path.follow.map(t=>t.observed),labels);
  for(const {observed,path:q}of path.follow){
    const live=after.filter(t=>t.state===observed).map(t=>t.law);
    verifyTree(p,q,live,left,observed,length-1);
  }
}
export function auditSupply(r){
  assert.equal(r.won,6);assert.equal(r.steps.length,16);
  const checks=[],sensing=[],forks=[];
  let previous;
  for(const [i,e]of r.events.entries()){
    const p=planned(e),start=e.proof,chosen=start.command,observed=reading(e);
    const prediction=start.forecasts.find(t=>t.expected?.possible)?.expected;
    assert(p&&prediction);
    assert.deepEqual(p.possible,p.tree.after);
    assert.deepEqual(prediction.possible,p.tree.after);
    assert.equal(prediction.consumed,p.tree.choice);
    assert.equal(p.target,2**p.signs.length-1);
    assert.equal(chosen.d,6);
    const control=start.candidates.find(t=>t.index===start.decision.chosen);
    assert.deepEqual(control.first,chosen);
    assert.equal(control.span,p.tree.worst);
    if(previous){
      assert.deepEqual(p.active,previous.actual.active);
      assert.equal(p.state,previous.actual.state);
      assert.deepEqual(p.laws,previous.revision.accepted);
      assert.equal(p.left+1,previous.actual.left);
    }else{
      assert.equal(p.state,0);
      assert.equal(p.laws.length,p.interpretations.length);
      assert.equal(p.active.length,p.roles.length);
    }
    verifyTree(p,p.tree,p.laws,p.active,p.state,p.depth);
    assert(p.depth<=p.left+1);
    if(p.test)sensing.push(i+1);
    if(p.tree.follow.length>1)forks.push(i+1);
    if(e.review.credit){
      assert(p.finish&&p.possible.every(t=>t.state===p.target));
      previous=null;
      continue;
    }
    assert.equal(observed?.status,'confirmed');
    const {actual,revision}=observed;
    assert.equal(actual.left,p.left);
    assert.deepEqual(actual.active,p.active.filter(k=>k!==p.tree.choice));
    const kept=p.possible.filter(q=>q.state===actual.state).map(q=>q.law);
    assert(kept.length);
    assert.deepEqual(kept,revision.accepted);
    checks.push({i:i+1,k:kept.length,from:p.laws.length,
      fields:[...new Set(kept.map(k=>p.interpretations[k].field))]});
    previous=observed;
  }
  assert(!previous);
  assert.equal(checks.length,10);
  return {checks,sensing,forks};
}

function targeted({groups}){
  const row=k=>by(groups,k,'RLAI'),n=k=>row(k).won;
  const trial=auditSupply(row('combined'));
  auditSupply(row('reverse'));
  assert.deepEqual(trial.sensing,[3,5,8,11,14]);
  assert.deepEqual(trial.forks,trial.sensing);
  assert.deepEqual(trial.checks.filter(t=>t.from>t.k).map(t=>t.fields),[[1],[1],[1],[0],[1]]);
  assert.deepEqual(Object.keys(contrast).map(n),[0,0,0,0,6,
    1,0,1,1,4,0,6,6,6,6,6,0,6,0,6,2,6,2,6,6,6,0]);
  assert.equal(n('combined')-n('facets')-n('retention')+n('neither'),6);
  for(const c of focus.filter(c=>c!=='RLAI')){
    for(const arm of Object.keys(contrast).filter(k=>k!=='oneflat'))
      assert.equal(by(groups,arm,c).hash,by(groups,'combined',c).hash);
  }
  for(const k of ['acc','cycle','once','counts','direct','flat','individual','plain'])
    assert.equal(row(k).hash,row('combined').hash);
  // No shared non-contingent course at this horizon. Both choices
  // preserve two possibilities until the next output.
  assert.equal(row('fixed').events[2].proof.acquisition.stop,'no-common-start');
  assert.equal(row('norevision').events[3].proof.acquisition.stop,'no-common-start');
  const first=planned(row('combined').events[2]);
  assert.deepEqual(first.tree.follow.map(t=>[t.observed,t.path.choice]),[[3,3],[6,6]]);
  assert.equal(planned(row('combined').events[3]).tree.choice,6);
  assert.deepEqual(row('accreverse').steps.slice(0,6),row('reverse').steps.slice(0,6));
  assert.notDeepEqual(row('accreverse').steps[6].point,row('reverse').steps[6].point);
  assert.equal(reading(row('accreverse').events[6]).actual.state,0);
  assert(row('reverse').events[6].review.credit);
  const a=row('combined').events[0],b=row('unit').events[0];
  assert.deepEqual(a.proof.acquisition.planned,b.proof.acquisition.planned);
  assert.deepEqual(a.proof.acquisition.formation,b.proof.acquisition.formation);
  assert.deepEqual(a.proof.acquisition.sense,b.proof.acquisition.sense);
  assert.deepEqual(a.proof.acquisition.consultation,b.proof.acquisition.consultation);
  // The additional forecast is paid after arbitration if and only if
  // the chosen command is the one for which the model made a plan.
  const extra=planned(a).possible.length+4;
  assert.equal(extra,10);
  assert.deepEqual(a.proof.cost.spent,{...b.proof.cost.spent,edges:b.proof.cost.spent.edges+extra});
  assert.notDeepEqual(a.proof.command,b.proof.command);
}
export function general(summary){
  earlier(summary);
  const {groups}=summary;
  auditSupply(by(groups,'active','RLAI'));
  for(const arm of ['empty','unlinked','passive'])assert.equal(by(groups,arm,'RLAI').won,0);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  execute({source,contrastSource,outputs,previous,paired,contrast,focus,targeted,general});
