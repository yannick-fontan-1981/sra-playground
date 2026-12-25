// Learn the dependence of an effect on a previous intervention. The
// control for A then B is B without A. Only the anonymous hypothesis
// trees travel to a held-out world. No factual branch is consulted there.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {evidence,read,save,digest} from './harness.mjs';
import {mentors,decode} from './distill-records.mjs';
import {readProbes,consequence} from './precedence-probes.mjs';
import {ranking} from './teach-relations.mjs';
import {scan,locus,move} from '../../src/gsa/factors/scene.mjs';
import {induce,balanced} from '../../src/gsa/factors/induction.mjs';
import {judgements,predicates,preparation,situation,reconsidered,validatePrecedence} from '../../src/gsa/factors/precedence.mjs';

const point=e=>({d:e.d,p:e.xy});
const store=(dir,m)=>join(dir,'dependencies',m.code+'.json.gz');
const location=evidence+'U73-precedence.json.gz';
const add=(n,key)=>n[key]=(n[key]??0)+1;
const family=d=>move(d)?'move':d===5?'activate':d===6?'point':'other';
// A display charge can coexist with a disabled interaction. This
// secondary proxy is counted separately from literal image equality.
function interior(a,after){
  const {w,h,frame}=a;
  if(frame.length!==after.length)return;
  const rim=Math.ceil(Math.min(w,h)/16);
  for(let y=rim;y<h-rim;y++)for(let x=rim;x<w-rim;x++)
    if(frame[y*w+x]!==after[y*w+x])return true;
  return false;
}
function contextChoice(s,menu,c,previous){
  const answers=[];
  const target=c.p&&locus(s,c.p);
  if(c.p&&!target)return;
  for(const d of menu){
    if(move(d)||d===5){
      if(d!==c.d)answers.push({d});
    }else if(d===6){
      for(const t of s.objects)if(t!==target)answers.push({d,p:t.point});
    }
  }
  const yes=[situation(previous,target?{d:c.d,p:target.point}:c)];
  const no=answers.map(a=>situation(previous,a));
  if(!no.length)return;
  return {yes,no};
}
// The two observations from the changed starting condition are never
// introduced into the predicates. They are used only in generating labels.
export function observe(source,rows,mentor){
  const tests={enabled:{yes:[],no:[]},progress:{yes:[],no:[]},retracted:{yes:[],no:[]}};
  const choices=[],controls=[],counts={},directions={},evidence=[];
  let loaded,indexed;
  const load=i=>{
    if(i===indexed)return loaded;
    const e=source.events[i];
    loaded=scan(decode(e.frame,e.w));indexed=i;
    return loaded;
  };
  for(const r of rows){
    const i=r.index;
    const [a,b,outcome]=source.events.slice(i,i+3);
    const forward=b.credit,skipped=r.credit;
    const stopped=mentor&&consequence(mentor,source,r)==='stopped';
    const familyPair=family(a.d)+'/'+family(b.d);
    const relation=directions[familyPair]??={};
    const stamp=k=>{add(counts,k);add(relation,k)};
    const exact=!r.credit&&a.frame===r.frame;
    const live=!forward&&b.frame!==outcome.frame;
    const type=forward?(skipped?'either':'required'):skipped?'hindered':
      exact?(live?'enabled':'inert'):live?'bothRespond':'silenced';
    stamp(type);
    // For A=B the control shares its outcome with the first act. Keep
    // these cases labelled. Removing all repeated actions would make
    // 'different' an artefact of the sample, including in the control.
    if(r.same)stamp('shared');
    const active=live&&interior(b,outcome.frame);
    const weaker=active&&!skipped&&!exact&&interior(a,r.frame)===false;
    if(weaker)stamp('peripheralOnly');
    if(stopped)stamp('avoidedStop');
    const attributable=type==='required'||type==='enabled'||weaker;
    const before=load(i),now=load(i+1);
    const trial=preparation(before,point(a),now,b.menu);
    if(!trial)continue;
    const input=point(b),mask=situation(trial,input);
    const label=(k,yes)=>tests[k][yes?'yes':'no'].push(mask);
    const restored=!forward?reconsidered(trial,load(i+2)):undefined;
    if(!forward&&!skipped&&live)label('enabled',exact||weaker);
    if(!skipped)label('progress',forward);
    if(restored!=null)label('retracted',restored);
    if(attributable)stamp('eligible');
    const set=contextChoice(now,b.menu,input,trial);
    if(set){
      controls.push(set);
      if(attributable)choices.push(set);
    }
    evidence.push({index:i,from:r.from,with:r.reference,without:r.after,type,...weaker&&{peripheralOnly:true},...stopped&&{avoidedStop:true},restored,mask,alternatives:set?.no.length??0});
  }
  const results={};
  for(const [k,s] of Object.entries(tests))results[k]=s.yes.length&&s.no.length?[s]:[];
  return {counts,directions,evidence,results:{...results,choice:choices,chronology:controls}};
}

