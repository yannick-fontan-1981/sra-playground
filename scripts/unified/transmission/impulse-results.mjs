// Examiner only. Recompute the forecast conjunctions, the first
// divergence of each ablation and the paired downstream exposure.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {paired,contrast,focus} from './impulses.mjs';
import {execute,reference} from './matched.mjs';
import {by,contrastOf} from './impact.mjs';
import {general as earlier} from './transcription-results.mjs';
import {verdict} from '../historical-verdict.mjs';

const source='f2e348e3580ef3237308cefb2b9a5336bbaf5282';
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U890b-'+k+'.json.gz');
const previous='docs/unified/evidence/U888b-general.json.gz';
const read=e=>e.review?.reads.find(t=>t.relation==='registration');
const acquisition=e=>e.proof.acquisition;
const point=(a,b)=>contrastOf(a,b).first?.at;


const value=(t,i)=>t.events[i].proof.decision.rows.find(t=>t.live.includes('restore-agreement'));
const teacher=()=>verdict().refs.get('AS66').r;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function comparisons(r,h){
  const result=[];
  for(let i=1;i<=r.levels;i++){
    const a=h.steps.filter(t=>t.level===i).map(t=>t.action);
    const b=r.steps.filter(t=>t.level===i).map(t=>t.action);
    const j=a.findIndex((d,j)=>d!==b[j]);
    result.push({level:i,h:a.length,k:b.length,first:j<0?null:j+1});
  }
  return result;
}

