// Prefix-only prediction on independent, autonomous development paths.
// All offered physical directions/buttons and all bounded component
// representatives are generated BEFORE reading the recorded action.
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {read,evidence,save,digest} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {scan,sameCommand} from '../../src/gsa/factors/scene.mjs';
import {CreditedRelations,representatives} from '../../src/gsa/factors/credited-relations.mjs';

const names=['uniform','role','relation','delta','combined'];
const input=x=>({d:x.action,...x.point&&{p:[x.point.x,x.point.y]}});
const frac=n=>Math.round(10000*n)/10000;
export function rank(list,which,k){
  if(which<0)return {one:0,four:0,eight:0};
  const s=list[which][k];
  let higher=0,equals=0;
  for(const r of list){
    if(r[k]>s+1e-8)higher++;
    else if(Math.abs(r[k]-s)<1e-8)equals++;
  }
  const hit=n=>Math.max(0,Math.min(1,(n-higher)/equals));
  return {one:hit(1),four:hit(4),eight:hit(8)};
}
export function choose(s,menu,memory){
  const read=memory.read(s);
  const candidates=representatives(s,menu);
  const scores=candidates.map(c=>({uniform:0,...memory.scores(read(c))}));
  const top=Math.max(...scores.map(t=>t.combined));
  const selected=candidates.flatMap((c,i)=>Math.abs(scores[i].combined-top)<1e-8?[i]:[]);
  const best=selected.length===1?candidates[selected[0]]:undefined;
  return {candidates,scores,top,best};
}
export function trial(rows,policy=()=>new CreditedRelations()){
  const memory=policy();
  let s=scan(rows[0].view);
  const observations=[];
  for(const [i,t]of rows.entries()){
    const {candidates,scores,best,top}=choose(s,t.menu,memory);
    const chosen=input(t),which=candidates.findIndex(c=>sameCommand(chosen,c));
    const next=rows[i+1]&&scan(rows[i+1].view);
    if(!Number.isInteger(chosen.d)||chosen.d>6||chosen.d<=0){
      memory.restart();s=next;continue;
    }
    const weak=best?memory.proof(memory.read(s)(best)).slice(0,3):undefined;
    const metrics=Object.fromEntries(names.map(k=>[k,rank(scores,which,k)]));
    observations.push({i,examples:memory.episodes.length,menu:t.menu,proposal:best,
      score:Number.isFinite(top)?frac(top):null,weak,credit:t.credit,n:candidates.length,
      click:t.action===6,present:which>=0,matched:!!best&&sameCommand(best,chosen),metrics});
    memory.advance(s,chosen,next,t.credit);
    s=next;
  }
  return observations;
}
const group=(arr)=>({size:arr.length,games:new Set(arr.map(t=>t.code)).size,
  offered:arr.filter(t=>t.present).length,unique:arr.filter(t=>!!t.proposal).length,agreed:arr.filter(t=>t.matched).length,
  expected:Object.fromEntries(names.map(k=>[k,['one','four','eight'].map(z=>frac(arr.reduce((n,v)=>n+v.metrics[k][z],0)))]))});
export function review(records){
  const grouped={all:()=>true,terminal:t=>t.credit,unseen:t=>t.credit&&!t.examples,
    repeated:t=>t.credit&&!!t.examples,click:t=>t.credit&&t.click,regular:t=>t.credit&&!t.click,
    clickWarm:t=>t.credit&&t.click&&t.examples,regularWarm:t=>t.credit&&!t.click&&t.examples,
    uncredited:t=>!t.credit&&t.examples};
  const rows=records.flatMap(t=>t.obs.map(q=>({...q,code:t.code})));
  const groups=Object.fromEntries(Object.entries(grouped).map(([k,f])=>[k,group(rows.filter(f))]));
  assert.equal(groups.terminal.size,400);
  return {scope:'Expected agreement with the historical command at ranks 1, 4 and 8. Other candidates have not been ruled out. The menu is built solely from the public frame. Nonterminal matches are counted separately. Only previously credited episodes in the current game inform the estimates.',
    groups,proof:digest(records)};
}
export function run(dir){
  const records=successes.map(code=>{
    const data=read(join(dir,code+'.json.gz'));
    assert.equal(data.digest,digest(data.examples));
    return {code,hash:data.hash,input:data.digest,obs:trial(data.examples)};
  });
  assert.equal(digest(records.map(t=>t.hash)),read(evidence+'U436d-clicks.json').sources);
  return {records,summary:review(records)};
}
if(import.meta.main){
  const data=run(process.argv[2]);
  save(evidence+'U445c-menu.json.gz',data);
  save(evidence+'U445c-menu.json',data.summary);
  for(const [k,g]of Object.entries(data.summary.groups))
    console.log(k,g.size,g.offered,g.unique,g.agreed,...Object.values(g.expected).map(t=>t[0]));
}