function score(model,cases){
  if(!cases.length)return;
  const values=cases.map(c=>ranking(model,c,predicates));
  const mean=i=>values.reduce((s,v)=>s+v[i],0)/values.length;
  return {n:values.length,positive:cases.reduce((s,c)=>s+c.yes.length,0),
    negative:cases.reduce((s,c)=>s+c.no.length,0),top:mean(0),chance:mean(1),auc:mean(2)};
}
export function fit(dir){
  const bank=read(evidence+'U28-bank.json.gz'),folds=[],library=new Map(),records={};
  const roles=judgements.concat('chronology');
  for(const m of mentors){
    const {hash,proof,counts,directions,evidence,results}=read(store(dir,m));
    assert.equal(hash,m.hash);
    const verified=readProbes(dir,m);
    assert.equal(proof,verified.proof);
    const {paid,undo,reset,rebuild,repeated}=verified;
    records[m.code]={hash,proof,counts,directions,paid,undo,reset,rebuild,repeated,evidence};
    library.set(m.code,{results,training:Object.fromEntries(roles.map(k=>[k,balanced(results[k])]))});
  }
  for(const {train,test} of bank.cohorts){
    const donors=train.filter(c=>library.has(c));
    assert(donors.every(c=>!test.includes(c)));
    const trained=Object.fromEntries(roles.map(role=>{
      const examples=donors.map(c=>library.get(c).training[role]).filter(t=>t.length);
      return [role,induce(examples,{vocabulary:predicates})];
    }));
    const {chronology,...models}=trained;
    validatePrecedence(models);
    const control=validatePrecedence({...models,choice:chronology});
    const scores={};
    for(const c of test.filter(c=>library.has(c))){
      const {results}=library.get(c);
      scores[c]=Object.fromEntries(judgements.map(k=>[k,score(models[k],results[k])]));
      scores[c].chronology=score(chronology,results.choice);
    }
    folds.push({donors,test,models,control,hash:digest(models),comparison:digest(control),scores});
  }
  return {mentors:digest(mentors),partition:digest(bank.identities),records,folds};
}
let current;
export function orderFor(code,comparison=false){
  current??=read(location);
  const matches=current.folds.filter(f=>f.test.includes(code));
  assert.equal(matches.length,1);
  const f=matches[0];
  const models=comparison?f.control:f.models;
  assert(!f.donors.includes(code)&&digest(models)===(comparison?f.comparison:f.hash));
  return validatePrecedence(models);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,part='fit',total='1']=process.argv.slice(2);
  if(part==='fit'){
    const data=fit(dir);
    save(location,data);
    const all=data.folds.flatMap(f=>Object.values(f.scores));
    for(const k of judgements.concat('chronology')){
      const rows=all.map(t=>t[k]).filter(Boolean);
      console.log(k,rows.length,rows.reduce((s,t)=>s+t.positive,0),rows.reduce((s,t)=>s+t.negative,0),
        ['top','chance','auc'].map(c=>(rows.reduce((s,r)=>s+r[c],0)/rows.length).toFixed(4)));
    }
  }else for(const [i,m] of mentors.entries()){
    if(i%Number(total)!==Number(part))continue;
    const {source,rows,proof}=readProbes(dir,m);
    const result=observe(source,rows,m);
    save(store(dir,m),{hash:m.hash,proof,...result});
    console.log(m.code,rows.length,result.counts.eligible);
  }
}
