// Prefix-only test on already successful public play. The procedure
// forecasts the fixed external command. It has no vote in this test.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,save,digest,sum} from './harness.mjs';
import {subset} from './condition-admissions.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {identify} from '../../src/gsa/factors/processes.mjs';
import {RoleDynamics,registration,publicOperation,codeOf} from '../../src/gsa/factors/role-dynamics.mjs';

const stats=()=>({commands:0,initial:0,registered:0,prepared:0,host:0,credit:0,unread:0,outside:0,
  measured:0,contrasts:0,matching:0,unanimous:0,correct:0,decided:0,decidedCorrect:0,
  independent:0,independentCorrect:0,reduced:0,chosen:0,reset:0,diverged:0,ambiguous:0,invalid:0,
  switch:0,refused:0,newlyCorrect:0,lost:0,templates:0});
const command=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
const host=x=>typeof x.action!=='number';
const unique=v=>new Set(v).size===1;

export function replayEffects(examples,strict=false,{separate=false,trace}={}){
  const frames=[],t=stats(),suite=[];
  // Detached tournament on identical questions, including a comparator
  // that can pick a single mechanism after all the replies were seen.
  let model,issue=true,acquired=new Set();
  for(const [i,x]of examples.entries()){
    if(host(x)){t.host++;model=undefined;issue=true;continue}
    t.commands++;
    if(issue){
      t.initial++;
      const map=registration(scan(x.view),x.menu);
      model=map?new RoleDynamics(map,{strict,separate}):undefined;
      acquired=new Set();
      if(model)t.registered++;
      issue=false;
    }
    const op=model&&publicOperation(model.g,model.state,command(x));
    const forecast=op!=null?model.forecast(model.state,op):undefined;
    if(forecast)t.prepared++;
    // Only now may the examiner consult the public reply.
    if(x.credit){issue=true;model=undefined;t.credit++;continue}
    if(!model)continue;
    const next=examples[i+1];
    const reply=next&&model.read(scan(next.view),x.point?x.view:undefined);
    if(!reply){model=undefined;t.unread++;continue}
    const role=model.state.turn;
    const r=model.receive(forecast,reply);
    if(!forecast){t.outside++;continue}
    const {projections:p,indices,local}=forecast;
    const keys=p.map(t=>identify(t.state));
    const visible=identify(reply.state);
    const prior=keys[0]===visible;
    const predictions=indices.map(j=>keys[j]);
    const all=unique(predictions);
    const correct=all&&predictions[0]===visible;
    trace?.push({i,all,correct});
    if(all){
      const answers=keys.map(k=>k===visible);
      suite.push({names:forecast.list.map(codeOf),answers});
    }
    const decided=acquired.has(role)&&op>0&&op<=4&&indices.length===1;
    t.measured++;t.templates+=p.length;
    t.matching+=+r.explained;t.unanimous+=+all;t.correct+=+correct;t.contrasts+=+r.tested;
    t.decided+=+decided;t.decidedCorrect+=+(decided&&correct);
    t.independent+=+all;t.independentCorrect+=+(all&&prior);
    if(all&&correct&&!prior)t.newlyCorrect++;
    if(all&&!correct&&prior)t.lost++;
    if(r.revised)t.switch++;
    if(r.invalid)t.invalid++;
    if(r.status==='outside')t.diverged++;
    if(!all)t.ambiguous++;
    if(!r.explained)t.refused++;
    if(r.status==='reopened'){t.reset++;acquired.delete(role)}
    if(r.prior>r.left&&r.status!=='reopened'){
      t.reduced++;
      if(r.left===1){acquired.add(role);t.chosen++}
    }
    if(r.tested||r.status==='reopened'||!r.explained)frames.push({i,role,op,prior:r.prior,
      left:r.left,result:r.status,matched:r.explained,conflicts:r.invalid,
      observations:local.different,...r.left===1&&{inferred:codeOf(model.live[role][0])}});
  }
  // Compare only mechanisms expressible in every observed condition.
  // Commands independent of the question have one common reply.
  const comparisons=suite.filter(r=>r.answers.length>1);
  const names=(comparisons[0]?.names??[]).filter(k=>comparisons.every(r=>r.names.includes(k)));
  const fixed=Object.fromEntries(names.map(k=>[k,
    sum(suite,r=>+(r.answers.length===1?r.answers[0]:r.answers[r.names.indexOf(k)]))]));
  return {stats:t,fixed,frames};
}

export function paired(left,right){
  const score={both:0,improved:0,harmed:0,sameTrue:0,sameFalse:0,
    leftOnly:0,leftCorrect:0,rightOnly:0,rightCorrect:0,neither:0};
  assert.equal(left.length,right.length);
  for(const [i,x]of left.entries()){
    const y=right[i];
    assert.equal(x.i,y.i);
    if(x.all&&y.all){
      score.both++;
      if(x.correct===y.correct)score[x.correct?'sameTrue':'sameFalse']++;
      else score[y.correct?'improved':'harmed']++;
    }else if(x.all){score.leftOnly++;score.leftCorrect+=+x.correct}
    else if(y.all){score.rightOnly++;score.rightCorrect+=+y.correct}
    else score.neither++;
  }
  return score;
}

export function survey(input,part,separate=false){
  const baseline=read('docs/unified/evidence/U596e-admissions.json.gz');
  const records=subset(part).map(code=>{
    const r=read(join(input,code+'.json.gz'));
    const witness=baseline.data.find(t=>t.code===code);
    assert.equal(witness.hash,r.hash);
    assert.equal(r.digest,digest(r.examples));
    assert.equal(witness.paid,r.examples.length);
    const left=[],right=[];
    const data=replayEffects(r.examples,false,{separate,trace:right});
    if(separate)replayEffects(r.examples,false,{trace:left});
    const joint=replayEffects(r.examples,true,{separate});
    return {code,hash:r.hash,trace:r.digest,data,strict:joint.stats,...separate&&{pair:paired(left,right)}};
  });
  const totals=f=>Object.fromEntries(Object.keys(stats()).map(k=>[k,sum(records,t=>f(t)[k])]));
  const reached=records.filter(t=>t.data.stats.registered).length;
  const available=records.map(t=>t.data).filter(x=>Object.keys(x.fixed).length);
  const names=Object.keys(available[0]?.fixed??{}).filter(k=>available.every(r=>k in r.fixed));
  const fixed=Object.fromEntries(names.map(k=>[k,sum(records,t=>t.data.fixed[k]??t.data.stats.independentCorrect)]));
  const hindsight=sum(records,t=>Math.max(t.data.stats.independentCorrect,...Object.values(t.data.fixed)));
  return {scope:'Observed public moves only. No proposal or autonomous score.',fixed,hindsight,
    part,reached,records,...separate&&{separate},summary:totals(t=>t.data.stats),strict:totals(t=>t.strict)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [input,target,part='development',variant]=process.argv.slice(2);
  assert(variant==null||variant==='separate');
  const result=survey(input,part,variant==='separate');
  if(target)save(target,result);
  console.log(part,result.reached,JSON.stringify(result.summary),JSON.stringify(result.strict));
}
