// Relearn a local alphabet after removing all evidence for one type.
// Three exclusions answer different questions. None is a new world.
// Only isolated, visible activations supply labels. In particular a
// mixture containing the missing term never gives an equation for it.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,evidence} from './harness.mjs';
import {observations,parse,verify} from './glyph-forks.mjs';
import {decode} from './distill-records.mjs';
import {pulses,admissible} from '../../src/gsa/factors/tides.mjs';
import {GlyphFamilies} from '../../src/gsa/factors/glyph-families.mjs';
import {Rates} from '../../src/gsa/factors/rates.mjs';
import {project} from './glyph-forecast.mjs';

const fields=['effect','kept'];
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const active=t=>t.g.stock.concat(t.g.choices[0][t.j]);
const picture=(t,data)=>t.row.film.map(f=>decode(f,data.states[t.row.before].width));
function readEvents(t,data){
  const marks=active(t);
  const {evidence,other,final}=pulses(t.g,picture(t,data));
  const events=[];
  for(const e of evidence){
    const mark=marks.find(m=>m.form===e.form&&eq(m.roles,e.roles));
    if(!mark)continue;
    events.push({mark,outcome:{effect:e.effect,kept:e.kept},source:{row:t.i,frame:e.index}});
  }
  return {events,other,final};
}

export function fitFamily(earlier,missing,cut,options={}){
  const family=new GlyphFamilies(options),examples=new Map(),allowed=[];
  const omitted=m=>m.form===missing;
  for(const t of earlier){
    if(cut==='screen'&&t.g.choices.flat(2).some(omitted))continue;
    if(cut!=='signal'&&active(t).some(omitted))continue;
    allowed.push(t.i);
    for(const {mark,outcome,source} of t.events){
      if(omitted(mark))continue;
      if(examples.has(mark.form))assert.deepEqual(examples.get(mark.form),outcome);
      examples.set(mark.form,outcome);
      family.record(mark,outcome,source);
    }
  }
  assert(!family.measured.has(missing));
  return {family,examples,allowed};
}
function testPrediction(t,examples,hypothesis){
  const selected=t.g.choices[0][t.j],all=active(t);
  const uses=all.filter(q=>q.form===hypothesis.form);
  const chosen=selected.some(q=>q.form===hypothesis.form);
  if(!uses.length)return;
  const book=new Rates();
  // Use the normal composition and stock operators. There is no fitting
  // on the test decisions or on the conflicting orders of a fork.
  book.law=m=>m.form===hypothesis.form?hypothesis.outcome:examples.get(m.form);
  const projection=project(t.g,t.j,book);
  return {i:t.i,chosen,copies:uses.length,projection};
}

export function assessment(data,initial){
  assert.equal(digest(data),initial.source);
  verify(data);
  const learning=new Set(initial.calibration.map(i=>data.states[data.rows[i].before].level));
  const rows=data.rows.map((row,i)=>{
    const packet=data.states[row.before],g=parse(packet);
    return {g,i,row,j:g.directions.indexOf(row.action),level:packet.level};
  });
  const earlier=rows.filter(t=>learning.has(t.level)).map(t=>({...t,...readEvents(t,data)}));
  const later=rows.filter(t=>!learning.has(t.level));
  assert(Math.max(...earlier.map(t=>t.level))<Math.min(...later.map(t=>t.level)));
  // A specimen to be read comes from a later visible menu, without its
  // consequence or the identities of successful choices.
  const symbols=new Map();
  for(const t of later)for(const m of t.g.choices.flat(2))symbols.set(m.form,m);
  const withheld=[];
  for(const cut of ['signal','activation','screen'])for(const [form,query]of symbols){
    const {family,examples,allowed}=fitFamily(earlier,form,cut);
    const hypothesis=family.propose(query,fields);
    const control=fitFamily(earlier,form,cut,{noAgreement:true}).family.propose(query,fields);
    const tests=hypothesis?later.map(t=>testPrediction(t,examples,hypothesis)).filter(Boolean):[];
    withheld.push({cut,form,allowed,seen:[...examples.keys()],hypothesis,control,tests});
  }
  // Only after the hypothetical meanings and the two possible choices
  // at each later decision are recorded is the outcome film examined.
  const current=new Map(later.map(t=>[t.i,readEvents(t,data)]));
  const packet=t=>data.states[t.row.after];
  for(const q of withheld){
    const measured=new Map();
    for(const m of current.values())for(const e of m.events)if(e.mark.form===q.form)
      measured.set(JSON.stringify(e.outcome),e.outcome);
    const answers=[...measured.values()];
    assert.equal(answers.length,1);
    q.measured=answers[0];
    if(q.hypothesis)q.correct=eq(q.measured,q.hypothesis.outcome);
    for(const trial of q.tests){
      if(!trial.projection)continue;
      const {i,projection:p}=trial,t=rows[i],n=packet(t);
      const observed=current.get(i).final;
      assert(observed);
      const credit=n.completed>t.level-1;
      const next=!credit&&parse(n);
      const carried=next&&next.choices.length===t.g.choices.length-1;
      const stock=carried?next.stock.map(v=>JSON.stringify([v.form,v.roles])).sort():undefined;
      trial.measured=observed;
      trial.correct=eq(p.values,observed);
      trial.decision=p.safe===!!(credit||carried);
      if(stock)trial.retained=eq(p.stock,stock);
      assert.equal(p.safe,admissible(p.values,t.g.limits));
    }
  }
  const scores={};
  for(const [cut,list]of Object.entries(Object.groupBy(withheld,t=>t.cut))){
    const tested=list.flatMap(t=>t.tests).filter(t=>t.projection);
    const count=(xs,criterion)=>xs.filter(criterion).length;
    scores[cut]={types:list.length,proposed:count(list,t=>t.hypothesis),exact:count(list,t=>t.correct),
      withoutAgreement:count(list,t=>t.control),combinations:tested.length,distinct:new Set(tested.map(t=>t.i)).size,
      chosen:count(tested,t=>t.chosen),matched:count(tested,t=>t.correct),
      decisions:count(tested,t=>t.decision),retained:count(tested,t=>t.retained),
      retentionTests:count(tested,t=>t.retained!=null)};
  }
  return {source:digest(data),training:[...learning],earlier:earlier.length,later:later.length,scores,withheld};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode]=process.argv.slice(2);
  const f=evidence+'U183b-families.json.gz';
  const report=assessment(read(observations),read(evidence+'U179-predictions.json.gz'));
  assert(['--write','--check'].includes(mode));
  if(mode==='--write')save(f,report);
  else assert.equal(digest(report),digest(read(f)));
  console.log(report.scores);
}
