// Use the vocabulary available before a gesture. The observed label is
// consulted after constructing all choices. A substitution confirmed by
// public replay distinguishes a demonstrated choice from a nearby guess.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,matchSet,digest,sum} from './harness.mjs';
import {successes} from './success-contrasts.mjs';
import {reference} from './teaching-sources.mjs';
import {file,verify} from './test-representatives.mjs';
import {scan,key} from '../../src/gsa/factors/scene.mjs';
import {decode} from './distill-records.mjs';
import {ChoiceHistory} from '../../src/gsa/factors/choice-history.mjs';

export function scenes(article,control){
  const {source,trace,audit}=article;
  const recorded=verify(article,control);
  const checked=new Map(recorded.map(t=>[t.i,t]));
  const history=new ChoiceHistory(),cases=[];
  for(const [i,t]of trace.events.entries()){
    if(i===0||source.steps[i-1].level!==source.steps[i].level)history.boundary();
    if(t.d!==6){history.interrupt();continue}
    const scene=scan(decode(t.frame,t.w));
    const possible=history.candidates(scene);
    const trial=checked.get(i);
    const selected=trial.p?possible.findIndex(q=>key(q.p)===key(trial.p)):-1;
    if(trial.p)assert(selected>=0);
    const used=trial.after===trial.expected;
    const terms=possible.map(t=>t.terms);
    assert(terms.every(terms=>terms.every(Number.isSafeInteger)));
    cases.push({i,target:used?selected:-1,terms,terminal:t.credit,continued:!!history.prior});
    const a=audit.rows[i];
    history.observe(scene,t.xy,a.before.hash!==a.after.hash,t.credit);
  }
  assert.equal(cases.length,recorded.length);
  return {code:source.code,hash:source.hash,cases};
}
export function assemble(get=reference){
  const raw=read(file);
  matchSet(raw,successes);
  return raw.map(t=>scenes(get(t.code),t));
}
if(import.meta.main){
  const [dest,dir]=process.argv.slice(2);
  const data=assemble(dir?c=>read(join(dir,c+'.json.gz')):reference);
  const records=data.flatMap(t=>t.cases);
  console.log({hash:digest(data),games:data.filter(t=>t.cases.length).length,steps:records.length,
    alternatives:sum(records,t=>t.terms.length),eligible:records.filter(t=>t.target>=0).length});
  if(dest)save(dest,data);
}
