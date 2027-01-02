// Offline examiner over approved HT and development records. No games
// loaded. These comparisons are not promises made by the old player.
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {digest,read,save} from '../harness.mjs';
import {reportCost} from '../reconstruct.mjs';
import {verify} from '../transmission/audit.mjs';
import {reserve,match} from '../../../src/gsa/exclusive-resources.ts';
import {verifyContinuation} from '../../../src/gsa/verified-continuation.ts';

const dir='docs/unified/evidence/',ht=s=>read('docs/unified/transport/'+s);
export const asset=dir+'U918b-lineage.json.gz';
const take=name=>read(dir+name+'.json.gz');
const equal=(a,b)=>digest(a)===digest(b);
const order=xs=>xs.slice().sort((a,b)=>a-b);
const sum=(xs,f=x=>x)=>xs.reduce((s,x,i)=>s+f(x,i),0);

// Sort only identifiers after checking their roles. A negative certificate
// must have too few distinct neighbours, not simply too few identical names.
export function verifyCut({needs,offers,edges}){
  assert.equal(needs.length,edges.length);
  assert.equal(new Set(needs).size,needs.length);
  assert.equal(new Set(offers).size,offers.length);
  const {size,witness}=match(edges,offers.length);
  assert(size<needs.length);
  const {rows,slots}=witness();
  const links=order([...new Set(rows.flatMap(i=>edges[i]))]);
  assert.deepEqual(order(slots),links);
  assert.equal(rows.length-slots.length,needs.length-size);
  return {rows:rows.map(i=>needs[i]),slots:links.map(i=>offers[i]),
    size,deficit:needs.length-size,individual:edges.every(t=>t.length>0)};
}

function occurrences(a){
  let n=0;
  const events=[];
  for(const e of a.study.events){
    const {proposal:p,observation:o}=e;
    const f=p.facts;
    for(const opt of f.options){
      if(!opt.cut)continue;
      n++;
      const {items,targets,choices}=opt.cut;
      const graph={needs:items,offers:order(targets),
        edges:choices.map(v=>v.map(t=>order(targets).indexOf(t)))};
      const proof=verifyCut(graph);
      if(!proof.individual)continue;
      const alt=o.alternate.find(t=>t.command[0]===opt.d);
      assert.equal(alt.recovery,'undo');
      assert.equal(alt.restored,p.before);
      const positions=o.returns.find(t=>t.id==='etat/'+opt.d).actual[1];
      assert(items.every(i=>positions.includes(i)));
      const after=positions.filter(j=>f.goals.includes(j)).length;
      assert.equal(after,f.amount+opt.difference);
      events.push({at:p.index,level:p.level,step:p.step,contract:p.role,before:p.before,
        observed:o.proof,alternative:opt.d,transfer:opt.push,chosen:p.action[0],prior:f.amount,
        after,restored:true,graph,proof});
    }
  }
  assert.equal(n,a.report.shortage);
  assert.equal(events.length,a.report.collective);
  const debts=a.cases.flatMap(t=>t.debts.map(v=>({...v,level:t.level})));
  const claims=debts.map(({vacant,total,step,place,level})=>{
    const base=(a.report.ends[level-2]??0);
    const e=a.study.events[base+step-1],p=e.proposal;
    const goals=new Set(p.facts.goals);
    const count=p.facts.amount;
    const at=k=>{const v=a.study.events[base+k-1];return v.observation.returns.find(
      t=>t.id==='etat/'+v.proposal.action[0]).actual[1]};
    assert(p.facts.items.includes(vacant)&&goals.has(vacant));
    const holding=t=>t.includes(vacant);
    const recovered=t=>t.filter(i=>goals.has(i)).length>=count;
    let datePlace,dateCount;
    for(let k=step;k<=step+Math.max(total,place);k++){
      const items=at(k);
      if(!datePlace&&holding(items))datePlace=k;
      if(!dateCount&&recovered(items))dateCount=k;
    }
    assert.equal(datePlace-step,place);
    assert.equal(dateCount-step,total);
    return {level,step,vacant,count,datePlace,dateCount,observation:e.observation.proof};
  });
  return {shortages:n,events,distinctConfigurations:new Set(events.map(x=>x.before)).size,
    distinctObstructions:new Set(events.map(x=>digest(x.graph))).size,claims};
}

