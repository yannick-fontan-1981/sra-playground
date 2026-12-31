// Development examiner only. Re-run the ten already published intact
// paths. No recommendations or solver facts enter the subject.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {game,read,save,digest} from './harness.mjs';
import {sourceRevision,policies} from './project-occasions.mjs';
import {commonPlaces} from './access-baseline.mjs';
import {replay} from './replay.mjs';
import {PublicLearner} from '../../src/gsa/factors/public-learner.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {publicPolicy} from '../../src/gsa/factors/model-advisor.mjs';
import {createLearner} from '../../src/gsa/knowledge/atlas/learner.mjs';

const control=read('docs/unified/evidence/U667v-model.json.gz').runs[0];
assert.equal(control.tag,'U667b');
export function checkInputs(panel){
  assert.equal(panel.manifest.source,control.source);
  assert.equal(panel.manifest.policy,control.policy);
  assert.equal(panel.manifest.view,'native');
  assert.deepEqual(panel.rows.map(t=>t.code).sort(),commonPlaces);
  for(const row of panel.rows){
    const old=control.records.find(t=>t.code===row.code);
    assert(row.finished&&row.won===row.levels);
    assert.equal(row.hash,old.hash);
    assert.equal(row.view,'native');
    assert.equal(row.steps.length,old.gestures);
  }
}
async function observe(row,key){
  const opt=publicPolicy(configuration('factoredmodelmeanswatch'));
  const available=key==='traceOnly'?policies.traceOnly:policies.population;
  const subject=new PublicLearner(createLearner({...opt,...available}));
  let used=0;
  const steps=[],cpu=process.cpuUsage();
  const proof=await replay(row,(input,output,i,step)=>{
    const {frame,availableActionIds:menu}=input;
    const remaining=game.get(row.code).budgets[input.level-1]-used++;
    const proposed=subject.consider({frame,menu,remaining});
    const prior={id:i?row.steps[i-1].after:row.opening,remaining,
      proposed:proposed?.command,intent:proposed?.proof.project.intent,
      horizon:proposed?.proof.project.length,revision:proposed?.proof.population};
    const credit=output.levelsCompleted>input.levelsCompleted;
    if(typeof step.action!=='number'){
      subject.restore(step.action);
      steps.push({at:i+1,host:step.action,prior});
      return;
    }
    const command={d:step.action,...(step.point&&{p:[step.point.x,step.point.y]})};
    const report=subject.commit(command);
    // Seal the available predictions before delivering only the public return.
    const before={...prior,command,op:report?.evidence?.op,aligned:report?.aligned,
      source:report?.evidence?.prior,forecasts:report?.evidence?.alternatives};
    const seal=digest(before);
    const result=subject.receive({credit,...(!credit&&{frame:output.frame,menu:output.availableActionIds})});
    const {status,explained,prior:n,left,compatible,revised,scope,newLinks,changed,continued,actor,predicted}=result??{};
    steps.push({at:i+1,level:input.level,prior:before,seal,observed:step.after,credit,
      change:step.changed,result:{status,explained,n,left,compatible,revised,scope,newLinks,changed,continued,actor,predicted}});
    if(credit)used=0;
  });
  const cost=process.cpuUsage(cpu);
  const {projections,diagnostics}=subject.reader.report();
  return {code:row.code,hash:row.hash,steps,proof,
    population:projections.filter(p=>p.population).map(p=>({at:p.at,population:p.population})),
    branches:Math.max(0,...diagnostics.map(t=>t.branches)),cpuUs:cost.system+cost.user};
}

export function verifyOpenings(x){
  const [base,trial]=[x.traceOnly,x.population];
  const results=[];
  for(const group of [base,trial]){
    assert.deepEqual(group.map(t=>t.code).sort(),commonPlaces);
    for(const r of group){
      const old=control.records.find(t=>t.code===r.code);
      assert.equal(old.hash,r.hash);
      assert.equal(old.gestures,r.steps.length);
      assert(r.branches<=32);
      for(const [j,s]of r.steps.entries()){
        assert.equal(s.at,j+1);
        if(!s.host)assert.equal(digest(s.prior),s.seal);
      }
    }
  }
  for(const x of base){
    const y=trial.find(t=>t.code===x.code);
    let plus=0,minus=0;
    for(const [i,o]of x.steps.entries()){
      const t=y.steps[i];
      assert.deepEqual([o.host,o.prior.id,o.prior.command,o.observed,o.credit],
        [t.host,t.prior.id,t.prior.command,t.observed,t.credit]);
      if(o.result?.explained!==true&&t.result?.explained===true)plus++;
      if(o.result?.explained===true&&t.result?.explained!==true)minus++;
    }
    const score=g=>g.steps.filter(t=>t.result?.explained===true).length;
    results.push({code:x.code,n:x.steps.length,baseline:score(x),treatment:score(y),
      plus,minus,changed:y.population.map(t=>t.at)});
  }
  return results;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [file,out]=process.argv.slice(2);
  assert(file&&out&&!existsSync(out));
  const panel=read(file);
  checkInputs(panel);
  const source=sourceRevision(),x={source,control:control.source,traceOnly:[],population:[]};
  for(const [i,row]of panel.rows.entries()){
    const keys=['traceOnly','population'];
    for(const k of i%2?keys.reverse():keys)x[k].push(await observe(row,k));
  }
  assert.equal(sourceRevision(),source);
  x.results=verifyOpenings(x);
  console.log(JSON.stringify(x.results));
  save(out,x);
}
