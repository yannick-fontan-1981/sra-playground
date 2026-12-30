// Prequential study. Signs from the completed past can ask another
// inference for the means to prepare them. Trial outcomes are retained
// by the examiner until all possible gestures have been ranked.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,evidence,digest,sum} from './harness.mjs';
import {teacherEvidence,outside,successes} from './success-contrasts.mjs';
import {loadRegister} from './graduate-register.mjs';
import {allCases} from './graduate-extensions.mjs';
import {panel} from './preparation-controls.mjs';
import {decode} from './distill-records.mjs';
import {prompt,assess,summarize} from './anticipate-preparations.mjs';
import {scan,sameCommand} from '../../src/gsa/factors/scene.mjs';
import {CreditedRelations} from '../../src/gsa/factors/credited-relations.mjs';
import {sufficient,fitEnds,contribution} from '../../src/gsa/factors/required-observations.mjs';

const input=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
const methods=['uniform','repeat','local','role','whole','conflict','advice','conclusion','need'];
const fixed=x=>Math.round(1e6*x)/1e6;
const source=t=>scan(decode(t.frame,t.w));
function memoryAfter(memory){
  const e=memory.episodes;
  return {role:fitEnds(e,{context:false}),whole:fitEnds(e),conflict:fitEnds(e,{onlyConflict:true})};
}
function fitInfo(fit){
  const h=fit.available;
  return {common:fit.common.status,available:h.length,required:h.filter(t=>t.joint).length,
    width:Math.max(0,...h.map(t=>t.width)),cut:fit.hypotheses.filter(t=>t.status==='unfinished').length};
}
export function decision(memory,fit,initial,q){
  const origin=memory.read(initial);
  return q.contexts.flatMap(({b,next})=>{
    const f=memory.branch(initial,b,next);
    return q.actions.map(a=>{
      const cues=f(a),local=memory.scores(cues).combined;
      const before=origin(a),role=contribution(fit.role,cues,before);
      const whole=contribution(fit.whole,cues,before),conflict=contribution(fit.conflict,cues,before);
      return {scores:{uniform:0,repeat:+sameCommand(a,b),local,role:role.score,whole:whole.score,
        conflict:conflict.score,advice:whole.score+(Math.atan(local)+Math.PI/2)*1e-6,
        conclusion:local+100*Number(whole.sure),need:local+100*Number(whole.enabled)},
        sure:whole.sure,enabled:whole.enabled,witness:whole.witness.flat(2).slice(0,5)};
    });
  });
}
function walk(questions,events,scene,action,emit){
  const memory=new CreditedRelations();
  let fit=memoryAfter(memory),s=scene(events[0]);
  for(const [i,t] of events.entries()){
    const q=questions.get(i);
    if(q){
      const task=q.ask();
      if(task){
        const ranked=decision(memory,fit,s,task);
        emit(i,ranked,memory.episodes.length,Object.fromEntries(Object.entries(fit).map(([k,v])=>[k,fitInfo(v)])));
      }
    }
    const b=action(t),next=events[i+1]&&scene(events[i+1]);
    if(!Number.isInteger(b.d)||b.d<1||b.d>6)memory.restart();
    else memory.advance(s,b,next,t.credit);
    if(t.credit)fit=memoryAfter(memory);
    s=next;
  }
  return memory.episodes;
}
function examinePairs(){
  const data=read(evidence+'U240a-interactions.json.gz'),prev=read(evidence+'U445b-predictions.json.gz');
  assert.equal(digest(data.cases),data.proof);assert.equal(prev.summary.data,data.proof);
  assert.equal(digest(prev.records),prev.summary.proof);
  const all=teacherEvidence().concat(allCases(loadRegister().filter(t=>outside.includes(t.code))));
  assert.deepEqual(all.map(t=>t.code).sort(),successes);
  const records=[],examples=[];
  for(const {code,trace,source:g}of all){
    const group=data.cases.find(t=>t.code===code);
    assert.equal(group.reference,g.hash);
    const labels=new Map(prev.records.filter(t=>t.code===code).map(t=>[t.i,t]));
    const questions=new Map(group.cases.map(c=>[c.i,{ask(){
      assert.equal(c.opening.frame,trace.events[c.i].frame);
      const v=panel(c);
      return v?.c&&prompt(v);
    }}]));
    const episodes=walk(questions,trace.events,source,t=>({d:t.d,...t.xy&&{p:t.xy}}),(i,ranks,lessons,fit)=>{
      const old=labels.get(i);
      assert.equal(lessons,old.lessons);
      assert.deepEqual(ranks.map(t=>t.scores.local),old.proposals.map(t=>t.scores.combined));
      const {credit,strict,visible,activeAll,level,units}=old;
      records.push({code,i,lessons,fit,ranks,credit,strict,visible,activeAll,level,units,
        scores:assess(ranks,credit,methods)});
    });
    assert.equal(episodes.length,g.levels);
    for(const e of episodes){
      const role=sufficient([e],{context:false}),whole=sufficient([e]);
      examples.push({code,role:role.status,whole:whole.status,width:whole.width??0,joint:!!whole.joint});
    }
  }
  assert.equal(records.length,prev.records.length);
  return {records,examples};
}
export function assessMenu(ranks,credits){
  assert.equal(ranks.length,credits.length);
  return Object.fromEntries(methods.map(k=>{
    const scores=ranks.map(t=>t.scores[k]);
    assert(scores.length&&scores.every(Number.isFinite));
    const best=Math.max(...scores),tied=credits.filter((v,i)=>Math.abs(best-scores[i])<1e-8);
    return [k,{expected:sum(tied)/tied.length,unique:tied.length===1}];
  }));
}
function examineMenus(dir){
  const prev=read(evidence+'U436b-uses.json.gz'),records=[];
  assert.deepEqual(prev.records.map(t=>t.code).sort(),successes);
  for(const {code,hash,fixture,records:menus}of prev.records){
    const cached=read(join(dir,code+'.json.gz'));
    assert.equal(cached.hash,hash);assert.equal(digest(cached.examples),fixture);
    const rows=cached.examples;
    const questions=new Map(menus.filter(t=>t.trials.length).map(t=>[t.i,{ask(){
      const b=input(t.b);
      assert(sameCommand(b,input(rows[t.i])));
      return {contexts:[{b,next:scan(rows[t.i+1].view)}],actions:t.trials.map(k=>input(k.a))};
    }}]));
    if(!questions.size)continue;
    walk(questions,rows.slice(0,Math.max(...questions.keys())+1),t=>scan(t.view),input,(i,ranks,lessons,fit)=>{
      const h=menus.find(t=>t.i===i);
      const credit=h.trials.map(t=>Number(t.after.credit>0));
      const point=h.trials.some(t=>t.a.point);
      const mixed=point&&h.trials.some(t=>!t.a.point);
      records.push({code,i,lessons,fit,ranks,point,mixed,credit,scores:assessMenu(ranks,credit)});
    });
  }
  return records;
}
function statistics(pairs,examples,menus){
  const groups={all:()=>true,warm:t=>t.lessons,cold:t=>!t.lessons,
    acquired:t=>t.fit.whole.available,condition:t=>t.fit.whole.required,
    extra:t=>!t.fit.role.available&&t.fit.whole.available,
    sure:t=>t.ranks.some(k=>k.sure),enabled:t=>t.ranks.some(k=>k.enabled)};
  const by=(rows,filters,compute)=>Object.fromEntries(Object.entries({...groups,...filters}).map(([k,f])=>[k,compute(rows.filter(f))]));
  const pair=by(pairs,{strict:t=>t.strict,reactive:t=>t.strict&&t.activeAll&&t.visible,
      strictWarm:t=>t.strict&&t.lessons},rows=>summarize(rows,methods));
  const menu=by(menus,{mixed:t=>t.mixed,click:t=>t.point&&!t.mixed,other:t=>!t.point},rows=>({
    menus:rows.length,possible:sum(rows,t=>Math.max(...t.credit)),
    totals:Object.fromEntries(methods.map(k=>[k,fixed(sum(rows,t=>t.scores[k].expected))]))}));
  const counts=f=>examples.filter(f).length;
  const studies={examples:examples.length,role:counts(t=>t.role==='proposed'),whole:counts(t=>t.whole==='proposed'),
    multi:counts(t=>t.width>1),requireContext:counts(t=>t.joint),
    extra:counts(t=>t.whole==='proposed'&&t.role!=='proposed'),cut:counts(t=>t.whole==='unfinished'),
    insufficient:counts(t=>t.whole==='insufficient'),unexplained:counts(t=>t.whole==='unexplained'),
    width:counts(t=>t.whole==='beyond-width')};
  return {studies,pair,menu};
}
export function study(dir){
  const {records:pairs,examples}=examinePairs(),menus=examineMenus(dir);
  const groups=statistics(pairs,examples,menus);
  const prev=read(evidence+'U447b-one-context.json').groups.all;
  assert.equal(menus.length,prev.menus);
  assert.equal(groups.menu.all.totals.local,prev.table.local.picks);
  assert.equal(groups.menu.all.totals.repeat,prev.table.repeated.picks);
  return {pairs,menus,examples,summary:{protocol:digest(read(evidence+'U449a-protocol.json')),
    methods,proof:digest([pairs,menus,examples]),...groups}};
}
if(import.meta.main){
  const data=study(process.argv[2]);
  const {pair,studies,menu}=data.summary;
  save(evidence+'U449b-conditions.json.gz',data);
  save(evidence+'U449b-conditions.json',data.summary);
  console.log(studies,methods.join(' '));
  for(const [k,v]of Object.entries(pair))console.log(k,v.pairs,v.positive,...Object.values(v.metrics).map(t=>t.hits.toFixed(2)));
  for(const [k,v]of Object.entries(menu))console.log(k,v.menus,v.possible,...Object.values(v.totals).map(t=>t.toFixed(2)));
}
