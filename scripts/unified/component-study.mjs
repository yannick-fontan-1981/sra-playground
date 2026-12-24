import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {read,save,digest,evidence} from './harness.mjs';
import {testGame} from './conditional-effects.mjs';
import {FactoredMotion,components} from '../../src/gsa/factored-motion.mjs';

export function forecast(game,episode,n){
  const answers=[];
  assert.equal(game.code,episode.code);
  assert.equal(game.observations.length,episode.records.length);
  const system=new FactoredMotion();
  for(const [i,t]of game.observations.entries()){
    const {at,frame,claim,coherence,schema,track,law,facts,focused}=t.basis;
    const entry=episode.records[i];
    assert.equal(entry.base.at,at);
    assert.equal(entry.base.law,law[0]);
    const p={at,frame,claim,coherence,schema,track,law,facts:facts[n]};
    const plan=system.propose(p,entry.base.prior);
    const result=entry.observed;
    const {outcome,review}=system.record(result?.vector,t.return?.proof);
    assert.equal(result?.aspects.matches,t.return?.match);
    for(const k of components)if(review[k].created){
      const c=review[k].created;
      assert.equal(c.law,law[0]);
      assert.equal(c.coherence,coherence);
      assert(c.examples.every(t=>t.at<=at));
    }
    const {counts:[yes,no],previous}=t.basis;
    answers.push({code:game.code,at,focused,law:law[0],plan,review,
      outcome,match:t.return?.match??null,last:previous,majority:yes>=no});
  }
  return answers;
}

export function grade(rows){
  const evaluated=rows.filter(t=>t.match!==null);
  const issued=evaluated.filter(t=>t.expected!==undefined);
  const score=(cases,f)=>cases.filter(t=>f(t)===t.match).length;
  const result={eligible:evaluated.length,issued:issued.length,
    withheld:rows.filter(t=>t.match===null&&t.expected!==undefined).length,
    games:new Set(issued.map(t=>t.code)).size,correct:score(issued,t=>t.expected)};
  for(const method of ['last','majority']){
    const raw=score(evaluated,t=>t[method]);
    const assisted=score(evaluated,t=>t.expected??t[method]);
    const wins=[],losses=[];
    for(const [name,tests]of Object.entries(Object.groupBy(issued,t=>t.code))){
      const d=score(tests,t=>t.expected)-score(tests,t=>t[method]);
      if(d>0)wins.push(name);
      if(d<0)losses.push(name);
    }
    result[method]={raw,assisted,paired:score(issued,t=>t[method]),delta:assisted-raw,wins,losses};
  }
  return result;
}

function measure(data,tracking,n){
  const all=tracking.runs.flatMap((r,i)=>forecast(data.games[i],r,n));
  const aspect=Object.fromEntries(components.map(k=>[k,grade(all.map(t=>({
      code:t.code,match:t.outcome[k],...t.plan.questions[k]})))]));
  const exact=all.map(t=>({...t,expected:t.plan.expected}));
  const global=grade(exact),actor=grade(exact.filter(t=>t.focused));
  const original=data.games.flatMap(g=>testGame(g,[true,true,n]).events.map(v=>({...v,code:g.code})));
  const visible=exact.filter(t=>t.match!=null);
  assert.equal(original.length,visible.length);
  const overlap=[],contradiction=[],newCases=[],missing=[];
  for(const [i,a]of visible.entries()){
    const b=original[i];
    for(const p of ['code','at','match','last','majority'])assert.equal(a[p],b[p]);
    if(a.expected!==undefined&&b.issued){
      (a.expected===b.expected?overlap:contradiction).push([a.code,a.at,a.expected===a.match]);
    }else if(a.expected!==undefined)newCases.push([a.code,a.at,a.expected===a.match]);
    else if(b.issued)missing.push([a.code,a.at,b.expected===b.match]);
  }
  const programs=all.filter(t=>components.some(k=>t.review[k].created||t.review[k].retired||
    t.plan.questions[k].expected!==undefined)).map(({code,at,law,plan,review,outcome})=>({code,at,law,plan,review,outcome}));
  return {n,aspect,global,actor,overlap,contradiction,newCases,missing,
    audit:digest(all),...(n===0?{programs}:{})};
}

export function analyze(id){
  const data=read(evidence+id+'-condition-trials.json.gz'),tracking=read(evidence+id+'-motion-vectors.json.gz');
  assert.equal(digest(data),tracking.source);
  assert.equal(digest(read(evidence+id+'-conditional-effects.json.gz')),tracking.study);
  assert.equal(data.games.length,tracking.runs.length);
  return {id,binding:digest(tracking),grades:[0,1,2,3].map(n=>measure(data,tracking,n))};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [id,op]=process.argv.slice(2);
  const data=analyze(id),file=evidence+id+'-components.json.gz';
  if(op==='--write')save(file,data);
  assert.deepEqual(read(file),data);
  for(const {n,aspect,global,actor,contradiction}of data.grades){
    const label=t=>[t.issued,t.correct,t.last.delta,t.majority.delta].join('/');
    console.log(n,components.map(k=>label(aspect[k])).join(' '),label(global),label(actor),contradiction.length);
  }
}
