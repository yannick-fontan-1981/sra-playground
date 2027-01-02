import './closed.mjs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {evidence,sum} from './admissions.mjs';
import {record} from './coverage.mjs';
import * as spec from './continuation-trial.mjs';
import {read,collect,align,assoc,decision,compare,rights} from './history-accounts.mjs';
export const config={...spec,rev:'0620f4b32309f10815442ca4bc34a1dbab9dc3fe'};
export const file=evidence+'U942b-history.json.gz';
const known={untreated:'old',careful:'careful',quiet:'quiet',active0:'active',silent0:'silent'};
export function evaluate(batch){
  const baseline=read(evidence+'U938b-stability.json.gz').report.details;
  const grid=align(batch,config),rows={};
  for(const [code,g] of Object.entries(grid)){
    for(const [name,key]of Object.entries(known)){
      const before=baseline[code].runs[key];
      assert.equal(g[name].hash,before.hash);assert.equal(g[name].seal,before.seal);
    }
    const runs=assoc(Object.keys(config.rooms),k=>decision(g[k]));
    const dose={first:rights(g.quiet,g.once),second:rights(g.once,g.careful),
      one:compare(g.quiet,g.once),two:compare(g.once,g.careful),direct:compare(g.active0,g.direct)};
    const crossed=assoc([0,1,2,3,4,5,6,7,'Paid'],mask=>{
      const x=g['silent'+mask],y=g['active'+mask];
      for(const [r,t]of [[x,g.silent0],[y,g.active0]]){
        assert.deepEqual(r.steps.slice(0,r.cost[0]),t.steps.slice(0,t.cost[0]));
        assert.equal(r.cost[0],t.cost[0]);
      }
      const before=compare(g.silent0,x,2),after=compare(g.active0,y,2);
      return {at:compare(x,y),access:rights(x,y),next:compare(x,y,2),before,after,
        interaction:y.won-x.won-g.active0.won+g.silent0.won};
    });
    rows[code]={runs,dose,crossed};
  }
  return {sessions:batch.cases.length,commands:sum(batch.cases,t=>t.result.steps.length),rows};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  if(process.argv[2]==='--write'){
    const data=collect(config);data.report=evaluate(data);record(file,data);
  }
  const batch=read(file),r=evaluate(batch);
  assert.deepEqual(JSON.parse(JSON.stringify(r)),batch.report);
  console.log(r.sessions,r.commands);
  for(const [k,o]of Object.entries(r.rows)){
    console.log(k,'single',o.dose.first?.at,o.dose.second?.at,'direct',o.dose.direct.first);
    for(const [mask,t] of Object.entries(o.crossed))
      console.log(mask,t.at.delta,t.next.first?.at,t.before.delta,t.after.delta,t.interaction);
  }
}
