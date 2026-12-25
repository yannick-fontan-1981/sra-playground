import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mentors} from './distill-records.mjs';
import {readProbes,candidate} from './precedence-probes.mjs';
import {digest,read,save,evidence,sum} from './harness.mjs';
import {present} from './teach-permission.mjs';
import {episode,assimilate,opKey} from '../../src/gsa/factors/effects.mjs';
import {ground} from '../../src/gsa/factors/relations.mjs';
import {carriers} from '../../src/gsa/factors/carrier.mjs';
import {transition} from '../../src/gsa/factors/changes.mjs';
import {form} from '../../src/gsa/factors/orbits.mjs';
import {Transformations} from '../../src/gsa/factors/substitution.mjs';
import {Eligibility,Condition,index,uniqueChange,predicates,roleOf} from '../../src/gsa/factors/activation.mjs';
import {induce,predict,checkTree} from '../../src/gsa/factors/induction.mjs';

const classify=(x,v)=>Object.fromEntries(Object.entries(x).filter(([,b])=>b.length)
  .map(([k,b])=>[k,b.length===1?Number(b[0]===v?.identity):2+Number(b.includes(v?.identity))]));
export function trace(dir,m,scale=0){
  const forward=readProbes(dir,m),repeat=readProbes(dir,m,'repeat');
  const {events}=forward.source;
  const other=[forward,repeat].map(t=>new Map(t.rows.map(r=>[r.index,r])));
  const view=present(scale),memory=new Condition(new Transformations());
  let e=episode(),shapes=new Map(),s;
  const rows=[],samples=[];
  for(const [i,x] of events.entries()){
    if(x.credit||!Number.isInteger(x.d)){
      s=undefined;e=episode();shapes=new Map();memory.boundary();continue;
    }
    s??=view.parse(x.frame,x.w);
    const c=view.control(x),g=carriers(ground(e,s).bodies,shapes);
    const seen=new Set();
    let pending;
    const test=(j,after)=>{
      const k=view.control(events[j]),name=opKey(k);
      if(seen.has(name))return;
      seen.add(name);
      const plans=memory.propose(s,g,k,i);
      if(j!==i&&!plans.some(t=>t.mask!=null))return;
      const slots=index(after());
      for(const {a,role,tests,rule,mask,local} of plans){
        if(mask===undefined)continue;
        const v=uniqueChange(slots,a),outcome=classify(tests,v);
        rows.push({i,j,past:rule.last,local,mask,role:roleOf(role),
          witness:digest(a.members.map(id=>view.witness(s,s.all[id])).sort()),
          unchanged:tests.strict?.length===1&&tests.strict[0]===form(a),
          changed:v?form(v)!==form(a):null,outcome});
      }
      if(j===i)pending=[plans,slots];
    };
    const n=view.parse(events[i+1].frame,x.w);
    test(i,()=>n);
    for(const [j,r] of other.entries()){
      const record=r.get(i);
      if(record&&!record.credit)test(candidate(events,i,j?'repeat':'precedence'),()=>view.parse(record.frame,x.w));
    }
    samples.push(...memory.observe(...pending,i));
    assimilate(e,s,c,n,i,transition(s,c,n,i));
    s=n;
  }
  return {hash:m.hash,controls:[forward.proof,repeat.proof],rows,samples,proof:digest({rows,samples})};
}

