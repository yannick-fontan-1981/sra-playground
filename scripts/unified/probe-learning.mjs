// Exploratory second endpoint. The alternative is a single paid sample,
// added after the response on the original path. Neither policy can
// change a historical command. Replay in strict time order. A copied
// response at the same visual state is also reported separately.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { digest,read,save,evidence,sum } from './harness.mjs';
import { EffectInquiry } from '../../src/gsa/conditional-effect.mjs';

const comparison=(a,b)=>a>=b;

// Assign both the original response and the optional one a distinct
// time. This ordering affects only what may train the following step.
export function walk(game,lessons,n=0){
  const questions=new Map(game.observations.map(t=>[t.basis.at,t]));
  const extra=new Map(lessons.map(t=>[t.at,t]));
  assert.equal(lessons.length,extra.size);
  const times=[...new Set([...questions.keys(),...extra.keys()])].sort((a,b)=>a-b);
  const engines=[new EffectInquiry(),new EffectInquiry()];
  const imported=new Map(),priorCases=new Set(),studied=new Set(),seen=new Set();
  const rows=[],trained=[];
  for(const at of times){
    const row=questions.get(at);
    if(row){
      const {basis:b}=row;
      const {frame,claim,coherence,schema,track,law,previous}=b;
      const p={at:at*2,frame,claim,coherence,schema,track,law,facts:b.facts[n]};
      const forecasts=engines.map(model=>model.propose(p));
      const [a,c]=forecasts;
      const history=imported.get(law[0])??{n:[0,0]};
      const recent=history.front===b.counts[0]+b.counts[1];
      const last=recent?(history.last??previous):previous;
      const majority=comparison(...b.counts);
      const further=comparison(b.counts[0]+history.n[0],b.counts[1]+history.n[1]);
      const votes=(before,after)=>[before,a.expected??before,after,c.expected??after];
      const changed=history.n[0]+history.n[1]>0;
      const announced={at,track,law:law[0],direct:changed,scope:studied.has(track),
        after:trained.length>0,unfamiliar:!seen.has(frame)&&!priorCases.has(frame),
        before:a.expected??null,afterLesson:c.expected??null,
        last:votes(previous,last),majority:votes(majority,further)};
      // No reference to the current answer is used above.
      for(const q of engines)q.record(row.return);
      if(row.return){
        rows.push({...announced,match:row.return.match});
        // The next factual input contains the accumulated public history.
        // Do not shadow a more recent real response with a past experiment.
        delete history.last;
      }
      seen.add(frame);
    }
    const lesson=extra.get(at);
    if(!lesson)continue;
    const {p,value,proof}=lesson;
    if(value==null)continue;
    assert.equal(p.at,at);
    assert(p.law[1]<at);
    const novel=!priorCases.has(p.frame);
    const id=p.law[0];
    if(!imported.has(id))imported.set(id,{n:[0,0]});
    const h=imported.get(id);
    h.n[Number(!value)]++;
    h.last=value;
    h.front=lesson.front;
    const q=engines[1];
    // The registered experiment has already been run. This replay
    // recomputes the candidate state for learning, not for scoring it.
    q.propose({...p,at:at*2+1,facts:p.facts[n]});
    const update=q.record({match:value,proof});
    studied.add(p.track);
    priorCases.add(p.frame);
    trained.push({at,proof,novel,created:!!update.created,retired:!!update.retired});
  }
  return {code:game.code,rows,trained};
}

export function outcome(rows,k){
  const bins=rows.map(t=>t[k].map(v=>Number(v===t.match)));
  const correct=[0,1,2,3].map(i=>sum(bins,t=>t[i]));
  const [a,b,c,d]=correct;
  const changes=(i,j)=>rows.flatMap((r,n)=>bins[n][i]===bins[n][j]?[]:
    [[r.code,r.at,bins[n][j]-bins[n][i]]]);
  const joint=[],interference=[];
  for(const [i,[a,b,c,d]]of bins.entries()){
    const t=rows[i];
    if(!a&&!b&&!c&&d)joint.push([t.code,t.at]);
    if(a&&b&&c&&!d)interference.push([t.code,t.at]);
  }
  return {n:rows.length,correct,interaction:d-b-c+a,joint,interference,
    raw:changes(0,2),combined:changes(1,3),induction:changes(2,3)};
}

