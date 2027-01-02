// Finite, examiner-only qualification of individual services. The
// caller supplies the rule. No claim of autonomous selection follows.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,digest,save} from '../harness.mjs';
import {tally} from '../transmission/capital.mjs';
import {measure} from '../../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../../src/gsa/knowledge/atlas/projects.mjs';
import {assign} from '../../../src/gsa/knowledge/common/source-allocation.mjs';
import {maintain} from '../../../src/gsa/knowledge/common/service-window.mjs';
import {profile} from '../../../src/gsa/knowledge/common/service-properties.mjs';
import {allocations,windows,plansFor,answerFor} from './service-cases.mjs';
import {prospect} from './prospective-contracts.mjs';

export function keyFor(plans){
  return plans.map(q=>q.reduce((a,v)=>a*4+v,0)).sort((a,b)=>a-b).join('.');
}
const intern=(book,label)=>{
  if(!book.has(label))book.set(label,book.size);
  return book.get(label);
};
export function signatures(rows,n){
  const groups=new Map();
  for(let k=0;k<n;k++){
    const values=rows.map(r=>r[k]);
    const key=digest(values);
    const earlier=groups.get(key)??[];
    if(earlier.length)assert(rows.every(r=>r[earlier[0]]===r[k]));
    earlier.push(k);
    groups.set(key,earlier);
  }
  const situations=new Set(rows.map(r=>r.join(',')));
  return {n:rows.length,groups:[...groups.values()],situations:situations.size,digest:digest(rows)};
}
export function compare(rows){
  const n=rows[0].length,pairs=[];
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
    const transitions=new Map();
    let changes=0;
    for(const [idx,r]of rows.entries()){
      const x=r[i],y=r[j];
      if(x===y)continue;
      changes++;
      const kind=x+' '+y;
      if(!transitions.has(kind))transitions.set(kind,{before:x,after:y,example:idx,n:0});
      transitions.get(kind).n++;
    }
    pairs.push({i,j,changes,transitions:[...transitions.values()]});
  }
  return pairs;
}
function summarize(cases,n,plans){
  const truth=cases.map(c=>c.answer);
  const verbal=signatures(truth,n);
  return {answers:verbal,plans:plans?signatures(cases.map(c=>c.routes),n):null,
    replies:tally(truth.flat())};
}
function resources(){
  return {peak:0,cuts:0,calls:0,edges:0,search:0,walks:0,tests:0,branches:0,peakEdges:0};
}
function track(account,cost){
  const d=cost.report();
  account.calls++;
  account.cuts+=d.cuts;
  account.peak=Math.max(account.peak,d.branches);
  account.peakEdges=Math.max(account.peakEdges,d.spent.edges);
  account.branches+=d.branches;
  for(const k of ['edges','search','walks','tests'])account[k]+=d.spent[k];
  assert(!d.cuts&&d.branches<=32);
}
function extension(a,rows,dict){
  // Cases with the same truth can have different legal plans. Preserve
  // one independently reproducible witness per affected pair.
  const result=[];
  for(let i=0;i<a;i++)for(let j=i+1;j<a;j++){
    const k=rows.findIndex(t=>t.answer[i]==='yes'&&t.answer[j]==='yes'&&
      t.routes[i]!==t.routes[j]);
    if(k===-1)continue;
    result.push({i,j,example:k,left:dict[rows[k].routes[i]],right:dict[rows[k].routes[j]]});
  }
  return result;
}
function calculate(name){
  const family=prospect(name),rules=family.conjunctions.map(t=>t.terms);
  const descriptions=rules.map(t=>profile(name,t));
  const n=rules.length,allocation=name==='allocate';
  const domain=allocation?allocations:windows;
  const form=allocation?assign:maintain;
  const cases=[],samples=[],dict=new Map(),work=rules.map(resources);
  const retained={tested:0,reused:0,wrongQuantity:0};
  const errors={absent:{yes:0,no:0},present:{yes:0,no:0}};
  for(const {sample,bucket}of domain()){
    const answer=[],routes=[];
    for(const [i,t]of rules.entries()){
      const cost=measure(initialEffort(),{direct:true});
      const r=form(sample,t,cost);
      track(work[i],cost);
      assert.notEqual(r.reason,'limit');
      if(allocation){
        const ref=plansFor(sample,t),out=keyFor(r.plans);
        if(out!==ref)throw Error(JSON.stringify({sample,t,ref,out}));
        assert.equal(r.state,ref?'yes':'no');
        routes.push(intern(dict,out));
        for(const key of Object.keys(retained))retained[key]+=r.retained[key];
      }else{
        const expected=answerFor(sample,t);
        if(r.state!==expected)throw Error(JSON.stringify({sample,t,expected,r}));
        if(expected==='unknown'){
          assert.equal(r.reason,'indistinguishable');
          const absent=answerFor(sample,t,0),present=answerFor(sample,t,1);
          assert.notEqual(absent,present);
          errors.absent[absent]++;errors.present[present]++;
        }
      }
      answer.push(r.state);
    }
    cases.push({answer,routes,bucket});samples.push(sample);
  }
  assert.equal(cases.length,allocation?51840:16896);
  const buckets=Object.fromEntries(Array.from(Map.groupBy(cases,t=>t.bucket),
    ([k,r])=>[k,summarize(r,n,allocation)]));
  if(allocation)buckets.optional=summarize(cases.filter(t=>t.bucket!=='committed'),n,true);
  if(allocation){
    const match=count=>rules.findIndex(t=>t.count===count&&t.quota==='exact'&&
      t.distribution==='joint'&&t.sharing==='free');
    const i=match('occurrences'),j=match('offers');
    const counts=tally(cases.filter(t=>t.bucket==='core'),t=>t.answer[i]+'-'+t.answer[j]);
    assert.deepEqual(counts,{'yes-no':290,'no-yes':240,'yes-yes':768,'no-no':2158});
  }
  const pairs=compare(cases.map(t=>t.answer));
  const moves=allocation?extension(n,cases,[...dict.keys()]):[];
  const used=new Set([...pairs.flatMap(t=>t.transitions),...moves].map(t=>t.example));
  const witnesses=Object.fromEntries([...used].map(k=>[k,{input:samples[k],bucket:cases[k].bucket,
    answer:cases[k].answer}]));
  const overall=summarize(cases,n,allocation);
  const directional=pairs.filter(t=>t.changes);
  const details=rules.map((r,k)=>({id:descriptions[k].id,terms:r,work:work[k],
    replies:tally(cases.map(t=>t.answer[k]))}));
  const versions=digest(descriptions);
  const domainHash=digest(samples);
  return {name,n,domainHash,versions,excluded:family.excluded,details,buckets,
    overall,distinct:directional.length,pairs,moves,witnesses,...allocation?{retained}:{errors}};
}
export const output=name=>'docs/unified/evidence/U881b-'+name+'.json.gz';
export function report(name){
  assert(['allocate','maintain'].includes(name));
  const study=calculate(name);
  const stat=(key,v)=>[key,v.answers.n,v.answers.groups.length,v.answers.situations,
    v.plans?.groups.length??'-',v.plans?.situations??'-',v.replies.unknown??0];
  console.log(name,study.n,study.distinct,study.moves.length);
  for(const [k,v]of Object.entries(study.buckets))console.log(...stat(k,v));
  console.log(...stat('all',study.overall));
  console.log(study.overall.replies,study.retained??study.errors);
  console.log(digest(study));
  return study;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [which,action]=process.argv.slice(2);
  for(const name of which?[which]:['allocate','maintain']){
    const study=report(name);
    if(action==='--draft')continue;
    const file=output(name);
    if(action==='--write'){assert(!existsSync(file));save(file,study)}
    assert.equal(digest(study),digest(read(file)));
  }
}
