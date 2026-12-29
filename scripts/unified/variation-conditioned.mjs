import assert from 'node:assert/strict';
import {gzipSync,gunzipSync} from 'node:zlib';
import {writeFileSync,readFileSync} from 'node:fs';
import {prototypeLibrary,compareProspects,casesAt} from '../../src/gsa/factors/variations/conditioned.mjs';
import {elementary} from '../../src/gsa/factors/variations/analogy.mjs';
import {signature} from './variation-screen.mjs';

const bucket=()=>({examined:0,supported:0,predicted:0,correct:0,simple:0,gained:0,lost:0,
  novel:0,newPrediction:0,newSimple:0,flat:0,flatCorrect:0,flatChange:0,flatWrong:0,
  flatCovered:0,protected:0,agrees:0,alternatives:0,covered:0,
  extraReading:0,informative:0,corrected:0});
const cells=[0,1,2,3];
export function evaluate({signals,answers,family},n,skip,{fixed=false,hide=false}={}){
  const training=prototypeLibrary(n);
  const outcome=i=>answers[fixed?i&2:i];
  const observed=cells.map(i=>i===skip?null:outcome(i));
  const simple=elementary(observed,skip).simple;
  const flat=new Set(observed).size===2;
  const r=compareProspects(training,hide?null:signals,observed,skip,
    {minimum:-Infinity,exclude:new Set([family])});
  const guess=r?.hypothesis??simple,neutral=r?.neutral??observed[skip^1];
  // The existence of a laboratory response is never proof that the
  // receiving world has a live dependency. A rival requires a probe.
  const ask=r!=null&&r.rival!=null;
  const possibilities=new Set([neutral,...r?.options??[]]);
  const actual=outcome(skip);
  return {actual,simple,guess,neutral,ask,flat,covered:possibilities.has(actual),
    novel:!observed.includes(actual),supported:!!r,agrees:r?.unchanged??false,
    exchangeable:ask&&(actual===neutral||actual===r.rival),rival:r?.rival??null};
}
function record(c,t){
  const {actual:y,simple:s,guess:g,neutral:u,rival:r}=t;
  c.examined++;c.supported+=Number(t.supported);c.predicted+=Number(g!==s);
  c.correct+=Number(g===y);c.simple+=Number(s===y);
  c.gained+=Number(g===y&&s!==y);c.lost+=Number(g!==y&&s===y);
  c.novel+=Number(t.novel);c.newPrediction+=Number(t.novel&&g===y);c.newSimple+=Number(t.novel&&s===y);
  c.flat+=Number(t.flat);c.flatCorrect+=Number(t.flat&&g===y);
  c.flatChange+=Number(t.flat&&g!==s);
  c.flatWrong+=Number(t.flat&&g!==s&&g!==y);
  c.flatCovered+=Number(t.flat&&t.covered);
  c.protected+=Number(u===y);c.agrees+=Number(t.agrees);
  c.alternatives+=Number(t.ask);c.covered+=Number(t.covered);
  c.extraReading+=Number(t.ask&&r===y);
  c.informative+=Number(t.exchangeable);
  c.corrected+=Number(t.agrees&&s!==y&&u===y);
}
export function assess(){
  const active=bucket(),frozen=bucket(),without=bucket();
  const rows=[];
  for(let n=2;n<=8;n++)for(const study of casesAt(n)){
    const trials=cells.map(skip=>{
      const a=evaluate(study,n,skip),b=evaluate(study,n,skip,{fixed:true});
      const noSignal=evaluate(study,n,skip,{hide:true});
      assert.equal(noSignal.guess,noSignal.simple);
      if(a.flat&&b.flat&&a.simple===b.simple)assert.equal(a.guess,b.guess);
      record(active,a);record(frozen,b);record(without,noSignal);
      return {active:a,frozen:b};
    });
    rows.push({n,system:study.name,excluded:study.family,trials});
  }
  return {scope:'Development controls with an anonymous upstream signal and a frozen receiving path',
    active,frozen,without,rows};
}
if(import.meta.main){
  const [mode,tag]=process.argv.slice(2);
  if(mode)assert.match(tag,/^U\d+[a-z]+$/);
  const path='docs/unified/evidence/'+tag+'-conditioned.json.gz';
  const t=assess();
  if(mode==='--save')writeFileSync(path,gzipSync(JSON.stringify(t)),{flag:'wx'});
  else if(mode==='--check')assert.deepEqual(JSON.parse(gunzipSync(readFileSync(path))),t);
  else assert.equal(mode,undefined);
  console.log(JSON.stringify({a:t.active,b:t.frozen,hash:signature(t)}));
}
