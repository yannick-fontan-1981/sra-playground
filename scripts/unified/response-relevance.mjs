// Can learning the applicability of a relationship predict a useful
// argument? Evaluate on already tested menus without adding labels
// from alternative trials to the observed history.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {evidence,save,read,digest,sum} from './harness.mjs';
import {admitted} from './observed-repertoire.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {ResponseContext} from '../../src/gsa/factors/response-context.mjs';

const round=n=>Math.round(n*1e6)/1e6;
const arms=['original','geometry','learned'];
const cmd=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
const variants={plain:{temporal:false,joint:false},cross:{temporal:false},recent:{joint:false},joint:{}};
export function predictions(memory,s,menu){
  const commands=menu.filter(c=>c.p);
  const choices=commands.length?commands:menu.slice(0,1);
  assert(choices.length);
  const methods={first:0},proofs={};
  const winner=values=>values.reduce((j,v,i)=>v-values[j]>1e-8?i:j,0);
  for(const [name,config]of Object.entries(variants)){
    const r=memory.predict(s,choices,config);
    methods[name]=winner(r.score);
    methods[name+'Order']=winner(r.score.map((v,i)=>v/Math.sqrt(i+1)));
    proofs[name]=r;
  }
  return {choices,methods,proofs,point:commands.length>0};
}
export function assess(trial,witnesses,before){
  const {choices,methods,proofs,point}=trial;
  const observed=choices.map(c=>{
    const r=witnesses.get(opKey(c));
    assert(r);
    const t=r.history[0];
    const yes=t.credited||before!==t.effect.image;
    return {responsive:yes,win:r.win,teacher:r.teacher};
  });
  const first=observed.findIndex(t=>t.responsive);
  const indices={...methods,known:Math.max(0,first)};
  const selected=Object.fromEntries(Object.entries(indices).map(([k,i])=>[k,{i,...observed[i]}]));
  const loss=values=>sum(observed.map((t,i)=>(Number(t.responsive)-values[i])**2));
  const errors={root:loss(observed.map(()=>proofs.plain.base))};
  for(const [k,v]of Object.entries(proofs))errors[k]=loss(v.score);
  return {n:choices.length,observed,selected,indices,errors,point,proofs};
}
export function replay(g,h,events,limits){
  assert.equal(h.root,digest(g));
  const context=new ResponseContext(limits),records=[];
  const tasks=new Map(h.questions.map(q=>[q.i,q]));
  for(const [i,t]of events.entries()){
    const s=scan(t.view);
    const q=tasks.get(i);
    if(q){
      const predictionsByArm=arms.map(name=>[name,predictions(context,s,q.menus[name])]);
      // Only now open the responses. A historical witness can enter
      // the assessment only by being proposed in the named menu.
      const task=g.cases.find(z=>z.i===i);
      const more=h.cases.find(z=>z.i===i)?.items.filter(z=>!z.teacher)??[];
      const ws=new Map([...task.items,...more].map(r=>[opKey(r.c),r]));
      const before=digest(t.view);
      const menus=Object.fromEntries(predictionsByArm.map(([k,v])=>[k,assess(v,ws,before)]));
      records.push({code:g.code,i,level:q.level,source:q.source,menus});
    }
    if(records.length===tasks.size)break;
    context.observe(s,cmd(t),t.changed,t.credit);
  }
  assert.equal(records.length,tasks.size);
  return records;
}
export function report(list){
  const cases=list.length,games=new Set(list.map(t=>t.code)).size;
  const count=f=>list.filter(f).length;
  const possible=count(t=>t.observed.some(x=>x.win));
  const any=count(t=>t.observed.some(x=>x.responsive));
  const heterogeneous=count(t=>t.observed.some(x=>x.responsive)&&t.observed.some(x=>!x.responsive));
  const within=count(t=>t.observed.some(x=>x.win&&x.responsive)&&t.observed.some(x=>!x.win&&x.responsive));
  const retained=count(t=>t.observed.some(x=>x.win&&x.responsive));
  const n=sum(list,t=>t.n);
  const pairs=list.flatMap(t=>t.observed);
  const rates={active:pairs.filter(x=>x.responsive).length,yes:pairs.filter(x=>x.win).length,
    silentYes:pairs.filter(x=>!x.responsive&&x.win).length,original:pairs.filter(x=>x.teacher).length};
  const methods={};
  for(const k of Object.keys(list[0]?.selected??{})){
    const f=t=>t.selected[k],old=t=>t.selected.first;
    methods[k]={changed:count(t=>f(t).i!==0),response:count(t=>f(t).responsive),
      original:count(t=>f(t).teacher),wins:count(t=>f(t).win),
      gains:count(t=>f(t).win&&!old(t).win),losses:count(t=>!f(t).win&&old(t).win)};
  }
  const errors=Object.fromEntries(Object.keys(list[0]?.errors??{}).map(k=>[k,round(sum(list,t=>t.errors[k])/n)]));
  return {cases,games,n,possible,any,heterogeneous,within,retained,rates,methods,errors};
}
export function summarize(records){
  return Object.fromEntries(arms.map(k=>{
    const a=records.map(t=>({code:t.code,i:t.i,...t.menus[k],action:t.source!=='direct',level:t.level}));
    return [k,{all:report(a),point:report(a.filter(t=>t.action)),first:report(a.filter(t=>t.action&&t.level===1)),
      mixed:report(a.filter(t=>t.point&&!t.action)),varying:report(a.filter(t=>t.action&&t.observed.some(q=>q.responsive)&&t.observed.some(q=>!q.responsive)))}];
  }));
}
export function main(input,events){
  const {rows}=admitted(input);
  const config=read(evidence+'U459a-protocol.json');
  const parent=read(evidence+'U452b-substitutions.json.gz');
  const extra=read(evidence+'U454b-arguments.json.gz');
  assert.equal(digest(parent.list),parent.summary.proof);
  assert.equal(digest(extra.list),extra.summary.proof);
  assert.equal(extra.summary.source,parent.summary.proof);
  const records=[];
  for(const g of parent.list){
    const data=read(join(events,g.code+'.json.gz'));
    assert.equal(data.hash,rows.find(t=>t.code===g.code).hash);
    assert.equal(data.digest,digest(data.examples));
    records.push(...replay(g,extra.list.find(t=>t.code===g.code),data.examples,config.limits));
    console.log(records.length);
  }
  const summary={source:extra.summary.proof,protocol:digest(config),proof:digest(records),...summarize(records)};
  const reference=read(evidence+'U458c-menus.json');
  for(const k of arms)for(const group of ['all','point'])
    assert.equal(summary[k][group].methods.first.wins,reference[group][k].all.methods.pointFirst.earned);
  save(evidence+'U459b-response.json.gz',{summary,records});
  save(evidence+'U459b-response.json',summary);
  console.log(Object.keys(summary.learned.all.methods).join(' '));
  for(const k of arms)for(const group of ['all','point','varying']){
    const r=summary[k][group];
    console.log(k,group,r.cases,r.possible,...Object.values(r.methods).map(m=>m.response+'/'+m.wins));
  }
}
if(import.meta.main)main(...process.argv.slice(2));
