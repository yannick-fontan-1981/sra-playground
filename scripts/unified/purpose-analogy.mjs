// Independent of the paid continuation. Build every proposal in a
// single chronological pass, then score the committed predictions.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {evidence,save,read,digest,sum} from './harness.mjs';
import {admitted} from './observed-repertoire.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';
import {scan,sameCommand} from '../../src/gsa/factors/scene.mjs';
import {PairedPurpose} from '../../src/gsa/factors/paired-purpose.mjs';

const cmd=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
export const variants={past:{analogous:false},familiar:{},pair:{following:true},
  ending:{analogous:false,purpose:true},similar:{purpose:true},both:{purpose:true,following:true}};
const round=n=>Math.round(n*1e6)/1e6;
export function propose(memory,s,menu){
  const first=menu.find(c=>c.p)??menu[0];
  const choice={first:{c:first,predicted:[],support:0}};
  const table=memory.prepare(s,menu);
  for(const [k,v]of Object.entries(variants)){
    const {best,choices,support}=memory.rank(table,v);
    const t=choices[best];
    choice[k]=t?{c:t.c,predicted:t.predicted,support,best,score:t.score,
      diff:t.score-choices[0].score,witness:t.votes[0]?.index}:choice.first;
  }
  return {choice,destinations:table.destinations};
}
export function proposeAll(questions,events,config){
  const memory=new PairedPurpose(config),decisions=[];
  const tasks=new Map(questions.map(q=>[q.i,q.menus.learned]));
  for(const [i,t]of events.entries()){
    const s=scan(t.view);
    if(tasks.has(i))decisions.push({i,...propose(memory,s,tasks.get(i))});
    if(decisions.length===tasks.size)break;
    memory.observe(s,cmd(t),t.changed,t.credit);
  }
  assert.equal(decisions.length,tasks.size);
  return decisions;
}
export function label(g,h,decisions,history){
  assert.equal(h.root,digest(g));
  return decisions.map(({i,destinations,choice})=>{
    const q=h.questions.find(t=>t.i===i),task=g.cases.find(t=>t.i===i);
    const more=h.cases.find(t=>t.i===i)?.items.filter(t=>!t.teacher)??[];
    const lookup=new Map(task.items.concat(more).map(t=>[opKey(t.c),t]));
    const appointed=task.continuation[0];
    const trial=history.find(t=>t.code===g.code&&t.i===i).menus.learned;
    const examined={};
    for(const [key,r]of Object.entries(choice)){
      const t=lookup.get(opKey(r.c));assert(t);
      const j=q.menus.learned.filter(c=>c.p).findIndex(c=>sameCommand(r.c,c));
      const previous=trial.observed[Math.max(0,j)];
      assert.equal(previous.win,t.win);
      const next=Number(r.predicted.some(c=>sameCommand(c,appointed)))/Math.max(1,r.predicted.length);
      examined[key]={...r,...previous,next,switched:!sameCommand(r.c,choice.first.c)};
    }
    const chance=Number(destinations.some(c=>sameCommand(c,appointed)))/destinations.length;
    return {code:g.code,i,level:q.level,point:q.source!=='direct',possible:trial.observed.some(t=>t.win),
      included:trial.observed.some(t=>t.teacher),examined,chance};
  });
}
export function report(r){
  const count=f=>r.filter(f).length;
  const methods={};
  for(const k of ['first',...Object.keys(variants)]){
    const f=t=>t.examined[k],base=t=>t.examined.first;
    const future=r.filter(t=>f(t).predicted.length);
    methods[k]={responsive:count(t=>f(t).responsive),original:count(t=>f(t).teacher),
      wins:count(t=>f(t).win),switched:count(t=>f(t).switched),
      gains:count(t=>f(t).win&&!base(t).win),losses:count(t=>!f(t).win&&base(t).win),
      attempts:future.length,hits:round(sum(future,t=>f(t).next)),chance:round(sum(future,t=>t.chance)),
      withWin:round(sum(future,t=>f(t).win?f(t).next:0))};
  }
  const interaction=t=>+t.examined.both.win-Number(t.examined.similar.win)-
    Number(t.examined.pair.win)+Number(t.examined.familiar.win);
  return {cases:r.length,games:new Set(r.map(t=>t.code)).size,possible:count(t=>t.possible),
    interaction:sum(r,interaction),positive:count(t=>interaction(t)>0),negative:count(t=>interaction(t)<0),
    joint:count(t=>t.examined.both.win&&!t.examined.similar.win&&!t.examined.pair.win&&!t.examined.familiar.win),
    methods};
}
export function summarize(records){
  const point=records.filter(t=>t.point);
  return {all:report(records),point:report(point),initial:report(point.filter(t=>t.level===1)),
    warm:report(point.filter(t=>t.examined.both.support)),
    absent:report(point.filter(t=>!t.included)),cold:report(point.filter(t=>!t.examined.both.support)),
    mixed:report(records.filter(t=>!t.point))};
}
export function main(input,events){
  const {rows}=admitted(input);
  const config=read(evidence+'U460a-protocol.json');
  const extra=read(evidence+'U454b-arguments.json.gz');
  assert.equal(digest(extra.list),extra.summary.proof);
  const forecasts=[];
  for(const g of extra.list){
    const data=read(join(events,g.code+'.json.gz'));
    assert.equal(data.hash,rows.find(t=>t.code===g.code).hash);
    assert.equal(data.digest,digest(data.examples));
    const proposals=proposeAll(g.questions,data.examples,config.limits);
    forecasts.push({code:g.code,proposals});
    console.log(forecasts.length);
  }
  const frozen=digest(forecasts);
  const history=read(evidence+'U459b-response.json.gz');
  const parent=read(evidence+'U452b-substitutions.json.gz');
  assert.equal(digest(parent.list),parent.summary.proof);
  assert.equal(digest(history.records),history.summary.proof);
  assert.equal(history.summary.source,extra.summary.proof);
  assert.equal(extra.summary.source,parent.summary.proof);
  const records=forecasts.flatMap(t=>label(parent.list.find(g=>t.code===g.code),
    extra.list.find(g=>t.code===g.code),t.proposals,history.records));
  const summary={protocol:digest(config),source:history.summary.proof,frozen,proof:digest(records),...summarize(records)};
  assert.equal(frozen,digest(forecasts));
  for(const k of ['all','point'])
    assert.equal(summary[k].methods.first.wins,history.summary.learned[k].methods.first.wins);
  save(evidence+'U460b-purpose.json.gz',{summary,records,forecasts});
  save(evidence+'U460b-purpose.json',summary);
  console.log(Object.keys(summary.all.methods).join(' '));
  for(const [k,t]of Object.entries(summary))if(t?.methods)
    console.log(k,t.cases,t.possible,t.interaction,t.joint,...Object.values(t.methods).map(m=>m.wins));
}
if(import.meta.main)main(...process.argv.slice(2));