export function derive(registered,answers){
  const lessons=[];
  for(const t of registered.planned){
    // Fixed primary choices only. No cherry picking after outcomes.
    if(t.kind!=='contrast')continue;
    const option=t.options[0],q=option.questions[0];
    assert.equal(q.schema.coherence,'C11');
    const ref=digest(option),a=answers.get(ref);
    assert.equal(a.command,option.command);
    assert.equal(a.at,t.at);
    assert.equal(a.code,registered.code);
    lessons.push({at:t.at,front:option.history[0]+option.history[1],value:a.aspects.matches,proof:'alternative/'+ref,
      p:{at:t.at,frame:t.source.split(':frame:').at(-1),claim:q.claim,
        coherence:q.schema.coherence,schema:q.schema,track:q.scope+'/'+option.track,
        law:[option.claim,option.priorAt,option.proof],facts:option.facts}});
  }
  return lessons;
}

export function effects(data,plan,answers,n){
  const trials=data.games.map((game,i)=>{
    const recorded=plan.games[i];
    assert.equal(recorded.code,game.code);
    return walk(game,derive(recorded,answers),n);
  });
  const rows=trials.flatMap(t=>t.rows.map(r=>({...r,code:t.code})));
  const segments={
    all:()=>true,later:t=>t.after,sameTrack:t=>t.scope,direct:t=>t.direct,
    novel:t=>t.scope&&t.unfamiliar,
  };
  const reports=Object.fromEntries(Object.entries(segments).map(([name,take])=>{
    const v=rows.filter(take);
    return [name,{games:new Set(v.map(t=>t.code)).size,
      before:v.filter(t=>t.before!==null).length,after:v.filter(t=>t.afterLesson!==null).length,
      last:outcome(v,'last'),majority:outcome(v,'majority')}];
  }));
  const receipts=trials.map(t=>({code:t.code,binding:digest(t),trained:t.trained}));
  return {quarterTurn:n,reports,receipts};
}

export function evaluate(id){
  const data=read(evidence+id+'-condition-trials.json.gz');
  const plan=read(evidence+id+'-probes.json.gz');
  const branches=read(evidence+id+'-branches.json.gz');
  const score=read(evidence+id+'-probe-results.json');
  const control=read(evidence+id+'-conditional-effects.json.gz');
  assert.equal(control.source,digest(data));
  assert.equal(branches.binding,digest(plan));
  assert.equal(score.answers,digest(branches));
  assert.equal(plan.trials,digest(data));
  const answers=new Map(branches.answers.map(t=>[t.answer.offer,t.answer]));
  assert.equal(answers.size,branches.answers.length);
  const grades=[0,1,2,3].map(n=>effects(data,plan,answers,n));
  for(const t of grades){
    const base=control.groups.all.metrics[3+t.quarterTurn];
    for(const method of ['last','majority']){
      const prior=base.result[method];
      const section=t.reports.all[method];
      assert.equal(section.n,base.total);
      assert.deepEqual(section.correct.slice(0,2),[prior.raw,prior.assisted]);
    }
  }
  return {id,source:digest(score),grades};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [id,op]=process.argv.slice(2);
  const v=evaluate(id),file=evidence+id+'-probe-learning.json.gz';
  if(op==='--write')save(file,v);
  assert.deepEqual(read(file),v);
  for(const [k,{last,majority,before,after}]of Object.entries(v.grades[0].reports))
    console.log(k,last.n,last.correct,majority.correct,before,after);
}
