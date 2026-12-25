// Chronological experiments. Alternative interventions start at the
// very same public image and never enter the student's local history.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {readProbes,candidate} from './precedence-probes.mjs';
import {mentors} from './distill-records.mjs';
import {digest,sum,read,evidence,save} from './harness.mjs';
import {Experiments} from '../../src/gsa/factors/case-evidence.mjs';
import {criteria,quality,prefer,checkJudges} from '../../src/gsa/factors/case-judgment.mjs';
import {induce} from '../../src/gsa/factors/induction.mjs';
import {apply} from '../../src/gsa/factors/cases.mjs';
import {transition} from '../../src/gsa/factors/changes.mjs';
import {binding} from '../../src/gsa/factors/conditions.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';
import {Forecaster} from '../../src/gsa/factors/forecaster.mjs';
import {present} from './teach-permission.mjs';

export function trace(dir,m,scale=0){
  const next=readProbes(dir,m),back=readProbes(dir,m,'repeat');
  const {events}=next.source;
  const controls=[next,back].map(t=>new Map(t.rows.map(r=>[r.index,r])));
  const learner=new Experiments(),standard=new Forecaster();
  const view=present(scale),rows=[];
  const compare=(s,c,i)=>{
    const b=binding(standard.memory,s,c);
    const tests=learner.ask(s,c);
    const forecasts=standard.slate(b,c);
    const questions=tests.map(t=>{
      const {name,answer,fields,split,past,majority}=t;
      const prior=forecasts.find(p=>p.name===name).probability;
      if(answer){
        assert.equal(apply(answer.program,fields),answer.label);
        assert(answer.refs.every(ref=>ref<i));
      }
      return {name,prior,majority,past,...answer&&{answer,split}};
    });
    return {b,forecasts,fields:tests[0].fields,questions};
  };
  let s;
  for(const [i,x]of events.entries()){
    if(x.credit||typeof x.d!=='number'){
      s=undefined;
      learner.boundary();
      standard.boundary();
      continue;
    }
    s??=view.parse(x.frame,x.w);
    const seen=new Set();
    function offer(j,frame){
      const c=view.control(events[j]),id=opKey(c);
      if(seen.has(id))return;
      seen.add(id);
      const {b,forecasts,questions,fields}=compare(s,c,i);
      const n=view.parse(frame,x.w);
      const {delta,facts}=transition(s,c,n,i).public;
      const sample=questions.map(t=>({...t,label:facts[t.name]}));
      rows.push({i,j,fields,sample});
      return {b,forecasts,n,c,facts,delta};
    }
    const main=offer(i,events[i+1].frame);
    for(const [k,t] of controls.entries()){
      const other=t.get(i);
      if(!other||other.credit)continue;
      offer(candidate(events,i,k?'repeat':'precedence'),other.frame);
    }
    const {b,forecasts,n,c,delta,facts}=main;
    standard.observe(s,c,n,b,forecasts,x.menu,{delta,facts});
    learner.learn(s,c,n,delta,facts,i);
    s=n;
  }
  return {hash:m.hash,controls:[next.proof,back.proof],rows,proof:digest(rows)};
}
const source=evidence+'U99-cases.json.gz',lesson=evidence+'U99-judges.json.gz';
const parent=()=>read(evidence+'U83-analogy.json.gz');
const modes=['chosen','competing'];
function disagrees(t){
  return t.answer&&t.answer.label!==(t.prior>.5);
}
export function observations(records){
  return Object.fromEntries(Object.entries(records).map(([code,{rows}])=>[code,rows.flatMap(x=>
    x.sample.filter(disagrees).map(t=>({mask:quality(t),chosen:x.i===x.j,correct:t.label===t.answer.label}))) ]));
}
export function train(examples,groups,depth=3){
  return groups.map(({test,donors})=>{
    assert(donors.every(c=>!test.includes(c)));
    const models={};
    for(const key of modes){
      const votes=donors.map(code=>{
        const subset=examples[code].filter(t=>t.chosen===(key==='chosen'));
        return subset.map(t=>({mask:t.mask,pos:Number(t.correct)/subset.length,neg:Number(!t.correct)/subset.length}));
      });
      models[key]=induce(votes,{depth,vocabulary:criteria});
    }
    checkJudges(models);
    return {test,donors,models,hash:digest(models)};
  });
}
export function judgesFor(code,path=lesson){
  const f=read(path).folds.find(x=>x.test.includes(code));
  assert(f&&!f.donors.includes(code)&&digest(f.models)===f.hash);
  return checkJudges(f.models);
}

const tally=()=>({n:0,proposed:0,prior:0,local:0,retained:0,wins:0,losses:0,composed:0,joinedGain:0,
  learned:0,priorError:0,adjustedError:0});
