// Observations are extracted from the teachers' verified public film.
// Only predicates over support and fit are sent to the learner.
import {recordAt,decode,mentors} from './distill-records.mjs';
import {scan,by} from '../../src/gsa/factors/scene.mjs';
import {layouts} from '../../src/gsa/factors/lattice.mjs';
import {digest,evidence,save,read,sum} from './harness.mjs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';

function normalize(xs,numeric){
  if(!numeric){
    const classes=new Map();
    return xs.map(v=>{
      if(!classes.has(v))classes.set(v,classes.size);
      return classes.get(v);
    });
  }
  // Differences and reflections do not depend on origin or sign.
  const zero=xs[0],first=xs.find(v=>v!==zero);
  const div=first===undefined?1:first-zero;
  return xs.map(v=>Math.sign(div)*(v-zero));
}
function ranges(events,j){
  const rows=[];
  for(let i=j;i>=0&&rows.length<7;i--){
    if(events[i].credit||typeof events[i].d!=='number')break;
    rows.unshift(events[i]);
  }
  return rows;
}
function footprint(x){
  const props=new Map();
  for(let k=0;k<x.frame.length;k++){
    const c=x.frame[k],i=k%x.w,j=Math.floor(k/x.w);
    if(!props.has(c))props.set(c,[0,i,j,i,j]);
    const r=props.get(c);
    r[0]++;r[1]=Math.min(r[1],i);r[2]=Math.min(r[2],j);
    r[3]=Math.max(r[3],i);r[4]=Math.max(r[4],j);
  }
  return props;
}
function temporal(window,next,add){
  if(window.length<3)return;
  const frames=[...window,next],last=window.at(-1);
  const repeated=window.every(x=>x.d===last.d&&String(x.xy)===String(last.xy));
  const emit=(xs,numeric=false)=>add(xs,numeric,false,repeated);
  const start=window[0].frame;
  for(let i=0;i<start.length;i++){
    if(!window.some(x=>x.frame[i]!==start[i]))continue;
    emit(frames.map(t=>t.frame[i]));
  }
  const bounds=frames.map(x=>x.measure);
  for(const c of bounds[0].keys()){
    emit(bounds.map(t=>t.get(c)?.[0]??0),true);
    if(bounds.slice(0,-1).some(t=>!t.has(c)))continue;
    for(const i of [1,2]){
      const xs=bounds.map(t=>t.has(c)?t.get(c)[i]+t.get(c)[i+2]:null);
      emit(xs,true);
    }
  }
}
function spatial(x,add){
  const s=scan(decode(x.frame,x.w));
  for(const grid of layouts(s))for(const axis of [0,1]){
    for(const group of by(grid.cells,t=>t.p[1-axis]).values()){
      group.sort((a,b)=>a.p[axis]-b.p[axis]);
      let rows=[];
      const flush=()=>{
        if(rows.length<4)return;
        for(const terms of [rows,rows.slice().reverse()]){
          for(let j=3;j<terms.length;j++){
            const part=terms.slice(Math.max(0,j-6),j+1);
            add(part.map(t=>t.base),false,true);
            add(part.map(t=>t.pattern),false,true);
            add(part.map(t=>t.inks.join()),false,true);
            add(part.map(t=>t.t.area),true,true);
          }
        }
      };
      for(const t of group){
        if(rows.length&&rows.at(-1).p[axis]+1!==t.p[axis]){flush();rows=[]}
        rows.push(t);
      }
      flush();
    }
  }
}
export function collect(dir,m){
  const {events}=recordAt(dir,m),samples=new Map();
  for(const x of events)x.measure=footprint(x);
  for(const [i,x] of events.entries()){
    const add=(xs,numeric,spatial,repeated=false)=>{
      if(new Set(xs.slice(0,-1)).size<2)return;
      const absent=xs.at(-1)==null;
      const values=normalize(absent?xs.slice(0,-1):xs,numeric);
      if(absent)values.push(null);
      const index=Number(numeric)+2*Number(spatial)+4*Number(repeated);
      const key=index+'|'+values.join();
      if(!samples.has(key))samples.set(key,{i,numeric,spatial,repeated,values,count:0});
      samples.get(key).count++;
    };
    if(!i||events[i-1].credit)spatial(x,add);
    if(!x.credit&&i+1<events.length)temporal(ranges(events,i),events[i+1],add);
  }
  const series=[...samples.values()];
  const record={series,hash:m.hash,proof:digest(series)};
  return record;
}
import {forecasts,predicates,validateSequence} from '../../src/gsa/factors/credence.mjs';
import {induce,predict} from '../../src/gsa/factors/induction.mjs';
const file=evidence+'U106-series.json.gz',packet=evidence+'U106-credence.json.gz';
export function lessons(series){
  const bins=new Map();
  for(const t of series){
    const gap=t.values.length-1,answers=forecasts(t.values,gap,t);
    if(!answers.length)continue;
    for(const proof of answers){
      if(!bins.has(proof.mask))bins.set(proof.mask,{mask:proof.mask,pos:0,neg:0,seen:0,hit:0});
      const b=bins.get(proof.mask),ok=proof.wanted===t.values[gap];
      b[ok?'pos':'neg']+=1/answers.length;
      b.seen+=t.count/answers.length;b.hit+=ok?t.count/answers.length:0;
    }
  }
  return [...bins.values()].sort((a,b)=>a.mask-b.mask);
}
function balance(samples){
  // Equal weight per world. A blinking surface cannot provide
  // thousands of independent demonstrations of the same relation.
  const total=sum(samples,t=>t.pos+t.neg);
  return samples.map(t=>({mask:t.mask,pos:t.pos/total,neg:t.neg/total}));
}
const prior=()=>read(evidence+'U83-analogy.json.gz').folds;
export function fit(records,folds=prior()){
  return folds.map(({test,donors})=>{
    assert(!donors.some(c=>test.includes(c)));
    const samples=donors.map(c=>balance(records[c].samples)).filter(l=>l.length);
    const tree=validateSequence(induce(samples,{vocabulary:predicates,depth:5,sources:3,penalty:.0008}));
    const models={credence:tree};
    return {test,donors,models,hash:digest(models)};
  });
}
export function measure(records,folds){
  const report={};
  for(const [name,include]of Object.entries({
    all:()=>true,spatial:k=>k&1,temporal:k=>!(k&1),repeated:k=>k&2
  })){
    const groups=[];
    let worlds=0;
    for(const [code,{samples}]of Object.entries(records)){
      const fr=folds.filter(f=>f.test.includes(code));
      assert.equal(fr.length,1);
      const [{models:{credence:tree},donors}]=fr;
      assert(!donors.includes(code));
      const known=samples.filter(x=>include(x.mask));
      if(!known.length)continue;
      worlds++;
      const helpers=donors.flatMap(c=>balance(records[c].samples)).filter(x=>include(x.mask));
      const base=sum(helpers,t=>t.pos)/sum(helpers,t=>t.pos+t.neg);
      const tally=sum(known,t=>t.pos+t.neg),mse=p=>sum(known,t=>t.pos*(1-p(t))**2+t.neg*p(t)**2)/tally;
      const error=mse(t=>predict(tree,t.mask,undefined,predicates));
      const prior=mse(()=>base);
      groups.push({code,tally,hit:sum(known,t=>t.pos),error,prior});
    }
    const n=sum(groups,t=>t.tally);
    const macro=f=>sum(groups,f)/worlds;
    report[name]={worlds,n:Math.round(n),accuracy:sum(groups,t=>t.hit)/n,
      prior:sum(groups,t=>t.prior*t.tally)/n,error:sum(groups,t=>t.error*t.tally)/n,
      macroPrior:macro(t=>t.prior),macro:macro(t=>t.error),
      improved:groups.filter(t=>t.error<t.prior).length,regressed:groups.filter(t=>t.error>t.prior).length};
  }
  return report;
}
// Record also the original frequencies, before collapsing repeated
// observations. Never count painted pixels as independent teachers.
export function transfer(records,folds){
  const out={};
  const frequency=s=>s.map(t=>({...t,pos:t.hit,neg:t.seen-t.hit}));
  for(const [name,train,test] of [
    ['timeToSpace',t=>!(t.mask&1),t=>t.mask&1],
    ['spaceToTime',t=>t.mask&1,t=>!(t.mask&1)],
    ['all',()=>true,()=>true]
  ]){
    const rows=[];
    for(const fold of folds){
      const donors=fold.donors.map(c=>records[c].samples.filter(train)).filter(list=>list.length);
      const tree=name==='all'?fold.models.credence:validateSequence(induce(donors.map(balance),{vocabulary:predicates,depth:5,sources:3,penalty:.0008}));
      const source=donors.map(balance).flat();
      const rate=sum(source,t=>t.pos)/sum(source,t=>t.pos+t.neg);
      for(const c of fold.test){
        const samples=records[c]?.samples.filter(test);
        if(!samples?.length)continue;
        const assess=s=>{
          const n=sum(s,t=>t.pos+t.neg),score=p=>sum(s,t=>t.pos*(1-p(t))**2+t.neg*p(t)**2)/n;
          const base=score(()=>rate),error=score(t=>predict(tree,t.mask,undefined,predicates));
          return {n,base,error};
        };
        rows.push({c,donors:donors.length,series:assess(samples),events:assess(frequency(samples))});
      }
    }
    function aggregate(key){
      const values=rows.map(t=>t[key]),n=sum(values,t=>t.n);
      return {worlds:values.length,n:Math.round(n),prior:sum(values,t=>t.base*t.n)/n,error:sum(values,t=>t.error*t.n)/n,
        macroPrior:sum(values,t=>t.base)/values.length,macro:sum(values,t=>t.error)/values.length,
        improved:values.filter(t=>t.base>t.error).length,regressed:values.filter(t=>t.base<t.error).length};
    }
    out[name]={series:aggregate('series'),events:aggregate('events'),rows};
  }
  return out;
}
let loaded;
export function credenceFor(code){
  loaded??=read(packet);
  const held=loaded.folds.filter(t=>t.test.includes(code));
  assert.equal(held.length,1);
  const [f]=held;
  assert(!f.donors.includes(code));
  assert.equal(digest(f.models),f.hash);
  return validateSequence(f.models.credence);
}
export function verify(study){
  const {records,folds,report}=study;
  assert.equal(study.proof,digest(records));
  for(const m of mentors){
    const r=records[m.code];
    assert.equal(r.hash,m.hash);assert.equal(r.proof,digest(r.series));
    assert.deepEqual(lessons(r.series),r.samples);
    for(const s of r.series){
      assert(Number.isSafeInteger(s.i)&&s.i>=0&&s.i<m.steps.length);
      assert(s.values.length>=4&&s.values.length<=8);
      assert(s.values.every(x=>Number.isSafeInteger(x)||x==null));
      assert(s.count>0&&Number.isSafeInteger(s.count));
    }
  }
  assert.deepEqual(fit(records),folds);
  assert.deepEqual(measure(records,folds),report);
  assert.deepEqual(transfer(records,folds),study.transfer);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir]=process.argv.slice(2),show=dir==='--show';
  let study;
  if(show)study=read(file);
  else{
    const records={};
    for(const m of mentors){
      const r=collect(dir,m);
      records[m.code]={...r,samples:lessons(r.series)};
    }
    const folds=fit(records);
    study={records,proof:digest(records),folds,transfer:transfer(records,folds),report:measure(records,folds)};
  }
  verify(study);
  if(!show){save(file,study);save(packet,{folds:study.folds})}
  assert.deepEqual(read(packet),{folds:study.folds});
  console.log(study.report);
  for(const [name,{series,events}]of Object.entries(study.transfer))console.log(name,series,events);
}
