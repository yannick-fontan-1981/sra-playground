// Examiner only. Recompute the forecast conjunctions, the first
// divergence of each ablation and the paired downstream exposure.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {paired,contrast,focus} from './transcriptions.mjs';
import {execute,reference} from './matched.mjs';
import {by,contrastOf} from './impact.mjs';
import {general as earlier} from './pattern-results.mjs';
import {verdict} from '../historical-verdict.mjs';

const source='dac25ca322d0e8fcd204a288ced90a72f5ba688f';
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U888b-'+k+'.json.gz');
const previous='docs/unified/evidence/U886b-general.json.gz';
const read=e=>e.review?.reads.find(t=>t.relation==='registration');
const acquisition=e=>e.proof.acquisition;
const point=(a,b)=>contrastOf(a,b).first?.at;


const value=(t,i)=>t.events[i].proof.decision.rows.find(t=>t.live.includes('restore-agreement'));
export function checkScripts(r,h){
  assert(r.finished&&r.steps.length===r.events.length);
  assert.equal(r.proof.won,r.won);
  const starts=[],replies=[],learned=[],changes=[],plans=[],terminals=[];
  const memory=new Map();
  let edits=0,projected=0;
  for(const [i,e]of r.events.entries()){
    const q=acquisition(e),t=read(e),p=q.realized,s=r.steps[i],other=h.steps[i];
    assert(e.applied.aligned&&e.review.cost.cuts===0);
    assert.deepEqual(e.proof.command,e.applied.actual);
    assert.equal(e.proof.decision.chosen,value(r,i).index);
    assert.deepEqual(e.proof.project.basis[0].expected,p);
    const prior=e.applied.forecasts.find(v=>v.expected?.kind===p.kind);
    assert.deepEqual(prior.expected,p);
    if(other.action!==s.action||other.point?.x!==s.point?.x||other.point?.y!==s.point?.y){
      assert(s.action===6&&other.action===6);
      changes.push({at:i+1,level:s.level,original:other.point,instructed:s.point});
    }
    assert.equal(e.review.credit,p.completion);
    assert.equal(e.proof.project.steps.length,p.remaining);
    // The first inscription met no public change. Its revised prefix
    // starts at the next observation, at the same address.
    if(t.status==='contradicted'){
      assert.equal(t.revision,'retry-once-after-silence');
      assert.deepEqual(r.events[i+1].applied.actual,e.applied.actual);
      assert.equal(s.changed,false);
    }else assert.deepEqual(e.proof.project.steps,
      r.events.slice(i,i+p.remaining).map(v=>v.applied.actual));
    if(q.program){
      const u=q.program;
      assert(!u.stats?.cut);
      if(u.stats)assert.equal(u.stats.expanded,e.proof.cost.spent.search);
      for(const [signature,law]of u.forms)assert.deepEqual(law,memory.get(signature)??null);
      plans.push({at:i+1,level:s.level,span:p.remaining,kind:u.kind,
        preconditions:u.forms,operations:u.anticipated,stats:u.stats});
    }
    if(s.level!==r.steps[i-1]?.level){
      assert.equal(q.program.carried,memory.size);
      starts.push({level:s.level,at:i+1,known:memory.size,
        path:q.consultation.proof.path,first:p.kind,span:p.remaining});
    }
    if(p.kind==='register')edits++;
    if(t.terminal){
      assert.equal(t.status,'confirmed');
      assert.deepEqual(t.succession.forms,[...memory]);
      terminals.push({at:i+1,level:s.level,...t.succession});
      continue;
    }
    if(t.status==='contradicted')continue;
    if(p.next){
      assert.deepEqual(p.next,t.actual.pose);
      projected++;
    }
    const receipt=t.actual.receipt;
    if(!receipt)continue;
    const item={level:s.level,at:i+1,form:p.form,actual:receipt.change,expected:p.effect,
      next:t.actual.pose,prior:memory.get(p.form)??null,resumed:t.replan};
    if(receipt.learned){
      assert(!memory.has(p.form)&&p.kind==='experiment'&&t.replan);
      assert.equal(receipt.learned,p.form);
      assert.equal(e.review.cost.spent.probes,1);
      assert.equal(e.review.cost.spent.investigations,1);
      assert.deepEqual(p.next,null);
      memory.set(p.form,receipt.change);learned.push(item);
    }else{
      assert(receipt.reused&&item.prior&&!t.replan);
      assert.equal(item.prior.kind,receipt.change.kind);
      assert.equal(item.expected,item.actual.kind);
      replies.push(item);
    }
  }
  assert.deepEqual(learned.map(t=>t.at),[5,20,26]);
  assert.deepEqual(starts.map(t=>t.known),[0,1,2,3,3,3]);
  assert.equal(replies.length,15);
  assert.equal(edits,43);
  assert.equal(changes.length,41);
  assert.equal(projected,75);
  return {starts,plans,replies,learned,changes,terminals,edits,projected};
}

