// Find otherwise matched choices for which equal instantaneous outcomes
// conceal different future obligations. Freeze both forecasts on the
// common pre-action image, then inspect both native continuations.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,evidence} from './harness.mjs';
import {observations,verify,parse} from './glyph-forks.mjs';
import {fit} from './glyph-forecast.mjs';
import {quantityModel} from '../../src/gsa/factors/rates.mjs';
import {advance} from '../../src/gsa/factors/horizon.mjs';
import {admissible,pulses} from '../../src/gsa/factors/tides.mjs';
import {decode} from './distill-records.mjs';

const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const stamp=t=>JSON.stringify([t.form,t.roles]);
const bag=marks=>marks.map(stamp).sort();
const clean=({form,roles})=>({form,roles});
export function residuals([left,right]){
  const remaining=right.slice(),common=[],changed=[];
  for(const mark of left){
    const i=remaining.findIndex(t=>stamp(t)===stamp(mark));
    if(i<0)changed.push(mark);
    else{common.push(mark);remaining.splice(i,1)}
  }
  return {common,extras:[changed,remaining]};
}
function observation(data,g,row){
  const b=data.states[row.before],n=data.states[row.after];
  const actual=pulses(g,row.film.map(s=>decode(s,b.width))).final;
  const credit=n.completed>b.completed;
  const successor=!credit&&parse(n);
  const continues=!!successor&&successor.choices.length===g.choices.length-1;
  if(continues)assert.deepEqual(actual,successor.values);
  return {actual,credit,continues,advanced:credit||continues};
}

export function paired(data,control){
  assert.equal(digest(data),control.source);
  const {rows,states}=data,{calibration}=control;
  verify(data);
  const {book}=fit(data,calibration);
  const lessons=new Set(calibration.map(i=>states[rows[i].before].level));
  const groups=new Map(),results=[];
  for(const [i,r]of rows.entries()){
    const key=JSON.stringify([r.start,r.route]);
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(i);
  }
  let eligible=0,equalNow=0,distinctFuture=0;
  for(const indices of groups.values()){
    const [v,w]=indices.map(i=>rows[i]);
    const initial=states[v.before];
    if(lessons.has(initial.level))continue;
    eligible++;
    assert.equal(v.before,w.before);
    const g=parse(initial),{state,sequence}=quantityModel(g,book);
    assert.deepEqual([v.action,w.action],g.directions);
    const first=sequence[0].map(t=>advance(state,t));
    assert.equal(first.length,2);
    if(!equal(first[0].values,first[1].values))continue;
    equalNow++;
    // Only the shared image contributes to the predictions.
    const plans=first.map(s=>(sequence[1]??[]).map(t=>{
      const next=advance(s,t);
      return {action:g.directions[t.i],values:next.values,safe:admissible(next.values,g.limits)};
    }));
    if(!equal(plans[0],plans[1]))distinctFuture++;
    const {common,extras}=residuals(g.choices[0]);
    const branches=[v,w].map((r,j)=>{
      const observed=observation(data,g,r);
      assert.deepEqual(observed.actual,first[j].values);
      const next=[];
      if(observed.continues){
        const n=parse(states[r.after]);
        assert.deepEqual(n.choices[0].map(bag),g.choices[1].map(bag));
        const children=groups.get(JSON.stringify([r.start,r.route.concat(r.action)]));
        for(const index of children){
          const child=rows[index];
          assert.equal(child.before,r.after);
          const forecast=plans[j].find(t=>t.action===child.action);
          const rival=plans[1-j].find(t=>t.action===child.action);
          const sample=observation(data,n,child);
          assert.deepEqual(sample.actual,forecast.values);
          assert.equal(sample.advanced,forecast.safe);
          next.push({index,...forecast,...sample,rival:rival.values,rivalSafe:rival.safe});
        }
      }
      return {index:indices[j],action:r.action,unique:extras[j].map(t=>({...clean(t),
        effect:book.law(t).effect,kept:book.law(t).kept})),
        first:first[j],observed,next};
    });
    const identified=extras.every(list=>list.length===1)&&equal(extras[0][0].roles,extras[1][0].roles);
    const matched=identified&&branches.every(b=>b.next.length>0);
    const distinguishes=matched&&branches[0].next.some(p=>p.safe!==p.rivalSafe);
    results.push({level:initial.level,route:v.route,values:g.values,limits:g.limits,
      colors:g.meters.map(t=>t.ink),common:common.map(clean),branches,identified,matched,distinguishes});
  }
  return {source:digest(data),calibration,eligible,equalNow,distinctFuture,
    isolated:results.filter(t=>t.identified).length,observable:results.filter(t=>t.matched).length,
    decisive:results.filter(t=>t.distinguishes).length,results};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode]=process.argv.slice(2);
  assert(['--write','--check'].includes(mode));
  const f=evidence+'U183a-delayed.json';
  const {results,...counts}=paired(read(observations),read(evidence+'U179-predictions.json.gz'));
  const record={...counts,results};
  if(mode==='--write')save(f,record);
  else assert.equal(digest(record),digest(read(f)));
  console.log(counts);
}
