import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {editWitness} from '../../src/gsa/factors/changes.mjs';
import {balanced,induce} from '../../src/gsa/factors/induction.mjs';
import {footprint} from '../../src/gsa/factors/restoration.mjs';
import {premises,outcomes,remedies,validateRemedies} from '../../src/gsa/factors/preparations.mjs';
import {evaluate} from './teach-analogy.mjs';
import {verify,central,command} from './restoration-probes.mjs';
import {readProbes} from './precedence-probes.mjs';
import {mentors,decode} from './distill-records.mjs';
import {read,save,digest,evidence,sum} from './harness.mjs';
const flag=k=>1<<premises.indexOf(k);
const timeOnly=['sameMode','migration','address','opposite','turn','recent','lastBefore','followed',
  'follows','repeated','series','common','sole','few'].reduce((n,k)=>n|flag(k),0);
export function observed(x,b,after,next,level){
  // An independent victory of A censors B. Never call it a refusal.
  if(!next)return {earlier:after.earned===level,unavailable:after.earned<level};
  const credit=next.earned===level;
  const works=next.state!=='GAME_OVER'&&central(after.frame,next.frame,x.w)===true;
  const enabled=credit||works;
  const netEffect=credit||enabled&&central(x.frame,next.frame,x.w)===true;
  return {credit,enabled,netEffect,equivalent:next.id===b.ref};
}
export function prepare(dir,m){
  const ref=readProbes(dir,m);
  const result=verify(m,ref,read(join(dir,'restoration',m.code+'.json.gz')));
  const {events}=ref.source;
  const cases=[],cache=new Map();
  const view=i=>{
    if(!cache.has(i))cache.set(i,scan(decode(events[i].frame,events[i].w)));
    return cache.get(i);
  };
  let history=[],cursor=0;
  for(const {question,trials} of result.rows){
    const {index:i,start,target}=question;
    if(cursor<start){cursor=start;history=[];cache.clear()}
    for(;cursor<i;cursor++){
      const old=view(cursor),next=view(cursor+1);
      const example=footprint({old,command:command(events[cursor]),next,ref:cursor,edits:editWitness(old,next)});
      if(example)history.push(example);
      cache.delete(cursor);
    }
    const offers=remedies(history,command(events[target]),view(i));
    const rows=[];
    for(const {preparation:j,after,next} of trials){
      const candidate=offers.find(t=>t.ref===j);
      assert(candidate&&j<i);
      const labels=observed(events[i],events[target],after,next,m.steps[i].level);
      rows.push({j,mask:candidate.mask,mass:candidate.partial?.ratio??0,...labels});
    }
    cases.push({i,rows});
  }
  const {paid,demo,repeated,rebuild,undo,reset=0,attempted}=result;
  return {hash:m.hash,parent:ref.proof,proof:result.proof,cost:{paid,demo,repeated,rebuild,undo,reset,attempted},cases};
}
function comparisons(record,k,controls=false){
  const samples=[];
  for(const {rows} of record.cases){
    const valid=rows.filter(t=>typeof t[k]==='boolean');
    const yes=valid.filter(t=>t[k]),no=valid.filter(t=>!t[k]);
    if(!yes.length||!no.length)continue;
    const convert=t=>controls?t.mask&timeOnly:t.mask;
    samples.push({yes:yes.map(convert),no:no.map(convert)});
  }
  return samples;
}
function standard(k){
  return {test:k,then:{belief:1},else:{belief:0}};
}
export function fit(records,folds){
  const sets=new Map();
  for(const [c,t] of Object.entries(records)){
    const examples={};
    for(const k of outcomes){
      const full=comparisons(t,k),control=comparisons(t,k,true);
      examples[k]={full,control,training:balanced(full),timing:balanced(control)};
    }
    sets.set(c,examples);
  }
  return folds.map(({donors,test})=>{
    assert(!donors.some(c=>test.includes(c)));
    const models={},timing={},scores={};
    for(const k of outcomes){
      const available=donors.filter(c=>sets.has(c));
      const train=name=>induce(available.map(c=>sets.get(c)[k][name]).filter(t=>t.length),{vocabulary:premises});
      models[k]=train('training');
      timing[k]=train('timing');
      for(const c of test.filter(c=>sets.has(c))){
        const samples=sets.get(c)[k].full;
        const rank=t=>evaluate(samples.length?[samples]:[],t,premises);
        const r=scores[c]??={};
        r[k]={rule:rank(models[k]),time:rank(timing[k]),recent:rank(standard('recent')),
          reversal:rank(standard('partial')),available:rank(standard('available'))};
      }
    }
    validateRemedies(models);validateRemedies(timing);
    return {test,donors,models,timing,scores,hash:digest(models),control:digest(timing)};
  });
}
export function statistics(result){
  const table=Object.values(result.records),cases=table.flatMap(t=>t.cases);
  const all=cases.flatMap(t=>t.rows);
  const cost=Object.fromEntries(Object.keys(table[0].cost).map(k=>[k,sum(table,t=>t.cost[k])]));
  const totals={tested:table.length,questions:cases.length,worlds:table.filter(t=>t.cases.length).length,
    probes:all.length,cost,answers:{}};
  for(const k of ['earlier','unavailable','credit',...outcomes])totals.answers[k]=all.filter(t=>t[k]).length;
  for(const k of outcomes){
    const groups=result.folds.flatMap(f=>Object.values(f.scores)).map(t=>t[k]).filter(t=>t.rule.n);
    const mean=f=>groups.length?sum(groups,f)/groups.length:0;
    const s={worlds:groups.length,comparisons:sum(groups,t=>t.rule.tests),chance:mean(t=>t.rule.chance)};
    for(const key of ['rule','time','recent','reversal','available'])
      s[key]=['top','auc'].map(m=>mean(t=>t[key][m]));
    totals[k]=s;
  }
  return totals;
}
const parent=()=>read(evidence+'U83-analogy.json.gz');
const file=evidence+'U85-preparations.json.gz';
export function compile(records,stock=parent()){
  const folds=fit(records,stock.folds),summary=statistics({records,folds});
  return {parent:digest(stock),records,hash:digest(records),folds,summary};
}
export function audit(result){
  const {records}=result;
  assert.equal(result.hash,digest(records));
  assert.equal(Object.keys(records).length,mentors.length);
  for(const m of mentors){
    const t=records[m.code];
    assert.equal(t.hash,m.hash);
    const {paid,demo,attempted,repeated,reset,undo}=t.cost;
    const probes=t.cases.flatMap(c=>c.rows);
    const consumed=probes.filter(r=>r.enabled!=null);
    assert.equal(demo,t.cases.length?m.steps.length:0);
    assert(undo+reset<=attempted);
    assert.equal(paid,demo+probes.length+consumed.length+attempted+repeated);
    let previous=-1;
    for(const {i,rows} of t.cases){
      assert(i>previous&&i+1<m.steps.length&&m.steps[i].level===m.steps[i+1].level);
      previous=i;
      assert(rows.length&&rows.length===new Set(rows.map(r=>r.j)).size);
      for(const r of rows){
        assert(r.j>=0&&r.j<i&&m.steps[r.j].level===m.steps[i].level);
        assert(Number.isInteger(r.mask)&&r.mask>=0&&r.mask<2**premises.length);
        if(r.enabled==null){
          assert(r.earlier!==r.unavailable);
          assert(outcomes.every(k=>r[k]===undefined));
        }else{
          assert(outcomes.every(k=>typeof r[k]==='boolean'));
          if(r.credit)assert(r.netEffect&&r.enabled);
          if(r.netEffect)assert(r.enabled);
        }
      }
    }
  }
  const {records:_,...control}=compile(records);
  for(const [k,v]of Object.entries(control))assert.deepEqual(result[k],v);
  return result;
}
let archive;
export function preparationsFor(code,timeOnly=false){
  archive??=read(file);
  const held=archive.folds.filter(t=>t.test.includes(code));
  assert.equal(held.length,1);
  const [fold]=held;
  assert(!fold.donors.includes(code));
  const rules=timeOnly?fold.timing:fold.models;
  assert.equal(digest(rules),timeOnly?fold.control:fold.hash);
  return validateRemedies(rules);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,out=file]=process.argv.slice(2);
  if(dir==='--show')console.dir(audit(read(out)).summary,{depth:5});
  else{
    const records=Object.fromEntries(mentors.map(m=>[m.code,prepare(dir,m)]));
    const result=audit(compile(records));
    save(out,result);
    console.dir(result.summary,{depth:5});
  }
}