const scoreable=(x,k)=>x.changed!=null&&x.outcome[k]<2&&(k!=='strict'||!x.unchanged);
const selection={
  literal:x=>scoreable(x,'known')?'known':undefined,
  strict:x=>scoreable(x,'strict')?'strict':undefined,
  transport:x=>scoreable(x,'both')?'both':undefined,
  added:x=>scoreable(x,'both')&&!scoreable(x,'strict')?'both':undefined,
  all:x=>['known','both','strict'].find(k=>scoreable(x,k))
};
function sample(t,{role='all',only,correct=false}={}){
  const kept=new Map();
  let n=0;
  for(const x of t.rows){
    const k=selection[role](x);
    if(!k||only&&!only(x))continue;
    const v=kept.get(x.mask)??{mask:x.mask,pos:0,neg:0};
    kept.set(x.mask,v);
    v[(correct?x.outcome[k]===1:x.changed)?'pos':'neg']++;
    n++;
  }
  return [...kept.values()].map(({mask,pos,neg})=>({mask,pos:2*pos/n,neg:2*neg/n})).sort((a,b)=>a.mask-b.mask);
}
const filters={
  all:{},guides:{only:x=>x.i===x.j},contrasts:{only:x=>x.i!==x.j},success:{correct:true},
  literal:{role:'literal'},transport:{role:'transport'}
};
export function fit(records,partition){
  return partition.map(({test,donors})=>{
    assert(donors.every(c=>!test.includes(c)));
    const models={};
    for(const [key,settings] of Object.entries(filters)){
      const votes=donors.map(c=>sample(records[c],settings)).filter(t=>t.length);
      models[key]=checkTree(induce(votes,{vocabulary:predicates,depth:5}),predicates);
    }
    return {test,donors,models,hash:digest(models)};
  });
}
function predictions(t,models){
  const memory=new Eligibility();
  let last,pending=[];
  return t.rows.map(x=>{
    if(last!==x.i){
      for(const r of pending)memory.update(r.review,r.correct);
      pending=[];last=x.i;
    }
    const probabilities=Object.fromEntries(Object.entries(models).map(([name,model])=>
      [name,predict(model,x.mask,undefined,predicates)]));
    const review=memory.review(x.mask,probabilities.all);
    const k=selection.all(x);
    if(k&&x.i===x.j)pending.push({review,correct:x.outcome[k]===1});
    return {...x,...probabilities,applied:review.agrees,average:review.mean,
      direct:x.role==='touch'||x.role==='entered',observed:x.local,
      hasRelation:x.role==='touch'||x.role==='entered'||x.role==='contact'};
  });
}
const take=(x,k)=>x[k]>.5;
const selectors=['applied','average','all','guides','contrasts','success','literal','transport','direct','hasRelation','observed'];
function totals(group,arm,role){
  const rows=group.filter(x=>selection[role](x));
  const active=rows.filter(x=>take(x,arm)),identical=active.filter(x=>!x.changed);
  const right=active.filter(x=>x.outcome[selection[role](x)]===1);
  const expected=rows.filter(x=>x.changed);
  return {n:rows.length,changes:expected.length,available:rows.filter(x=>x.outcome[selection[role](x)]===1).length,
    issued:active.length,correct:right.length,false:identical.length,wrong:active.length-right.length-identical.length,
    withheld:expected.length-active.length+identical.length,gain:right.length-identical.length,
    remote:right.filter(x=>!x.local).length};
}
function evaluate(rows){
  const result={};
  for(const arm of selectors){
    const r=result[arm]={};
    for(const role of Object.keys(selection))r[role]=totals(rows,arm,role);
    r.alternative=totals(rows.filter(x=>x.i!==x.j),arm,'all');
    r.relocated=totals(rows.filter(x=>!x.local),arm,'all');
    r.generalization=totals(rows.filter(x=>x.i!==x.j),arm,'added');
  }
  return result;
}
function group(records,folds){
  const reports={};
  for(const f of folds)for(const code of f.test)if(records[code]){
    const rows=predictions(records[code],f.models);
    reports[code]=evaluate(rows);
  }
  return reports;
}
function totalsByRole(reports){
  const out={};
  for(const arm of selectors){
    const estimate=out[arm]={};
    for(const role of Object.keys(Object.values(reports)[0][arm])){
      const entries=Object.values(reports).map(r=>r[arm][role]);
      const data=Object.fromEntries(Object.keys(entries[0]).map(k=>[k,sum(entries,t=>t[k])]));
      estimate[role]={...data,applications:entries.filter(x=>x.n).length,
        games:entries.filter(x=>x.correct).length,better:entries.filter(x=>x.gain>0).length,
        worse:entries.filter(x=>x.gain<0).length};
    }
  }
  return out;
}
const splits=()=>read(evidence+'U83-analogy.json.gz');
export function tabulate(records){
  const folds=fit(records,splits().folds);
  const reports=group(records,folds),summary=totalsByRole(reports);
  return {reports,folds,summary};
}