function episode(log,code,id='active'){
  const r=log.episodes.find(v=>v.code===code&&v.id===id&&v.view==='native');
  assert.equal(digest(r.steps),r.hash);
  return r;
}
function impact(log,code,key,aux){
  const names=['control','active','noReservation','noPriority','noContinuation','adverse'];
  const base=episode(log,code,'control');
  return Object.fromEntries(names.map(t=>{
    const r=episode(log,code,t);
    assert.equal(r.opening,base.opening);
    assert.deepEqual(r.budgets,base.budgets);
    const first=r.steps.findIndex((s,i)=>!equal(s,base.steps[i]));
    return [t,{hash:r.hash,won:r.won,n:r.steps.length,first:first>=0?first+1:null,
      counter:key,total:sum(r.metrics,t=>t[key]),aux,work:sum(r.metrics,t=>t[aux])}];
  }));
}
function afterRefusal(log){
  const q=episode(log,'THER').tickets[0].initial;
  const r=q.proof.rounds[0].refusal;
  assert.equal(r.assuming,false);
  assert.deepEqual([q.x,q.y],[r.left,r.right]);
  const n=r.variable.length;
  let stock=n;
  const outlet=r.right.map(k=>Array.from({length:k},()=>stock++));
  const x=r.variable.map(i=>i%r.left.length);
  const rows=r.variable.map((v,i)=>[i,...outlet[Math.floor(v/r.left.length)]]);
  r.left.forEach((k,j)=>{
    const offer=x.flatMap((v,i)=>j===v?[i]:[]);
    for(let i=0;i<k;i++)rows.push(offer);
  });
  // Reconstruct the guarantee and verify that the rejected association
  // was a legal individual candidate before testing the residual system.
  const base=reserve(rows,stock),decline=base.shortage(r.row,r.event);
  assert(base.exact&&rows[r.row].includes(r.event)&&!base.allowed(r.row,r.event));
  assert.deepEqual(decline,r.cut);
  const armed=order(decline.slots);
  const graph={needs:decline.rows,offers:armed,edges:decline.rows.map(j=>rows[j].filter(
    v=>v!==r.event).map(v=>armed.indexOf(v)))};
  const test=log.examples.THER;
  assert.deepEqual(order(q.proof.priority.expect),order(test.seen));
  return {graph,proof:verifyCut(graph),planned:order(q.proof.priority.expect),seen:test.seen,
    refused:test.refused,assuming:r.assuming,local:r.variable[r.event],
    overlap:impact(log,'THER','support','matchings')};
}
function corridor(log){
  const v=episode(log,'ZIPP'),x=log.examples.ZIPP,q=v.tickets[x.index-1].initial.proof.example;
  assert.deepEqual(q.needs,x.needs);
  assert.deepEqual(q.offers,x.offers);
  assert.deepEqual([q.from,q.to],x.condition);
  const offers=order(x.offers);
  const graph={needs:x.needs,offers,edges:x.domains.map(v=>v.map(t=>offers.indexOf(t)))};
  const orderEffects=Object.fromEntries(['control','active','noReservation','adverse']
    .map(k=>[k,episode(log,'ZIPP',k).metrics.map(t=>t.expanded)]));
  return {level:x.level,at:x.index,graph,proof:verifyCut(graph),
    orderEffects,overlap:impact(log,'ZIPP','expanded','checks')};
}
function borrowed(log){
  const x=log.examples.HANO,r=episode(log,'HANO'),start=x.index-1;
  const t=r.tickets[start].distribution,claim=t.continuation;
  assert.deepEqual(claim,x.forecast);
  const events=r.tickets.slice(start,start+claim.cost).map(q=>q.distribution);
  const transfers=events.filter(e=>e.phase==='apply');
  const stacks=t.ledger.split('/').map(v=>v?v.split(',').map(Number):[]);
  const encode=s=>s.map(v=>v.join(',')).join('/');
  const count=s=>sum(s,(v,j)=>v.filter(k=>t.goal[k].includes(j)).length);
  const f=(s,e,index)=>{
    const select=events[index*2];
    assert.equal(select.phase,'select');
    assert(select.delivery.allocation.confirmed);
    assert.deepEqual([e.object,e.from,e.to],[select.object,select.from,select.to]);
    assert.equal(e.ledger,encode(s));
    assert.equal(s[e.from].at(-1),e.object);
    const next=s.map(q=>q.slice());
    next[e.to].push(next[e.from].pop());
    assert(e.delivery.allocation.confirmed||e.delivery.allocation.credit);
    return next;
  };
  const certificate=limit=>verifyContinuation(stacks,transfers,limit,f,
    s=>count(s)===t.goal.length,{price:()=>2,satisfied:count});
  const ok=certificate(claim.cost);
  assert.deepEqual(ok.recovered,claim.recovered);
  assert(!certificate(claim.cost-1));
  const lost=ok.recovered[0];
  const outgoing=transfers[lost.step],incoming=transfers[lost.after];
  assert.equal(outgoing.from,incoming.to);
  assert.notEqual(outgoing.object,incoming.object);
  return {origin:claim.origin,credit:r.tickets[start+claim.cost-1].outcome,
    level:x.level,site:outgoing.from,loss:x.first,return:x.recovered,restored:lost.cost,
    former:outgoing.object,substitute:incoming.object,charge:ok.spent,
    expiry:claim.cost-1,question:impact(log,'HANO','developed','verified')};
}