const teacher=()=>verdict().refs.get('SC25').r;
function counts(r){
  const points=f=>r.events.flatMap((e,i)=>f(e)?[i+1]:[]);
  return {won:r.won,n:r.steps.length,levels:r.cost,
    branches:Math.max(...r.events.map(e=>e.proof.cost.branches)),
    issued:points(e=>acquisition(e)?.realized?.form),
    cuts:points(e=>e.review?.cost.cuts||e.proof.cost.cuts),
    acquired:points(e=>read(e)?.actual?.receipt?.learned),
    contradictions:points(e=>read(e)?.status==='contradicted'),
    planned:points(e=>acquisition(e)?.program),
    work:r.events.reduce((n,e)=>n+(acquisition(e)?.program?.stats?.expanded??0),0)};
}
export function targeted({groups,report}){
  const row=k=>by(groups,k,'SC25'),base=row('combined');
  report.combined.evidence=checkScripts(base,teacher());
  const summary=Object.fromEntries(Object.keys(contrast).map(k=>{
    const r=row(k);
    return [k,{...counts(r),first:point(base,r)??null}];
  }));
  report.combined.source=summary;
  for(const k of ['previous','neither','effects','literal','late','single'])assert.equal(row(k).hash,row('previous').hash);
  for(const k of ['plain','flat','phase','seats','prefix'])assert.equal(row(k).hash,base.hash);
  for(const k of ['naive','unit'])assert.equal(row(k).won,0);
  for(const k of ['forget','reverse'])assert.equal(row(k).won,base.won);
  assert.equal(summary.reverse.n,summary.combined.n);
  assert.notEqual(row('reverse').hash,base.hash);
  assert.equal(summary.forget.n,summary.combined.n+12);
  assert.deepEqual(summary.phase.contradictions,[1,82,110]);
  assert.deepEqual(summary.seats.contradictions,[1,113]);
  assert.equal(summary.input.won,3);
  assert.equal(summary.aim.won,2);
  assert.equal(summary.line.won,3);
  assert.equal(summary.one.won,4);
  assert.deepEqual(summary.combined.cuts,[]);
  report.combined.recovery=['phase','seats'].flatMap(k=>summary[k].contradictions.slice(1).map(i=>{
    const u=row(k),expect=t=>acquisition(t.events[i-1]).realized.next;
    const observed=read(u.events[i-1]);
    const repair=acquisition(u.events[i]).program;
    assert(observed.replan&&repair?.stats);
    assert.notDeepEqual(expect(u),observed.actual.pose);
    assert.deepEqual(expect(base),observed.actual.pose);
    return {at:i,arm:k,predicted:expect(u),actual:expect(base),reconstructed:repair.stats};
  }));
  report.combined.effects=[];
  for(const code of focus.filter(t=>t!==base.code)){
    const ref=by(groups,'combined',code);
    for(const k of Object.keys(contrast)){
      const r=by(groups,k,code);
      if(r.hash!==ref.hash)report.combined.effects.push({code,arm:k,
        first:point(ref,r)??null,base:ref.won,won:r.won,levels:r.cost});
      if(!['literal','prefix','single','late'].includes(k))assert.equal(r.hash,ref.hash);
    }
  }
}

export function general(s){
  earlier(s);
  const {groups,report}=s;
  const x=by(groups,'active','SC25');
  report.active.transcriptions=checkScripts(x,teacher());
  for(const name of ['passive','unlinked','empty'])assert.equal(by(groups,name,x.code).won,0);
  const before=reference(previous);
  const changes=groups.get('active').filter(t=>t.hash!==before.get(t.code).hash);
  report.active.changed=changes.map(t=>({code:t.code,from:before.get(t.code).won,to:t.won,
    old:before.get(t.code).cost,now:t.cost,first:point(t,before.get(t.code))??null}));
  for(const r of groups.get('active')){
    const old=before.get(r.code);
    if(old.hash===r.hash)assert.deepEqual(r.steps,old.steps);
  }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  execute({source,outputs,previous,paired,contrast,focus,targeted,general});
