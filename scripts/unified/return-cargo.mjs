import {world,empty} from './return-controls.mjs';
import {contacts,anticipate} from '../../src/gsa/factors/contact-evidence.mjs';
import {transition,identify} from '../../src/gsa/factors/processes.mjs';
import {contactQuestion,probeReturns,reversibleContact,returnCounters} from '../../src/gsa/factors/motion-study.mjs';
import assert from 'node:assert/strict';
import {retryOptions,recoverPlan} from '../../src/gsa/factors/time-experiments.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
const menu=[1,2,3,4],laws=Object.keys(contacts);
function closure(g,states,law){
  const index=new Map(states.map((s,i)=>[identify(s),i]));
  const edges=states.map(s=>menu.map(d=>{
    const next=transition(g,s,d,[contacts[law]])??s;
    const j=index.get(identify(next));assert.notEqual(j,undefined);return j;
  }));
  // For an edge A to B, B can still reach everything A could if B can
  // get back to A. Check that property by search over the full graph.
  return states.map((_,a)=>{
    const queue=[a],seen=new Set(queue);
    for(const b of queue)for(const c of edges[b])if(!seen.has(c)){
      seen.add(c);queue.push(c);
    }
    return {seen,targets:edges[a]};
  });
}

// The host is queried AFTER the probe. A failed, missing, over-budget
// or incompatible restoration never counts. The public menu and status
// are checked separately from the picture.
export function receive(snapshot,before,after,remaining){
  const choices=retryOptions(snapshot,snapshot.start,before,remaining,1,Infinity);
  const q=recoverPlan(choices,t=>t.before.hash===before.hash&&t.before.level===before.level);
  if(!q)return {spent:0,observed:false};
  const same=!!after&&['hash','menu','status','level'].every(k=>after[k]===before[k]);
  return {spent:q.cost-1,observed:same,host:q.host};
}
function charged(g,s,d,capabilities){
  const original=identify(s);
  const before={hash:original,status:'open',menu:menu.join(','),level:0};
  const start=capabilities.atStart?before:{...before,hash:'earlier'};
  let spent=0,applied=0,refused=0;
  for(const k of laws){
    const next=transition(g,s,d,[contacts[k]])??s;
    const value=identify(next);
    spent++;
    if(value===original)continue;
    const phase={start,o:{frame_hash:value},canUndo:capabilities.undo,canReset:capabilities.reset};
    const receipt=receive(phase,before,capabilities.mismatch?{...before,menu:'changed'}:before,capabilities.remaining);
    spent+=receipt.spent;applied+=Number(receipt.spent>0);
    if(!receipt.observed)refused++;
  }
  return {spent,applied,refused};
}
const baselines={
  paid:{undo:true,remaining:2},
  tooLate:{undo:true,remaining:1},
  resetAtStart:{reset:true,atStart:true,remaining:2},
  wrongOrigin:{reset:true,remaining:2},
  changedMenu:{undo:true,mismatch:true,remaining:2}
};

export function pairTrials(sizes){
  const host=Object.fromEntries(Object.keys(baselines).map(k=>[k,{attempts:0,accepted:0,chains:0,additional:0,spent:0,applied:0}]));

  const totals={considered:0,possible:0,separatesChains:0,admitted:0,changed:0,declined:0,
    risk:0,acceptedRisk:0,directFull:0,notCertified:0,admittedChains:0,conditional:0,followed:0};
  for(const [w,h]of sizes){
    const g=world(w,h,[]),states=[];
    for(let i=0;i<g.count;i++)for(let a=0;a<g.count;a++)for(let b=a+1;b<g.count;b++){
      if(a===i||b===i)continue;
      const s=empty(i,a);s.crates.push(b);states.push(s);
    }
    const graphs=laws.map(k=>closure(g,states,k));
    for(const [i,s]of states.entries()){
      totals.considered++;
      const p=contactQuestion(g,s,menu,new Set(),laws);
      if(!p)continue;
      const prior=anticipate(g,s,p.d);
      totals.possible++;
      const separates=t=>t.push!==t.chain;
      totals.separatesChains+=Number(separates(prior));
      const unsafe=d=>graphs.some(graph=>!graph[graph[i].targets[menu.indexOf(d)]].seen.has(i));
      const bad=unsafe(p.d);
      totals.risk+=Number(bad);totals.directFull+=Number(!bad);
      const q=reversibleContact(g,s,menu,new Set(),laws,8,returnCounters());
      for(const [name,capabilities]of Object.entries(baselines)){
        const t=host[name];
        if(q&&q.d===p.d)continue;
        const alternative=charged(g,s,p.d,capabilities);t.attempts++;
        t.spent+=alternative.spent;t.applied+=alternative.applied;
        if(alternative.refused)continue;
        t.accepted++;t.chains+=Number(separates(prior));t.additional+=Number(!q);
      }
      if(!q){totals.declined++;totals.notCertified+=Number(!bad);continue}
      totals.admitted++;totals.changed+=Number(p.d!==q.d);
      totals.acceptedRisk+=Number(unsafe(q.d));
      totals.admittedChains+=Number(separates(anticipate(g,s,q.d)));
      const proof=probeReturns(g,s,q.d,menu,laws,8);
      assert(proof.plan);
      const routes=[];
      for(const k of laws){
        let u=s;const actions=[];
        for(let t=proof.plan;t;){
          actions.push(t.action);
          u=transition(g,u,t.action,[contacts[k]])??u;
          const next=t.branches.filter(b=>b.reading===identify(u));
          assert.equal(next.length,1);
          t=next[0].next;
        }
        assert.equal(identify(u),identify(s));
        totals.followed++;routes.push(actions.slice(1).join());
      }
      totals.conditional+=Number(new Set(routes.filter(Boolean)).size>1);
    }
  }
  assert.equal(totals.acceptedRisk,0);
  return {sizes,...totals,host};
}
if(import.meta.main){
  const [mode,tag]=process.argv.slice(2);
  assert.match(tag,/^U\d+[a-z]+$/);
  const path='docs/unified/evidence/'+tag+'-cargo.json';
  const data=pairTrials([[3,3],[3,4],[4,3]]);
  const scope='Synthetic state graph, two cargo pieces, six contact models. Host actions are explicit simulated controls, not native results. A subsequent move is reserved.';
  const text=JSON.stringify({scope,...data},null,2)+'\n';
  if(mode==='--save')writeFileSync(path,text,{flag:'wx'});
  else {assert.equal(mode,'--check');assert.equal(readFileSync(path,'utf8').replaceAll('\r\n','\n'),text)}
  console.log({probes:data.possible,replayed:data.followed,risks:data.acceptedRisk,paid:data.host.paid});
}
