import {save} from './harness.mjs';
import {intervene} from './intervene.mjs';
import {TypedAllocation} from '../../src/gsa/typed-allocation.mjs';
import {transfer} from '../../src/gsa/inventory-transactions.mjs';
import {stockFacts,readTransaction} from '../../src/gsa/inventory-projection.mjs';
import {act,numberOf} from '../../src/gsa/law-program.mjs';

const [code,file]=process.argv.slice(2);
const alternatives=m=>m.axes.concat([5,7]).map(d=>act(d));
function analyze(m,b,c,a,w){
  const d=numberOf(c),e=transfer(m.g,m.state,d,m.prior??b.left);
  const q=stockFacts(m,e),o=readTransaction(m,a,w,d);
  return {kind:e.kind,charge:e.kind==='refill'?o.v?.energy-m.state.energy+1:undefined,
    id:e.id,hands:m.state.hand,where:m.state.where,at:m.state.at,locked:e.lock,
    facts:q.map(t=>{
      const actual=t.read(o,a,w);
      return {name:t.relation,actual,expected:t.expect,
        match:actual==null?null:JSON.stringify(actual)===JSON.stringify(t.expect)};
    })};
}
const out=await intervene(code,TypedAllocation,alternatives,analyze);
save(file,out);console.log(out.undo,out.rebuilt);
for(const a of [out.path,out.trials]){
  const checks=a.flatMap(t=>t.facts);
  console.log(a.length,Object.fromEntries(Object.entries(Object.groupBy(a,t=>t.kind)).map(([k,v])=>[k,v.length])),
    checks.length,checks.filter(t=>t.match==null).length,checks.filter(t=>t.match===false).length);
}
