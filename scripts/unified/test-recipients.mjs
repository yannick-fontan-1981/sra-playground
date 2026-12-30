import assert from 'node:assert/strict';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {exclusions} from './partition.mjs';
import {standing,receiverScores,hit,learnReceiver,trainReceiver} from './rank-recipients.mjs';

const methods=['uniform','amount','initial','present','observed','changes','static','flat','full'];
function labelRows(data,reference){
  return data.map(w=>{
    const old=reference.find(d=>d.code===w.code);
    assert.equal(old.items.length,w.items.length);
    const items=w.items.map(r=>{
      const t=old.items.find(t=>t.i===r.i);
      assert.equal(t.j,r.j);
      return {...r,required:t.required,both:t.both,adjacent:t.adjacent};
    });
    return {code:w.code,items,table:trainReceiver(items.filter(t=>t.required))};
  });
}
export function rate(w,table){
  return w.items.map(t=>{
    const {label,options}=t;
    const scores=options.map(x=>({...receiverScores(table,x.record),flat:receiverScores(table,x.record,true).full}));
    const ranks={};
    for(const k of methods)ranks[k]=standing(scores.map(t=>t[k]),label);
    return {i:t.i,j:t.j,required:t.required,both:t.both,adjacent:t.adjacent,
      menu:options.length,selectable:t.drawn,matched:label>=0,former:!!options[label]?.prior,
      visible:!!options[label]?.visible,ranks};
  });
}
export function heldout(data,ref,identities,p){
  const world=labelRows(data,ref),{sets}=exclusions(identities),folds=new Map();
  const records=world.map(w=>{
    const donors=world.filter(t=>!sets.get(w.code).has(t.code));
    const ids=donors.map(t=>t.code);assert(!ids.includes(w.code));
    const key=digest(ids);
    if(!folds.has(key))folds.set(key,{donors:ids,test:[],table:learnReceiver(donors.map(t=>t.table),p)});
    const f=folds.get(key);f.test.push(w.code);
    return {code:w.code,pool:key,items:rate(w,f.table)};
  });
  return {records,folds};
}
export function tally(items,p){
  const n=f=>items.filter(f).length;
  const support={n:items.length,options:sum(items,t=>t.menu),single:n(t=>t.menu===1),
    selectable:n(t=>t.selectable),former:n(t=>t.former),visible:n(t=>t.visible),
    fresh:n(t=>t.visible&&!t.former),old:n(t=>t.former&&!t.visible),matched:n(t=>t.matched)};
  const results={};
  for(const k of methods){
    const points=p.top.map(b=>sum(items,t=>hit(t.ranks[k],b)));
    const unique=n(t=>t.ranks[k]?.ahead===0&&t.ranks[k]?.tied===1);
    results[k]={points,unique};
  }
  return {support,results};
}
function comparisons(records,p){
  const summaries=records.map(w=>tally(w.items.filter(t=>t.required),p));
  return Object.fromEntries(methods.map(k=>[k,p.top.map((b,i)=>{
    const deltas=summaries.map(t=>t.results.full.points[i]-t.results[k].points[i]);
    const d=1e-8;
    return {better:deltas.filter(x=>x>d).length,worse:deltas.filter(x=>x< -d).length,
      net:sum(deltas),withoutBest:sum(deltas)-Math.max(...deltas)};
  })]));
}
export function main(){
  const p=read(evidence+'U503a-protocol.json'),c=read(evidence+'U503b-candidates.json.gz');
  const h=read(evidence+'U498b-sites.json.gz'),{identities}=read(evidence+'U28-bank.json.gz');
  assert.equal(c.summary.parent,h.summary.parents[0]);
  assert.equal(c.summary.proof,digest(c.data));assert.equal(h.summary.proof,digest(h.records));
  assert.equal(c.summary.protocol,digest(p));
  const {records,folds}=heldout(c.data,h.records,identities,p);
  const all=records.flatMap(t=>t.items),r=all.filter(t=>t.required);
  const summary={protocol:digest(p),parents:[c.summary.proof,h.summary.proof],exclusions:digest(identities),
    proof:digest(records),models:[...folds].map(([k,f])=>[k,digest([...f.table])]),
    games:records.length,top:p.top,all:tally(all,p),required:tally(r,p),both:tally(all.filter(t=>t.both),p),
    multiple:tally(r.filter(t=>t.menu>1),p),adjacent:tally(r.filter(t=>t.adjacent),p),
    extended:tally(r.filter(t=>t.menu>8),p),worlds:comparisons(records,p)};
  if(process.argv.includes('--save')){
    save(evidence+'U503c-ranks.json.gz',{summary,records});save(evidence+'U503c-ranks.json',summary);
  }
  console.log(JSON.stringify([summary.required,summary.worlds.flat]));
}
if(import.meta.main)main();
