// Public development worlds only. Preserve both directions, including
// the one that did not appear in the reference trajectory.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {evidence,read,digest,save,sum} from './harness.mjs';
import {fitCircumstances,estimate} from '../../src/gsa/factors/learn-circumstances.mjs';
import {carriedEdits} from '../../src/gsa/factors/carried-edits.mjs';
import {exclusions} from './partition.mjs';

const views=['same','structure','all'];
function restrict(facts,mode){
  return mode==='all'?facts:facts.filter(k=>k.startsWith(mode+'/'));
}
function record(x,a,b,ab,ba,old){
  const {left,right}=carriedEdits(x,a,b);
  const check=carriedEdits(x,b,a);
  assert.deepEqual(left,check.right);assert.deepEqual(right,check.left);
  const positions=new Set(),labels=[];
  let constant=0;
  for(const [side,edits,y,z]of [[0,left,ab,ba],[1,right,ba,ab]])for(const {i,j,edit,facts,constant:fixed}of edits){
    positions.add([i,j].join());
    const correct=edit===y[j][i]&&y[j][i]!==z[j][i]&&edit!==x[j][i];
    if(fixed){assert(!correct);constant++;continue}
    labels.push({facts,side,correct});
  }
  assert.equal(positions.size,old.arms.near.size);
  return {constant,labels};
}
export function collect(path){
  const old=read(evidence+'U514c-sites.json.gz'),ref=read(evidence+'U514b-fixtures.json');
  assert.equal(digest(old.records),old.summary.proof);assert.equal(digest(ref.links),old.summary.parents[0]);
  const data=ref.links.map(({code,proof})=>{
    const {frames}=read(join(path,code+'.json.gz'));
    assert.equal(digest(frames),proof);
    const items=old.records.find(t=>t.code===code).items.map(t=>{
      const {i,kind}=t,views=frames.find(t=>t.i===i).views;
      return {i,kind,...record(...views,t)};
    });
    return {code,items};
  });
  const summary={proof:digest(data),parent:old.summary.proof};
  return {summary,data};
}
export function predict(data,p,identities){
  const {sets}=exclusions(identities),out=[],models=[];
  const limit=Math.max(...p.depths);
  const banks=Object.fromEntries(views.map(mode=>[mode,data.map(w=>
    w.items.map(t=>t.labels.map(({facts,correct})=>({facts:restrict(facts,mode),correct}))))]));
  for(const excluded of new Set(sets.values())){
    const subjects=data.filter(t=>excluded.has(t.code));
    if(!subjects.length)continue;
    const indices=data.flatMap((w,j)=>excluded.has(w.code)?[]:[j]);
    const train=indices.map(i=>data[i].code);
    const learners={};
    for(const mode of views){
      const inputs=indices.map(j=>banks[mode][j]);
      const tree=fitCircumstances(inputs,{depth:limit,minimum:p.minSources});
      assert(tree);
      learners[mode]=tree;
    }
    for(const {code,items}of subjects){
      assert(train.every(u=>!sets.get(code).has(u)));
      out.push({code,items:items.map(t=>({...t,labels:t.labels.map(({facts,correct,side})=>{
        const scores={base:learners.all.p};
        for(const mode of views)for(const d of p.depths){
          if(d)scores[mode+d]=estimate(learners[mode],facts,d);
          else assert(Math.abs(learners[mode].p-scores.base)<1e-10);
        }
        return {correct,side,scores};
      })}))});
    }
    models.push({test:subjects.map(t=>t.code),train,learners});
  }
  assert.deepEqual(out.map(t=>t.code).sort(),data.map(t=>t.code).sort());
  return {out,models};
}
export function hits(rows,key,limit){
  if(!rows.length)return 0;
  const ordered=rows.slice().sort((a,b)=>b.scores[key]-a.scores[key]);
  const n=Math.min(limit,rows.length),v=ordered[n-1].scores[key];
  let better=0,hits=0,tied=0,same=0;
  for(const {scores,correct}of ordered){
    if(scores[key]>v+1e-10){better++;hits+=+correct}
    else if(Math.abs(scores[key]-v)<=1e-10){tied++;same+=+correct}
  }
  return hits+same*(n-better)/tied;
}
export function summary(rows,p){
  const groups=rows.flatMap(t=>t.items.map(z=>({...z,code:t.code})));
  const eligible=groups.filter(t=>t.labels.length),a=eligible.flatMap(t=>t.labels);
  const worlds=[...Map.groupBy(eligible,t=>t.code).values()],methods={};
  const mean=(rows,f)=>sum(rows,f)/rows.length;
  for(const key in a[0]?.scores){
    const error=(t,k)=>mean(t.labels,r=>(+r.correct-r.scores[k])**2);
    const loss=(g,k)=>mean(g,t=>error(t,k));
    const deltas=worlds.map(g=>loss(g,'base')-loss(g,key));
    const budget=p.budgets.map(n=>({n,proposed:sum(eligible,t=>Math.min(t.labels.length,n)),
      right:sum(eligible,t=>hits(t.labels,key,n))}));
    const cutoffs=p.cutoffs.map(c=>{
      const offered=eligible.map(t=>t.labels.filter(z=>z.scores[key]>=c)).filter(g=>g.length);
      const chosen=offered.flat();
      return {c,proposed:chosen.length,right:sum(chosen,t=>+t.correct),questions:offered.length,
        success:offered.filter(g=>g.some(t=>t.correct)).length};
    });
    methods[key]={error:mean(worlds,g=>loss(g,key)),pooled:mean(a,r=>(+r.correct-r.scores[key])**2),
      better:deltas.filter(x=>x>1e-10).length,worse:deltas.filter(x=>x< -1e-10).length,
      worst:Math.min(...deltas),best:Math.max(...deltas),budget,cutoffs};
  }
  return {n:groups.length,eligible:eligible.length,worlds:worlds.length,
    constant:sum(groups,t=>t.constant),offered:a.length,correct:sum(a,t=>+t.correct),
    questions:eligible.filter(t=>t.labels.some(z=>z.correct)).length,methods};
}
export function main(path){
  const p=read(evidence+'U517a-protocol.json'),source=evidence+'U517b-conditions.json.gz';
  const material=process.argv.includes('--reuse')?read(source):collect(path);
  assert.equal(digest(material.data),material.summary.proof);
  const {identities}=read(evidence+'U28-bank.json.gz');
  const {out,models}=predict(material.data,p,identities);
  const partial=f=>summary(out.map(w=>({...w,items:w.items.filter(f)})),p);
  const report={protocol:digest(p),parent:material.summary.proof,exclusions:digest(identities),
    proof:digest({out,models}),all:summary(out,p),movement:partial(t=>t.kind==='move.move'),
    other:partial(t=>t.kind!=='move.move'),points:partial(t=>t.kind==='point.point')};
  if(process.argv.includes('--save')){
    save(source,material);
    save(evidence+'U517c-validity.json.gz',{report,out,models});save(evidence+'U517c-validity.json',report);
  }
  const {methods,...detail}=report.all;console.log(JSON.stringify(detail));
  for(const [k,t]of Object.entries(methods))console.log(k,t.error.toFixed(4),t.better,t.worse,
    t.budget.map(q=>q.right.toFixed(1)).join('/'),t.cutoffs.map(q=>q.right+'/'+q.proposed).join(' '));
}
if(import.meta.main)main(process.argv[2]);