// Validate a published sequence of forced assignments without depending
// on the ordering heuristic of either historical calculator.
export function forcedCore(graph,steps){
  let rows=graph.needs.map((id,i)=>({id,adj:graph.edges[i].map(j=>graph.offers[j])}));
  for(const [id,slot]of steps){
    const hit=rows.find(v=>v.id===id);
    assert.deepEqual(hit.adj,[slot]);
    rows=rows.filter(t=>t!==hit).map(v=>({id:v.id,adj:v.adj.filter(j=>j!==slot)}));
  }
  const offers=order([...new Set(rows.flatMap(t=>t.adj))]);
  const edges=rows.map(t=>t.adj.map(j=>offers.indexOf(j)));
  return {needs:rows.map(t=>t.id),offers,edges};
}

function distribution(a){
  const c=take('U917b-growth').comparison;
  const s=c.opportunity,entries=s.entries;
  const q=entries.find(t=>t.at===s.closure.firstProof);
  const graph={needs:q.aims,offers:q.positions.pool,edges:q.available};
  const previous=entries.find(t=>t.at===s.closure.lastOpportunity);
  assert.deepEqual(previous.actual,q.positions);
  assert(previous.shortage.possible&&q.shortage.deficit>0);
  const proof=verifyCut(graph);
  assert.equal(q.shortage.deficit,proof.deficit);
  const packet=take('U917b-cases'),home=packet.report.combined.effects.SKBN;
  const sealed={};
  for(const id of ['withheld','combined','nocapacity','shortage','unit','cheap','free','fresh','direct']){
    const record=packet.items.find(t=>t.arm===id&&t.result.code==='SKBN');
    const r=record.result;
    assert.equal(digest(r),record.seal);
    assert.equal(r.room,a.room);
    const h=home[id];
    sealed[id]={won:h.won,steps:h.n,start:h.first,firstCost:h.firstBill,account:h.spent,
      calls:h.callsOfHall,hash:r.hash};
    if(id==='withheld'){
      const refusal=r.events[q.at-1].proof.acquisition.distribution;
      assert.equal(refusal.capacity.status,'insufficient');
      assert.deepEqual(refusal.capacity.confirmed,q.available);
      assert.deepEqual(refusal.positions,q.positions);
      assert(!refusal.effort);
      assert(r.events[q.at-1].proof.cost.calls.some(t=>t.term==='reasoning.constraints.hall'&&t.status==='found'));
      const offered=r.events[s.at-1].proof.acquisition.distribution;
      assert.deepEqual(offered,a.events[s.at-1].proof.acquisition.distribution);
    }
  }
  assert.equal(a.hash,sealed.combined.hash);
  const held=a.events.filter(t=>t.proof.acquisition?.distribution?.restored);
  const conclusion=a.events.filter(t=>t.proof.acquisition?.distribution?.capacity);
  return {graph,proof,first:s.at,prior:previous.at,observed:q.at,priorCommand:previous.action,
    predicted:previous.predicted.remaining,exercised:conclusion.length,retained:held.length,
    supportLost:proof.slots.length<graph.needs.length,protected:s.closure.protected,sealed};
}

