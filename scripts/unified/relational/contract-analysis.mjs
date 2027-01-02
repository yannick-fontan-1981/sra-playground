// Separate examiner for U925. The sealed decisions are the sole input.
// No export of realized costs or dormant alternatives to the chooser.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {directory,versioned,seal,digest} from './anticipation-log.mjs';
import {first} from './contract-forecast.mjs';
import {second,ordersFor} from './contract-decision.mjs';
import {third} from './contract-verdict.mjs';

export const results=directory+'U925d-summary.json.gz';
const sum=(xs,g=x=>x)=>xs.reduce((n,v,i)=>n+g(v,i),0);
const n=(xs,f)=>xs.filter(f).length;
const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
const tally=xs=>Object.fromEntries(Object.entries(Object.groupBy(xs,s=>s)).map(([k,t])=>[k,t.length]));
const distinct=xs=>new Set(xs).size;
const cluster=(xs,f)=>Object.values(Object.groupBy(xs,f));
const sign=k=>k>0?'positive':k<0?'negative':'zero';
const direction=k=>k>0?'forward':k<0?'reverse':'equal';
const novelty=x=>!x?'no-pair':x.known?'known':x.seen?'recombined':
  x.independent?'declared':'unfamiliar';
const add=xs=>Object.fromEntries(Object.keys(xs[0]).map(k=>[k,sum(xs,t=>t[k])]));
const value=(a,k)=>a.map(t=>t[k]);
const score=(xs,fn)=>n(xs,t=>t.every(fn));
const comparison=(keys,fn,ref)=>({
  total:keys.length,wins:score(keys,fn),baseline:score(keys,ref),
  gains:n(keys,t=>t.every(fn)&&!t.every(ref)),
  losses:n(keys,t=>!t.every(fn)&&t.every(ref))
});
function four(items){
  const ys=[0,1,2,3].map(k=>sum(items,t=>t.rights[k])),[a,b,c,d]=ys;
  return {trials:items.length,rights:ys,interaction:d-b-c+a,net:d-a,
    gainVsIndividual:d-Math.max(b,c),gainVsLocal:sum(items,t=>t.better),
    strict:n(items,t=>t.strict),redundant:n(items,t=>t.redundant),
    harm:n(items,t=>t.harmed),orders:tally(items.map(t=>direction(t.reversal))),
    faults:tally(items.flatMap(t=>t.forced.map(h=>h.fault??'none'))),
    time:[0,1,2,3,4].map(k=>sum(items,t=>t.forced[k].time))};
}
export function decisions(t0,t1,t2){
  const {rows,answers,arms}=t0.record,plans=t1.record.results;
  const {worlds,observed,measures}=t2.record;
  const indices=worlds.map((_,i)=>i);
  const row=i=>rows[worlds[i].index];
  const original=i=>[row(i).family,row(i).r,row(i).contrast].join('/');
  const owners=cluster(indices,original);
  const groups=Object.groupBy(indices,i=>row(i).family);
  const visible=cluster(indices,i=>answers.core[worlds[i].index].prefix);
  const bases=cluster(indices,i=>[row(i).family,row(i).r].join('/'));
  const mode=k=>k==='noReturn'?'ranked':k;
  const initial=(k,i)=>answers[arms[mode(k)][0]][i].forecast;
  const chosen=(k,i)=>ordersFor(initial(k,i),arms[mode(k)][1],rows[i]);
  const solution=(k,i)=>plans[mode(k)][i].decision;
  const good=k=>i=>!!observed[k][i].actual.solved;
  const analyst=good('ranked'),primary=i=>initial('ranked',worlds[i].index).primary;
  const ok=(v,key)=>v.search[key]!=null;
  const classes=Object.keys(observed);
  for(const bag of owners){
    assert.equal(distinct(bag.map(i=>row(i).token)),1);
    assert.equal(distinct(bag.map(i=>row(i).copy)),2);
  }
  for(const bag of visible){
    const x=worlds[bag[0]].index;
    for(const i of bag){
      const y=worlds[i].index;
      assert.deepEqual(initial('ranked',x),initial('ranked',y));
      assert.deepEqual(solution('ranked',x),solution('ranked',y));
    }
  }
  const size={worlds:indices.length,visible:visible.length,original:owners.length,
    tokens:distinct(rows.map(t=>t.token)),bases:bases.length,domains:Object.keys(groups).length,
    pairs:distinct(measures.map(t=>t.given.semantic)),primaryPairs:distinct(measures.flatMap(t=>t.primary?[t.primary.semantic]:[]))};
  const ceiling=Object.fromEntries(['pairLimit','fastest'].map(k=>[k,{
    raw:n(measures,t=>ok(t,k)),visible:score(visible,i=>ok(measures[i],k)),
    original:score(owners,i=>ok(measures[i],k))}]));
  const metrics={};
  for(const key of classes){
    const successful=good(key);
    const turns=observed[key],modeKey=mode(key),source=arms[modeKey][0];
    const posts=plans[modeKey].map(t=>t.decision),prior=answers[source].map(t=>t.forecast);
    const early=prior.map(t=>t.charge),late=posts.map(t=>t.charge);
    const debit=turns.map((t,i)=>{
      const receipt=solution(key,worlds[i].index).charge.left;
      const paid=Object.fromEntries(Object.keys(receipt).map(k=>[k,receipt[k]-t.balance[k]]));
      assert(Object.values(paid).every(x=>x>=0));
      return paid;
    });
    const ledger=early.map((v,j)=>{
      const charge=late[j];
      assert(v.branches+charge.branches<=32);
      for(const k of Object.keys(v.left))assert.equal(v.left[k]-charge.spent[k],charge.left[k]);
      return v.branches+charge.branches;
    });
    const sc=posts.map((p,i)=>p.value?.tree?.emit!==solution('ranked',i).value?.tree?.emit);
    const change=rows.map((_,i)=>!same(chosen(key,i)[0],chosen('ranked',i)[0]));
    const first=x=>x.findIndex(Boolean);
    const costs=[t0.performance[source],t1.performance[modeKey],t2.performance[key]];
    const scan=(i,limit)=>{
      const f=measures[i].search.available;
      const paths=chosen(key,worlds[i].index);
      return paths.slice(0,limit).some(p=>f.some(t=>same(p,t.path)));
    };
    metrics[key]={...comparison(owners,successful,analyst),
      raw:comparison(indices.map(i=>[i]),successful,analyst),
      visible:comparison(visible,successful,analyst),
      risk:n(turns,t=>!t.actual.safe),nonempty:n(turns,t=>t.actual.actions>0),
      trials:tally(posts.map(t=>t.why)),rescue:n(turns,t=>t.receipts.some(q=>q.response?.why==='rescue')),
      actions:sum(turns,t=>t.actual.actions),time:sum(turns,t=>t.actual.time),
      firstEligible:n(indices,i=>scan(i,1)),offeredEligible:n(indices,i=>scan(i,8)),
      unpaid:n(turns,t=>t.receipts.some(q=>q.response?.why==='unfunded')),
      changes:{order:n(change,Boolean),call:n(sc,Boolean),firstOrder:first(change),firstCall:first(sc),
        trajectory:n(turns,(t,i)=>!same(t.actual.orders,observed.ranked[i].actual.orders))},
      pressure:{peak:Math.max(...ledger),branches:sum(ledger),early:add(value(early,'spent')),
        late:add(value(late,'spent')),receipt:add(debit),reserve:sum(posts,p=>p.value?.tree.reserve??0),
        cpuUs:value(costs,'cpu'),elapsedMs:value(costs,'ms'),bytes:value(costs,'peak')},
      lost:n(indices,i=>ok(measures[i],'pairLimit')&&!successful(i)),
      avoidableAbstention:n(indices,i=>!turns[i].actual.actions&&!successful(i)&&ok(measures[i],'pairLimit')),
      justifiedAbstention:n(indices,i=>!turns[i].actual.actions&&!successful(i)&&!ok(measures[i],'pairLimit')),
      moreThanPair:n(indices,i=>!ok(measures[i],'pairLimit')&&successful(i)),
      byFamily:Object.fromEntries(Object.entries(groups).map(([f,ids])=>[f,score(cluster(ids,original),successful)]))};
  }
  const bets=indices.filter(i=>primary(i)!=null);
  const elected=bets.map(i=>measures[i].primary.observed);
  const suggestions=measures.map(m=>m.given.observed);
  const search=t=>measures[t].search.available;
  const signs=tally(bets.map(i=>primary(i).interaction.sign+'/'+sign(measures[i].primary.observed.sign)));
  const orders=tally(bets.map(i=>primary(i).order+'/'+direction(measures[i].primary.observed.reversal)));
  const omissions=bets.filter(i=>!primary(i).strict&&measures[i].primary.observed.strict);
  const intervals=bets.filter(i=>{
    const v=primary(i).interaction,t=measures[i].primary.observed;
    return t.sign<v.min||t.sign>v.max;
  });
  const exact=bets.filter(i=>primary(i).strict);
  const useful=bets.filter(i=>measures[i].primary.observed.strict);
  const outcomes=Object.fromEntries(['primary','given'].map(field=>{
    const reduced=Object.groupBy(indices,i=>novelty(measures[i][field]));
    return [field,Object.fromEntries(Object.entries(reduced).map(([kind,ids])=>{
      const objects=ids.map(i=>measures[i][field]).filter(Boolean);
      const strict=objects.filter(t=>t.observed.strict);
      return [kind,{raw:ids.length,cases:distinct(ids.map(original)),
        pairs:distinct(objects.map(t=>t.semantic)),productive:distinct(strict.map(t=>t.semantic)),
        signed:four(objects.map(t=>t.observed))}];
    }))];
  }));
  const exclusive=indices.filter(i=>ok(measures[i],'pairLimit')&&
    !search(i).some(t=>t.path.length<=1));
  const answersPair=(i,p)=>p?.length===2&&search(i).some(t=>same(p,t.path));
  const primaryHit=i=>{
    const top=primary(i);
    return top!=null&&(answersPair(i,top.pair)||answersPair(i,[...top.pair].reverse()));
  };
  const footprint=cluster(bets,i=>measures[i].primary.semantic).map(set=>{
    const v=measures[set[0]].primary;
    return {semantic:v.semantic,kind:novelty(v),worlds:set.length,cases:distinct(set.map(original)),
      verdict:four(set.map(i=>measures[i].primary.observed)),domains:[...new Set(set.map(i=>row(i).family))]};
  });
  function sample(i){
    const j=worlds[i].index,x=initial('ranked',j);
    const names=['ranked','withheld','third'];
    return {i,index:j,family:row(i).family,contrast:row(i).contrast,version:worlds[i].version,
      original:original(i),root:answers.core[j].prefix,primary:x.primary,
      outcome:measures[i].primary?.observed??null,
      paths:Object.fromEntries(names.map(k=>[k,{t0:chosen(k,j),projection:solution(k,j).why,
        t1:solution(k,j).value?.tree.emit??null,t2:observed[k][i].actual}]))};
  }
  const twins=visible.filter(t=>t.length>1);
  const aliases=owners.filter(t=>new Set(t.map(i=>row(i).copy)).size===2);
  const disagreement=aliases.filter(t=>{
    function convert(i){
      const p=chosen('ranked',worlds[i].index)[0];
      return p?.map(id=>row(i).ids.indexOf(id))??null;
    }
    return distinct(t.map(i=>digest(convert(i))))>1;
  });
  const effects=owners.map(ids=>{
    const j=ids[0];
    const value=k=>Number(ids.every(good(k)));
    const example=ids.find(i=>analyst(i)!==good('withheld')(i))??j;
    return {id:original(j),ranked:value('ranked'),withheld:value('withheld'),
      third:value('third'),project:value('project'),direct:value('direct'),
      individual:value('alone'),example,worlds:ids};
  });
  const contrast=effects.filter(t=>t.ranked!==t.withheld);
  const mistakes=effects.filter(t=>t.third!==t.ranked);
  const gaps=indices.filter(i=>!analyst(i)&&ok(measures[i],'pairLimit'));
  const goodOrder=i=>primary(i).order===direction(measures[i].primary.observed.reversal);
  const evidence={
    size,ceiling,metrics,effects,footprint,
    primary:{raw:four(elected),signs,orders,missing:indices.length-bets.length,
      wrongSignBound:intervals,called:exact.length,actual:useful.length,truePositive:n(exact,i=>measures[i].primary.observed.strict),
      omissions,correctDirection:n(bets,goodOrder),asymmetric:n(elected,t=>t.reversal!==0),
      correctAsymmetric:n(bets,i=>measures[i].primary.observed.reversal!==0&&goodOrder(i))},
    shown:four(suggestions),recoverable:{pairsNeeded:exclusive.length,top:n(exclusive,primaryHit),
      any:n(exclusive,i=>measures[i].tests.some(t=>t.observed.strict)),
      chosen:n(exclusive,i=>answersPair(i,chosen('ranked',worlds[i].index)[0])),
      missingDespiteAffordability:gaps.length,where:tally(gaps.map(i=>row(i).family))},
    novelty:outcomes,twins:{ambiguous:twins.length,
      differentOutcomes:n(twins,t=>distinct(t.map(analyst))>1),
      divergentActions:n(twins,t=>distinct(t.map(i=>digest(observed.ranked[i].actual.orders)))>1),
      commonFirst:n(twins,t=>distinct(t.map(i=>observed.ranked[i].actual.orders[0]))===1),
      aliasDifferences:disagreement.map(t=>original(t[0])),
      aliasScores:n(owners,t=>distinct(cluster(t,i=>row(i).copy).map(v=>v.every(analyst)))>1)},
    changes:tally(contrast.map(t=>t.id.split('/')[0])),uniqueBases:distinct(contrast.map(t=>t.id.split('/').slice(0,-1).join('/'))),
    examples:[...new Set([...contrast.map(t=>t.example),...mistakes.map(t=>t.example),...gaps])].map(sample)};
  return evidence;
}
export function audit(){
  const t0=versioned(first),t1=versioned(second),t2=versioned(third);
  assert.equal(t0.hash,'a88c5c91f1ebefdbe9ad061cb8c76d6a4b63ccfd1d651dba481e5283d636b196');
  assert.equal(t1.hash,'10564082742f0aa7f4d4ac84f5117d44331d3e17248b407b4b60b32bde271b07');
  assert.equal(t2.hash,'d6cb4f1bee031621a8fe8e6b5a5523295e259dcc50ff44086716ef2577596ebb');
  assert.equal(t0.hash,t1.record.previous);assert.equal(t1.hash,t2.record.previous);
  assert(t0.sealedAt<t1.sealedAt&&t1.sealedAt<t2.sealedAt);
  const report=decisions(t0,t1,t2);
  return {previous:t2.hash,...report};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const v=audit();
  const saved=seal(results,v,{},process.argv[2]==='--write');
  console.log(saved.hash,v.size,v.ceiling,v.changes);
  for(const [k,m] of Object.entries(v.metrics))
    console.log(k,m.wins,m.gains,m.losses,m.raw.wins,m.pressure.peak,m.risk);
}
