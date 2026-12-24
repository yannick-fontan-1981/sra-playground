// Compare the same native seeds through different public interfaces.
// Only the native replay has access to the inverse geometry of commands.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { armSummary,checked,requireSameSetup } from './campaign.mjs';
import { evidence,matchSet,read,save,selected,sum,totals } from './harness.mjs';

export const views=['combined','transpose','clockwise','shift','palette','mirror','vertical',
  'halfturn','counterclockwise','anti'];

function equivalent(a,b){
  assert.deepEqual([a.code,a.seed,a.levels],[b.code,b.seed,b.levels]);
  if(a.physical!==b.physical)return false;
  assert.deepEqual([a.state,a.finished,a.won,a.reached,a.steps.length],
    [b.state,b.finished,b.won,b.reached,b.steps.length]);
  return true;
}
export function response(rows,reference) {
  matchSet(rows,reference.map(r=>r.code));
  const byCode=new Map(reference.map(r=>[r.code,r]));
  const changed=[],wins=[],losses=[],improved=[],degraded=[];
  let retained=0;
  for(const b of rows){
    const a=byCode.get(b.code);
    if(!equivalent(a,b))changed.push([b.code,a.won,b.won,a.steps.length,b.steps.length]);
    if(!a.finished&&b.finished)wins.push(b.code);
    if(a.finished&&!b.finished)losses.push(b.code);
    if(b.won>a.won)improved.push(b.code);
    if(b.won<a.won)degraded.push(b.code);
    retained+=Math.min(a.won,b.won);
  }
  return {paths:rows.length-changed.length,changed,wins,losses,improved,degraded,retained,
    missing:sum(reference,r=>r.won)-retained,extra:sum(rows,r=>r.won)-retained};
}
const cohort=(rows,name)=>matchSet(rows.filter(r=>selected[name].includes(r.code)),selected[name]);
const delta=(a,f)=>f(a[3])-f(a[2])-f(a[1])+f(a[0]);
export function jointly(arms) {
  const modes=['native','clockwise','shift','combined'];
  const all=modes.map(k=>arms.find(a=>a.view===k));
  if(all.some(a=>!a))return null;
  const changes=[];
  for(const [i,r]of all[0].rows.entries()){
    const rows=all.map(a=>a.rows[i]);
    assert(rows.every(t=>t.code===r.code&&t.seed===r.seed));
    const wins=delta(rows,r=>+r.finished),levels=delta(rows,r=>r.won),actions=delta(rows,r=>r.steps.length);
    if(wins||levels||actions)changes.push({code:r.code,wins,levels,actions,
      scores:rows.map(x=>[x.won,x.steps.length])});
  }
  return {modes,changes,wins:sum(changes,t=>t.wins),
    levels:sum(changes,t=>t.levels),actions:sum(changes,t=>t.actions)};
}
export function grid(reference,prefix,subset=views){
  assert(new Set(subset).size===subset.length&&subset.every(t=>views.includes(t)));
  const base=checked(reference);
  assert.equal(base.view,'native');
  assert.equal(base.set,'all');
  const arms=[base];
  for(const v of subset){
    const arm=checked(prefix+'-'+v);
    requireSameSetup([base,arm]);
    assert.deepEqual([arm.view,arm.policy,arm.set],[v,base.policy,'all']);
    arms.push(arm);
  }
  const records=arms.map(arm=>{
    const {rows}=arm;
    return {...armSummary(arm),againstNative:response(rows,base.rows),
      transformed:totals(cohort(rows,'transformed')),composition:totals(cohort(rows,'composition'))};
  });
  const games=base.rows.map((r,i)=>{
    const rows=arms.map(a=>a.rows[i]);
    const scores=rows.map(t=>t.won);
    return {code:r.code,levels:r.levels,scores,won:sum(rows,x=>+x.finished),
      paths:new Set(rows.map(t=>t.physical)).size,min:Math.min(...scores),max:Math.max(...scores)};
  });
  const wins=games.filter(g=>g.won===arms.length).map(g=>g.code);
  const stable=games.filter(g=>g.paths===1).map(g=>g.code);
  return {records,games,interaction:jointly(arms),wins,stable,minimum:sum(games,x=>x.min),
    observations:sum(records,x=>x.totals.games),gestures:sum(records,x=>x.totals.gestures),
    cumulativeMs:sum(records,x=>x.totals.cumulativeMs),cpuMs:sum(records,x=>x.cpuMs)};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [, ,prefix='U58',reference='U57e-native',flag='']=process.argv;
  const selectedViews=flag.startsWith('--partial=')?flag.slice(10).split(','):views;
  const result=grid(reference,prefix,selectedViews);
  const file=evidence+prefix+'-robustness.json';
  if(flag==='--write')save(file,result);
  if(selectedViews===views)assert.deepEqual(read(file),JSON.parse(JSON.stringify(result)));
  for(const {view,totals:t,againstNative:q,transformed:s,composition:c}of result.records)
    console.log(view,t.finished,t.won,t.gestures,q.paths,q.losses,q.wins,q.missing,q.extra,
      [s.finished,s.won],[c.finished,c.won]);
  const {observations,gestures,cumulativeMs,cpuMs,minimum,interaction}=result;
  console.log({stable:result.stable.length,wins:result.wins.length,minimum,observations,gestures,cumulativeMs,cpuMs});
  if(interaction)console.log(interaction.wins,interaction.levels,interaction.actions,
    interaction.changes.filter(x=>x.wins||x.levels));
}
