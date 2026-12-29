// Observer only. The code list comes from admitted demonstrations
// with all four directional inputs, before changing any input names.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,evidence,matchSet,digest,check,sum} from './harness.mjs';
import {inspect} from './panel.mjs';
import {replay} from './replay.mjs';
import {coordinates} from '../../src/gsa/factors/reference-frame.mjs';
import {move} from '../../src/gsa/factors/scene.mjs';
import {successes} from './success-contrasts.mjs';

export const group=read(evidence+'U225c-control.json.gz').results.map(t=>t.code).sort();
assert.equal(group.length,26);
assert(group.every(c=>successes.includes(c)));
export const variants=['keysbcda','keysbadc'];
export const versions={
  U225g:{base:'meaningswithoutinputmeaning',local:'meaningswithoutlocalmeaning',
    prior:'meaningswithoutpriormeaning',agree:'meanings'},
  U226b:{localTest:'retestmeaningwithoutlocalmeaning',keepState:'retestmeaningwithoutinputrestart',
    active:'retestmeaning'},
  U228b:{localTest:'sparseinputswithoutlocalmeaning',strict:'sparseinputswithoutcoverageinputs',active:'sparseinputs'},
  U228d:{localTest:'sparseinputswithoutlocalmeaning',strict:'sparseinputswithoutcoverageinputs',active:'sparseinputs'}
};
const rotations=['keysdacb','keysbacd'];
export const profiles=tag=>tag==='U228d'?rotations:variants;
const file=tag=>evidence+tag+'-interchanged.json.gz';
const policy=mode=>'counted-factored'+mode;
export function notes(decisions){
  return decisions.flatMap((t,i)=>{
    const q=t.modeling?.question,h=t.modelReceipt?.keyStudy;
    const m=q?.meaning,p=q?.meaningTest;
    if(!m&&!p&&!h)return [];
    const frame=q?.referenceFrame;
    return [{i,...m&&{intent:m.intent,pressed:m.pressed,named:!!m.key,provisional:!!m.provisional,...m.filled&&{filled:m.filled,basis:m.basis},margin:m.margin},
      ...p&&{test:p.pressed},...h&&{result:h},...frame&&{frame:{right:frame.right,out:frame.out}},
      ...t.reference?.directions&&{external:t.reference.directions}}];
  });
}
export function collect(tag,dir,views=profiles(tag)){
  const data=[];
  for(const view of views)for(const [arm,mode]of Object.entries(versions[tag])){
    const path=join(dir,view,policy(mode));
    const {manifest,rows}=read(join(path,'panel.json.gz'));
    const {runs}=read(join(path,'checked.json.gz'));
    matchSet(rows,group);matchSet(runs,group);
    for(const row of rows){
      const raw=read(join(path,row.code+'.json.gz'));
      assert.deepEqual(inspect(raw,manifest),row);
      const {unified,memoryDigest}=raw.receipt;
      assert.equal(digest(unified.decisions),row.audit);
      data.push({arm,row,memory:memoryDigest,proof:runs.find(q=>q.code===row.code),questions:notes(unified.decisions)});
    }
  }
  return data;
}
export function directions(t){
  const basis=t.frame&&coordinates(t.frame,64,64);
  return d=>{
    const physical=basis?basis.external(d):d;
    return t.external?.[physical-1]??physical;
  };
}
function score({arm,row,proof,questions}){
  check(row);
  for(const k of ['code','view','policy','hash','won','state'])assert.equal(row[k],proof[k]);
  assert.equal(proof.count,row.steps.length);
  const keys=[0,...Array.from(row.view.slice(4),k=>' abcd'.indexOf(k))];
  assert.equal(keys.length,5);
  const out={code:row.code,view:row.view,arm,won:row.won,finished:+row.finished,levels:row.levels,
    steps:row.steps.length,undo:row.steps.filter(t=>t.action==='undo').length,
    reset:row.steps.filter(t=>t.action==='reset').length,cpuUs:row.cpuUs,named:0,wrong:0,tentative:0,tentativeErrors:0,
    switched:0,filled:0,filledErrors:0,partial:0,tests:0,restores:0,restored:0,testCredit:0};
  for(const t of questions){
    const step=row.steps[t.i];
    if(t.result?.restart||t.result?.undo){
      assert.equal(step.action,t.result.undo?'undo':'reset');
      out.restores++;
      out.restored+=+t.result.exact;
      continue;
    }
    const external=directions(t);
    assert.equal(step.action,external(t.test??t.pressed));
    assert(move(step.action));
    if(t.test){
      assert.equal(t.test,t.result.pressed);
      out.tests++;out.testCredit+=+t.result.credit;
    }else if(t.named){
      const wrong=keys[step.action]!==external(t.intent);
      if(t.pressed!==t.intent)out.switched++;
      if(t.filled){
        out.filled++;
        if(t.basis==='partial')out.partial++;
        if(wrong)out.filledErrors++;
      }
      if(t.provisional){
        out.tentative++;
        if(wrong)out.tentativeErrors++;
      }else{
        out.named++;
        if(wrong)out.wrong++;
      }
    }
  }
  return out;
}
function total(rows){
  const t=rows[0];
  return Object.fromEntries(Object.keys(t).filter(k=>typeof t[k]==='number').map(k=>[k,sum(rows,r=>r[k])]));
}
export function evaluate(tag,data=read(file(tag)),views=profiles(tag)){
  const all=Object.entries(versions[tag]);
  assert.equal(data.length,group.length*views.length*all.length);
  const source=data[0].row.source;
  const runs=data.map(score);
  const summary={};
  for(const [arm,mode]of all){
    summary[arm]={};
    for(const view of views){
      const set=data.filter(t=>t.row.view===view&&t.arm===arm);
      matchSet(set.map(t=>t.row),group);
      for(const {row,memory}of set){
        assert.equal(row.policy,policy(mode));
        assert.equal(row.source,source);
        const original=data.find(t=>t.row.code===row.code&&t.row.view===view);
        assert.equal(row.opening,original.row.opening);assert.equal(row.seed,original.row.seed);
        assert(memory);assert.equal(memory,original.memory);
      }
      summary[arm][view]=total(runs.filter(t=>t.view===view&&t.arm===arm));
    }
  }
  return {source,summary,runs,chain:digest(data)};
}
export function contrast(a,b){
  const counts={better:0,worse:0,won:0,lost:0,same:0,delta:0,steps:0};
  assert.equal(a.length,b.length);
  for(const t of a){
    const u=b.find(r=>t.code===r.code&&t.view===r.view);
    assert.equal(u.levels,t.levels);
    if(u.finished>t.finished)counts.won++;
    if(u.finished<t.finished)counts.lost++;
    if(u.won>t.won)counts.better++;
    else if(u.won<t.won)counts.worse++;
    else counts.same++;
    counts.delta+=u.won-t.won;
    counts.steps+=u.steps-t.steps;
  }
  return counts;
}
export function interaction(p,q){
  const read=(rows,k)=>rows.filter(t=>t.arm===k);
  const a=read(p.runs,'local'),b=read(p.runs,'agree'),c=read(q.runs,'localTest'),d=read(q.runs,'active');
  const prior=contrast(a,b),both=contrast(c,d),probe=contrast(a,c),test=contrast(b,d);
  return {prior,both,probe,test,restart:contrast(read(q.runs,'keepState'),d),
    levels:both.delta-prior.delta,finishes:both.won-both.lost-prior.won+prior.lost};
}
if(import.meta.main){
  const [mode,tag,dir]=process.argv.slice(2);
  const data=mode==='--pack'?collect(tag,dir):read(file(tag));
  const report=evaluate(tag,data);
  if(mode==='--pack')save(file(tag),data);
  if(mode==='--replay')for(const {row,proof}of data)assert.deepEqual({...await replay(row),policy:row.policy},proof);
  console.log(report.source,report.chain);
  for(const [arm,byView]of Object.entries(report.summary))
    for(const [view,t]of Object.entries(byView))console.log(arm,view,t.finished,t.won,t.steps,t.wrong,t.tests,t.restored);
  if(tag==='U226b')console.log(interaction(evaluate('U225g'),report));
  if(versions[tag].strict){
    for(const key of ['localTest','strict'])
      console.log(key,contrast(report.runs.filter(t=>t.arm===key),report.runs.filter(t=>t.arm==='active')));
  }
}
