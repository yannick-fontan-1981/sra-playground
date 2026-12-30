// Development-only candidate selection. The agent never sees a title,
// HID identifier, handoff, result, or held-out game's state from here.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';
import {archivedSubjects,patterns,axes,criterion} from './variation-book.mjs';
import {demonstrate} from '../../src/gsa/factors/variation-links.mjs';

export const LIMIT=360000;
export const roles=['MM','MP','PM','PP'];
const RADIX=1400;
const path='docs/unified/distillation/variations/transmission.json';
export function destination(p,id){
  const group=code(id);
  if(p.group===group)return p;
  if(p.second?.group===group)return p.second;
  const alternative=p.extra?.find(t=>t.group===group);
  if(alternative)return alternative;
  throw Error('Variation outside the proposed receiving groups');
}
const digest=t=>createHash('sha256').update(JSON.stringify(t)).digest('hex');
const count=(dict,key,n=1)=>dict[key]=(dict[key]??0)+n;
const letter=n=>String.fromCharCode(65+n);
const code=n=>letter(Math.floor(n/100))+(Math.floor(n%100/10)+1);
const number=p=>p.axis*100+Number(p.id.slice(-3))-1;
const index=(a,b)=>RADIX*a+b;
export const unpack=n=>[Math.floor(n/RADIX),n%RADIX];
export const proofKey=(left,right,negative,role)=>[left,right,+negative,role].join('/');
const hash=x=>{
  x=Math.imul(x^(x>>>16),0x7feb352d);
  x=Math.imul(x^(x>>>15),0x846ca68b);
  return (x^(x>>>16))>>>0;
};
const match=(s,book)=>{
  const [,angle,k,marks='1234567890']=s.match(/^([A-N])(10|[1-9])(?:\.(\d{1,10}))?$/)??[];
  assert(angle&&new Set(marks).size===marks.length,'Invalid family '+s);
  const base=(angle.charCodeAt(0)-65)*100+(+k-1)*10;
  const ids=Array.from(marks,d=>base+(+d+9)%10);
  assert(ids.every(v=>book.has(v)),'Missing family '+s);
  return ids;
};
export function loadTransmission(){
  return JSON.parse(readFileSync(path,'utf8'));
}
// A selection is defined over its reviewed transmission contracts.
export function catalogue({transmission=loadTransmission(),book=archivedSubjects(Object.keys(transmission.bindings)),ideas=patterns()}={}){
  const {types,bindings}=transmission;
  assert.equal(Object.keys(bindings).length,book.length);
  const map=new Map(ideas.map(t=>[number(t),t]));
  assert.equal(map.size,ideas.length);
  const revised=transmission.schema===2;
  const typesAvailable=Object.fromEntries(Object.entries(types).map(([key,data])=>{
    if(revised){
      assert(data.meaning.length>15);
      return [key,null];
    }
    const choices=data.groups.flatMap(s=>match(s,map));
    assert(data.meaning.length>15&&choices.length&&new Set(choices).size===choices.length,key);
    return [key,choices];
  }));
  const used=new Set(),out={},ins={};
  const entries=book.map((v,i)=>{
    const p=bindings[v.id];
    assert(p&&p.contract===v.context.contract,'Unreviewed situation '+v.id);
    assert(Object.hasOwn(types,p.out)&&Object.hasOwn(types,p.accept)&&typeof p.neg==='boolean',v.id);
    const offers=revised?p.offers.flatMap(k=>match(k,map)):typesAvailable[p.out];
    assert(offers.length&&new Set(offers).size===offers.length,'Repeated source in '+v.id);
    const contracts=revised?[p,p.second,...p.extra??[]]:[p];
    assert(new Set(contracts.map(t=>t.group)).size===contracts.length,'Repeated destination in '+v.id);
    const options=contracts.map(t=>{
      for(const label of [t.reason,t.challenge]){
        assert(label.length>=32&&!used.has(label),'Missing or repeated test '+v.id);
        used.add(label);
      }
      return match(t.group+'.'+t.allowed,map);
    });
    count(out,p.out);count(ins,p.accept);
    return {i,id:v.id,source:offers,receiver:options.flat(),options,p};
  });
  for(const key of Object.keys(types))assert(out[key]&&ins[key],'Unmatched consequence '+key);
  return {entries,map,book,ideas,transmission,out,ins};
}

