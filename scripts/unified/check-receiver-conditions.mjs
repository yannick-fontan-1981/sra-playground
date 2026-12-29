// Match each physical intervention to its frozen, pre-outcome plan.
// Only after that match compare the endpoint with the approved witness.
// An appearance agreement is tested as a condition, not a game rule.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {read,save,evidence,digest} from './harness.mjs';
import {approved} from './semantic-choice-audit.mjs';
import {collect,image} from './arrival-views.mjs';
import {frozenQuestions} from './test-receiver-routes.mjs';
import {tiles} from '../../src/gsa/factors/tiling.mjs';
import {candidates} from '../../src/gsa/factors/instruments.mjs';

export function stateOfComparison(vs,m,site){
  const matches=vs.filter(v=>m.hit(v.target.p)===site&&m.hit(v.display.p)!==site);
  const agreements=matches.filter(t=>t.alike).length;
  return !matches.length?'none':!agreements?'apart':agreements===matches.length?'alike':'mixed';
}
export function compare(packet){
  const tests=read(evidence+'U402e-execution.json');
  assert.equal(packet.hash,digest(packet.rows));assert.equal(tests.source,packet.hash);
  const steps={offered:0,correct:0,arrived:0,wrong:0,blocked:0,diverged:0};
  const cases=[],matrix={};
  for(const t of tests.cases){
    const record=packet.rows[t.idx],seq=record.observation;
    const {step,grid,trials}=frozenQuestions(packet,t.idx);
    const first=image(seq[step]),last=image(seq.at(-1));
    const m=tiles(first,grid.stride,grid.phase);
    const alternatives=candidates(first),late=candidates(last);
    const target=m.hit(record.reference.finish);
    assert.equal(grid.stride,record.reference.pitch);assert.deepEqual(grid.phase,record.reference.phase);
    assert.equal(t.outcomes.length,trials.length);
    const conditions=(list,site)=>stateOfComparison(list,m,site);
    const initial=conditions(alternatives,target),terminal=conditions(late,target);
    const category=initial+'-'+terminal;
    const cell=matrix[category]??={cases:0,reached:0,offered:0};
    cell.cases++;
    let reached=false,offered=false;
    const outcomes=[];
    for(const [j,result]of t.outcomes.entries()){
      const {path,site:i}=trials[j];assert.equal(result.path,digest(path));
      const site=m.cells[i],correct=site===target;
      const arrived=result.stop==='arrival';
      steps.offered++;steps.correct+=+correct;
      if(correct){
        offered=true;
        steps.arrived+=+arrived;
        steps.blocked+=+(result.stop==='stationary');
        steps.diverged+=+(result.stop==='different');
        if(arrived)reached=true;
      }else if(arrived)steps.wrong++;
      outcomes.push({path:result.path,correct,arrived,stop:result.stop,before:conditions(alternatives,site)});
    }
    cell.reached+=+reached;cell.offered+=+offered;
    cases.push({idx:t.idx,code:t.code,initial,terminal,reached,offered,outcomes});
  }
  return {scope:'Development only, after routes and outcomes were frozen. A target is the stable location immediately ahead at historical credit. The first comparison uses the historical frame before the projected route. The final comparison uses the final historical pre-credit frame. Neither identifies the actual state of a variable at the end of a different path.',
    source:tests.source,record:digest(tests),steps,matrix,cases};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const packet=process.argv[3]?read(process.argv[3]):collect(approved());
  const result=compare(packet);save(process.argv[2],result);console.log(JSON.stringify(result.steps));console.log(JSON.stringify(result.matrix));
}