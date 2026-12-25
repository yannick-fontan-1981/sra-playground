// A teacher supplies public transitions, not an object label. Compare
// two competing references on the same later frame, before fitting a
// preference with equal weight per informative teacher.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mentors,decode,recordAt} from './distill-records.mjs';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {scan,move,unit} from '../../src/gsa/factors/scene.mjs';
import {extract} from '../../src/gsa/factors/tiling.mjs';
import {identify,shapeParts,specificity} from '../../src/gsa/factors/marks.mjs';
import {alternatives,identityFeatures,checkIdentity,reliability} from '../../src/gsa/factors/tracking.mjs';
import {balanced,induce} from '../../src/gsa/factors/induction.mjs';

export function collect(folder,mentor){
  const {events}=recordAt(folder,mentor);
  const rows=[];
  let s;
  for(const [i,t]of events.entries()){
    const next=events[i+1];
    if(t.credit||!move(t.d)){s=undefined;continue}
    s??=scan(decode(t.frame,t.w));
    const n=scan(decode(next.frame,next.w));
    if(!next.credit&&move(next.d)){
      const z=identify(s,n,t)[0];
      const refs=z&&alternatives(z);
      if(refs&&refs.first!==refs.second){
        const {d,b:{x,y}}=z;
        const [a,b]=unit[next.d],u=x+a*d,v=y+b*d;
        const later=events[i+2];
        if(u>=0&&v>=0&&u+d<=later.w&&v+d<=later.h&&x+d<=later.w&&y+d<=later.h){
          const grid=decode(later.frame,later.w);
          const tags=(i,j)=>shapeParts(extract(grid,i,j,d).lines).map(t=>t.tag);
          const now=tags(x,y),advanced=tags(u,v);
          // Staying is a possible response. Seeing a mark at both
          // locations, or at neither, leaves its identity unresolved.
          rows.push({i,d,pair:[refs.first,refs.second].map(p=>[p.n,z.ink.get(p.tone)]),
            response:[refs.first,refs.second].map(p=>Number(advanced.includes(p.tag))-Number(now.includes(p.tag)))});
        }
      }
    }
    s=n;
  }
  return rows;
}
function contrast({response:[a,b]}){
  if(!!a===!!b)return [];
  return [{yes:[Number(!!b)],no:[Number(!!a)]}];
}
export function fit(records){
  const library={};
  for(const [code,rows]of Object.entries(records)){
    const cases=rows.flatMap(contrast);
    if(cases.length)library[code]=balanced(cases);
  }
  return read(evidence+'U83-analogy.json.gz').folds.map(({donors:allowed,test})=>{
    const donors=allowed.filter(c=>library[c]);
    assert(!donors.some(c=>test.includes(c)));
    const identity=checkIdentity(induce(donors.map(c=>library[c]),{
      vocabulary:identityFeatures,depth:1,sources:2
    }));
    const models={identity};
    return {donors,test,models,hash:digest(models)};
  });
}
export function measure(records,folds){
  const byWorld={};
  for(const {test,models:{identity}}of folds){
    const picked=Number(reliability(identity,true)>reliability(identity,false));
    for(const code of test){
      const rows=records[code];
      if(!rows?.length)continue;
      const keep=rows.filter(t=>t.response[0]),learnt=rows.filter(t=>t.response[picked]);
      byWorld[code]={trials:rows.length,before:keep.length,after:learnt.length,
        gained:learnt.filter(t=>!t.response[0]).length,lost:keep.filter(t=>!t.response[picked]).length};
    }
  }
  const list=Object.values(byWorld);
  const totals=Object.fromEntries(Object.keys(list[0]).map(k=>[k,sum(list,t=>t[k])]));
  return {totals,byWorld};
}
export function validate(data){
  const {records,folds}=data;
  assert.equal(digest(mentors),data.mentors);
  assert.equal(digest(records),data.hash);
  assert.deepEqual(Object.keys(records),mentors.map(t=>t.code));
  for(const m of mentors){
    let previous=-1;
    for(const {i,d,pair:[a,b],response}of records[m.code]){
      assert(i>previous&&move(m.steps[i].action)&&move(m.steps[i+1].action));
      assert.equal(m.steps[i].level,m.steps[i+2].level);
      assert(Number.isInteger(d)&&d>=2&&d<=21);
      assert(a[0]>=b[0]&&b[0]>0&&a[0]<=d*d&&a[1]>=a[0]&&b[1]>=b[0]);
      assert(specificity(...a)<specificity(...b));
      assert(response.length===2&&response.every(x=>[-1,0,1].includes(x)));
      previous=i;
    }
  }
  assert.deepEqual(fit(records),folds);
  assert.deepEqual(data.summary,measure(records,folds));
}
const file=evidence+'U120-tracking.json.gz',packet=evidence+'U120-identity.json.gz';
let archive;
export function identityFor(code){
  archive??=read(packet);
  const [f,...others]=archive.folds.filter(t=>t.test.includes(code));
  assert(f&&!others.length&&!f.donors.includes(code));
  assert.equal(digest(f.models),f.hash);
  return checkIdentity(f.models.identity);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir]=process.argv.slice(2);
  let data;
  if(dir==='verify')data=read(file);
  else{
    const records=Object.fromEntries(mentors.map(m=>[m.code,collect(dir,m)])),folds=fit(records);
    data={mentors:digest(mentors),records,hash:digest(records),folds,summary:measure(records,folds)};
  }
  validate(data);
  if(dir!=='verify'){save(file,data);save(packet,{folds:data.folds})}
  assert.deepEqual(read(packet),{folds:data.folds});
  console.log(data.summary.totals);
  for(const {models:{identity:m},donors}of data.folds)
    console.log(donors.length,reliability(m,false),reliability(m,true));
}
