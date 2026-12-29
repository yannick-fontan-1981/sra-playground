// Score progressively wider selections on identical archived choices.
// Neither the archived label nor the alternative outcomes enter a local
// rule until all alternatives have been ranked. No uncompleted game.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {TerminalMemory,votes} from '../../src/gsa/factors/terminal-conditions.mjs';
import {assess} from '../../src/gsa/factors/response-learning.mjs';
import {digest,read,save,evidence} from './harness.mjs';
export const budgets=[0,1,3,10,30,90];
const meter=()=>({sources:0,asked:0,raised:0,lowered:0,highest:0,held:0,terminal:0,exact:0,
  earlier:0,first:0,correct:0,partial:0,tied:0,known:0,observed:0,reached:0,active:0,complete:0});
const methods=()=>[false,true].flatMap(innate=>budgets.map(limit=>({innate,limit,...meter()})));
const total=(a,b)=>a+b;
const sum=(list,f)=>list.map(f).reduce(total,0);
function score(r,candidates,goal,after,available){
  const {limit}=r,maximum=Math.max(...candidates.map(t=>t.score));
  const winners=candidates.filter(x=>Math.abs(x.score-maximum)<1e-9);
  const probability=sum(winners,c=>Number(c.observed===goal))/winners.length;
  const win=goal===2;
  r.asked++;r.highest+=probability;r.tied+=Number(winners.length>1);
  r.held+=Number(winners.some(t=>t.original));
  if(win){
    r.terminal++;r.exact+=probability;
    if(after){r.first++;r.correct+=probability}
    else r.earlier++;
  }
  r.partial+=Number(goal===1)*probability;
  if(available){
    r.known++;r.observed+=Math.min(limit,available);
    r.reached+=Number(available>=limit);
    r.active+=Number(new Set(candidates.map(t=>t.vote.score)).size>1);
  }
}
function review(group,prior){
  const result=methods(),memory=new TerminalMemory();
  let tested=0,available=0,max=0,signalled=0,learned=0;
  for(const episode of group.episodes)for(const choices of episode){
    const values=choices.map(t=>t.value),goal=Math.max(...values);
    if(goal!==Math.min(...values)){
      const {unique,tested:n}=memory.model();
      if(unique.length)signalled++;
      tested+=n;available+=unique.length;max=Math.max(max,unique.length);
      // Build all predictions from the *same* prior observations.
      const trials=choices.map((t,i)=>({
        original:i===0,observed:t.value,fixed:assess(prior,undefined,t).fixed,
        votes:votes(unique,t,budgets)
      }));
      for(const [j,r]of result.entries()){
        const f=j%budgets.length;
        const candidates=trials.map(t=>{
          const vote=t.votes[f];
          const score=(r.innate?t.fixed-.5:0)+vote.score*.50;
          return {observed:t.observed,score,original:t.original,vote};
        });
        score(r,candidates,goal,memory.cases>0,unique.length);
      }
    }
    memory.record(choices[0],choices[0].value===2);
    learned+=Number(choices[0].value===2);
  }
  for(const r of result){
    const control=result.find(t=>r.innate===t.innate&&!t.limit);
    r.sources=1;
    const d=r.exact-control.exact;
    r.raised=Number(d>1e-6);r.lowered=Number(d< -1e-6);
  }
  return {result,tested,available,max,signalled,learned};
}
export function study(archive,folds){
  const parts=archive.map(t=>{
    const held=folds.filter(f=>f.test.includes(t.code));
    assert.equal(held.length,1);assert(!held[0].donors.includes(t.code));
    return review(t,held[0].models);
  });
  const combined=methods();
  for(const [i,r]of combined.entries())for(const k of Object.keys(meter()))
    r[k]=Number(sum(parts,t=>t.result[i][k]).toFixed(6));
  const totals=Object.fromEntries(['tested','available','signalled','learned'].map(k=>[k,sum(parts,t=>t[k])]));
  return {scope:'within-universe online terminal induction on completed public interventions',
    archive:digest(archive),folds:digest(folds),limits:budgets,totals,combined,
    maximum:Math.max(...parts.map(t=>t.max))};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const data=read(evidence+'U350a-observations.json.gz');
  const {folds,inputs}=read(evidence+'U350a-learning.json.gz');assert.equal(inputs,digest(data));
  const r=study(data,folds);
  if(process.argv[2]==='--save')save(evidence+'U351a-dose.json',r);
  console.log(JSON.stringify(r.totals));
  for(const t of r.combined)console.log(+t.innate,t.limit,t.highest,t.exact,t.correct,t.first,t.raised,t.lowered,t.reached,t.active);
}