// Fair allocation across links. Split by the square root of the
// number of admissible contacts in a channel. A channel with many
// possible partners gains space without crowding out the rarer ones.
export function apportion(edges,limit){
  assert(Number.isSafeInteger(limit)&&limit>=0&&limit<=LIMIT);
  assert(edges.every(t=>Number.isSafeInteger(t.capacity)&&t.capacity>=0&&t.weight>0&&Number.isFinite(t.weight)));
  const capacity=edges.reduce((n,t)=>n+t.capacity,0);
  const take=Math.min(capacity,limit);
  if(!take)return edges.map(()=>0);
  let low=0,high=1;
  const share=(t,x)=>Math.min(t.capacity,t.weight*x);
  const mass=x=>edges.reduce((sum,t)=>sum+Math.floor(share(t,x)),0);
  while(mass(high)<take)high*=2;
  for(let i=0;i<50;i++){
    const x=(low+high)/2;
    if(mass(x)>=take)high=x;else low=x;
  }
  const sizes=edges.map(t=>Math.floor(share(t,low)));
  let extra=take-sizes.reduce((v,t)=>v+t,0);
  const open=edges.map((t,i)=>({i,rank:(sizes[i]+1)/t.weight})).filter(t=>sizes[t.i]<edges[t.i].capacity);
  open.sort((a,b)=>a.rank-b.rank||hash(a.i)-hash(b.i));
  for(const {i} of open){if(extra<=0)break;sizes[i]++;extra--}
  assert.equal(extra,0);
  return sizes;
}

// A single representative of an intervention family and ordered law
// pair per handoff. Side is deliberately absent from the duplicate key.
function candidates(from,to,map,stats){
  const distinct=new Map(),seed=hash((from.i+1)*4099+to.i);
  for(const a of from.source){
    const source=map.get(a),family=code(a);
    for(const b of to.receiver){
      stats.examined++;
      if(family===code(b)){stats.aliased++;continue}
      const target=map.get(b);
      const key=family+'/'+source.bits+'/'+target.bits;
      const n=index(a,b),rank=hash(n^seed);
      if(rank<(distinct.get(key)?.rank??Infinity))
        distinct.set(key,{n,rank,group:Math.floor(a/10),law:source.bits+target.bits});
    }
  }
  // First vary families, then the two interventions and truth tables
  // within a family. The tie break has no native score as input.
  const items=Array.from(distinct.values()).sort((x,y)=>x.rank-y.rank);
  const groups={},left={},right={},laws={};
  for(const v of items){
    const [a,b]=unpack(v.n);
    v.wave=count(groups,v.group);
    v.repeat=count(left,a)+count(right,b)+count(laws,v.law);
  }
  items.sort((x,y)=>x.wave-y.wave||x.repeat-y.repeat||x.rank-y.rank);
  stats.distinct+=items.length;
  return Uint32Array.from(items,t=>t.n);
}

