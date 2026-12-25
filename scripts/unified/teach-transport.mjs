// Compare models of change *on their next use*. Claims from a possibly
// false permutation remain in the denominator even when the next display
// refutes the very possibility of a shared bijection.
import {mentors,recordAt,decode} from './distill-records.mjs';
import {digest,evidence,read,save,sum} from './harness.mjs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {cells,readSites,study,geometry,measures,preferred,checkTransport} from '../../src/gsa/factors/permutation.mjs';

export function collect(folder,m){
  const {events}=recordAt(folder,m);
  let frames,first=0;
  const programs=[];
  for(const [i,x]of events.entries()){
    const s=scan(decode(x.frame,x.w));
    if(!frames){
      first=i;
      frames=cells(s).map(g=>({g,old:readSites(g,s),table:new Map(),journal:[]}));
    }else for(const f of frames){
      const current=readSites(f.g,s),t=events[i-1];
      if(current&&f.old&&typeof t.d==='number'){
        const op=t.xy?t.xy.join():t.d;
        const info=study(f.table,op,f.plane??=geometry(f.g.points),f.old,current);
        if(info.predicted.length||info.change)f.journal.push({i:i-1,...info});
      }
      f.old=current;
    }
    if(x.credit){
      for(const f of frames)if(f.journal.some(t=>t.change&&t.possible)){
        programs.push({first,n:f.g.points.length,rows:f.journal});
      }
      frames=undefined;
    }
  }
  return {hash:m.hash,proof:digest(programs),programs};
}
export const tests=r=>r?.programs.flatMap(t=>t.rows.filter(a=>a.predicted.length).map(a=>({...a,n:t.n})))??[];
function success(t,k){
  const m=t.predicted.filter(z=>z.because.includes(k));
  assert.equal(m.length,1);
  return Number(!m[0].wrong);
}
// Equal mass per source. Only compare forecasts when at least two
// distinct permutations fit the past.
export function fit(records){
  return read(evidence+'U83-analogy.json.gz').folds.map(({donors:train,test})=>{
    const eligible=train.map(code=>({code,rows:tests(records[code]).filter(t=>t.predicted.length>1)}))
      .filter(t=>t.rows.length);
    const donors=eligible.map(t=>t.code);
    assert(!donors.some(c=>test.includes(c)));
    const transport=checkTransport(measures.map(k=>{
      const wins=sum(eligible,({rows})=>sum(rows,t=>success(t,k))/rows.length);
      return Math.round(1000*(wins+.5)/(donors.length+1));
    }));
    const models={transport};
    return {donors,test,models,hash:digest(models)};
  });
}
export function score(rows,lesson){
  const out={n:rows.length,refuted:sum(rows,t=>Number(t.refuted)),ambiguous:sum(rows,t=>Number(t.predicted.length>1)),
    stable:sum(rows,t=>Number(!t.change))};
  for(const k of [...measures,'uniform','pooled','learned']){
    let hits=0,wrong=0;
    for(const t of rows){
      const all=measures.includes(k)?t.predicted.filter(z=>z.because.includes(k)):
        preferred(t.predicted,k==='uniform'?undefined:lesson,k==='pooled');
      hits+=sum(all,x=>Number(!x.wrong))/all.length;
      wrong+=sum(all,x=>x.wrong)/all.length;
    }
    out[k]={hits,wrong};
  }
  return out;
}
export function report(records,folds){
  const byWorld={};
  for(const f of folds)for(const code of f.test){
    const rows=tests(records[code]);
    if(rows.length)byWorld[code]=score(rows,f.models.transport);
  }
  const a=Object.values(byWorld),totals={};
  for(const k of ['n','refuted','ambiguous','stable'])totals[k]=sum(a,t=>t[k]);
  for(const k of [...measures,'uniform','pooled','learned'])totals[k]={
    hits:sum(a,t=>t[k].hits),wrong:sum(a,t=>t[k].wrong),
    macro:sum(a,t=>t[k].hits/t.n)/a.length};
  return {byWorld,totals};
}
const proof=evidence+'U109-estimates.json.gz',packet=evidence+'U109-selection.json.gz';
let archive;
export function transportFor(code){
  archive??=read(packet);
  const held=archive.folds.filter(t=>t.test.includes(code));
  assert.equal(held.length,1);
  const [f]=held;
  assert(!f.donors.includes(code));
  assert.equal(digest(f.models),f.hash);
  return checkTransport(f.models.transport);
}
export function verify(study){
  const {records,folds,results}=study;
  assert.equal(digest(records),study.proof);
  for(const m of mentors){
    const a=records[m.code];
    assert.equal(a.hash,m.hash);
    assert.equal(digest(a.programs),a.proof);
    for(const p of a.programs){
      assert(p.n>=3&&p.n<=144);
      for(const [j,t]of p.rows.entries()){
        assert(t.i>=p.first&&t.i<m.steps.length&&(!j||p.rows[j-1].i<t.i));
        if(!t.predicted.length)continue;
        assert.deepEqual(t.predicted.flatMap(u=>u.because).sort(),measures.slice().sort());
        for(const v of t.predicted)assert(Number.isInteger(v.wrong)&&v.wrong>=0&&v.wrong<=p.n);
      }
    }
  }
  assert.deepEqual(fit(records),folds);assert.deepEqual(report(records,folds),results);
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
  console.log(study.results.totals);
  for(const [k,v]of Object.entries(study.results.byWorld))console.log(k,v.n,v.refuted,v.learned,v.uniform);
}
