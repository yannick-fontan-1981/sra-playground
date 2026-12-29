// All four treatments act on the same copies. No trajectory from a
// native game participates. The two sources of support are controlled
// independently of the ordinary translation of the measured operation.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {trial} from './transport-lab.mjs';
import {save,read,evidence,digest} from './harness.mjs';

export function scenarios(){
  const rows=[];
  for(const [w,h]of [[3,5],[5,3],[4,4],[4,5],[5,4]])
    for(const axis of [0,1])for(const mixed of [false,true])
      for(const external of [false,true])for(const n of [1,-1])
        for(const mode of ['shared','alternating','paired','both']){
          const side=axis===(n>0?1:0),center=n<0,u=side?4:2,v=side?2:4;
          rows.push({w,h,axis,mixed,mode,u,v,external,n,side,center});
        }
  return rows;
}
const arms={observed:false,translation:{periodic:false,phase:false},
  periodic:{periodic:true,phase:false},phase:{periodic:false,phase:true},
  both:{periodic:true,phase:true}};
export function compare(rows){
  const counts=Object.keys(arms);
  const sums={};
  for(const a of counts){
    const totals={};
    for(const item of rows)for(const [k,v]of Object.entries(item[a]))totals[k]=(totals[k]??0)+v;
    sums[a]=totals;
  }
  const paired=other=>({
    gains:rows.filter(t=>t.both.won>t[other].won).length,
    losses:rows.filter(t=>t.both.won<t[other].won).length
  });
  const interaction=t=>t.both.won-t.periodic.won-t.phase.won+t.translation.won;
  const contribution=rows.map(interaction);
  return {cases:rows.length,...sums,compared:Object.fromEntries(counts.slice(0,-1).map(k=>[k,paired(k)])),
    interaction:contribution.reduce((s,v)=>s+v,0),
    positive:contribution.filter(v=>v>0).length,negative:contribution.filter(v=>v<0).length,
    jointlyNecessary:rows.filter(t=>t.both.won&&!t.periodic.won&&!t.phase.won&&!t.translation.won).length};
}
export function measure(){
  const conditions=scenarios();
  const results=conditions.map(setting=>({
    setting,...Object.fromEntries(Object.entries(arms).map(([k,v])=>[k,trial(setting,v)]))
  })).filter(t=>t.observed);
  const details={};
  for(const k of ['mode','mixed','external','axis','n'])for(const v of new Set(conditions.map(x=>x[k])))
    details[k+'='+v]=compare(results.filter(x=>x.setting[k]===v));
  return {scope:'synthetic larger supports, unrelated addresses and combinations. Receipt excludes native cases.',
    exclusions:conditions.length-results.length,design:digest(conditions),results:digest(results),total:compare(results),details};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const r=measure();console.log(JSON.stringify(r.total));
  const f=evidence+'U359a-transport.json';
  if(process.argv.includes('--save'))save(f,r);
  else assert.deepEqual(read(f),r);
}