// Each local signature offers one slot, even if it admits several
// equivalent representatives. Match a slot to a concrete pair unused
// anywhere else. Both roles and situation IDs are absent from that key.
// Reallocate unfilled quotas to the remaining links, never relax the cap
// or introduce an incompatible proposal to fill it.
function distinctAssignments(all,map,stats,limit){
  const signature=n=>Math.floor(n/10)*16+parseInt(map.get(n).bits,2);
  const pools=items=>{
    const bySignature=new Map();
    for(const n of items){
      const k=signature(n);
      if(!bySignature.has(k))bySignature.set(k,[]);
      bySignature.get(k).push(n);
    }
    return Array.from({length:RADIX},(_,n)=>map.has(n)?bySignature.get(signature(n)):undefined);
  };
  const used=new Uint8Array(RADIX*RADIX);
  const left=new Uint32Array(RADIX),right=new Uint32Array(RADIX);
  const sources=new Map(),targets=new Map();
  for(const t of all){
    if(!sources.has(t.offers))sources.set(t.offers,pools(t.offers));
    if(!targets.has(t.receiver))targets.set(t.receiver,pools(t.receiver));
    t.left=sources.get(t.offers);
    t.right=targets.get(t.receiver);
    t.next=0;
    t.kept=[];
  }
  function reserve(t,count){
    const begin=t.kept.length;
    while(t.next<t.values.length&&t.kept.length<begin+count){
      const n=t.values[t.next++],[a,b]=unpack(n);
      let choice=-1,penalty=Infinity,tie=Infinity;
      for(const i of t.left[a])for(const j of t.right[b]){
        const k=index(i,j);
        if(used[k])continue;
        const cost=left[i]+right[j],rank=hash(k^hash(n^t.seed));
        if(cost<penalty||cost===penalty&&rank<tie){
          choice=k;penalty=cost;tie=rank;
        }
      }
      if(choice<0)continue;
      const [x,y]=unpack(choice);
      used[choice]=1;
      left[x]++;right[y]++;
      t.kept.push(choice);
    }
    t.capacity=t.values.length-t.next;
    return t.kept.length-begin;
  }
  let remaining=limit;
  if(remaining>=all.length)for(const edge of all)remaining-=reserve(edge,1);
  while(remaining&&all.some(t=>t.capacity)){
    const partition=apportion(all,remaining);
    for(const [i,edge] of all.entries())remaining-=reserve(edge,partition[i]);
  }
  stats.saturated=all.reduce((v,t)=>v+t.next-t.kept.length,0);
  stats.unvisited=all.reduce((v,t)=>v+t.capacity,0);
  stats.receivingContracts=all.filter(t=>t.kept.length).length;
  stats.uniqueVariants=limit-remaining;
}

// Independently authored ways to use a consequence. Keep the
// signatures separate until after apportioning their candidate space.
// Balance receiving questions over eligible contexts, not over raw
// cartesian products. The same variant pair cannot be reused by two roles.
function rankedEdges(catalog,stats,limit){
  const {entries,map,out,ins}=catalog;
  const totalWeight={},all=[],channels=[];
  for(const from of entries)for(const to of entries){
    if(from.p.out!==to.p.accept)continue;
    stats.linkedPairs++;
    const weight=1/Math.sqrt(out[from.p.out]*ins[from.p.out]);
    const channelsHere=to.options.map(receiver=>{
      const values=candidates(from,{receiver,i:to.i},map,stats);
      const question=map.get(receiver[0]).key;
      const edge={values,capacity:values.length,weight,question,offers:from.source,receiver,seed:hash(from.i*4099+to.i)};
      all.push(edge);
      if(edge.capacity)count(totalWeight,question,weight);
      return edge;
    });
    channels.push({from,to,channelsHere});
  }
  for(const edge of all)edge.weight/=totalWeight[edge.question]??1;
  distinctAssignments(all,map,stats,limit);
  stats.candidateSourceBindings=entries.reduce((sum,t)=>sum+t.source.length,0);
  stats.candidateTargetBindings=entries.reduce((sum,t)=>sum+t.receiver.length,0);
  return channels.map(({from,to,channelsHere})=>{
    const values=channelsHere.flatMap(t=>t.kept);
    return {from,to,values};
  });
}
// Preserve the share of each role on every link. Within that share
// prefer a role that has had fewer occasions to use these two ideas.
function assignRoles(){
  const tally=roles.map(()=>({
    left:new Uint32Array(RADIX),right:new Uint32Array(RADIX),
    grid:new Uint32Array(axes.length**2)
  }));
  return (values,start)=>{
    const free=roles.map(()=>Math.floor(values.length/roles.length));
    for(let j=0;j<values.length%roles.length;j++)free[(start+j)%roles.length]++;
    return values.map((n,j)=>{
      const [a,b]=unpack(n),cell=questionCell(a,b);
      let best=-1,cost=Infinity;
      for(let offset=0;offset<roles.length;offset++){
        const r=(start+j+offset)%roles.length;
        if(!free[r])continue;
        const t=tally[r],x=t.left[a],y=t.right[b];
        const score=1e6*((x>0)+(y>0))+x+y+t.grid[cell]/8;
        if(score<cost){cost=score;best=r}
      }
      assert(best>=0);
      free[best]--;tally[best].left[a]++;tally[best].right[b]++;
      tally[best].grid[cell]++;
      return best;
    });
  };
}
const questionCell=(a,b)=>Math.floor(a/100)*axes.length+Math.floor(b/100);

