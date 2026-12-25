import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {readProbes} from './precedence-probes.mjs';
import {mentors,decode} from './distill-records.mjs';
import {digest,read,save,evidence} from './harness.mjs';
import {Quantity} from '../../src/gsa/factors/quantity.mjs';
import {editWitness} from '../../src/gsa/factors/changes.mjs';
import {command,central} from './restoration-probes.mjs';
const raster=rows=>({rows,h:rows.length,w:rows[0].length,inks:new Set(rows.flat())});
export function measure(dir,m,scale=0){
  const r=readProbes(dir,m),p=readProbes(dir,m,'repeat'),{events}=r.source;
  const trials=[r,p].map(t=>new Map(t.rows.map(y=>[y.index,y])));
  const quantity=new Quantity(),rows=[];
  const scene=x=>{
    let rows=decode(x.frame,x.w);
    if(scale){
      const [w,h]=[x.w,rows.length],a=rows;
      rows=Array.from({length:w*scale},(_,j)=>Array.from({length:h*scale},(_,k)=>15-a[h-1-Math.floor(k/scale)][Math.floor(j/scale)]));
    }
    return raster(rows);
  };
  let s;
  for(const [i,x] of events.entries()){
    if(x.credit||!Number.isInteger(x.d)){quantity.clear();s=undefined;continue}
    s??=scene(x);
    const n=scene(events[i+1]),edits=editWitness(s,n);
    const alternatives=[];
    if(quantity.current){
      const seen=new Set([JSON.stringify(command(x))]);
      for(const [j,t] of trials.entries()){
        const y=t.get(i);
        if(!y||y.credit)continue;
        const index=i+(j?-1:1),token=JSON.stringify(command(events[index]));
        if(seen.has(token))continue;
        seen.add(token);
        const actual=quantity.read(scene({frame:y.frame,w:x.w}));
        alternatives.push({index,actual,interior:central(x.frame,y.frame,x.w)});
      }
    }
    const prior=quantity.observe({old:s,next:n,edits,command:command(x)},i);
    if(prior)rows.push({...prior,alternativesCount:prior.alternatives,alternatives});
    s=n;
  }
  return {hash:m.hash,controls:[r.proof,p.proof],rows,proof:digest(rows)};
}
function measured(samples){
  const frames=samples.length,actual=samples.filter(t=>t.actual!=null);
  return {frames,known:actual.length,matched:actual.filter(t=>t.actual===t.predicted).length,
    disagree:actual.filter(t=>t.actual!==t.predicted).length,filled:actual.filter(t=>t.actual>t.remaining).length};
}
export function summary(records){
  const groups=Object.values(records);
  const native=groups.flatMap(t=>t[0].rows);
  const controls=native.flatMap(x=>x.alternatives.map(c=>({...x,actual:c.actual,interior:c.interior})));
  const trials=native.filter(t=>t.alternatives.some(a=>a.actual!=null));
  const paired=trials.filter(t=>t.actual!=null&&t.alternatives.every(a=>a.actual!=null));
  const joint=paired.filter(t=>t.alternatives.every(a=>a.actual===t.actual));
  const actual=paired.filter(t=>t.actual>t.remaining);
  const exclusive=actual.filter(t=>t.alternatives.every(a=>a.actual===t.predicted));
  const robust=t=>t.variety>=2&&t.tests>=2;
  return {games:groups.filter(t=>t[0].rows.length).length,observed:measured(native),robust:measured(native.filter(robust)),
    alternatives:measured(controls),inactive:measured(controls.filter(x=>!x.interior)),
    checked:measured(controls.filter(robust)),both:paired.length,common:joint.length,
    forced:joint.filter(t=>t.hit).length,recovered:actual.length,exclusive:exclusive.length,
    worlds:new Set(groups.flatMap((g,i)=>g[0].rows.some(t=>exclusive.includes(t))?[i]:[])).size,
    changes:[1,2].map(a=>{
      let count=0,overlap=0,same=0,actions=0,follow=0;
      for(const group of groups){
        const source=new Map(group[0].rows.map(t=>[t.ref,t]));
        for(const row of group[a].rows){
          count++;
          const r=source.get(row.ref);
          if(!r)continue;
          overlap++;
          if(['actual','capacity','remaining','predicted'].every(k=>r[k]===row[k]))same++;
          for(const x of row.alternatives){
            const prior=r.alternatives.find(t=>t.index===x.index);
            if(prior){actions++;follow+=Number(x.actual===prior.actual&&r.predicted===row.predicted)}
          }
        }
      }
      return {count,overlap,same,actions,follow};
    })};
}
const source=evidence+'U92-quantities.json.gz';
export function verify(result){
  const {records}=result;
  const archive=read(evidence+'U89-passages.json.gz').images[0];
  assert.equal(Object.keys(records).length,mentors.length);
  for(const m of mentors){
    const views=records[m.code];
    assert.equal(views.length,3);
    for(const [j,entry] of views.entries()){
      assert.equal(entry.hash,m.hash);
      assert.deepEqual(entry.controls,archive[m.code].controls);
      assert.equal(entry.proof,digest(entry.rows));
      let index=-1;
      for(const r of entry.rows){
        const {ref,capacity,remaining,actual,predicted,seen,alternatives,alternativesCount}=r;
        assert(ref>index&&Number.isInteger(m.steps[ref].action));
        index=ref;
        assert(Number.isInteger(capacity)&&capacity>=4&&remaining>0&&seen>=0);
        assert.equal(capacity-remaining,seen);
        assert.equal(predicted,remaining-1);
        const valid=x=>x==null||Number.isInteger(x)&&x>=0&&x<=capacity;
        assert(valid(actual));
        assert.equal(actual==null?null:actual===predicted,r.hit);
        assert.equal(r.filled,actual!=null&&actual>remaining);
        assert.notEqual(!!r.d[0],!!r.d[1]);
        assert(r.size>0&&alternativesCount>=1&&r.tests>=0);
        assert(new Set(alternatives.map(t=>t.index)).size===alternatives.length);
        for(const v of alternatives){
          assert(valid(v.actual));
          assert(Math.abs(v.index-ref)===1);
          assert.equal(m.steps[v.index].level,m.steps[ref].level);
        }
      }
    }
  }
  assert.deepEqual(result.summary,summary(records));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,path]=process.argv.slice(2);
  let result;
  if(dir==='--show')result=read(path??source);
  else{
    const records=dir==='--assemble'?read(path):Object.fromEntries(mentors.map(m=>
      [m.code,[0,1,2].map(scale=>measure(dir,m,scale))]));
    result={records,summary:summary(records)};
  }
  verify(result);
  if(dir!=='--show')save(source,result);
  console.dir(result.summary,{depth:4});
}
