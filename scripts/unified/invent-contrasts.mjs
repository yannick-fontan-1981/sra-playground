import assert from 'node:assert/strict';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {uniformCuts,fits,distinguishable,experiments,resolve,inferTest} from '../../src/gsa/factors/contrast-catalogue.mjs';
import {extent} from '../../src/gsa/factors/witness-scope.mjs';

export function* parts(n,minimum=1){
  if(n===0){yield [];return}
  for(let i=minimum;i<=n;i++)for(const rest of parts(n-i,i))yield [i,...rest];
}
export function allocations(max,full=false){
  const out=[];
  for(let n=2;n<=max;n++)for(let x=1;x<n+Number(full);x++){
    for(const other of parts(n-x)){
      const numbers=[x,...other];
      out.push({x,n,other,features:extent(x,n,numbers)});
    }
  }
  return out;
}
export function firstDispute(events){
  const seen=new Map();
  for(const row of events)for(const {scope,features,answer}of row.responses){
    if(!seen.has(scope))seen.set(scope,{features,answer});
    else if(seen.get(scope).answer!==answer)return [seen.get(scope),{features,answer}];
  }
  throw Error('No observed refutation');
}
const trim=({features,...rest})=>rest;
function report(cuts,menu){
  const all=distinguishable(cuts,menu.map(t=>t.features));
  const tests=experiments(all),plan=resolve(all,tests);
  const logic=tests.map((_,j)=>inferTest(tests,j));
  return {menu:menu.map(trim),classes:all,tests,plan,logic};
}
export function run(history,scale=2){
  const n=history[0].features.total,main=allocations(n*scale);
  const staticCuts=uniformCuts(main.map(t=>t.features));
  const selected=fits(staticCuts,history);
  const groups={past:history,fixedPair:main.filter(t=>t.n===n&&t.other.length===1),
    fixed:main.filter(t=>t.n===n),pair:main.filter(t=>t.other.length===1),all:main,
    wider:allocations(n*(scale+1)),complete:allocations(n*scale,true)};
  const records={};
  for(const [k,menu]of Object.entries(groups)){
    const r=records[k]=report(selected,menu);
    if(k==='past')assert.equal(r.classes.length,1);
    assert(!r.plan.open);
    const ok=r.logic.filter(t=>t.policy);
    const unresolved=r.logic.filter(t=>t.open==='inseparable');
    console.log(k,r.menu.length,r.classes.length,r.tests.length,r.plan.tree.worst,r.plan.tree.total,
      ok.length,unresolved.length,r.tests.length-ok.length-unresolved.length,sum(r.logic,x=>x.work));
  }
  return {staticCuts:staticCuts.length,selected,records};
}
export function main(){
  const source=read(evidence+'U542b-contests.json');
  assert.equal(digest(source.observations),source.proof);
  const history=firstDispute(source.observations);
  const results=run(history);
  const record={protocol:digest(read(evidence+'U547a-protocol.json')),source:source.proof,
    history,proof:digest(results),...results};
  if(process.argv.includes('--save'))save(evidence+'U547b-contrasts.json',record);
  console.log(record.proof,record.staticCuts,record.selected.length);
}
if(import.meta.main)main();