// Only uniquely identifiable witnesses can be compared across views.
// Score the forecast including "no change", plus its use and support.
function align(views){
  const sets=views.map(rows=>{
    const unique=new Map();
    for(const x of rows){
      const k=[x.i,x.j,x.witness].join('/');
      unique.set(k,unique.has(k)?undefined:x);
    }
    return unique;
  });
  const r={common:0,responded:0,answerable:0,mask:0,applied:0,correct:0,altered:0};
  for(const [k,a] of sets[0]){
    const b=sets[1].get(k);
    if(!a||!b)continue;
    r.common++;
    if(a.changed!==b.changed||a.changed==null)continue;
    r.responded++;
    const ka=selection.all(a),kb=selection.all(b);
    if(!ka||!kb)continue;
    r.answerable++;
    r.mask+=Number(a.mask===b.mask);
    r.applied+=Number(a.applied===b.applied);
    r.correct+=Number(a.applied?a.outcome[ka]===1:!a.changed);
    r.altered+=Number(b.applied?b.outcome[kb]===1:!b.changed);
  }
  return r;
}
function pair(images,folds){
  const proofs=[];
  for(const f of folds)for(const code of f.test)if(images[0][code]){
    const views=images.map(list=>predictions(list[code],f.models));
    proofs.push({code,counts:align(views)});
  }
  return Object.fromEntries(Object.keys(proofs[0].counts).map(k=>[k,sum(proofs,t=>t.counts[k])]));
}
const source=evidence+'U95-activation.json.gz';
let archive;
export function activationFor(code,lesson='all'){
  archive??=read(source);
  const choices=archive.folds.filter(t=>t.test.includes(code));
  assert.equal(choices.length,1);
  const [f]=choices;
  assert.equal(f.hash,digest(f.models));
  assert(!f.donors.includes(code));
  return checkTree(f.models[lesson],predicates);
}
export function compile(images){
  assert.equal(images.length,3);
  for(const records of images){
    assert.equal(Object.keys(records).length,mentors.length);
    for(const m of mentors){
      const {hash,proof,controls,rows,samples}=records[m.code];
      assert.equal(hash,m.hash);
      assert.deepEqual(controls,images[0][m.code].controls);
      assert.equal(proof,digest({rows,samples}));
      let prior=-1;
      for(const x of rows){
        assert(x.past<x.i&&x.i>=prior);
        prior=x.i;
        assert(m.steps[x.i].level===m.steps[x.j].level&&Math.abs(x.i-x.j)<=1);
        assert(Number.isInteger(x.mask)&&x.mask>=0&&x.mask<2**predicates.length);
        assert(Object.values(x.outcome).every(v=>[0,1,2,3].includes(v)));
        if(!x.changed)assert(!Object.entries(x.outcome).some(([k,v])=>v===1&&(k!=='strict'||!x.unchanged)));
      }
    }
  }
  const {folds,reports,summary}=tabulate(images[0]);
  assert.equal(Object.keys(reports).length,mentors.length);
  const variants=images.slice(1).map(other=>{
    const byGame=group(other,folds);
    return {counts:totalsByRole(byGame).applied,align:pair([images[0],other],folds)};
  });
  return {images,parent:digest(splits()),folds,reports,summary,variants};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,...args]=process.argv.slice(2);
  const show=dir==='--show',assemble=dir==='--assemble';
  let result;
  if(show){
    result=read(args[0]??source);
    const {images,...again}=compile(result.images);
    for(const [k,v] of Object.entries(again))assert.deepEqual(result[k],v);
  }else{
    const images=assemble?args.map(p=>read(p)):[0,1,2].map(scale=>
      Object.fromEntries(mentors.map(m=>[m.code,trace(dir,m,scale)])));
    result=compile(images);
    save(source,result);
  }
  for(const [k,t]of Object.entries(result.summary)){
    console.log(k,...Object.values(t).map(x=>[x.correct,x.false,x.wrong,x.gain].join('/')));
  }
  for(const v of result.variants)console.log(v.align,v.counts.all);
}
