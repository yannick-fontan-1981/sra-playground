// Test three assumptions about deferred actions on recorded public
// prefixes. These are descriptive statistics, not autonomous decisions.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mentors} from './distill-records.mjs';
import {read,save,digest,evidence,sum} from './harness.mjs';
import {verify as quantities} from './teach-quantities.mjs';
import {verify as refills} from './teach-refills.mjs';

export function repeats(steps,rows){
  const groups=new Map();
  for(const {i,j,role,past,changed} of rows){
    if(i!==j||!changed)continue;
    assert(past<i);
    const id=i+'/'+role;
    if(!groups.has(id))groups.set(id,{i,role,past:new Set()});
    groups.get(id).past.add(past);
  }
  const entries=[...groups.values()].map(t=>({...t,past:[...t.past]}));
  let run=0;
  const end=steps.map((t,i)=>{
    if(!i||steps[i-1].level!==t.level||typeof steps[i-1].action!=='number')run++;
    return run;
  });
  return entries.map(({i,role,past})=>{
    const next=entries.find(t=>t.i>i&&end[t.i]===end[i]&&t.role===role&&t.past.includes(i));
    return {i,role,past,...next&&{next:next.i}};
  });
}

export function associations(rows){
  const result=[];
  for(const {i,actions}of rows){
    const [chosen,...alternatives]=actions;
    assert.equal(chosen.index,i);
    for(const [j,label]of chosen.labels.entries())if(label&4){
      const others=alternatives.map(t=>{
        assert.equal(t.labels.length,chosen.labels.length);
        return {index:t.index,also:!!(t.labels[j]&4)};
      });
      result.push({i,pair:j,others});
    }
  }
  return result;
}
function limits(q,sites){
  const observations=new Map(sites.rows.map(t=>[t.i,t]));
  const out=[];
  for(const t of q.rows){
    if(t.remaining!==1||t.variety<2||t.tests<2)continue;
    const site=observations.get(t.ref);
    assert(site);
    out.push({i:t.ref,capacity:t.capacity,value:t.actual,similar:site.chosen.same,
      alternatives:t.alternatives.map(a=>a.actual??null)});
  }
  return out;
}
const count=(rows,key)=>new Set(rows.map(t=>t[key])).size;
export function summary(records){
  const list=key=>records.flatMap(({code,[key]:items})=>items.map(t=>({...t,code})));
  const pairs=list('matches'),checks=pairs.filter(t=>t.others.length);
  const all=list('events'),again=all.filter(t=>t.next!=null);
  const edge=list('edge'),rises=edge.filter(t=>t.value>1);
  return {games:records.length,levels:sum(records,r=>r.levels),
    matches:{pairs:pairs.length,games:count(pairs,'code'),controls:checks.length,
      same:checks.filter(t=>t.others.some(v=>v.also)).length,alternatives:sum(checks,t=>t.others.length)},
    events:{count:all.length,games:count(all,'code'),again:again.length,
      repeated:count(again,'code'),direct:again.filter(t=>t.next===t.i+1).length,
      separated:again.filter(t=>t.next>t.i+1).length,delayed:count(again.filter(t=>t.next>t.i+1),'code')},
    edge:{count:edge.length,games:count(edge,'code'),higher:rises.length,
      zero:edge.filter(t=>t.value===0).length,unknown:edge.filter(t=>t.value==null).length,
      similar:rises.filter(t=>t.similar).length,
      isolated:rises.filter(t=>t.similar&&t.alternatives.length&&t.alternatives.every(v=>v===0)).length}};
}
export function study(){
  const old=read(evidence+'U91-relations.json.gz'),signals=read(evidence+'U95-activation.json.gz');
  const gauge=read(evidence+'U92-quantities.json.gz'),material=read(evidence+'U93-refills.json.gz');
  quantities(gauge);refills(material);
  const records=mentors.map(({code,hash,levels,steps})=>{
    const a=old.records[code],b=signals.images[0][code],q=gauge.records[code][0],sites=material.records[code];
    assert.equal(a.hash,hash);assert.equal(b.hash,hash);
    assert.equal(digest(steps),hash);
    assert.equal(a.proof,digest(a.rows));
    assert.equal(b.proof,digest({rows:b.rows,samples:b.samples}));
    assert.deepEqual(a.controls,b.controls);
    assert.equal(sites.source,q.proof);
    return {code,hash,levels,parents:[a.proof,b.proof,q.proof,sites.proof],
      matches:associations(a.rows),events:repeats(steps,b.rows),edge:limits(q,sites)};
  });
  return {records,hash:digest(records),summary:summary(records)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [path,mode]=process.argv.slice(2);
  const data=study();
  if(mode==='--show')assert.deepEqual(read(path),JSON.parse(JSON.stringify(data)));
  else save(path,data);
  console.log(data.summary);
}
