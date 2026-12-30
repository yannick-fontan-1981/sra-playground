// Laboratory of paired readings. Only the examiner can ask for a future,
// inspect a criterion, trace a procedure or select the disagreement pairs.
import assert from 'node:assert/strict';
import {digest,read,save,evidence} from './harness.mjs';
import {observe,questions} from '../../src/gsa/factors/variations/collection.mjs';
import {same,compare,measure} from '../../src/gsa/factors/variations/core.mjs';
import {facts,example,distinctExamples,analogy} from '../../src/gsa/factors/contrast-analogy.mjs';

const square=[[0,1,2,3],[2,3,0,1],[0,2,1,3],[1,3,0,2]];
const groups=['quantity','structure','both'];
const rel=({relation,expected})=>[relation,expected];
function verdict(t,actual){
  return (t.relation?compare('criterion',actual,t.relation,t.expected):measure('criterion',actual,t.expected)).value;
}
export function inspect(rows,[a,b,c,d]){
  const x=rows[a],y=rows[b];
  assert.equal(x.value,y.value);
  assert.notEqual(rows[c].value,rows[d].value);
  const material=!same(x.actual,y.actual),criterion=!same(rel(x),rel(y)),trace=!same(x.trace,y.trace);
  const exposes=t=>verdict(t,x.actual)!==verdict(t,y.actual);
  return {material,criterion,trace,current:[x,y].some(exposes),any:rows.some(exposes),
    status:material?'material':criterion?'criterion':trace?'trace':'identical'};
}
export function training(data,[a,b,c,d]){
  const pairs=data.map(r=>[r[a].actual,r[b].actual]);
  const forward=JSON.stringify(pairs),reverse=JSON.stringify(pairs.map(p=>[p[1],p[0]]));
  const preferences=data.map(r=>r[c].value-r[d].value);
  const key=forward<reverse?forward:reverse;
  const sign=preferences[0]*(forward<reverse?1:-1);
  assert(preferences.every(t=>t===preferences[0]));
  const vectors=Object.fromEntries(groups.map(group=>[group,example(
    pairs.map(p=>p.map(t=>facts(t,group))),preferences)]));
  return {key,sign,vectors,fixed:forward===reverse};
}
function build(protocol){
  const cases=[];
  for(const axis of questions)for(let index=1;index<=100;index++){
    const readAt=size=>[0,1,2,3].map(i=>observe(axis,index,i,{size}));
    const data=protocol.learn.map(readAt);
    const bits=data[0].map(t=>t.value).join('');
    const edges=square.filter(([a,b,c,d])=>bits[a]===bits[b]&&bits[c]!==bits[d])
      .map(order=>({order,training:training(data,order)}));
    assert([0,2].includes(edges.length));
    cases.push({axis,index,edges,bits,readAt,data});
  }
  return cases;
}
export function select(cases,item,group){
  const skip=new Set(item.edges.map(t=>t.training.key));
  const rows=[];
  let excluded=0;
  for(const other of cases){
    if(other.axis===item.axis)continue;
    for(const {training:t}of other.edges){
      if(t.fixed)continue;
      if(skip.has(t.key)){excluded++;continue}
      rows.push({key:t.key,sign:t.sign,vector:t.vectors[group]});
    }
  }
  const {samples,...counts}=distinctExamples(rows);
  return {samples,counts:{excluded,...counts,usable:samples.length}};
}
function predict(samples,pair){
  const {choice,best,forLeft,forRight}=analogy(samples,...pair);
  const reversed=analogy(samples,pair[1],pair[0]);
  assert.equal(choice+reversed.choice,0);
  assert.equal(forLeft,reversed.forRight);assert.equal(forRight,reversed.forLeft);
  return {choice,best,forLeft,forRight};
}
function examine(cases,item,protocol){
  const {axis,index,bits,data,edges}=item;
  const donors=Object.fromEntries(groups.map(g=>[g,select(cases,item,g)]));
  const checks=[];
  for(const [j,size]of [...protocol.learn,...protocol.test].entries()){
    const test=j>=data.length;
    const rows=test?item.readAt(size):data[j];
    assert.equal(bits,rows.map(t=>t.value).join(''));
    for(const row of rows)assert.equal(verdict(row,row.actual),row.value);
    for(const {order,training:local}of edges){
      const [a,b,c,d]=order;
      const pair=[rows[a].actual,rows[b].actual];
      const choices={};
      if(test)for(const g of groups){
        const factsOnly=pair.map(t=>facts(t,g));
        choices[g]={local:predict([local.vectors[g]],factsOnly),other:predict(donors[g].samples,factsOnly)};
      }
      checks.push({size,order,test,choices,preferred:rows[c].value-rows[d].value,...inspect(rows,order)});
    }
  }
  return {axis,index,bits,donors:Object.fromEntries(groups.map(g=>[g,donors[g].counts])),checks};
}
function score(rows,g,k){
  const valid=rows.filter(t=>t.choices[g][k].choice!==0);
  const correct=valid.filter(t=>t.choices[g][k].choice===t.preferred).length;
  return {n:rows.length,selected:valid.length,correct,wrong:valid.length-correct,
    abstain:rows.length-valid.length,overTie:correct-valid.length/2};
}
export function summary(items){
  const checks=items.flatMap(t=>t.checks),tests=checks.filter(t=>t.test);
  const count=f=>checks.filter(f).length;
  const counts=Object.fromEntries(['material','criterion','trace','identical'].map(k=>[k,count(t=>t.status===k)]));
  const selected=(g,k)=>tests.filter(r=>r.choices[g][k].choice);
  const methods=Object.fromEntries(['local','other'].map(k=>{
    const overlap=tests.filter(r=>groups.every(g=>r.choices[g][k].choice));
    const complete=items.filter(t=>t.checks.some(c=>c.test&&c.choices.both[k].choice));
    const gain=complete.map(t=>score(t.checks.filter(c=>c.test),'both',k).overTie);
    return [k,{...Object.fromEntries(groups.map(g=>[g,score(tests,g,k)])),
      overlap:Object.fromEntries(groups.map(g=>[g,score(overlap,g,k)])),
      programs:{selected:gain.length,gained:gain.filter(x=>x>0).length,lost:gain.filter(x=>x<0).length},
      conflict:selected('both',k).filter(r=>{const h=r.choices.both[k];return h.forLeft&&h.forRight}).length}];
  }));
  const matched=tests.filter(t=>t.choices.both.local.choice&&t.choices.both.other.choice);
  return {programs:items.length,masked:items.filter(t=>t.checks.length).length,
    informative:items.filter(t=>t.checks.some(c=>c.material)).length,
    checks:checks.length,...counts,criterionNow:count(t=>t.current),criterionAny:count(t=>t.any),
    otherCriterion:count(t=>t.criterion),auxiliary:count(t=>t.trace),
    tests:tests.length,bySize:[...new Set(tests.map(x=>x.size))].map(size=>{
      const a=tests.filter(x=>x.size===size);
      return {size,local:score(a,'both','local'),other:score(a,'both','other')};
    }),...methods,matched:{local:score(matched,'both','local'),other:score(matched,'both','other')}};
}
export function main(){
  const protocol=read(evidence+'U481a-protocol.json');
  const cases=build(protocol);
  const records=cases.map(t=>examine(cases,t,protocol));
  const report={protocol:digest(protocol),proof:digest(records),all:summary(records),
    perAxis:Object.fromEntries(questions.map(q=>[q,summary(records.filter(t=>t.axis===q))]))};
  if(process.argv.includes('--save')){
    save(evidence+'U481b-comparisons.json',report);
    save(evidence+'U481b-comparisons.json.gz',{report,records});
  }
  console.log(JSON.stringify(report.all));
  return report;
}
if(import.meta.main)main();