export function crossTable(blocks){
  const table=Object.fromEntries(roles.map(role=>[role,
    {counts:Array(axes.length**2).fill(0),sample:Array(axes.length**2).fill(null)}]));
  for(const {role,start,codes} of blocks){
    const row=table[role];
    for(const [i,n] of codes.entries()){
      const cell=questionCell(...unpack(n));
      row.counts[cell]++;
      row.sample[cell]??=start+i;
    }
  }
  return table;
}

export function shortlist({catalog=catalogue(),limit=LIMIT}={}){
  const {entries,map,book,out,ins,transmission,ideas}=catalog;
  const stats={requested:limit,basePairs:book.length**2,linkedPairs:0,examined:0,aliased:0,distinct:0,
    retained:0,directions:{MM:0,MP:0,PM:0,PP:0},betweenGames:0,betweenSituations:0,
    reverses:0,vanishes:0,sourceQuestions:{},targetQuestions:{},byType:{},coveredLinks:0};
  const revised=transmission.schema===2;
  const edges=revised?rankedEdges(catalog,stats,limit):[];
  if(!revised)for(const from of entries)for(const to of entries){
    const channel=from.p.out;
    if(channel!==to.p.accept)continue;
    stats.linkedPairs++;
    const values=candidates(from,to,map,stats);
    edges.push({from,to,capacity:values.length,values,weight:1/Math.sqrt(out[channel]*ins[channel])});
  }
  const sizes=revised?edges.map(t=>t.values.length):apportion(edges,limit);
  const assign=assignRoles();
  const proofs={},blocks=[],asSource=new Set(),asTarget=new Set();
  const upstream=new Set(),downstream=new Set(),leftIds=new Set(),rightIds=new Set();
  for(const [i,{from,to,values}] of edges.entries()){
    const negative=from.p.neg,size=sizes[i];
    if(!size)continue;
    const start=stats.retained,roleLists=roles.map(()=>[]);
    const {i:w}=from,{i:z}=to;
    const allocation=revised?assign(values,start):null;
    for(let j=0;j<size;j++){
      const roleAt=allocation?allocation[j]:(start+j)%4,role=roles[roleAt];
      const n=values[j],[a,b]=unpack(n),left=map.get(a),right=map.get(b);
      const key=proofKey(left.bits,right.bits,negative,role);
      const trial=proofs[key]??=demonstrate({source:left.bits,target:right.bits,role,negative});
      assert(trial,'Invalid contrast '+key);
      count(stats.directions,role);
      count(stats.byType,from.p.out);
      count(stats.sourceQuestions,left.key);count(stats.targetQuestions,right.key);
      asSource.add(from.id+role[0]);asTarget.add(to.id+role[1]);
      if(revised){
        upstream.add(from.i*RADIX+a);downstream.add(to.i*RADIX+b);
        leftIds.add(a);rightIds.add(b);
      }
      stats[trial.conditional]++;
      if(w!==z)stats.betweenSituations++;
      if(book[w].source.code!==book[z].source.code)stats.betweenGames++;
      roleLists[roleAt].push(n);
    }
    for(const [k,codes] of roleLists.entries())if(codes.length){
      blocks.push({w,z,role:roles[k],start:stats.retained,codes});
      stats.retained+=codes.length;
    }
    stats.coveredLinks++;
  }
  stats.rolesAsSource=asSource.size;stats.rolesAsTarget=asTarget.size;
  stats.duplicates=stats.examined-stats.aliased-stats.distinct;
  stats.beyondBudget=stats.distinct-stats.retained;
  stats.proofs=Object.keys(proofs).length;
  assert.equal(stats.retained,revised?stats.uniqueVariants:Math.min(limit,stats.distinct));
  if(revised)Object.assign(stats,{sourceBindings:upstream.size,targetBindings:downstream.size,
    leftIdeas:leftIds.size,rightIdeas:rightIds.size,distinctIdeas:new Set([...leftIds,...rightIds]).size,
    distinctBindings:new Set([...upstream,...downstream]).size});
  const fields=axes.filter(k=>ideas.some(t=>t.key===k));
  const summary={schema:1,scope:'Directed proposals under explicit conditional handoffs. Constructed tests only.',
    stats,fields,registry:digest(book),ideas:digest(ideas),assumptions:digest(transmission),
    contracts:digest(proofs),selection:digest(blocks)};
  if(revised)summary.questions=crossTable(blocks);
  return {summary,blocks,transmission,proofs};
}

