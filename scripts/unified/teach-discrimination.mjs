// Forward measurements and realizations belong to different phases.
// Substitute commands are never fed back to the observer.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {readProbes,candidate,consequence} from './precedence-probes.mjs';
import {mentors} from './distill-records.mjs';
import {present} from './teach-permission.mjs';
import {Forecaster} from '../../src/gsa/factors/forecaster.mjs';
import {binding,readings,votes,terms} from '../../src/gsa/factors/conditions.mjs';
import {transition} from '../../src/gsa/factors/changes.mjs';
import {balanced,induce,encode} from '../../src/gsa/factors/induction.mjs';
import {channel} from '../../src/gsa/factors/case-evidence.mjs';
import {independent} from './independent-probes.mjs';
import {compress,distinctions,checkComparisons,revise} from '../../src/gsa/factors/discrimination.mjs';
import {aim,sensors,relative,maskOf,qualify,checkPrior,compare,contrast,appraisal} from './forecast-appraisal.mjs';
import {learn} from './teach-conditions.mjs';

const modes=['precedence','repeat'];
const number=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
export async function capture(dir,m,outside=false){
  const file=join(dir,outside?'alternative':'forecasting',m.code+'.json.gz');
  if(existsSync(file)){
    const a=read(file);
    assert.equal(a.hash,m.hash);assert.equal(digest(a.rows),a.proof);
    return a;
  }
  const controls=modes.map(k=>readProbes(dir,m,k));
  const {events}=controls[0].source;
  const extra=outside?independent(dir,m):undefined;
  const paired=new Map(extra?.rows.map(t=>[t.index,t]));
  const tables=controls.map(t=>new Map(t.rows.map(r=>[r.index,r])));
  const {trainingPacket}=await import('./panel.mjs');
  const [{conditions,judges}]=await trainingPacket('factoredcases',m.code);
  const teacher=new Forecaster(conditions,null,{cases:true},judges);
  const lines=present(),rows=[];
  let scene;
  for(const [i,x]of events.entries()){
    if(typeof x.d!=='number'||x.credit){
      teacher.boundary(typeof x.d!=='number');
      scene=undefined;continue;
    }
    scene??=lines.parse(x.frame,x.w);
    const options=[{i,k:-1,frame:events[i+1].frame}];
    const distinct=new Set([options[0].frame]);
    const alt=paired.get(i);
    if(alt&&!alt.credit&&alt.state!=='GAME_OVER'&&!distinct.has(alt.frame)){
      options.push({c:number(alt.ticket.action),k:2,frame:alt.frame,
        distance:alt.ticket.distance,repeated:alt.ticket.repeated});
    }
    if(!outside)for(const [k,table] of tables.entries()){
      const trial=table.get(i);
      if(!trial||trial.same||trial.credit||distinct.has(trial.frame))continue;
      distinct.add(trial.frame);
      if(consequence(m,controls[k].source,trial)!=='continue')continue;
      options.push({i:candidate(events,i,modes[k]),k,frame:trial.frame});
    }
    const tests=options.map(({i:j,k,c:given})=>{
      const c=given??lines.control(events[j]);
      const b=binding(teacher.memory,scene,c);
      b.tests=teacher.contrast(scene,c,b);
      const slate=teacher.slate(b,c);
      const forecast=readings.map(name=>slate.find(t=>t.name===name)?.probability??null);
      const scores=readings.map(name=>slate.find(t=>t.name===name)?.decision??null);
      const indices=aim(scene,c,teacher.memory.recent);
      const v=readings.map((name,r)=>forecast[r]==null?null:compress(votes(teacher.memory,b,name)));
      return {c,k,b,slate,forecast,scores,indices,v};
    });
    const results=[],seen=[];
    for(const [j,test]of tests.entries()){
      const {c,k,forecast,scores,indices,v}=test;
      const image=options[j].frame;
      const n=lines.parse(image,x.w);
      const event=transition(scene,c,n,i);
      const facts=event.public.facts;
      for(const [r,p]of forecast.entries())if(p!=null)assert.equal(typeof facts[readings[r]],'boolean');
      const truth=encode(facts,readings);
      const {distance,repeated}=options[j];
      results.push({k,op:channel(c),forecast,scores,truth,changed:image!==x.frame,pixels:event.edits.indices.length,
        indices,v,...k===2&&{distance,repeated}});
      seen.push({n,event});
    }
    rows.push({i,results});
    const {n,event}=seen[0],{b,slate,c}=tests[0];
    teacher.observe(scene,c,n,b,slate,x.menu,event.public,i);
    teacher.memory.recent[0].input=c;
    scene=n;
  }
  const trace={hash:m.hash,controls:extra?[extra.proof]:controls.map(t=>t.proof),learner:digest({conditions,judges}),rows,proof:digest(rows)};
  save(file,trace);
  return trace;
}
const file=evidence+'U104-discrimination.json.gz';
const lesson=evidence+'U104-weights.json.gz';
const outsideFile=evidence+'U104-independent.json.gz';
const parent=()=>read(evidence+'U83-analogy.json.gz');
const fields=distinctions.map(t=>terms.indexOf(t));