function test(t,models,a){
  const prior=t.prior>.5;
  a.n++;
  if(!t.answer)return;
  a.proposed++;
  const local=t.answer.label;
  const hit=t.label===local;
  const decision=prefer(models,t);
  const used=!!decision&&decision.least>.5;
  const p=used?(local?decision.least:1-decision.least):t.prior;
  a.local+=Number(hit);
  a.prior+=Number(prior===t.label);
  a.learned+=Number((p>.5)===t.label);
  a.priorError+=(t.prior-Number(t.label))**2;
  a.adjustedError+=(p-Number(t.label))**2;
  if(used){
    a.retained++;
    a[hit?'wins':'losses']++;
    if(t.answer.program.join){a.composed++;a.joinedGain+=hit?1:-1}
  }
}
function measure(records,folds){
  const reports={};
  for(const [code,entry]of Object.entries(records)){
    const {models}=folds.find(x=>x.test.includes(code));
    const report=reports[code]={chosen:tally(),competing:tally()};
    for(const x of entry.rows)for(const t of x.sample)test(t,models,report[x.i===x.j?'chosen':'competing']);
  }
  const totals={};
  for(const key of modes){
    const groups=Object.values(reports).map(t=>t[key]);
    const counts=totals[key]=Object.fromEntries(Object.keys(tally()).map(k=>[k,sum(groups,g=>g[k])]));
    counts.better=groups.filter(g=>g.wins>g.losses).length;
    counts.worse=groups.filter(g=>g.wins<g.losses).length;
    assert.equal(counts.learned-counts.prior,counts.wins-counts.losses);
  }
  return {reports,totals};
}
function pair(images,other,folds){
  const align={tested:0,truth:0,coverage:0,local:0,direct:0,retained:0,consensus:0};
  for(const [code,{rows}]of Object.entries(images)){
    const {models}=folds.find(x=>x.test.includes(code));
    const compared=other[code].rows;
    assert.equal(rows.length,compared.length);
    for(const [i,x] of rows.entries()){
      const y=compared[i];
      assert(x.i===y.i&&x.j===y.j);
      for(const [j,a]of x.sample.entries()){
        const b=y.sample[j];
        assert.equal(a.name,b.name);
        const left=!!(prefer(models,a)?.least>.5),right=!!(prefer(models,b)?.least>.5);
        align.tested++;
        align.truth+=Number(a.label===b.label);
        align.coverage+=Number(!!a.answer===!!b.answer);
        align.local+=Number(a.answer?.label===b.answer?.label);
        align.direct+=Number((a.prior>.5)===(b.prior>.5));
        align.retained+=Number(left===right);
        align.consensus+=Number((left?a.answer.label:a.prior>.5)===(right?b.answer.label:b.prior>.5));
      }
    }
  }
  return align;
}
export function verifySeries(record){
  assert.equal(digest(record.rows),record.proof);
  const prior=new Map();
  let current=-1;
  for(const {i,j,fields,sample} of record.rows){
    if(i===j){assert(i>current);current=i}
    assert.equal(i,current);
    assert(Math.abs(i-j)<=1);
    assert.equal(sample.length,2);
    for(const {name,label,answer,prior:p}of sample){
      assert(p>=0&&p<=1&&typeof label==='boolean');
      if(answer){
        const {label:prediction,program,refs}=answer;
        assert.equal(apply(program,fields),prediction);
        assert(refs.length>=4&&refs.length<=32);
        for(const [q,t]of refs.entries()){
          assert(t<i&&(!q||t>refs[q-1]));
          const observation=prior.get(name+'/'+t);
          assert(observation);
          assert.equal(apply(program,observation.fields),observation.label);
        }
      }
      if(i===j)prior.set(name+'/'+i,{fields,label});
    }
  }
}
export function compile(images){
  assert.equal(images.length,3);
  for(const records of images){
    assert.equal(Object.keys(records).length,mentors.length);
    for(const m of mentors){
      const r=records[m.code];
      assert.equal(r.hash,m.hash);
      assert.deepEqual(r.controls,images[0][m.code].controls);
      verifySeries(r);
      for(const x of r.rows)assert.equal(m.steps[x.i].level,m.steps[x.j].level);
    }
  }
  const groups=parent();
  const dataset=observations(images[0]);
  const folds=train(dataset,groups.folds);
  const {reports,totals}=measure(images[0],folds);
  const sensitivity=Object.fromEntries([2,4,5].map(d=>[d,measure(images[0],train(dataset,groups.folds,d)).totals]));
  const variants=images.slice(1).map(records=>({align:pair(images[0],records,folds),totals:measure(records,folds).totals}));
  return {parent:digest(groups),folds,reports,totals,sensitivity,variants};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,...args]=process.argv.slice(2);
  const show=dir==='--show',assemble=dir==='--assemble';
  const saved=show&&read(args[0]??source);
  const images=show?saved.images:assemble?args.map(p=>read(p).records):[0,1,2].map(scale=>
    Object.fromEntries(mentors.map(m=>[m.code,trace(dir,m,scale)])));
  const data=compile(images);
  const packet={parent:data.parent,folds:data.folds};
  if(show){
    for(const [k,v]of Object.entries(data))assert.deepEqual(saved[k],v);
    assert.deepEqual(read(args[1]??lesson),packet);
  }else{
    save(source,{...data,images});
    save(lesson,packet);
  }
  console.log(data.totals);
  for(const v of data.variants)console.log(v.align);
}