export function checkImpulses(r,h){
  assert(r.finished&&r.steps.length===r.events.length);
  assert.equal(r.proof.won,r.won);
  const starts=[],positions=[],events=[],terminals=[],claims={},marks=[],plans=[];
  const learned={};
  for(const [i,e]of r.events.entries()){
    const q=acquisition(e),t=read(e),p=q.realized,s=r.steps[i];
    assert(e.applied.aligned&&e.review.cost.cuts===0);
    assert.deepEqual(e.proof.command,e.applied.actual);
    assert.equal(e.proof.decision.chosen,value(r,i).index);
    assert.deepEqual(e.proof.project.basis[0].expected,p);
    const prior=e.applied.forecasts.find(v=>v.expected?.positions);
    assert.deepEqual(prior.expected,p);
    assert.equal(e.review.credit,p.completion);
    assert.equal(e.proof.project.steps.length,p.remaining);
    assert.deepEqual(e.proof.project.steps,r.events.slice(i,i+p.remaining).map(v=>v.applied.actual));
    const at=i+1;
    if(q.program){
      const u=q.program;
      assert(u.tried.length&&u.tried.every(a=>!a.stats.cut));
      const expanded=u.tried.reduce((n,t)=>n+t.stats.expanded,0);
      assert.equal(expanded,e.proof.cost.spent.search);
      assert.deepEqual(u.carried,learned);
      const attempt=u.tried.at(-1);
      assert.deepEqual(attempt.steps,e.proof.project.steps.map(t=>t.d));
      assert.deepEqual(p.law,attempt.law);
      if(u.tried.length>1){
        assert.equal(u.tried[0].stop,'no-connected-future');
        assert.notEqual(attempt.law.cyclic,u.tried[0].law.cyclic);
      }
      const l=q.link;
      assert(l?.supported&&l.queries.every(t=>t.complete));
      const matches=l.queries.map(v=>v.offers.filter(w=>w.state==='supported').map(t=>t.source));
      for(const k of l.selected)assert(matches.some(a=>a.includes(k)));
      const qualified=l.queries.find(t=>t.need.kind==='capacity');
      const overlay=qualified.offers.find(t=>t.source==='overlay');
      assert.equal(overlay.state,'incompatible');
      assert.equal(overlay.exception,'phase');
      assert.equal(l.selected.includes('replace'),!!l.balance.short);
      assert.equal(l.selected.includes('evolving'),!!u.independent);
      assert.equal(l.selected.includes('replace'),p.law.transmit);
      assert.equal(l.selected.includes('evolving'),p.law.drift);
      assert(!Object.values(l.request).some(t=>l.selected.includes(t)));
      plans.push({at,level:s.level,expanded,span:p.remaining,assembly:l.selected,deficit:l.balance.short,
        initial:u.tried[0].law,carried:{...learned},tried:u.tried.length});
    }
    if(i===0||r.steps[i-1].level!==s.level){
      assert(q.program&&q.link);
      assert.equal(p.remaining,r.cost[s.level-1]);
      starts.push(at);
    }
    assert.equal(t.status,'confirmed');
    if(e.review.credit){
      assert(t.terminal);
      assert.deepEqual(t.succession.learned,learned);
      terminals.push(at);
    }else{
      const v=p.contrasts.map(k=>k.term);
      assert.deepEqual(v,t.actual.supported);
      for(const z of p.contrasts){
        assert.notEqual(z.expect,z.instead);
        (claims[z.term]??=[]).push(at);
        learned[z.term]=p.law[z.term];
      }
      if(t.marks.length)marks.push({at,marks:t.marks});
      positions.push({at,level:s.level,positions:p.positions,comparisons:v.length});
    }
    if(p.crossings||p.changes.length)
      events.push({at,level:s.level,crossings:p.crossings,changes:p.changes,observed:!p.completion});
  }
  assert.equal(starts.length,plans.length);
  assert.deepEqual(terminals,r.proof.reached);
  assert.equal(positions.length+terminals.length,r.steps.length);
  return {starts,positions,events,claims,terminals,plans,marks,versus:comparisons(r,h)};
}
function counts(r){
  const points=f=>r.events.flatMap((e,i)=>f(e)?[i+1]:[]);
  const charges=k=>r.events.reduce((n,e)=>n+(e.review?.cost??e.proof.cost).spent[k],0);
  return {won:r.won,n:r.steps.length,levels:r.cost,
    branches:Math.max(...r.events.map(e=>(e.review?.cost??e.proof.cost).branches)),
    cuts:points(e=>e.review?.cost.cuts||e.proof.cost.cuts),
    contradictions:points(e=>read(e)?.status==='contradicted'),
    revisions:r.events.flatMap((e,i)=>read(e)?.revision?[{at:i+1,...read(e).revision}]:[]),
    planned:points(e=>acquisition(e)?.program),
    work:r.events.reduce((n,e)=>n+(acquisition(e)?.program?.tried?.reduce((s,t)=>s+t.stats.expanded,0)??0),0),
    all:charges('search'),walks:charges('walks'),edges:charges('edges'),tests:charges('tests')};
}
export function targeted({groups,report}){
  const row=k=>by(groups,k,'AS66'),base=row('combined');
  report.combined.evidence=checkImpulses(base,teacher());
  const summary=Object.fromEntries(Object.keys(contrast).map(k=>{
    const r=row(k);
    return [k,{...counts(r),first:point(base,r)??null}];
  }));
  report.combined.source=summary;
  for(const k of ['neither','rhythm'])assert.equal(row(k).hash,row('previous').hash);
  for(const k of ['plain','flat','late','blind','cold','prescribed','reorder'])assert.equal(row(k).hash,base.hash);
  assert.equal(row('ancestor').hash,row('withheld').hash);
  assert.equal(row('enclosed').hash,row('fixed').hash);
  assert.equal(summary.withheld.won,4);
  assert.equal(summary.material.won,4);
  assert.equal(summary.time.won,2);
  assert.equal(summary.uniform.won,3);
  assert.equal(summary.seats.won,2);
  assert.equal(summary.fixed.won,1);
  assert.deepEqual(summary.combined.cuts,[]);
  assert(summary.cold.work>summary.combined.work);
  assert.equal(summary.ancestor.revisions[0].changed,'drift');
  for(const q of row('withheld').events.flatMap(e=>acquisition(e)?.link??[]))
    assert(!q.supported&&q.suppressed?.length&&q.fallback);
  report.combined.effects=[];
  for(const code of focus.filter(t=>t!==base.code)){
    const ref=by(groups,'combined',code);
    for(const k of Object.keys(contrast)){
      const r=by(groups,k,code);
      if(r.hash!==ref.hash)report.combined.effects.push({code,arm:k,
        first:point(ref,r)??null,base:ref.won,won:r.won,levels:r.cost});
      if(!['elementary','material','individual','time','prefix','late'].includes(k))assert.equal(r.hash,ref.hash);
    }
  }
}
export function general(s){
  earlier(s);
  const {groups,report}=s;
  const x=by(groups,'active','AS66');
  report.active.impulses=checkImpulses(x,teacher());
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
