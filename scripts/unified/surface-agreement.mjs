// Examiner only. Replay already admitted public commands, never propose.
// The candidate simulator gets only an assertion and an actual action.
// The earlier forecast joins later, in a different function.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from './harness.mjs';
import {playback} from './coexistence.mjs';
import {settings} from './reachable-shadow.mjs';
import {asset as original} from './reachable-verdict.mjs';
import {current} from './referential-study.mjs';
import {detached} from './detached-model.mjs';
import {openCode} from './discovery-roster.mjs';
import {key,advance,geometry,expenditure} from '../../src/gsa/knowledge/common/surface-facts.mjs';
import {accountFor,transact} from '../../src/gsa/knowledge/common/supply.mjs';

export const asset='docs/unified/evidence/U777b-projections.json.gz';
const exact=(p,q)=>p[0]===q[0]&&p[1]===q[1];
export function reconstruct(x,cmd,opening){
  const s=x.state,g=geometry(x);
  const actor=cmd.d===6?s.agents.findIndex(p=>exact(x.places[p],cmd.p)):undefined;
  if(actor===-1)return {missing:'unanchored-action'};
  const d=cmd.d===6?-actor-1:cmd.d;
  const laws=d>0&&d<=4?x.laws[s.turn]:[{}];
  const possible=new Map();
  for(const law of laws){
    const rules=[];
    rules[s.turn]=law;
    const watch={};
    const after=advance(g,s,d,rules,watch)??s;
    const id=key(after);
    if(!possible.has(id))possible.set(id,{after,models:0,...watch.risk&&{risk:watch.risk}});
    possible.get(id).models++;
  }
  const stock=accountFor(g,s);
  const variants=[...possible.values()].map(({after,models,risk})=>{
    const transaction=transact(stock,s,after);
    return {id:key(after),models,...risk&&{risk},...transaction&&{transaction}};
  });
  const o={from:key(s),op:d,laws:laws.length,variants};
  if(opening){
    const path=expenditure(g,s);
    const distance=p=>path.to(p)?.count??null;
    o.atStart={balance:stock.balance,marks:x.marks.map(t=>distance(t.site)),
      unknown:g.conditions.flatMap(c=>c.linked.length?[]:c.plates.map(distance)),
      sites:g.count,visited:path.visited};
  }
  return o;
}
// Observable continuity is conditional on indistinguishable units not
// exchanging unnoticed. Do not match several disappearing units by rank.
export function followUse(tape,at,site){
  const moves=[];
  let p=site;
  const close=(status,end)=>({site,status,end,moves});
  for(let i=at;i<tape.length;i++){
    const {forecast:f,after:a}=tape[i],k=i+1;
    if(!f?.from.crates.includes(p)||!a?.actual)return close('unmeasured',k);
    const t=a.actual;
    if(a.status!=='confirmed')return close('contradicted',k);
    if(t.crates.includes(p))continue;
    const left=f.from.crates.filter(j=>!t.crates.includes(j));
    const arrived=t.crates.filter(j=>!f.from.crates.includes(j));
    const installed=t.bridges.filter(j=>!f.from.bridges.includes(j));
    if(left.length!==1||arrived.length+installed.length!==1)return close('ambiguous',k);
    const next=arrived[0]??installed[0];
    moves.push({at:k,from:p,to:next});
    if(installed.length)return close('converted',k);
    p=next;
  }
  return close('censored',tape.length);
}

