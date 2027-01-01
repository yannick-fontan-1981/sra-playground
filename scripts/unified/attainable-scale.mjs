// Controlled renders of the exposed synthetic examples only.
// Fix palette and origin. Vary the separation of the sites, then
// the ink footprint at the same lattice pitch.
import {pathToFileURL} from 'node:url';
import {read} from './referential-study.mjs';
import {check,measure,original} from './attainable-study.mjs';
import {policies} from './attainable-policies.mjs';

export const archive='docs/unified/evidence/U774c-pitch.json.gz';
export const parameters={version:'pitch/v1',policies:{
  prior:policies.prior,explicit:policies.explicit,lazy:policies.lazy,model:policies.model},old:{}};
export function arranged(examples){
  const groups=examples.groups.map(t=>{
    const z=t.skins[0].z;
    const skins=[[1,1],[1,4],[2,1]].map(([zoom,pad])=>({zoom,pad,z,origin:[1,1]}));
    return {...t,skins};
  });
  return {sha:examples.sha,groups};
}
export function counts(data){
  const tally={};
  for(const [name,{rows}]of Object.entries(data.runs)){
    const pairs=j=>rows.flatMap(r=>r[j]);
    const stat=[0,1,2].map(j=>{
      const eps=pairs(j),n=f=>eps.filter(f).length;
      return {won:n(t=>t.won),declined:n(t=>!t.log[0].command),
        limited:n(t=>['hypothesis-limit','grouping-limit'].includes(t.log[0].condition?.reason)),
        branches:eps.reduce((s,e)=>s+e.log[0].branches,0)};
    });
    const diffs=[[0,1],[1,2],[0,2]].map(([a,b])=>{
      const right=pairs(b);
      const diff=pairs(a).map((x,i)=>Number(right[i].won)-Number(x.won));
      return {up:diff.filter(v=>v>0).length,down:diff.filter(v=>v<0).length};
    });
    tally[name]={stat,diffs};
  }
  return tally;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [op,file]=process.argv.slice(2);
  const views=arranged(original());
  const x=op==='--run'?await measure(file,views,parameters):check(read(op??archive),views,parameters);
  console.log(x.sha,x.groups.length,x.elapsed.toFixed(0));
  for(const [key,{stat,diffs}]of Object.entries(counts(x)))
    console.log(key,stat.map(t=>t.won),stat.map(t=>t.limited),diffs.map(t=>t.up+'/'+t.down));
}
