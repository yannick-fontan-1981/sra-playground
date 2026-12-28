// Equal-duration counterfactual to the second pair. This control is
// present in the frozen tree's test collection. It cannot choose a law.
import assert from 'node:assert/strict';
import {read,save,digest,evidence} from './harness.mjs';
import {opening,bind} from './widening-informative.mjs';
import {collect} from './widening-withdrawal.mjs';
import {checkTrial} from './widening-combinations.mjs';
import {comparePositions,project} from '../../src/gsa/factors/conditional-motion.mjs';

const file=evidence+'U255d-control.json.gz';
const {plan,proof}=read(evidence+'U255a-inquiry.json.gz');
const actual=read(evidence+'U255b-inquiry.json.gz'),{report,runs}=actual;
assert.equal(proof,digest(plan));assert.equal(report.forecast,proof);
assert.equal(actual.proof,digest([report,runs]));
const {block,mentor}=opening(),{model,plan:p}=bind(block);
const example=plan.tests[report.path.at(-1).i].pair;
const comparisons=plan.tests.filter(t=>t.pair.every(({method,length,input},i)=>
  method==='control'&&length===example[i].length&&digest(input)===digest(example[i].input)));
assert.equal(comparisons.length,1);
const [{pair}]=comparisons;
const [law]=report.surviving;assert.equal(report.surviving.length,1);
function review(trials,experiment){
  const rows=trials.map((t,i)=>checkTrial({p,model,input:t.input},t,experiment.rows[i],block.signature));
  const positions=rows.map(t=>t.seen);
  const exact=rows.map(t=>comparePositions(project(model,law,t.marks,t.input),t.seen));
  return {prepared:rows.map(t=>t.prepared&&t.retained),first:comparePositions(...positions).first,exact};
}
function verify(experiment){
  const findings={forecast:proof,proof:actual.proof,changed:review(example,runs.at(-1)),control:review(pair,experiment)};
  return {experiment,findings,proof:digest([experiment,findings])};
}
if(process.argv[2]==='--collect'){
  assert.equal(process.argv[3],proof);save(file,verify(await collect(p,mentor,pair)));
}else assert.equal(process.argv[2],'--check');
const saved=read(file);assert.deepEqual(saved,verify(saved.experiment));
console.log(JSON.stringify(saved.findings),saved.experiment.costs);
