// Chronological fit from the public endpoints of a single run. Freeze
// the learner before scoring any action fork. In particular, never show
// it the movie from which the evaluation later reads the last heights.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,evidence,check} from './harness.mjs';
import {decode} from './distill-records.mjs';
import {verify,parse,observations} from './glyph-forks.mjs';
import {Rates,quantityModel} from '../../src/gsa/factors/rates.mjs';
import {admissible,pulses} from '../../src/gsa/factors/tides.mjs';
import {advance} from '../../src/gsa/factors/horizon.mjs';
import {glyph} from '../../src/gsa/factors/glyph-effects.mjs';

const file=evidence+'U179-predictions.json.gz';
const identity=t=>JSON.stringify([t.form,t.roles]);
const signs=list=>list.map(identity).sort();
const vocabulary=list=>list.map(t=>t.form).sort();
const unique=list=>[...new Map(list.map(t=>[identity(t),t])).values()];
const same=(a,b)=>a!=null&&b!=null&&JSON.stringify(a)===JSON.stringify(b);
const size=(list,f)=>list.filter(f).length;

function transition(data,row){
  const {before,after,action}=row;
  const g=parse(data.states[before]),out=data.states[after];
  const j=g.directions.indexOf(action);
  assert(j>=0);
  const credit=out.completed>data.states[before].completed;
  const next=credit?undefined:parse(out);
  return {g,j,next,credit,continued:next?.choices.length===g.choices.length-1};
}

export function fit(data,indices,options={}){
  const book=new Rates({enabled:true,stableOnly:true,...options});
  const lessons=[],seen=new Set(),groups=new Set(),addressed=new Set();
  for(const i of indices){
    const {g,j,next}=transition(data,data.rows[i]);
    const group=g.choices[0][j];
    const observed=book.see(g,j,undefined,next);
    lessons.push({i,observed});
    if(!observed.complete)continue;
    for(const t of group.concat(g.stock))seen.add(t.form);
    groups.add(JSON.stringify(vocabulary(group)));
    addressed.add(JSON.stringify(signs(group)));
  }
  return {book,lessons,seen,groups,addressed};
}
export function project(g,j,book,mode){
  const selected=g.choices[0][j],active=mode==='noStock'?[]:g.stock;
  const marks=active.concat(selected);
  const applied=mode==='single'?unique(marks):marks;
  const effects=book.combined(g,applied,{onlyDirect:mode==='noLinks'});
  if(!effects)return;
  const values=advance({values:g.values},effects).values;
  const stay=selected.filter(t=>book.law(t).kept);
  const stock=signs(active.concat(stay));
  return {values,stock,safe:admissible(values,g.limits)};
}
function viable(g,book){
  const {state,sequence}=quantityModel(g,book);
  const accepted=[];
  function visit(s,word){
    if(word.length===sequence.length){accepted.push(word);return}
    assert.equal(sequence[word.length].length,g.directions.length);
    for(const d of sequence[word.length]){
      const n=advance(s,d);
      if(admissible(n.values,s.limits))visit({...n,limits:s.limits},word+g.directions[d.i]);
    }
  }
  visit(state,'');
  return accepted.sort();
}

export function summary(rows){
  const compare=name=>{
    const predicted=rows.filter(t=>t[name]);
    return {given:predicted.length,correct:size(predicted,t=>same(t[name].values,t.actual)),
      decisions:size(predicted,t=>t[name].safe===t.advanced)};
  };
  const other=rows.filter(t=>same(t.actual,t.rival?.values));
  return {count:rows.length,positive:size(rows,t=>t.advanced),negative:size(rows,t=>!t.advanced),
    novelComposition:size(rows,t=>t.unseen),novelBindings:size(rows,t=>t.unseenBindings),
    changed:size(rows,t=>!same(t.predicted.values,t.rival?.values)),
    ...Object.fromEntries(['predicted','whole','literal','rival','single','noLinks','noStock'].map(k=>[k,compare(k)])),
    stable:size(rows,t=>t.stock),matched:size(rows,t=>same(t.stock,t.predicted.stock)),
    equal:other.length,equalStable:size(other,t=>t.stock),
    distinguishedByStock:size(other,t=>same(t.stock,t.predicted.stock)&&!same(t.stock,t.rival?.stock)),
    missingEffects:size(rows,t=>t.unmeasured>0)};
}

export function evaluate(data,ref,control,n=7){
  const inspected=verify(data,ref);
  const calibration=inspected.training.slice(0,n);
  const {book,lessons,seen,groups,addressed}=fit(data,calibration);
  const flat=fit(data,calibration,{parts:false}).book;
  const literal=fit(data,calibration,{literal:true}).book;
  const vocabulary=[...book.study.examples.values()].map(t=>({
    form:t.form,slots:glyph(t).slots,joins:glyph(t).joins,law:book.law(t)
  }));
  const records=[],openings=[];
  for(const [i,row]of data.rows.entries()){
    const {before,action,start,route}=row;
    const g=parse(data.states[before]),j=g.directions.indexOf(action);
    const decision=g.choices[0][j];
    const predicted=project(g,j,book);
    const rival=project(g,1-j,book);
    const variants={whole:project(g,j,flat),literal:project(g,j,literal)};
    for(const name of ['noStock','noLinks','single'])variants[name]=project(g,j,book,name);
    if(!route.length&&!openings.some(q=>q.start===start)){
      const v=control.rows[openings.length],plans=viable(g,book);
      openings.push({start,level:v.level,domain:v.trials,plans,observed:v.wins,matched:same(plans,v.wins)});
    }
    // Only read outcomes and animations after the alternatives are frozen.
    const {next,credit,continued}=transition(data,row);
    const film=row.film.map(t=>decode(t,data.states[before].width));
    const measured=pulses(g,film);
    const actual=measured.final;
    assert(actual);
    if(continued)assert.deepEqual(actual,next.values);
    const advanced=credit||continued;
    const kept=continued?signs(next.stock):undefined;
    records.push({i,start,depth:route.length,action,used:calibration.includes(i),later:start>=n,
      unknownForms:decision.filter(t=>!seen.has(t.form)).length,
      unseen:!groups.has(JSON.stringify(decision.map(t=>t.form).sort())),
      unseenBindings:!addressed.has(JSON.stringify(signs(decision))),
      predicted,rival,...variants,actual,stock:kept,advanced,credit,unmeasured:measured.other.length});
  }
  assert.equal(book.study.at,n);
  return {source:digest(data),control:digest(control),calibration,lessons,vocabulary,
    comparisons:book.study.contrasts(),openings,records,
    all:summary(records),outside:summary(records.filter(t=>!t.used)),
    heldOut:summary(records.filter(t=>t.later))};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode,code]=process.argv.slice(2);
  assert(['--write','--check'].includes(mode));
  const r=check(read(evidence+'U173p-results.json.gz').arms.at(-1).rows.find(t=>t.code===code));
  const value=evaluate(read(observations),r,read(evidence+'U176f-words.json.gz'));
  if(mode==='--write')save(file,value);
  else assert.equal(digest(value),digest(read(file)));
  console.log(value.heldOut,value.openings.map(t=>t.matched));
}
