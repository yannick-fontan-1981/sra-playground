// Load generator only. Synthetic alternatives are never admitted to the agent.
import {fileURLToPath} from 'node:url';
import {read} from '../unified/harness.mjs';
import {compilePremises,rules} from '../../src/gsa/knowledge/premises.mjs';

export function inventory(){
  const {rows}=read('docs/unified/evidence/U576a-lineage.json.gz');
  const historic=rows.filter(r=>r.initial);
  const distinct=(rs,f)=>new Set(rs.map(f)).size;
  return {pairs:rows.length,historic:historic.length,
    formulas:distinct(historic,r=>r.formula),methods:distinct(historic,r=>r.method),
    combinations:distinct(historic,r=>r.formula+'/'+r.method),
    contracts:distinct(historic,r=>[r.formula,r.method,r.from,r.to].join('/')),
    models:distinct(rows,r=>r.M.entry),principles:distinct(rows,r=>r.P.entry),
    sameProgram:rows.filter(r=>r.sameAddress).length};
}

export const facts={selection:true,direction:true,stride:true,occupied:true,observe:true,predict:true,fixed:true};
export function loadRules(factor,mode){
  if(![1,10,100].includes(factor)||!['separate','competing','late'].includes(mode))throw Error('load settings');
  const out=[],effects=new Set(rules.map(r=>r.effect));
  for(let i=1;i<factor;i++)for(const r of rules){
    const suffix='.'+i;
    const copy={...r,id:r.id+suffix};
    if(mode==='separate'){
      copy.effect+=suffix;
      copy.needs=r.needs.map(k=>effects.has(k)?k+suffix:k);
    }else{
      // Simulate a cluster of methods that require a different observation.
      // Repeated guards intentionally measure contention, not knowledge.
      const veto=r.needs.includes('fixed')?'!selection':'!fixed';
      copy.needs=mode==='late'?[...r.needs,veto]:[veto,...r.needs];
    }
    out.push(copy);
  }
  return out.concat(rules);
}
export function benchmark(factor,mode,filter){
  const source=loadRules(factor,mode),start=performance.now();
  const catalog=compilePremises(source);
  const compileMs=performance.now()-start;
  const b=catalog.binding();
  b.record('sensor',facts);
  let answer;
  const times=[];
  for(let i=0;i<210;i++){
    const t=performance.now();
    answer=b.ask('compare',32,filter);
    if(i>=10)times.push(performance.now()-t);
  }
  times.sort((a,b)=>a-b);
  const {status,branches,checks,skipped}=answer;
  return {factor,mode,filter,forms:catalog.size,status,branches,checks,skipped,
    compileMs:+compileMs.toFixed(3),p95:+times[189].toFixed(4)};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  console.log(inventory());
  const rows=[];
  for(const n of [1,10,100])for(const mode of ['separate','competing','late'])
    for(const filter of [false,true])rows.push(benchmark(n,mode,filter));
  console.table(rows);
}
