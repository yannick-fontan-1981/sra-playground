import {save} from './harness.mjs';
import {intervene} from './intervene.mjs';
import {ProfileAllocation,operationFor} from '../../src/gsa/profile-allocation.mjs';
import {act,click} from '../../src/gsa/law-program.mjs';
import {predict,complete} from '../../src/gsa/profile-algebra.mjs';
import {inspectBench} from '../../src/gsa/profile-bench.mjs';
const [code,file]=process.argv.slice(2);
const choices=m=>[...[1,2,3,4,5,7].map(i=>act(i)),...m.bands.flatMap(b=>
  [b.center,[b.mid,b.refY],[b.datum+2,b.refY]].map(p=>click(m.point(p))))];
function analyze(m,b,c,a,credit){
  const d=operationFor(m,c),{kind,s}=predict(m,m.s,d);
  const v=credit?undefined:inspectBench(m,a.rows);
  const wrong=credit!==complete(m,s)||!credit&&JSON.stringify(v)!==JSON.stringify(s);
  return {kind,wrong,expected:s,observed:v};
}
const out=await intervene(code,ProfileAllocation,choices,analyze);
const all=out.trials.concat(out.path),bad=all.filter(t=>t.wrong);
console.log(out.path.length,out.trials.length,out.undo,out.rebuilt,bad.length,
  Object.fromEntries(Object.entries(Object.groupBy(all,x=>x.kind)).map(([k,v])=>[k,v.length])));
if(file)save(file,out);