export function audit(row,proofs){
  const results={actions:0,old:0,registered:0,same:0,masses:0,compatible:0,observed:0,
    terminal:0,changes:0,prices:0,refill:0,fixedRight:0,pooledRight:0,equalRisk:0,convertedLater:0};
  const differences=[],balances=[],starts=[];
  const decisions=row.events.filter(t=>t.image);
  assert.equal(proofs.length,row.tape.length);
  assert.equal(row.data.receipts,digest(row.tape));
  for(const [i,p]of proofs.entries()){
    const t=row.tape[i],f=t.forecast,a=t.after,at=i+1;
    assert.equal(t.image,p.image);
    if(p.action)assert.deepEqual(p.action,decisions[i].command);
    if(f){
      results.old++;
      assert.equal(digest([t.image,t.command,f]),t.prior);
      assert.deepEqual(t.command,p.action);
    }
    const v=p.predicted;
    if(!v&&!f)continue;
    results.actions++;
    if(!v||!f||v.missing){
      differences.push({at,reason:v?.missing??(v?'previously-absent':'newly-absent')});
      continue;
    }
    results.registered++;
    if(v.atStart)starts.push({at,...v.atStart});
    assert.equal(v.from,key(f.from));
    const pairs=v.variants.map(u=>[u,f.ways.find(z=>key(z.state)===u.id)]);
    const same=pairs.every(([,w])=>w)&&pairs.length===f.ways.length;
    results.same+=Number(same);
    results.masses+=Number(same&&pairs.every(([u,w])=>u.models===w.models.length));
    results.equalRisk+=Number(same&&pairs.every(([u,w])=>u.risk===w.risk));
    if(!same)differences.push({at,reason:'outcomes'});
    if(a.terminal){results.terminal++;continue}
    if(!a.actual)continue;
    results.observed++;
    const match=pairs.find(([u])=>u.id===key(a.actual));
    results.compatible+=Number(!!match);
    if(a.actual.bridges.length!==f.from.bridges.length+1||
      a.actual.crates.length!==f.from.crates.length-1)continue;
    results.changes++;
    const price=match?.[0].transaction;
    if(!price||!a.balance){balances.push({at,missing:true});continue}
    assert.deepEqual(price,match[1]?.trade);
    assert.deepEqual(price.expected,a.balance);
    assert(price.accepted);
    results.prices++;
    results.refill+=Number(price.released.length>0);
    results.fixedRight+=Number(price.before[0]-1===a.balance[0]);
    results.pooledRight+=Number(price.before[0]+price.before[1]-1===a.balance[0]);
    const followed=price.released.map(site=>followUse(row.tape,at,site));
    results.convertedLater+=followed.filter(t=>t.status==='converted').length;
    balances.push({at,site:price.site,before:price.before,after:a.balance,released:price.released,followed});
  }
  return {results,differences,balances,starts};
}

async function reconstructRun(row,make){
  const data=[],sensor=make(settings);
  let current,x,opening=true;
  const witness={
    consider(input){
      sensor.consider(input);
      const facts=sensor.snapshot().items.filter(t=>t.kind==='assertion'&&t.value.relation==='mobility');
      x=facts.find(t=>t.value.domain.pool)?.value.domain;
      data.push(current={image:digest(input)});
    },
    commit(value){
      current.action=value.command;
      if(x){
        current.input=digest(x);
        current.predicted=reconstruct(x,value.command,opening);
      }
      sensor.commit(value);
    },
    receive(result){
      opening=result.credit;
      sensor.receive(result);
    },
    boundary(change){sensor.boundary(change);opening=true}
  };
  const physical=await playback(row,witness,'watch');
  assert.deepEqual(physical,row.proof);
  return data;
}
export function sources(){
  const selected=read(original).items.map(t=>t.result).filter(row=>row.tape.some(t=>t.forecast));
  assert.equal(selected.length,10);
  for(const v of selected)assert.equal(openCode(v.code).rights,'development-native');
  return selected;
}
export async function check(path,rerun=false){
  const old=sources();
  if(rerun){
    assert(!existsSync(path));
    const sha=current();
    const {createCommon,receipt}=await detached('reachable');
    const items=[];
    for(const row of old){
      const start=performance.now(),proofs=await reconstructRun(row,createCommon);
      const result=audit(row,proofs);
      console.log(row.code,result.results.registered,result.results.same,result.differences.length);
      items.push({code:row.code,proofs,record:digest(proofs),result,elapsed:performance.now()-start});
    }
    assert.equal(sha,current());
    save(path,{sha,receipt,items});
  }
  const stored=read(path);
  assert.deepEqual(stored.items.map(t=>t.code),old.map(t=>t.code));
  const total={};
  for(const [i,t]of stored.items.entries()){
    assert.equal(t.record,digest(t.proofs));
    const q=audit(old[i],t.proofs);
    assert.deepEqual(t.result,q);
    for(const [a,v]of Object.entries(q.results))total[a]=(total[a]??0)+v;
  }
  return {total,items:stored.items};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [path=asset,command]=process.argv.slice(2);
  const {total}=await check(path,command==='--run');
  console.log(total);
}
