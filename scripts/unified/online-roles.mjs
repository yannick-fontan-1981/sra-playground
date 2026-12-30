import assert from 'node:assert/strict';
import {read,evidence,save,digest,sum} from './harness.mjs';
import {exclusions} from './partition.mjs';
import {decodeReceiver} from '../../src/gsa/factors/recipient-model.mjs';
import {RoleMemory,scoreGroups,rankGroups} from '../../src/gsa/factors/role-memory.mjs';
import {hit} from './rank-recipients.mjs';
const methods=['prior','local','current','committed','continuous','random','self'];
function pick(options,draw,scores){
  const high=scores&&Math.max(...scores);
  const sizes=options.map(([,size],i)=>!scores||scores[i]>=high-1e-9?size:0);
  let x=draw()*sum(sizes);
  for(const [j,n]of sizes.entries())if((x-=n)<0)return j;
  throw Error('Selection outside the menu');
}
export function predict(events,base,p,draw){
  const create=m=>new RoleMemory(m,p.step);
  const real=create(base),local=create(),random=create(base),self=create(base);
  const items=[];
  let updated=0,exposed=0;
  for(const t of events){
    if(t.credit){
      for(const m of [real,local,random,self])m.credit();
      exposed=updated;
      continue;
    }
    if(!t.options)continue;
    const options=t.options;
    const models={prior:real.base,local:local.acquired,current:real.level,committed:real.committed,
      continuous:real.acquired,random:random.acquired,self:self.acquired};
    const before=Object.fromEntries(methods.map(k=>[k,scoreGroups(options,models[k])]));
    const {issued,reason}=t.receipt;
    const ranks=Object.fromEntries(methods.map(k=>[k,rankGroups(options,before[k],issued)]));
    if(!updated)assert.deepEqual(ranks.prior,ranks.continuous);
    if(!exposed)assert.deepEqual(ranks.prior,ranks.committed);
    if(updated===exposed)assert.deepEqual(ranks.prior,ranks.current);
    if(issued>=0){
      assert(ranks.prior.tied>=options[issued][1]);
      const group=options[issued][1];
      items.push({i:t.i,ranks,group,updated,exposed,previousCredit:!!real.episodes});
      if(options.length>1){
        updated++;
        real.observe(options,issued);local.observe(options,issued);
        random.observe(options,pick(options,draw));self.observe(options,pick(options,draw,before.self));
      }
    }else if(reason==='missing')items.push({i:t.i,ranks,group:0,updated,exposed,previousCredit:!!real.episodes});
  }
  return items;
}
function tally(items,p){
  const scores={};
  for(const method of methods){
    const points=p.top.map(n=>sum(items,t=>hit(t.ranks[method],n)));
    const best=items.filter(t=>t.ranks[method]?.ahead===0);
    const delta=items.map(t=>hit(t.ranks[method],1)-hit(t.ranks.prior,1));
    scores[method]={points,reachable:best.length,changed:delta.filter(t=>t).length,
      gains:sum(delta.filter(t=>t>0)),harms:-sum(delta.filter(t=>t<0))};
  }
  return {n:items.length,found:items.filter(t=>t.group).length,scores};
}
function summaryOf(worlds,p){
  const items=worlds.flatMap(w=>w.items),selected=items.filter(t=>t.inExercise);
  const worldDeltas={};
  for(const k of methods){
    const net=worlds.map(t=>sum(t.items.filter(x=>x.inExercise),u=>hit(u.ranks[k],1)-hit(u.ranks.prior,1)));
    worldDeltas[k]={better:net.filter(t=>t>1e-9).length,worse:net.filter(t=>t< -1e-9).length,
      net:sum(net),withoutBest:sum(net)-Math.max(...net)};
  }
  return {worldDeltas,exercise:tally(selected,p),all:tally(items,p),
    first:tally(selected.filter(t=>!t.previousCredit),p),later:tally(selected.filter(t=>t.previousCredit),p),
    independent:tally(items.filter(t=>!t.inExercise),p),mixed:tally(selected.filter(t=>t.group>1),p),
    unique:tally(selected.filter(t=>t.group===1),p)};
}
export function main(){
  const p=read(evidence+'U511a-protocol.json'),s=read(evidence+'U511b-streams.json.gz');
  const bank=read(evidence+'U506b-weights.json.gz'),{identities}=read(evidence+'U28-bank.json.gz');
  assert.equal(digest(s.data),s.summary.proof);assert.equal(digest(p),s.summary.protocol);
  assert.equal(digest(identities),bank.exclusions);const {sets}=exclusions(identities);
  let seed=p.seed;
  const draw=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const results=s.data.map(w=>{
    const f=bank.folds.find(g=>g.test.includes(w.code));assert.equal(f.hash,digest(f.models));
    assert(f.donors.every(k=>!sets.get(w.code).has(k)));
    const items=predict(w.events,decodeReceiver(f.models),p,draw);
    return {code:w.code,items};
  });
  // Retrospective exercise membership and rank checks only after the
  // entire online stream has been processed.
  const refs=read(evidence+'U508c-tests.json.gz');
  assert.equal(digest(refs.records),refs.summary.proof);
  const subset=read(evidence+'U503b-candidates.json.gz');
  assert.equal(digest(subset.data),bank.source);
  for(const w of results){
    const old=refs.records.baseline.result.find(t=>t.code===w.code);
    const observed=subset.data.find(t=>t.code===w.code);
    for(const {i,j}of observed.items)if(j===i+1){
      const t=w.items.find(q=>q.i===i);
      const q=old.items.find(q=>q.i===i);
      assert(t&&q);assert.deepEqual(t.ranks.prior,q.rank);
      t.inExercise=true;
    }
  }
  const summary={parents:[s.summary.proof,digest(bank),refs.summary.proof],protocol:digest(p),
    proof:digest(results),top:p.top,...summaryOf(results,p)};
  if(process.argv.includes('--save')){
    save(evidence+'U511c-adaptation.json.gz',{summary,results});
    save(evidence+'U511c-adaptation.json',summary);
  }
  console.log(JSON.stringify(summary.exercise));
}
if(import.meta.main)main();