const service={
  DICO:['approcher','Distinguer disparition du signe et preuve négative avant de consommer la dernière sonde.'],
  SS06:['jonction','Conserver le coût de réception avant de réunir les parties. Une répartition seule ne prouve aucune issue.'],
  SS08:['reprise','Rétablir les préconditions de la suite après un résultat inattendu avant de rouvrir toutes les recherches.'],
  SS09:['plongee','Garder les variantes encore vérifiables pendant une recherche coûteuse. Effet de la limitation inconnu.'],
  SS10:['partage','Réutiliser un démenti de contrôle tant que son domaine reste commun, le retirer après rupture de liaison.']
};
function inverse(r){
  const [line,question]=service[r.code];
  const spent=sum(r.cost.slice(0,-1));
  const decision=r.events.slice(spent);
  const requests=decision.map((e,i)=>{
    const p=e.proof,read=e.review?.reads[0];
    const state=e.applied?.forecasts?.find(v=>v.change==='pooled-contact');
    return {at:spent+i+1,before:e.before,command:p.command??null,changed:r.steps[spent+i]?.changed??null,
      receipt:read?.status??null,reduced:read?.reduced??null,
      project:p.project?.steps?digest(p.project.steps):null,
      expected:state?.ways?.map(v=>v.state.turn)??[],observed:read?.actual?.turn??null,
      signature:state?digest([state.from,state.ways.map(v=>v.state)]):null,
      condition:p.acquisition?.stop??p.attempts[0]?.cut??p.lack??null,
      end:p.lack??null,cost:reportCost(e).spent,left:reportCost(e).left};
  });
  const refusals=requests.filter(q=>q.receipt==='contradicted'&&q.changed===false&&q.signature);
  const byKey=Map.groupBy(refusals,q=>digest([q.signature,q.command,q.project]));
  const repeats=[...byKey.values()].filter(xs=>xs.length>1).map(xs=>({
    first:xs[0].at,n:xs.length,turn:xs[0].observed,expected:xs[0].expected,
    newSearches:sum(xs.slice(1),q=>q.cost.walks),expansions:sum(xs.slice(1),q=>q.cost.search),
    consecutive:xs.every((v,i)=>v.at===xs[0].at+i),
    imageUnchanged:xs.every(v=>r.steps[v.at-1].after===r.steps[xs[0].at-2]?.after)
  }));
  return {code:r.code,level:r.won+1,hash:r.hash,analogy:line,question,
    attempts:requests.length-1,issuedBeforeRefusal:requests.slice(0,-1).filter(v=>v.receipt==='contradicted').length,
    repeats,at:requests.at(-1),searches:requests.filter(q=>q.cost.walks||q.condition)};
}

function twin(residual){
  assert.deepEqual(residual.edges,[[0],[0]]);
  const next=[[0],[0,1]];
  assert.equal(match(next,2).size,2);
  const exact=reserve(next,2);
  assert(exact.exact&&!exact.allowed(1,0)&&exact.allowed(1,1));
  const refusal=exact.shortage(1,0);
  assert.deepEqual(refusal,{rows:[0],slots:[]});
  return {source:residual.edges,oneNewEdge:next,opportunity:[1,1],incompatible:[1,0],
    refusal,reusableLater:true,coincident:false};
}
function examine(){
  const lineage=take('U918a-inventory'),pico=occurrences(ht('decisions.json.gz'));
  const log=ht('transfer.json.gz'),reference=ht('equivalences.json');
  assert.equal(log.hash,reference.episodes);
  assert.equal(digest(log.episodes),log.hash);
  assert.equal(lineage.log,reference.study);
  const ther=afterRefusal(log),zipp=corridor(log),hano=borrowed(log);
  const sample=take('U917b-general');
  verify(sample);
  const starts=sample.items.filter(t=>t.arm==='active').map(t=>t.result);
  const role=distribution(starts.find(t=>t.code==='SKBN'));
  const cuts={PICO:pico.events[0],THER:ther,ZIPP:zipp,SKBN:role};
  const cores=Object.entries(cuts).map(([key,t])=>{
    const old=reference.shortages[key],forced=old?.forced??[];
    if(old){
      assert.deepEqual(old.initial.needs,t.graph.needs);
      assert.deepEqual(old.initial.offers,t.graph.offers);
      assert.deepEqual(old.initial.edges,t.graph.edges);
    }
    const residue=forcedCore(t.graph,forced);
    const shared=twin(residue);
    if(old)assert.deepEqual(shared.source,old.signature);
    return {key,residue,forced,shared};
  });
  const receivers=starts.filter(t=>['THER','ZIPP','SKBN'].includes(t.code)).map(t=>({
    code:t.code,won:t.won,length:t.steps.length,trajectory:t.hash,
    first:t.events[0].proof.command,called:t.events.flatMap((e,i)=>e.proof.cost.calls.filter(
      v=>v.term==='reasoning.constraints.hall'&&v.status==='found').map(()=>i+1))}));
  const reverse=starts.filter(t=>!t.finished).map(inverse);
  const debts=pico.claims;
  const countWins=debts.filter(v=>v.dateCount<v.datePlace);
  const placeWins=debts.filter(v=>v.dateCount>v.datePlace);
  const due={countTooEarly:countWins.length,placeTooEarly:placeWins.length,
    firstCount:countWins[0],firstPlace:placeWins[0],
    complete:debts.length};
  return {sources:{source:sample.index.source,ht:lineage.ht,material:digest(lineage),
    reviewed:lineage.log,transfer:log.hash},cores,pico,ther,zipp,hano,due,role,receivers,reverse};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const value=examine();
  if(process.argv[2]==='--write'){assert(!existsSync(asset));save(asset,value)}
  assert.equal(digest(read(asset)),digest(value));
  console.log(digest(value),value.receivers.map(t=>[t.code,t.called.length]),
    value.reverse.flatMap(v=>v.repeats));
}