export function describePair(catalog,result,position){
  const {map,book}=catalog,{blocks,proofs,transmission}=result;
  const block=blocks.find(t=>t.start<=position&&t.start+t.codes.length>position);
  assert(block,'Composition outside the selection');
  const {w,z,role,start,codes}=block,[a,b]=unpack(codes[position-start]);
  const before=book[w],after=book[z],first=map.get(a),second=map.get(b);
  const from=transmission.bindings[before.id],to=destination(transmission.bindings[after.id],b);
  const proof=proofs[proofKey(first.bits,second.bits,from.neg,role)];
  const cite=(r,p,s)=>({id:r.id+'.'+s+'.'+p.id,origin:r.origin,condition:r.context,
    premise:s==='M'?r.model:r.principle,variation:p.name,criterion:criterion(p),linkStatus:'unverified',proposition:s==='M'?p.model:p.principle});
  const arms=proof.runs.map(t=>({
    source:[first.a[t.input%2],first.b[proof.left]],
    expectedSourceCriterion:Boolean(t.value),projectedSourceIfLinked:before.context[t.value?'hit':'miss'],
    condition:t.condition,target:[second.a[t.condition],second.b[proof.right]],
    expectedTargetCriterion:Boolean(t.forecast),projectedTargetIfLinked:after.context[t.forecast?'hit':'miss'],
    ...t.test&&{next:'E'+(t.test.input+1),hypotheses:[t.test.possible,t.test.worst]}}));
  return {id:'C'+String(position+1).padStart(6,'0'),status:'constructed',role,
    source: cite(before,first,role[0]),target: cite(after,second,role[1]),
    transfer:transmission.types[from.out].meaning,reason:to.reason,
    challenge:to.challenge,arms,proof};
}
if(import.meta.main){
  const [mode,name]=process.argv.slice(2);
  const snapshot=['--check','--save'].includes(mode);
  if(snapshot)assert.match(name,/^U\d+[a-z]*$/);
  const output=snapshot?'docs/unified/evidence/'+name+'-selection.json.gz':null;
  const saved=mode==='--check'?JSON.parse(gunzipSync(readFileSync(output))):null;
  const catalog=saved?catalogue({transmission:saved.transmission,ideas:patterns(saved.summary.fields)}):catalogue();
  const result=shortlist({catalog});
  const {summary,transmission}=result;
  if(mode==='--read'){
    assert.match(name,/^C\d{6}$/);
    console.log(JSON.stringify(describePair(catalog,result,Number(name.slice(1))-1),null,2));
  }else{
    if(mode&&!snapshot)throw Error('Expected --check U… / --save U… / --read C000001');
    if(mode==='--save')writeFileSync(output,gzipSync(JSON.stringify({summary,transmission})),{flag:'wx'});
    if(saved)assert.deepEqual(saved.summary,summary);
    console.log(summary);
  }
}
