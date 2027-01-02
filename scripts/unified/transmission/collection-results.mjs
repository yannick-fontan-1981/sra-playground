// Examiner only. Recompute the chronology of the correspondence, the first
// divergence of each ablation and the paired downstream exposure.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {paired,contrast,focus} from './collections.mjs';
import {execute,reference} from './matched.mjs';
import {by,contrastOf} from './impact.mjs';
import {general as earlier} from './view-results.mjs';

const source='87b785a915ea9832506e163523c124526868d951',contrastSource=source;
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U896b-'+k+'.json.gz');
const previous='docs/unified/evidence/U895b-general.json.gz';
const read=e=>e.review?.reads.find(t=>t.relation==='registration');
const acquisition=e=>e.proof.acquisition;
const point=(a,b)=>contrastOf(a,b).first?.at;

function audit(r,inside){
  assert.equal(r.state,'WIN');
  assert.equal(r.won,6);
  assert.equal(r.hash,r.proof.hash);
  assert.deepEqual(r.cost,[10,10,10,10,10,10]);
  const visits=[],paid=[],obscured=[],connections=[],others=[],changes={};
  let last,done;
  for(const [i,s]of r.steps.entries()){
    const e=r.events[i],a=acquisition(e),q=read(e),p=a.realized,at=i+1;
    const link=a.link,b=e.applied.forecasts.find(t=>t.expected?.guess);
    assert(b&&link.supported);
    assert.deepEqual(b.expected,p);
    assert.equal(e.review.actual.d,s.action);
    assert.equal(s.action,6);
    assert.deepEqual(e.review.actual.p,[s.point.x,s.point.y]);
    assert.equal(e.review.cost.cuts,0);
    const trial=link.queries.flatMap(t=>t.offers);
    assert(trial.some(t=>t.source==='flash'&&t.exception==='phase'));
    const f=a.opportunity;
    if(s.level!==r.steps[i-1]?.level){last=undefined;done=new Set()}
    assert.equal(done.size,f.measured);
    assert.deepEqual(f.places[p.index],e.review.actual.p);
    const step={at,level:s.level,point:s.point,using:link.selected,selection:p.guess,
      predicted:p.expected,observed:q.advanced??null,weak:q.weak??[],items:f.count,coverage:f.measured,
      outcome:q.status,credit:!!e.review.credit};
    if(last){
      assert.equal(f.from,last.count);
      assert.equal(f.match.retained.length,1);
      const [t]=f.match.retained;
      assert.equal(t.to,p.index);
      assert.equal(t.changed.length,p.changes[0].length);
      assert.deepEqual(p.changes[0],t.changed);
      const changed=t.changed.join('+')||'same';
      (changes[changed]??=[]).push(at);
      connections.push(at);
      step.source=last.places[t.from];step.other=t.from!==last.index;
      step.changed=t.changed;
      if(step.other)others.push(at);
    }else{
      assert.equal(f.from,0);
      assert.equal(f.count,1);
    }
    last={...f,index:p.index};
    const expect=p.guess==='unique-salience'?['mark','single','measure']:
      ['mark',step.changed.length?'transform':'exemplar','consult','measure'];
    assert.deepEqual(link.selected,expect);
    assert.equal(q.status,'confirmed');
    visits.push(step);
    if(e.review.credit){
      assert(p.complete&&q.terminal);
      assert.equal(f.measured+1,f.rows);
      paid.push(at);continue;
    }
    assert(!p.complete);
    assert(q.advanced);
    assert(!done.has(q.advanced.index));
    done.add(q.advanced.index);
    if(q.weak.length){
      assert(q.weak.every(t=>t!==q.advanced.index&&done.has(t)));
      obscured.push(at);
    }
  }
  assert.equal(connections.length,54);
  // Frozen U896a compares the moving outer indication on the
  // first five transitions. The teacher tracks its contents.
  assert.equal(others.length,inside?48:44);
  assert.deepEqual(paid,[10,20,30,40,50,60]);
  assert.deepEqual(obscured,[59]);
  assert.deepEqual(changes['colour+orientation+size'],[43,45,59]);
  return {visits,connections,others,changes,obscured,paid};
}
function counts(r){
  const points=f=>r.events.flatMap((e,i)=>f(e)?[i+1]:[]);
  const charges=k=>r.events.reduce((n,e)=>n+(e.review?.cost??e.proof.cost).spent[k],0);
  return {won:r.won,n:r.steps.length,levels:r.cost,
    branches:Math.max(...r.events.map(e=>(e.review?.cost??e.proof.cost).branches)),
    cuts:points(e=>e.review?.cost.cuts||e.proof.cost.cuts),
    contradictions:points(e=>read(e)?.status==='contradicted'),
    confirmed:points(e=>read(e)?.status==='confirmed'),unmeasured:points(e=>read(e)?.status==='unmeasured'),
    stop:acquisition(r.events.at(-1))?.stop??null,
    probes:charges('probes'),investigations:charges('investigations'),
    all:charges('search'),walks:charges('walks'),edges:charges('edges'),tests:charges('tests')};
}
export function targeted({groups,report},arms=contrast,inside=false){
  const row=k=>by(groups,k,'MEMO'),base=row('combined');
  report.combined.evidence=audit(base,inside);
  const summary=Object.fromEntries(Object.keys(arms).map(k=>{
    const r=row(k);
    return [k,{...counts(r),first:point(base,r)??null}];
  }));
  report.combined.source=summary;
  for(const [k,s]of Object.entries(summary)){
    const other=row(k);
    const divergence=other.steps.findIndex((v,i)=>v.after!==base.steps[i]?.after);
    s.firstReturn=divergence===-1?other.steps.length===base.steps.length?null:other.steps.length+1:divergence+1;
  }
  for(const k of ['neither','prior','parent','suppressed','late'])assert.equal(row(k).hash,row('previous').hash);
  for(const k of ['plain','flat','direct','reverse','mirror','renew','least','unmarked','spared','assume'])
    assert.equal(row(k).hash,base.hash);
  for(const k of ['absent','all','choice','window'])assert.equal(summary[k].won,2);
  assert.equal(summary.partial.won,1);
  assert.equal(summary.visible.won,5);
  assert.equal(summary.nomeasure.won,4);
  assert.deepEqual(summary.combined.cuts,[]);
  assert.equal(summary.assume.unmeasured.length,54);
  assert.equal(summary.previous.first,1);
  assert.equal(summary.previous.firstReturn,23);
  assert.equal(summary.absent.first,23);
  assert.equal(summary.choice.firstReturn,23);
  assert.deepEqual(row('absent').steps.slice(0,22),base.steps.slice(0,22));
  const definitions=['exact','posesize','shadesize','shadepose','size','pose','shade','combined'];
  const levels=definitions.map(k=>summary[k].won);
  assert.deepEqual(levels,[3,3,3,3,4,3,3,6]);
  report.combined.cube=Object.fromEntries(definitions.map((k,i)=>[k,{levels:levels[i],enabled:[
    ...(['combined','posesize','size','pose'].includes(k)?['colour']:[]),
    ...(['combined','shadesize','size','shade'].includes(k)?['orientation']:[]),
    ...(['combined','shadepose','pose','shade'].includes(k)?['size']:[])
  ]}]));
  const y=k=>summary[k].won;
  report.combined.interaction={
    colourAndOrientation:y('size')-y('posesize')-y('shadesize')+y('exact'),
    colourAndSize:y('pose')-y('posesize')-y('shadepose')+y('exact'),
    orientationAndSize:y('shade')-y('shadesize')-y('shadepose')+y('exact'),
    three:y('combined')-y('size')-y('pose')-y('shade')+y('posesize')+y('shadesize')+y('shadepose')-y('exact')};
  report.combined.effects=[];
  for(const code of focus.filter(t=>t!==base.code)){
    const ref=by(groups,'combined',code);
    for(const k of Object.keys(arms)){
      const r=by(groups,k,code);
      if(r.hash!==ref.hash)report.combined.effects.push({code,arm:k,
        first:point(ref,r)??null,base:ref.won,won:r.won,levels:r.cost});
      if(!['window','prior','parent','suppressed','nomeasure','plain','flat','late'].includes(k))
        assert.equal(r.hash,ref.hash);
    }
  }
}
export function general(s,inside=false){
  earlier(s);
  const {groups,report}=s;
  const x=by(groups,'active','MEMO');
  report.active.collections=audit(x,inside);
  for(const name of ['passive','unlinked','empty'])assert.equal(by(groups,name,x.code).won,2);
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
  execute({source,contrastSource,outputs,previous,paired,contrast,focus,targeted,general});
