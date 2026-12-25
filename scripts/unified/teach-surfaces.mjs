import {readProbes,candidate} from './precedence-probes.mjs';
import {decode,mentors} from './distill-records.mjs';
import {digest,save,read,evidence} from './harness.mjs';
import {SurfaceMemory,choose,predicates} from '../../src/gsa/factors/surface.mjs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

function view(frame,w,k){
  const a=decode(frame,w);
  if(!k)return a;
  return Array.from({length:w*k},(_,y)=>Array.from({length:a.length*k},
    (_,x)=>15-a[a.length-1-Math.floor(x/k)][Math.floor(y/k)]));
}
const action=t=>[t.d,t.xy].join('/');
export function collect(dir,m,scales=[0,1,2]){
  const source=readProbes(dir,m),other=readProbes(dir,m,'repeat');
  const {events}=source.source;
  const alternative=[source,other].map(v=>new Map(v.rows.map(r=>[r.index,r])));
  const views=scales.map(scale=>{
    const rows=[];
    let memory;
    for(const [i,x] of events.entries()){
      if(x.credit||!Number.isInteger(x.d)){memory=undefined;continue}
      memory??=new SurfaceMemory(view(x.frame,x.w,scale),i);
      if(memory.shade==null)continue;
      const expect=memory.expect(),controls=[];
      if(expect.forecasts.length)for(const [j,table]of alternative.entries()){
        const r=table.get(i),index=candidate(events,i,j?'repeat':'precedence');
        if(!r||r.credit||index==null||action(events[index])===action(x)||
            controls.some(y=>action(events[y.index])===action(events[index])))continue;
        controls.push({index,...memory.verify(expect,view(r.frame,x.w,scale),true)});
      }
      const e=events[i+1];
      const step=memory.observe(view(e.frame,e.w,scale),i+1,expect,true);
      if(step.offered||step.broad)rows.push({i,step,controls});
    }
    return {rows,proof:digest(rows)};
  });
  return {source:m.hash,probes:[source.proof,other.proof],views};
}
export function score(dict,k){
  const byGame={};
  const sum=rows=>{
    const h={n:0,gain:0,loss:0,ahead:0,behind:0};
    for(const x of rows){
      for(const key of ['offered','seen','same','usual','adjacent','preferred','local','stable','kept','restored','recovered'])h[key]=(h[key]??0)+x[key];
      if(x.seen)h.n++;
      if(x.same>x.usual)h.gain++;
      if(x.same<x.usual)h.loss++;
      if(x.same>x.adjacent)h.ahead++;
      if(x.same<x.adjacent)h.behind++;
    }
    return h;
  };
  const count=g=>{
    const step=g.map(x=>x.step),alternatives=g.flatMap(x=>x.controls);
    const assess=a=>({all:sum(a),active:sum(a.filter(x=>x.active)),trusted:sum(a.filter(x=>x.trust))});
    return {step:assess(step),other:assess(alternatives)};
  };
  const flat=[];
  for(const [code,d]of Object.entries(dict)){
    const a=d.views[k].rows;
    byGame[code]=count(a);
    flat.push(...a);
  }
  return {byGame,total:count(flat)};
}
import {induce,checkTree} from '../../src/gsa/factors/induction.mjs';
function recordsOf(source){
  const bag=new Map();let n=0;
  for(const {step}of source.rows){
    for(const {masks,truth,n:count}of step.counts){
      if(masks.length===1||truth<0)continue;
      for(const [j,mask]of masks.entries()){
        if(!bag.has(mask))bag.set(mask,{mask,pos:0,neg:0});
        const item=bag.get(mask);
        if(j===truth)item.pos+=count;
        else item.neg+=count/(masks.length-1);
      }
      n+=count;
    }
  }
  return [...bag.values()].map(({mask,pos,neg})=>({mask,pos:pos/n,neg:neg/n})).sort((a,b)=>a.mask-b.mask);
}
export function assess(view,tree){
  function trial(items){
    const h={seen:0,old:0,prior:0,spatial:0,local:0,learned:0,possible:0,improved:0,worse:0,windows:0,
      changes:0,ahead:0,behind:0};
    for(const row of items){
      if(!row.seen)continue;
      let hits=0,seen=0,old=0;
      for(const {masks,truth,n} of row.counts){
        seen+=n;
        const best=choose(masks.map(mask=>({mask})),tree);
        const guess=masks.indexOf(best.mask);
        if(truth===0)old+=n;
        if(guess!==0)h.changes+=n;
        if(truth<0)continue;
        h.possible+=n;
        if(guess===truth)hits+=n;
        if(guess===truth&&truth!==0)h.improved+=n;
        if(guess!==truth&&truth===0)h.worse+=n;
      }
      assert.equal(seen,row.seen);
      assert.equal(old,row.same);
      h.learned+=hits;
      h.seen+=seen;h.windows++;
      h.spatial+=row.adjacent;h.old+=old;h.local+=row.preferred;h.prior+=row.usual;
      if(hits>old)h.ahead++;
      if(hits<old)h.behind++;
    }
    assert.equal(h.learned-h.old,h.improved-h.worse);
    return h;
  }
  return {step:trial(view.rows.map(t=>t.step)),other:trial(view.rows.flatMap(t=>t.controls))};
}
export function study(records,settings={}){
  const parent=read(evidence+'U83-analogy.json.gz');
  const samples=Object.fromEntries(Object.entries(records).map(([c,r])=>[c,recordsOf(r.views[0])]));
  const folds=parent.folds.map(({test,donors})=>{
    assert(!test.some(c=>donors.includes(c)));
    const cases=donors.map(c=>samples[c]).filter(items=>items.length);
    const tree=checkTree(induce(cases,{vocabulary:predicates,...settings}),predicates);
    const scores=Object.fromEntries(test.filter(k=>records[k]).map(k=>[k,records[k].views.map(t=>assess(t,tree))]));
    return {test,donors,tree,scores,hash:digest(tree)};
  });
  const scores=Object.assign({},...folds.map(v=>v.scores));
  const views=Object.values(scores)[0].map((_,j)=>{
    const row=source=>{
      const usable=Object.entries(scores).map(([c,r])=>({c,...r[j][source]})).filter(t=>t.seen);
      const first=usable[0];
      const detail=Object.fromEntries(Object.keys(first).filter(t=>t!=='c').map(k=>[k,usable.reduce((n,t)=>n+t[k],0)]));
      const against={};
      for(const k of ['old','prior','spatial','local']){
        const better=usable.filter(t=>t.learned>t[k]).map(t=>t.c);
        const worse=usable.filter(t=>t.learned<t[k]).map(t=>t.c);
        const mean=usable.reduce((n,t)=>n+(t.learned-t[k])/t.seen,0)/usable.length;
        against[k]={better,worse,mean};
      }
      return {...detail,eligible:usable.length,against};
    };
    return {actual:row('step'),alternatives:row('other')};
  });
  return {parent:digest(parent),folds,views};
}
export function qualify(records){
  assert.deepEqual(Object.keys(records).sort(),mentors.map(m=>m.code).sort());
  for(const m of mentors){
    const {source,probes,views}=records[m.code];
    assert.equal(source,m.hash);assert.equal(probes.length,2);assert.equal(views.length,3);
    assert.equal(views[0].proof,views[1].proof);
    for(const [index,v]of views.entries()){
      assert.equal(v.proof,digest(v.rows));
      assert.equal(v.rows.length,views[0].rows.length);
      let last=-1;
      for(const [j,r]of v.rows.entries()){
        const previous=views[0].rows[j];
        assert(r.i>last&&r.i===previous.i);
        last=r.i;
        assert.equal(m.steps[r.i].level,m.steps[r.i+1].level);
        assert.deepEqual(r.controls.map(x=>x.index),previous.controls.map(x=>x.index));
        for(const x of r.controls)assert.equal(Math.abs(x.index-r.i),1);
        const baseline=[previous.step,...previous.controls];
        for(const [d,x] of [r.step,...r.controls].entries()){
          for(const k of ['offered','seen','same','usual','stable','restored','recovered','kept']){
            assert.equal(x[k],(index===2?4:1)*baseline[d][k]);
          }
          assert(x.seen<=x.offered&&x.adjacent<=x.seen&&x.preferred<=x.seen);
          for(const {truth,masks,n}of x.counts){
            assert(n>0&&Number.isInteger(n)&&Number.isInteger(truth));
            assert(truth>=-1&&truth<masks.length&&masks.length>=1&&masks.length<=3);
            assert(masks.every(t=>Number.isInteger(t)&&t>=0&&t<2**predicates.length));
          }
        }
      }
    }
  }
  const values=[0,1,2].map(k=>score(records,k));
  return {records,values,...study(records)};
}
const artifact=evidence+'U98-surfaces.json.gz';
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,file]=process.argv.slice(2);
  const archived=dir==='--show'?read(file??artifact):null;
  const records=archived?.records??(dir==='--assemble'?read(file).records:
    Object.fromEntries(mentors.map(m=>[m.code,collect(dir,m)])));
  const result=qualify(records);
  if(archived)assert.deepEqual(result,archived);
  else save(artifact,result);
  for(const r of result.views){
    for(const [k,a] of Object.entries(r)){
      const {seen,prior,spatial,old,local,learned,possible,eligible,improved,worse}=a;
      console.log(k,{eligible,seen,prior,spatial,old,local,learned,possible,improved,worse});
    }
  }
}
