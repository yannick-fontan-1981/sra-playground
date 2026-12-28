import assert from 'node:assert/strict';
import {test} from 'node:test';
import {read,digest,sum} from '../../scripts/unified/harness.mjs';
import {archive,reference} from '../../scripts/unified/teaching-sources.mjs';
import {horizons} from '../../scripts/unified/teaching-claims.mjs';
import {review} from '../../scripts/unified/teaching-routes.mjs';
import {restoring} from '../../scripts/unified/teaching-recovery.mjs';
import {loadBook} from '../../scripts/unified/teaching-cycle.mjs';
const cohort=["SS02","SS03","SS04","SS05","SS06","SS07","SS08","SS09","SS10","SS11","SS12","SS15","SS18"];
const events=c=>read(archive+'decisions/'+c+'.json.gz').events;

test('account for every prefix, imaged fork, simulation and distinct physical suffix',()=>{
  const rows=[];
  let decisions=0,forks=0,trajectories=0,exact=0,independent=0;
  for(const c of cohort){
    const data=read(archive+'decisions/'+c+'.json.gz');
    const a=data.events;
    const b=loadBook(c);
    const t=reference(c);
    assert.equal(data.head.script,digest(b));
    assert.equal(data.head.origin,t.source.hash);
    assert.equal(b.levels.length,t.source.levels);
    assert.equal(t.source.steps.length,a.length);
    assert(a.every(v=>v.assessment.retained.length&&v.acceptance.delegation==='Codex'&&!v.reading.available));
    const file=archive+'offers/'+c;
    const trial=review(t,read(file+'.json.gz'),read(file+'-routes.json.gz'));
    rows.push(trial);
    decisions+=a.length;forks+=sum(a,v=>v.observation.alternate.length);
    const plans=horizons(a);
    trajectories+=plans.length;
    exact+=plans.filter(p=>p.equal).length;
    const changed=plans.filter(p=>!p.equal);
    assert.equal(changed.length,trial.different);
    independent+=trial.projected;
  }
  assert.deepEqual([decisions,forks,trajectories,exact,independent],[5737,11883,4733,4524,4421]);
  assert.deepEqual(['different','routes','credited','accurate','tested','rebuilt'].map(k=>sum(rows,t=>t[k])),
    [209,33,21,92,1136,4601]);
});
test('separate the radius from a mere outline and distinguish failure from reconstruction',()=>{
  const a=events('SS05');
  const moving=a.flatMap(t=>t.observation.detail.feedback?.contest??[]);
  assert.equal(moving.length,356);
  assert.equal(moving.filter(t=>t.evidence>0).length,125);
  assert.equal(moving.filter(t=>t.matches.length===1&&t.matches.includes('enclosed')).length,3);
  const surprises=a.filter(t=>t.assessment.revise.length);
  assert.deepEqual(surprises.map(v=>v.proposal.index),[282,315,362]);
  assert(surprises.every(t=>t.observation.detail.feedback.reconstruction));
});
test('joint and local image selection each have specific witnesses',()=>{
  const rows=cohort.flatMap(c=>events(c));
  const cases=rows.flatMap(v=>v.observation.detail.separate??[]).filter(x=>x.separated);
  assert.equal(cases.filter(v=>v.matches.includes('joint')).length,3);
  assert.equal(cases.filter(v=>v.matches.includes('closest')).length,21);
  const conflicts=rows.filter(v=>v.assessment.retained.includes('other-plan'));
  assert.equal(conflicts.length,8);
  assert(conflicts.every(t=>t.assessment.revise.includes('actors')));
  const premature=events('SS18')[311];
  assert(premature.assessment.revise.includes('credit'));
  assert(!premature.observation.credit);
});
test('a reset can exploit a newly revealed influence without learning from the test branches',()=>{
  const c='SS11',data=read(archive+'offers/'+c+'-recovery.json');
  assert.deepEqual(JSON.parse(JSON.stringify(restoring(reference(c)))),data);
  const [t]=data.trials;
  assert.deepEqual(t.observations.map(x=>x.found),[false,false,false,true]);
  assert.deepEqual(t.links,[{from:[332],to:269}]);
  assert.equal(t.agreement,42);
  assert.equal(t.interaction,1);
});
