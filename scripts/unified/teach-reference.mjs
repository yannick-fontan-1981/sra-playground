// Ask what can be predicted at the opening of an episode, with no
// access to an action yet. Test later images, before any level change.
import {mentors,recordAt,decode} from './distill-records.mjs';
import {digest,evidence,read,save,sum} from './harness.mjs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {predict,induce,balanced} from '../../src/gsa/factors/induction.mjs';
import {directions,references,preserves,remaining,checkReference,propensity} from '../../src/gsa/factors/alignment.mjs';

export function examine(opening,images,options={}){
  const hits=references(opening,options).filter(q=>!q.occupied);
  const claims=hits.map(q=>{
    assert.equal(remaining(q,opening),q.nearest);
    return {mask:q.mask,structured:q.structured,...q.m.reflection&&{enclosed:true},source:q.actor.i,site:q.center,parts:q.m.parts.map(t=>t.i),
      start:q.nearest,least:q.nearest,final:q.nearest,kept:true,approach:0,depart:0,trials:0};
  });
  for(const n of images){
    for(const [i,q]of hits.entries()){
      const z=claims[i];
      if(!z.kept)continue;
      z.kept=preserves(q.m,n);
      if(!z.kept){z.final=null;continue}
      const d=remaining(q,n)??null;
      if(d!=null){
        z.least=Math.min(d,z.least);
        if(z.final!=null){
          z.trials++;
          z.approach+=Number(d<z.final);
          z.depart+=Number(d>z.final);
        }
      }
      z.final=d;
    }
  }
  return claims;
}
export function collect(folder,m,options={}){
  const {events}=recordAt(folder,m);
  const see=e=>scan(decode(e.frame,e.w));
  const levels=[];
  let first=0;
  for(const [last,x]of events.entries())if(x.credit){
    function *images(){
      for(let j=first+1;j<=last;j++)yield see(events[j]);
    }
    const claims=examine(see(events[first]),images(),options);
    levels.push({first,last,claims});first=last+1;
  }
  assert.equal(first,events.length);
  return {hash:m.hash,levels,proof:digest(levels)};
}

const proof=evidence+'U108-reference.json.gz',packet=evidence+'U108-orientation.json.gz';
export const converged=q=>q.kept&&q.final!=null&&q.final<q.start;
export function data(r){
  const cases=[];
  for(const {first,last,claims} of r.levels){
    if(last<=first||!claims.length)continue;
    const yes=[],no=[];
    for(const q of claims)(converged(q)?yes:no).push(q.mask);
    cases.push({yes,no});
  }
  return balanced(cases);
}
export function fit(records){
  const source=read(evidence+'U83-analogy.json.gz');
  const baskets=Object.fromEntries(Object.entries(records).map(([k,v])=>[k,data(v)]));
  return source.folds.map(({donors:train,test})=>{
    const donors=train.filter(k=>baskets[k]?.length);
    assert(donors.every(c=>!test.includes(c)));
    const orientation=checkReference(induce(donors.map(c=>baskets[c]),{
      vocabulary:directions,depth:4,sources:3,penalty:.0003
    }));
    return {donors,test,models:{orientation},hash:digest({orientation})};
  });
}
export function evaluate(claims,tree){
  const yes=claims.filter(converged),no=claims.filter(q=>!converged(q));
  const losses=claims.filter(q=>!q.kept).length;
  const rows=claims.map(q=>({q,...propensity(q,tree)}));
  const hits=rows.filter(t=>converged(t.q)),other=rows.filter(t=>!converged(t.q));
  const methods={};
  for(const [k,rank]of Object.entries({uniform:()=>0,nearest:t=>-t.q.start,
      geometric:t=>t.support,prior:t=>t.learned,joint:t=>t.rank})){
    const best=Math.max(...rows.map(rank));
    const top=rows.filter(t=>rank(t)===best);
    const ratio=(p,q)=>q?p/q:null;
    const auc=hits.reduce((n,h)=>n+other.reduce((m,t)=>
      m+(rank(h)>rank(t)?1:rank(h)===rank(t)?.5:0),0),0);
    methods[k]={tied:top.length,correct:ratio(top.filter(t=>converged(t.q)).length,top.length),
      auroc:ratio(auc,yes.length*no.length)};
  }
  return {n:claims.length,yes:yes.length,no:no.length,losses,
    terminal:claims.filter(t=>t.final===0).length,
    opened:claims.filter(t=>t.structured).length,forward:yes.filter(t=>t.structured).length,methods};
}
export function report(records,folds){
  const list=[];
  for(const {test,models} of folds)for(const c of test){
    const r=records[c];
    if(!r)continue;
    for(const {first,last,claims} of r.levels)list.push({c,first,last,...evaluate(claims,models.orientation)});
  }
  assert.equal(list.length,sum(Object.values(records),t=>t.levels.length));
  const active=list.filter(t=>t.last>t.first&&t.n);
  const applicable=active.filter(t=>t.yes&&t.no),groups={};
  for(const [name,rows]of Object.entries({all:active,contrast:applicable,structured:active.filter(t=>t.opened),other:active.filter(t=>!t.opened)})){
    const summary={levels:rows.length,games:new Set(rows.map(t=>t.c)).size};
    for(const k of ['n','yes','losses','terminal','opened','forward'])summary[k]=sum(rows,t=>t[k]);
    for(const k of ['uniform','nearest','geometric','prior','joint']){
      const contrast=rows.filter(t=>t.yes&&t.no);
      const mean=(a,f)=>a.length?sum(a,f)/a.length:null;
      const byGame=Object.values(Object.groupBy(rows,t=>t.c));
      summary[k]={top:mean(rows,t=>t.methods[k].correct),
        games:mean(byGame,a=>mean(a,t=>t.methods[k].correct)),
        auroc:mean(contrast,t=>t.methods[k].auroc)};
    }
    groups[name]=summary;
  }
  return {list,groups};
}
let archive;
export function orientationFor(code){
  archive??=read(packet);
  const held=archive.folds.filter(f=>f.test.includes(code));
  assert.equal(held.length,1);
  const [f]=held;
  assert(!f.donors.includes(code));
  assert.equal(digest(f.models),f.hash);
  return checkReference(f.models.orientation);
}
export function verify(study){
  const {records,folds,results}=study;
  assert.equal(digest(records),study.proof);
  for(const m of mentors){
    const r=records[m.code];
    assert.equal(r.hash,m.hash);
    assert.equal(r.proof,digest(r.levels));
    let i=0;
    for(const l of r.levels){
      assert.equal(i,l.first);
      i=l.last+1;
      for(const q of l.claims){
        assert(Number.isSafeInteger(q.mask)&&q.mask>=0&&q.mask<2**directions.length);
        assert(typeof q.structured==='boolean');
        assert(q.start>0&&q.least>=0&&q.least<=q.start);
        assert(q.final==null||q.kept&&q.least<=q.final);
        assert(q.approach+q.depart<=q.trials&&q.trials<=l.last-l.first);
      }
    }
    assert.equal(i,m.steps.length);
  }
  assert.deepEqual(fit(records),folds);
  assert.deepEqual(report(records,folds),results);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir]=process.argv.slice(2),show=dir==='--show';
  let study;
  if(show)study=read(proof);
  else{
    const records=Object.fromEntries(mentors.map(m=>[m.code,collect(dir,m)]));
    const folds=fit(records);
    study={records,proof:digest(records),folds,results:report(records,folds)};
  }
  verify(study);
  if(!show){save(proof,study);save(packet,{folds:study.folds})}
  assert.deepEqual(read(packet),{folds:study.folds});
  console.log(study.results.groups);
}
