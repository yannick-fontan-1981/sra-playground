// Examiner only. Recompute the forecast conjunctions, the first
// divergence of each ablation and the paired downstream exposure.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {paired,contrast,focus} from './patterns.mjs';
import {execute,reference} from './matched.mjs';
import {by,contrastOf} from './impact.mjs';
import {general as earlier} from './cohort-results.mjs';

const source='b089930466c4186666c77059d5c18d028e04c26a';
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U886b-'+k+'.json.gz');
const previous='docs/unified/evidence/U884d-general.json.gz';
const read=e=>e.review?.reads.find(t=>t.relation==='registration');
const acquisition=e=>e.proof.acquisition;
const point=(a,b)=>contrastOf(a,b).first?.at;


const value=(t,i)=>t.events[i].proof.decision.rows.find(t=>t.live.includes('restore-agreement'));
const activations=r=>r.events.filter(e=>e.applied?.forecasts?.some(t=>t.expected?.site!=null)).length;
export function checkPatterns(r){
  assert(r.finished);
  assert.equal(r.events.length,r.steps.length);
  const starts=[],receipts=[],guards=[],credit=[],forecasts=[];
  let retained;
  for(const [i,e]of r.events.entries()){
    const q=acquisition(e),p=q.planned,level=r.steps[i].level;
    const t=read(e),h=q.ground;
    assert.equal(t.status,'confirmed');
    assert.equal(e.review.credit,p.finish);
    assert.equal(e.proof.command.d,6);
    assert(e.applied.aligned);
    assert.deepEqual(e.proof.command,e.applied.actual);
    const {selection,...prediction}=p;
    assert.equal(selection.site,p.site);
    assert(selection.first.includes(p.site));
    assert.equal(e.proof.decision.chosen,value(r,i).index);
    assert.deepEqual(e.proof.project.basis[0].expected,prediction);
    assert.deepEqual(e.applied.forecasts.find(t=>t.expected?.rule===p.rule).expected,prediction);
    assert.equal(q.preparedPrefix,e.proof.project.steps.length);
    assert.deepEqual(e.proof.project.steps,r.events.slice(i,i+q.preparedPrefix).map(v=>v.applied.actual));
    if(level!==r.steps[i-1]?.level){
      assert.equal(h.extracted,!retained);
      if(retained)assert.deepEqual(h.template,retained);
      starts.push({at:i+1,level,scope:h.scopes,law:h.template,sets:h.clauses,
        first:p.site,size:h.size,order:q.consultation.proof.path});
    }
    const u=selection.stats;
    assert(!u.stopped);
    assert(u.opened<=e.review.cost.spent.search&&u.edges<=e.review.cost.spent.edges);
    if(selection.defense){
      assert.deepEqual(selection.block,[p.site]);
      guards.push({at:i+1,level,block:p.site});
    }
    forecasts.push({level,at:i+1,rule:p.rule,size:p.alternatives.length,
      opened:u.opened,projected:u.projected,billed:u.edges,limited:u.limited,depth:u.levels.length});
    if(p.finish){
      assert(p.complete&&t.terminal);
      assert.deepEqual(t.succession.template,h.template);
      retained=t.succession.template;
      credit.push(i+1);
    }else{
      const {reaction,settled}=t.actual;
      if(p.complete)assert.equal(reaction,null);
      else assert(p.alternatives.includes(reaction));
      assert.equal(p.complete,settled);
      receipts.push({level,at:i+1,role:p.rule,predictions:p.alternatives,observed:reaction,settled});
    }
  }
  assert.equal(credit.length,r.won);
  assert.equal(credit.length+receipts.length,r.steps.length);
  return {starts,credit,receipts,guards,forecasts};
}

export function targeted({groups,report}){
  const row=k=>by(groups,k,'CONN');
  const base=row('combined');
  report.combined.evidence=checkPatterns(base);
  report.combined.source=Object.fromEntries(Object.keys(contrast).map(k=>{
    const r=row(k);
    return [k,{won:r.won,n:r.steps.length,first:point(base,r)??null,
      branches:Math.max(...r.events.map(e=>e.proof.cost.branches)),
      levels:r.cost,applications:activations(r),
      contradictions:r.events.filter(e=>read(e)?.status==='contradicted').length}];
  }));
  for(const k of ['previous','neither','order','continuation','literal','prefix','single'])
    assert.equal(row(k).won,0);
  for(const k of ['span','plain','flat'])assert.equal(row(k).hash,base.hash);
  for(const k of ['back','reverse','shallow'])assert.equal(row(k).won,base.won);
  for(const k of ['forget','free','contrast','nopair','solo'])assert.equal(row(k).won,1);
  for(const k of ['unsafe','incidence'])assert.equal(row(k).won,4);
  for(const k of ['order','continuation'])assert.equal(acquisition(row(k).events[0]).stop,'no-connected-means');
  const fixed=[];
  for(const [name,i]of [['prefix',0],['contrast',base.cost[0]]]){
    const witness=row(name),left=base.events[i],right=witness.events[i];
    for(const k of ['ground','consultation','formation','planned','preparedPrefix'])
      assert.deepEqual(acquisition(left)[k],acquisition(right)[k]);
    assert.equal(point(base,witness),i+1);
    const decision=right.proof.decision,candidate=value(witness,i);
    assert.equal(decision.rejected.find(t=>t.index===candidate.index).reason,'information');
    assert.equal(left.proof.cost.branches,right.proof.cost.branches);
    fixed.push({name,at:i+1,base:value(base,i),withdrawn:candidate,
      choices:[left.proof.command,right.proof.command],charges:[left.proof.cost.spent,right.proof.cost.spent]});
  }
  report.combined.fixed=fixed;
  const u=row('unsafe'),i=point(base,u)-1;
  const safe=acquisition(base.events[i]).planned,skipped=acquisition(u.events[i]).planned;
  assert.deepEqual(safe.selection.block,skipped.selection.block);
  assert.equal(safe.rule,'deny');
  assert.notEqual(safe.site,skipped.site);
  report.combined.unopposed={at:i+1,required:safe.site,chosen:skipped.site,
    actual:read(u.events[i])??null};
  report.combined.effects=[];
  for(const code of focus.filter(t=>t!==base.code)){
    const ref=by(groups,'combined',code);
    for(const k of Object.keys(contrast)){
      const r=by(groups,k,code);
      if(r.hash!==ref.hash)report.combined.effects.push({code,arm:k,
        first:point(ref,r)??null,base:ref.won,won:r.won,levels:r.cost});
      if(['previous','neither','continuation','order','literal','forget','free','back',
        'solo','unsafe','reverse','shallow','incidence','plain','flat'].includes(k))assert.equal(r.hash,ref.hash);
    }
  }
}

export function general(s){
  earlier(s);
  const {groups,report}=s;
  const x=by(groups,'active','CONN');
  report.active.patterns=checkPatterns(x);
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
