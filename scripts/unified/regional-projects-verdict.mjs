import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {identify} from '../../src/gsa/factors/processes.mjs';
import {digest,read,save} from './harness.mjs';
import {outcomes} from './surface-attribution.mjs';
import {frozenBatch} from './open-batches.mjs';
import {asset as previous,history} from './capability-projects-verdict.mjs';
import {names,policies} from './regional-projects.mjs';

export const source='7513f27072f04185e6b6f3c9c6f47a4a3390cb43';
export const asset='docs/unified/evidence/U781b-native.json.gz';
export function results(batch){
  const r=outcomes(batch,{source,names,policies,previous,control:'prior'},
    {factors:['recall','prior','memory','model']});
  r.regions={};
  for(const {arm,result}of batch.items){
    const options=policies[arm].surface;
    history(result,options);
    const rows=compositions(result,options);
    if(rows.length)(r.regions[arm]??={})[result.code]=rows;
  }
  return r;
}

// Check the states of the original proposal against every milestone,
// independently of the steps actually selected at later opportunities.
export function compositions(result,options){
  const rows=[];
  for(const [i,e]of result.events.entries())for(const a of e.proof.attempts){
    if(!a.stages)continue;
    assert(options.split);
    const p=e.proof.project,stages=a.stages,ends=a.demand.ends;
    assert(stages.length&&stages.length<=e.proof.cost.spent.walks);
    const row={at:i+1,domain:e.proof.scope,composed:!!a.composed,
      actors:[],length:0,expanded:0,transitions:0,delivered:false};
    const held=new Set();
    for(const t of stages){
      assert(!row.actors.includes(t.actor));
      assert.equal(t.available,t.supply.length);
      if(row.actors.length){
        const prior=stages[row.actors.length-1];
        assert(options.inverted?t.available<=prior.available:t.available>=prior.available);
      }
      assert(row.actors.every(j=>t.protect.includes(j)));
      for(const j of t.protect)held.add(j);
      row.actors.push(t.actor);
      row.expanded+=t.expanded;
      row.transitions+=t.transitions;
      if(t.length==null){assert(!a.composed&&t===stages.at(-1));continue}
      assert(t.length>0&&ends.includes(t.after[t.actor]));
      if(!options.abandonEarlier)for(const j of held)assert(ends.includes(t.after[j]));
      row.length+=t.length;
      if(!a.composed||options.payOnly||!p)continue;
      const last=p.legs[row.length-1].after;
      assert.equal(last.charCodeAt(0),t.actor);
      assert.deepEqual(t.after,t.after.map((_,j)=>last.charCodeAt(j+1)));
      for(let k=row.length-t.length;k<row.length;k++){
        const op=p.legs[k].op;
        assert(op>=0||op===-1-t.actor);
        assert.equal(p.legs[k].after.charCodeAt(0),t.actor);
      }
    }
    assert(row.expanded<=a.expanded&&row.transitions<=a.transitions);
    if(a.composed){
      assert(ends.every(v=>stages.at(-1).after.includes(v)));
      if(!options.payOnly&&p){
        row.delivered=true;
        assert.equal(row.length,p.legs.length);
        assert.equal(identify(p.ending),p.legs.at(-1).after);
        assert.deepEqual(p.ending.agents,stages.at(-1).after);
        row.confirmed=0;row.executed=0;row.credit=false;
        for(const [k,leg]of p.legs.entries()){
          const next=result.events[i+k];
          if(next?.proof.scope!==row.domain||next?.proof.project?.legs?.[0]?.after!==leg.after||
            digest(next.proof.command)!==digest(p.steps[k]))break;
          row.executed++;
          if(next.review?.credit){row.credit=true;break}
          if(next.review?.outcome!=='confirmed')break;
          row.confirmed++;
        }
      }
    }
    rows.push(row);
  }
  return rows;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const data=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(out);
  const report=results(data);
  if(root)save(out,{...data,report});
  assert.equal(digest(read(out).report),digest(report));
  for(const [a,{all:t}]of Object.entries(report.data))
    console.log(a,t.complete,t.won,t.steps,t.maxBranches,t.spent.edges,Object.keys(report.differences[a]));
  console.log(report.joint,report.total,report.audit.filter(x=>!x.direct||!x.stable).map(x=>x.code));
}
