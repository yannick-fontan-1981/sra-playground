// Replay each distinct predicted receipt from its public prefix. The policy
// cannot inspect these observations. The offline bench uses only the same
// public controls and frames available in an ordinary run.
import assert from 'node:assert/strict';
import {evidence,read,digest,save,check,sum} from './harness.mjs';
import {Projection,initialMemory} from './teaching-motion.mjs';
import {readOccupants} from '../../src/gsa/factors/disclosures.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';

const command=d=>Array.isArray(d)?{action:6,point:{x:d[0],y:d[1]}}:{action:d};
const visible=(g,o,prior)=>o?.frame?readOccupants(g,scan(o.frame),prior)?.state:undefined;
const taskKey=t=>[t.kind,t.order.actor,t.order.from,t.drop,t.take.actor,t.take.to].join('/');
function variants(t){
  const pairs=new Map();
  for(const variant of ['free','stable']){
    const p=t[variant];if(!p.commands)continue;
    const id=digest(p.commands);
    const query=pairs.get(id)??{roles:[],commands:p.commands,posture:[p.at,p.clear]};
    assert.deepEqual(query.posture,[p.at,p.clear]);
    query.roles.push(variant);pairs.set(id,query);
  }
  return [...pairs.values()];
}
async function intervene(h,row,g,i,t){
  const b=bench(h,row),tests=[];
  for(const v of variants(t)){
    let o=await b.prefix(i+1),earlier;
    const publicState=visible(g,o);
    const {order,drop,take,kind}=t;
    const observed=s=>s&&({material:s[kind],actors:s.agents,selected:s.turn});
    const start=observed(publicState);
    const held=!!start?.material.includes(drop)&&!start.material.includes(order.from)
      &&start.actors[order.actor]===order.arrival;
    let ready,finish,terminal=false;
    const trail=[];
    for(const [j,k]of v.commands.entries()){
      if(o.state!=='NOT_FINISHED'||o.levelsCompleted>=row.steps[i].level)break;
      if(j===v.commands.length-1)ready=observed(visible(g,o,earlier));
      const action=command(k);
      earlier=action.action===6?o.frame:undefined;
      assert(o.availableActionIds.includes(action.action));
      o=await b.call(action);
      trail.push(signature(o));
      terminal=o.levelsCompleted>=row.steps[i].level;
    }
    if(!terminal)finish=observed(visible(g,o,earlier));
    const aligned=!!ready&&ready.selected===take.actor&&ready.material.includes(drop)&&
      ready.actors[take.actor]===v.posture[0]&&ready.actors[order.actor]===v.posture[1];
    const transferred=!!finish&&finish.material.includes(take.to)&&!finish.material.includes(drop);
    const same=signature(o)===b.expected(i+1+v.commands.length);
    tests.push({...v,trail,start,ready,finish,held,aligned,transferred,terminal,same});
  }
  return {tests,costs:b.costs};
}
export async function run(data){
  const results=[];
  for(const {row:r,proof,decisions} of data){
    if(r.view!=='native'||r.policy.includes('without'))continue;
    check(r);assert.equal(proof.hash,r.hash);assert.equal(digest(decisions),r.audit);
    const x=new Projection(initialMemory(r.code)),h=dispatcher(r.seed),b=bench(h,r);
    const rows=[];
    try{
      let o=await b.prefix(0);
      for(const [i,step] of r.steps.entries()){
        const q=decisions[i].modeling?.question;
        const before={index:i+1,level:step.level,frame:o.frame,menu:o.availableActionIds,
          command:step.point?[6,step.point.x,step.point.y]:[step.action],message:{plan:q},alternatives:[]};
        const f=x.start(before);
        const report=q?.inference?.handover;
        if(report){
          assert(f.sameActor);
          for(const t of report.trials){
            const experiment=await intervene(h,r,x.probe.scene,i,t);
            rows.push({i,key:taskKey(t),trial:t,shorter:report.shorter,...experiment});
          }
          o=await b.prefix(i);
        }
        o=await b.advance(i);
        x.finish(before,{frame:o.frame,credit:o.levelsCompleted>=step.level,alternatives:[]},f);
      }
      results.push({code:r.code,source:r.hash,rows,costs:b.costs});
    }finally{h.close()}
  }
  return results;
}
export function inspect(data,results){
  const expected=data.filter(t=>t.row.view==='native'&&!t.row.policy.includes('without'));
  assert.deepEqual(results.map(t=>t.code),expected.map(t=>t.row.code));
  return results.map(({code,source,rows,costs},j)=>{
    const {row:r,decisions}=expected[j];
    assert.equal(source,r.hash);
    const forecast=decisions.flatMap((d,i)=>(d.modeling?.question?.inference?.handover?.trials??[])
      .map(trial=>({i,trial})));
    assert.deepEqual(rows.map(({i,trial})=>({i,trial})),forecast);
    for(const t of rows){
      assert.equal(t.key,taskKey(t.trial));
      assert.deepEqual(t.tests.map(({roles,commands,posture})=>({roles,commands,posture})),variants(t.trial));
    }
    const a=rows.flatMap(t=>t.tests);
    return {code,reported:rows.length,needed:rows.filter(t=>t.trial.needed).length,
      tests:a.length,held:a.filter(t=>t.held).length,aligned:a.filter(t=>t.aligned).length,
      transferred:a.filter(t=>t.transferred).length,complete:a.filter(t=>t.held&&t.aligned&&t.transferred).length,
      same:a.filter(t=>t.same).length,terminal:a.filter(t=>t.terminal).length,
      shortened:sum(rows,t=>t.shorter),tested:sum(a,t=>t.trail.length),
      rebuilt:costs.repeated+sum(rows,t=>t.costs.repeated)};
  });
}
if(import.meta.main){
  const mode=process.argv[2],path=evidence+'U211i-transfers.json.gz';
  const data=read(evidence+'U211i-paired.json.gz');
  const a=mode==='--check'?read(path):await run(data);
  console.log(JSON.stringify(inspect(data,a)));
  if(mode==='--write')save(path,a);
  else if(mode==='--replay')assert.deepEqual(read(path),JSON.parse(JSON.stringify(a)));
  else assert.equal(mode,'--check');
}
