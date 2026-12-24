// Score the predeclared choices regardless of their outcome. This file
// is never imported by either the selection policy or the dispatcher.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {digest,read,save,sum,evidence} from './harness.mjs';
import {checked} from './campaign.mjs';
import {motionAspects,motionKind} from '../../src/gsa/effect-components.mjs';
import {consensus,discrimination} from '../../src/gsa/alternative-probes.mjs';

export function evaluate(rows){
  const trials=rows.filter(t=>t.value!=null);
  const grades=[0,1,2,3].map(i=>{
    const all=rows.filter(t=>t.predictions[i]!==null);
    const questions=trials.filter(t=>t.predictions[i]!==null);
    const hit=(t,x)=>Number(t.value===x);
    const actual=t=>hit(t,t.predictions[i]);
    const correct=sum(questions,actual);
    const controls=Object.fromEntries(['previous','majority'].map(k=>{
      const judge=t=>hit(t,t[k]);
      const base=sum(trials,judge);
      const proposed=sum(trials,t=>hit(t,t.predictions[i]??t[k]));
      const byGame=new Map();
      let better=0,worse=0;
      for(const t of questions){
        const gain=actual(t)-judge(t);
        if(gain>0)better++;
        if(gain<0)worse++;
        byGame.set(t.code,(byGame.get(t.code)??0)+gain);
      }
      const names=f=>[...byGame].filter(([,d])=>f(d)).map(([c])=>c);
      assert.equal(better-worse,proposed-base);
      return [k,{paired:sum(questions,judge),base,proposed,better,worse,delta:proposed-base,
        gains:names(x=>x>0),losses:names(x=>x<0),ties:names(x=>x===0)}];
    }));
    return {quarterTurn:i,announced:all.length,judged:questions.length,correct,
      refused:all.length-questions.length,games:new Set(questions.map(t=>t.code)).size,controls};
  });
  const events=Object.fromEntries(Object.entries(Object.groupBy(rows,r=>r.event)).map(([k,v])=>[k,v.length]));
  return {cases:rows.length,games:new Set(rows.map(t=>t.code)).size,measured:trials.length,events,grades};
}

export function link(plan,data,panel){
  const binding=digest(plan);
  assert.equal(data.binding,binding);
  const rows=[];
  for(const [i,game]of plan.games.entries()){
    const run=panel.rows[i];
    assert.equal(run.code,game.code);
    assert.equal(run.hash,game.hash);
    for(const trial of game.planned)for(const [index,t]of trial.options.entries()){
      const z=data.answers[rows.length],a=z.answer;
      assert.equal(z.key,digest({binding,code:game.code,at:trial.at,offer:digest(t)}));
      assert.deepEqual([a.code,a.at,a.command,a.physical,a.offer,a.track,a.prefix,a.used],
        [game.code,trial.at,t.command,t.physical,digest(t),t.track,trial.prefix,trial.at]);
      assert.notEqual(a.physical,run.steps[trial.at-1].action);
      assert.equal(a.verified,digest([run.opening,...run.steps.slice(0,trial.at-1).map(s=>s.after)]));
      assert.equal(a.hash,digest(a.response));
      assert.equal(a.credit,a.response.levelsCompleted-trial.level+1);
      assert([0,1].includes(a.credit));
      if(a.credit)assert.equal(a.vector,null);
      assert.deepEqual(a.aspects,motionAspects(t.vector,a.vector));
      assert.deepEqual(t.predictions,t.outcomes.map(consensus));
      assert.deepEqual(t.interest,discrimination(t.predictions,t.previous));
      assert.equal(t.majority,t.history[0]>=t.history[1]);
      if(!index)assert.equal(trial.kind,t.interest.entropy>0?'contrast':'agreement');
      rows.push({code:game.code,at:a.at,index,kind:trial.kind,command:t.command,
        primary:index===0&&trial.kind==='contrast',divided:t.interest.divided,
        focused:t.focused,previous:t.previous,majority:t.majority,predictions:t.predictions,
        changed:a.changed,value:a.aspects.matches,event:a.credit?'credit':motionKind(a.aspects)});
    }
  }
  assert.equal(rows.length,data.answers.length);
  return rows;
}

export function review(id){
  const plan=read(evidence+id+'-probes.json.gz'),data=read(evidence+id+'-branches.json.gz');
  const panel=checked(id+'-native');
  assert.equal(digest(read(evidence+id+'-inputs.json.gz')),plan.inputs);
  assert.equal(digest(read(evidence+id+'-condition-trials.json.gz')),plan.trials);
  const rows=link(plan,data,panel);
  const subsets={primary:t=>t.primary,agreement:t=>t.index===0&&t.kind==='agreement',
    other:t=>t.index!==0,focused:t=>t.focused,divided:t=>t.primary&&t.divided,
    all:()=>true};
  const measures=Object.fromEntries(Object.entries(subsets).map(([k,f])=>[k,evaluate(rows.filter(f))]));
  return {id,binding:data.binding,answers:digest(data),
    cost:{gestures:sum(rows,t=>t.at),alternatives:rows.length,elapsedMs:sum(data.answers,t=>t.millis),
      cpuUs:sum(data.answers,t=>t.cpuUs)},measures,rows};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [id,op]=process.argv.slice(2);
  const result=review(id),file=evidence+id+'-probe-results.json';
  if(op==='--write')save(file,result);
  assert.deepEqual(read(file),result);
  for(const [k,x]of Object.entries(result.measures))console.log(k,x.cases,x.measured,
    x.grades.map(s=>[s.judged,s.correct,s.controls.previous.delta,s.controls.majority.delta].join('/')).join(' '));
  console.log(result.cost);
}
