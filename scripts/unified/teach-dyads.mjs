// Recover a potential prerequisite A from a query about B, using
// relations seen in earlier episodes. The target is the teacher's
// choice, not a denial of all alternatives. Never pass a teacher
// location, action or outcome to the student.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,evidence,digest,sum} from './harness.mjs';
import {mentors,decode} from './distill-records.mjs';
import {readProbes} from './precedence-probes.mjs';
import {evaluate} from './teach-analogy.mjs';
import {central,command} from './restoration-probes.mjs';
import {scan,locus} from '../../src/gsa/factors/scene.mjs';
import {balanced,induce,checkTree} from '../../src/gsa/factors/induction.mjs';
import {footprint,reversedPart} from '../../src/gsa/factors/restoration.mjs';
import {editWitness} from '../../src/gsa/factors/changes.mjs';
import {dyad,relate,dyadFacts,resemblance} from '../../src/gsa/factors/dyads.mjs';
import {enlarged} from './teach-invariance.mjs';

function invert(p){
  return {...p,inner:p.other,other:p.inner,first:{...p.last,facing:opposite(p.last.facing)},
    last:{...p.first,facing:opposite(p.first.facing)}};
}
function opposite(k){
  return (k&1)|((k&6)<<2)|((k&24)>>2);
}
export function question(scene,anchor,answer,prior){
  if(!prior||!anchor||!answer||anchor===answer)return;
  const labels=[],candidates=scene.objects.filter(t=>t!==anchor);
  if(candidates.length<2)return;
  const reversed=invert(prior);
  for(const t of candidates){
    const r=dyad(scene,anchor,t);
    if(!r){if(answer===t)return;continue}
    const signed=relate(prior,r);
    labels.push({selected:t===answer,rule:signed,bare:relate(prior,r,true),flipped:relate(reversed,r)});
  }
  if(labels.length<2||!labels.some(t=>t.selected))return;
  const sample={};
  for(const k of ['rule','bare','flipped']){
    sample[k]={yes:labels.filter(t=>t.selected).map(t=>t[k]),no:labels.filter(t=>!t.selected).map(t=>t[k])};
  }
  return sample;
}
function distinction(events,row,get){
  const i=row.index,a=events[i],b=events[i+1];
  if(!a.xy||!b.xy||row.same)return;
  const active=b.credit||central(b.frame,events[i+2].frame,b.w);
  if(!active)return;
  const under=!row.credit&&central(a.frame,row.frame,a.w)===false;
  let share=false;
  if(!b.credit){
    const delta=j=>footprint({old:get(j),command:command(events[j]),next:get(j+1),
      ref:j,edits:editWitness(get(j),get(j+1))});
    const x=delta(i),y=delta(i+1);
    const r=reversedPart(x,y);
    share=!!r&&r<x.changes.size&&r<y.changes.size;
  }
  return {under,share};
}
export function prepare(dir,m){
  const {source:{events},rows,proof}=readProbes(dir,m);
  const known=[],samples=[],cache=new Map(),checks=[],counts={available:0,usable:0,causal:0,mutual:0};
  const get=i=>{
    if(!cache.has(i))cache.set(i,scan(decode(events[i].frame,events[i].w)));
    return cache.get(i);
  };
  let pending=[],episode=0;
  for(const row of rows){
    const i=row.index,level=m.steps[i].level;
    if(level!==episode){known.push(...pending);pending=[];episode=level}
    cache.delete(i-1);
    const c=distinction(events,row,get);
    if(!c)continue;
    counts.available++;
    const scene=get(i),b=locus(scene,events[i+1].xy),a=locus(scene,events[i].xy);
    const rel=dyad(scene,b,a);
    if(!rel||!scene.objects.includes(b)||!scene.objects.includes(a))continue;
    counts.usable++;counts.causal+=+c.under;counts.mutual+=+c.share;
    const prior=resemblance(known,b);
    const ranked=question(scene,b,a,prior);
    if(ranked){
      samples.push({i,...c,...ranked});
      const larger=enlarged(scene),transformed=t=>larger.objects[scene.objects.indexOf(t)];
      const equivalent=question(larger,transformed(b),transformed(a),prior);
      assert.deepEqual(equivalent,ranked);
      checks.push({i,raw:digest(ranked),enlarged:digest(equivalent)});
    }
    pending.push(rel);
  }
  const data={hash:m.hash,proof,counts,samples,checks};
  return data;
}
const filters={all:()=>true,under:t=>t.under,mutual:t=>t.share};
function training(t,name,take=filters.all){return balanced(t.samples.filter(take).map(e=>e[name]))}
export function fit(records,folds){
  const sets={};
  for(const [c,t] of Object.entries(records)){
    sets[c]={full:training(t,'rule'),bare:training(t,'bare'),under:training(t,'rule',filters.under),
      mutual:training(t,'rule',filters.mutual)};
  }
  return folds.map(({test,donors})=>{
    assert(!donors.some(c=>test.includes(c)));
    const scores={},models={};
    for(const key of ['full','bare','under','mutual']){
      const records=donors.map(c=>sets[c][key]).filter(t=>t.length);
      models[key]=checkTree(induce(records,{vocabulary:dyadFacts}),dyadFacts);
    }
    const simple=k=>({test:k,then:{belief:1},else:{belief:0}});
    for(const c of test.filter(c=>records[c])){
      const stats=scores[c]={};
      for(const [name,take]of Object.entries(filters)){
        const data=records[c].samples.filter(take);
        if(!data.length)continue;
        const measure=(tree,keys='rule')=>evaluate([data.map(t=>t[keys])],tree,dyadFacts);
        stats[name]={full:measure(models.full),bare:measure(models.bare,'bare'),
          flipped:measure(models.full,'flipped'),peer:measure(simple('peerPair')),
          near:measure(simple('oneNear')),under:measure(models.under),mutual:measure(models.mutual)};
      }
    }
    return {test,donors,models,scores,hash:digest(models)};
  });
}
export function summary({records,folds}){
  const total=Object.values(records);
  const data={counts:Object.fromEntries(Object.keys(total[0].counts).map(k=>[k,sum(total,t=>t.counts[k])]))};
  const scores=folds.flatMap(f=>Object.values(f.scores));
  for(const key of Object.keys(filters)){
    const measured=scores.flatMap(t=>t[key]?[t[key]]:[]);
    const mean=f=>+((sum(measured,f)/measured.length).toFixed(5));
    const r=data[key]={worlds:measured.length,tested:sum(measured,t=>t.full.tests),chance:mean(t=>t.full.chance)};
    r.improved=measured.filter(t=>t.full.top>t.bare.top).length;
    r.degraded=measured.filter(t=>t.full.top<t.bare.top).length;
    for(const k of Object.keys(measured[0]??{}))r[k]=['top','auc'].map(m=>mean(t=>t[k][m]));
  }
  return data;
}

