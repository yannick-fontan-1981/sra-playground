import {save} from './harness.mjs';
import {intervene} from './intervene.mjs';
import {cross} from '../../src/gsa/network-reach.mjs';
import {MutablePassages} from '../../src/gsa/mutable-passages.mjs';
import {inquiries,sampleNetwork} from '../../src/gsa/network-questions.mjs';
import {act,numberOf} from '../../src/gsa/law-program.mjs';

const [code,file]=process.argv.slice(2);
const alternatives=m=>m.axes.map(d=>act(d));
function analyze(m,b,c,a,w){
  const e=cross(m,m.state,m.axes.indexOf(numberOf(c))+1),qs=inquiries(m,e);
  const o=sampleNetwork(m,b,a,w);
  const facts=qs.map(q=>{
    const actual=q.read(o,a,w);
    return {name:q.relation,expected:q.expect,actual,match:actual==null?null:
      JSON.stringify(actual)===JSON.stringify(q.expect)};
  });
  return {cause:e.why??(e.change?'change':e.links.length?e.earned?'acquire':'reuse':w?'arrival':'move'),
    via:e.links,earned:e.earned,facts};
}
const out=await intervene(code,MutablePassages,alternatives,analyze);
save(file,out);
console.log(out.undo,out.rebuilt);
for(const a of [out.path,out.trials]){
  const freq=k=>Object.fromEntries(Object.entries(Object.groupBy(a,k)).map(([s,u])=>[s,u.length]));
  const checks=a.flatMap(t=>t.facts);
  console.log(a.length,freq(t=>t.cause),checks.length,checks.filter(t=>t.match===null).length,
    checks.filter(t=>t.match===false).length);
}
