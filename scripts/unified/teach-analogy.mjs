// One comparison language, three distinct empirical questions. Does
// a second site respond when A does, when A does not, and which other
// role is selected after A in a successful demonstration?
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,save,evidence,digest,sum} from './harness.mjs';
import {mentors,decode} from './distill-records.mjs';
import {readOpenings} from './opening-probes.mjs';
import {by,scan,locus,displacements} from '../../src/gsa/factors/scene.mjs';
import {consequence} from '../../src/gsa/factors/interaction.mjs';
import {balanced,describe,features,induce,predict} from '../../src/gsa/factors/induction.mjs';
import {compare,links,channels,validateAnalogy} from '../../src/gsa/factors/similarity.mjs';

const file=evidence+'U83-analogy.json.gz';
const path=(dir,m)=>join(dir,'analogy',m.code+'.json.gz');
const scene=z=>scan(decode(z.frame,z.w));

// All alternatives are tested from the same opening. Features are
// computed from that opening alone, never from an outcome image.
export function opening(s,trials,outcomes){
  const rows=trials.filter(r=>r.command.d===6);
  if(!rows.length)return;
  assert.equal(rows.length,s.objects.length);
  const seen=new Map();
  const active=rows.map((r,i)=>{
    const z=outcomes[r.after];
    assert.deepEqual(r.command.p,s.objects[i].point);
    if(r.credit)return true;
    if(z.state==='GAME_OVER')return false;
    if(!seen.has(r.after)){
      const n=scene(z);
      seen.set(r.after,{n,delta:displacements(s,n)});
    }
    const {n,delta}=seen.get(r.after);
    return consequence(s,n,r.command,delta).clear;
  });
  const facts=s.objects.map(describe);
  const distinct=active.some(t=>t!==active[0]);
  const masks=distinct?s.objects.map((a,i)=>s.objects.slice(i+1).map(b=>compare(a,b))):[];
  return {active,facts,masks};
}
// The successful trajectory supplies only selection labels. Selecting
// Y is not a claim that any other command was physically ineffective.
export function choice(a,b,p,q){
  const x=locus(a,p),y=locus(b,q);
  if(!x||!y)return;
  const site=b.objects.find(t=>t.signature===x.signature);
  const candidates=b.objects.filter(t=>t!==site);
  if(y===site||candidates.length<2)return;
  const other=candidates.filter(t=>t!==y);
  const pair=f=>({yes:[f(y)],no:other.map(f)});
  return {stable:!!site,link:pair(t=>compare(site??x,t,!!site)),facts:pair(describe)};
}
export function prepare(dir,m){
  const {source:{events},rows,observations,proof,costs}=readOpenings(dir,m);
  const scenes=[],sequence=[];
  for(const [i,variants] of by(rows,r=>r.index)){
    const data=opening(scene(events[i]),variants,observations);
    const references=variants.map(t=>[t.command,t.after,t.restoration]);
    scenes.push({i,from:variants[0].from,references,data});
  }
  for(let i=1;i<events.length;i++){
    const p=events[i-1],q=events[i];
    if(p.d!==6||p.credit||q.d!==6||String(p.xy)===String(q.xy))continue;
    const sample=choice(scene(p),scene(q),p.xy,q.xy);
    if(sample)sequence.push({i,...sample});
  }
  return {hash:m.hash,proof,costs,scenes,sequence};
}
export function contrast(data,i){
  const {masks,active}=data;
  assert(Number.isInteger(i)&&i>=0&&i<active.length);
  if(!masks.length)return;
  const yes=[],no=[];
  for(let j=0;j<active.length;j++){
    if(j===i)continue;
    const pair=i<j?masks[i][j-i-1]:masks[j][i-j-1];
    assert(Number.isInteger(pair)&&pair>=0&&pair<2**links.length);
    (active[j]?yes:no).push(pair);
  }
  return yes.length&&no.length?{yes,no}:undefined;
}
function material(record){
  const controls={live:[],idle:[],follow:[],first:[],unconditional:[]};
  for(const {data} of record.scenes){
    if(!data?.masks.length)continue;
    const live=[],idle=[],yes=[],no=[];
    for(const [i,positive] of data.active.entries()){
      const f=contrast(data,i);
      if(f)(positive?live:idle).push(f);
      (positive?yes:no).push(data.facts[i]);
    }
    if(live.length)controls.live.push(live);
    if(idle.length)controls.idle.push(idle);
    if(yes.length&&no.length)controls.first.push([{yes,no}]);
  }
  for(const q of record.sequence){
    controls.follow.push([q.link]);
    controls.unconditional.push([q.facts]);
  }
  return controls;
}
// Equal mass per universe, then per opening, then per known response,
// then per class. A grid with many cells does not get extra votes.
export function distribution(samples){
  const weights=new Map();
  for(const group of samples){
    for(const {mask,neg,pos} of balanced(group)){
      const row=weights.get(mask)??{mask,neg:0,pos:0};
      row.neg+=neg/samples.length;
      row.pos+=pos/samples.length;
      weights.set(mask,row);
    }
  }
  return [...weights.values()].sort((a,b)=>a.mask-b.mask);
}
const names=channels.concat('first','unconditional');
const vocabulary=k=>channels.includes(k)?links:features;
const mean=(list,f)=>sum(list,f)/list.length;
const scores=['top','chance','auc'];
function rank(sample,p){
  const y=sample.yes.map(p),n=sample.no.map(p);
  const top=Math.max(...y,...n),a=y.filter(t=>t===top).length;
  const frequencies=new Map();
  for(const v of n)frequencies.set(v,1+(frequencies.get(v)??0));
  const concordance=new Map();
  let pairs=0;
  for(const v of y){
    if(!concordance.has(v)){
      let count=0;
      for(const [x,m] of frequencies)count+=x<v?m:x===v?m/2:0;
      concordance.set(v,count);
    }
    pairs+=concordance.get(v);
  }
  return {top:a/(a+n.filter(t=>t===top).length),chance:y.length/(y.length+n.length),auc:pairs/(y.length*n.length)};
}
const summarize=xs=>Object.fromEntries(scores.map(k=>[k,mean(xs,t=>t[k])]));
export function evaluate(samples,tree,terms=links){
  if(!samples.length)return {n:0};
  const memo=new Map(),p=mask=>{
    if(!memo.has(mask))memo.set(mask,predict(tree,mask,undefined,terms));
    return memo.get(mask);
  };
  const results=samples.map(group=>summarize(group.map(s=>rank(s,p))));
  return {n:results.length,tests:sum(samples,x=>x.length),...summarize(results)};
}
function audit(record){
  const {hash,proof,costs,scenes,sequence}=record;
  return {hash,proof,costs,scenes:scenes.map(({i,from,references,data})=>({i,from,references,
    active:data?.active.map(Number).join(''),digest:data&&digest(data)})),
    sequence:sequence.map(({i,stable,...sample})=>({i,stable,hash:digest(sample)}))};
}
export function fit(dir){
  const bank=read(evidence+'U28-bank.json.gz'),library=new Map(),records={},folds=[];
  for(const m of mentors){
    const record=read(path(dir,m));
    assert.equal(record.hash,m.hash);
    assert.equal(record.scenes.length,m.levels);
    const samples=material(record);
    const learning=Object.fromEntries(names.map(k=>[k,distribution(samples[k])]));
    library.set(m.code,{samples,learning});
    records[m.code]=audit(record);
  }
  for(const {train,test} of bank.cohorts){
    const donors=train.filter(c=>library.has(c));
    assert(donors.every(c=>!test.includes(c)));
    const learned=Object.fromEntries(names.map(k=>{
      const training=donors.map(c=>library.get(c).learning[k]).filter(a=>a.length);
      return [k,induce(training,{vocabulary:vocabulary(k)})];
    }));
    const {first,unconditional,...models}=learned;
    validateAnalogy(models);
    const scores={};
    for(const c of test.filter(c=>library.has(c))){
      const {samples}=library.get(c);
      const entries=Object.fromEntries(names.map(k=>[k,evaluate(samples[k],learned[k],vocabulary(k))]));
      for(const k of ['live','idle']){
        const yes=Number(k==='live');
        for(const term of ['sameKind','congruent','sameMultiplicity']){
          const single={test:term,then:{belief:yes},else:{belief:1-yes}};
          entries[k+'_'+term]=evaluate(samples[k],single);
        }
      }
      scores[c]=entries;
    }
    folds.push({donors,test,models,hash:digest(models),first,unconditional,scores});
  }
  return {records,folds,mentors:digest(mentors),partition:digest(bank.identities)};
}
let stored;
export function analogyFor(code){
  stored??=read(file);
  const selected=stored.folds.filter(t=>t.test.includes(code));
  assert.equal(selected.length,1);
  const [f]=selected;
  assert(!f.donors.includes(code)&&f.hash===digest(f.models));
  return validateAnalogy(f.models);
}
export function summary(result){
  const table=result.folds.flatMap(t=>Object.values(t.scores)),out={};
  for(const k of Object.keys(table[0])){
    const rows=table.map(t=>t[k]).filter(t=>t.n);
    out[k]={worlds:rows.length,n:sum(rows,t=>t.n),tests:sum(rows,t=>t.tests),...summarize(rows)};
  }
  return out;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,part='fit',total='1']=process.argv.slice(2);
  if(part==='fit'||dir==='--show'){
    const result=dir==='--show'?read(file):fit(dir);
    if(dir!=='--show')save(file,result);
    for(const [k,s] of Object.entries(summary(result)))
      console.log(k,s.worlds,s.n,s.tests,...scores.map(t=>s[t].toFixed(4)));
  }else for(const [i,m] of mentors.entries()){
    if(i%Number(total)!==Number(part))continue;
    const r=prepare(dir,m);
    save(path(dir,m),r);
    console.log(m.code,r.scenes.length,r.sequence.length);
  }
}
