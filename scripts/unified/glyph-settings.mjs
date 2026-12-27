// Matched trials of the component alone, before arbitration. The
// selector receives the rendered frame, controls and remaining budget.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {project,projections} from '../hid/strategy-views.mjs';
import {read,save,digest,game,evidence,sum} from './harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {SettingStudy} from '../../src/gsa/factors/setting-study.mjs';

export const source=read(evidence+'U191r-results.json.gz').arms.at(-1).rows[0];
const signature=({frame,level,levelsCompleted,state,availableActionIds})=>
  digest({frame,level,levelsCompleted,state,availableActionIds});
const issue=({d,p})=>p?{type:'action',actionId:d,data:{x:p[0],y:p[1]}}:{type:'action',actionId:d};

export async function run(engine,options={},sample=source){
  const study=new SettingStudy(options);
  const budgets=game.get(sample.code).budgets;
  let packet=await engine.send({type:'load',code:sample.code,level:1});
  let used=0,reason,readings=[];
  while(packet.state==='NOT_FINISHED'){
    const left=budgets[packet.levelsCompleted]-used;
    if(left<=0){reason='budget';break}
    const s=scan(packet.frame),q=study.propose(s,packet.availableActionIds,left);
    if(!q){reason='abstained';break}
    const command=issue(q.command);
    const proof=structuredClone(q.proof);
    const before=signature(packet);
    const next=await engine.send(command);
    const credit=next.levelsCompleted>packet.levelsCompleted;
    const r=study.observe(s,credit?undefined:scan(next.frame),q.command,credit,q);
    assert.deepEqual(proof,q.proof);
    readings.push({level:packet.level,before,command,proof,terminal:q.terminal,
      after:signature(next),result:r,credit});
    if(credit){study.boundary();used=0}else used++;
    packet=next;
  }
  const tested=readings.filter(q=>q.proof.commit);
  return {reason:reason??packet.state,won:packet.levelsCompleted,done:packet.state==='WIN',
    steps:readings.length,turns:tested.length,edits:readings.length-tested.length,
    accurate:readings.filter(q=>q.result.ok).length,
    correctPhysical:tested.filter(q=>!q.credit&&q.result.ok).length,
    predictedWins:tested.filter(q=>q.credit&&q.terminal).length,
    hidden:readings.filter(q=>q.proof.covered?.length).length,readings};
}
export function stats(rows){
  const totals=Object.fromEntries(['won','steps','turns','edits','accurate','correctPhysical',
    'predictedWins','hidden'].map(k=>[k,sum(rows,t=>t[k])]));
  return {cases:rows.length,wins:rows.filter(t=>t.done).length,...totals};
}

async function study(mode){
  const rows=[];
  const settings=mode==='native'?[['native',{}]]:
    projections.flatMap(view=>[[view,{noCover:true}],[view,{}]]);
  const engine=dispatcher(source.seed);
  try{
    for(const [view,options]of settings){
      const result=await run(view==='native'?engine:project(engine,view),options);
      const control=rows.find(r=>r.view===view);
      if(view==='native')assert.equal(result.readings[0].before,source.opening);
      if(control){
        const first=control.readings.findIndex(t=>!t.result.ok);
        const n=first>=0?first:control.steps;
        assert.deepEqual(control.readings.slice(0,n),result.readings.slice(0,n));
      }
      console.log(view,!!options.noCover,result.won,result.steps,result.accurate);
      rows.push({view,options,...result});
    }
  }finally{engine.close()}
  return {seed:source.seed,code:source.code,rows,
    totals:Object.values(Object.groupBy(rows,t=>t.options.noCover?'off':'on')).map(stats)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [op,mode]=process.argv.slice(2);
  assert(['--write','--check'].includes(op)&&['native','views'].includes(mode));
  const file=evidence+'U194a-'+mode+'.json.gz',data=await study(mode);
  if(op==='--write')save(file,data);
  else assert.equal(digest(data),digest(read(file)));
  console.log(JSON.stringify(data.totals));
}
