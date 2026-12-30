// The hidden configuration is kept by the examiner. Predictions and
// the experimental menu are sealed before consulting its consequences.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,evidence} from './harness.mjs';
import {library,sources} from './assumption-comparison.mjs';
import {proposedEdits,commonEdits,effectsOf,changedTerms} from '../../src/gsa/factors/argument-invention.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';
import {investigations,survivors} from '../../src/gsa/factors/intervening-questions.mjs';

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const modes=['unassisted','first','information','consequence'];
const unique=a=>[...new Set(a)];
const sum=(rows,fn)=>rows.reduce((s,t)=>s+Number(fn(t)),0);
const answer=(f,q)=>derive(f,q.values,q.law);
const apply=(q,{term,model})=>term==='values'?{...q,values:model.values}:
  {...q,law:{...q.law,[term]:model.law[term]}};

export function generate(formula,initial,edits,protocol){
  const raw=proposedEdits(formula,initial,{priority:commonEdits(edits),limit:protocol.maxEdits});
  // The assignments are also possible questions. Their effects on the
  // candidate worlds are simulated before observing any hidden output.
  const variants=[initial,...raw.map(v=>v.model)];
  const worlds=variants.map((v,k)=>({k,future:answer(formula,v),
    responses:raw.map(u=>answer(formula,apply(v,u)))}));
  const questions=raw.map((_,i)=>i);
  const starts=questions.slice(0,protocol.starts),permitted=questions.slice(protocol.starts);
  const estimates=variants.length*(raw.length+1);
  return {raw,worlds,variants,starts,permitted,estimates};
}
function assess(model,formula,target,future,cause,input){
  const {worlds,raw,variants,permitted}=model;
  const observed=answer(formula,apply(target,raw[input]));
  const trial=investigations(worlds,[{input,observed}],permitted);
  const {remaining,choices}=trial;
  // Missing responses never eliminate an explanation. The retained
  // order is fixed. In particular, the unchanged candidate comes first.
  const measures=new Map();
  const verdict=index=>{
    if(measures.has(index))return measures.get(index);
    const chosen=index!=null;
    const returned=chosen?answer(formula,apply(target,raw[index])):undefined;
    const pool=chosen?survivors(remaining,[{input:index,observed:returned}]):remaining;
    const best=pool.find(t=>t.future!=null);
    const hit=!!best&&same(best.future,future);
    const exact=!!best&&same(variants[best.k],target);
    const showing=chosen&&returned!=null&&same(returned,future);
    const changes=chosen&&cause.includes(raw[index].term);
    const result={chosen,index,missing:chosen&&returned==null,changes,showing,
      left:pool.length,refused:!best,selection:best?.k,hit,exact};
    measures.set(index,result);return result;
  };
  const outcomes=Object.fromEntries(modes.map(mode=>[mode,verdict(trial[mode])]));
  const random=(choices.length?choices:[undefined]).map(verdict);
  const randomAccuracy=sum(random,t=>t.hit)/random.length;
  const altered=cause.includes(raw[input].term);
  const hidden=observed!=null&&!altered&&same(observed,worlds[0].responses[input])&&
    !same(future,worlds[0].future);
  const clue=observed!=null&&same(observed,future);
  const ambiguous=remaining.length>1;
  const divergent=unique(remaining.filter(t=>t.future!=null).map(t=>JSON.stringify(t.future))).length>1;
  return {input,altered,hidden,clue,ambiguous,divergent,read:observed!=null,
    compatible:remaining.length,alternatives:choices.length,randomAccuracy,outcomes};
}
function assessRow(rows,q,protocol){
  const {formula,method}=q.c;
  const donors=sources(rows,q);
  const edits=donors.flatMap(t=>effectsOf(t.c.formula,t.first,t.second));
  const model=generate(formula,q.first,edits,protocol);
  const {variants,worlds,raw,starts}=model;
  const mask=digest([raw,worlds]);
  const cases=[q.second,q.first].flatMap((v,i)=>{
    const expected=i===0?q.contrast:q.expected;
    assert.deepEqual(answer(formula,v),expected);
    const cause=changedTerms(q.first,v);
    return starts.map(input=>({id:q.id,control:i>0,...assess(model,formula,v,expected,cause,input)}));
  });
  assert.equal(mask,digest([raw,worlds]));
  const lost=worlds.slice(1).filter(t=>t.future!=null&&same(t.future,q.expected));
  const visible=lost.filter(t=>t.responses.some((v,i)=>v!=null&&worlds[0].responses[i]!=null&&
    !same(v,worlds[0].responses[i])&&raw[i].term!==raw[t.k-1].term));
  return {id:q.id,formula,method,fold:q.fold,mask,edits:raw.length,estimates:model.estimates,
    exact:variants.some(v=>same(v,q.second)),consequence:worlds.some(v=>same(v.future,q.contrast)),
    ignored:lost.length,revealed:visible.length,cases};
}
const rounded=n=>Math.round(n*1000)/1000;
function report(rows){
  const total={contexts:rows.length,units:unique(rows.map(t=>t.id)).length,
    ambiguous:sum(rows,t=>t.ambiguous),divergent:sum(rows,t=>t.divergent),
    missing:sum(rows,t=>!t.read),displayed:sum(rows,t=>t.clue),
    randomExpected:rounded(sum(rows,t=>t.randomAccuracy))};
  for(const mode of modes){
    const values=rows.map(t=>t.outcomes[mode]);
    const count=field=>sum(values,t=>t[field]);
    const matched=(pre,post)=>rows.filter(t=>t.outcomes.unassisted.hit===pre&&t.outcomes[mode].hit===post);
    const gains=matched(false,true),losses=matched(true,false);
    const clean=gains.filter(t=>t.read&&!t.altered&&!t.clue&&!t.outcomes[mode].changes&&
      !t.outcomes[mode].showing&&!t.outcomes[mode].missing);
    total[mode]={asked:count('chosen'),missing:count('missing'),sameArgument:count('changes'),
      displayed:count('showing'),correct:count('hit'),exact:count('exact'),abstained:count('refused'),
      gains:gains.length,losses:losses.length,gainedUnits:unique(gains.map(t=>t.id)).length,
      lostUnits:unique(losses.map(t=>t.id)).length,
      indirectGains:clean.length,indirectUnits:unique(clean.map(t=>t.id)).length};
  }
  return total;
}
export function run(protocol){
  const rows=library();
  assert.equal(rows.length,207);
  const details=rows.map(q=>assessRow(rows,q,protocol));
  const all=details.flatMap(t=>t.cases),actual=all.filter(t=>!t.control);
  const hidden=actual.filter(t=>t.hidden),control=all.filter(t=>t.control);
  const summary={models:rows.length,operators:unique(details.map(t=>t.formula)).length,
    methodsRepresented:unique(details.map(t=>t.method)).length,formulasEvaluated:sum(details,t=>t.estimates),
    changes:sum(details,t=>t.edits),consequence:sum(details,t=>t.consequence),exact:sum(details,t=>t.exact),
    identical:sum(details,t=>t.ignored),distinguished:sum(details,t=>t.revealed),
    modelsIgnoring:sum(details,t=>t.ignored>0),modelsRevealing:sum(details,t=>t.revealed>0)};
  const grouped=Object.fromEntries(unique(details.map(t=>t.formula)).map(f=>[f,report(details.filter(t=>t.formula===f).flatMap(t=>t.cases).filter(t=>!t.control))]));
  return {protocol:digest(protocol),summary,actual:report(actual),otherArgument:report(actual.filter(t=>!t.altered)),
    concealed:report(hidden),control:report(control),grouped,details};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const result=run(read(evidence+'U430a-protocol.json'));
  if(process.argv.includes('--save'))save(evidence+'U430b-experiments.json.gz',result);
  console.log(JSON.stringify({summary:result.summary,actual:result.actual,concealed:result.concealed,control:result.control.consequence}));
}
