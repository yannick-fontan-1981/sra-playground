// Descriptive, paired contrasts. Only the examiner may label a
// source compatible. That label is never a policy for a new case.
import {pathToFileURL} from 'node:url';
import {read} from './indicator-transfer.mjs';
import {timings} from './history-choice.mjs';
import {families,lanes} from './history-population.mjs';

const sum=(a,f=x=>x)=>a.reduce((n,v)=>n+Number(f(v)),0);
const mean=(a,f)=>sum(a,f)/a.length;
const group=(a,key)=>[...Map.groupBy(a,key).values()];
export function flatten(data){
  return data.results.flatMap(({rows},i)=>{
    const {signature,family,id,overlap,d}=data.worlds[i];
    return rows.map(r=>{
      const {arms,kind}=r;
      const seen=kind==='a'||kind==='b';
      return {...r,signature,family,id,overlap,d,seen,
        arms:{...arms,...seen&&{matching:arms[kind],other:arms[kind==='a'?'b':'a']}}};
    });
  });
}
export function pair(rows,x,y){
  const a=rows.filter(r=>r.arms[x]&&r.arms[y]);
  if(!a.length)return;
  const score=t=>Number(t.arms[x].credit)-Number(t.arms[y].credit);
  const clusters=group(a,t=>t.signature).map(g=>mean(g,score));
  const avg=mean(clusters),k=clusters.length;
  return {x,y,n:a.length,wins:sum(a,t=>t.arms[x].credit),base:sum(a,t=>t.arms[y].credit),
    gain:sum(a,t=>score(t)>0),loss:sum(a,t=>score(t)<0),
    changed:sum(a,t=>JSON.stringify(t.arms[x].commands)!==JSON.stringify(t.arms[y].commands)),
    gestures:sum(a,t=>t.arms[x].commands.length),reference:sum(a,t=>t.arms[y].commands.length),
    units:k,better:sum(clusters,v=>v>0),worse:sum(clusters,v=>v<0),avg,
    se:k>1?Math.sqrt(sum(clusters,v=>(v-avg)**2)/(k*(k-1))):null};
}

export function metrics(data){
  const rows=flatten(data),all=Object.keys(rows[0].arms);
  const mechanisms=['cold','simple','one','noLinks','all','a','b','matching','other'];
  const keys=['repetition','changing','longer','a','b'];
  const compare=t=>mechanisms.map(n=>pair(t,n,'generated')).filter(Boolean);
  const by=(names,f)=>Object.fromEntries(names.map(n=>[n,compare(rows.filter(x=>f(x,n)))]));
  const costs=Object.fromEntries(all.map(k=>{
    const r=rows.map(t=>t.arms[k]).filter(Boolean);
    return [k,{timeUs:timings(r),max:Math.max(...r.map(t=>t.peak)),cuts:sum(r,t=>t.cuts),
      probes:sum(r,t=>t.spent.probes),tests:sum(r,t=>t.spent.tests),
      unknown:sum(r,t=>t.unknown),correct:sum(r,t=>t.correct),predicted:sum(r,t=>t.committed),
      uncovered:sum(r,t=>t.exhausted>0),conflict:sum(r,t=>t.conflict>0)}];
  }));
  return {known:data.worlds.filter(t=>t.overlap).map(t=>t.id),
    distinct:new Set(data.worlds.map(t=>t.signature)).size,
    totals:compare(rows),novel:compare(rows.filter(t=>!t.overlap)),feasible:compare(rows.filter(t=>t.feasible)),
    within:by(families,(r,f)=>r.family===f),time:by(lanes,(r,l)=>r.lane===l),
    kind:by(keys,(r,k)=>r.kind===k),costs};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const t=metrics(read(process.argv[2]));
  console.log(JSON.stringify(t));
}
