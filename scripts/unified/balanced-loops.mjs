// Replace a two-command return by the other public directions followed
// by their opposites. The original two commands are a positive control.
// Require a measured outward step, a measured return and an unchanged
// suffix. Equal action counts are not evidence of equal internal time.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {digest,read,save,evidence} from './harness.mjs';
import {approved} from './semantic-choice-audit.mjs';
import {image} from './arrival-views.mjs';
import {tiles} from '../../src/gsa/factors/tiling.mjs';
import {unit,move,at,key} from '../../src/gsa/factors/scene.mjs';
import {execute} from './test-approach-loops.mjs';

export function returnOptions(t,board,menu,original){
  const first=board.cells[t.initial];
  const queries=[];
  for(const a of menu.filter(move)){
    const x=board.at(at(first.p,unit[a]));
    if(!x)continue;
    const b=menu.find(d=>move(d)&&key(at(x.p,unit[d]))===key(first.p));
    if(!b)continue;
    const ref=a===original[0]&&b===original[1];
    const path=[{action:a,position:board.cells.indexOf(x)},
      {action:b,position:t.initial},...t.path];
    queries.push({...t,kind:t.kind+(ref?'-observed':'-alternative'),path});
  }
  return queries;
}
export function substitutions(packet,prior){
  assert.equal(prior.source,packet.hash);assert.equal(packet.hash,digest(packet.rows));
  const rows=prior.rows.map(q=>{
    const seq=packet.rows[q.idx].observation,{phase,stride}=q.grid;
    const queries=q.queries.filter(t=>t.j-t.i===2).flatMap(t=>{
      const origin=seq[t.i],board=tiles(image(origin),stride,phase);
      const options=returnOptions(t,board,origin.menu,[origin.d,seq[t.i+1].d]);
      if(!options.some(x=>x.kind.endsWith('-observed')))return [];
      for(const plan of options)assert.equal(plan.path.length+t.i,seq.length);
      return options;
    });
    return {...q,queries};
  });
  return {source:packet.hash,design:digest(prior),rows};
}
export function details(result,plan){
  const groups={};
  for(const r of result.rows){
    const trials=plan.rows[r.idx].queries;
    assert.equal(trials.length,r.outcomes.length);
    for(const [i,outcome]of r.outcomes.entries()){
      const {kind,difference,stop,query,steps}=outcome;
      assert.equal(query,digest(trials[i]));
      const g=groups[kind]??={};
      const stage=steps===1?'outbound':steps===2?'return':'suffix';
      const k=difference?[difference.state,stop,!difference.other?(difference.inside?'isolated':'identical'):'other'].join('/'):'early/'+stage+'/'+stop;
      g[k]=(g[k]??0)+1;
    }
  }
  return groups;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [mode,source,proposals,output,cache]=process.argv.slice(2);
  const packet=read(source);
  if(mode==='plan'){
    const plan=substitutions(packet,read(evidence+'U403b-loops.json'));
    save(proposals,plan);console.log(plan.rows.flatMap(t=>t.queries).length,digest(plan));
  }else{
    assert.equal(mode,'execute');
    const plan=read(proposals);
    assert.equal(digest(plan),digest(substitutions(packet,read(evidence+'U403b-loops.json'))));
    const result=await execute(plan,packet,approved(),cache);
    result.scope='Admitted games only. Twice per route from a verified prefix including positive controls. The first two inputs replace a loop instead of skipping it. The original skipped count in each record is the length replaced. Abort whenever a position prediction is false.';
    result.details=details(result,plan);save(output,result);
    console.log(JSON.stringify(result.details));console.log(result.paid);
  }
}