export function examples(records){
  return Object.fromEntries(Object.entries(records).map(([k,r])=>[k,r.rows.flatMap(({i,results:[a,...others]})=>
    others.filter(b=>a.op===b.op).map(b=>({i,k:b.k,a,b,separate:a.truth^b.truth,
      both:a.changed&&b.changed,op:a.op,pair:relative(a.truth,b.truth,maskOf(a.forecast))})))]));
}
// Fit the same short list of conditional terms across all the observable
// effects. Opposite labels give a comparison. Neither side must be the
// action that the teacher chose.
export function prepare(data){
  const all={};
  for(const [k,list]of Object.entries(data)){
    const local=[],groups=readings.map(()=>[]);
    for(const {a,b,separate} of list){
      for(let i=0;i<readings.length;i++){
        if(!(separate&(1<<i)))continue;
        const [yes,no]=a.truth&(1<<i)?[a,b]:[b,a];
        const vector=terms.map(()=>0);
        for(const [u,j]of fields.entries())vector[j]=((yes.v[i]?.[u]??0)-(no.v[i]?.[u]??0))/32767;
        if(vector.some(v=>v))local.push({vector,inferred:true});
        groups[i].push([yes.indices,no.indices]);
      }
    }
    const summaries=groups.map(g=>sensors.map((_,j)=>balanced(g.map(([a,b])=>({yes:[a[j]],no:[b[j]]})))));
    const demands=balanced(list.filter(t=>t.both).map(t=>({yes:[t.pair[0]],no:[t.pair[1]]})));
    all[k]={local,summaries,demands};
  }
  return all;
}
export function fit(data,folds=parent().folds){
  const examples=prepare(data);
  return folds.map(({test,donors})=>{
    assert(donors.every(c=>!test.includes(c)));
    const training=donors.map(c=>examples[c]);
    const temporal=learn(training.map(t=>t.local),{steps:12});
    const models=readings.map((name,i)=>sensors.map((vocabulary,j)=>
      induce(training.map(t=>t.summaries[i][j]).filter(t=>t.length),{vocabulary,depth:3})));
    const demand=qualify(induce(training.map(t=>t.demands).filter(t=>t.length),{vocabulary:readings}));
    const packet=checkPrior({temporal,models,demand});
    return {test,donors,packet,hash:digest(packet)};
  });
}
function projections(f,t){
  const methods={};
  for(let j=0;j<readings.length;j++){
    const prior=t.forecast[j];
    if(prior==null)continue;
    const r=appraisal(f,t.indices,t.v[j],j);
    for(const [k,value]of Object.entries({prior,local:r.temporal,all:r.expectation,
        adjusted:revise(prior,r.temporal),context:revise(prior,r.spatial),
        image:revise(prior,r.sensory),mixed:revise(prior,r.expectation)})){
      (methods[k]??=readings.map(()=>null))[j]=value;
    }
  }
  return methods;
}
const point=v=>Math.abs(v)<1e-10?.5:v>0?1:0;
export function assess(f,t){
  const {a,b}=t,p=projections(f,a),q=projections(f,b);
  const expected={};
  for(const [k,s]of Object.entries(p)){
    const u=q[k];
    let actual=0,possible=0,loss=0,size=0,discriminated=false;
    for(let j=0;j<s.length;j++){
      if(s[j]==null||u[j]==null)continue;
      const y=a.truth>>j&1,n=b.truth>>j&1;
      loss+=(s[j]-y)**2+(u[j]-n)**2;
      size+=2;
      discriminated||=s[j]!==u[j];
      if(y===n)continue;
      actual+=point((s[j]-u[j])*(y-n));
      possible++;
    }
    const hit=point(compare(f.demand,s,u));
    expected[k]={actual,possible,loss,size,discriminated,hit};
  }
  return {both:t.both,repeat:t.k===1,op:t.op,sameSize:a.pixels===b.pixels,
    fresh:!b.repeated,identical:b.distance===0,real:point(contrast(f.demand,t.pair)),expected};
}
const fixed=x=>Number(x.toFixed(6));
function overview(rows){
  const n=rows.length;
  if(!n)return {n};
  const out={n,worlds:new Set(rows.map(t=>t.code)).size,observed:fixed(sum(rows,t=>t.real)/n)};
  for(const k of Object.keys(rows[0].expected)){
    const total=(r,name)=>sum(r,t=>Number(t.expected[k][name]));
    const per=Object.values(Object.groupBy(rows,t=>t.code));
    const hits=r=>total(r,'hit')/r.length,contrasts=r=>total(r,'possible');
    const comparable=per.filter(r=>contrasts(r));
    const accuracy=r=>total(r,'actual')/contrasts(r);
    out[k]={different:total(rows,'discriminated'),loss:fixed(total(rows,'loss')/total(rows,'size')),
      discriminants:contrasts(rows),correct:total(rows,'actual'),accuracy:contrasts(rows)?fixed(accuracy(rows)):null,
      macro:comparable.length?fixed(sum(comparable,accuracy)/comparable.length):null,
      choices:fixed(hits(rows)),average:fixed(sum(per,hits)/per.length),
      above:per.filter(t=>hits(t)>.5).length,below:per.filter(t=>hits(t)<.5).length};
  }
  return out;
}
export function summary(data,folds,outside){
  const rows=[];
  for(const {packet,test,donors,hash} of folds){
    assert.equal(hash,digest(packet));
    assert(test.every(c=>!donors.includes(c)));
    for(const code of test)if(data[code])for(const t of data[code]){
      rows.push({code,...assess(packet,t)});
    }
  }
  const active=rows.filter(t=>t.both);
  const groups={all:rows,active,point:active.filter(t=>t.op==='point'),direction:active.filter(t=>t.op==='translation'),
    equal:active.filter(t=>t.sameSize)};
  if(outside){
    groups.fresh=active.filter(t=>t.fresh);
    groups.matched=active.filter(t=>t.identical&&t.op==='point');
  }else{
    groups.early=active.filter(t=>!t.repeat);
    groups.repeat=active.filter(t=>t.repeat);
  }
  return {totals:Object.fromEntries(Object.entries(groups).map(([k,r])=>[k,overview(r)])),
    byWorld:Object.fromEntries(Object.entries(Object.groupBy(active,t=>t.code)).map(([k,r])=>[k,overview(r)]))};
}
export function reduced(folds){
  return {folds:folds.map(({test,donors,packet})=>{
    const models={conditional:checkComparisons(packet.temporal)};
    return {test,donors,models,hash:digest(models)};
  })};
}
let archive;
export function discriminationFor(code){
  archive??=read(lesson);
  const held=archive.folds.filter(t=>t.test.includes(code));
  assert.equal(held.length,1);
  const [f]=held;
  assert(!f.donors.includes(code));
  assert.equal(digest(f.models),f.hash);
  return checkComparisons(f.models.conditional);
}
export function validate(study,outside=false){
  const {records,folds,report}=study;
  assert.equal(study.proof,digest(records));
  assert.equal(study.training,digest(folds));
  for(const m of mentors){
    const x=records[m.code];
    assert.equal(x.hash,m.hash);
    assert.equal(x.proof,digest(x.rows));
    for(const [j,r]of x.rows.entries()){
      assert(r.i<m.steps.length&&(!j||x.rows[j-1].i<r.i));
      assert.equal(r.results[0].k,-1);
      for(const t of r.results){
        if(t.k!==-1)assert(outside?t.k===2:t.k===0||t.k===1);
        assert.equal(t.forecast.length,readings.length);
        assert.equal(t.v.length,readings.length);
        for(const v of t.v)if(v)assert(v.length===fields.length&&v.every(x=>Number.isSafeInteger(x)&&Math.abs(x)<=32767));
      }
    }
  }
  const data=examples(records);
  if(outside)assert.deepEqual(folds,read(file).folds);
  else assert.deepEqual(fit(data),folds);
  assert.deepEqual(summary(data,folds,outside),report);
  return study;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,mode]=process.argv.slice(2),show=dir==='--show',outside=mode==='independent';
  const target=outside?outsideFile:file;
  let study;
  if(show)study=read(target);
  else{
    const records={};
    for(const m of mentors)records[m.code]=await capture(dir,m,outside);
    const data=examples(records);
    const folds=outside?read(file).folds:fit(data);
    study={records,proof:digest(records),folds,training:digest(folds),report:summary(data,folds,outside)};
  }
  validate(study,outside);
  if(!show){
    save(target,study);
    if(!outside)save(lesson,reduced(study.folds));
  }
  assert.deepEqual(read(lesson),reduced(study.folds));
  for(const [k,t]of Object.entries(study.report.totals))console.log(k,t.n,t.prior,t.adjusted);
}
