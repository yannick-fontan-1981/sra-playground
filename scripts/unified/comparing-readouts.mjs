import assert from 'node:assert/strict';
import {read,evidence,digest,save,sum} from './harness.mjs';
import {subjects} from './variation-book.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';
import {compareReadout} from '../../src/gsa/factors/separating-inputs.mjs';

function samples(laws,x,p){
  let index=1;
  const pick=n=>(index=(48271*index)%2147483647)%n;
  const names=[...new Set(x.concat([-9001,123,342,-1,0,1,2,3,4]).concat(
    (JSON.stringify(laws).match(/-?[0-9]+/g)??[]).map(Number)))];
  return [x,x.slice().reverse(),[...x,...x],...Array.from({length:p.samples},
    ()=>Array.from({length:pick(10)},()=>names[pick(names.length)]))];
}
function fixedTests(data,p){
  const report={};
  for(const {formula,anchors}of data){
    const test=report[formula]??={observable:0,detected:0,outOfScope:0};
    for(const {rules,values}of anchors)for(const rival of rules.slice(1)){
      const laws=[rules[0],rival];
      if(!values.some(x=>{
        const [l,r]=laws.map(h=>derive(formula,x,h));
        return l&&r&&JSON.stringify(l)!==JSON.stringify(r);
      }))continue;
      test.observable++;
      const z=compareReadout(formula,laws,p);
      if(z.status==='unknown'){test.outOfScope++;continue}
      assert.equal(z.status,'different');
      test.detected++;
    }
  }
  const all=Object.values(report);
  return {observable:sum(all,t=>t.observable),detected:sum(all,t=>t.detected),
    outOfScope:sum(all,t=>t.outOfScope),report};
}
export function examine(p){
  const book=subjects(),data=read(evidence+'U456b-interactions.json.gz');
  const a=read(evidence+'U473b-conditions.json.gz'),b=read(evidence+'U487b-joint.json.gz');
  for(const parent of [data,a,b])assert.equal(digest(parent.records),parent.summary.proof);
  assert.equal(data.summary.source,digest(book.map(s=>[s.id,s.contract,s.samples])));
  const records=a.records.map(({id,formula,method,results},i)=>{
    assert.equal(id,book[i].id);assert.equal(id,b.records[i].id);
    const questions=[];
    for(const t of results){
      if(!['same','recovered'].includes(t.reason))continue;
      const {j,rule}=t;
      const {rules,values}=data.records[i].anchors[j],laws=[rules[0],rules[rule]];
      const q=b.records[i].questions.find(h=>h.j===j&&h.rule===rule);
      const group=t.reason==='recovered'?'control':t.witness?'single':q?.best?'double':'remaining';
      if(['double','remaining'].includes(group))assert(q);
      const z=compareReadout(formula,laws,p);
      if(group==='control')assert(['different','unknown'].includes(z.status));
      let tested=0;
      if(z.status!=='unknown')for(const x of samples(laws,values[0],p)){
        const [l,r]=laws.map(h=>derive(formula,x,h));
        if(z.status==='equal'||z.status==='unreadable'||(!z.contrast&&l&&r))assert.deepEqual(l,r);
        if(!z.domain)assert.equal(!!l,!!r);
        tested++;
      }
      const key=digest([formula,laws.map(h=>JSON.stringify(h)).sort()]);
      questions.push({j,rule,key,group,tested,...z});
    }
    return {id,formula,method,questions};
  });
  return {fixed:fixedTests(data.records,p),parents:[data,a,b].map(h=>h.summary.proof),records};
}
export function report(records){
  const count=rows=>{
    const statuses=['equal','different','domain','unreadable','unknown'];
    return {n:rows.length,pairs:new Set(rows.map(q=>q.key)).size,
      ...Object.fromEntries(statuses.map(k=>[k,rows.filter(q=>q.status===k).length])),
      withAnyDomainDifference:rows.filter(q=>q.domain).length,
      inputs:sum(rows,q=>q.size),controls:sum(rows,q=>q.tested)};
  };
  const all=records.flatMap(t=>t.questions);
  const data=all.filter(q=>q.group!=='control');
  const groups=Object.fromEntries(['single','double','remaining','control'].map(k=>[k,count(all.filter(q=>q.group===k))]));
  const byFormula=Object.fromEntries([...new Set(records.map(t=>t.formula))].map(f=>{
    const list=records.filter(t=>t.formula===f).flatMap(t=>t.questions).filter(q=>q.group!=='control');
    return [f,{all:count(list),remaining:count(list.filter(q=>q.group==='remaining'))}];
  }));
  return {all:count(data),groups,byFormula};
}
export function main(){
  const p=read(evidence+'U491a-protocol.json'),{parents,records,fixed}=examine(p);
  const summary={protocol:digest(p),parents,fixed,proof:digest(records),
    all:report(records),initial:report(records.filter(t=>Number(t.id.slice(1))<=207))};
  if(process.argv.includes('--save')){
    save(evidence+'U491b-readout.json',summary);
    save(evidence+'U491b-readout.json.gz',{summary,records});
  }
  console.log(JSON.stringify(summary.all.groups));
}
if(import.meta.main)main();