const file=evidence+'U88-dyads.json.gz';
let cache;
export function dyadsFor(code,name='full'){
  cache??=read(file);
  const matches=cache.folds.filter(t=>t.test.includes(code));
  assert.equal(matches.length,1);
  const [f]=matches;
  assert(!f.donors.includes(code)&&digest(f.models)===f.hash);
  return checkTree(f.models[name],dyadFacts);
}
export function verify(data,parent=read(evidence+'U83-analogy.json.gz')){
  assert.equal(data.parent,digest(parent));
  assert.equal(mentors.length,Object.keys(data.records).length);
  for(const m of mentors){
    const t=data.records[m.code];
    assert.equal(t.hash,m.hash);
    assert.equal(t.samples.length,t.checks.length);
    for(const [j,x] of t.samples.entries()){
      const {i,under,share,...sample}=x;
      assert.equal(t.checks[j].i,i);
      assert.equal(t.checks[j].raw,t.checks[j].enlarged);
      assert.equal(t.checks[j].raw,digest(sample));
    }
  }
  assert.deepEqual(fit(data.records,parent.folds),data.folds);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,path=file]=process.argv.slice(2);
  const parent=read(evidence+'U83-analogy.json.gz');
  let data;
  if(dir==='--show')data=read(path);
  else{
    const records={};
    for(const m of mentors)records[m.code]=prepare(dir,m);
    data={records,folds:fit(records,parent.folds),parent:digest(parent)};
  }
  verify(data,parent);
  if(dir!=='--show')save(path,data);
  console.log(summary(data));
}
