// A site is described before the command. Its label is the public
// change of level, including negative examples under the same controller.
// The next observation can affect a later site, never its own predictors.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {decode,recordAt,mentors} from './distill-records.mjs';
import {move,scan} from '../../src/gsa/factors/scene.mjs';
import {MotionEvents} from '../../src/gsa/factors/couplings.mjs';
import {induce} from '../../src/gsa/factors/induction.mjs';
import {distinctions,checkEntry,faced,rank} from '../../src/gsa/factors/landings.mjs';

export function collect(folder,m){
  const {events}=recordAt(folder,m),rows=[];
  let tracker,s,earlier;
  for(const [i,t]of events.entries()){
    tracker??=new MotionEvents();
    if(move(t.d)){
      s??=scan(decode(t.frame,t.w));
      const x=faced(s,tracker.selected,t,earlier);
      if(x){
        rows.push({i,mask:x.mask,credit:t.credit,...earlier&&{prior:earlier.i}});
        if(t.credit)earlier={...x.lesson,d:tracker.selected.d,tag:tracker.selected.tag,i};
      }
      if(!t.credit){
        const u=events[i+1],n=scan(decode(u.frame,u.w));
        tracker.see(s,n,t,i);
        s=n;
      }
    }else s=undefined;
    if(t.credit){tracker=s=undefined}
  }
  return {hash:m.hash,rows,proof:digest(rows)};
}
// Equal weight per source, then per visible context within a source.
// A hundred crossings of ordinary ground are not a hundred teachers.
function basket(rows,forget){
  const groups=Object.groupBy(rows,t=>t.mask);
  return Object.entries(groups).map(([m,g])=>{
    const n=Object.keys(groups).length,credit=sum(g,t=>+t.credit)/g.length;
    return {mask:forget?(+m&~1):+m,pos:credit/n,neg:(1-credit)/n};
  });
}
export function fit(records){
  return read(evidence+'U83-analogy.json.gz').folds.map(({donors:train,test})=>{
    const donors=train.filter(c=>records[c].rows.length);
    assert(!donors.some(c=>test.includes(c)));
    const tree=forget=>checkEntry(induce(donors.map(c=>basket(records[c].rows,forget)),{
      vocabulary:distinctions,sources:2,penalty:.0001
    }));
    const models={entry:tree(false)},control=tree(true);
    return {donors,test,models,hash:digest(models),control};
  });
}
export function report(records,folds){
  const byWorld={};
  for(const f of folds)for(const c of f.test){
    const list=records[c]?.rows;
    if(!list?.length)continue;
    const r=byWorld[c]={n:list.length,won:sum(list,t=>+t.credit),
      repeated:list.filter(t=>t.mask&1).length,again:list.filter(t=>t.mask&1&&t.credit).length};
    for(const [name,tree]of [['blind',f.control],['entry',f.models.entry]]){
      const forecast=t=>rank(tree,t.mask);
      r[name]={claimed:list.filter(t=>forecast(t)>.5).length,
        hit:list.filter(t=>forecast(t)>.5&&t.credit).length,
        error:sum(list,t=>(forecast(t)-Number(t.credit))**2)};
    }
  }
  const a=Object.values(byWorld),totals={worlds:a.length};
  for(const k of ['n','won','repeated','again'])totals[k]=sum(a,t=>t[k]);
  for(const k of ['blind','entry']){
    const x=totals[k]={};
    for(const metric of ['claimed','hit','error'])x[metric]=sum(a,t=>t[k][metric]);
    x.macro=sum(a,t=>t[k].error/t.n)/a.length;
  }
  return {byWorld,totals};
}
const proof=evidence+'U116-entries.json.gz',packet=evidence+'U116-selection.json.gz';
const deployment=folds=>({folds:folds.map(({control,...rest})=>rest)});
let archive;
export function entryFor(code){
  archive??=read(packet);
  const [f,...other]=archive.folds.filter(t=>t.test.includes(code));
  assert(f&&!other.length&&!f.donors.includes(code));
  assert.equal(digest(f.models),f.hash);
  return checkEntry(f.models.entry);
}
export function verify(study){
  const {records,folds,results}=study;
  assert.equal(digest(records),study.proof);
  assert.deepEqual(Object.keys(records),mentors.map(m=>m.code));
  for(const m of mentors){
    const r=records[m.code];
    assert.equal(r.hash,m.hash);
    assert.equal(digest(r.rows),r.proof);
    let prior;
    for(const [j,t]of r.rows.entries()){
      const step=m.steps[t.i];
      assert(move(step.action));
      assert(!j||t.i>r.rows[j-1].i);
      assert.equal(t.credit,m.steps[t.i+1]?.level!==step.level);
      assert(Number.isInteger(t.mask)&&t.mask>=0&&t.mask<(1<<distinctions.length));
      assert.equal(t.prior,prior);
      if(t.mask&3)assert(prior!=null);
      if(prior!=null)assert(m.steps[prior].level<step.level);
      if(t.credit)prior=t.i;
    }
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
  const actual=deployment(study.folds);
  if(!show){save(proof,study);save(packet,actual)}
  assert.deepEqual(read(packet),actual);
  console.log(study.results.totals);
  for(const r of study.folds)console.log(r.donors.length,r.models.entry.test??'-',r.models.entry.belief);
}
