// Synthetic unit grid, not an episode sample. Arithmetic is exhaustive
// for three trials of three binary readings plus one binary challenge.
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {read,save,digest} from '../harness.mjs';
import {query} from '../../../src/gsa/knowledge/common/affinity-inquiry.mjs';
import {tracePort} from '../../../src/gsa/knowledge/common/effect-properties.mjs';
import {profile,table,firstInput,secondInput,exhaustive,meter,run} from './comparison.mjs';
const file='docs/unified/evidence/U861b-properties.json.gz';
function samePattern(rows,i,j){
  const a=rows[i],b=rows[j];
  for(let p=0;p<a.length;p++)for(let q=p+1;q<a.length;q++)
    if((a[p]===a[q])!==(b[p]===b[q]))return false;
  return true;
}
const route=result=>result.report.steps.map(t=>t.by);
export function small(index){
  const totals={panels:0,projections:0,conflicts:0,directMismatches:0,unsafeIfRenamed:0,
    harmfulIfRenamed:0,unnecessaryBlocks:0,anchored:0,disagreement:0,choices:0,
    offeredBoth:0,withdrawBackup:0,withdrawFailure:0,permuted:0};
  const costs={};
  const meter=(arm,c)=>{
    const values=costs[arm]??={n:0,branches:0,tests:0,edges:0,peak:0,cuts:0};
    values.n++;values.branches+=c.branches;values.tests+=c.spent.tests;values.edges+=c.spent.edges;
    values.peak=Math.max(values.peak,c.branches);values.cuts+=c.cuts;
  };
  const exercise=(arm,panel,expected,o={})=>{
    const actual=run(index,panel,o);
    assert.deepEqual(actual.report.value,expected);
    meter(arm,actual.receipt);
    return actual;
  };
  for(let t=0;t<512;t++){
    const rows=[0,1,2].map(i=>[0,1,2].map(j=>t>>(i*3+j)&1));
    const unsafe=[];
    for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)
      if(samePattern(rows,i,j)&&rows[i].some((v,k)=>v!==rows[j][k]))unsafe.push([i,j]);
    totals.panels++;
    if(unsafe.length)totals.unsafeIfRenamed++;
    for(let v=0;v<8;v++){
      const observed=[0,1,2].map(i=>v>>i&1);
      const panel=table(rows,observed),expected=exhaustive(panel);
      totals.projections++;
      if(unsafe.some(([i,j])=>observed[i]!==observed[j]))totals.harmfulIfRenamed++;
      if(expected.length)totals.conflicts++;
      const sample=exercise('normal',panel,expected);
      const both=sample.report.examined.filter(t=>t.request.phase==='past'&&t.applicable);
      const usingMapping=route(sample).includes('reasoning.analogy.agreement');
      assert.equal(usingMapping,both.length>1);
      if(usingMapping)totals.offeredBoth++;
      if(!v){
        if(usingMapping){
          totals.anchored++;
          assert.equal(unsafe.length,0);
        }else if(!unsafe.length)totals.unnecessaryBlocks++;
      }
      const backwards=exercise('permuted',panel,expected,{reverse:true});
      assert.deepEqual(route(backwards),route(sample));
      totals.permuted++;
      const choices=[0,1,1],select=table(rows,observed,choices);
      const relevant=exhaustive(select);
      const alternative=exercise('relevant',select,relevant);
      if(relevant.length!==expected.length)totals.disagreement++;
      const choice='mobilization.relevance.partition';
      assert(route(alternative).includes(choice));
      exercise('fallback',select,relevant,{withdraw:[choice]});
      totals.choices++;
      const drop=run(index,panel,{withdraw:['reasoning.experiment.substitution']});
      meter('dropLiteral',drop.receipt);
      if(usingMapping){assert.deepEqual(drop.report.value,expected);totals.withdrawBackup++}
      else{assert.equal(drop.report.value,undefined);totals.withdrawFailure++}
    }
  }
  return {totals,costs};
}
export function audit(){
  const index=profile(),first=firstInput(),second=secondInput();
  const good=run(index,first),changed=run(index,second),status=good.report.flags;
  const lookup=input=>{
    const cost=meter(),r=query(index,{...input,context:status},cost);
    return {r,cost:cost.report()};
  };
  const need=lookup({need:tracePort}),from=lookup({ability:'reasoning.analogy.agreement'}),
    risk=lookup({risk:'swapped-signs'});
  assert.equal(need.r.offers.filter(t=>t.state==='supported').length,2);
  assert.equal(from.r.offers.filter(t=>t.state==='supported').length,1);
  assert.equal(risk.r.offers.length,1);
  const crossed={};
  for(const [name,withdraw] of Object.entries({
    none:['reasoning.experiment.substitution','reasoning.analogy.agreement'],
    literal:['reasoning.analogy.agreement'],structure:['reasoning.experiment.substitution'],both:[]})){
    crossed[name]=[first,second].map(p=>run(index,p,{withdraw}));
  }
  const left=run(index,second,{noLinks:true});
  assert.equal(left.report.value,undefined);
  return {units:'constructed-contracts',origin:'developer',count:index.size,enriched:index.enhanced,
    first,second,good,changed,need,from,risk,crossed,profileOnly:left,grid:small(index)};
}
if(import.meta.filename===resolve(process.argv[1]??'.')){
  const value=audit();
  if(process.argv.includes('--write'))save(file,value);
  assert.equal(digest(read(file)),digest(value));
  console.log(digest(value),value.grid);
}
